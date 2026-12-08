// Frozen v0.3 replay engine. Do not edit; add future changes in engine.ts.
import { draw, RNG_VERSION, weighted, type RandomState } from './random';
import { GEO_CONFIG, generatePlace, placeName, travelTier, type Place, type Preset } from './geography';
import { AKB_START, CUTOFF, factsBetween, WORLD_VERSION } from '../world/history';
import { JOBS, SECTORS, type Career, type Sector } from './jobs-v03';
export { JOBS, SECTORS };
export type { Career, Sector };

export const ENGINE_VERSION = 'growth-0.3.0';
export const DOMAINS = {music:'音樂', language:'語言', digital:'電腦與解難', craft:'手作與實務', care:'照顧與協作', movement:'運動與戶外'} as const;
export type Domain = keyof typeof DOMAINS;
const domainKeys = Object.keys(DOMAINS) as Domain[];
export type Config = {seed:string; birthYear:number; preset:Preset; country?:string; prefecture?:string; admin1?:string; locality?:string; healthStories:boolean; mode:'FAN_LIFE'};
type Stats = Record<Domain,number>;
type Family = {resources:'limited'|'steady'|'comfortable'; structure:'shared'|'single_guardian'|'extended'; support:number; careLoad:number; mediaAccess:boolean};
type Delta = {wellbeing?:number; energy?:number; savings?:number; interest?:number; careLoad?:number};
type Effect = Delta & {practice?:Domain; career?:Career; study?:boolean; pauseFan?:boolean; joinFan?:boolean; friend?:boolean; meetup?:boolean; relocate?:boolean; support?:boolean; training?:boolean};
export type Choice = {id:string; label:string; description:string; cost:number; time:number; leave:number; requiresSkill?:[Domain,number]; minEnergy?:number; effect:Effect};
type Pending = {id:string; rule:string; title:string; text:string; origin:'composite_fiction'; choices:Choice[]; causes:string[]};
export type LogEntry = {id:string; date:string; kind:'life'|'choice'|'world'|'health'; valence:'positive'|'negative'|'mixed'|'neutral'; text:string; causes:string[]; sourceIds:string[]};
type Friend = {id:string; name:string; closeness:number; available:boolean; ownCare:number};
type Delayed = {id:string; due:string; kind:'training'; domain:Domain};
export type State = {
  version:string; worldVersion:string; geoVersion:string; rngVersion:string; config:Config; rng:RandomState;
  date:string; origin:{birthDate:string; birthplace:Place; family:Family; childhoodSupport:number}; residence:Place;
  interests:Stats; skills:Stats; education:'childhood'|'school'|'secondary'|'college'|'work_path';
  job:Career|null; careerFocus:Sector|'any'; savings:number; debt:number; income:number; livingCost:number; freeHours:number; leave:number;
  energy:number; wellbeing:number; health:{capacity:number; supportNeeds:boolean; temporaryUntil:string|null; supportPlan:boolean};
  fan:{aware:boolean; interest:number; active:boolean; encounters:number; memories:number};
  friends:Friend[]; last:Record<string,string>; delayed:Delayed[]; pending:Pending|null; log:LogEntry[]; ended:boolean;
};
export type Command = {type:'advance'; months:number}|{type:'choose'; id:string}|{type:'careerFocus'; sector:Sector|'any'};
export type Session = {initial:Config; state:State; commands:Command[]};
const zero = ():Stats=>({music:0,language:0,digital:0,craft:0,care:0,movement:0});
const clamp = (n:number)=>Math.max(0,Math.min(100,n));
export function age(s:State):number {return Math.floor(monthsBetween(s.origin.birthDate,s.date)/12);}
export function monthsBetween(a:string,b:string):number {return (Number(b.slice(0,4))-Number(a.slice(0,4)))*12+Number(b.slice(5,7))-Number(a.slice(5,7))-(b.slice(8)<a.slice(8)?1:0);}
export function addMonths(date:string, months:number):string {
  const d=new Date(`${date}T00:00:00Z`); const day=d.getUTCDate();
  d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months);
  const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
  d.setUTCDate(Math.min(day,end));return d.toISOString().slice(0,10);
}
function log(s:State,kind:LogEntry['kind'],text:string,causes:string[]=[],sourceIds:string[]=[],date=s.date,valence:LogEntry['valence']='neutral'):void {
  s.log.push({id:`${date}:${s.log.length}`,date,kind,valence,text,causes,sourceIds});
}
export function create(config:Config):Session {
  if (config.mode!=='FAN_LIFE') throw new Error('WORLD_PERSON 尚缺官方人口資料，不能沿用粉絲權重');
  if (!Number.isInteger(config.birthYear)||config.birthYear<1960||config.birthYear>2012) throw new Error('本原型出生年份範圍為 1960–2012');
  if (!config.seed.trim()||config.seed.length>100) throw new Error('種子須為 1–100 字');
  if (!Object.hasOwn(GEO_CONFIG.presets,config.preset)) throw new Error('未知地域權重');
  const rng={seed:config.seed,counters:{}};
  const birthplace=generatePlace(rng,config.preset,config.country,config.prefecture,{admin1:config.admin1,locality:config.locality});
  const resources=weighted(rng,'origin.family.resources',{limited:3,steady:5,comfortable:2});
  const structure=weighted(rng,'origin.family.structure',{shared:5,single_guardian:2,extended:3});
  const support=clamp((resources==='limited'?35:resources==='steady'?65:85)+(structure==='extended'?8:structure==='single_guardian'?-8:0));
  const needs=draw(rng,'origin.health')<0.08; // Design sample, not prevalence or a diagnosis.
  const month=Math.floor(draw(rng,'origin.birth.month')*12)+1;
  const day=Math.floor(draw(rng,'origin.birth.day')*28)+1;
  const birthDate=`${config.birthYear}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const family:Family={resources,structure,support,careLoad:0,mediaAccess:resources!=='limited'||draw(rng,'origin.access')<0.5};
  const state:State={version:ENGINE_VERSION,worldVersion:WORLD_VERSION,geoVersion:GEO_CONFIG.revision,rngVersion:RNG_VERSION,config:structuredClone(config),rng,date:birthDate,
    origin:{birthDate,birthplace,family,childhoodSupport:support},residence:structuredClone(birthplace),interests:zero(),skills:zero(),education:'childhood',job:null,
    careerFocus:'any',savings:0,debt:0,income:0,livingCost:0,freeHours:0,leave:0,energy:needs?65:100,wellbeing:65,
    health:{capacity:needs?65:100,supportNeeds:needs,temporaryUntil:null,supportPlan:false},
    fan:{aware:false,interest:0,active:false,encounters:0,memories:0},friends:[],last:{},delayed:[],pending:null,log:[],ended:false};
  log(state,'life',`你在${placeName(birthplace)}出生。家庭資源${{limited:'較緊絀',steady:'尚算穩定',comfortable:'較充裕'}[resources]}。興趣、強項和工作仍未形成。`,['隨機出生背景；全為遊戲假設']);
  if(needs) log(state,'health','你成長時需要較多日常支援。這不預設職業或人生結局。',['出生支援需要抽樣；非醫療診斷或盛行率']);
  return {initial:structuredClone(config),state,commands:[]};
}
export function resources(s:State):{hours:number;leave:number;cost:number;income:number} {
  const years=age(s), month=Number(s.date.slice(5,7));
  if(years<18) return {hours:years<6?0:Math.max(4,18-(s.health.supportNeeds?4:0)),leave:0,cost:0,income:0};
  const j=s.job?JOBS[s.job]:null;
  const seasonal=j?.schedule==='seasonal'&&[4,5,9,10].includes(month)?18:0;
  const rotating=j?.schedule==='rotating'&&drawless(s,'shift',s.date)<0.5;
  const supportHours=s.health.supportNeeds?(s.health.supportPlan?3:9):0;
  const hours=Math.max(0,76-(j?.hours??(s.education==='college'?32:12))-(rotating?6:0)-seasonal-s.origin.family.careLoad-supportHours-(s.health.temporaryUntil?10:0));
  const cost=50+(s.residence.urbanicity==='urban'?22:s.residence.urbanicity==='regional'?10:0)+(s.health.supportNeeds?(s.health.supportPlan?10:20):0);
  const familyHelp=s.education==='college'?(s.origin.family.resources==='comfortable'?70:s.origin.family.resources==='steady'?35:12):0;
  const variation=j?.schedule==='flexible'?0.7+drawless(s,'wage',s.date)*0.6:1;
  const workAdjustment=s.health.supportNeeds&&!s.health.supportPlan&&j&&j.effort>=30?0.8:1;
  return {hours,leave:j?.schedule==='rotating'?(rotating?1:Math.max(3,j.leave)):j?.leave??2,cost,income:Math.floor((j?.income??0)*variation*workAdjustment)+familyHelp};
}
function drawless(s:State,stream:string,date:string):number {
  return draw({seed:s.config.seed,counters:{[stream]:Number(date.replaceAll('-',''))}},stream);
}
function refresh(s:State):void {const r=resources(s);s.income=r.income;s.livingCost=r.cost;s.freeHours=r.hours;s.leave=r.leave;}
export function choiceReason(s:State,c:Choice):string|null {
  if(c.cost>Math.max(0,s.savings-(age(s)>=18?s.livingCost:0))) return `需 ${c.cost} 生活單位，並預留下一月基本生活費 ${s.livingCost}`;
  if(c.time>s.freeHours) return `需 ${c.time} 小時，本月可用 ${s.freeHours}`;
  if(c.leave>s.leave) return `需 ${c.leave} 日空檔，班表只容許 ${s.leave} 日`;
  if(c.requiresSkill&&s.skills[c.requiresSkill[0]]<c.requiresSkill[1]) return `需${DOMAINS[c.requiresSkill[0]]}練習 ${c.requiresSkill[1]}，目前 ${s.skills[c.requiresSkill[0]]}`;
  if(c.minEnergy&&s.energy<c.minEnergy) return `需要體力 ${c.minEnergy}，目前 ${Math.round(s.energy)}`;
  return null;
}
const option=(id:string,label:string,description:string,effect:Effect,cost=0,time=0,leave=0):Choice=>({id,label,description,effect,cost,time,leave});
function jobChoice(id:Career):Choice {
  const j=JOBS[id];return {...option(id,j.name,`${j.description} 月入基準 ${j.income}；每月工時負擔 ${j.hours}；空檔基準 ${j.leave} 日。`,{career:id}),requiresSkill:j.skill?[j.skill,j.level]:undefined,minEnergy:Math.max(20,j.effort)};
}
function careerChoices(s:State):Choice[] {
  const candidates=(Object.keys(JOBS) as Career[]).filter(id=>id!==s.job&&JOBS[id].from<=Number(s.date.slice(0,4))&&(s.careerFocus==='any'||JOBS[id].sector===s.careerFocus)&&!choiceReason(s,jobChoice(id)));
  const offered:Career[]=[];const anchor:Record<Sector,Career>={service:'service',industry:'factory',agriculture:'agriculture',office:'office',digital:'remote',creative:'creative'};
  if(s.careerFocus!=='any'&&candidates.includes(anchor[s.careerFocus])){offered.push(anchor[s.careerFocus]);candidates.splice(candidates.indexOf(anchor[s.careerFocus]),1);}
  const rng={seed:`${s.config.seed}:offers:${s.date}:${s.careerFocus}`,counters:{}};
  while(offered.length<3&&candidates.length){const weights=Object.fromEntries(candidates.map(id=>[id,1+(JOBS[id].schedule==='seasonal'&&s.residence.urbanicity==='rural'?2:0)+(JOBS[id].skill&&s.interests[JOBS[id].skill!]>15?2:0)]));const id=weighted<string>(rng,'career.offers',weights) as Career;offered.push(id);candidates.splice(candidates.indexOf(id),1);}
  return [...offered.map(jobChoice),option('training','安排在職／轉職練習','半年後累積實務能力；收入及其他生活照常繼續。',{training:true},0,8),option('rest','先維持現況','不鎖定職涯，日後仍有機會重新選擇。',{energy:3})];
}
type Rule = {id:string; cooldown:number; eligible:(s:State)=>boolean; chance?:(s:State)=>number; build:(s:State)=>Omit<Pending,'id'|'rule'|'origin'>};
const years=(s:State)=>age(s);
const rules:Rule[]=[
  {id:'support',cooldown:24,eligible:s=>years(s)>=6&&s.health.supportNeeds&&!s.health.supportPlan,build:s=>({
    title:'怎樣讓日常過得從容一點？',text:'學習與工作都需要配合你的狀況。支援安排會留下長期影響，並非一次選擇就能消除所有困難。',causes:[`日常支援需要；家庭支援 ${s.origin.family.support}`],choices:[
      option('support','與家人／學校商量支援','改善可用時間與長期支出；不代表治癒。',{support:true,wellbeing:4}),
      option('rest','暫時減少安排','保留這項需要，之後仍可重新商量。',{wellbeing:2,energy:5})]})},
  {id:'education',cooldown:24,eligible:s=>years(s)>=18&&years(s)<24&&s.education==='secondary',build:s=>({
    title:'離開中學後，先走哪一步？',text:'升學、就業和先摸索都可以。選擇不會決定你以後只能做一種工作。此處為抽象人生選項，並非各國入學制度。',causes:[`家庭資源 ${s.origin.family.resources}`,`現有儲蓄 ${s.savings}`,`練習經驗 ${Object.values(s.skills).reduce((a,b)=>a+b,0)}`],choices:[
      option('college','繼續進修','需 80 生活單位；家庭支援按資源不同，每月 12／35／70；兩年後完成這段進修。',{study:true},80),
      option('entry','先做服務業','取得收入，仍能再學習或轉行。',{career:'service'}),
      option('explore','再摸索一段時間','仍有基本生活支出，下一次職涯選擇可以轉方向。',{wellbeing:2})]})},
  {id:'career',cooldown:18,eligible:s=>years(s)>=18&&s.education!=='college',build:s=>({
    title:s.job?'工作可以換一種方式':'嘗試第一份工作',text:'按現在的能力與體力，先看最多三個機會，再選一份。可以切換工作方向；未有合適機會時可先練習。不綁出生縣份，實際招募與薪資尚未校準。',causes:[`現居 ${placeName(s.residence)}`,`體力 ${Math.round(s.energy)}`,`日常支援 ${s.health.supportNeeds?'需要':'一般'}`],choices:careerChoices(s)})},
  {id:'encounter',cooldown:24,eligible:s=>s.date>=AKB_START&&years(s)>=10,
    chance:s=>s.residence.country==='JP'?0.11:(s.date>='2010-01-01'&&(s.origin.family.mediaAccess||s.skills.language>=4)?0.045:0),build:s=>({
      title:s.fan.aware?'再次聽見熟悉的名字':'朋友提起 AKB48',
      text:'一位虛構朋友分享他最近的音樂興趣。你可以好奇，也可以沒有興趣。這不是某地某年必定播出的節目，也不代表已取得任何活動資格。',
      causes:[`日期 ${s.date}，AKB48 已成立`,`朋友分享的虛構接觸機會；非曝光統計`],choices:[
        option('listen','留一點時間聽朋友介紹','增加接觸與音樂興趣；未必立刻成為粉絲。',{interest:12,practice:'music'},0,2),
        option('ask','交換各自喜歡的東西','興趣未必相同，也能慢慢認識朋友。',{friend:true,wellbeing:3},0,2),
        option('rest','這次先不深入','不會自動入坑；其他生活繼續。',{energy:2})]})},
  {id:'family',cooldown:36,eligible:s=>years(s)>=22,chance:()=>0.025,build:s=>({
    title:'家裡最近需要多一點時間',text:'家人與你商量日常照應的分工。這是虛構生活變動；責任可以協商，並非固定退坑路線。',causes:[`目前照應時間 ${s.origin.family.careLoad} 小時`],choices:[
      option('share','分擔一部分日常','每月多 4 小時責任，也可能令聚會需要延期。',{careLoad:4,wellbeing:2}),
      option('negotiate','一起重新安排','共同分擔，每月責任減 2 小時（最低 0）。',{careLoad:-2},0,2),
      option('rest','先說明自己的限制','保留目前安排，關係不會因此自動斷絕。',{energy:2})]})},
  {id:'friendship',cooldown:24,eligible:s=>years(s)>=12&&s.friends.length>0,chance:()=>0.1,build:s=>({
    title:'即使喜歡的東西變了',text:`${s.friends[0].name}最近${s.friends[0].available?'有一點空檔':'正忙著自己的工作或家人'}。你們的關係可以在追星以外繼續。`,causes:[`朋友自己的照應責任 ${s.friends[0].ownCare}`,`你目前${s.fan.active?'有':'沒有'}參與追星`],choices:[
      option('chat','留一段訊息','對方未必即時回覆；友情不等於即時服務。',{friend:true,wellbeing:2},0,1),
      option('rest','各自忙完再約','維持關係，留待其他時候。',{energy:3})]})},
  {id:'fanlife',cooldown:12,eligible:s=>s.fan.aware&&years(s)>=12,build:s=>({
    title:s.fan.active?'喜歡，也需要留一點空間':'這份興趣要放在哪裡？',text:'在宅、和朋友見面、暫停都合理。沒有支出排名；花錢也不會增加真實成員的私人感情。',
    causes:[`興趣 ${s.fan.interest}`,`可用時間 ${s.freeHours}`,`班表空檔 ${s.leave}`,`旅程負擔級別 ${travelTier(s.residence)}（遊戲假設）`],choices:[
      option('home','留在家裡慢慢關注','不買票也能維持興趣；這是虛構生活安排，沒有提供未授權影片。',{joinFan:true,interest:5,wellbeing:3},0,3),
      {...option('meet','去東京見虛構飯友','非 AKB48 官方活動、沒有成員出席或門票保證。費用為抽象生活單位。',{meetup:true,friend:true,joinFan:true},20+travelTier(s.residence)*18,4+travelTier(s.residence)*2,s.residence.country!=='JP'?3:travelTier(s.residence)>=3?2:1), minEnergy:65},
      option('pause','先把時間還給其他生活','可以淡出，也可以在下一次接觸後回來。',{pauseFan:true,energy:7,wellbeing:3})].filter(c=>years(s)>=18||c.id!=='meet')})},
  {id:'move',cooldown:48,eligible:s=>years(s)>=20,chance:()=>0.025,build:s=>({
    title:'住處與工作，要不要重新安排？',text:'先在日本國內試試另一種生活環境。出生地會保留；跨國移居與簽證條件尚未實作。',causes:[`現居 ${placeName(s.residence)}`],choices:[
      ...(s.residence.country==='JP'?[option('relocate','搬到另一個都道府縣','需 100 生活單位及安排時間；搬遷後交通負擔與生活費重新計算。',{relocate:true},100,8)]:[]),
      option('rest','繼續在這裡生活','地域不會限制你只能有一種工作或興趣。',{wellbeing:2})]})},
  {id:'practice',cooldown:12,eligible:s=>years(s)>=6,build:s=>{
    const pool=[...domainKeys], available:Domain[]=[];
    while(available.length<4) {
      const weights=Object.fromEntries(pool.map(d=>[d,1+(s.residence.urbanicity==='rural'&&['craft','movement'].includes(d)?2:0)+(s.residence.urbanicity==='urban'&&['music','digital'].includes(d)?1:0)+(d==='digital'&&s.origin.family.mediaAccess?1:0)]));
      const next=weighted<Domain>(s.rng,'growth.opportunities',weights as Record<Domain,number>);available.push(next);pool.splice(pool.indexOf(next),1);
    }
    return {title:years(s)<18?'慢慢發現自己喜歡甚麼':'生活裡，還想留時間做甚麼？',
      text:years(s)<18?'學校、家人與周圍的人帶來幾種接觸。試過才會形成興趣；反覆練習才有強項，之後也可以改變。':'工作以外仍有學習空間。舊興趣可以淡一點，新興趣也可以開始。',
      causes:[`家庭支援 ${s.origin.family.support}`,`目前可用時間 ${s.freeHours}`,`日常支援安排 ${s.health.supportPlan?'已有':'未有'}`],choices:[
        ...available.map(d=>option(d,`試試${DOMAINS[d]}`,`累積${DOMAINS[d]}興趣及練習經驗；進度受家庭支援、時間與體力影響。`,{practice:d,wellbeing:2},0,4)),
        option('friend','和身邊的人聊聊','可能建立友情，不必每次都追求技能。',{friend:true,wellbeing:4},0,2),
        option('rest','這次先休息','不會得到固定標籤，以後還可以探索。',{energy:6,wellbeing:2})]};
  }}
];
export function ruleIds():string[] {return rules.map(r=>r.id);}
function propose(s:State):void {
  for(const rule of rules) {
    if(!rule.eligible(s)||(s.last[rule.id]&&monthsBetween(s.last[rule.id],s.date)<rule.cooldown)) continue;
    if(rule.chance&&draw(s.rng,`event.${rule.id}`)>=rule.chance(s)) continue;
    const content=rule.build(s);s.last[rule.id]=s.date;
    s.pending={...content,id:`${rule.id}:${s.date}`,rule:rule.id,origin:'composite_fiction'};
    return;
  }
}
function month(s:State):void {
  const from=s.date,fullMonth=addMonths(from,1);s.date=fullMonth>CUTOFF?CUTOFF:fullMonth;
  const a=age(s),oldAge=Math.floor(monthsBetween(s.origin.birthDate,from)/12);
  if(a!==oldAge){
    if(a===6){s.education='school';log(s,'life','開始接觸學校生活。興趣與能力仍等待一次次嘗試。');}
    if(a===12){s.education='secondary';log(s,'life','進入新的學習階段。你仍可改變興趣和方向。');}
    if(a===18){s.savings+=s.origin.family.resources==='comfortable'?240:s.origin.family.resources==='steady'?100:30;log(s,'life','開始獨立安排生活。家裡能提供的起步資源不同，並不決定以後的結局。',[`家庭資源 ${s.origin.family.resources}`]);}
    if(a>=6&&a<18){s.savings+=s.origin.family.resources==='comfortable'?18:s.origin.family.resources==='steady'?10:4;}
  }
  if(s.education==='college'&&s.last.college&&monthsBetween(s.last.college,s.date)>=24){s.education='work_path';log(s,'life','完成這一段進修。選擇下一份工作仍取決於能力、體力與自己的方向。');}
  if(s.health.temporaryUntil&&s.date>=s.health.temporaryUntil){s.health.temporaryUntil=null;log(s,'health','上次短期不適的生活調整告一段落。',['簡化生活狀態，非病程預測'],[],s.date,'positive');}
  if(a>=6&&draw(s.rng,'health.minor')<0.012&&!s.health.temporaryUntil){
    s.health.temporaryUntil=addMonths(s.date,2);s.energy=Math.max(20,s.energy-12);
    log(s,'health',s.config.healthStories?'短期不適讓你這陣子放慢步伐；可用時間減少。':'這陣子需要減少安排。',['隨機生活變化；機率為設計假設'],[],s.date,'negative');
  }
  if(s.config.healthStories&&a>=6&&!s.health.supportNeeds&&draw(s.rng,'health.longterm')<0.0007){
    s.health.supportNeeds=true;s.health.capacity=65;s.health.supportPlan=false;
    log(s,'health','你開始有持續的健康支援需要。工作與日常安排需要重新考量；未來仍有多種可能。',['虛構事件；非真實疾病風險或醫療建議'],[],s.date,'negative');
  }
  refresh(s);
  if(a>=18){
    const fraction=(Date.parse(s.date)-Date.parse(from))/(Date.parse(fullMonth)-Date.parse(from));
    const balance=Math.round((s.income-s.livingCost)*fraction);
    if(balance>=0){const paid=Math.min(s.debt,balance);s.debt-=paid;s.savings+=balance-paid;}
    else {const gap=-balance,paid=Math.min(s.savings,gap);s.savings-=paid;s.debt+=gap-paid;}
    if(s.debt>0&&(!s.last.shortfall||monthsBetween(s.last.shortfall,s.date)>=12)){
      log(s,'life','目前收入不足以支付基本生活。可以在職涯選項找工作或練習轉職，減少其他安排；現有負擔可逐步償還。',[`月入 ${s.income}／基本生活 ${s.livingCost}`],[],s.date,'negative');s.last.shortfall=s.date;
    }
  }
  const effort=s.job?JOBS[s.job].effort:0;
  const strain=s.health.supportNeeds&&!s.health.supportPlan?6:0;
  s.energy=Math.min(s.health.capacity+(s.health.supportPlan?20:0),clamp(s.energy+8-effort/5-strain-(s.health.temporaryUntil?5:0)));
  s.wellbeing=clamp(s.wellbeing+(s.debt>0?-0.4:0.1));
  for(const f of s.friends){if(draw(s.rng,`npc.${f.id}`)<0.06){f.ownCare=Math.floor(draw(s.rng,`npc.${f.id}.care`)*10);f.available=f.ownCare<6;}}
  for(const due of s.delayed.filter(d=>d.due<=s.date)) {s.skills[due.domain]+=6;log(s,'life','之前安排的實務練習累積了經驗。可以重新考慮職涯。',[`安排 ${due.id} → 半年後完成`]);}
  s.delayed=s.delayed.filter(d=>d.due>s.date);
  for(const fact of factsBetween(from,s.date)) log(s,'world',fact.text,[`公開資料日期 ${fact.available}；實際／預定事件日期 ${fact.date}`],fact.sourceIds,fact.available);
  if(s.date===CUTOFF){s.ended=true;log(s,'life','截至資料截止日的人生。這不是一生成敗的排名，也沒有預言任何真實成員的未來。');return;}
  propose(s);
}
function choose(s:State,id:string):void {
  const p=s.pending;if(!p) throw new Error('目前沒有待選擇事件');
  const c=p.choices.find(x=>x.id===id);if(!c) throw new Error('不存在的選項');
  const reason=choiceReason(s,c);if(reason)throw new Error(reason);
  s.savings-=c.cost;s.freeHours-=c.time;s.leave-=c.leave;
  const e=c.effect;
  if(e.practice){
    const support=s.origin.family.support+(s.health.supportPlan?15:0);
    const gain=Math.max(1,Math.round((1+support/40)*(s.energy/100)));
    s.skills[e.practice]=clamp(s.skills[e.practice]+gain);s.interests[e.practice]=clamp(s.interests[e.practice]+5+Math.floor(draw(s.rng,'growth.enjoyment')*6));
    s.energy=clamp(s.energy-3);
  }
  if(e.career){s.job=e.career;s.education='work_path';s.last.career=s.date;}
  if(e.study){s.job=null;s.education='college';s.last.college=s.date;}
  if(e.support){s.health.supportPlan=true;}
  if(e.training){s.delayed.push({id:`training:${s.date}`,due:addMonths(s.date,6),kind:'training',domain:'craft'});}
  if(e.careLoad)s.origin.family.careLoad=Math.max(0,s.origin.family.careLoad+e.careLoad);
  if(e.interest){s.fan.aware=true;s.fan.interest=clamp(s.fan.interest+e.interest);s.fan.encounters++;}
  if(e.joinFan){s.fan.active=true;s.fan.memories++;}
  if(e.pauseFan){s.fan.active=false;s.fan.interest=Math.max(0,s.fan.interest-3);}
  if(e.friend){
    if(!s.friends.length)s.friends.push({id:'friend-1',name:'澄（虛構）',closeness:10,available:true,ownCare:0});
    else {const f=s.friends[0];f.closeness=clamp(f.closeness+(f.available?5:1));if(!f.available)log(s,'life','澄忙著自己的生活，暫時只能簡短回覆。友情仍然保留。');}
  }
  if(e.meetup){
    const f=s.friends[0];if(f.available){log(s,'life','你完成旅程，與虛構飯友見了面。這不是 AKB48 官方活動，也沒有成員互動。');s.fan.memories++;}
    else log(s,'life','行程已花時間和旅費，但飯友臨時有自己的責任，未能如約見面。');
  }
  if(e.relocate){const choices=Array.from({length:47},(_,i)=>`JP-${String(i+1).padStart(2,'0')}`).filter(p=>p!==s.residence.prefecture);
    s.residence=generatePlace(s.rng,'conservative','JP',choices[Math.floor(draw(s.rng,'life.move')*choices.length)],{},'life.move');
    log(s,'life',`你搬到${placeName(s.residence)}。出生地仍然保留。`);}
  s.energy=Math.min(s.health.capacity+(s.health.supportPlan?20:0),clamp(s.energy+(e.energy??0)));s.wellbeing=clamp(s.wellbeing+(e.wellbeing??0));
  const improves=!!(e.practice||e.friend||e.support||e.training||(e.wellbeing??0)>0||(e.energy??0)>0||e.career);
  const tradeoff=c.cost>0||(e.careLoad??0)>0||!!e.career;
  log(s,'choice',`${p.title} → ${c.label}`,p.causes.concat([`花費 ${c.cost}；時間 ${c.time}；空檔 ${c.leave}`]),[],s.date,improves?(tradeoff?'mixed':'positive'):tradeoff?'negative':'neutral');
  s.pending=null;
  // Recompute schedule/cost after changes, but do not replenish spent time or leave in the same month.
  const spentHours=c.time,spentLeave=c.leave;refresh(s);s.freeHours=Math.max(0,s.freeHours-spentHours);s.leave=Math.max(0,s.leave-spentLeave);
}
export function command(session:Session,input:Command):Session {
  const next=structuredClone(session),s=next.state;
  if(s.ended)throw new Error('已到資料截止日，可以重播或開始另一個人生');
  if(input.type==='careerFocus'){
    if(s.pending?.rule!=='career'||(input.sector!=='any'&&!Object.hasOwn(SECTORS,input.sector)))throw new Error('工作方向只可在職涯機會中選擇');
    s.careerFocus=input.sector;s.pending.choices=careerChoices(s);
  }
  else if(input.type==='choose')choose(s,input.id);
  else {
    if(!Number.isInteger(input.months)||input.months<1||input.months>1200)throw new Error('前進月份須為 1–1200');
    if(s.pending)throw new Error('請先完成目前選擇');
    for(let i=0;i<input.months&&!s.pending&&!s.ended;i++) month(s);
  }
  next.commands.push(structuredClone(input));return next;
}
export function replay(initial:Config,commands:Command[]):Session {return commands.reduce((s,c)=>command(s,c),create(initial));}
