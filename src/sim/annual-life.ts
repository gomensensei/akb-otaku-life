import {rememberedPage} from './remembered-page';
import {hasLightYears} from './journal-editions';
import {pairedYearLines} from './paired-years';
import {elderYear} from './later-pages';
import {afterExam,personalYear,type PersonalScenes} from './personal-scenes';
import {openLostShift,rememberLossChoice,rememberLossOffer,newShift,lossAnnual, type LostShift} from './lost-shifts';
import {circleAnnual} from './old-fan-friends';
import {shiftIntroduction,smallFavour,callAfterLeaving,type ShiftFriend} from './shift-friends';
import {perspectiveAnnual} from './fan-perspectives';
import type { Choice, LogEntry, Pending, State } from './engine';
import { JOBS, type Career } from './jobs';
import { hash } from './random';
import { observeEverydayHealth, healthDecision, chooseEverydayHealth, healthPages, type EverydayHealth } from './everyday-health';
import { observeEverydaySocial, socialDecision, chooseEverydaySocial, socialPages, type EverydaySocial } from './everyday-social';
import { encounterPage } from './encounter-pages';
import {regionalHouseholdMemory} from './regional-experiences';
import { experienceDecision, chooseExperience, experienceEchoes, previousYearExperience } from './lived-experiences';
import type { ExperienceRecord } from './experience-types';
import { giftDecision, chooseGift, giftPages, type GiftJournal } from './everyday-gifts';
import { hasExperiences, hasEveryday, hasMidlifeJournal, hasFanPaths } from './journal-editions';
import { chooseFanPath, fanPathDecision, fanPathPages } from './fan-paths';
import type { FanPathHistory } from './fan-path-types';
import { relationshipDecision, resolveRelationship, type FanHousehold } from './fan-relationships';
import type { FanEconomy } from './fan-paths-c';
import { sharedFanDecision, chooseSharedFan, type SharedFanState } from './shared-fan-events';
import type { OriginHistory } from './origin-story-types';
import { chooseOrigin, originDecision, originPages, originReunion } from './origin-years';
import { crossroadScene, type Circle, type Crossroad, type Payoff } from './annual-crossroads';
import { earlyYears, ordinaryYears, type AnnualTheme, type VitalChange } from './annual-stories';
import { annualJournalLine, childhoodPage, enablePersonalHistory, hasPersonalHistory, newPersonalHistory, personalChoice, personalDrawSalt, personalPage,
  noteLayoff, promotionText, recordCrossroad, type PersonalHistory } from './annual-personal';
export {enablePersonalHistory,personalMilestones} from './annual-personal';

export type LifeVitals = Record<keyof VitalChange, number>;
export type AnnualSnapshot = LifeVitals & { year: number; age: number; income: number; savings: number };
type Tone = LogEntry['valence'];
export type AnnualLife = {
  personalScenes?:PersonalScenes;
  lostShifts?:LostShift[];
  shiftFriends?:ShiftFriend[];
  venueMemories?:import('./venue-neighbours').VenueMemory[];
  entryMarket?:'tight'|'usual';
  encounterPages?:import('./encounter-pages').Encounter[];
  fanCrossings?:import('./fan-crossings').Crossing[];
  experiences?:ExperienceRecord;
  everydayHealth?:EverydayHealth;
  everydaySocial?:EverydaySocial;
  gifts?:GiftJournal;
  heavyHealthConsent?:boolean;
  origins?:OriginHistory;
  fanPaths?:FanPathHistory;
  fanHousehold?:FanHousehold;
  fanEconomy?:FanEconomy;
  sharedFan?:SharedFanState;
  personal?: PersonalHistory;
  year: number; health: number; knowledge: number; relationships: number; feeling: string;
  learningWindow: 'early' | 'teenage' | 'adult'; healthReviewed: string;
  circle: Circle; careerTitle: string; grade: number; wageJob: Career | null; wageStart: string;
  lastJobLost: string; cue: Crossroad | null; seen: Record<string, number>;
  history: AnnualSnapshot[]; carry: { year: number; from: string; payoff: Payoff;
    workplace?: {role:'lead'|'teach';job:Career;since:string} } | null;
};

// Display scale for the fictional household budget. These are game prices for each
// region, not current FX rates or historical wage estimates. All gates debit the
// very same underlying account, including when a person moves within Japan.
const localBudgets: Record<string, readonly [string,number]> = {
  JP:['¥',2000], HK:['HK$',160], TW:['NT$',360], CN:['CN¥',65], KR:['₩',23000],
  ID:['Rp',44000], TH:['฿',180], MY:['RM',28], VN:['₫',85000], PH:['₱',195],
  SG:['S$',28], US:['US$',30], FR:['€',18], PL:['zł',49], BR:['R$',27],
  GB:['£',18], DE:['€',22], CA:['C$',32], AU:['A$',37], IN:['₹',210], MX:['MX$',110],
};
export function formatLifeMoney(s: Pick<State,'residence'>, units: number): string {
  const [symbol,scale] = localBudgets[s.residence.country] ?? ['¤',100];
  return symbol + Math.round(units * scale).toLocaleString('zh-HK');
}

const clamp = (n: number) => Math.max(0, Math.min(100,n));
const yearOf = (s: State) => Number(s.date.slice(0,4));
const ageOf = (s: State) => yearOf(s) - Number(s.origin.birthDate.slice(0,4)) - Number(s.date.slice(5) < s.origin.birthDate.slice(5));
const roll = (s: State, key: string) => hash(JSON.stringify([s.config.seed,yearOf(s),key,'annual-v1']))/4294967296;
const bounded = (n: number) => Math.round(clamp(n));
const meanSkills = (s: State) => Object.values(s.skills).reduce((sum,n) => sum+n,0)/6;
const vitalNames: Record<keyof LifeVitals,string> = {condition:'狀態',health:'健康',happiness:'幸福',knowledge:'知識',relationships:'人際關係'};

export function lifeVitals(s: State): LifeVitals {
  return {
    condition:bounded(s.energy), health:bounded(s.annual?.health ?? s.health.capacity),
    happiness:bounded(s.wellbeing), knowledge:bounded(s.annual?.knowledge ?? meanSkills(s)),
    relationships:bounded(s.annual?.relationships ?? s.friends[0]?.closeness ?? s.origin.family.support),
  };
}

// At the beginning of every month, the current date still includes that month's
// last player decisions. In December this preserves the actual closing balance
// before January wages, birthdays or lay-offs. At most one row per calendar year.
export function captureAnnualHistory(s: State): void {
  if (!s.annual) return;
  const history=s.annual.history;
  const row={year:yearOf(s),age:ageOf(s),...lifeVitals(s),income:s.income,savings:s.savings};
  if (history.at(-1)?.year===row.year) history[history.length-1]=row;
  else history.push(row);
}
export function adjustAnnualVitals(s: State, change: VitalChange): void {
  const a = s.annual;
  if (!a) return;
  // At an already high level, a pleasant afternoon maintains a bond or good
  // mood more than it raises it. A setback still lands with its full weight.
  const livedGain=(current: number,delta=0)=>delta<=0?delta:delta*(1-Math.max(0,current-65)*.019);
  s.energy = Math.min(s.health.capacity+(s.health.supportPlan?20:0),clamp(s.energy+(change.condition??0)));
  s.wellbeing = clamp(s.wellbeing+livedGain(s.wellbeing,change.happiness));
  a.health = clamp(a.health+livedGain(a.health,change.health));
  a.knowledge = clamp(a.knowledge+(change.knowledge??0));
  a.relationships = clamp(a.relationships+livedGain(a.relationships,change.relationships));
}

function record(s: State, text: string, valence: Tone, causes: string[] = []): void {
  s.log.push({id:`${s.date}:${s.log.length}`,date:s.date,kind:'life',valence,text,causes,sourceIds:[]});
}
function experience(s: State, payoff: Payoff, cause: string): void {
  const before = lifeVitals(s);
  adjustAnnualVitals(s,payoff.change);
  const after = lifeVitals(s);
  const changes: string[] = [];
  let gains = 0, losses = 0;
  for (const key of Object.keys(before) as (keyof LifeVitals)[]) {
    const difference = after[key] - before[key];
    if (!difference) continue;
    if (difference>0) gains += difference; else losses -= difference;
    changes.push(`${vitalNames[key]} ${difference>0?'＋':'−'}${Math.abs(difference)}`);
  }
  const tone: Tone = gains > losses ? 'positive' : losses > gains ? 'negative' : gains ? 'mixed' : 'neutral';
  record(s,payoff.text,tone,[cause,...changes]);
  const a = s.annual!;
  a.feeling = payoff.text;
  if (payoff.circle) a.circle = payoff.circle;
}

export function beginAnnualLife(s: State): void {
  if (s.annual) return;
  const age = ageOf(s);
  const family = s.household ?? s.origin.family;
  const bond = s.friends.length ? Math.max(...s.friends.map(friend => friend.closeness)) : 0;
  const learningWindows = ['early','teenage','adult'] as const;
  s.annual = {
    ...(hasPersonalHistory(s)?{personal:newPersonalHistory()}:{}),
    year:yearOf(s),health:bounded(Math.min(84,s.health.capacity-5)+(roll(s,'constitution')-.5)*12),
    knowledge:bounded(4+Math.min(age,23)*1.35+meanSkills(s)*.38),
    relationships:bounded(25+family.support*.23+bond*.22+roll(s,'bond')*13),
    learningWindow:learningWindows[hash(s.config.seed+':learning-window')%3],healthReviewed:s.date.slice(0,7),
    circle:'new',careerTitle:'',grade:0,wageJob:s.job,wageStart:s.workplace?.startedAt??'',
    lastJobLost:'',cue:null,carry:null,history:[],seen:{},feeling:'',
  };
  // Starts at the current page of an imported life, never invents earlier years.
  const birth = s.date===s.origin.birthDate;
  const entry = birth ? (family.resources==='limited'
    ? '你出世的晚上，家人數過抽屜裏剩下的錢，才回到你床邊。你捉住伸來的手指，還不肯放。'
    : family.resources==='comfortable' ? '小床旁早已預備好多套衣服。你偏偏只肯在家人懷裏入睡，誰想把你放下，你便醒來。'
    : '家人把你的小床挪近餐桌。夜裏你一出聲，總有人摸黑過來，輕輕拍兩下被角。')
    : age<18 ? '新的一頁從今天開始。你還記得家人叫你出門的聲音，也漸漸有了想自己安排的放學時間。'
    : s.job ? `今天下班，你在手帳寫了第一行：做${JOBS[s.job].name}的日子，還想留一點時間給自己。`
    : '你把手帳翻到今天，寫下這一刻的生活。往後這些空白的格子，要怎樣填，都還來得及。';
  s.annual.feeling=entry;
  record(s,entry,'neutral',[birth?'出生那一年':'從今天開始記下這段人生']);
  captureAnnualHistory(s);
}

export function annualIncomeOffset(s: State): number {
  const a=s.annual;
  if (!a || !s.job || a.wageJob!==s.job || a.wageStart!==(s.workplace?.startedAt??'') || s.employment?.arrangement==='leave') return 0;
  return Math.round(a.grade*12*(s.employment?.arrangement==='reduced' ? .75 : 1));
}

// Choose the least recently used eligible scene; the seed only breaks ties.
function drawScene(s: State, themes: AnnualTheme[]): (typeof earlyYears)[number] {
  const a=s.annual!;
  const candidates=themes.flatMap(theme=>ordinaryYears[theme]);
  const salt=a.personal?personalDrawSalt(s):'';
  candidates.sort((left,right)=>(a.seen[left.key]??0)-(a.seen[right.key]??0)||roll(s,left.key+salt)-roll(s,right.key+salt));
  const scene=candidates[0];
  a.seen[scene.key]=a.year;
  return scene;
}
function pickCue(s: State, choices: Crossroad[]): Crossroad {
  const a=s.annual!;
  return choices.sort((left,right)=>(a.seen['cue:'+left]??0)-(a.seen['cue:'+right]??0)||roll(s,left)-roll(s,right))[0];
}
function annualSetting(s: State, age: number): { themes: AnnualTheme[]; cue: Crossroad|null } {
  const a=s.annual!;
  if (age<6) return {themes:['play'],cue:null};
  if (age<12) {
    const cue=age===6?'yard':a.circle==='outside'&&!(a.seen['cue:teams']>=a.year-1)?'teams':
      age%2===0?pickCue(s,['class','teams','yard']):null;
    return {themes:['school','play'],cue};
  }
  if (age<18) return {themes:['youth','school'],cue:age===12?'club':age%2===0?pickCue(s,['exam','club','class']):null};
  if (s.education==='college') return {themes:['study','home'],cue:age%2===0?'student':null};
  if (!s.job) {
    if (s.education==='secondary' && age<24 && !a.lastJobLost) return {themes:['home','study'],cue:null};
    return {themes:age>=55?['later','home']:['home'],cue:age%2===0 || a.lastJobLost ? pickCue(s,['return','household','reconnect']) : null};
  }
  const tenure = s.workplace ? a.year - Number(s.workplace.startedAt.slice(0,4)) : 0;
  const retirementAge = age>=58;
  if (s.employment?.arrangement==='leave') return {themes:retirementAge?['later','home']:['home'],cue:'rest'};
  const risk = tenure>=2 && (!a.lastJobLost || a.year-Number(a.lastJobLost.slice(0,4))>=5);
  if (risk && roll(s,'team-budget') < .085) return {themes:['work'],cue:'layoff'};
  // Mastery, colleagues who know one's work and actual tenure can all bring an opening.
  const promotionChance=.07+Math.max(0,a.knowledge-30)*.002+Math.max(0,a.relationships-35)*.002+Math.min(tenure,8)*.008;
  if (tenure>=1 && a.grade<3 && !(a.seen['cue:promotion']>=a.year-2) && roll(s,'opening') < promotionChance)
    return {themes:['work'],cue:'promotion'};
  if ((s.energy<38||a.health<45) && !(a.seen['cue:rest']>=a.year-2)) return {themes:['work','home'],cue:'rest'};
  if (s.wellbeing<40 && !(a.seen['cue:reconnect']>=a.year-2)) return {themes:['work','home'],cue:'reconnect'};
  const cuePool: Crossroad[] = ['household','reconnect','rest'];
  if (a.grade<3 && tenure>=1) cuePool.push('hours');
  if (retirementAge) cuePool.push('older');
  return {themes:retirementAge?['later','work','home']:['work','home'],cue:age%3===0?pickCue(s,cuePool):null};
}
function loseJob(s: State): void {
  const a=s.annual!, previous=s.job, role=previous && JOBS[previous].name;
  if(previous)openLostShift(s,previous);
  s.job=null;
  s.workplace=null;
  s.employment={arrangement:'standard',until:null};
  if (s.workload?.active) {s.workload.active=null;s.workload.lastEndedAt=s.date;}
  a.grade=0;a.careerTitle='';a.wageJob=null;a.wageStart='';a.lastJobLost=s.date;
  const text=a.personal?.moments.some(p=>p.kind==='layoff')
    ? `${role}的排班縮減，你的職位被取消。這次你從抽屜裏拿出上回找工的資料，先更正日期；知道怎樣開始，也沒有令這天好過多少。`
    : `${role}的排班縮減，你的職位被取消。以前嫌鬧鐘太早，這天把它關掉，反而睡不着。`;
  experience(s,{text,
    change:{happiness:-12,condition:-7,relationships:-3}},'失去工作，下一次結算起不再領這份薪金');
  if(a.personal&&previous)noteLayoff(s,previous,text);
}

function learningInSeason(s: State, age: number): boolean {
  switch (s.annual?.learningWindow) {
    case 'early': return age>=5 && age<=12;
    case 'teenage': return age>=12 && age<=21;
    case 'adult': return age>=21 && age<=36;
    default: return false;
  }
}

export function annualMilestone(s: State): void {
  const a=s.annual;
  if (!a) return;
  if(!a.personal&&hasPersonalHistory(s))enablePersonalHistory(s);
  const started=s.workplace?.startedAt??'';
  if (a.wageJob!==s.job||a.wageStart!==started) {a.grade=0;a.careerTitle='';a.wageJob=s.job;a.wageStart=started;}
  if (a.healthReviewed!==s.date.slice(0,7)) {
    a.healthReviewed=s.date.slice(0,7);
    if (s.health.temporaryUntil) a.health=clamp(a.health-1);
    // Rest restores daily energy only up to what current physical health can sustain.
    // This also reaches the existing travel/work/learning energy gates next month.
    const energyCeiling=100-Math.max(0,78-a.health)*.7;
    s.energy=Math.min(s.energy,energyCeiling);
    const family=s.household??s.origin.family;
    const age=ageOf(s);
    const moneyPressure=age>=18 && (s.debt>0 || s.income<s.livingCost)?9:0;
    const company=s.friends.reduce((best,f)=>Math.max(best,f.closeness*(f.available?1:.55)),0);
    const workload=s.workload?.active?4:0;
    const moodAtRest=55+family.support*.13+(a.relationships-55)*.15+(a.health-65)*.14+(s.energy-60)*.18-moneyPressure-workload;
    s.wellbeing=clamp(s.wellbeing+(moodAtRest-s.wellbeing)*.065);
    const everydayContact=35+family.support*.19+company*.17+(s.job?3:0)+(a.circle==='friend'||a.circle==='popular'?4:0);
    a.relationships=clamp(a.relationships+(everydayContact-a.relationships)*.035);
    // Repeated exhaustion accumulates over several months; an easy week on its
    // own does not erase it. Normal recovery remains possible through rest.
    if (s.energy<45) a.health=clamp(a.health-(45-s.energy)*.015);
  }
  const pathPages=fanPathPages(s);
  if(hasEveryday(s.version) && !s.ended)pathPages.push(...healthPages(s),...socialPages(s),...giftPages(s));
  if(hasExperiences(s.version) && !s.ended)pathPages.push(...experienceEchoes(s));
  if (s.ended || yearOf(s)<=a.year) {
    for (const text of pathPages) experience(s,{text,change:{}},'上次選擇的後來');
    if(s.ended){a.cue=null;s.pending=null;captureAnnualHistory(s);}
    return;
  }
  a.year=yearOf(s);
  const age=ageOf(s);
  // The working baseline changes gently with age and the actual household. It lets
  // a long streak of fatigue or good fortune ease off rather than locking the meters at 0/100.
  const restingHealth = Math.min(s.health.capacity,age<25?81:Math.max(57,82-(age-25)*.4));
  a.health=clamp(a.health+(restingHealth-a.health)*.13-(s.health.temporaryUntil?2:0));
  const family=s.household??s.origin.family;
  a.relationships=clamp(a.relationships+((40+family.support*.22)-a.relationships)*.09);
  a.knowledge=clamp(a.knowledge + (Math.min(76,10+Math.min(age,27)*1.75+meanSkills(s)*.15)-a.knowledge)*.06);
  if (learningInSeason(s,age)) a.knowledge=clamp(a.knowledge+1.5);
  if (a.health<50) s.energy=clamp(s.energy-(50-a.health)*.12);
  // A long-standing money shortfall reaches beyond the balance in the bank.
  if (s.debt>0 && age>=18) {s.wellbeing=clamp(s.wellbeing-2);a.health=clamp(a.health-1);}
  if (a.carry && a.carry.year<=a.year) {
    const old=a.carry;a.carry=null;
    const past=old.workplace;
    const apart=past && (s.job!==past.job || s.workplace?.startedAt!==past.since || s.employment?.arrangement==='leave');
    const memory=apart ? {...old.payoff,text:past.role==='lead'
      ? '想起在'+JOBS[past.job].name+'替大家排更的日子，你還記得自己最怕漏看誰的名字。今天再想起那班人，終於能把心裏那張表收起來。'
      : '你記得在'+JOBS[past.job].name+'教過的那位生手。最清楚的還是他頭一次自己做完，你站在旁邊，忍住沒有伸手。'} : old.payoff;
    experience(s,memory,`記得當年的選擇「${old.from}」`);
  }
  const {themes,cue}=annualSetting(s,age);
  // Infant scenes use calendar years since birth; the beginning is already written.
  const yearIndex=a.year-Number(s.origin.birthDate.slice(0,4))-1;
  const personal=a.personal?personalPage(s,age):undefined;
  const scene=personal??(age<6&&earlyYears[yearIndex] ? earlyYears[yearIndex] : drawScene(s,themes));
  const childhood=age<6&&a.personal?childhoodPage(s,yearIndex):undefined;
  let usual=childhood??annualJournalLine(s,age,scene,personal);
  if(hasLightYears(s.version) && scene.key==='garden' && usual===scene.line && s.annual?.personal?.ordinaryYears?.threads.sleep)
    usual+=' 家人想等傍晚大家到齊再看。你以前寧願推掉一晚邀約，也想醒着好好見面。這次你問：「明早一起澆水好嗎？」翌晨窗簾還合着，花盆旁已經擺好了兩張凳。';
  const lived=hasExperiences(s.version)?previousYearExperience(s):undefined;
  const shiftRecall=lossAnnual(s);
  const householdRecall=lived || shiftRecall?undefined:regionalHouseholdMemory(s,usual);
  const choiceScene=personalYear(s,age,usual)??afterExam(s,age);
    const elder=elderYear(s);
  const page=[...pathPages,...originPages(s),usual,...(elder?[elder]:[]),...(choiceScene?[choiceScene]:[]),...(householdRecall?[householdRecall]:[]),...(lived?[lived]:[]),...pairedYearLines(s),...encounterPage(s),...perspectiveAnnual(s),...callAfterLeaving(s),...circleAnnual(s),...(shiftRecall?[shiftRecall]:[])].join('\n');
  experience(s,{text:rememberedPage(s,page),change:scene.change},`${a.year} 年的生活`);
  a.cue=cue;
  if (cue) a.seen['cue:'+cue]=a.year;
  if (cue==='layoff') loseJob(s);
  captureAnnualHistory(s);
}

export function observeEveryday(s:State):void {
  if(hasEveryday(s.version) && s.annual && !s.ended){
    observeEverydayHealth(s);
    observeEverydaySocial(s);
    const favour=smallFavour(s);
    if(favour)experience(s,{text:favour,change:{relationships:1}},'同事接過手上的事');
  }
}
export function annualDecision(s: State): Pending|null {
  const a=s.annual;
  if (!a||s.ended) return null;
  if (!a.cue) {
    const origin=originDecision(s);
    if(origin || !hasFanPaths(s.version))return origin;
    const month=Number(s.date.slice(5,7));
    // Keep regular turns for school, work and headlines as well as personal invitations.
    if(month%4===0 || s.akb?.booking || s.akb?.scheduled || s.workload?.active && !s.workload.active.reviewed)return null;
    const checks:((s:State)=>Pending|null)[]=hasEveryday(s.version)
      ? [healthDecision,fanPathDecision,socialDecision,relationshipDecision,giftDecision,sharedFanDecision]
      : [fanPathDecision,relationshipDecision,sharedFanDecision];
    if(hasExperiences(s.version))checks.push(experienceDecision);
    for(let i=0;i<checks.length;i++){
      const offset=hasEveryday(s.version)?month+Number(s.date.slice(0,4)):month;
      const pending=checks[(offset+i)%checks.length](s);
      if(pending)return pending;
    }
    return null;
  }
  const scene=crossroadScene(s,a.cue);
  return {id:`annual:${a.year}:${a.cue}`,rule:'annual_life',origin:'composite_fiction',
    title:scene.title,text:scene.text,causes:[`${a.year} 年 · ${ageOf(s)} 歲`],
    choices:Object.entries(scene.replies).map(([id,r])=>({
      id:`annual:${a.cue}:${id}`,label:r.label,description:r.hint,cost:r.cost??0,time:r.hours??0,leave:0,effect:r.effect??{},
    }))};
}

function socialRisk(s: State): Payoff {
  const a=s.annual!;
  // Previous belonging helps, but even a favourite can be left out; an outsider can surprise everyone.
  const chance=.37+a.relationships*.003+(s.wellbeing-50)*.0015+(a.circle==='popular' ? .1 : 0);
  const welcome=roll(s,'playground')<chance;
  const lastRisk=a.personal?.latestSchool?.kind;
  if((lastRisk==='outside'||lastRisk==='lead') && welcome) return {
    text:lastRisk==='outside'?'上回你還在場外，今天卻有人等你開球。你把球傳給隊尾，總算有機會決定怎樣把別人叫進來。':
      '又有人把分隊的事交給你。這次你最後才揀自己，留意到有個站得遠遠的同學一直握着書包帶。',circle:'popular',change:{relationships:11,happiness:8,health:3}};
  if((lastRisk==='outside'||lastRisk==='lead') && !welcome) return {
    text:lastRisk==='lead'?'上回大家追着問你玩甚麼，這次連分隊也沒叫你。你立在場邊，球滾到腳下，才想起自己可以開口問。':
      '兩邊又說人夠了。你沒有再假裝要走，蹲在邊線把鞋帶綁好，等下一個換人的機會。',circle:'outside',change:{relationships:-7,happiness:-8,condition:-2}};
  if (welcome) return {
    text:'你喊了一聲，竟然所有人都跟着你跑。第二天你還未放下書包，班上已有人來問你今天玩甚麼。',circle:'popular',
    change:{relationships:11,happiness:8,health:3}};
  return {text:'你剛走近，兩邊便說人已經夠了。午休還有很久，你只好假裝自己原本就想走。',circle:'outside',
    change:{relationships:-7,happiness:-8,condition:-2}};
}
function promote(s: State): Payoff {
  const a=s.annual!;
  if (!s.job||a.grade>=3) return {text:'你把現在的工序教給了下一位。多一個能夠接手的人，總算不用事事自己來。',change:{relationships:4,knowledge:3}};
  a.grade++;a.careerTitle=['','帶班','組長','資深組長'][a.grade];a.wageJob=s.job;a.wageStart=s.workplace?.startedAt??'';
  const increase=12*(s.employment?.arrangement==='reduced' ? .75 : 1);
  return {text:a.personal?promotionText(s,formatLifeMoney(s,increase)):
    `你接下${a.careerTitle}的工作，每月多領${formatLifeMoney(s,increase)}。收工時同事等你拿主意，你高興了半天，也第一次把事情惦記到家裏。`,
    change:{happiness:6,knowledge:5,condition:-7,health:-3}};
}
export function resolveAnnualDecision(s: State, id: string): void {
  const a=s.annual;
  if(hasFanPaths(s.version) && s.pending?.rule==='annual_life'){
    const lived=chooseExperience(s,id);
    if(lived){experience(s,lived,lived.label);return;}
    const everyday=hasEveryday(s.version)?(chooseGift(s,id)??chooseEverydayHealth(s,id)??chooseEverydaySocial(s,id)):undefined;
    if(everyday){experience(s,everyday,everyday.label);return;}
    const path=chooseFanPath(s,id)??resolveRelationship(s,id);
    if(path){experience(s,path,path.label);return;}
    const shared=chooseSharedFan(s,id);
    if(shared){experience(s,{text:shared.line,change:shared.change},shared.label);return;}
  }
  const origin=chooseOrigin(s,id);
  if(origin){experience(s,{text:origin.line,change:origin.change},origin.label);return;}
  if (!a?.cue||s.pending?.rule!=='annual_life') return;
  const cue=a.cue;
  const prefix=`annual:${cue}:`;
  if (!id.startsWith(prefix)) return;
  const key=id.slice(prefix.length);
  const scene=crossroadScene(s,cue), response=scene.replies[key];
  if (!response) return;
  if(cue==='reconnect' && key==='originpage'){
    const used=originReunion(s);
    if(used && a.origins)a.origins[used.key]!.reunion=s.date;
  }
  const risk=(cue==='yard'&&key==='play')||(cue==='teams'&&key==='lead');
  const pay=(cue==='promotion'||cue==='hours')&&key==='take';
  const outcome=risk?socialRisk(s):pay?promote(s):response.result;
  if ((cue==='yard'&&key==='pair')||(cue==='teams'&&key==='invite')) a.circle='friend';
  if (cue==='return'&&key==='start') {a.lastJobLost='';a.grade=0;a.careerTitle='';a.wageJob=s.job;a.wageStart=s.workplace?.startedAt??'';}
  if(key==='followloss')rememberLossOffer(s,cue);
  if(cue==='layoff')rememberLossChoice(s,key);
  if(cue==='return' && key==='start'){
    const resumed=newShift(s,'service');
    if(resumed)outcome.text=resumed;
  }
  experience(s,outcome,response.label);
  if(a.personal)recordCrossroad(s,cue,key,outcome.text);
  if(pay){
    const intro=shiftIntroduction(s);
    if(intro)experience(s,{text:intro,change:{}},'交班時認識的人');
  }
  let later=response.later;
  if (risk) later=a.circle==='popular'
    ? {text:'到了新學期，大家還記得你帶頭玩的那一天。這回有個慢半拍的孩子，正看着你當年站過的位置。',change:{relationships:3,knowledge:2}}
    : {text:'午休時你又想起被留下的那一天。一個同樣落單的同學坐在旁邊，這次你先挪出一點位置。',change:{relationships:4,happiness:3}};
  if (pay) later={text:'開始帶班那陣子，你下班後還常想着別人的工作。如今你學會把交接寫清楚，晚上終於有一段留白。',change:{condition:6,knowledge:4}};
  if(pay&&a.personal&&a.personal.promotions>1)later={text:'翻到上次加薪之後的那頁，你發現自己記下的是誰接了哪一班。你已經不需要學第一天當值那樣，把每個問題都背回家。',change:{condition:6,knowledge:4}};
  if (later) {
    a.carry={year:a.year+1,from:response.label,payoff:later};
    if(hasMidlifeJournal(s.version) && s.job && s.workplace && (pay || (cue==='promotion'&&key==='teach')))
      a.carry.workplace={job:s.job,since:s.workplace.startedAt,role:pay?'lead':'teach'};
  }
  a.cue=null;
}

const practiceLines = {
  music:'你終於跟上先前老是錯過的那個拍子。停下來後，手指還在桌面敲着。',
  language:'有一個音你一直讀不順，今天居然一口氣說完。你忍不住把那一句再唸了一遍。',
  digital:'剛才怎樣也行不通的步驟，改了一處就通了。你把原因記低，想起卡住的時候還覺得好笑。',
  craft:'你把做歪了的地方拆掉重來。成品還看得見補過的痕跡，你反而捨不得把它收起。',
  care:'你忍住了替別人做完的衝動，陪對方慢慢試。那個終於成功的笑容也感染了你。',
  movement:'剛開始幾步還很僵，熱起來就忘了看時間。回程你腳有點痠，呼吸卻順了。',
};
export function reflectLifeChoice(s: State, c: Choice, p: Pending): void {
  if (!s.annual || p.rule==='annual_life' || p.rule.startsWith('akb_') || p.akb || c.effect.akb || c.id.startsWith('fan:') || p.rule==='fanlife') return;
  const e=c.effect;
  let text='', change: VitalChange={};
  if (e.career) {text=`你記下第一天做${JOBS[e.career].name}要帶的東西。明明再數一次就夠了，睡前還是把袋子打開來看。`;change={knowledge:3,relationships:2};}
  else if (e.practice) {text=practiceLines[e.practice];change={knowledge:3,health:e.practice==='movement'?2:0};}
  else if (e.friend) {text=s.friends[0]?.available===false?'等回覆時你以為自己說錯了甚麼。後來對方說今天家裏實在太忙，你才鬆了口氣。':'你以為那件小事說出來沒人會懂。對方偏偏記得細節，這一下讓你很高興。';change={relationships:4};}
  else if (e.study||e.training) {text='翻開第一頁時，你忽然想到很久沒有做初學的人。擔心落後，卻也有點期待。';change={knowledge:3};}
  else if (e.support||e.arrangement==='leave'||e.arrangement==='reduced') {text='你終於把最近撐得有多辛苦說出來。事情還要慢慢安排，今天至少可以喘口氣。';change={health:3,relationships:2};}
  else if (e.careLoad||e.contribution) {text='你把答應的安排寫進日曆。有人可以依靠自己讓你安心，也讓你開始計算那些少了的空檔。';change={relationships:4,condition:-2};}
  else if (e.relocate) {text='新房間裏，箱子還沒拆完。熟悉的東西放上桌面時，這地方才有了一點自己的味道。';change={knowledge:3,happiness:2};}
  else if (e.familyExposure==='share'||e.schoolTopic) {text='話題早已換過幾個，你卻記得剛才那個名字。下次再聽見，應該會先想到今天在場的人。';change={relationships:3,knowledge:2};}
  else if (e.studentWork!==undefined) {text=e.studentWork?'把課表和工作時間攤在一起，你第一次為自己即將賺到的錢認真盤算。':'你把晚上的一格空回給課業，心裏有點捨不得工資，也期待早一點回家。';change={knowledge:2};}
  else if (e.peak||e.roster) {text='班表上的日期沒走，你的心情卻跟說出口之前不一樣。回家時，你已在想下一步怎樣安排。';change={relationships:2};}
  else if (c.id==='rest') {text=ageOf(s)<18?'你把這段空檔留給自己，慢慢走回家。今天沒趕上甚麼，心倒定下來了。':'你關掉行程表。空出來的這一晚，你花了很久才習慣不用趕往下一個地方。';change={health:2};}
  if (text) {
    if(s.annual.personal)text=personalChoice(s,c,p,text);
    if (e.practice && learningInSeason(s,ageOf(s))) change.knowledge=(change.knowledge??0)+2;
    experience(s,{text,change},c.label);
  }
}
