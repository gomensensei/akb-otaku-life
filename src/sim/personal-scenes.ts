import {hasPairedYears,hasChoicePages} from './journal-editions';
import type {State} from './engine';
import {hasErrandPages,hasLaterPages,hasPersonalScenes} from './journal-editions';
import type {ExperienceOffer} from './experience-types';
import {JOBS} from './jobs';

type InvitationDetails=Pick<ExperienceOffer,'id'|'actor'|'item'|'place'>;
type Invitation=InvitationDetails & {date:string};
export type PersonalScenes={invitations?:Invitation[]; used:Record<string,number>; last?:number};
type Scene={key:string; line:string};
const year=(date:string)=>Number(date.slice(0,4));
function book(s:State){return s.annual!.personalScenes??={used:{}};}

// Leaving an offer on the shelf is a decision; the player has not visited the place.
export function keepInvitation(s:State,offer:InvitationDetails){
  if(!s.annual || !hasPersonalScenes(s.version))return;
  const entries=book(s).invitations??=[];
  if(entries.some(entry=>entry.id===offer.id))return;
  entries.push({id:offer.id,actor:{...offer.actor},item:offer.item,place:offer.place,date:s.date});
}

function fanScenes(s:State):Scene[] {
  const h=s.annual?.personal?.ordinaryYears, kind=h?.active.diary;
  const thread=kind && h?.threads[kind];
  if(!thread || !thread.title || thread.since>=year(s.date))return [];
  const title='《'+thread.title+'》';
  if(kind==='private')return [
    {key:'margin:voice',line:'你想抄一段關於'+title+'的介紹給別人看，抄到自己以前加的那一句，筆停了。那句只寫給當時的自己。你把介紹另抄在紙背，留下原頁；這回連塗黑它也捨不得。'},
    {key:'margin:correction',line:'重看'+title+'那頁，你當年親手寫的「開心」下面，紙都快穿了。今天終於敢在旁邊寫「其實有點妒忌」。你本來想把新添的那句擦掉，這回只把本子合上。'},
    {key:'margin:two',line:'要收起舊物，你本來只打算留'+title+'的封面。自己補在背面那幾個字卻沒法撕下來。你另外裁了個套，正面朝外，想讀背面的時候才自己翻。'},
    {key:'margin:later',line:'聽人談起'+title+'，你沒有跟他爭那晚的事。回家打開從前那一頁，你把今天忍住沒講的半句寫在旁邊。兩次墨色隔了那麼遠，問的居然還是同一件事。'},
  ];
  const n=thread.reader?.name??'家人';
  const loan=Object.values(s.fanLife?.scenes?.loans??{}).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const scenes:Scene[]=[
    {key:'reader:pause',line:'你曾把'+title+'那頁推到'+n+'面前。後來要把它收進冊子，你特地留了半頁空白：上次是你講得太久，連對方想從哪句開始都沒問。'},
    {key:'reader:postscript',line:hasPairedYears(s.version)?'上回你把手帳攤給'+n+'看，對方的手指停在「回家」。今天你把短箋放進那隻手裏：「後來你怎樣走回去的？」對方在背面畫了一段繞遠的路：「我那天還不想開門。」你讓對方把原頁也帶去，隔天翻開，兩個人的字已排在一起。':'你一直以為'+n+'看你那頁是為了歌名。後來自己整理'+title+'的札記，才記起對方停手是在你寫「回家」的地方。你另寫一張短箋，這次只問那晚告別之後的事。'},
    {key:'reader:copy',line:'想再讓人讀'+title+'時，你把自己那段重新抄清，'+n+'讀過的舊頁仍完整留着。你留了個信封給對方裝回話，封面只寫「也想聽你那天怎麼過」。'},
  ];
  if(loan)scenes.unshift(
    {key:'loan:hand',line:'清點唱片架，你摸到當年夾在架上的字條。上面是你自己的筆跡：「《'+loan.disc+'》，借給'+loan.name+'。」那回是你捨不得拆開最喜歡的那首，又是你把整盒交到對方手裏。你把想問的歌名從字條上擦掉，想等對方自己選。'},
    {key:'loan:turn',line:'整理《'+loan.disc+'》的歌詞時，你特地多留一行。以前把自己的碟借給'+loan.name+'，還想考人記住哪句；今天你想知道對方在哪裏按過停。兩種記法終於可以放在同一張紙上。'});
  return scenes;
}

function missedEvening(s:State,who:string,item:string):string{
  const start='有人問起'+item+'後來怎樣。你說：「那天我留在家裏，沒有去。」';
  const family=s.annual?.origins?.family, era=s.annual?.origins?.era;
  const song=s.annual?.fanPaths?.records.F01;
  if(song?.entered && song.entered<s.date && song.choice===0)return start+'有人以為你留在家裏一定沒甚麼可講。你倒想起廚房那首歌：當年是你用筷子敲下一拍，家人才肯唱下去。你找出後來錄給他自己聽的那段，這回先問他肯不肯一起聽。聽到兩人一起笑的地方，你也不再惦記當晚錯過了甚麼。';
  if(family?.id==='family-two-plans' && family.first===0 && family.firstDate<s.date)return start+'你有次選了陪門外那個人修門鈴，廚房裏留給你搓的麵糰沒有等你。後來吃到那個扁麵包，才知道有人失望了還是有替你留。今次推了'+who+'的約，你記得早些說：「不用等我開場，散了來找我，我想聽你講。」';
  if(family?.id==='family-soup' && family.first===0 && era?.id==='era-two-handwritings' && era.first===0 && era.firstDate<s.date)return start+'你舀湯時記得那位掌勺的長輩喜歡薑，便先留下他那碗。他坐下來，用湯匙敲了敲桌沿，問你還記不記得以前畫過那扇合不上的門。你敲回去，他笑到要把碗放低。那場聚會你說不出來；這頓飯你倒有話想講給人聽。';
  return '有人問起'+item+'後來怎樣。你差點照別人講過的複述，話到了嘴邊卻說：「我那天想自己待一會，沒有去。」承認錯過時有點酸，你還是把故事留給在場的人講。';
}

function freeEvening(s:State,age:number):Scene[] {
  const a=s.annual!, records=a.experiences;
  const offer=a.personalScenes?.invitations?.slice().reverse().find(entry=>year(entry.date)<year(s.date) && records?.onShelf?.includes(entry.id) && !/球|記分/.test(entry.item+entry.place));
  if(!offer)return [];
  const n=offer.actor.name, item=offer.item;
  return [
    {key:'own:place',line:n+'那次約你時提過'+item+'。你把那天空了出來，最後決定留給自己，還特地說不用預你的位。到了約好的鐘點，你仍然有點掛心；隔天聽人說起，你肯問自己錯過了哪一段。'},
    {key:'own:date',line:'你重新翻到'+n+'留下的邀約，沒有把原來推掉的那天補寫成去過。你把下一個想獨處的下午也空着，另外挑了一個真想見面的日子。兩個日子都由你自己定。'},
    {key:'own:cost',line:missedEvening(s,n,item)},
    {key:'own:door',line:'以前收到'+n+'的邀約，你怕直說想歇一晚，老把日子拖着。今天又要回覆人，你提早講清楚，還把本來預備好的藉口劃掉。'+(age<18?'那天下午你一個人慢慢收好書包，第一次不用從窗邊探頭看人走了沒有。':'收工時你照原定時間熄燈。原來一晚真正留給自己，連想改主意也來得及。')},
  ];
}

function declinedInvitation(s:State){
  return s.annual?.personalScenes?.invitations?.slice().reverse().find(v=>s.annual?.experiences?.onShelf?.includes(v.id));
}
const turnedDownInvitations=(s:State)=>!!declinedInvitation(s);
function homeScenes(s:State):Scene[]{
  const h=s.annual?.personal?.ordinaryYears,kind=h?.active.family;
  if(!kind || (h?.threads[kind]?.since??Infinity)>=year(s.date))return [];
  const quiet=declinedInvitation(s);
  if(kind==='errand' && quiet)return [
    {key:'errand:home-time',line:'上回你自己把家裏的差事跑完，回來累得沒吃幾口。這趟你也肯去，但出門前便講明傍晚要回來歇息。臨走有人想多塞一張單給你；你把它留在桌上，第一次準時吃上了自己那碗飯。'},
    {key:'errand:leave-light',line:'家人把要買的東西遞來，又把外套留在門邊，以為你回來還要赴約。你告訴他：「我已經跟'+(quiet.actor.id==='family'?'家裏':quiet.actor.name)+'說了，今天不去，想在家睡一會。」上回跑完腿還怕掃興，連累也不敢講。這回醒過來，才發現家人替你把外套掛好了。'}
  ];
  if(kind==='errand')return [
    {key:'errand:meal',line:hasErrandPages(s.version)?'上回幾個人對着行程表各自擦掉一個約，還是拼不出交接的時間。你原有一個空下午，看見家人又拿起電話想跟人改期，便把整張清單收到自己口袋：「別再打了，我去就行。」回來還有人給你留飯，你只說不累。今天再出門，你在清單背面補了當年沒講的半句：「我那時其實很想有人來接我最後一程。」正面給家人看，背面暫時留給自己。':'你曾經把全家那趟差事一個人接下來。這回準備出門，你先掀開鍋蓋，把晚飯分了一碗留給自己。以前回來太累，還要站着分菜，連想坐下都不敢說。'},
    {key:'errand:receipt',line:'收拾外套，口袋裏那張單是你上回自己跑完整趟留下的。家人以為沿路有誰幫你拿過，聽你講起中途換了幾次手才恍然。這次你肯在出門前先問，回來能不能有人到門口接。'},
  ];
  if(kind==='divided')return [
    {key:'split:table',line:'又有家事要辦，你把原來一口答應就能拿走的袋子放回桌上。上次你跟家人拆開來做，中間少說了一步，兩邊都跑了同一趟。這次大家各自說出最後交到誰手裏，你才拿起自己那份。'},
    {key:'split:supper',line:'你原想從頭到尾自己弄好這頓飯，揭開鍋才想起，上次把事情拆開，各人其實記得不同的步驟。你退開讓人掌勺，自己收拾桌面。坐下來時，竟連飯焦都有人記得給你留。'},
  ];
  return [];
}

function workScenes(s:State):Scene[]{
  const work=s.annual?.personal?.workYears;
  if(!work || !s.job || s.workplace?.startedAt!==work.startedAt || s.employment?.arrangement==='leave' || year(work.since)>=year(s.date))return [];
  const job=JOBS[s.job].name;
  if(work.role==='teach')return [
    {key:'teach:off',line:'做'+job+'時你只應承把手藝教給新人。對方這回自己做完，把東西放在你手心等你驗。你忍住沒替他多修一下，讓他親自交出去。收工後他才告訴你，這是頭一回有人直接向他道謝。'},
    {key:'teach:wrong',line:'新人照你的口訣做，偏偏在你沒說出口的那一步卡住。你把手上的活交給他，請他教你錯一次。輪到你出錯，你們才找出他一直不敢問的是甚麼。'},
  ];
  const quiet=declinedInvitation(s);
  if(work.limited || quiet && !s.fan.active)return [
    {key:'lead:boundary',line:(work.limited?'你把自己能值的時段親手填過，這回收到一張改過的更表。':'現在是你排整班的更，你也把自己要走的時刻填在上面。')+'收工有人追着叫你簽名。你請他找當值的人，把電話留在桌上。第二天回來，簿上多了一個你以外的簽名。'+(quiet?'人家問你走得那麼急，是去見誰。你笑說：「沒約人呀。上次我已經推過一個約，怕人介意，一晚都在想怎樣補回。昨晚我只想睡覺，醒來飯都涼了，還是覺得值得。」':'那個接更的人笑說昨晚總算輪到他自己決定。')},
    {key:'lead:night',line:'大家又來問更。你先交出自己能做的時段，再跟人約好幾點交接。有人笑說既然是你排，何必寫自己的；你說以前答應留給自己的一晚，最容易就是被自己抹掉。那晚你準時把門匙交了出去。'}
  ];
  if(work.first.role==='teach' || work.previous?.role==='teach' || work.from==='teach')return [
    {key:'lead:after-teaching',line:'以前你肯留下來，是為了教會那個新人；他自己交完手上的活，你便可以回家。到了'+job+'這份工，你要替整班人排更。有兩人同時想走，你差點又只顧坐在身邊那個，直到門外也有人問：「我可以入來講嗎？」你把門撐開，留另一張凳給他。'+(s.annual?.personal?.ordinaryYears?.active.diary==='told'?'你曾把自己的手帳拿給別人讀，最怕人看完默默走開。散會時你把更表遞給門外那位：「你看過再講，我還在。」':'')},
    {key:'lead:two-hands',line:'做'+job+'要你簽整班的名字。你想起以前教新人，最難是把手拿開讓他做完。這回有人調更，你請兩人各講自己能接哪一段，最後卻把筆拿回來：是你排的更，這個決定該由你去解釋。'}
  ];
  return [
    {key:'lead:answer',line:'做'+job+'接過帶班後，最難的是同時有人想早走。你原本叫先來的人自己找替手，話說一半又改口。你逐個問好，再親自把結果告訴等得最久的那個人。'},
    {key:'lead:pay',line:(work.trial?'當初你開口爭取帶班的津貼。':'當初你答應接下帶班的位置。')+'這天有人拿着自己少算的一更來找你。你原想收工再處理，看到他把車費在掌心數了一遍，便先跟他核清。付出去的那一更，這回有個人等着用。'},
  ];
}

// If no other personal chapter is due, the following school year can show what studying alone cost.
export function afterExam(s:State,age:number):string|undefined{
  if(!hasPersonalScenes(s.version) || age<12 || age>19 || !s.annual)return;
  const y=year(s.date), journal=book(s);
  if(journal.used['exam:evening'] || !s.log.some(row=>row.kind==='life' && year(row.date)===y-1 && row.causes[0]==='把那幾題弄懂才走'))return;
  journal.used['exam:evening']=y;
  if(turnedDownInvitations(s))return '上回放學你決定留低把功課弄懂，出門時走廊已經熄燈。第二朝才發現朋友為你留了半塊餅，袋口擰得太緊，餅都碎了。今次又想一個人做完，你先走去告訴他：「今天也不用等我。明早一起吃，好嗎？」你們索性當面把餅分了。';
  if(hasChoicePages(s.version) && s.annual.personal?.ordinaryYears?.active.yard==='wall'){
    const pair=s.log.find(row=>row.causes[0]==='一人做半頁，再交換試一次');
    const partner=pair?.text.match(/^你和(.+?)各在紙上佔一邊/)?.[1];
    if(partner)return '上回你跟'+partner+'一人做半頁，換手試才發現，自己跳過的步驟別人根本跟不上。今天對方又帶來一個卡住的地方。你把自己改了好幾遍的原頁攤給他看，沒有替他填。他試通了，問可不可以帶去教下一個人。你把整本放進他手裏；隔天他來還，你最想知道的是那個人怎樣自己做完。';
  }
  if(hasLaterPages(s.version) && s.annual.personal?.ordinaryYears?.active.yard==='wall')return '上回你想把不懂的地方學會才回家，朋友在門外等到天黑。這次你乾脆把自己寫了又改的那頁帶出去，交給他看：「我就卡在這裏。」他看完翻到背面，講的是他試錯過的另一個辦法。明早輪到他要用，你把自己那本借給他帶走。';
  return '以前是你自己留下來練到天黑的。今天朋友在門口等，你把沒弄明白的那一步摺起來，約他明早來試。走到街上兩人才發現，平日除了問功課，原來還沒問過對方喜歡做甚麼。';
}

export function personalYear(s:State,age:number,usual:string):string|undefined{
  if(!hasPersonalScenes(s.version) || !s.annual || age<8)return;
  const y=year(s.date),journal=book(s);
  const threads=s.annual.personal?.ordinaryYears?.threads;
  const schoolChapter=hasLaterPages(s.version) && [threads?.diagram,threads?.later,threads?.scores,threads?.bench].some(t=>t?.last===y);
  const hasSchoolImage=schoolChapter || /球|記分|同桌|交卷|交了卷|最後一題|分隊|場邊/.test(usual);
  if(journal.last!==undefined && y-journal.last<(hasSchoolImage?2:3))return;
  const art=fanScenes(s), own=freeEvening(s,age);
  const quieter:Scene[]=[];
  if(age>=18 && own.length && !s.fan.active){
    const limit=s.annual.personal?.moments.find(m=>m.kind==='limit');
    if(limit && year(limit.date)<y)quieter.push({key:'terms:cost',line:'舊更紙上還有你親手劃出的時段。你記得那天要把可做和不可做的都講清楚，對方那天只好另外找人，那張紙交出去時你的手其實在抖。今晚有人來約，你想了一會，把慳下來的時間留住，決定午飯再見。'});
    const study=s.annual.personal?.ordinaryYears?.threads.reference;
    if(study && study.since<y)quieter.push({key:'study:index',line:'你自己借過的薄書又翻到了那頁。朋友想讓你直接示範，你先把椅子往窗邊移開，讓出一段誰也不用應付的時間。等你弄清楚了，才回來教第一次卡住的地方。'});
    const sleep=s.annual.personal?.ordinaryYears?.threads.sleep;
    if(sleep && sleep.since<y)quieter.push({key:'sleep:plans',line:'上回把唯一的空晚留給睡眠，今天有人約宵夜，你先看明早幾點起床。你自己提議在午飯時見。對方竟也鬆了口氣，把鬧鐘關掉給你看。'});
    if(s.job)quieter.push({key:'job:door',line:'散工前有人提議續攤，幾雙眼都在等你答。你想起以前把邀約推了又怕沒人再找，這次自己把外套拿起來：「今晚我想早走。明早你還想說的話，我在。」第二天到了，對方留給你的是早餐的位置。'});
  }
  const groups=[art,own,homeScenes(s),workScenes(s),quieter].filter(g=>g.length);
  // Prefer a thread with few published chapters. Exhausted threads rest until a new life choice is available.
  groups.sort((a,b)=>a.filter(v=>v.key in journal.used).length-b.filter(v=>v.key in journal.used).length);
  for(const group of groups){
    const scene=group.find(v=>!(v.key in journal.used));
    if(!scene)continue;
    journal.used[scene.key]=y;journal.last=y;
    return scene.line;
  }
}
