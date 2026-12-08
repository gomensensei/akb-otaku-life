import {hasResponsePages,hasChoicePages} from './journal-editions';
import {deskReturn} from './later-pages';
import type { State } from './engine';
import { hasErrandPages, hasLaterPages, hasPersonalScenes, hasSupper, hasMidlifeJournal, hasFanPaths } from './journal-editions';

// Each thread starts with a completed decision. A later year advances it only
// when its paragraph is actually printed; repeated decisions do not restart it.
const shelves = {
  ran:'yard', refused:'yard', wall:'yard', bench:'yard',
  captain:'teams', sidelined:'teams', invitation:'teams', scores:'teams',
  diagram:'desk', later:'desk', reference:'study', partners:'study',
  errand:'family', divided:'family', walk:'evening', sleep:'evening',
  phone:'contact', folded:'contact', told:'diary', private:'diary',
} as const;
type Subject = keyof typeof shelves;
type Shelf = (typeof shelves)[Subject];
type Reader = {id?:string; name:string};
type Thread = {since:number; stage:number; last?:number; renewed?:number; title?:string; reader?:Reader; letter?:boolean; supperWithCousin?:boolean};
export type OrdinaryYears = {
  threads:Partial<Record<Subject,Thread>>;
  active:Partial<Record<Shelf,Subject>>;
  lastYear?:number;
  lastConnection?:number;
};

const branches:Partial<Record<string,Subject>> = {
  'yard:pair':'wall', 'yard:watch':'bench', 'teams:invite':'invitation', 'teams:learn':'scores',
  'class:show':'diagram', 'class:finish':'later', 'student:own':'reference', 'student:group':'partners',
  'household:go':'errand', 'household:split':'divided', 'rest:friend':'walk', 'rest:sleep':'sleep',
  'reconnect:call':'phone', 'reconnect:letter':'folded',
};
const calendarYear = (date:string) => Number(date.slice(0,4));
function history(s:State): OrdinaryYears|undefined {
  const personal=s.annual?.personal;
  if (!hasMidlifeJournal(s.version) || !personal) return;
  return personal.ordinaryYears ??= {threads:{},active:{}};
}
function add(h:OrdinaryYears, kind:Subject, date:string, extras:Partial<Thread>={}): void {
  h.active[shelves[kind]]=kind;
  const year=calendarYear(date);
  const thread=h.threads[kind] ??= {since:year,stage:0,...extras};
  // A mature chapter needs another real decision after the earlier scenes.
  // Keep the first such decision until a chapter actually uses it.
  if (thread.stage>=3 && laterTurns[kind]?.[thread.stage-3] && year>thread.since) thread.renewed ??= year;
}

export function recordOrdinaryChoice(s:State,cue:string,key:string): void {
  const h=history(s);
  if (!h) return;
  let kind=branches[cue+':'+key];
  if (cue==='yard' && key==='play') kind=s.annual!.circle==='outside'?'refused':'ran';
  if (cue==='teams' && key==='lead') kind=s.annual!.circle==='outside'?'sidelined':'captain';
  if (kind) add(h,kind,s.date);
  if(kind==='walk' && hasErrandPages(s.version) && !h.threads.walk!.reader){
    const together=s.annual?.experiences?.memories.slice().reverse().find(m=>m.habit==='walk-errands' && m.date<=s.date);
    if(together)h.threads.walk!.reader={...together.actor};
  }
  if(kind==='divided' && hasSupper(s.version))h.threads.divided!.supperWithCousin=true;
}

export function recordOrdinaryRecall(s:State,title:string,shared:boolean,form:'page'|'letter'): void {
  const h=history(s);
  if (!h || !title) return;
  const friend=shared ? s.friends.find(f=>f.available) : undefined;
  const reader=friend ? {id:friend.id,name:friend.name.replace(/（虛構）/gu,'')} : {name:'家人'};
  add(h,shared?'told':'private',s.date,{title,letter:form==='letter',...(shared?{reader}:{})});
}

// The older editions have dated outcome rows. An invitation or a choice still
// on screen is never enough to assign a beginning to either side of a story.
const pastDecisions:Partial<Record<string,Subject>> = {
  '邀旁邊的人一起練':'wall','先坐下來看他們怎樣玩':'bench','先叫對方的名字':'invitation','替比賽記分':'scores',
  '把解法講給同桌':'diagram','約好下課再教':'later','借走一本薄薄的參考書':'reference','留低一起做':'partners',
  '把那一趟接下來':'errand','一起把事情拆開來做':'divided','改約一段短短的散步':'walk','留一晚好好睡':'sleep',
  '約對方找天見面':'phone','寫下當時最想說的話':'folded',
};
export function resumeOrdinaryYears(s:State): void {
  if (s.annual?.personal?.ordinaryYears) return;
  const h=history(s);
  if (!h) return;
  for (const row of s.log) {
    if (row.kind==='life') {
      const action=row.causes[0];
      let kind=pastDecisions[action];
      if (action==='跑進去接球' || action==='試着替大家分隊') {
        if (/^(你喊了一聲|上回你還在場外|又有人把分隊)/u.test(row.text)) kind=action==='跑進去接球'?'ran':'captain';
        if (/^(你剛走近|上回大家追着問|兩邊又說人夠)/u.test(row.text)) kind=action==='跑進去接球'?'refused':'sidelined';
      }
      if (kind) add(h,kind,row.date);
    } else if (row.id.includes(':fan:')) {
      const kept=row.text.match(/^你在「(.+?)」下面補了一句給當年的自己/u);
      if (kept) add(h,'private',row.date,{title:kept[1]});
      const shared=row.text.match(/^你把「(.+?)」那頁推到(.+?)面前。/u);
      if (shared) {
        const friend=s.friends.find(f=>f.name===shared[2] || f.name.replace(/（虛構）/gu,'')===shared[2]);
        if (friend || shared[2]==='家人') add(h,'told',row.date,{title:shared[1],reader:friend?{id:friend.id,name:friend.name.replace(/（虛構）/gu,'')}:{name:'家人'}});
      }
    }
  }
}

// Each sequence follows the child, the object, or the arrangement that was
// actually there. School recollections also work after leaving school or moving.
const scenes:Record<Exclude<Subject,'told'|'private'>, readonly [string,string,string]> = {
  ran:[
    '有個小孩問你，跑得慢要站哪邊。你正要指向隊尾，卻記起自己當年一衝進去，球便一直跟着你。你蹲下來，讓他挑第一個接球的人。',
    '夢裏又有人捧着球等你叫名字。醒來才想起，當年那麼喜歡做開球的人，也有過只想混在人群裏玩一場的下午。',
    '有次大家又望着你等主意，你把話讓給最遲舉手的人。小時候開球後，誰永遠在後面追，你到現在還記得。',
  ],
  refused:[
    '有個小孩把書包背上又放下，你想起自己走近球場、兩邊都說人夠了的午休。這次你坐到他旁邊。「你想一起等，還是想自己坐一會？」',
    '沒能加入的那場球，你竟還記得邊線的顏色。有人告訴你他最近也總擠不進話題，你沒有急着給辦法，陪他把整段午休說完。',
    '你一直記得有人說人夠了那天，也記得當時很想有個人直接問你想不想玩。這次輪到你問，對方說今天只想看。你留了一張可以看清楚的椅子。',
  ],
  wall:[
    '有人接連失手，急得要把球塞回給你。你把距離縮短一點。當年你邀同學到牆邊練，兩人站多遠才剛剛好，是來回傳過才知道。',
    '翻到球練習那一頁，你記下的不是入球，是靠牆站着的那個人問「明天還來嗎」。隔了這麼久，你才想起自己當時竟沒來得及答。',
    '等一個人把話說完有點像兩人在牆邊傳球。你以前總怕冷場，這次安靜下來，反而等到了對方真正想說的那一句。',
  ],
  bench:[
    '有人問你當年坐在場邊看甚麼。你用兩隻手比劃，講起那個喊得最大聲、卻總慢半拍才接球的人。原來你一直想有人肯問。',
    '大家只顧追着球跑，沒人看見背後那隻伸到一半又縮回去的手。你從前坐在邊線最清楚這種事，這一次出聲把人叫住了。',
    '你以前可以坐在場邊看整個午休。這回輪到有人安靜看着你做事，你起初有點不自在，過後才想起，看也可以是在參與。',
  ],
  captain:[
    '輪到大家選人，你差點又順口叫最熟的名字。當年替球場兩邊分隊時，最後一個人等了多久？你把手上的球放到他面前，先聽他自己揀。',
    '有人說你習慣幫大家拿主意。你想起在操場上分隊那天，以前以為被人等是一件好事，現在才記得當時站在隊尾的臉。',
    '你用手指劃出以前兩隊站的位置，講到一半，才發現自己只記得第一個喊誰。講到最後那個人的時候，你停了很久。',
  ],
  sidelined:[
    '你以為試着叫大家分隊，事情就會不同。那次沒人讓你叫名字，你只好站到場邊。如今有人主動問起這段，你終於不用假裝當時不想玩。',
    '有人站在圈外說「沒事」。你想起當年想替大家分隊，連開口的機會都沒有。你挪開一點，讓他自己決定要不要進來。',
    '大家嚷着要你幫忙選人，你記得自己曾連分隊都插不上嘴。你問了一圈，原來有人今天就想站在場邊看。',
  ],
  invitation:[
    '有人悄悄從合照旁退開。你喊了他的名字，像當年分隊先叫住落單那個同學一樣。這回你沒有拉他過來，只把旁邊那點位置留着。',
    '以前輸過那場球，你先喊進隊的人在校門口和你擊過掌。有人問你比分多少，你想了想，只記得對方手掌很熱。',
    '等大家落座，你才發現自己總先看誰還站着。那年分隊先叫出一個名字，原來能留下這麼長的一個習慣。',
  ],
  scores:[
    '從前替球賽記分，你弄錯一欄便有人指出。今天你把紙交給另一個人，走開幾步又回頭看。交出去比寫下來難。',
    '有人拿着兩份寫得不一樣的記錄來問。你想起場邊那張記分紙，先請兩邊各說一次當時站在哪裏。這回你也把看不清的一格留白。',
    '一本舊簿裏夾着記分紙。那場球誰贏，你認得分數卻想不起人；紙上那道深深的印子，倒讓你想起當時有人替你壓着紙角。',
  ],
  diagram:[
    '當年同桌來借答案，你曾放下自己的最後一題，陪他畫完那張歪圖。後來有人拿着另一個難題，你翻開紙，先把筆放到兩人中間。',
    '一張草稿上有兩種不同力道的筆跡。你認得一種是自己的，另一種來自那個曾向你借答案、後來敢自己開口的同桌。你把這頁留了下來。',
    '這回輪到你聽不懂。對面的人等你把自己的畫法試完，你才發覺當年自己少做一道題、留下來陪同桌那件事，從這一邊看是甚麼感覺。',
  ],
  later:[
    '你又差點一有人開口就停下自己的事。想起當年同桌在等，你還是先做完了最後一題，再回到他的桌邊。這回你說清楚幾時回來。',
    '有人問能不能遲點才幫你，你竟鬆了一口氣。當年你交了卷再回去教同桌，一直擔心對方怪你。等到的人原來也可以放心先做自己的事。',
    '你把未做完的那一步補好，才拉開對面那張椅子。以前你答應過下課再教，後來最掛心的，一直是自己真的有走回那張桌旁。',
  ],
  reference:[
    '一本薄薄的書從架上滑下來。當年大家留在課室，你借它回家，一個人寫出卡了很久的第一行。那道筆痕連橡皮擦也沒擦乾淨。',
    '有人問你能不能自己試一次。你把紙推過去，記起當年借參考書回家時，最珍惜的是寫錯了也沒人站在身後等。',
    '這次你把一本入門書放在桌角，讓剛開始的人有空自己翻。你曾經只借走薄薄一本，安靜的一晚已經夠你走出第一步。',
  ],
  partners:[
    '下課後留在空課室整理材料那晚，你做得最慢，最後合起箱蓋的人也是你。現在每逢有人落在後面，你都肯再等一會。',
    '你講起放學後和大家整理材料的晚上，記得最多的竟是有人叫你下次再來。今天輪到你收尾，你也親口把下一次的邀請說出來。',
    '大家收完東西就要散，你停了停。從前那間空課室裏，最後一個人要把多少材料送回架上，你比誰都清楚。',
  ],
  errand:[
    '家人又有一趟要辦。這回有人先問你幾時回來吃飯。上次你一個人跑完，到家時湯還熱着；你終於告訴對方，那天其實累得連筷子都懶得拿。',
    '從前你替家裏跑那一趟，覺得幫人不該計時間。這次家人把回程也算進去，說到晚了就接你一段。你第一次肯在半路等人。',
    '家人說今天由他跑一趟，叫你吃完飯才收桌。你特意留起一碗熱湯。上一次拖着痠腿推開門、看見有人留飯的，原來是自己。',
  ],
  divided:[
    '家人把從前一起填過的分工表攤開。最忙的人擦掉自己那一格，你正要補上，另一隻手已經拿起了筆。這次你的晚飯沒有吃到一半便要起身。',
    '飯桌那張清單捲了角。有件差事連續幾次都落到同一個人身上，是其中一個家人先看出來的。你把筆放下，聽他提出新的分法。',
    '你回到家，新的分工表已經填好。你找不到自己的筆跡，卻一眼看見留給你的那個空晚上。幾年前還要你開口，今天家人先替你留了。',
  ],
  walk:[
    '原本打算約頓飯，對方忽然問：「還是像上次，只走一圈？」你本來要把整晚讓出來，聽到這一句才敢說，今天確實有點累。',
    '你們走到上次折返的地方。這回先轉身的是對方，怕你不好意思開口。那次把聚會改成短短一段路，原來兩個人都記得。',
    '一段很難開口的話，你以為要找整晚才說得完。想起當年只約走一圈也說到了心裏的事，這回你在街角就說出了第一句。',
  ],
  sleep:[
    '有人約那個空下來的晚上，你想起上回索性關燈，早上比鬧鐘先醒的那一天。你回覆說改天吧，這次沒躺在床上把解釋又寫一遍。',
    '你曾經把唯一空着的一晚留給睡眠。今天朋友說想早點回去，你送他到門口，把原本想說的「再坐一會」收起來了。',
    '窗外有些聲音你很久沒有留心。從前要特意空出一晚才聽得見，如今你偶爾也會提早熄燈，任那一格日程空着。',
  ],
  phone:[
    '隔了很久那次通話，頭一句生硬得你差點就想掛線。這回再聽見那聲笑，你不用先準備話題了，直接說起今天遇到的小事。',
    '曾經是你先打給那個很久沒聯絡的人。今天你沒撥出去，電話卻先響了。對方說只想聽你說一聲最近過得怎樣。',
    '有人問你怎麼把斷了這麼久的交情接起來。你想了半天，在紙上寫下兩個字，又劃掉。那次真正有用的是你終於撥了出去。',
  ],
  folded:[
    '你曾把沒能說好的話摺起來。再打開時，有一句連自己都覺得太重。你沒有把它擦去，只在紙邊寫下現在想怎樣說。',
    '那封一直放在自己手裏的信，紙的摺位已經擦白。你從前以為一定要有人讀到，這天只把它攤平了一陣，也覺得足夠。',
    '有人提到舊事，你想起那張寫完又摺回去的紙。那回你留給自己的話，今天讓你比較容易聽完別人那一段。',
  ],
};

// Only choices that can change how the same arrangement is understood have
// late scenes. A new school term need not mean the same classmate is present.
const laterTurns:Partial<Record<Subject,readonly string[]>> = {
  sleep:[
    '朋友來約吃飯，訊息已經寫了「午飯好嗎？晚上留給你」。有幾回你都寧願早點睡，以前總要想一段說詞。這回你把打好一半的解釋刪掉，只回了一個碰頭的地方。',
    '有人吃到一半打了個呵欠，還在怕掃大家的興。你把外套遞給他，說下回可以約白天。以前別人肯讓你留住一晚睡眠，現在你也懂得把這份體諒給人。',
  ],
  walk:[
    '你們又約了走一小圈。中途有張空椅，朋友忽然說：「今晚可不可以坐在這裏就好？」原來你們約定的是不用撐足一晚，連那段路也沒有非走完不可。',
    '這次先開口說累的是同行的人。你想起自己也常把長聚改成走一圈，送他到轉角便道別。隔天他特地傳話過來，說昨晚終於不用為早走解釋。',
  ],
  errand:[
    '家裏再有差事，你又答了聲好，正想穿鞋，有人把一雙鞋放在你旁邊。「前幾回你一個人來回，今次陪你走半程。」你停下來等他把鞋帶綁好。',
  ],
  divided:[
    '家裏再分工，大家照舊把該做的事寫在同一張紙上。有人遲遲沒填，小聲說自己只能做最小的一件。你把從前幾個人填過的表拿來，讓他看看那件小事曾經替誰省了一趟。',
  ],
  diagram:[
    '當年你不只一次放下自己的最後一題，替同桌把解法畫出來。今天又在紙上幫人拆解難處，對方忽然提醒你：「先把你的做完吧，我試着接下一步。」你放心讓那張紙留在另一雙手上。',
  ],
  later:[
    '你以前幾次答應下課再教，回到桌旁總急着把答案講完。今天有人等你做完手上的事，卻在等的時候想出了別的做法。你搬張椅子坐下，反而是對方先教了你一步。',
  ],
  wall:[
    '你曾不止一次選了靠着牆陪一個人練。再談起那種午休，記得最清楚的是有時球傳歪了，誰都沒說抱歉，撿回來便可再傳。今天你也肯把自己試錯的那一步給人看見。',
  ],
  bench:[
    '你又挑了場邊可以看清整場的位置。有人坐過來問剛才發生甚麼，你正要答，他竟講出一處連你也沒有留意的漏接。原來安安靜靜看着的，一直不止你一個。',
  ],
};

// A second, witnessed experience can change what happens in this scene.
// These are different actions in the present, not a biographical tag appended
// to every paragraph about the same child.
function connectedScene(h:OrdinaryYears,kind:Subject,stage:number,year:number):string|undefined {
  if (h.lastConnection!==undefined && year-h.lastConnection<3) return;
  const yard=h.active.yard;
  if (kind==='walk' && stage===0) {
    if (yard==='wall') return '幾個人約不齊，你單獨問那個已經騰了空的人，願不願走一小圈。小時候你會拉一個同學到牆邊傳球。這晚也只得兩個人，對方走了半條街，忽然肯說剛才在大家面前沒說的那件事。';
    if (yard==='ran' || h.active.teams==='captain') {
      const beginning=yard==='ran'?'像當年跑進場接球一樣':'像當年替兩隊叫出第一個名字一樣';
      return '約好只走一圈，你照例先帶路，'+beginning+'。走到岔路你卻停了，讓朋友選回程。對方帶你走一條側巷，原來有句話想在安靜的地方說。';
    }
    if (yard==='refused') return '約好只走一小圈，你卻早到了。想起當年跑去接球、兩隊都說人夠了的午休，你差點又假裝有事先走。朋友趕到時，你肯告訴他，剛才等得其實有點難受。';
    if (yard==='bench') return '短短一圈走到半路，你聽出朋友的腳步慢了。從前你能坐在場邊看完整場球，現在也不急着催。你在路旁找了位置坐下，那天朋友想說的事是在這裏才開的頭。';
  }
  if (kind==='diagram' && stage===1) {
    if (yard==='wall') return '有人拿着一道難題來，你把筆和紙放在兩張椅子中間。以前伴同學畫解法，跟兩個人在牆邊練傳球很像。你先畫一道，等對方接下一道，最後他還看出你漏了甚麼。';
    if (yard==='ran') return '當年一見有人開球，你就想先跑進場。後來有人來問難題，你也是第一個動筆。今天你像當初和同桌畫解法那樣畫到轉彎處，忽然停手，把筆交出去。對方補上的那一筆，是你沒想過的走法。';
  }
  if (kind==='divided' && stage===1 && (yard==='wall' || h.active.teams==='invitation')) {
    const beside=yard==='wall'?'從前你也試過只邀一個同學到牆邊練球':'小時候分隊，你曾先叫站在一旁的同學的名字';
    return '飯桌上的分工表又傳了一圈，最少說話的人一直沒有填。'+beside+'。你把椅子搬到他旁邊，才聽明白，那件人人搶着替他做的事，他其實想自己留着。';
  }
  if (kind==='errand' && stage===1 && (yard==='bench' || h.active.teams==='scores'))
    return '又要替家裏跑一趟，你攤開紙，把沒人算進去的等候和回程也寫上。以前在場邊，先看清楚每個人怎樣跑，才知道一球怎麼會漏接。家人這才看到要走這麼久，說回程由他來接。';
}

function textFor(s:State,h:OrdinaryYears,kind:Subject,t:Thread): string {
  const stage=t.stage;
  if(hasErrandPages(s.version) && kind==='walk' && stage===2){
    const companion=t.reader;
    const loss=s.annual?.lostShifts?.find(p=>p.choice==='network' && p.date<s.date && !p.legacy);
    if(companion && loss && s.annual?.personal?.ordinaryYears?.threads.errand){
      return '又走到約好各自轉身的街角，'+companion.name+'已經收起清單。你本來在記事本背面改過好幾次，直到對方說「那我先走了」，才叫住他：「那次說跑腿我一個就行，其實回程我一直望着街口。」'+companion.name+'說：「你沒叫我，我以為你想一個人走。」你記起斷班時，自己也得撥給'+loss.contact.name+'，別人才知道你在等。你這次把本子放回袋裏，親口問：「下次回來，你肯走最後一段嗎？」對方把清單翻過來，讓你寫下在哪裏等。';
    }
  }
  if(hasLaterPages(s.version) && kind==='walk' && stage===0 && h.active.diary==='private'){
    const title=h.threads.private?.title;
    if(title)return '朋友還想再走一段，你望了望路口，說當初改約就是想留力氣把話講完。你們在路旁坐下，他問起《'+title+'》那晚。你答到最要緊的地方又住了口。回去你翻開自己那本，把路旁沒說完的話寫在舊字旁邊；一段短路，竟夠你想了這麼久。';
  }
  if(hasLaterPages(s.version) && kind==='walk' && stage===0 && (h.active.yard==='ran' || h.active.teams==='captain')){
    return '你本來只約朋友走一小圈，到了岔口又搶先帶路。他在身後輕輕說了聲：「這次跟我走，好嗎？」他帶你去看一間快要結業的小店，連門前的磚也認得。回家你才在自己的記事本補了一句：「原來他想帶我來道別。」寫完你沒有把那頁寄出去，倒約了下回由他先挑路。';
  }
  if(hasResponsePages(s.version) && kind==='errand' && stage===0 && h.active.evening==='sleep')
    return '上次你一個人把東西取齊，回家累得沒吃幾口。家人以為你嫌菜涼了，今次說要等你才開火。你把晚上的一項從清單劃走：「我想回來吃完就睡。這一件我明早再去。」對方把爐火扭小，坐下陪你吃；第二天你起來，那個空袋還掛在門邊，誰也沒催你。';
  const next=deskReturn(s,h,kind,stage);
  if(next)return next;
  if(hasChoicePages(s.version) && kind==='folded' && stage<2){
    const rest=s.log.slice().reverse().find(row=>row.causes[0]==='留下一句交代，那晚安心歇息');
    if(rest && stage===1)return '舊友的信封還擱在抽屜裏。你拿出郵票，想到從前缺席時，你肯讓等你的人先知道，才睡得安穩。這次若真的約見面，你想留一個精神好的早上給對方。你把今晚留給睡眠，在日曆圈了自己能出門的上午；那封信仍然沒寄，明早再決定要不要約。';
    if(rest && s.log.some(row=>row.causes[0]==='把自己能做的時段寫清楚'))return '舊友那封信還未寄。你以前把真正能值的時段寫清楚交出去，同事另找人接更，你才有一次準時走。如今你也怕約好又要對方白等。你拿出更表，把想約的晚上收回，另挑了個下班後真能休息、翌日又能見面的日子。信放回抽屜，等下次排更確定才寄。';
  }
  if(hasPersonalScenes(s.version) && kind==='folded' && stage<3)return [
    '寫給失聯舊友的那封信一直未寄。今天重看，你才發現開首全在解釋自己，沒有留一句問對方近況。你在信封背面寫了個想問的問題，把郵票留到真的想寄那天。',
    '抽屜裏的信封一直空着地址。你想起當時只肯寫給那位舊友，還未準備好撥電話。這天把信拿出來讀過，知道自己曾經很掛念他，便把它放了回去。',
    '有人說起那位很久沒見的朋友。你摸到衣袋裏摺軟的信，沒有託人帶到，只請對方代問候。你還想自己來決定，幾時才把整段話說完。'
  ][stage];
  if(kind==='divided' && t.supperWithCousin && stage<3){
    const opening=hasPersonalScenes(s.version)?(stage===0?'你問阿綾那晚回來吃了沒有。她說菜都涼了。這次你給她盛好，兩個人真能同時坐下，才把清單推遠。':'你接過她手上的湯勺：「你去跑那一趟的時候，我連你的位也留住了。」這次她坐下來吃，你洗鍋。'):h.active.teams==='invitation'?'你說小時候分隊，自己也先叫過站在旁邊的人。阿綾笑了：「怪不得那晚你特意拉張椅過來問我。」':h.active.yard==='wall'?'你像當年找一個同學到牆邊傳球，拉開旁邊的椅子，讓她坐近一點。':'你把兩張凳靠在一起，把那張清單放在中間。';
    return [
      '表姐阿綾帶藍筆來吃飯。你還以為她要排更，她卻指着筆蓋那道齒印，說那晚兩手拿菜，只好用牙揭筆蓋勾掉自己的名字。你記得的是她出門時匙扣的聲音；聽見那一下，才知道自己可以坐着把飯吃完。'+opening,
      '阿綾盛好湯，看見你又想站起來，便敲敲碗沿：「上次你留給我的那碗還暖呀。」你一直以為她只記得跑了那趟路。'+opening,
      '舊清單上，阿綾用藍筆寫的名字已經透到紙背。你問她還記不記得取過甚麼菜。她搖頭：「我記得回來時，你連最後一口都吃完了。」這次你先拿匙，請她坐着慢慢吃。',
    ][Math.min(stage,2)];
  }
  if (hasFanPaths(s.version)) {
    if (kind==='refused' && stage===2)
      return '小時候你追着球跑進去想接，球還沒到手，兩邊已經說人夠了。今天有人站在場外，你把球抱過去，問他要不要一起玩。他說想坐着看。你找張看得清楚的椅子給他，終於也知道，當年自己想要的是有人肯問這一句。';
    if (kind==='walk' && stage===3 && h.active.yard==='wall')
      return '又約好只走一圈。朋友經過空椅，忽然問：「今晚坐在這裏就好嗎？」小時候你拉個同學到牆邊練傳球，最開心的就是那一小塊地方也容得下兩個人。你挨過去，騰半張椅給他，讓他慢慢講今晚為甚麼走不動。';
    if (kind==='walk' && stage===3 && h.active.teams==='invitation')
      return '又約好只走一圈，朋友卻落在後面。你像小時候分隊那樣先叫他的名字。他指指路旁的空椅，說今晚走不動了。你坐下來給他留個位，這回他留下來，把一直沒說的話說完。';
  }
  if (stage>=3) return laterTurns[kind]![stage-3];
  const year=calendarYear(s.date);
  const connection=connectedScene(h,kind,stage,year);
  if (connection) {h.lastConnection=year;return connection;}
  if (kind==='told' || kind==='private') {
    const object=t.letter?'紙條':'手帳';
    if (kind==='private') return [
      '翻到「'+t.title+'」，旁邊有一句自己當年補上的話。你本想改得好聽一點，後來把筆蓋套回去。當時的自己真的就是這樣想。',
      '當年你把「'+t.title+'」留給自己，在頁腳補上那句一直沒說出口的話。今天你用手指遮住後半句，試着用現在的話接下去。寫下來的字不同了，停頓的地方竟然一樣。',
      '你把寫着「'+t.title+'」的'+object+'收好。那次留下的話還在，這回你不用從頭讀，也知道那一年怎樣捱過去。',
    ][stage];
    const name=t.reader!.name;
    const away=t.reader!.id && !s.friends.some(f=>f.id===t.reader!.id && f.available);
    if (away) return [
      '跟'+name+'最近很難碰面。你翻到曾給對方看過的「'+t.title+'」，想起那次有人真的坐着，等你把整段話講完。',
      '「'+t.title+'」的'+object+'翻開了，你本來想把新寫的那句也給'+name+'看。大家最近騰不出一晚，你先用書籤把位置留住。',
      '你很久沒和'+name+'坐下來講「'+t.title+'」了。那一晚你把'+object+'放在兩人中間的樣子，卻還記得清清楚楚。',
    ][stage];
    return [
      '說起「'+t.title+'」，'+name+'先記得你那天說到哪裏停了一下。你原以為把'+object+'放到對方面前，還得從頭解釋。',
      name+'也拿出一件一直想找人說說的事。從前是你把「'+t.title+'」那頁給對方讀；今天你把椅子拉近，慢慢聽完。',
      '整理「'+t.title+'」的舊頁時，你問'+name+'還記不記得。對方講起那晚你們坐了多久，你卻只記得那天終於有人願意聽。',
    ][stage];
  }
  if (kind==='captain' && h.threads.refused && stage===0)
    return '那次兩邊都說人夠了，你差點走掉。後來輪到你替大家分隊，才知道叫出第一個名字有多容易。今天你先把球滾到原本站在你那個位置的人腳邊。';
  if (kind==='scores' && h.threads.bench && stage===0)
    return '你從前坐在場邊，看得出喊最大聲的人反而漏接。後來替比賽握着記分筆，走過來問你剛才那球算誰的，竟然就是他。你請他也坐下，兩人把那一球比劃了一遍。';
  return scenes[kind][stage];
}

export function ordinaryYearLine(s:State,age:number): string|undefined {
  if (!hasMidlifeJournal(s.version)) return;
  const h=s.annual?.personal?.ordinaryYears;
  const year=calendarYear(s.date);
  if (!h || h.lastYear===year) return;
  const eligible=Object.values(h.active).filter((kind):kind is Subject => {
    if (!kind) return false;
    const t=h.threads[kind]!;
    if (t.stage<3) return year>=(t.last??t.since)+[1,2,3][t.stage];
    return !!laterTurns[kind]?.[t.stage-3] && t.renewed!==undefined && year>t.renewed && year>=t.last!+(t.stage===3?3:5);
  });
  // Away from school, a current household or friendship has first claim on an
  // ordinary year. An older school memory can still return between its chapters.
  const schoolShelves:Shelf[]=['yard','teams','desk','study'];
  const current=age>=18?eligible.filter(k=>!schoolShelves.includes(shelves[k])):[];
  const choices=current.length ? current : eligible;
  const next=choices.sort((a,b)=>{
    const x=h.threads[a]!,y=h.threads[b]!;
    return (x.last??x.since)-(y.last??y.since) || x.stage-y.stage;
  })[0];
  if (!next) return;
  const thread=h.threads[next]!;
  const text=textFor(s,h,next,thread);
  delete thread.renewed;
  thread.stage++;thread.last=year;h.lastYear=year;
  return text;
}
