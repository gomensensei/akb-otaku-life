import type {Domain,State} from './engine';
import {fictionalName,serviceYears} from './generation-life';
import {experienceHome} from './experience-types';
import {placeName,travelTier} from './regional-geography';
import type {FanPath,FanPathChoice} from './fan-path-types';
import type {VitalChange} from './annual-stories';

type Turning={label:string; line:string; after:string; effect:VitalChange};
type Chapter={id:string; title:string; eligible:FanPath['eligible']; person:string; setup:string; join:string;
  enter:string; years:number; later:string; choices:[Turning,Turning]};
const turn=(label:string,line:string,after:string,effect:VitalChange):Turning=>({label,line,after,effect});
const heat=(s:State)=>s.fan.active && s.date>='2005-12-08'?(s.fanLife?.heat??s.fan.interest):-1;
const friends=(s:State)=>s.friends.filter(f=>f.available);
const witnessed=(s:State,id:string)=>s.annual?.fanPaths?.records[id]?.choice!==undefined;
function scene(c:Chapter):FanPath{
  const name=(s:State)=>c.person==='朋友' && friends(s).length?friends(s)[0].name.replace(/（虛構）/gu,''):fictionalName(s,c.id);
  const render=(s:State,line:string)=>{
    const r=s.annual?.fanPaths?.records[c.id];
    return line.replaceAll('某人',r?.witness??name(s)).replaceAll('某處',r?.homeAtEntry??placeName(s.residence));
  };
  const choice=(v:Turning):FanPathChoice=>({...v,line:s=>render(s,v.line),after:s=>render(s,v.after)});
  return {id:c.id,title:c.title,eligible:c.eligible,years:c.years,join:c.join,
    setup:s=>render(s,c.setup),enter:s=>render(s,c.enter),later:s=>render(s,c.later),
    choices:[choice(c.choices[0]),choice(c.choices[1])],
    onJoin:s=>{const r=s.annual!.fanPaths!.records[c.id];r.witness=name(s);r.homeAtEntry=placeName(s.residence);r.homeKey=experienceHome(s);},
    onChoice:(s,i)=>{
      const skill=learned[c.id]?.[i];
      if(skill)s.skills[skill]=Math.min(100,s.skills[skill]+2);
      if(c.id==='F23' || c.id==='F19' && i===0 || c.id==='F32' && i===1){
        const id='contact-'+c.id,r=s.annual!.fanPaths!.records[c.id];
        if(!s.friends.some(f=>f.id===id))s.friends.push({id,name:r.witness!,closeness:i===1?42:32,
          home:r.homeKey,available:r.homeKey===experienceHome(s),ownCare:0});
      }
    },
    wait:s=>render(s,'你對某人說，今天先不答應。「'+c.title+'」那頁暫時空着。'),
    exit:s=>render(s,'你請某人先照自己的步調走。講過的那件事還記在「'+c.title+'」那頁。'),
    returnLine:s=>render(s,'你翻回「'+c.title+'」那頁，第一次肯向某人提起自己為甚麼中途停下來。')};
}
const learned:Partial<Record<string,[Domain,Domain]>>={
  F18:['digital','language'],F19:['music','music'],F20:['care','care'],F21:['craft','care'],F22:['movement','craft'],
  F23:['care','language'],F24:['language','craft'],F25:['craft','digital'],F26:['language','craft'],F27:['digital','care'],
  F28:['music','language'],F29:['language','music'],F30:['music','music'],F31:['music','language'],F32:['care','craft'],
  F33:['digital','music'],F34:['care','language'],
};
const chapters:Chapter[]=[
  {
    id:'F18',title:"錯過尾班車之前",eligible:(s,a)=>a>=12 && s.residence.urbanicity!=='urban',person:"街坊",
    setup:"在某處，活動散場的時間寫得很清楚，回程那一欄卻得自己填。街坊某人和你一起站在時刻表前，兩個人都捨不得先說要走。",join:"替回程畫一條線",
    enter:"你在紙角標出非走不可的時間，把另一半交給某人。",years:1,later:"某人還留着那半張紙。下次碰頭，誰來決定甚麼時候道別？",
    choices:[
      turn("先約好中途離席的站","你自己在最想聽的一段之前畫了線，心裏有點可惜，回程卻第一次不用跑。","別人提早走，你會先讓出通道。你還記得某人那晚站起身替你讓路。",{condition:4,happiness:-1}),
      turn("把散場後那段託人記下","某人答應只記最後一句。等車時你忽然有件事可以期待。","很久以後你先記起那歪歪的一行字，才想起自己當晚其實沒有留到最後。",{relationships:4,knowledge:2}),
    ],
  },
  {
    id:'F19',title:"樓上傳來的拍子",eligible:(s,a)=>a>=10 && s.residence.urbanicity==='urban',person:"鄰居",
    setup:"某處的樓梯間，每晚同一個轉角都聽到三下拍子。鄰居某人開門才發現，原來你已經會接第四下。",join:"在門縫留一個拍子",
    enter:"某人拿鉛筆在你的紙上添了一劃，沒問你為甚麼一直站在門外。",years:1,later:"一年後紙快寫滿。某人問，你想有人聽見，還是想留住兩個人隔門對拍的晚上？",
    choices:[
      turn("約一晚合奏給熟人聽","第一次有人拍手，你反而漏了一拍。某人敲回最早那三下，你接上了。","如今你聽到掌聲，想起的仍是掌聲之前門內那三下。",{happiness:4,relationships:2}),
      turn("留最後一格給自己練","你在門內輕輕敲，試到滿意才打開門。外面依然有人等。","後來家中安靜下來，你的手指還會沿桌邊走完那四拍。",{knowledge:3,condition:3}),
    ],
  },
  {
    id:'F20',title:"黑掉的半幅屏幕",eligible:(s)=>!!(s.annual?.everydayHealth?.memories.migraine || s.annual?.everydayHealth?.memories.tension),person:"朋友",
    setup:"頭痛那次改過安排後，某人每次開屏幕都會先回頭看你。你感激，又不想整晚被人盯着。",join:"一起試一個不用開口的暗號",
    enter:"你將一張黑卡放在桌角。某人試着把屏幕合上一半，你點了點頭。",years:1,later:"下回又用到黑卡。你想把它交給誰？",
    choices:[
      turn("把暗號教給一班人","大家各試一次，原來另有一個人也想偶爾停一停。","那張黑卡現在有另一個人用過的摺痕。當初你以為只有自己需要它。",{relationships:4,condition:2}),
      turn("自己保管，累時才拿出來","某人終於不用不停問你好不好；這一次是你自己示意想歇。","摸到卡邊，你記起決定何時停下來的那一刻。",{condition:5,knowledge:1}),
    ],
  },
  {
    id:'F21',title:"還椅子的人",eligible:(s)=>!!s.annual?.everydayHealth?.memories.back,person:"街坊",
    setup:"腰痛那次你提早走，借來坐的摺椅還在某人家。某人說下次聚會想在門邊多放一張。",join:"陪對方選椅子放哪裏",
    enter:"你坐下試了試，椅腳碰到門。兩個人挪了幾次，才留出能轉身的位置。",years:2,later:"門邊那張椅一直有人坐。某人問還要不要貼上「預留」？",
    choices:[
      turn("留一條可以隨時離開的路","你撕走紙條，沿走道重新排椅。後來有人中途出去，整排都不用起身。","多年後你記得的，是那天第一個人安靜走出去，回來時位置還在。",{knowledge:4,condition:2}),
      turn("約定到場先問誰需要坐","某人把紙條收起，先到門口迎人。有人第一次肯說自己站不了太久。","再見某人，你們先問對方想在哪裏坐；那張椅終於不只屬於你。",{relationships:5,happiness:1}),
    ],
  },
  {
    id:'F22',title:"不用顏色認路",eligible:(s)=>!!(s.annual?.everydayHealth?.memories.colour || s.annual?.everydayHealth?.memories.near),person:"同行者",
    setup:"某人遞來兩條畫得很近的路線。你想起以前辨認記號的經歷，把紙轉向光，請對方說說轉角有甚麼。",join:"把轉角畫成看得清的圖",
    enter:"你添上一級台階和一扇門，某人只憑這一角圖也走對了。",years:1,later:"有人想借圖。哪些記號可以交出去？",
    choices:[
      turn("和下一個來的人實地試走","對方走反了一次，你才發現自己漏畫了來時的方向。","那扇畫錯方向的門還在舊紙上。如今你會先請別人從自己的方向講一次。",{relationships:3,knowledge:4}),
      turn("另製一張自己看得清的大字卡","你只留下用得上的三個字，遇到岔路不用再追着人問。","搬了位置後，你認得的仍是自己寫得特別大的那個「轉」。",{condition:3,knowledge:3}),
    ],
  },
  {
    id:'F23',title:"空桌對面那張凳",eligible:(s,a)=>a>=13 && friends(s).length<=1 && s.wellbeing<65,person:"同桌的人",
    setup:"午飯桌上只有你的飯盒。某人問能否借走對面的凳，你本來已經點頭，最後卻問了一句：「你要坐這裏嗎？」",join:"留住對面那張凳",
    enter:"某人坐下，兩個人第一天只交換了店裏哪款湯最熱。",years:1,later:"熟到不用再問能不能坐時，某人帶來第三個飯盒。",
    choices:[
      turn("多留一席，讓新來的人先說","你把最熟的笑話收住，問新來的人今天吃甚麼。某人悄悄把湯推過來。","後來午飯桌時常坐滿，你仍看得見最初借凳的那個位置。",{relationships:5,happiness:3}),
      turn("留一日只跟舊同桌吃","你坦白說，很多人一起講話會聽不清。某人用筷子敲敲飯盒，約定下次。","你真正盼望的，是那個不用爭着說話的午休。",{condition:4,relationships:2}),
    ],
  },
  {
    id:'F24',title:"筆記借出去之後",eligible:(s,a)=>a>=15 && (s.education==='college'||!!s.learning||!!s.last.college),person:"同學",
    setup:"某人來借筆記。你讀過的頁數不少，偏偏指到最常用的一步時，講不出為甚麼。",join:"把看不懂的那一頁帶來",
    enter:"你第一次把錯題留在正中間，某人在旁邊寫下自己的做法。",years:1,later:"再有人借這本簿，你想留下哪一種答案？",
    choices:[
      turn("一起做一頁新手也能試的例題","你把術語刪掉一半，對方才敢說第一行已經看不懂。","後來有人照那一頁自己做到最後；你記起當初自己也需要一道入口。",{knowledge:5,relationships:2}),
      turn("請某人用手上的工作反過來教","某人用兩件實物讓你試次序，你在書頁旁留下一個沾灰的指印。","你忘過題目的正確寫法，卻記得手指第一次把兩件東西放對的位置。",{knowledge:4,happiness:2}),
    ],
  },
  {
    id:'F25',title:"沒有回音的信封",eligible:(s,a)=>a>=18 && a<=30 && s.residence.country==='JP' && !s.job && ((s.date>='1993' && s.date<'2005')||(s.date>='2009'&&s.date<'2012')),person:"求職伙伴",
    setup:"佈告板上換了紙，能投的職位仍然很少。某人問你今早有沒有信，你反問他吃過飯沒有。兩個人都知道為甚麼改口。",join:"帶一封未寄出的申請來碰面",
    enter:"你們沒交換履歷，只各自圈出一行寫得不像自己說話的句子。",years:1,later:"那個早晨過後，你再翻到信封背面兩人的字。下一份機會要從哪裏找？",
    choices:[
      turn("先練好自己能示範的一件事","你拿一件舊成品解釋怎樣做。第一次講到一半沒有先賠笑。","後來再有人問資歷，你先把做過的那件事拿出來。信封一直留在工具旁。",{knowledge:5,condition:2}),
      turn("跟伙伴交換可負擔的通勤範圍","你們在紙上劃出回程。某人圈的地方跟你不同，你頭一次敢說哪一趟太貴。","你仍記得某人沒有催你投遍每一處，只把一個負擔得起的地址留給你。",{relationships:4,knowledge:2}),
    ],
  },
  {
    id:'F26',title:"工牌背面的手勢",eligible:(s)=>!!s.job && serviceYears(s)>=3,person:"舊同事",
    setup:"你入職時有人用手勢教過你交班。現在新來的某人看着同一個手勢，點了頭，手卻還停着。",join:"讓新人示範他以為的意思",
    enter:"他做出完全相反的次序。你想起自己第一天也不敢問。",years:2,later:"某人留下的工牌套裏多了一張小紙。你想怎樣把懂得的事傳下去？",
    choices:[
      turn("讓新人替手勢改名","他取的名字很笨，卻人人一聽就懂。你笑得最遲。","日後聽見別人喊那個笨名字，你就知道某人教過下一班。",{relationships:5,knowledge:2}),
      turn("把最易漏的一步寫在工牌背面","你留下一個空格，請接班者自己打勾。交班時第一次沒有折返。","有一張紙背換了筆跡，你看見那個勾就安心下班。",{knowledge:4,condition:3}),
    ],
  },
  {
    id:'F27',title:"第一個有餘額的月尾",eligible:(s)=>!!s.job && s.income>s.livingCost && serviceYears(s)>=1,person:"朋友",
    setup:"扣走開支後，今個月還剩一點。某人看見你數了兩次，說：「你上次連回程都要重算。」",join:"在帳簿留一格由自己決定",
    enter:"你沒急着填，光是可以遲一點才決定，晚飯已經吃得輕鬆些。",years:1,later:"那一格可以替哪一種日子留位置？",
    choices:[
      turn("先列出換工時最少要留的生活費","你把房租和車費分開寫，第一次敢認真看另一份職位。","後來再望着新職位猶豫，替你爭取考慮時間的是那一小格。",{knowledge:4,condition:3}),
      turn("和某人約一次不用趕尾班的下午","你們各自留出一段時間，到場才決定做甚麼。約得成已經很高興。","後來最記得的是沒有急着看鐘的那一刻。",{relationships:4,happiness:4}),
    ],
  },
  {
    id:'F28',title:"卡帶尾的半句話",eligible:(s,a)=>s.residence.country==='JP' && a>=10 && a<=23 && s.date>='1975' && s.date<'2001',person:"同學",
    setup:"在某處，某人借你的卡帶偏偏在最想聽的地方轉面。你守在機旁按停，意外聽見錄歌之前收進去的笑聲。",join:"把帶盒上的歌名重抄一次",
    enter:"你把笑聲的位置留白。某人還帶來一支鉛筆，教你把鬆了的帶捲回去。",years:3,later:"再取出卡帶，那半句笑聲要怎樣留下？",
    choices:[
      turn("只抄下兩個人聽見的那句","你們聽了三次仍然各寫各的，結果把兩張紙並排放回盒裏。","很久以後，你不用播歌也記得某人在哪個字先笑。",{happiness:4,knowledge:2}),
      turn("借盒給另一個人，讓他寫聽見甚麼","盒底回來時多了一種筆跡。原來你們都以為不值一提的一聲，也有人聽到。","後來有人問起童年最熟的歌，你先想起那個被傳過幾手的盒。",{relationships:5,happiness:1}),
    ],
  },
  {
    id:'F29',title:"兩代人的第一首歌",eligible:(s,a)=>a>=15 && s.date>='2015' && (s.fan.active||witnessed(s,'F28')),person:"朋友",
    setup:"某人遞來耳機，第一首播完，下一首自己接上了。你們爭論了一路：兩首之間究竟應不應該留點空白？",join:"各自排一份只有三首的歌單",
    enter:"某人挑得飛快，你為最後一首留了整晚。",years:1,later:"交換歌單那天，先開口的人問的是歌與歌之間那幾秒。",
    choices:[
      turn("把每首歌從哪裏聽來寫進去","你多寫一行關於放學路上的事，某人這才明白你為甚麼選那一首。","那份歌單換過播放方式，你寫的放學路線卻一直跟着它。",{relationships:4,knowledge:3}),
      turn("輪流決定今天在哪一首停下","兩個人第一次停在一首歌中間，安安靜靜把剛才沒講完的話說完。","後來再想起某人，你記得一首沒有播完的歌。",{condition:3,happiness:3}),
    ],
  },
  {
    id:'F30',title:"只想聽副歌的晚上",eligible:(s)=>heat(s)>=0 && heat(s)<40,person:"朋友",
    setup:"某人準備了一串作品，你只認得副歌。對方剛要從第一年講起，你卻最想知道剛才那句誰唱。",join:"只請對方重播那一句",
    enter:"某人停下介紹，讓你自己找出想再聽的聲音。",years:1,later:"某人沒有再考你人名。今次你想怎樣聽？",
    choices:[
      turn("保留一首下班放學都聽得完的歌","你把其他頁合起來。短短一段，今天真的聽完了。","那首歌還是很短。你記得曾有人讓你聽得少也可以開口談。",{condition:4,happiness:2}),
      turn("各挑一句互相猜是哪首","某人猜錯你的，兩個人笑了好一陣。下一次終於由你先出題。","你仍記得第一次讓熟悉每首歌的人猜錯的那一句。",{relationships:4,knowledge:2}),
    ],
  },
  {
    id:'F31',title:"借來的一晚節目表",eligible:(s)=>heat(s)>=40 && heat(s)<70,person:"朋友",
    setup:"聚會有人想從頭講起整套節目。某人指着你的手帳問：「如果只剩半小時，你想帶我看邊段？」",join:"排一場只有兩段的分享夜",
    enter:"你第一次要親手刪去喜歡的部分，才讓另一個人有空說話。",years:1,later:"某人把上次的節目表還給你，兩行之間加了第三行。",
    choices:[
      turn("留半場給第一次來的人選","你最想播的那段沒播成，卻遇上一首自己漏聽了很久的歌。","某人後來也帶新朋友來，進門就問他想留哪半場。",{relationships:5,knowledge:2}),
      turn("保留原次序，寫信解釋點解這樣排","某人讀到第二段才說，原來你最着緊的是中間那句呼應。","那兩行次序一直沒改，旁邊的字卻愈寫愈像你自己。",{knowledge:4,happiness:3}),
    ],
  },
  {
    id:'F32',title:"散場後最後一卷膠帶",eligible:(s,a)=>a>=16 && heat(s)>=70,person:"歌迷",
    setup:"自辦歌迷聚會散場後，某人發現只剩你一個收拾。你太熟手，大家都以為你喜歡做最後走的人。",join:"把收尾也寫進下次的當值表",
    enter:"你手中的膠帶交給某人，第一件要決定的事竟是誰可以早走。",years:2,later:"又到聚會前一晚。某人把當值紙放回你面前，最後一欄空着。",
    choices:[
      turn("今次自己留早走的一格","你中途離開時沒有回頭數箱。回到家已經有人報平安。","你記得的不只是做成了多少場，還有一次放心先走的背影。",{condition:5,happiness:1}),
      turn("陪新來的人一起收尾一次","某人拆得慢，你沒有搶回膠帶。兩個人的名字並排寫在紙底。","下回看見新人替別人留路，你知道那晚慢慢等是值得的。",{relationships:5,condition:-2}),
    ],
  },
  {
    id:'F33',title:"海那邊寄來的座位圖",eligible:(s,a)=>a>=12 && heat(s)>=0 && travelTier(s.residence)>=5,person:"朋友",
    setup:"在某處，某人把自己畫的座位圖攤開。你們都想像過坐在裏面，帳簿卻提醒你，往返本身已是一趟旅行。",join:"用座位圖約一場本地聽歌會",
    enter:"你先畫兩張椅，某人拿茶杯當舞台，把它推到你看得見的位置。",years:2,later:"座位圖摺到只剩手掌大。再打開，兩張椅應該朝哪裏？",
    choices:[
      turn("把真正出門所需的車費和空檔列好","你寫下仍未夠的那一欄，這回不必假裝一定成行。","後來望着票務消息，你先記得家裏那兩張可隨時坐下的椅。",{knowledge:4,condition:2}),
      turn("把椅子轉向對方，讓大家輪流選","某人終於可以揀一首你不熟的。沒有誰要對着空舞台解釋為甚麼喜歡。","你最掛念的現場，是那次畫在紙外、面對面坐的一排位。",{relationships:5,happiness:3}),
    ],
  },
  {
    id:'F34',title:"高興的事打給誰",eligible:(s,a)=>a>=16 && friends(s).length>=1 && (s.wellbeing>=70||witnessed(s,'F23')||witnessed(s,'F31')),person:"朋友",
    setup:"散步途中遇上件好事，你拿起電話，撥號前卻愣了愣。某人上次耐心聽完你說，後來過得怎樣，你竟答不上。",join:"先約某人重走一小段路",
    enter:"你把最想說的事留到第二個街口。第一個街口由對方開口。",years:2,later:"再走到那裏，你們想留下怎樣的習慣？",
    choices:[
      turn("先留一段安靜，等對方開口","兩個人走過第一個街口都沒說話。第二個街口，某人終於說最近其實有點累。","你忘了那天究竟想報甚麼喜，卻仍記得自己終於沒有搶着講的那一段路。",{condition:3,relationships:4}),
      turn("各寫一件最近值得高興的小事","某人寫了今天有人準時赴約。你拿着紙，在路口站了好一會。","往後愈忙你愈記得準時到；原來你赴的那個約也能是別人的好事。",{happiness:5,relationships:2}),
    ],
  },
];
export const fanPathsGeneration=chapters.map(scene);
