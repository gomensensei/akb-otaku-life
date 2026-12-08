import { hasLaterPages, hasPersonalScenes, hasStoryJournal, hasMidlifeJournal, hasFanPaths } from './journal-editions';
import { recordOrdinaryChoice, ordinaryYearLine, resumeOrdinaryYears, type OrdinaryYears } from './ordinary-years';
import { recordWorkChoice, workplaceYear, resumeWorkYears, type WorkYears } from './workplace-years';
import type { Choice, Pending, State } from './engine';
import { JOBS, type Career } from './jobs';
import type { VitalChange } from './annual-stories';
import {newShift} from './lost-shifts';
import { hash } from './random';

type School = 'lead'|'outside'|'pair'|'score'|'observe';
type Work = 'promote'|'mentor'|'limit'|'layoff'|'rehire';
type Home = 'household'|'share'|'quiet';
type Kind = School|Work|Home;
type Domain = 'school'|'work'|'home';
type Anchor<K extends Kind> = { kind: K; date: string };
export type PersonalMilestone = { date: string; text: string; domain: Domain; kind: Kind };
export type PersonalHistory = {
  workYears?: WorkYears;
  ordinaryYears?: OrdinaryYears;
  firstWorkLesson?: {job:Career; since:string; year:number; returned?:boolean};
  firstObject?: number;
  school?: Anchor<School>; latestSchool?: Anchor<School>; work?: Anchor<Work>; home?: Anchor<Home>;
  promotions: number; previousPromotionJob?: Career; openLoss?: {date:string;job:Career};
  choices: Record<string,number>; pages: Record<string,number>; moments: PersonalMilestone[];
};
type Scene = { line: string; change: VitalChange; key?:string };
type PersonalScene = Scene & {domain: Domain; kind: Kind};
export const hasPersonalHistory = (s: State) => hasStoryJournal(s.version);
export function newPersonalHistory(): PersonalHistory {
  return {promotions:0,choices:{},pages:{},moments:[]};
}
export function personalMilestones(s: State): PersonalMilestone[] {
  return [...(s.annual?.personal?.moments??[])].sort((x,y)=>x.date.localeCompare(y.date));
}
function remember(s: State, domain: Domain, kind: Kind, text: string, date=s.date): void {
  const m=s.annual?.personal;
  if (!m || !text) return;
  const indices=m.moments.flatMap((p,i)=>p.kind===kind?[i]:[]);
  // Keep the first scene of a kind and its two most recent developments.
  if(indices.length>=3)m.moments.splice(indices[1],1);
  m.moments.push({date,text,domain,kind});
}

const firstObjects = [
  ['家人摺了條方巾墊在你臉旁。換過乾淨那條，你還是先摸一摸布角才肯睡。',
    '有一天方巾掉在桌腳。你扶着椅子站起來，把它撿回，連旁邊大人伸出的手也忘了拉。',
    '你學會把方巾一下一下摺小，又一下攤開。大人問這是甚麼，你認真答，這是一張小床。',
    '門快關上，你把方巾交給家人，叫對方替你保管，到接你回家時才可以還。',
    '兩個小孩替玩偶收拾行李。你把那條洗得發軟的布找出來，原來一隻小小的手也能替別人蓋好被子。',
    '整理上學要帶的東西，你沒有帶那條方巾，只在出門前把它的四個角摺得一樣齊。'],
  ['晚飯用的木匙碰到碗沿，你忽然停止哭聲。有人試着再敲一下，你朝聲音轉過臉。',
    '你扶着桌腳站穩，伸手要那把木匙。飯還不會舀，你已經會把匙柄準確地遞回另一隻手。',
    '你把匙倒過來當成話筒，咿咿呀呀說個不停。今天一家人吃飯，都要先等你說完才許開動。',
    '你把午飯潑了一點，自己跑去找布。晚飯時大人把木匙重新交給你，你小心地再舀了一遍。',
    '玩煮飯時你堅持要問每一個人吃甚麼，連空椅子也有一小碗。原來你把飯桌上的次序都記住了。',
    '出門前你已經能自己吃完早餐。家人伸手想替你擦嘴，你拿起布說，這次讓我來。'],
  ['家人搖一搖那隻小布袋，你就朝窸窣聲伸手。幾次都抓不住，抓住了便捏得很緊。',
    '你把小布袋夾在手臂下，走出去又折返。袋子是空的，你卻忙着把它送到每個人手上。',
    '袋裏只有一塊積木，你搖了半天，終於知道要把開口朝下。積木落到桌上的聲音讓你笑了一整晚。',
    '第一次離開家人去陌生的房間，你把布袋折進口袋。進門時摸到那道粗粗的縫線，腳步才敢往前。',
    '你把畫好的小屋折進布袋，拿給剛認識的小孩看。對方添了一扇門，兩個人從此都進得去。',
    '家人替你準備新的書袋，你自己把舊布袋的提帶套在椅背。以後放學開門，它還會在這裏等你。'],
];
export function childhoodPage(s: State,index:number): string|undefined {
  const m=s.annual?.personal;
  if(!m||index<0||index>=6)return;
  if(index===0)m.firstObject=hash(s.config.seed+':first-object')%firstObjects.length;
  return m.firstObject===undefined?undefined:firstObjects[m.firstObject][index];
}

// Upgrade only after the old command stream has replayed and its checksum passed.
// Reconstruct anchors from recorded personal outcomes, never from an unchosen offer.
export function enablePersonalHistory(s: State): void {
  const a=s.annual;
  if(!a || a.personal || !hasPersonalHistory(s))return;
  const m=newPersonalHistory();a.personal=m;
  let job:Career|undefined;
  const jobId=(name:string)=>(Object.keys(JOBS) as Career[]).find(k=>JOBS[k].name===name);
  for(const row of s.log){
    if(row.kind!=='life')continue;
    const cause=row.causes[0],text=row.text,date=row.date;
    let school:School|undefined;
    if(cause==='跑進去接球'||cause==='試着替大家分隊'){
      if(text.startsWith('你喊了一聲'))school='lead';
      if(text.startsWith('你剛走近'))school='outside';
    }else if(cause==='先叫對方的名字'||cause==='邀旁邊的人一起練')school='pair';
    else if(cause==='替比賽記分')school='score';
    else if(cause==='先坐下來看他們怎樣玩')school='observe';
    if(school){const anchor={kind:school,date};m.school??=anchor;m.latestSchool=anchor;remember(s,'school',school,text,date);continue;}
    const newRole=text.match(/^你記下第一天做(.+?)要帶的東西/u);
    let work:Work|undefined;
    if(newRole||cause==='接下服務業的職位'){
      job=newRole?jobId(newRole[1]):'service';
      if(m.openLoss){work='rehire';delete m.openLoss;}
    }else if(cause==='失去工作，下一次結算起不再領這份薪金'){
      work='layoff';const lost=jobId(text.split('的排班縮減')[0]);if(lost)m.openLoss={date,job:lost};job=undefined;
    }else if((cause==='接下帶班的位置'||cause==='爭取有津貼的帶班試任')&&text.includes('每月多領')){
      work='promote';m.promotions++;if(job)m.previousPromotionJob=job;else delete m.previousPromotionJob;
    }else if(cause==='只答應教會新人')work='mentor';
    else if(cause==='把自己能做的時段寫清楚')work='limit';
    if(work){m.work={kind:work,date};remember(s,'work',work,text,date);continue;}
    const home:Home|undefined=cause==='一起把事情拆開來做'?'household':cause==='把那一趟接下來'?'share':cause==='留一晚好好睡'?'quiet':undefined;
    if(home){m.home={kind:home,date};remember(s,'home',home,text,date);}
  }
  if(s.job)delete m.openLoss;
}

const schoolPages: Record<School,{young:string[];teen:string[];grown:string[]}> = {
  lead:{
    young:['午飯後，兩個孩子捧着球等你決定先玩甚麼。你被問得有點煩，索性把第一輪交給站得最遠的那個人。','班裏有人提議讓新人先挑。你本來已經伸出手，想了想，把磨白了邊的球傳了過去。','雨下個不停，球不能出室外。有人轉頭看你，才發現平常連沒球時玩甚麼，大家也習慣等你想。'],
    teen:['組員又要你做第一個發言的人。你把球場上用過的方法拿來，每人說一句才輪到你；最少說話那個人的主意最好。','有人嫌你甚麼都愛帶頭。放學經過球場，你想起大家過去總在等你，一時竟分不清那是信任還是習慣。','輪到你報上大家的名字，你刻意放慢，等後排的人說完。你還記得當年球場上被漏掉的人站在哪裏。'],
    grown:['飯桌上一時沒人拿主意，你差點替大家決定，忽然想起球場上那隻伸得最快的手。這次你先問沒出聲的人想去哪裏。','看見孩子捧着球等別人分隊，你記起當年人人問你怎樣玩。如今你知道，被等候的人有時也想歇一歇。']},
  outside:{
    young:['那句「人夠了」還留在耳裏。下次有人邀你，你先問是不是已經分好隊；對方真把球滾過來，你才除下書包。','隊伍又排開了，你往角落望了一眼。有個孩子也在假裝綁鞋帶。你走過去說，兩個人也能玩。','有人忘了叫你的名字，這次你沒有扮作要走。你把名字再說一次，聲音很小，對方總算聽見。'],
    teen:['分組名單傳到你手裏，你先看最後一行。有個名字還沒填進去，你太熟悉那種等別人開口的感覺。','朋友遲到，你忽然又想到當年在圈外站着的午休。等他氣喘着走來，你才說出剛才其實很怕被放下。','有人問你為甚麼特意留一張空椅。你本來想說「沒甚麼」，最後還是說了那年沒被揀進隊的事。'],
    grown:['聚餐名單傳來時少了一個名字。你想起當年自己轉身走出球場的樣子，把遺漏的人補回去，才按下送出。','有人站在門口說只是路過。你認得那種怕自己多餘的口氣，把椅子往旁邊挪了半步。']},
  pair:{
    young:['牆上的粉筆線給雨沖淡了。上次陪你練球的同學帶來半截粉筆，要你站回原處，一起把那條線畫高一點。','兩個人傳球也會吵架。今天對方不接了，你拾回滾到牆腳的球，只好學着問，剛才是否玩得太急。','有人來問能不能一起玩。你們把牆邊兩個站位改成三角形，一人少接幾次，卻沒有人要等到明天。'],
    teen:['要把作品拿給別人看，你先約了一個同學。像當年靠着牆傳球，只要對面有人接住，第一下就容易得多。','小組談得熱鬧，你聽漏了一個人的意見。想起牆邊那場只有兩人的球，你留下來讓他從頭說一次。','翻開舊本子，夾頁還有粉筆灰。你說起那位曾陪你對牆傳球的同學，才發現自己最記得的是他沒有催你。'],
    grown:['有人做錯事後一直道歉。你想起練球時對面那個耐心等你的人，先把椅子搬近一點，讓對方再試一次。','牆腳有兩個孩子來回傳球。你放慢腳步，想起有人曾替你守住小小的一邊，長大以後才知道那要耐性。']},
  score:{
    young:['記分紙摺得太多次，在中線裂了。兩邊隊長一人摁着半張等你抄完；原來場邊這個位置也有人需要。','有人喊入了三球，你指着紙上的兩道鉛筆印。這次大家肯從頭數，你第一次要為自己記下的東西負責。','同學問你肯不肯教他記分。你把鉛筆交出去，自己也總算站回線內，試了一次那個一直記着的入球。'],
    teen:['小組為誰做過多少事起爭執。你把記分紙那套改成一張工作表，填完才發現，倒水和收拾一直沒人記。','你翻出摺成四方的記分紙。上面寫滿比分，卻找不到當天替你拾筆那個人的名字。今天你把幫手的人也填了進去。','比賽結束後，你遲遲沒有交表。有位隊員中途受傷離場，你替他在分數旁多寫了一行。'],
    grown:['家人為誰跑過幾次腿算不清。你像以前在場邊記分那樣畫了幾筆，最後留了一欄給那些看不見的小事。','你偶然翻出以前的記分紙，好幾次輸贏已經不記得，倒認得同學幫你壓着紙角時留下的一點泥印。']},
  observe:{
    young:['從前坐在場邊看漏接，今天一眼就看出球總往哪邊偏。你站過去堵了一下，回家才笑自己終於也落了場。','大家又在爭誰跑得最快。你在長椅上看得清楚，先發現有人鞋帶鬆了，喊他停一下。','有人在你平常坐的長椅旁放了書包。你們沒有說話，卻同時因場上一記漏接笑了出來。'],
    teen:['課室裏人人搶着發言。你像以前在場邊那樣先看一會，發現兩個吵得最兇的人其實在說同一件事。','同學說你怎麼都不加入。你講出上次那一球怎樣漏接，他才發現你一直在看，還問你下次肯不肯幫忙。','放學的長椅拆走了。你這才想到，當年能安靜坐在那裏看完一場比賽，也是一段很好的日子。'],
    grown:['一屋子人都在談下一步。你留在門邊聽了一輪，像當年坐在球場外，反倒先聽見了那個沒被回答的問題。','等人的時候你找了一個能看見整個場地的位置。小時候坐在邊線養成的習慣，到今天還在。']},
};

const adultPages: Record<Work|Home,string[]> = {
  promote:['交接簿上有兩種筆跡。從前你下班還要把事情記在心裏，如今有人看得懂你留下的半頁紙，可以接下去。','一件小事等到你吃午飯才有人敢決定。當初加薪是喜事，讓每個人都等你點頭卻有點累，你開始寫哪些事毋須再問。','有人替你接住最忙的那一刻。你在交接簿上寫下對方的名字，記得自己也曾經等別人看見。'],
  mentor:['收拾工作袋時，你摸到從前教新人用的那頁筆記。你用鉛筆補上一個自己當年也最容易做錯的步驟。','有人問你怎樣知道該在何時放手。你想了一下，說起以前明明可以替新人做完，偏偏等他自己做好的那天。','你重新寫過教人的第一頁。上次你急着把答案說完，對方卻在最後那一步才跟丟；這次你在那裏留白。'],
  limit:['日曆有一格曾被你圈起，答應留給自己。這星期又有人問那天能否幫忙，你指着那個圈，總算沒有把它擦掉。','你終於準時回家，卻站在門邊不知該做甚麼。替下班時間爭取到的第一個下午，原來還要學怎樣過。','有人問你甚麼時候有空，你先翻自己的日曆再回答。以前那句衝口而出的「甚麼時候都得」，這次沒有說出口。'],
  layoff:['桌角放着上次工作的出勤紙。你翻到背面，先列出今天還能應付的開支；算完才有力氣去問下一個機會。','你把以前那個上班鬧鐘重新撥過，改成提醒自己走出門口。日子少了一張班表，仍然可以有一個開始。','在履歷上寫完舊職銜，你又補了一項當時學會的事。原來被刪掉的是那個職位，自己仍帶得走一些本領。'],
  rehire:['新工作的日子開始有規律，你卻還留着失業時那張支出表。這個月你把一個以前只能劃掉的項目圈了回來。','在新地方交接時，老習慣差點讓你說出上一份工的做法。你改成先問一句，才發現自己又能做初學的人了。','你能在領薪後留起一點錢，沒有立刻安排用途。上次班表忽然空白的日子，改了你看待這筆餘額的方法。'],
  household:['那張幾個人填過的家務表又拿出來了。這次有人主動替你換走一項，讓你坐着把晚飯吃完。','家裏臨時改了約定，你順手翻清單找誰能接。想起以前總自己默默出門，忽然發覺如今有地方可以寫下一句「我今天不行」。','飯桌那頁紙快寫滿，你拿來新紙。家人先抄的是誰慣常幫忙，然後才輪到還有多少事要做。'],
  share:['晚飯後有人留低半碗湯給你。那天你曾替家裏多跑一趟，原來沒在飯桌前說出口的累，也有人看見。','輪到你開口要人陪着辦事。上次答應幫忙時，沒料到自己有一日也會很需要有人一同行那段路。','家人把要做的事攤在桌上。你這次先問哪一趟最趕，才把名字填進去；上次從頭做到尾的疲倦還記得。'],
  quiet:['你早了一點關掉門口那盞燈，屋裏傳來久違的安靜。上次留下的空白晚上，這回終於捨得拿來睡。','本來已約好休息，傍晚卻還是想找個人說話。你把一整晚的約改成很短的一通電話，講完已經足夠。','上次說好不趕行程，今天你也沒有把空着的那格塗滿。走回家時，你記得拐進很久沒走的小路。'],
};

function schoolYearPages(s:State, kind:School, stage:'young'|'teen'): string[] {
  const lines=schoolPages[kind][stage];
  if (!hasFanPaths(s.version) || kind!=='lead' || stage!=='teen') return lines;
  const school=s.annual?.personal?.ordinaryYears?.active;
  if (school?.teams==='captain') return [...lines.slice(0,2),
    '班上分組，你讀到名單中間便停了。從前在球場上，兩邊的人都是你揀的；今次你還沒問過坐在後排那個人想去哪一組。他自己報了個組名，跟你打算寫下的不同。你把那格擦乾淨，讓他自己填。'];
  if (school?.yard==='ran') return [...lines.slice(0,2),
    '小組要挑一個人先開口，你想都沒想就站起來，跟當年跑進場接球一樣快。後排有人也站到一半，看見你又坐了下去。你坐回去等了等，他才把心裏那個開場講完。'];
  return lines;
}

function page(m: PersonalHistory,key: string,lines: string[]): string|undefined {
  const turn=m.pages[key]??0;
  if(turn>=lines.length)return;
  m.pages[key]=turn+1;
  return lines[turn];
}
const changes: Record<Kind,VitalChange> = {
  lead:{relationships:3,condition:-1},outside:{happiness:-1,relationships:3},pair:{relationships:4,health:1},
  score:{knowledge:4,relationships:2},observe:{knowledge:3,happiness:2},
  promote:{knowledge:4,condition:-2},mentor:{relationships:3,knowledge:2},limit:{health:2,condition:3},
  layoff:{knowledge:3,happiness:-2},rehire:{happiness:3,knowledge:2},household:{relationships:3,condition:2},
  share:{relationships:4,condition:-2},quiet:{health:3,condition:2},
};
export function personalPage(s: State,age: number): PersonalScene|undefined {
  const m=s.annual?.personal;
  if(!m)return;
  const year=Number(s.date.slice(0,4));
  const school=m.latestSchool;
  let kind: Kind|undefined, line: string|undefined, domain: Domain='school';
  if(age<18 && school){
    const stage=age<12?'young':'teen';
    kind=school.kind;line=page(m,kind+stage,schoolYearPages(s,kind,stage));
  }else if(age>=18){
    // School memories resurface at a change of stage, then at wider intervals;
    // current work and family normally occupy the foreground of the diary.
    if(m.school&&(age===18||age===26||age===40||age===58)){
      kind=m.school.kind;line=page(m,kind+'grown',schoolPages[kind].grown);
    }
    if(!line){
      const ordered=year%3===0?[m.home,m.work]:[m.work,m.home];
      for(const anchor of ordered){
        if(!anchor)continue;
        const k=anchor.kind;
        if(k==='layoff'&&s.job || k==='rehire'&&!s.job || k==='promote'&&(!s.job || !s.annual?.grade))continue;
        const pages=k==='limit' && hasPersonalScenes(s.version) && s.log.some(row=>row.kind==='life' && row.causes[0]==='把自己能做的時段寫清楚' && row.date<=s.date)
          ? [adultPages.limit[0],'上次填更，你在自己名字旁邊寫明了哪天可以留下，把其餘的格子劃掉。今天真有人照那張紙接了你的更。回到家，飯還沒煮，你在門邊呆站了一會，才想起可以先洗米，不用邊吃邊等電話。',adultPages.limit[2]]
          : adultPages[k];
        const v=page(m,k,pages);if(!v)continue;
        kind=k;line=v;domain=(anchor===m.home)?'home':'work';break;
      }
    }
  }
  if(!kind||!line)return;
  return {line,change:changes[kind],domain,kind};
}

export function resumeAnnualThreads(s: State): void {
  resumeOrdinaryYears(s);
  resumeWorkYears(s);
}

// An ordinary handover can be the first time a childhood habit helps or hurts
// someone at work, even before either person has any say over the other's hours.
function workLesson(s: State, year: number, scene: Scene): string|undefined {
  const m=s.annual?.personal, started=s.workplace?.startedAt;
  if(!m?.school || !s.job || !started || s.employment?.arrangement==='leave' ||
    !['teach','handover','trust','fix','break'].includes(scene.key??''))return;
  const earlier=m.firstWorkLesson;
  if(earlier){
    if(earlier.returned || year-earlier.year<5 || earlier.job!==s.job || earlier.since!==started)return;
    earlier.returned=true;
    return {
      lead:'交接時你又想搶先開口。旁邊的人笑着把你手上的紙翻過去：「你教我別光等你開聲的，這次等我。」你真的等了。原來有人記得。',
      outside:'有人在門口問，還需不需要他留下。上次跟你把空椅挪出來的同事先招了手。你還沒開口，新來的人已經有地方坐。',
      pair:'工作枱邊又多了一把椅。以前是你肯並排坐下來，等人接上下一步。今天是你想不出做法，對方沒催，只把椅子拉到你身旁。',
      score:'同事翻到當初一起畫過的那張表，把鉛筆塞回你手上。原來你也漏記了一個人的幫忙。你加上一格，先向那個人道了聲謝。',
      observe:'有人看出你卡在交接的最後一步，把前半段接了過去。「你以前也是這樣等我的。」這回有人在旁邊看懂你，比自己一個人做好還難得。',
    }[m.school.kind];
  }
  m.firstWorkLesson={job:s.job,since:started,year};
  if(hasLaterPages(s.version)){
    const diary=m.ordinaryYears?.active.diary;
    if(diary==='private' || diary==='told'){
      const thread=m.ordinaryYears?.threads[diary];
      if(thread?.title && thread.since<year){
        if(diary==='private')return '新人想借你的交接簿影印。你翻到《'+thread.title+'》那張夾頁，想起當時是自己把話補在這裏，沒打算給誰過目。你把交接另抄給他，原頁留下。他接過去時小聲問，是否每件事都得寫給人看。你替他在簿尾留了兩張空頁，他自己知道放甚麼就好。';
        return '新人一見要把自己寫的交接交給人，便伸手想拿回去。你記得以前把《'+thread.title+'》那頁推給'+(thread.reader?.name??'家人')+'時，最怕人看見哪一句。你先攤開自己第一次寫錯的一行，他望了很久，才敢把自己那頁推回來。';
      }
    }
    if(m.school.kind==='pair')return '新來的同事不敢在眾人面前試。你把自己頭一天寫的那份交接放在他手上，連漏抄的欄也沒遮。他看了好一會，終於敢問那天空格是誰發現的。你沒搶回來示範，把那份借他帶走；隔天他在同一格下面補了你一直忘記說的步驟。';
  }
  return {
    lead:'一班人等着有人先開口。小時候在球場上，大家來問你今天玩甚麼，你很喜歡那一刻。今天你卻把寫了一半的交接紙翻給大家看，讓剛來的同事先改了一處。',
    outside:'工作枱旁有人遲了半步，問一句：「人齊了嗎？」你小時候就是這樣走近球場，被兩邊說人夠。你跟身旁的同事挪出一把椅，才繼續講手上的事。',
    pair:'剛來的同事不肯在眾人面前試。你記得當年在場邊走近一個同學、兩個人一起玩有多容易。你拉把椅跟他並排，各做一遍，手上的東西總算傳了回來。',
    score:'交接時兩邊都說自己做得多。你找來一張紙，像從前在場邊記分那樣畫線。旁邊的同事幫你補了一欄，原來替大家收尾的人從沒被算進去。',
    observe:'別人一起埋頭做，你倒想先看看。小時候站在場邊，你最早發現球總漏在同一個位置。這次是同事兩隻手都忙着，你替他接過前半段，沒讓他自己開口求救。',
  }[m.school.kind];
}

// Keep the circumstances and numerical progression of the existing life. Only a
// scene that actually reached the player may later be quoted on the last page.
export function annualJournalLine(s: State, age: number, scene: Scene, personal?: PersonalScene): string {
  if (hasMidlifeJournal(s.version) && age>=6) {
    const atWork = () => {
      const beat=workplaceYear(s);
      if (beat) remember(s,'work',beat.kind,beat.line);
      return beat?.line;
    };
    const elsewhere = () => ordinaryYearLine(s,age);
    const year = Number(s.date.slice(0,4));
    const workFirst = age>=18 && (personal?.domain==='work' || (personal?.domain!=='school' && year%2===0));
    const next = workFirst ? atWork() ?? workLesson(s,year,scene) ?? elsewhere()
      : workLesson(s,year,scene) ?? elsewhere() ?? atWork();
    if (next) {
      // Illness, a missed invitation or doing a shift over still happened even
      // in a year when somebody else also made time for the protagonist.
      const difficult=scene.key && ((scene.change.health??0)<0 || (scene.change.happiness??0)<=-3 || (scene.change.condition??0)<=-4);
      return difficult ? scene.line+'\n'+next : next;
    }
  }
  if (personal) remember(s,personal.domain,personal.kind,personal.line);
  return scene.line;
}
export function personalDrawSalt(s: State): string {
  const m=s.annual?.personal;
  return m?[m.school?.kind,m.latestSchool?.kind,m.work?.kind,m.home?.kind,s.fan.active,s.fanLife?.main,s.job,m.promotions].join('|'):'';
}
export function recordCrossroad(s: State,cue: string,key: string,text: string): void {
  const m=s.annual?.personal;if(!m)return;
  if(key==='followloss')return;
  if(hasMidlifeJournal(s.version)){
    recordOrdinaryChoice(s,cue,key);
    recordWorkChoice(s,cue,key,text);
    if(key==='reunion'){
      const meeting=m.workYears?.reunion;
      if(meeting?.date===s.date)remember(s,'work',meeting.role==='lead'?'promote':'mentor',text);
      return;
    }
  }
  const k: School|undefined=cue==='yard'?(key==='pair'?'pair':key==='watch'?'observe':s.annual?.circle==='outside'?'outside':'lead'):
    cue==='teams'?(key==='invite'?'pair':key==='learn'?'score':s.annual?.circle==='outside'?'outside':'lead'):undefined;
  if(k){const anchor={kind:k,date:s.date};m.school??=anchor;m.latestSchool=anchor;remember(s,'school',k,text);return;}
  if(cue==='club'&&key==='history'&&m.latestSchool){remember(s,'school',m.latestSchool.kind,text);return;}
  const work:Work|undefined=['hours','promotion'].includes(cue)?(key==='take'?'promote':key==='teach'||key==='delegate'?'mentor':'limit'):
    cue==='return'&&key==='start'?(m.openLoss?'rehire':undefined):undefined;
  if(work){if(m.work?.kind!==work)m.work={kind:work,date:s.date};remember(s,'work',work,text);if(work==='rehire')delete m.openLoss;return;}
  const home:Home|undefined=cue==='household'?(key==='split'?'household':'share'):cue==='rest'&&key==='sleep'?'quiet':undefined;
  if(home){if(m.home?.kind!==home)m.home={kind:home,date:s.date};remember(s,'home',home,text);}
}
export function noteLayoff(s: State,job: Career,text: string): void {
  const m=s.annual?.personal;if(!m)return;
  m.openLoss={job,date:s.date};m.work={kind:'layoff',date:s.date};remember(s,'work','layoff',text);
}
export function promotionText(s: State,increase: string): string {
  const a=s.annual!,m=a.personal!,title=a.careerTitle,job=s.job!;
  const previous=m.previousPromotionJob;
  m.promotions++;m.previousPromotionJob=job;
  const pay=`每月多領${increase}。`;
  if(m.promotions===1)return `你接下${title}的工作，${pay}收工時你拿了本簿回家，怕明天有人問起卻答不上。第一頁寫滿了人的名字。`;
  if(previous&&previous!==job)return `以前在${JOBS[previous].name}帶過人，現在輪到你在${JOBS[job].name}做${title}，${pay}你帶來舊交接簿，先問清楚這裏哪些事和以前做法不同。`;
  if(a.grade===3)return `升到${title}，${pay}新人把問題帶來，你忍着沒有立刻答，先讓當值的人做決定。把事情交出去，比自己多做一步還難。`;
  return `這回升任${title}，${pay}上次收工還要把問題帶回家，這次你把簿攤在工作桌上，留了一欄讓同事自己簽名接手。`;
}
export function personalChoice(s: State,c: Choice,p: Pending,original: string): string {
  const m=s.annual?.personal;if(!m)return original;
  const e=c.effect,stamp=p.rule+'|'+c.id;
  if(!e.career&&!e.friend)return original;
  const previous=m.choices[stamp]??0;
  m.choices[stamp]=previous+1;
  if(e.career&&m.openLoss){
    const old=m.openLoss,job=JOBS[e.career].name;
    const line=newShift(s,e.career)??`上回${JOBS[old.job].name}的班表上沒了你的名字，今天你逐行讀完${job}的上班時間，才肯把鬧鐘重新撥好。`;
    m.work={kind:'rehire',date:s.date};delete m.openLoss;remember(s,'work','rehire',line);return line;
  }
  if(e.career&&previous)return `再次做${JOBS[e.career].name}，你沒有照抄以前的做法。你先記下這次由誰交更、誰能換班，再把第一天的時間寫進日曆。`;
  if(!previous||!e.friend||s.friends[0]?.available===false)return original;
  const name=s.friends[0]?.name.replace(/（虛構）/g,'')??'家人';
  const options=[
    `今天輪到你問${name}過得怎樣。對方只提起一件小事，你把原本想說的話留到下一次。`,
    `和${name}談起早前沒講完的事，你才知道同一天各自記住了完全不同的細節。`,
  ];
  const first=hash(stamp)%options.length;
  return options[(first+previous-1)%options.length];
}
