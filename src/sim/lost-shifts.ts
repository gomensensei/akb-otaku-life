import type {State} from './engine';
import type {Career} from './jobs';
import {JOBS} from './jobs';
import {fictionalName} from './generation-life';
import {hasAppointmentPages,hasResponsePages,hasErrandPages,hasLostShifts} from './journal-editions';

type Reply = 'network'|'plan';
type Contact = {id:string; name:string; why:string};
export type LostShift = {
  date:string; job:Career; contact:Contact; tight:boolean; choice?:Reply; legacy?:boolean;
  next?:{job:Career; date:string}; home?:string; handover?:string; peer?:string; workOffer?:string; homeOffer?:string;
};

function latest(s:State) {return s.annual?.lostShifts?.at(-1);}

// Capture who actually shared the shift before the old workplace is cleared.
export function openLostShift(s:State, job:Career) {
  const a=s.annual;
  if(!a || !hasLostShifts(s.version) || latest(s)?.date===s.date)return;
  const work=a.personal?.workYears;
  const post=s.workplace?.startedAt??(work?.job===job?work.startedAt:undefined);
  const memories=a.experiences?.memories??[];
  const known=post && [...memories].reverse().find(m=>m.actor.id.startsWith('colleague-'+post+'-') || m.actor.id==='coworker-'+post);
  const pair=post && a.shiftFriends?.find(p=>p.post===post);
  let contact:Contact;
  if(known){
    const why=known.id==='region-leave-bid' && known.approach==='keep'?'那次你在更紙上圈住要留給自己的晚上，對方照着抄了一遍。':
      '你們一起用過'+known.item+'。那回你選了「'+known.label+'」，現在還記得對方站在甚麼位置。';
    contact={...known.actor,why};
  }else if(pair){
    contact={id:'coworker-'+post,name:pair.name,why:'上回交班，你們在桌旁把手上的事交代清楚，才各自出門。'};
  }else{
    const id='handoff-'+(post??s.date);
    contact={id,name:fictionalName(s,id),why:'交還工作用的東西時，對方撕下一角包裝紙，寫好聯絡號碼遞給你。'};
  }
  (a.lostShifts??=[]).push({date:s.date,job,contact,tight:s.debt>0 || s.savings<s.livingCost});
}

export function lostShiftWords(s:State){
  const p=latest(s);
  if(!p || p.choice || p.date!==s.annual?.lastJobLost)return;
  const name=p.contact.name, again=s.annual!.lostShifts!.slice(0,-1);
  const firstCall=!again.some(row=>row.choice==='network');
  const firstPage=!again.some(row=>row.choice==='plan');
  return {
    name,
    setup:'你翻到'+name+'的號碼。'+p.contact.why+'回到家，你把來回車錢放在飯桌上。'+
      (p.tight?'下一次領薪還沒有日子，明天出一趟門，晚飯就要再算一次。':'戶口裏還有餘款，可是下一份工幾時出糧，沒人答得到。'),
    call:firstCall?'撥給'+name+'之前，你把「有沒有工」唸了好幾遍。電話接通，出口的卻是：「如果沒有更，我要等到幾時？」'+name+'說收工前會覆。傍晚電話真的響了。只有一句「今天沒有」，你總算敢離開電話旁去吃飯。':
      '你撥給'+name+'，這回先開口：「今天就算沒有，也請你告訴我。」傍晚聽到一句「今天沒有」，你道了謝。掛線時飯還熱，這一次你沒有讓家裏陪你等。',
    plan:firstPage?'你本想把剩下的錢平均分給每天，寫到面試那天才發現，回程一欄是空的。你把紙沿中間摺起，一邊寫飯錢，另一邊壓住來回車錢。多一次出門要從哪裏挪，終於不用等到回程才知道。':
      '上次那張紙還夾在抽屜裏。你照舊留起來回車費，這次在摺口多寫一行「幾時要先墊錢」。看見這行字，你才放下本來打算今天就買的東西。',
    laterCall:name+'又打來。這次你先問：「今天想我替你問更，還是只想講兩句？」對方笑了一聲，說這回可以慢慢講。',
  };
}

export function rememberLossChoice(s:State, key:string){
  const p=latest(s);
  if(p && p.date===s.annual?.lastJobLost && !p.choice && (key==='plan'||key==='network'))p.choice=key;
}

export function newShift(s:State, job:Career):string|undefined{
  const p=latest(s);
  if(!p?.choice || p.next || s.date<p.date)return;
  p.next={job,date:s.date};
  const first='第一天做'+JOBS[job].name+'，';
  if(p.legacy)return first+(p.choice==='network'?'填到可做的職務，你想起斷班時舊同事問過你想做甚麼。這回你寫下自己願意先學的那一項。':'你把當時另列的必要開支攤在新更表旁，算好到第一次領薪為止要留多少車錢。');
  return p.choice==='network'?first+'你在出勤表旁問清楚臨時改更最遲幾點有答覆。收工後你才撥給'+p.contact.name+'：「今次我知道幾點可以收線了。」':
    first+'你拿出斷班時摺過的紙，先向管事問第一次領薪是哪天。回家逐格數過，要先墊的來回車費原來要數到下星期。你把本來要分開辦的兩件事排在同一天。';
}

// The same experience is applied differently by the person teaching and the person assigning shifts.
export function shiftQuestion(s:State, role:'lead'|'teach'):string|undefined{
  const p=latest(s);
  if(!p?.choice || !p.next || !s.job || !s.workplace || p.handover || Number(s.date.slice(0,4))-Number(p.date.slice(0,4))<2)return;
  p.handover=s.date;
  if(p.legacy)return p.choice==='network'?'新人問自己可以頂哪一更，你記起斷班時舊同事也問過你想做甚麼。你把表翻向他，讓他自己指想試的一格。':'新人說不準接散更划不划算。你把斷班時逐項列開支的辦法教給他，這回要不要接，由他算過車費才說。';
  if(p.choice==='network'){
    if(hasErrandPages(s.version) && role==='lead'){
      const alone=s.annual?.personal?.ordinaryYears?.threads.errand;
      const home=alone && alone.since<Number(p.date.slice(0,4))?'那晚家人像你獨自跑腿那回一樣，留了飯等你。你守着電話，一直不肯坐下。':'那晚你連吃飯也帶着電話。';
      return '新人想知道傍晚還有沒有更。你記起斷班那天，電話簿裏那麼多人，你偏偏找了'+p.contact.name+'。'+p.contact.why+home+'傍晚對方真的回電，只說今天沒有。你才肯放下電話，吃了第一口。今天你也親手把回電時間寫給新人。到了鐘點仍沒有空缺，你照樣撥出去。新人說：「那我可以帶孩子出門了。」';
    }
    return role==='lead'?'新人把一晚圈成問號。你記得斷班那天撥給'+p.contact.name+'，真正等的是一句準話。你在問號旁寫下回電的時間。傍晚尚未有人放更，你照約打去。新人聽完說：「那我可以帶孩子出門了。」你這才明白，說聲沒有，也是在替人交班。':
      '新人想問明天還有沒有更，講到一半便收聲。你告訴他，斷班那晚你撥給'+p.contact.name+'，頭一句也練了許久。你把電話推給他，坐在旁邊等。問到幾點有回覆時，他已經不用看你。';
  }
  return role==='lead'?'新人願意頂班，卻一直摸着空車票套。你想起自己斷班時那張對摺的開支紙，才明白他得先墊兩程車錢。你把兩段短更排在同一天給他看，等他親自點頭才落筆。':
    '新人記熟工序，卻說明天可能來不了。你把廢紙摺開，像斷班時分開飯錢和車費那樣，跟他算到第一次出糧。他自己看出了哪一天要多搭一程車，拿着紙去問能否換更。';
}

export function lossAnnual(s:State):string|undefined{
  const p=latest(s);
  if(!p?.choice)return;
  const years=Number(s.date.slice(0,4))-Number(p.date.slice(0,4));
  if(!p.home && years>=3){
    p.home=s.date;
    if(p.legacy)return p.choice==='network'?'家人問你要不要幫忙找人。你說起斷班時那通電話，自己最記得的是對方肯先問你想做甚麼。兩個人把椅子拉近，先聽完才翻通訊簿。':'家人把待辦的事寫下來，你記起斷班時曾把必要開支另列一頁。這回你們一起圈出要先付錢的那趟，商量好由誰去。';
    const repeated=s.annual!.lostShifts!.some(row=>row!==p && row.choice===p.choice && row.home);
    if(hasAppointmentPages(s.version) && p.choice==='plan' && !repeated && s.log.some(row=>row.causes[0]==='接下帶班的位置') && s.log.some(row=>row.causes[0]==='留下一句交代，那晚安心歇息'))
      return '家人把餐牌的相片傳來，問你下班想吃甚麼。你那時接了帶班，夥伴走了才輪到你走。以前生病，你試過跟等你的人說一聲就安心睡下；這回你也撥回去：「今晚別替我叫菜。我想回家洗個澡就睡。明早你還願意陪我吃嗎？」對面靜了一下：「我以為你只是不想見我。」第二天你開門，他拎着早餐，還穿着拖鞋。「你說早上，我可有記住。」你讓他先揀靠窗的位置。';
    if(hasResponsePages(s.version) && p.choice==='plan' && !repeated && s.log.some(row=>row.causes[0]==='接下帶班的位置'))
      return '斷班時你把飯錢和車費分兩邊算，家人一直以為你捨不得出門。這回他拿着同樣摺法的紙，問要不要等你收工才吃。你看看更表：「那天我答應帶班，萬一有人來不了，是我留下。你先訂早一點的桌，我能走就自己過來。」那晚你推門時，他已吃到甜品，卻叫侍應多拿一張餐牌：「你慢慢選，我還坐得住。」';
    if(p.choice==='plan')return repeated?'家人又拿出對摺的開支紙。這次你的名字寫在飯錢那邊，車錢那邊是對方的字。「上次你數來回，這一趟換我。」你只管挑好吃飯的地方。':'家人約你出門，遞來一張從中間摺過的紙。一半寫着想吃的東西，另一半留給兩個人回程。你一眼認出斷班那陣子自己算車費的摺法。對方說：「那時我以為你不想一起去。」你把紙推回去，這回兩個人一起揀在哪一站下車。';
    return repeated?'電話還未響，家人已經開始盛飯。當年你斷班時全家陪你等回音，如今他們知道，說好了幾點回電，你就會準時打來。等你回去，桌上只剩你最愛吃的那道菜。':'家人又說「等你回來才吃」。你想起斷班時一直守着電話，是'+p.contact.name+'打來說沒有更，你才敢坐下。今天你先約好幾點報信。到鐘你還在路上，電話那頭已經傳來碗筷聲：「收到。你的那份留起了。」';
  }
  if(!p.next || !s.job || s.employment?.arrangement==='leave' || p.peer || years<5)return;
  p.peer=s.date;
  if(p.legacy)return p.choice==='plan'?'有同事嫌一趟車錢少，問你何必逐程記。你攤開當年斷班留下的支出紙。隔天他拿自己的來，原來他也在等第一次出糧。':'同事一直說哪一更都行。你記得斷班那天，電話另一邊願意等你回答想做甚麼。你把值班表留在他手邊，到收工才聽他選。';
  const again=s.annual!.lostShifts!.some(row=>row!==p && row.choice===p.choice && row.peer);
  if(again)return p.choice==='plan'?'這次有人拿兩張散更來問你。你把紙遞回去，那人自己折出一道痕，把兩趟的回程寫在同一邊。以前斷班時你偷偷數了幾次的車錢，今天有人願意在旁邊跟你一起算。':'翻到交更簿末頁，同事已經在空班旁填好了覆實的時刻。你想起上次失去工作，是你先問'+p.contact.name+'何時有回音。今天你才開口，同事已把鐘面轉向你：「放心。夠鐘我會親自打。」';
  if(p.choice==='plan')return '有人說多接一更總是划算。你拿午飯的紙袋畫出來回兩程，把斷班時自己差點忘了預回程的事講給隔座聽。對方把兩張更紙拼在一起，才看見調到同一天，自己也可以少搭一趟車。';
  return '隔座的人每聽見電話聲便抬頭，午飯一直沒拆。你說起斷班時打給'+p.contact.name+'那一晚：「等一句沒有，也會等到不敢走開。」你替他問清楚哪個時候才有消息。他這才撕開飯糰的包裝，把多帶的一個擱到你桌上。';
}

// Upgrade after validating the old save. Earlier anonymous conversations keep their original history.
export function resumeLostShifts(s:State){
  const a=s.annual;
  if(!a || a.lostShifts)return;
  const open=a.personal?.openLoss;
  if(a.cue==='layoff' && open){
    openLostShift(s,open.job);
    const words=lostShiftWords(s);
    if(words && s.pending?.choices.some(c=>c.id==='annual:layoff:network')){
      s.pending.text=words.setup;
      const option=s.pending.choices.find(c=>c.id==='annual:layoff:network')!;
      option.description='打給'+words.name+'，問清楚甚麼時候才有準話。';
    }
    return;
  }
  const log=[...s.log].reverse();
  const loss=log.find(row=>row.causes[0]==='失去工作，下一次結算起不再領這份薪金');
  if(!loss)return;
  const picked=log.find(row=>row.date>=loss.date && ['找以前一起工作的人','重新列一星期的支出'].includes(row.causes[0]));
  const job=(Object.keys(JOBS) as Career[]).find(job=>loss.text.startsWith(JOBS[job].name+'的排班縮減'));
  if(!picked || !job)return;
  const entry:LostShift={date:loss.date,job,legacy:true,tight:false,choice:picked.causes[0]==='找以前一起工作的人'?'network':'plan',contact:{id:'legacy-'+loss.date,name:'當時的舊同事',why:''}};
  if(s.job && s.workplace && s.workplace.startedAt>=loss.date)entry.next={date:s.workplace.startedAt,job:s.job};
  a.lostShifts=[entry];
}


export function lossOffer(s:State,cue:string){
  const p=latest(s);
  if(!p?.choice || p.legacy || s.date<=p.date)return;
  if(cue==='hours' && p.next && s.job && !p.workOffer){
    if(p.choice==='plan')return {label:'先跟同事算一趟散更的來回',hint:'留半小時核對兩張更表，再決定要不要多走一趟。',line:'你把兩張更紙背靠背，照斷班時分飯錢和車錢的辦法各算一次。對方用手指壓住多出來的回程：「這一更留給住近的人吧。」你們一起把多出來那行劃掉。',change:{knowledge:3,relationships:3},hours:0.5};
    return {label:'替等更的人約實回電時間',hint:'用半小時核實空缺，讓對方可以安排自己的晚上。',line:'你把答覆的時刻也寫上更表。到了鐘，空缺仍未定，你還是打去。對方說已經約到人吃飯。掛線時你想，原來當年'+p.contact.name+'那通電話，花的也是自己收工後的時間。',change:{condition:-1,relationships:5},hours:0.5};
  }
  if(cue==='household' && !p.homeOffer){
    if(p.choice==='plan')return {label:'攤開支出紙，一起揀要跑哪一趟',hint:'你預車費，讓家人圈今次最要緊的一件事。',line:'你把斷班時學會對摺的開支紙遞過去。家人先圈了醫院那個站，才說這次想有人陪着等。你把另一件事押後，兩個人一同出門。',change:{knowledge:2,relationships:4},hours:1};
    return {label:'約實報信時間，讓家人先安排',hint:'照當年舊同事回覆你的做法，留半小時把事情問清楚。',line:'你把說好了會報信的時刻寫給家人。電話接通時，對方已經安心辦完自己的事。當年你等'+p.contact.name+'答覆時盼的，就是這樣一個不用守候的下午。',change:{condition:2,relationships:4},hours:0.5};
  }
}
export function rememberLossOffer(s:State,cue:string){
  const p=latest(s);
  if(p && cue==='hours')p.workOffer=s.date;
  if(p && cue==='household')p.homeOffer=s.date;
}
