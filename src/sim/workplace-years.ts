import {hasLightYears} from './journal-editions';
import type { State } from './engine';
import {shiftQuestion} from './lost-shifts';
import {coverShift,compareShift} from './shift-friends';
import { JOBS, type Career } from './jobs';
import type { VitalChange } from './annual-stories';
import { hasPersonalScenes, hasMidlifeJournal, hasFanPaths } from './journal-editions';

type Role = 'lead' | 'teach';
type WorkDecision = Role | 'delegate' | 'limit';
export type WorkYears = {
  job: Career;
  startedAt: string;
  role: Role;
  since: string;
  led: boolean;
  met: boolean;
  stage: number;
  shownYear?: number;
  from?: Role;
  delegated?: boolean;
  limited?: boolean;
  rememberedAfterLeaving?: boolean;
  reunion?: {role: Role; date: string; followedUp: boolean};
  previous?: {job: Career; role: Role};
  first: {job: Career; role: Role; trial: boolean};
  trial: boolean;
  confirmedAfterTrial?: string;
  seen: string[];
  opening?: 'paper' | 'question' | 'try';
};

function samePost(s: State, story: WorkYears): boolean {
  return s.job === story.job && s.workplace?.startedAt === story.startedAt;
}

function record(s: State, decision: WorkDecision, date: string, trial = false): void {
  const history = s.annual?.personal;
  if (!s.job || !s.workplace || s.workplace.job !== s.job || !history) return;
  const old = history.workYears;
  if (decision === 'limit' || decision === 'delegate') {
    if (old && samePost(s,old)) {
      if (decision === 'limit') old.limited = true;
      // Giving a colleague one decision does not appoint the player as the team's lead.
      if (decision === 'delegate' && old.led) old.delegated = true;
    }
    return;
  }
  if (!old || !samePost(s,old)) {
    history.workYears = {job:s.job, startedAt:s.workplace.startedAt, role:decision, since:date,
      led:decision === 'lead', met:decision === 'teach', stage:0,seen:old?.seen ?? [],
      first:old?.first ?? {job:s.job,role:decision,trial},trial,
      ...(old ? {previous:{job:old.job,role:old.role}} : {})};
    return;
  }
  if (old.role === 'lead' && decision === 'lead' && old.trial && !trial) {
    old.confirmedAfterTrial = date;
    old.trial = false;
  } else if (old.role !== decision) {
    old.from = old.role;
    old.role = decision;
    old.since = date;
    old.stage = 0;
    delete old.opening;
    old.trial=trial;
  }
  if (decision === 'lead') old.led = true;
  if (decision === 'teach') old.met = true;
}

export function recordWorkChoice(s: State, cue: string, key: string, outcome: string): void {
  if (!hasMidlifeJournal(s.version) || (cue !== 'hours' && cue !== 'promotion' && !(cue === 'reconnect' && key === 'reunion'))) return;
  if (key === 'reunion') {
    const story = s.annual?.personal?.workYears;
    if (story && workplaceReunion(s)) story.reunion = {role:story.role,date:s.date,followedUp:false};
    return;
  }
  if (key === 'take' && outcome.includes('每月多領')) record(s,'lead',s.date,cue === 'hours');
  else if (key === 'teach' && cue === 'promotion') record(s,'teach',s.date);
  else if (key === 'delegate' && cue === 'hours') record(s,'delegate',s.date);
  else if (key === 'cap' && cue === 'hours') record(s,'limit',s.date);
}

export function resumeWorkYears(s: State): void {
  const started = s.workplace?.startedAt;
  if (!hasMidlifeJournal(s.version) || !s.annual?.personal || s.annual.personal.workYears || !started) return;
  for (const row of s.log) {
    // Two appointments can share a calendar day; the old format did not tag
    // the individual employment stint on the row. Do not attribute that day.
    if (row.kind !== 'life' || row.date <= started || row.date > s.date) continue;
    const cause = row.causes[0];
    if ((cause === '接下帶班的位置' || cause === '爭取有津貼的帶班試任') && row.text.includes('每月多領'))
      record(s,'lead',row.date,cause === '爭取有津貼的帶班試任');
    else if (cause === '只答應教會新人') record(s,'teach',row.date);
    else if (cause === '交出一項值班決定') record(s,'delegate',row.date);
    else if (cause === '把自己能做的時段寫清楚') record(s,'limit',row.date);
  }
}

function firstShiftWithTheRoster(s: State): string | undefined {
  const school = s.annual?.personal?.ordinaryYears?.active;
  if (!school) return;
  if (hasPersonalScenes(s.version) && s.log.some(row=>row.kind==='life' && row.date<s.date && row.causes[0]==='把自己能做的時段寫清楚'))
    return '同事掏出調更紙，你認得他把下班那格圈了又圈的筆迹。以前你也交過一張，只寫自己真正能做的時段；交上去時，最怕別人問你那一晚到底有甚麼要緊事。今天輪到你排班，你把他寫了原因的下半截摺起，先問哪位願意換。紙交回去時，他把那半截撕了，第一次抬頭跟你講他本來有多怕。';
  if (school.teams === 'scores')
    return '新同事把想調的那一更寫在紙上，摺窄遞給你。你拿尺在更表上劃了兩欄，像從前坐在場邊替球賽記分。頭一欄填好誰想走，第二欄「誰要留下」卻空着。你把筆擱下，找那個人談過，才肯簽名。';
  if (school.teams === 'captain')
    return '接過更表，新人把一張摺窄的紙遞給你，想調走其中一晚。從前在球場上替兩邊分隊，叫出一個名字，另一邊便少了一個人。這次你把到了嘴邊的名字收住，先去問那位同事，那一晚他可有自己的約。';
  if (school.teams === 'sidelined' || school.yard === 'refused')
    return '新人攥着摺窄的調更紙，在你面前站了好一會。'+
      (school.teams==='sidelined'?'小時候想替大家分隊，你站到場邊，沒有人等你把話說完。':'你小時候也試過跑去接球，兩邊都說人夠。')+
      '你放下編更的筆，等他把想早走的那晚講清楚，才一起看誰能接手。';
  if (school.teams === 'invitation' || school.yard === 'wall')
    return '有個新人散了會才遞張摺窄的更紙給你。'+
      (school.yard==='wall'?'從前你會邀場邊一個同學到牆邊傳球。':'小時候分隊，你會先叫那個落單的同學。')+
      '你把隔鄰的凳拉近，兩個人並排看他想早走的那一晚。這次光陪他坐還不夠，你得找到肯接更的人，才能落名。';
  if (school.yard === 'bench')
    return '有同事遞來一張摺窄的調更紙。你把幾個人的時間排在一起看，像當年安靜坐在場邊看整場球，才看出最後一輪總由同一個人接。這次你要在更表上落名，便先去問那個人想幾點走。';
  if (school.yard === 'ran')
    return '當年一見開球你便跑進去接。今天新人遞來一張摺窄的紙，想換走一晚，你也差點第一個應承。看到更表上還有別人的名字，你才放慢下來，一個一個問過，親自把改好的更紙拿回去給他。';
}

function firstYear(t: WorkYears, s: State): string | undefined {
  const first = 'open:'+t.role+':'+(t.from ?? 'new');
  const teacherToLead = t.previous && !t.from && t.role==='lead' && t.first.role==='teach' && !t.seen.includes('former-teacher-leads');
  if (teacherToLead) {
    t.seen.push('former-teacher-leads',first);
    t.opening='paper';
    return '在'+JOBS[t.first.job].name+'，你起初只肯把一個新人教會，做完便收工。換到這裏，'+
      (t.trial?'是你自己去問能否試帶一班，津貼以外，你也想知道自己辦不辦得到。':'這次你接過整班人的安排。')+
      '新來的同事遞給你一張摺窄的更紙。以前你可以陪人練到手熟，現在得問另一個人肯不肯留下，才敢應承他準時走。';
  }
  if (t.seen.includes(first)) {
    if (!t.previous && !t.from) return;
    const question = 'question:'+t.role;
    const priorJob = t.previous ? JOBS[t.previous.job].name : '這份工作';
    const ledBefore = (t.from ?? t.previous?.role) === 'lead';
    if (!t.seen.includes(question)) {
      t.seen.push(question);
      t.opening = 'question';
      const remembered=shiftQuestion(s,t.role);
      if(remembered)return remembered;
      if (t.role === 'teach') return (ledBefore
        ? '以前帶過班，別人拿着難題來時，你總想馬上替大家拿主意。'
        : '以前做'+priorJob+'，你曾經一步一步把人教到獨立。') +
        '今天你請剛學的人在不明白的地方留個問號。整張工序紙只有第一步旁邊有一個。你這才知道，上回自己一開口就講得太快，這回可以從他停下的地方教。';
      return (t.first.role==='lead' && t.first.trial ? '最初做'+JOBS[t.first.job].name+'時，你是自己去爭取試帶的那個。當時還沒人答應下回繼續讓你排班，你已經空出那晚來。' :
        ledBefore ? '以前做'+priorJob+'，你曾經接過整班人的安排。' : '以前只答應教會身邊的人，今次卻要你安排整班的時間。') +
        '再編更，你先壓住自己那支筆，請剛來的人在不敢答應的時段畫個問號。午飯後你回來，紙上多了一個問號；你把人約來，關起門才問。';
    }
    const practice = 'try:'+t.role;
    if (t.seen.includes(practice)) return;
    t.seen.push(practice);
    t.opening = 'try';
    if (t.role === 'lead') return coverShift(s)??'這趟接手編更，你先把自己排到大家想調走的那一班。臨收工才發現，剛來的同事每天都要獨自接最後一輪。第二天你把空了的椅子搬過去，兩個人把收尾的事情重新分了一遍。';
    return '再有人交給你教，這回你把桌面騰空，請他先照自己熟悉的方法做一次。輪到你跟着做，你也在同一處卡住。他把材料掉個方向推過來，兩個人笑了好一會，才一起找出比較順手的做法。';
  }
  t.seen.push(first);
  t.opening = 'paper';
  if (t.role === 'teach') {
    if (t.from === 'lead') return '之前接了帶班，再問你要不要多領一組人，你只答應把眼前這位同事教會。收工鐘響，他把摺窄的步驟紙放回袋裏，自己做完最後一步。你這次答應的事，到這裏便完成了。';
    return '當初你答應把手藝教給那個新人。今天他把一張薄紙摺成窄條，寫下最容易漏的那一步，塞進衣袋。「明天換我做給你看。」你準時收拾離開，臨走還是忍不住回頭看他一眼。';
  }
  if (t.from === 'teach') return '以前你和那位同事只管把手上的工序練好。輪到你接班表了，他把一張摺窄的紙遞來，寫的是想趕回家的那一晚。這次你要看看誰接得上，才敢答他。';
  if (t.trial) return '那份帶班津貼，是你自己走去爭取試任的。還沒人答應下一輪會繼續用你，有個新人先把想準時走的那一晚寫在紙上，摺窄遞來。你把自己的晚上空了出來，至少這一班有人留到最後。';
  if (hasFanPaths(s.version)) {
    const shift = firstShiftWithTheRoster(s);
    if (shift) return shift;
  }
  return '有個剛來的同事，把一張摺窄的紙放到你手裏，上面寫着他想準時走的那一晚。自從你接下帶班，調更那格便要由你落名。你先問清楚留下的人，才拿起筆。';
}

function laterYear(t: WorkYears): string {
  if (t.opening === 'question') {
    if (t.role === 'teach') return t.stage === 1
      ? '那張留過問號的工序紙從抽屜裏回來了。當初開頭便跟不上的同事添了個小圖，這回輪到你照着他的圖試，他一眼便看出哪裏畫得不夠清楚。'
      : '那位曾在第一步留問號的同事開始帶人。新來的人不敢出聲，他沒有催，就問哪一步最值得停下來重做。隔着桌子，你聽得出這已是他自己的教法。';
    return t.stage === 1
      ? '今次那位同事在更表畫了問號，指的卻是別人的名字。他記得你上次關起門聽他解釋。你也把這回受影響的人請來，大家一起改，最後是你留下來逐個通知。'
      : '當年只敢在更表留問號的人，今天帶着兩份排法走到你面前。你把自己最習慣的排法放在旁邊，聽他講完哪一更應該多留一個人，才在他的那份下面落名。';
  }
  if (t.opening === 'try') {
    if (t.role === 'teach') return t.stage === 1
      ? '有位新同事把材料擺反了。當年曾和你同時卡住的搭檔沒有伸手搶過來，他先把桌面清空。你認得那個動作，知道自己可以放心走開。'
      : '你遇到一件兩隻手都做不順的工作。以前由你教起的搭檔特意等你收工，桌面清了一半給你。他說「由你先試」，你突然很慶幸，彼此還肯在對方面前失手。';
    return t.stage === 1
      ? '那個陪你一起收過尾的同事，今天攔住你送出去的更表：少算了收尾的一雙手。你把表收回，跟他去看過最後一輪才重排。那張椅子到現在還在那裏。'
      : '輪到當年收尾最辛苦的同事帶人，他一早便替最後一更留出幫手。你第一次可以從班表底下一行看出來，是誰排的。你問大家還想改甚麼，然後才簽名。';
  }
  if (t.role === 'teach') {
    if (t.stage === 1) return '那個曾要你逐步示範的同事又掏出袋裏的窄紙。你照老方法做到一半，他用指頭點了點紙角，原來那一步可以省掉。你重新做一次，這回是他看着你，等你自己發現。';
    if (t.stage === 2) return '又有生手來問。當初是你守在旁邊等人學會，今天那位同事拉張椅給新來的人，讓他先試一次。你本想上前提點，聽見他說「慢慢來」，又把椅子推回桌下。';
    return '有人送來一張要你簽的練習單。你把筆還給當初由你親手教會的同事：「是你陪他練的，你知道他做到哪一步。」收工時你們一同出門，他還在跟你講今天是怎樣忍住沒替人做完。';
  }
  if (t.stage === 1) return '以前怯生生遞紙來求調更的人，今天當着全班指出，你連續把最難頂的時段給了同一個人。房裏靜下來。你攤開上次自己簽過的更紙，承認沒看清楚，留下來逐個問過才重排。';
  if (t.stage === 2) {
    if (t.delegated) return '你把一項值班決定交出去後，有人越過當值的人來找你改時間。那位昔日拿着窄紙等你答覆的同事抬頭看你。你拉開旁邊的椅子讓他講，最後照他簽好的安排走。';
    if (t.limited) return '同事來問誰補最後一更時，你也把自己寫過的可用時段攤開。以前來調更的那個新人替你數過，才發現大家一直把你的下班時間當成後備。這回他陪你一起問誰願意調。';
    return '兩個人都想早走，昔日拿紙條來找你的同事先聽完兩邊，再拿方案給你。你問他會怎樣向留下的一方解釋。最後你自己去說，班是你排的，那句不容易開口的話也輪到你。';
  }
  return '以前的新人帶着一疊改好的更紙來，最上面的一張特意空着。他已把每個人的難處問過，只等你簽。你把其他紙放下，請他坐低講清楚哪個決定最難；這回你想學他是怎樣聽出來的。';
}

export function workplaceReunion(s: State): {label:string; hint:string; line:string; change:VitalChange} | undefined {
  const story = s.annual?.personal?.workYears;
  if (!hasMidlifeJournal(s.version) || !story || !samePost(s,story) || story.reunion || !story.stage ||
      s.employment?.arrangement === 'leave' || Number(s.date.slice(0,4)) - Number(story.since.slice(0,4)) < 2) return;
  if (story.role === 'teach') return {
    label:'請當年由你教起的同事示範一次',hint:'留一點時間，這次讓對方決定怎樣教你。',
    line:'你把手上的東西放下，請當年跟你學的同事坐到你的位置。你果然在他改過的那一步停了。「等我自己試。」他把手縮回去，兩個人都認得這句話。',
    change:{knowledge:5,relationships:4},
  };
  return {
    label:'讓那位同事當面改你的班表',hint:'當大家面前讓他試排一次，最後由你解釋改動。',
    line:(story.opening==='try' ? '當年陪你留下收尾的人' : story.opening==='question' ? '當年只敢在更表留問號的人' : '當年要遞紙給你才敢調更的人')+'，今天拿起你的筆。看到他把你的名字也挪了一格，你差點開口，最後只問：「你想留那晚給誰？」大家聽見了他的理由，也聽見你答應照排。',
    change:{relationships:5,knowledge:3,condition:-2},
  };
}

export function workplaceYear(s: State): {kind:'promote'|'mentor'; line:string} | undefined {
  const t = s.annual?.personal?.workYears;
  if (!hasMidlifeJournal(s.version) || !t) return;
  const year = Number(s.date.slice(0,4));
  if (year <= Number(t.since.slice(0,4)) || t.shownYear === year) return;
  const kind = t.role === 'lead' ? 'promote' : 'mentor';
  if (!samePost(s,t)) {
    if (t.rememberedAfterLeaving) return;
    t.rememberedAfterLeaving = true;
    const farewell = 'left:'+t.role+':'+(t.opening ?? 'start')+':'+(t.trial?'trial':'post');
    if (t.seen.includes(farewell)) return;
    t.seen.push(farewell);
    t.shownYear = year;
    const job = JOBS[t.job].name;
    if (t.role==='lead' && t.first.role==='teach' && !t.seen.includes('left-after-teaching-and-leading')) {
      t.seen.push('left-after-teaching-and-leading');
      return {kind,line:'收拾東西離開'+job+'那天，你想起最初只答應教會一個人。那回你可以在旁邊等，直到他自己做完。'+
        (t.trial?'後來是你自己去問能不能試帶一班。':'後來你把整班人的更表接了過來。')+
        '成了排班的人，最難開口的反而是請人多留一會。到今天你還是最喜歡聽見那句「這裏我自己來，你先走」。'};
    }
    if (t.opening==='question') return {kind,line:t.role === 'teach'
      ? '離開'+job+'後，想起那個在第一步畫問號的人，你仍會把想講的事分開半步半步來。現在面前沒有人等你示範，這個停一停的習慣倒跟着你走了。'
      : '離開'+job+'後，再見到新排的時間表，你竟先找哪一格有問號。以前得由你去問清楚的事，如今已經由另一個人拿主意。'};
    if (t.opening==='try') return {kind,line:t.role === 'teach'
      ? '從'+job+'帶走的習慣，是桌面總留一半給別人。今天收好自己的東西，那一半仍然空着。你想起那個曾推過材料給你的人。'
      : '離開'+job+'那陣，最掛念的反而是最後一班。你記得曾經搬過一張椅子跟那位同事一起收尾；以後誰肯留下來，已經不是你能安排的事。'};
    if (t.role==='lead' && t.trial) return {kind,line:'以前在'+job+'，你自己問過能不能試帶一班。那時很想拿到那份津貼，但更怕白等到下一輪，於是先把自己的晚上留給交更。離開那裏以後，那一班已由別人接手，你卻一直記得等答覆的滋味。'};
    const line = t.role === 'teach'
      ? '離開' + job + '以後，想起以前一起工作的人，你首先記得那次教到對方自己做完。你還是很想知道，後來有沒有輪到他教別人。'
      : t.met && t.stage > 0
        ? '離開' + job + '後，你又摸到以前帶班用的筆。你想起那位把更紙摺窄才敢交給你的同事。如今已經輪不到你排他的下班時間，你卻還記得他等你落筆的樣子。' + (hasLightYears(s.version) && s.annual?.personal?.ordinaryYears?.active.diary==='private'?' 你把當時沒敢說的「多謝你肯來找我」補在自己的手帳裏。那張更紙早已交還同事，這一本你合上帶回家，沒有請人代傳。':'')
        : '離開' + job + '後，你又摸到以前帶班用的筆。那時一班人等你落名才知道幾點回家，如今你連他們怎樣排下一更也不知道。筆還能寫，你把它留了下來。';
    return {kind,line};
  }
  if (s.employment?.arrangement === 'leave') return;
  if (t.reunion && !t.reunion.followedUp && year > Number(t.reunion.date.slice(0,4))) {
    t.reunion.followedUp = true;
    t.shownYear = year;
    return t.reunion.role === 'teach'
      ? {kind:'mentor',line:'那回你請舊徒弟示範，他一直記得你說「等我自己試」。今天他碰到沒把握的地方，拉了張椅子給你，自己先動手。兩張椅子再不用分誰坐哪一邊。'}
      : {kind:'promote',line:'自從你當眾讓他改過班表，開會時再有人想換時間，也會先問問他的看法。散場後他把筆遞還給你：「上次你連自己的名字都肯讓我挪，我才敢開口。」'};
  }
  if (t.role==='lead' && t.confirmedAfterTrial && year > Number(t.confirmedAfterTrial.slice(0,4))) {
    delete t.confirmedAfterTrial;
    if (!t.seen.includes('confirmed-after-trial')) {
      t.seen.push('confirmed-after-trial');
      t.shownYear=year;
      return {kind,line:'你從前試帶，每排好下一輪的時間都先問還需不需要你。後來真的接了帶班的位置。有同事今天拿着新更表來，你伸手去問主管，伸到一半才記得，這個決定已經是自己的。'};
    }
  }
  const lastStage = t.opening === 'question' || t.opening === 'try' ? 3 : 4;
  if (t.stage >= lastStage) return;
  // Leave another year between meetings once the colleague has appeared.
  if (t.stage > 0 && t.shownYear !== undefined && year - t.shownYear < 2) return;
  let line: string | undefined;
  if (t.stage === 0) line = firstYear(t,s);
  else {
    const scene = 'later:'+t.role+':'+t.opening+':'+t.stage+':'+(t.role==='lead' && t.opening==='paper' && t.stage===2 ? (t.delegated?'delegated':t.limited?'limited':'original') : '');
    if (!t.seen.includes(scene)) {
      line = (t.opening==='try' && t.role==='lead'?compareShift(s,t.stage):undefined)??laterYear(t);
      t.seen.push(scene);
    }
  }
  if (!line) {
    // A new job need not repeat a scene the player has already lived. If an
    // introduction was shown here, its next unwritten beat remains possible.
    if (t.stage>0) t.stage++;
    return;
  }
  t.stage++;
  t.met = true;
  t.shownYear = year;
  return {kind,line};
}
