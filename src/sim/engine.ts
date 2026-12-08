import {regionalBirthplace} from './regional-birth';
import { experienceHome } from './experience-types';
import { experienceDecision, type ExperiencePage } from './lived-experiences';
import { recordEncounter } from './encounter-pages';
import {fictionalName, careerMarket, wageFactor} from './generation-life';
import {resumeLostShifts} from './lost-shifts';
import { JOURNAL_135_VERSION, JOURNAL_136_VERSION, JOURNAL_137_VERSION, JOURNAL_138_VERSION, JOURNAL_139_VERSION, JOURNAL_140_VERSION, JOURNAL_141_VERSION, JOURNAL_142_VERSION, JOURNAL_143_VERSION, JOURNAL_144_VERSION, JOURNAL_145_VERSION, JOURNAL_146_VERSION, JOURNAL_147_VERSION, JOURNAL_148_VERSION, hasLightYears, hasPairedYears, hasAppointmentPages, hasResponsePages, hasChoicePages, hasErrandPages, hasLaterPages, hasPersonalScenes, hasLostShifts, hasOldFriends, hasAttachments, hasRegions, hasGeneration, hasSupper, JOURNAL_134_VERSION, hasCrossings, JOURNAL_133_VERSION, hasExperiences, heavyStoriesAllowed, hasEveryday, JOURNAL_132_VERSION, JOURNAL_131_VERSION, hasFanPaths, JOURNAL_130_VERSION, hasOrigins, JOURNAL_129_VERSION, JOURNAL_128_VERSION, hasMidlifeJournal, JOURNAL_127_VERSION, hasStoryJournal } from './journal-editions';
import { giftDecision, giftReason, type GiftOffer } from './everyday-gifts';
import { householdBlock } from './fan-relationships';
import { fanPathDecision, fanPathBlock } from './fan-paths';
import { observeSharedFan } from './shared-fan-events';
import { resumeAnnualThreads } from './annual-personal';
import { reflectContextualChoice } from './personal-reactions';
import { draw, RNG_VERSION, weighted, type RandomState } from './random';
import { observeEveryday, annualDecision, annualIncomeOffset, annualMilestone, beginAnnualLife, captureAnnualHistory, enablePersonalHistory, reflectLifeChoice, resolveAnnualDecision, type AnnualLife } from './annual-life';
import { discBudgetBlock, advanceFanLife, applyFanAction, fanCheckpoint, fanInvitationDue, observeFanChoice, settleFanReservation, type FanLife } from './fan-life';
import { GEO_CONFIG, areaOptions, cityOptions, generatePlace, placeName, travelTier, type Place, type Preset } from './regional-geography';
import { SIMULATION_END } from '../world/akb-moments-v108';
import * as v124 from './engine-h960-v124';
import { AKB_START, factsBetween, WORLD_VERSION } from '../world/history';
import { JOBS, SECTORS, type Career, type Sector } from './jobs';
import * as v03 from './engine-v03';
import * as v04 from './engine-v04';
import * as v05 from './engine-v05';
import * as v06 from './engine-v06';
import * as v07 from './engine-v07';
import * as v08 from './engine-v08';
import * as v09 from './engine-v09';
import * as v10 from './engine-v10';
import * as v11 from './engine-v11';
import * as v12 from './engine-v12';
import * as v13 from './engine-v13';
import * as v14 from './engine-v14';
import * as v15 from './engine-v15';
import * as v16 from './engine-v16';
import * as v17 from './engine-v17';
import * as v18 from './engine-v18';
import * as v19 from './engine-v19';
import * as v20 from './engine-v20';
import * as v21 from './engine-v21';
import * as v22 from './engine-v22';
import * as v23 from './engine-v23';
import * as v24 from './engine-v24';
import * as v25 from './engine-v25';
import * as v26 from './engine-v26';
import * as v27 from './engine-v27';
import * as v28 from './engine-v28';
import * as v29 from './engine-v29';
import * as v30 from './engine-v30';
import * as v31 from './engine-v31';
import * as v32 from './engine-v32';
import * as v33 from './engine-v33';
import * as v34 from './engine-v34';
import * as v35 from './engine-v35';
import * as v36 from './engine-v36';
import * as v37 from './engine-v37';
import * as v38 from './engine-v38';
import * as v39 from './engine-v39';
import * as v40 from './engine-v40';
import * as v41 from './engine-v41';
import * as v42 from './engine-v42';
import * as v43 from './engine-v43';
import * as v44 from './engine-v44';
import * as v45 from './engine-v45';
import * as v46 from './engine-v46';
import * as v47 from './engine-v47';
import * as v53 from './engine-v53';
import * as v54 from './engine-v54';
import * as v58 from './engine-v58';
import * as v59 from './engine-v59';
import * as v62 from './engine-v62';
import * as v63 from './engine-v63';
import * as v67 from './engine-v67';
import * as v68 from './engine-v68';
import * as v69 from './engine-v69';
import * as v70 from './engine-v70';
import * as v71 from './engine-v71';
import * as v72 from './engine-v72';
import * as v73 from './engine-v73';
import * as v74 from './engine-v74';
import * as v75 from './engine-v75';
import * as v76 from './engine-v76';
import * as v77 from './engine-v77';
import * as v78 from './engine-v78';
import * as v79 from './engine-v79';
import * as v80 from './engine-v80';
import * as v81 from './engine-v81';
import * as v82 from './engine-v82';
import * as v83 from './engine-v83';
import * as v84 from './engine-v84';
import * as v85 from './engine-v85';
import * as v86 from './engine-v86';
import * as v87 from './engine-v87';
import * as v92 from './engine-v92';
import * as v93 from './engine-v93';
import * as v94 from './engine-v94';
import * as v95 from './engine-v95';
import * as v96 from './engine-v96';
import * as v100 from './engine-v100';
import * as v103 from './engine-v103';
import * as v104 from './engine-v104';
import * as v109 from './engine-v109';
import * as v110 from './engine-v110';
import * as v111 from './engine-v111';
import * as v112 from './engine-v112';
import * as v113 from './engine-v113';
import * as v115 from './engine-v115';
import * as v116 from './engine-v116';
import * as v119 from './engine-v119';
import * as v121 from './engine-v121';
import * as v122 from './engine-v122';
import * as v123 from './engine-v123';
import * as v120 from './engine-v120';
import * as v118 from './engine-v118';
import * as v117 from './engine-v117';
import * as v114 from './engine-v114';
import * as v108 from './engine-v108';
import * as v107 from './engine-v107';
import * as v106 from './engine-v106';
import * as v105 from './engine-v105';
import * as v102 from './engine-v102';
import * as v101 from './engine-v101';
import * as v99 from './engine-v99';
import * as v98 from './engine-v98';
import * as v97 from './engine-v97';
import * as v91 from './engine-v91';
import * as v90 from './engine-v90';
import * as v89 from './engine-v89';
import * as v88 from './engine-v88';
import * as v66 from './engine-v66';
import * as v65 from './engine-v65';
import * as v64 from './engine-v64';
import * as v61 from './engine-v61';
import * as v60 from './engine-v60';
import * as v57 from './engine-v57';
import * as v56 from './engine-v56';
import * as v55 from './engine-v55';
import * as v52 from './engine-v52';
import * as v51 from './engine-v51';
import * as v50 from './engine-v50';
import * as v49 from './engine-v49';
import * as v48 from './engine-v48';
import {personalBookingDay,newAkbLife,nextAkbPending,recordAkbWorld,applyAkbAction,akbChoiceReason,recordDecemberReflection,type AkbLife,type AkbAction,type Pool} from './akb-life';
import {startWorkPeak,workloadHours,workloadEnergy,workloadLabel,WORKLOAD_RULES,type Workload} from './workload';
import {workplaceOffer,workplaceLabel,reviewWorkplace,WORKPLACE_RULES,type Workplace} from './workplace';
import {SCHOOL_EXPOSURE,schoolTopics,schoolTopic} from '../world/school-exposure-v09';
export { JOBS, SECTORS };
export type { Career, Sector };

export const AKB_LIFE_VERSION = 'growth-0.12.0';
export const ENGINE_VERSION = JOURNAL_148_VERSION;
export { JOURNAL_127_VERSION, JOURNAL_128_VERSION, JOURNAL_129_VERSION, JOURNAL_130_VERSION, JOURNAL_131_VERSION, JOURNAL_132_VERSION, JOURNAL_133_VERSION, JOURNAL_134_VERSION, JOURNAL_135_VERSION, JOURNAL_136_VERSION, JOURNAL_137_VERSION, JOURNAL_138_VERSION, JOURNAL_139_VERSION, JOURNAL_140_VERSION, JOURNAL_141_VERSION, JOURNAL_142_VERSION, JOURNAL_143_VERSION, JOURNAL_144_VERSION, JOURNAL_145_VERSION, JOURNAL_146_VERSION, JOURNAL_147_VERSION };
export const JOURNAL_126_VERSION = 'growth-0.126.0';
export const PREVIOUS_GROWTH_125_ENGINE_VERSION = 'growth-0.125.0';
export const PREVIOUS_GROWTH_124_ENGINE_VERSION = 'growth-0.124.0';
export const PREVIOUS_GROWTH_123_ENGINE_VERSION = 'growth-0.123.0';
export const PREVIOUS_GROWTH_122_ENGINE_VERSION = 'growth-0.122.0';
export const PREVIOUS_GROWTH_121_ENGINE_VERSION = 'growth-0.121.0';
export const PREVIOUS_GROWTH_120_ENGINE_VERSION = 'growth-0.120.0';
export const PREVIOUS_GROWTH_119_ENGINE_VERSION = 'growth-0.119.0';
export const PREVIOUS_GROWTH_118_ENGINE_VERSION = 'growth-0.118.0';
export const PREVIOUS_GROWTH_117_ENGINE_VERSION = 'growth-0.117.0';
export const PREVIOUS_GROWTH_116_ENGINE_VERSION = 'growth-0.116.0';
export const PREVIOUS_GROWTH_115_ENGINE_VERSION = 'growth-0.115.0';
export const PREVIOUS_GROWTH_114_ENGINE_VERSION = 'growth-0.114.0';
export const PREVIOUS_GROWTH_113_ENGINE_VERSION = 'growth-0.113.0';
export const PREVIOUS_GROWTH_112_ENGINE_VERSION = 'growth-0.112.0';
export const PREVIOUS_GROWTH_111_ENGINE_VERSION = 'growth-0.111.0';
export const PREVIOUS_GROWTH_110_ENGINE_VERSION = 'growth-0.110.0';
export const PREVIOUS_GROWTH_109_ENGINE_VERSION = 'growth-0.109.0';
export const PREVIOUS_GROWTH_108_ENGINE_VERSION = 'growth-0.108.0';
export const PREVIOUS_GROWTH_107_ENGINE_VERSION = 'growth-0.107.0';
export const PREVIOUS_GROWTH_106_ENGINE_VERSION = 'growth-0.106.0';
export const PREVIOUS_GROWTH_105_ENGINE_VERSION = 'growth-0.105.0';
export const PREVIOUS_GROWTH_104_ENGINE_VERSION = 'growth-0.104.0';
export const PREVIOUS_GROWTH_103_ENGINE_VERSION = 'growth-0.103.0';
export const PREVIOUS_GROWTH_102_ENGINE_VERSION = 'growth-0.102.0';
export const PREVIOUS_GROWTH_101_ENGINE_VERSION = 'growth-0.101.0';
export const PREVIOUS_GROWTH_100_ENGINE_VERSION = 'growth-0.100.0';
export const PREVIOUS_GROWTH_099_ENGINE_VERSION = 'growth-0.99.0';
export const PREVIOUS_GROWTH_098_ENGINE_VERSION = 'growth-0.98.0';
export const PREVIOUS_GROWTH_097_ENGINE_VERSION = 'growth-0.97.0';
export const PREVIOUS_GROWTH_096_ENGINE_VERSION = 'growth-0.96.0';
export const PREVIOUS_GROWTH_095_ENGINE_VERSION = 'growth-0.95.0';
export const PREVIOUS_GROWTH_094_ENGINE_VERSION = 'growth-0.94.0';
export const PREVIOUS_GROWTH_093_ENGINE_VERSION = 'growth-0.93.0';
export const PREVIOUS_GROWTH_092_ENGINE_VERSION = 'growth-0.92.0';
export const PREVIOUS_GROWTH_091_ENGINE_VERSION = 'growth-0.91.0';
export const PREVIOUS_GROWTH_090_ENGINE_VERSION = 'growth-0.90.0';
export const PREVIOUS_GROWTH_089_ENGINE_VERSION = 'growth-0.89.0';
export const PREVIOUS_ENGINE_VERSION = 'growth-0.88.0';
export const PREVIOUS_PREVIOUS_ENGINE_VERSION = 'growth-0.87.0';
export const PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION = 'growth-0.86.0';
export const PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION = 'growth-0.85.0';
export const PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION = 'growth-0.84.0';
export const PREVIOUS_THIRD_ENGINE_VERSION = PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION;
export const PREVIOUS_FOURTH_ENGINE_VERSION = PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION;
export const PREVIOUS_FIFTH_ENGINE_VERSION = PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION;
export const PREVIOUS_SIXTH_ENGINE_VERSION = 'growth-0.83.0';
export const PREVIOUS_SEVENTH_ENGINE_VERSION = 'growth-0.82.0';
export const PREVIOUS_EIGHTH_ENGINE_VERSION = 'growth-0.81.0';
export const PREVIOUS_NINTH_ENGINE_VERSION = 'growth-0.80.0';
export const PREVIOUS_TENTH_ENGINE_VERSION = 'growth-0.79.0';
export const PREVIOUS_ELEVENTH_ENGINE_VERSION = 'growth-0.78.0';
export const PREVIOUS_TWELFTH_ENGINE_VERSION = 'growth-0.77.0';
export const PREVIOUS_THIRTEENTH_ENGINE_VERSION = 'growth-0.76.0';
export const PREVIOUS_FOURTEENTH_ENGINE_VERSION = 'growth-0.75.0';
export const PREVIOUS_FIFTEENTH_ENGINE_VERSION = 'growth-0.74.0';
export const PREVIOUS_SIXTEENTH_ENGINE_VERSION = 'growth-0.73.0';
export const PREVIOUS_SEVENTEENTH_ENGINE_VERSION = 'growth-0.72.0';
export const PREVIOUS_EIGHTEENTH_ENGINE_VERSION = 'growth-0.71.0';
export const PREVIOUS_NINETEENTH_ENGINE_VERSION = 'growth-0.70.0';
export const PREVIOUS_TWENTIETH_ENGINE_VERSION = 'growth-0.69.0';
export const PREVIOUS_TWENTY_FIRST_ENGINE_VERSION = 'growth-0.68.0';
export const PREVIOUS_TWENTY_SECOND_ENGINE_VERSION = 'growth-0.67.0';
export const PREVIOUS_TWENTY_THIRD_ENGINE_VERSION = 'growth-0.66.0';
export const PREVIOUS_TWENTY_FOURTH_ENGINE_VERSION = 'growth-0.65.0';
export const PREVIOUS_TWENTY_FIFTH_ENGINE_VERSION = 'growth-0.64.0';
export const PREVIOUS_TWENTY_SIXTH_ENGINE_VERSION = 'growth-0.63.0';
export const PREVIOUS_TWENTY_SEVENTH_ENGINE_VERSION = 'growth-0.62.0';
export const PREVIOUS_TWENTY_EIGHTH_ENGINE_VERSION = 'growth-0.61.0';
export const PREVIOUS_TWENTY_NINTH_ENGINE_VERSION = 'growth-0.60.0';
export const PREVIOUS_THIRTIETH_ENGINE_VERSION = 'growth-0.59.0';
export const PREVIOUS_THIRTY_FIRST_ENGINE_VERSION = 'growth-0.58.0';
export const PREVIOUS_THIRTY_SECOND_ENGINE_VERSION = 'growth-0.57.0';
export const PREVIOUS_THIRTY_THIRD_ENGINE_VERSION = 'growth-0.56.0';
export const PREVIOUS_THIRTY_FOURTH_ENGINE_VERSION = 'growth-0.55.0';
export const PREVIOUS_THIRTY_FIFTH_ENGINE_VERSION = 'growth-0.54.0';
export const PREVIOUS_THIRTY_SIXTH_ENGINE_VERSION = 'growth-0.53.0';
export const PREVIOUS_THIRTY_SEVENTH_ENGINE_VERSION = 'growth-0.52.0';
export const PREVIOUS_THIRTY_EIGHTH_ENGINE_VERSION = 'growth-0.51.0';
export const PREVIOUS_THIRTY_NINTH_ENGINE_VERSION = 'growth-0.50.0';
export const PREVIOUS_FORTIETH_ENGINE_VERSION = 'growth-0.49.0';
export const PREVIOUS_FORTY_FIRST_ENGINE_VERSION = 'growth-0.48.0';
export const PREVIOUS_FORTY_SECOND_ENGINE_VERSION = 'growth-0.47.0';
export const PREVIOUS_FORTY_THIRD_ENGINE_VERSION = 'growth-0.46.0';
export const PREVIOUS_FORTY_FOURTH_ENGINE_VERSION = 'growth-0.45.0';
export const PREVIOUS_FORTY_FIFTH_ENGINE_VERSION = 'growth-0.44.0';
export const PREVIOUS_FORTY_SIXTH_ENGINE_VERSION = 'growth-0.43.0';
export const PREVIOUS_FORTY_SEVENTH_ENGINE_VERSION = 'growth-0.42.0';
export const PREVIOUS_FORTY_EIGHTH_ENGINE_VERSION = 'growth-0.41.0';
export const PREVIOUS_FORTY_NINTH_ENGINE_VERSION = 'growth-0.40.0';
export const PREVIOUS_FIFTIETH_ENGINE_VERSION = 'growth-0.39.0';
export const PREVIOUS_FIFTY_FIRST_ENGINE_VERSION = 'growth-0.38.0';
export const PREVIOUS_FIFTY_SECOND_ENGINE_VERSION = 'growth-0.37.0';
export const PREVIOUS_FIFTY_THIRD_ENGINE_VERSION = 'growth-0.36.0';
export const PREVIOUS_FIFTY_FOURTH_ENGINE_VERSION = 'growth-0.35.0';
export const PREVIOUS_FIFTY_FIFTH_ENGINE_VERSION = 'growth-0.34.0';
export const PREVIOUS_FIFTY_SIXTH_ENGINE_VERSION = 'growth-0.33.0';
export const PREVIOUS_FIFTY_SEVENTH_ENGINE_VERSION = 'growth-0.32.0';
export const PREVIOUS_FIFTY_EIGHTH_ENGINE_VERSION = 'growth-0.31.0';
export const PREVIOUS_FIFTY_NINTH_ENGINE_VERSION = 'growth-0.30.0';
export const PREVIOUS_SIXTIETH_ENGINE_VERSION = 'growth-0.29.0';
export const PREVIOUS_SIXTY_FIRST_ENGINE_VERSION = 'growth-0.28.0';
export const PREVIOUS_SIXTY_SECOND_ENGINE_VERSION = 'growth-0.27.0';
export const PREVIOUS_SIXTY_THIRD_ENGINE_VERSION = 'growth-0.26.0';
export const PREVIOUS_SIXTY_FOURTH_ENGINE_VERSION = 'growth-0.25.0';
export const PREVIOUS_SIXTY_FIFTH_ENGINE_VERSION = 'growth-0.24.0';
export const PREVIOUS_SIXTY_SIXTH_ENGINE_VERSION = 'growth-0.23.0';
export const PREVIOUS_SIXTY_SEVENTH_ENGINE_VERSION = 'growth-0.22.0';
export const PREVIOUS_SIXTY_EIGHTH_ENGINE_VERSION = 'growth-0.21.0';
export const PREVIOUS_SIXTY_NINTH_ENGINE_VERSION = 'growth-0.20.0';
export const PREVIOUS_SEVENTIETH_ENGINE_VERSION = 'growth-0.19.0';
export const PREVIOUS_SEVENTY_FIRST_ENGINE_VERSION = 'growth-0.18.0';
export const PREVIOUS_SEVENTY_SECOND_ENGINE_VERSION = 'growth-0.17.0';
export const PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION = 'growth-0.16.0';
export const PREVIOUS_SEVENTY_FOURTH_ENGINE_VERSION = 'growth-0.15.0';
export const PREVIOUS_SEVENTY_FIFTH_ENGINE_VERSION = 'growth-0.14.0';
export const PREVIOUS_SEVENTY_SIXTH_ENGINE_VERSION = 'growth-0.13.0';
export const AKB_ROSTER_VERSION = 'growth-0.11.0';
export const AKB_CALENDAR_VERSION = 'growth-0.10.0';
export const WORKLOAD_VERSION = 'growth-0.9.0';
export const WORKPLACE_VERSION = 'growth-0.8.0';
export const STUDENT_VERSION = 'growth-0.7.0';
export const FAMILY_CHANGE_VERSION = 'growth-0.6.0';
export const PREVIOUS_VERSION = 'growth-0.5.0';
export const CONTEXT_VERSION = 'growth-0.4.0';
export const LEGACY_VERSION = 'growth-0.3.0';
// Fictional design parameters, not household-fandom prevalence or historical media coverage.
export const FAMILY_CULTURE_RULES={atBirthChance:0.25,laterMonthlyChance:0.002,minimumChoiceAge:6,cooldownMonths:24,pauseMonthlyChance:0.003,returnMonthlyChance:0.002,minimumPhaseMonths:12,overseasReferenceStart:'2010-01-01'} as const;
// Abstract student-work arrangement; not real wages, admission or employment rights.
export const STUDENT_WORK_RULES={income:24,hours:24,energy:10,minEnergy:25,reviewMonths:3} as const;
export const DOMAINS = {music:'音樂', language:'語言', digital:'電腦與解難', craft:'手作與實務', care:'照顧與協作', movement:'運動與戶外'} as const;
export type Domain = keyof typeof DOMAINS;
const domainKeys = Object.keys(DOMAINS) as Domain[];
export type Config = {seed:string; birthYear:number; preset:Preset; country?:string; prefecture?:string; admin1?:string; locality?:string; healthStories:boolean; mode:'FAN_LIFE'};
type Stats = Record<Domain,number>;
type Family = {resources:'limited'|'steady'|'comfortable'; structure:'shared'|'single_guardian'|'extended'; support:number; careLoad:number; mediaAccess:boolean};
type Delta = {wellbeing?:number; energy?:number; savings?:number; interest?:number; careLoad?:number};
type Effect = Delta & {akb?:AkbAction;peak?:'request'|'keep';roster?:'request'|'original';schoolTopic?:string;studentWork?:boolean;practice?:Domain; career?:Career; study?:boolean; pauseFan?:boolean; joinFan?:boolean; friend?:boolean; meetup?:boolean; relocate?:boolean;destination?:Place; support?:boolean; training?:boolean; cancelLearning?:boolean; contribution?:number; arrangement?:'standard'|'reduced'|'leave'; familyExposure?:'share'|'other'|'decline'};
export type Choice = {id:string; label:string; description:string; cost:number; time:number; leave:number; requiresSkill?:[Domain,number]; minEnergy?:number; effect:Effect};
export type Pending = {id:string; rule:string; title:string; text:string; origin:'composite_fiction'; choices:Choice[]; causes:string[];lived?:ExperiencePage;gift?:GiftOffer;akb?:{moment?:string;pool?:Pool;echo?:string}};
export type LogEntry = {id:string; date:string; kind:'life'|'choice'|'world'|'health'; valence:'positive'|'negative'|'mixed'|'neutral'; text:string; causes:string[]; sourceIds:string[]};
type Friend = {id:string; name:string; closeness:number; available:boolean; ownCare:number; home?:string};
type Delayed = {id:string; due:string; kind:'training'; domain:Domain};
export type State = {
  annual?: AnnualLife;
  rosterBudgetUntil?: string;
  fanLife?: FanLife;
  version:string; worldVersion:string; geoVersion:string; rngVersion:string; config:Config; rng:RandomState;
  date:string; origin:{birthDate:string; birthplace:Place; family:Family; childhoodSupport:number}; residence:Place;
  interests:Stats; skills:Stats; education:'childhood'|'school'|'secondary'|'college'|'work_path';
  job:Career|null; careerFocus:Sector|'any'; savings:number; debt:number; income:number; livingCost:number; freeHours:number; leave:number;
  energy:number; wellbeing:number; health:{capacity:number; supportNeeds:boolean; temporaryUntil:string|null; supportPlan:boolean};
  fan:{aware:boolean; interest:number; active:boolean; encounters:number; memories:number};
  akb?:AkbLife;
  friends:Friend[]; last:Record<string,string>; delayed:Delayed[]; pending:Pending|null; log:LogEntry[]; ended:boolean;
  // Absent only in frozen v0.3 saves; birth records are immutable in v0.4.
  household?:{resources:Family['resources']; support:number; careLoad:number; contribution:number; change:null|{previous:Family['resources']; until:string}};
  employment?:{arrangement:'standard'|'reduced'|'leave'; until:string|null};
  learningFocus?:Domain;
  learning?:{domain:Domain; completed:number; status:'active'|'money'|'time'|'energy'}|null;
  learningHours?:number;
  workplace?:Workplace|null;
  workload?:Workload;
  schoolCircle?:{revision:string;seenTopics:string[];encounters:number};
  studentWork?:{planned:boolean;lastReview:'none'|'worked'|'time'|'energy';hoursUsed:number;incomeEarned:number;monthsWorked:number;totalEarned:number};
  familyCulture?:{akbInterest:boolean;presentAtBirth:boolean;knownSince:string|null;sharedMoments:number;childhoodImpressions:number;lastResponse:'share'|'other'|'decline'|null;lastChanged?:string|null;pauses?:number;returns?:number};
};
export type Command = {type:'advance'; months:number}|{type:'choose'; id:string}|{type:'careerFocus'; sector:Sector|'any'}|{type:'learningFocus'; domain:Domain}|{type:'beginJournal'}|{type:'continueStory'}|{type:'continueYears'}|{type:'continueOrigins'}|{type:'continueFanPaths'}|{type:'continueEveryday'}|{type:'continueExperiences'}|{type:'continueSupper'}|{type:'continueGeneration'}|{type:'continueRememberedYears'}|{type:'continueLightYears'}|{type:'continuePairedYears'}|{type:'continueAppointmentPages'}|{type:'continueResponsePages'}|{type:'continueChoicePages'}|{type:'continueErrandPages'}|{type:'continueLaterPages'}|{type:'continuePersonalScenes'}|{type:'continueLostShifts'}|{type:'continueOldFriends'}|{type:'continueAttachments'}|{type:'continueRegions'}|{type:'continueCrossings'}|{type:'visitExperience';id:string}|{type:'allowHeavyHealth'}|{type:'visitGift';person:string}|{type:'visitFanPath';id:string}|{type:'fanAction';id:string};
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
export function create(config:Config,version=ENGINE_VERSION):Session {
  if(version===PREVIOUS_GROWTH_124_ENGINE_VERSION)return v124.create(config);
  if(version===PREVIOUS_GROWTH_123_ENGINE_VERSION)return v123.create(config);
  if(version===PREVIOUS_GROWTH_122_ENGINE_VERSION)return v122.create(config);
  if(version===PREVIOUS_GROWTH_121_ENGINE_VERSION)return v121.create(config);
  if(version===PREVIOUS_GROWTH_120_ENGINE_VERSION)return v120.create(config);
  if(version===PREVIOUS_GROWTH_119_ENGINE_VERSION)return v119.create(config);
  if(version===PREVIOUS_GROWTH_118_ENGINE_VERSION)return v118.create(config);
  if(version===PREVIOUS_GROWTH_117_ENGINE_VERSION)return v117.create(config);
  if(version===PREVIOUS_GROWTH_116_ENGINE_VERSION)return v116.create(config);
  if(version===PREVIOUS_GROWTH_115_ENGINE_VERSION)return v115.create(config);
  if(version===PREVIOUS_GROWTH_114_ENGINE_VERSION)return v114.create(config);
  if(version===PREVIOUS_GROWTH_113_ENGINE_VERSION)return v113.create(config);
  if(version===PREVIOUS_GROWTH_112_ENGINE_VERSION)return v112.create(config);
  if(version===PREVIOUS_GROWTH_111_ENGINE_VERSION)return v111.create(config);
  if(version===PREVIOUS_GROWTH_110_ENGINE_VERSION)return v110.create(config);
  if(version===PREVIOUS_GROWTH_109_ENGINE_VERSION)return v109.create(config);
  if(version===PREVIOUS_GROWTH_108_ENGINE_VERSION)return v108.create(config);
  if(version===PREVIOUS_GROWTH_107_ENGINE_VERSION)return v107.create(config);
  if(version===PREVIOUS_GROWTH_106_ENGINE_VERSION)return v106.create(config);
  if(version===PREVIOUS_GROWTH_105_ENGINE_VERSION)return v105.create(config);
  if(version===PREVIOUS_GROWTH_104_ENGINE_VERSION)return v104.create(config);
  if(version===PREVIOUS_GROWTH_103_ENGINE_VERSION)return v103.create(config);
  if(version===PREVIOUS_GROWTH_102_ENGINE_VERSION)return v102.create(config);
  if(version===PREVIOUS_GROWTH_101_ENGINE_VERSION)return v101.create(config);
  if(version===PREVIOUS_GROWTH_100_ENGINE_VERSION)return v100.create(config);
  if(version===PREVIOUS_GROWTH_099_ENGINE_VERSION)return v99.create(config);
  if(version===PREVIOUS_GROWTH_098_ENGINE_VERSION)return v98.create(config);
  if(version===PREVIOUS_GROWTH_097_ENGINE_VERSION)return v97.create(config);
  if(version===PREVIOUS_GROWTH_096_ENGINE_VERSION)return v96.create(config);
  if(version===PREVIOUS_GROWTH_095_ENGINE_VERSION)return v95.create(config);
  if(version===PREVIOUS_GROWTH_094_ENGINE_VERSION)return v94.create(config);
  if(version===PREVIOUS_GROWTH_093_ENGINE_VERSION)return v93.create(config);
  if(version===PREVIOUS_GROWTH_092_ENGINE_VERSION)return v92.create(config);
  if(version===PREVIOUS_GROWTH_091_ENGINE_VERSION)return v91.create(config);
  if(version===PREVIOUS_GROWTH_090_ENGINE_VERSION)return v90.create(config);
  if(version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.create(config);
  if(version===PREVIOUS_ENGINE_VERSION)return v88.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.create(config);if(version===PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v86.create(config);if(version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.create(config);if(version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.create(config);if(version===PREVIOUS_SIXTH_ENGINE_VERSION)return v83.create(config);if(version===PREVIOUS_SEVENTH_ENGINE_VERSION)return v82.create(config);if(version===PREVIOUS_EIGHTH_ENGINE_VERSION)return v81.create(config);if(version===PREVIOUS_NINTH_ENGINE_VERSION)return v80.create(config);if(version===PREVIOUS_TENTH_ENGINE_VERSION)return v79.create(config);
  if(version===PREVIOUS_ELEVENTH_ENGINE_VERSION)return v78.create(config);if(version===PREVIOUS_TWELFTH_ENGINE_VERSION)return v77.create(config);if(version===PREVIOUS_THIRTEENTH_ENGINE_VERSION)return v76.create(config);if(version===PREVIOUS_FOURTEENTH_ENGINE_VERSION)return v75.create(config);if(version===PREVIOUS_FIFTEENTH_ENGINE_VERSION)return v74.create(config);if(version===PREVIOUS_SIXTEENTH_ENGINE_VERSION)return v73.create(config);if(version===PREVIOUS_SEVENTEENTH_ENGINE_VERSION)return v72.create(config);if(version===PREVIOUS_EIGHTEENTH_ENGINE_VERSION)return v71.create(config);if(version===PREVIOUS_NINETEENTH_ENGINE_VERSION)return v70.create(config);if(version===PREVIOUS_TWENTIETH_ENGINE_VERSION)return v69.create(config);if(version===PREVIOUS_TWENTY_FIRST_ENGINE_VERSION)return v68.create(config);if(version===PREVIOUS_TWENTY_SECOND_ENGINE_VERSION)return v67.create(config);
  if(version===PREVIOUS_TWENTY_THIRD_ENGINE_VERSION)return v66.create(config);
  if(version===PREVIOUS_TWENTY_FOURTH_ENGINE_VERSION)return v65.create(config);
  if(version===PREVIOUS_TWENTY_FIFTH_ENGINE_VERSION)return v64.create(config);
  if(version===PREVIOUS_TWENTY_SIXTH_ENGINE_VERSION)return v63.create(config);
  if(version===PREVIOUS_TWENTY_SEVENTH_ENGINE_VERSION)return v62.create(config);
  if(version===PREVIOUS_TWENTY_EIGHTH_ENGINE_VERSION)return v61.create(config);
  if(version===PREVIOUS_TWENTY_NINTH_ENGINE_VERSION)return v60.create(config);
  if(version===PREVIOUS_THIRTIETH_ENGINE_VERSION)return v59.create(config);
  if(version===PREVIOUS_THIRTY_FIRST_ENGINE_VERSION)return v58.create(config);if(version===PREVIOUS_THIRTY_SECOND_ENGINE_VERSION)return v57.create(config);if(version===PREVIOUS_THIRTY_THIRD_ENGINE_VERSION)return v56.create(config);
  if(version===PREVIOUS_THIRTY_FOURTH_ENGINE_VERSION)return v55.create(config);
  if(version===PREVIOUS_THIRTY_FIFTH_ENGINE_VERSION)return v54.create(config);
  if(version===PREVIOUS_THIRTY_SIXTH_ENGINE_VERSION)return v53.create(config);
  if(version===PREVIOUS_THIRTY_SEVENTH_ENGINE_VERSION)return v52.create(config);
  if(version===PREVIOUS_THIRTY_EIGHTH_ENGINE_VERSION)return v51.create(config);
  if(version===PREVIOUS_THIRTY_NINTH_ENGINE_VERSION)return v50.create(config);
  if(version===PREVIOUS_FORTIETH_ENGINE_VERSION)return v49.create(config);
  if(version===PREVIOUS_FORTY_FIRST_ENGINE_VERSION)return v48.create(config);
  if(version===PREVIOUS_FORTY_SECOND_ENGINE_VERSION)return v47.create(config);
  if(version===PREVIOUS_FORTY_THIRD_ENGINE_VERSION)return v46.create(config);
  if(version===PREVIOUS_FORTY_FOURTH_ENGINE_VERSION)return v45.create(config);
  if(version===PREVIOUS_FORTY_FIFTH_ENGINE_VERSION)return v44.create(config);
  if(version===PREVIOUS_FORTY_SIXTH_ENGINE_VERSION)return v43.create(config);
  if(version===PREVIOUS_FORTY_SEVENTH_ENGINE_VERSION)return v42.create(config);
  if(version===PREVIOUS_FORTY_EIGHTH_ENGINE_VERSION)return v41.create(config);
  if(version===PREVIOUS_FORTY_NINTH_ENGINE_VERSION)return v40.create(config);
  if(version===PREVIOUS_FIFTIETH_ENGINE_VERSION)return v39.create(config);
  if(version===PREVIOUS_FIFTY_FIRST_ENGINE_VERSION)return v38.create(config);
  if(version===PREVIOUS_FIFTY_SECOND_ENGINE_VERSION)return v37.create(config);
  if(version===PREVIOUS_FIFTY_THIRD_ENGINE_VERSION)return v36.create(config);
  if(version===PREVIOUS_FIFTY_FOURTH_ENGINE_VERSION)return v35.create(config);
  if(version===PREVIOUS_FIFTY_FIFTH_ENGINE_VERSION)return v34.create(config);
  if(version===PREVIOUS_FIFTY_SIXTH_ENGINE_VERSION)return v33.create(config);
  if(version===PREVIOUS_FIFTY_SEVENTH_ENGINE_VERSION)return v32.create(config);
  if(version===PREVIOUS_FIFTY_EIGHTH_ENGINE_VERSION)return v31.create(config);
  if(version===PREVIOUS_FIFTY_NINTH_ENGINE_VERSION)return v30.create(config);
  if(version===PREVIOUS_SIXTIETH_ENGINE_VERSION)return v29.create(config);
  if(version===PREVIOUS_SIXTY_FIRST_ENGINE_VERSION)return v28.create(config);
  if(version===PREVIOUS_SIXTY_SECOND_ENGINE_VERSION)return v27.create(config);
  if(version===PREVIOUS_SIXTY_THIRD_ENGINE_VERSION)return v26.create(config);
  if(version===PREVIOUS_SIXTY_FOURTH_ENGINE_VERSION)return v25.create(config);
  if(version===PREVIOUS_SIXTY_FIFTH_ENGINE_VERSION)return v24.create(config);
  if(version===PREVIOUS_SIXTY_SIXTH_ENGINE_VERSION)return v23.create(config);
  if(version===PREVIOUS_SIXTY_SEVENTH_ENGINE_VERSION)return v22.create(config);
  if(version===PREVIOUS_SIXTY_EIGHTH_ENGINE_VERSION)return v21.create(config);
  if(version===PREVIOUS_SIXTY_NINTH_ENGINE_VERSION)return v20.create(config);
  if(version===PREVIOUS_SEVENTIETH_ENGINE_VERSION)return v19.create(config);
  if(version===PREVIOUS_SEVENTY_FIRST_ENGINE_VERSION)return v18.create(config);
  if(version===PREVIOUS_SEVENTY_SECOND_ENGINE_VERSION)return v17.create(config);
  if(version===PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION)return v16.create(config);
  if(version===PREVIOUS_SEVENTY_FOURTH_ENGINE_VERSION)return v15.create(config);
  if(version===PREVIOUS_SEVENTY_FIFTH_ENGINE_VERSION)return v14.create(config);if(version===PREVIOUS_SEVENTY_SIXTH_ENGINE_VERSION)return v13.create(config);
  if(version===AKB_LIFE_VERSION)return v12.create(config);
  if(version===AKB_ROSTER_VERSION)return v11.create(config);
  if(version===AKB_CALENDAR_VERSION)return v10.create(config);
  if(version===WORKLOAD_VERSION)return v09.create(config);
  if(version===WORKPLACE_VERSION)return v08.create(config);
  if(version===STUDENT_VERSION)return v07.create(config);
  if(version===FAMILY_CHANGE_VERSION)return v06.create(config);
  if(version===LEGACY_VERSION)return v03.create(config);
  if(version===PREVIOUS_VERSION)return v05.create(config);
  if(version===CONTEXT_VERSION)return v04.create(config);
  if(!hasStoryJournal(version) && version!==JOURNAL_126_VERSION && version!==PREVIOUS_GROWTH_125_ENGINE_VERSION)throw new Error('未知引擎版本');
  if (config.mode!=='FAN_LIFE') throw new Error('WORLD_PERSON 尚缺官方人口資料，不能沿用粉絲權重');
  if (!Number.isInteger(config.birthYear)||config.birthYear<1960||config.birthYear>2012) throw new Error('本原型出生年份範圍為 1960–2012');
  if (!config.seed.trim()||config.seed.length>100) throw new Error('種子須為 1–100 字');
  if (!Object.hasOwn(GEO_CONFIG.presets,config.preset)) throw new Error('未知地域權重');
  const rng={seed:config.seed,counters:{}};
  const birthplace=hasRegions(version) && !config.country && !config.prefecture && !config.admin1 && !config.locality ? regionalBirthplace(rng,config.preset) : generatePlace(rng,config.preset,config.country,config.prefecture,{admin1:config.admin1,locality:config.locality});
  const resources=weighted(rng,'origin.family.resources',{limited:3,steady:5,comfortable:2});
  const structure=weighted(rng,'origin.family.structure',{shared:5,single_guardian:2,extended:3});
  const support=clamp((resources==='limited'?35:resources==='steady'?65:85)+(structure==='extended'?8:structure==='single_guardian'?-8:0));
  const needs=draw(rng,'origin.health')<0.08; // Design sample, not prevalence or a diagnosis.
  const month=Math.floor(draw(rng,'origin.birth.month')*12)+1;
  const day=Math.floor(draw(rng,'origin.birth.day')*28)+1;
  const birthDate=`${config.birthYear}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const family:Family={resources,structure,support,careLoad:0,mediaAccess:resources!=='limited'||draw(rng,'origin.access')<0.5};
  const state:State={version,worldVersion:WORLD_VERSION,geoVersion:hasRegions(version) && !config.country?'fan-geo-4-audience-postal':GEO_CONFIG.revision,rngVersion:RNG_VERSION,config:structuredClone(config),rng,date:birthDate,
    origin:{birthDate,birthplace,family,childhoodSupport:support},residence:structuredClone(birthplace),interests:zero(),skills:zero(),education:'childhood',job:null,
    careerFocus:'any',savings:0,debt:0,income:0,livingCost:0,freeHours:0,leave:0,energy:needs?65:100,wellbeing:65,
    health:{capacity:needs?65:100,supportNeeds:needs,temporaryUntil:null,supportPlan:false},
    fan:{aware:false,interest:0,active:false,encounters:0,memories:0},akb:newAkbLife(),friends:[],last:{},delayed:[],pending:null,log:[],ended:false,
    workload:{active:null,lastEndedAt:null,episodes:0},workplace:null,household:{resources,support,careLoad:0,contribution:0,change:null},employment:{arrangement:'standard',until:null},learningFocus:'craft',learning:null,learningHours:0,
    schoolCircle:{revision:SCHOOL_EXPOSURE.revision,seenTopics:[],encounters:0},
    studentWork:{planned:false,lastReview:'none',hoursUsed:0,incomeEarned:0,monthsWorked:0,totalEarned:0},
    familyCulture:{akbInterest:false,presentAtBirth:false,knownSince:null,sharedMoments:0,childhoodImpressions:0,lastResponse:null,lastChanged:null,pauses:0,returns:0}};
  log(state,'life',`你在${placeName(birthplace)}出生。家庭資源${{limited:'較緊絀',steady:'尚算穩定',comfortable:'較充裕'}[resources]}。興趣、強項和工作仍未形成。`,['隨機出生背景；全為遊戲假設']);
  if(needs) log(state,'health','你成長時需要較多日常支援。這不預設職業或人生結局。',['出生支援需要抽樣；非醫療診斷或盛行率']);
  if(familyCultureAvailable(state)&&draw(rng,'family.culture.at-birth')<FAMILY_CULTURE_RULES.atBirthChance){
    state.familyCulture={akbInterest:true,presentAtBirth:true,knownSince:birthDate,sharedMoments:0,childhoodImpressions:0,lastResponse:null,lastChanged:birthDate,pauses:0,returns:0};
    log(state,'life','你出生時，家裡已有人關注 AKB48。這是家人的興趣；你的喜好仍待成長中形成。',['虛構家庭背景；抽樣比例為遊戲假設，不是粉絲統計']);
  }
  return {initial:structuredClone(config),state,commands:[]};
}
export function resources(s:State):{hours:number;leave:number;cost:number;income:number} {
  if(s.version===PREVIOUS_GROWTH_124_ENGINE_VERSION)return v124.resources(s as v124.State);
  if(s.version===PREVIOUS_GROWTH_123_ENGINE_VERSION)return v123.resources(s as v123.State);
  if(s.version===PREVIOUS_GROWTH_122_ENGINE_VERSION)return v122.resources(s as v122.State);
  if(s.version===PREVIOUS_GROWTH_121_ENGINE_VERSION)return v121.resources(s as v121.State);
  if(s.version===PREVIOUS_GROWTH_120_ENGINE_VERSION)return v120.resources(s as v120.State);
  if(s.version===PREVIOUS_GROWTH_119_ENGINE_VERSION)return v119.resources(s as v119.State);
  if(s.version===PREVIOUS_GROWTH_118_ENGINE_VERSION)return v118.resources(s as v118.State);
  if(s.version===PREVIOUS_GROWTH_117_ENGINE_VERSION)return v117.resources(s as v117.State);
  if(s.version===PREVIOUS_GROWTH_115_ENGINE_VERSION)return v115.resources(s as v115.State);
  if(s.version===PREVIOUS_GROWTH_114_ENGINE_VERSION)return v114.resources(s as v114.State);
  if(s.version===PREVIOUS_GROWTH_113_ENGINE_VERSION)return v113.resources(s as v113.State);
  if(s.version===PREVIOUS_GROWTH_112_ENGINE_VERSION)return v112.resources(s as v112.State);
  if(s.version===PREVIOUS_GROWTH_111_ENGINE_VERSION)return v111.resources(s as v111.State);
  if(s.version===PREVIOUS_GROWTH_110_ENGINE_VERSION)return v110.resources(s as v110.State);
  if(s.version===PREVIOUS_GROWTH_109_ENGINE_VERSION)return v109.resources(s as v109.State);
  if(s.version===PREVIOUS_GROWTH_108_ENGINE_VERSION)return v108.resources(s as v108.State);
  if(s.version===PREVIOUS_GROWTH_107_ENGINE_VERSION)return v107.resources(s as v107.State);
  if(s.version===PREVIOUS_GROWTH_106_ENGINE_VERSION)return v106.resources(s as v106.State);
  if(s.version===PREVIOUS_GROWTH_105_ENGINE_VERSION)return v105.resources(s as v105.State);
  if(s.version===PREVIOUS_GROWTH_104_ENGINE_VERSION)return v104.resources(s as v104.State);
  if(s.version===PREVIOUS_GROWTH_103_ENGINE_VERSION)return v103.resources(s as v103.State);
  if(s.version===PREVIOUS_GROWTH_102_ENGINE_VERSION)return v102.resources(s as v102.State);
  if(s.version===PREVIOUS_GROWTH_101_ENGINE_VERSION)return v101.resources(s as v101.State);
  if(s.version===PREVIOUS_GROWTH_100_ENGINE_VERSION)return v100.resources(s as v100.State);
  if(s.version===PREVIOUS_GROWTH_099_ENGINE_VERSION)return v99.resources(s as v99.State);
  if(s.version===PREVIOUS_GROWTH_098_ENGINE_VERSION)return v98.resources(s as v98.State);
  if(s.version===PREVIOUS_GROWTH_097_ENGINE_VERSION)return v97.resources(s as v97.State);
  if(s.version===PREVIOUS_GROWTH_096_ENGINE_VERSION)return v96.resources(s as v96.State);
  if(s.version===PREVIOUS_GROWTH_095_ENGINE_VERSION)return v95.resources(s as v95.State);
  if(s.version===PREVIOUS_GROWTH_094_ENGINE_VERSION)return v94.resources(s as v94.State);
  if(s.version===PREVIOUS_GROWTH_093_ENGINE_VERSION)return v93.resources(s as v93.State);
  if(s.version===PREVIOUS_GROWTH_092_ENGINE_VERSION)return v92.resources(s as v92.State);
  if(s.version===PREVIOUS_GROWTH_091_ENGINE_VERSION)return v91.resources(s as v91.State);
  if(s.version===PREVIOUS_GROWTH_090_ENGINE_VERSION)return v90.resources(s as v90.State);
  if(s.version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.resources(s as v89.State);
  if(s.version===PREVIOUS_ENGINE_VERSION)return v88.resources(s as v88.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.resources(s as v87.State);if(s.version===PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v86.resources(s as v86.State);if(s.version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.resources(s as v85.State);if(s.version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.resources(s as v84.State);if(s.version===PREVIOUS_SIXTH_ENGINE_VERSION)return v83.resources(s as v83.State);if(s.version===PREVIOUS_SEVENTH_ENGINE_VERSION)return v82.resources(s as v82.State);if(s.version===PREVIOUS_EIGHTH_ENGINE_VERSION)return v81.resources(s as v81.State);if(s.version===PREVIOUS_NINTH_ENGINE_VERSION)return v80.resources(s as v80.State);if(s.version===PREVIOUS_TENTH_ENGINE_VERSION)return v79.resources(s as v79.State);if(s.version===PREVIOUS_ELEVENTH_ENGINE_VERSION)return v78.resources(s as v78.State);if(s.version===PREVIOUS_TWELFTH_ENGINE_VERSION)return v77.resources(s as v77.State);if(s.version===PREVIOUS_THIRTEENTH_ENGINE_VERSION)return v76.resources(s as v76.State);if(s.version===PREVIOUS_FOURTEENTH_ENGINE_VERSION)return v75.resources(s as v75.State);if(s.version===PREVIOUS_FIFTEENTH_ENGINE_VERSION)return v74.resources(s as v74.State);if(s.version===PREVIOUS_SIXTEENTH_ENGINE_VERSION)return v73.resources(s as v73.State);if(s.version===PREVIOUS_SEVENTEENTH_ENGINE_VERSION)return v72.resources(s as v72.State);if(s.version===PREVIOUS_EIGHTEENTH_ENGINE_VERSION)return v71.resources(s as v71.State);if(s.version===PREVIOUS_NINETEENTH_ENGINE_VERSION)return v70.resources(s as v70.State);if(s.version===PREVIOUS_TWENTIETH_ENGINE_VERSION)return v69.resources(s as v69.State);if(s.version===PREVIOUS_TWENTY_FIRST_ENGINE_VERSION)return v68.resources(s as v68.State);if(s.version===PREVIOUS_TWENTY_SECOND_ENGINE_VERSION)return v67.resources(s as v67.State);
  if(s.version===PREVIOUS_TWENTY_THIRD_ENGINE_VERSION)return v66.resources(s as v66.State);
  if(s.version===PREVIOUS_TWENTY_FOURTH_ENGINE_VERSION)return v65.resources(s as v65.State);
  if(s.version===PREVIOUS_TWENTY_FIFTH_ENGINE_VERSION)return v64.resources(s as v64.State);
  if(s.version===PREVIOUS_TWENTY_SIXTH_ENGINE_VERSION)return v63.resources(s as v63.State);
  if(s.version===PREVIOUS_TWENTY_SEVENTH_ENGINE_VERSION)return v62.resources(s as v62.State);
  if(s.version===PREVIOUS_TWENTY_EIGHTH_ENGINE_VERSION)return v61.resources(s as v61.State);
  if(s.version===PREVIOUS_TWENTY_NINTH_ENGINE_VERSION)return v60.resources(s as v60.State);
  if(s.version===PREVIOUS_THIRTIETH_ENGINE_VERSION)return v59.resources(s as v59.State);
  if(s.version===PREVIOUS_THIRTY_FIRST_ENGINE_VERSION)return v58.resources(s as v58.State);if(s.version===PREVIOUS_THIRTY_SECOND_ENGINE_VERSION)return v57.resources(s as v57.State);if(s.version===PREVIOUS_THIRTY_THIRD_ENGINE_VERSION)return v56.resources(s as v56.State);
  if(s.version===PREVIOUS_THIRTY_FOURTH_ENGINE_VERSION)return v55.resources(s as v55.State);
  if(s.version===PREVIOUS_THIRTY_FIFTH_ENGINE_VERSION)return v54.resources(s as v54.State);
  if(s.version===PREVIOUS_THIRTY_SIXTH_ENGINE_VERSION)return v53.resources(s as v53.State);
  if(s.version===PREVIOUS_THIRTY_SEVENTH_ENGINE_VERSION)return v52.resources(s as v52.State);
  if(s.version===PREVIOUS_THIRTY_EIGHTH_ENGINE_VERSION)return v51.resources(s as v51.State);
  if(s.version===PREVIOUS_THIRTY_NINTH_ENGINE_VERSION)return v50.resources(s as v50.State);
  if(s.version===PREVIOUS_FORTIETH_ENGINE_VERSION)return v49.resources(s as v49.State);
  if(s.version===PREVIOUS_FORTY_FIRST_ENGINE_VERSION)return v48.resources(s as v48.State);
  if(s.version===PREVIOUS_FORTY_SECOND_ENGINE_VERSION)return v47.resources(s as v47.State);
  if(s.version===PREVIOUS_FORTY_THIRD_ENGINE_VERSION)return v46.resources(s as v46.State);
  if(s.version===PREVIOUS_FORTY_FOURTH_ENGINE_VERSION)return v45.resources(s as v45.State);
  if(s.version===PREVIOUS_FORTY_FIFTH_ENGINE_VERSION)return v44.resources(s as v44.State);
  if(s.version===PREVIOUS_FORTY_SIXTH_ENGINE_VERSION)return v43.resources(s as v43.State);
  if(s.version===PREVIOUS_FORTY_SEVENTH_ENGINE_VERSION)return v42.resources(s as v42.State);
  if(s.version===PREVIOUS_FORTY_EIGHTH_ENGINE_VERSION)return v41.resources(s as v41.State);
  if(s.version===PREVIOUS_FORTY_NINTH_ENGINE_VERSION)return v40.resources(s as v40.State);
  if(s.version===PREVIOUS_FIFTIETH_ENGINE_VERSION)return v39.resources(s as v39.State);
  if(s.version===PREVIOUS_FIFTY_FIRST_ENGINE_VERSION)return v38.resources(s as v38.State);
  if(s.version===PREVIOUS_FIFTY_SECOND_ENGINE_VERSION)return v37.resources(s as v37.State);
  if(s.version===PREVIOUS_FIFTY_THIRD_ENGINE_VERSION)return v36.resources(s as v36.State);
  if(s.version===PREVIOUS_FIFTY_FOURTH_ENGINE_VERSION)return v35.resources(s as v35.State);
  if(s.version===PREVIOUS_FIFTY_FIFTH_ENGINE_VERSION)return v34.resources(s as v34.State);
  if(s.version===PREVIOUS_FIFTY_SIXTH_ENGINE_VERSION)return v33.resources(s as v33.State);
  if(s.version===PREVIOUS_FIFTY_SEVENTH_ENGINE_VERSION)return v32.resources(s as v32.State);
  if(s.version===PREVIOUS_FIFTY_EIGHTH_ENGINE_VERSION)return v31.resources(s as v31.State);
  if(s.version===PREVIOUS_FIFTY_NINTH_ENGINE_VERSION)return v30.resources(s as v30.State);
  if(s.version===PREVIOUS_SIXTIETH_ENGINE_VERSION)return v29.resources(s as v29.State);
  if(s.version===PREVIOUS_SIXTY_FIRST_ENGINE_VERSION)return v28.resources(s as v28.State);
  if(s.version===PREVIOUS_SIXTY_SECOND_ENGINE_VERSION)return v27.resources(s as v27.State);
  if(s.version===PREVIOUS_SIXTY_THIRD_ENGINE_VERSION)return v26.resources(s as v26.State);
  if(s.version===PREVIOUS_SIXTY_FOURTH_ENGINE_VERSION)return v25.resources(s as v25.State);
  if(s.version===PREVIOUS_SIXTY_FIFTH_ENGINE_VERSION)return v24.resources(s as v24.State);
  if(s.version===PREVIOUS_SIXTY_SIXTH_ENGINE_VERSION)return v23.resources(s as v23.State);
  if(s.version===PREVIOUS_SIXTY_SEVENTH_ENGINE_VERSION)return v22.resources(s as v22.State);
  if(s.version===PREVIOUS_SIXTY_EIGHTH_ENGINE_VERSION)return v21.resources(s as v21.State);
  if(s.version===PREVIOUS_SIXTY_NINTH_ENGINE_VERSION)return v20.resources(s as v20.State);
  if(s.version===PREVIOUS_SEVENTIETH_ENGINE_VERSION)return v19.resources(s as v19.State);
  if(s.version===PREVIOUS_SEVENTY_FIRST_ENGINE_VERSION)return v18.resources(s as v18.State);
  if(s.version===PREVIOUS_SEVENTY_SECOND_ENGINE_VERSION)return v17.resources(s as v17.State);
  if(s.version===PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION)return v16.resources(s as v16.State);
  if(s.version===PREVIOUS_SEVENTY_FOURTH_ENGINE_VERSION)return v15.resources(s as v15.State);
  if(s.version===PREVIOUS_SEVENTY_FIFTH_ENGINE_VERSION)return v14.resources(s as v14.State);if(s.version===PREVIOUS_SEVENTY_SIXTH_ENGINE_VERSION)return v13.resources(s as v13.State);
  if(s.version===AKB_LIFE_VERSION)return v12.resources(s as v12.State);
  if(s.version===AKB_CALENDAR_VERSION)return v10.resources(s as v10.State);
  if(s.version===WORKLOAD_VERSION)return v09.resources(s);
  if(s.version===WORKPLACE_VERSION)return v08.resources(s);
  if(s.version===STUDENT_VERSION)return v07.resources(s);
  if(s.version===FAMILY_CHANGE_VERSION)return v06.resources(s);
  if(s.version===LEGACY_VERSION)return v03.resources(s);
  if(s.version===PREVIOUS_VERSION)return v05.resources(s);
  if(s.version===CONTEXT_VERSION)return v04.resources(s);
  const years=age(s), month=Number(s.date.slice(5,7));
  if(years<18) return {hours:years<6?0:Math.max(4,18-(s.health.supportNeeds?4:0)),leave:0,cost:0,income:0};
  const j=s.job?JOBS[s.job]:null;
  const schedule=s.workplace?.schedule??j?.schedule;
  const early=!!s.workplace&&(s.workplace.advance||s.workplace.notice==='early');
  const seasonal=schedule==='seasonal'&&[4,5,9,10].includes(month)?18:0;
  const busy=drawless(s,'shift',s.rosterBudgetUntil??s.date)<0.5;
  const rotating=schedule==='rotating'&&busy;
  const late=!!s.workplace&&!early&&s.workplace.notice==='short'&&busy;
  const supportHours=s.health.supportNeeds?(s.health.supportPlan?3:9):0;
  const factor=s.employment?.arrangement==='leave'?0:s.employment?.arrangement==='reduced'?0.7:1;
  const hours=Math.max(0,76-(j?Math.ceil((j.hours+(late?WORKPLACE_RULES.lateHours:0)+seasonal+workloadHours(s.workload?.active,s.job))*factor):(s.education==='college'?32:12))-household(s).careLoad-supportHours-(s.health.temporaryUntil?10:0)-(s.studentWork?.hoursUsed??0));
  const cost=50+(s.residence.urbanicity==='urban'?22:s.residence.urbanicity==='regional'?10:0)+(s.health.supportNeeds?(s.health.supportPlan?10:20):0)+household(s).contribution;
  const familyHelp=s.education==='college'?(household(s).resources==='comfortable'?70:household(s).resources==='steady'?35:12):0;
  const variation=schedule==='flexible'?0.7+drawless(s,'wage',s.date)*0.6:1;
  const workAdjustment=s.health.supportNeeds&&!s.health.supportPlan&&j&&j.effort>=30?0.8:1;
  const pay=s.employment?.arrangement==='leave'?0:s.employment?.arrangement==='reduced'?0.75:1;
  return {hours,leave:schedule==='rotating'?(rotating?(early?WORKPLACE_RULES.earlyBusyLeave:1):Math.max(3,j!.leave)):late?Math.min(1,j?.leave??2):j?.leave??2,cost,income:Math.floor((j?.income??0)*variation*workAdjustment*pay*wageFactor(s))+familyHelp+(s.studentWork?.incomeEarned??0)+(s.annual?annualIncomeOffset(s):0)};
}
export function household(s:State) {return s.household??{...s.origin.family,contribution:0,change:null};}
function drawless(s:State,stream:string,date:string):number {
  return draw({seed:s.config.seed,counters:{[stream]:Number(date.replaceAll('-',''))}},stream);
}
function refresh(s:State):void {const r=resources(s);s.income=r.income;s.livingCost=r.cost;s.freeHours=Math.max(0,r.hours-(s.learningHours??0));s.leave=r.leave;}
export function choiceReason(s:State,c:Choice):string|null {
  if(s.version===PREVIOUS_GROWTH_124_ENGINE_VERSION)return v124.choiceReason(s as v124.State,c as v124.Choice);
  if(s.version===PREVIOUS_GROWTH_123_ENGINE_VERSION)return v123.choiceReason(s as v123.State,c as v123.Choice);
  if(s.version===PREVIOUS_GROWTH_122_ENGINE_VERSION)return v122.choiceReason(s as v122.State,c as v122.Choice);
  if(s.version===PREVIOUS_GROWTH_121_ENGINE_VERSION)return v121.choiceReason(s as v121.State,c as v121.Choice);
  if(s.version===PREVIOUS_GROWTH_120_ENGINE_VERSION)return v120.choiceReason(s as v120.State,c as v120.Choice);
  if(s.version===PREVIOUS_GROWTH_119_ENGINE_VERSION)return v119.choiceReason(s as v119.State,c as v119.Choice);
  if(s.version===PREVIOUS_GROWTH_118_ENGINE_VERSION)return v118.choiceReason(s as v118.State,c as v118.Choice);
  if(s.version===PREVIOUS_GROWTH_117_ENGINE_VERSION)return v117.choiceReason(s as v117.State,c as v117.Choice);
  if(s.version===PREVIOUS_GROWTH_115_ENGINE_VERSION)return v115.choiceReason(s as v115.State,c as v115.Choice);
  if(s.version===PREVIOUS_GROWTH_114_ENGINE_VERSION)return v114.choiceReason(s as v114.State,c as v114.Choice);
  if(s.version===PREVIOUS_GROWTH_113_ENGINE_VERSION)return v113.choiceReason(s as v113.State,c as v113.Choice);
  if(s.version===PREVIOUS_GROWTH_112_ENGINE_VERSION)return v112.choiceReason(s as v112.State,c as v112.Choice);
  if(s.version===PREVIOUS_GROWTH_111_ENGINE_VERSION)return v111.choiceReason(s as v111.State,c as v111.Choice);
  if(s.version===PREVIOUS_GROWTH_110_ENGINE_VERSION)return v110.choiceReason(s as v110.State,c as v110.Choice);
  if(s.version===PREVIOUS_GROWTH_109_ENGINE_VERSION)return v109.choiceReason(s as v109.State,c as v109.Choice);
  if(s.version===PREVIOUS_GROWTH_108_ENGINE_VERSION)return v108.choiceReason(s as v108.State,c as v108.Choice);
  if(s.version===PREVIOUS_GROWTH_107_ENGINE_VERSION)return v107.choiceReason(s as v107.State,c as v107.Choice);
  if(s.version===PREVIOUS_GROWTH_106_ENGINE_VERSION)return v106.choiceReason(s as v106.State,c as v106.Choice);
  if(s.version===PREVIOUS_GROWTH_105_ENGINE_VERSION)return v105.choiceReason(s as v105.State,c as v105.Choice);
  if(s.version===PREVIOUS_GROWTH_104_ENGINE_VERSION)return v104.choiceReason(s as v104.State,c as v104.Choice);
  if(s.version===PREVIOUS_GROWTH_103_ENGINE_VERSION)return v103.choiceReason(s as v103.State,c as v103.Choice);
  if(s.version===PREVIOUS_GROWTH_102_ENGINE_VERSION)return v102.choiceReason(s as v102.State,c as v102.Choice);
  if(s.version===PREVIOUS_GROWTH_101_ENGINE_VERSION)return v101.choiceReason(s as v101.State,c as v101.Choice);
  if(s.version===PREVIOUS_GROWTH_100_ENGINE_VERSION)return v100.choiceReason(s as v100.State,c as v100.Choice);
  if(s.version===PREVIOUS_GROWTH_099_ENGINE_VERSION)return v99.choiceReason(s as v99.State,c as v99.Choice);
  if(s.version===PREVIOUS_GROWTH_098_ENGINE_VERSION)return v98.choiceReason(s as v98.State,c as v98.Choice);
  if(s.version===PREVIOUS_GROWTH_097_ENGINE_VERSION)return v97.choiceReason(s as v97.State,c as v97.Choice);
  if(s.version===PREVIOUS_GROWTH_096_ENGINE_VERSION)return v96.choiceReason(s as v96.State,c as v96.Choice);
  if(s.version===PREVIOUS_GROWTH_095_ENGINE_VERSION)return v95.choiceReason(s as v95.State,c as v95.Choice);
  if(s.version===PREVIOUS_GROWTH_094_ENGINE_VERSION)return v94.choiceReason(s as v94.State,c as v94.Choice);
  if(s.version===PREVIOUS_GROWTH_093_ENGINE_VERSION)return v93.choiceReason(s as v93.State,c as v93.Choice);
  if(s.version===PREVIOUS_GROWTH_092_ENGINE_VERSION)return v92.choiceReason(s as v92.State,c as v92.Choice);
  if(s.version===PREVIOUS_GROWTH_091_ENGINE_VERSION)return v91.choiceReason(s as v91.State,c as v91.Choice);
  if(s.version===PREVIOUS_GROWTH_090_ENGINE_VERSION)return v90.choiceReason(s as v90.State,c as v90.Choice);
  if(s.version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.choiceReason(s as v89.State,c as v89.Choice);
  if(s.version===PREVIOUS_ENGINE_VERSION)return v88.choiceReason(s as v88.State,c as v88.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.choiceReason(s as v87.State,c as v87.Choice);if(s.version===PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v86.choiceReason(s as v86.State,c as v86.Choice);if(s.version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.choiceReason(s as v85.State,c as v85.Choice);if(s.version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.choiceReason(s as v84.State,c as v84.Choice);if(s.version===PREVIOUS_SIXTH_ENGINE_VERSION)return v83.choiceReason(s as v83.State,c as v83.Choice);if(s.version===PREVIOUS_SEVENTH_ENGINE_VERSION)return v82.choiceReason(s as v82.State,c as v82.Choice);if(s.version===PREVIOUS_EIGHTH_ENGINE_VERSION)return v81.choiceReason(s as v81.State,c as v81.Choice);if(s.version===PREVIOUS_NINTH_ENGINE_VERSION)return v80.choiceReason(s as v80.State,c as v80.Choice);if(s.version===PREVIOUS_TENTH_ENGINE_VERSION)return v79.choiceReason(s as v79.State,c as v79.Choice);if(s.version===PREVIOUS_ELEVENTH_ENGINE_VERSION)return v78.choiceReason(s as v78.State,c as v78.Choice);if(s.version===PREVIOUS_TWELFTH_ENGINE_VERSION)return v77.choiceReason(s as v77.State,c as v77.Choice);if(s.version===PREVIOUS_THIRTEENTH_ENGINE_VERSION)return v76.choiceReason(s as v76.State,c as v76.Choice);if(s.version===PREVIOUS_FOURTEENTH_ENGINE_VERSION)return v75.choiceReason(s as v75.State,c as v75.Choice);if(s.version===PREVIOUS_FIFTEENTH_ENGINE_VERSION)return v74.choiceReason(s as v74.State,c as v74.Choice);if(s.version===PREVIOUS_SIXTEENTH_ENGINE_VERSION)return v73.choiceReason(s as v73.State,c as v73.Choice);if(s.version===PREVIOUS_SEVENTEENTH_ENGINE_VERSION)return v72.choiceReason(s as v72.State,c as v72.Choice);if(s.version===PREVIOUS_EIGHTEENTH_ENGINE_VERSION)return v71.choiceReason(s as v71.State,c as v71.Choice);if(s.version===PREVIOUS_NINETEENTH_ENGINE_VERSION)return v70.choiceReason(s as v70.State,c as v70.Choice);if(s.version===PREVIOUS_TWENTIETH_ENGINE_VERSION)return v69.choiceReason(s as v69.State,c as v69.Choice);if(s.version===PREVIOUS_TWENTY_FIRST_ENGINE_VERSION)return v68.choiceReason(s as v68.State,c as v68.Choice);if(s.version===PREVIOUS_TWENTY_SECOND_ENGINE_VERSION)return v67.choiceReason(s as v67.State,c as v67.Choice);
  if(s.version===PREVIOUS_TWENTY_THIRD_ENGINE_VERSION)return v66.choiceReason(s as v66.State,c as v66.Choice);
  if(s.version===PREVIOUS_TWENTY_FOURTH_ENGINE_VERSION)return v65.choiceReason(s as v65.State,c as v65.Choice);
  if(s.version===PREVIOUS_TWENTY_FIFTH_ENGINE_VERSION)return v64.choiceReason(s as v64.State,c as v64.Choice);
  if(s.version===PREVIOUS_TWENTY_SIXTH_ENGINE_VERSION)return v63.choiceReason(s as v63.State,c as v63.Choice);
  if(s.version===PREVIOUS_TWENTY_SEVENTH_ENGINE_VERSION)return v62.choiceReason(s as v62.State,c as v62.Choice);
  if(s.version===PREVIOUS_TWENTY_EIGHTH_ENGINE_VERSION)return v61.choiceReason(s as v61.State,c as v61.Choice);
  if(s.version===PREVIOUS_TWENTY_NINTH_ENGINE_VERSION)return v60.choiceReason(s as v60.State,c as v60.Choice);
  if(s.version===PREVIOUS_THIRTIETH_ENGINE_VERSION)return v59.choiceReason(s as v59.State,c as v59.Choice);
  if(s.version===PREVIOUS_THIRTY_FIRST_ENGINE_VERSION)return v58.choiceReason(s as v58.State,c as v58.Choice);if(s.version===PREVIOUS_THIRTY_SECOND_ENGINE_VERSION)return v57.choiceReason(s as v57.State,c as v57.Choice);if(s.version===PREVIOUS_THIRTY_THIRD_ENGINE_VERSION)return v56.choiceReason(s as v56.State,c as v56.Choice);
  if(s.version===PREVIOUS_THIRTY_FOURTH_ENGINE_VERSION)return v55.choiceReason(s as v55.State,c as v55.Choice);
  if(s.version===PREVIOUS_THIRTY_FIFTH_ENGINE_VERSION)return v54.choiceReason(s as v54.State,c as v54.Choice);
  if(s.version===PREVIOUS_THIRTY_SIXTH_ENGINE_VERSION)return v53.choiceReason(s as v53.State,c as v53.Choice);
  if(s.version===PREVIOUS_THIRTY_SEVENTH_ENGINE_VERSION)return v52.choiceReason(s as v52.State,c as v52.Choice);
  if(s.version===PREVIOUS_THIRTY_EIGHTH_ENGINE_VERSION)return v51.choiceReason(s as v51.State,c as v51.Choice);
  if(s.version===PREVIOUS_THIRTY_NINTH_ENGINE_VERSION)return v50.choiceReason(s as v50.State,c as v50.Choice);
  if(s.version===PREVIOUS_FORTIETH_ENGINE_VERSION)return v49.choiceReason(s as v49.State,c as v49.Choice);
  if(s.version===PREVIOUS_FORTY_FIRST_ENGINE_VERSION)return v48.choiceReason(s as v48.State,c as v48.Choice);
  if(s.version===PREVIOUS_FORTY_SECOND_ENGINE_VERSION)return v47.choiceReason(s as v47.State,c as v47.Choice);
  if(s.version===PREVIOUS_FORTY_THIRD_ENGINE_VERSION)return v46.choiceReason(s as v46.State,c as v46.Choice);
  if(s.version===PREVIOUS_FORTY_FOURTH_ENGINE_VERSION)return v45.choiceReason(s as v45.State,c as v45.Choice);
  if(s.version===PREVIOUS_FORTY_FIFTH_ENGINE_VERSION)return v44.choiceReason(s as v44.State,c as v44.Choice);
  if(s.version===PREVIOUS_FORTY_SIXTH_ENGINE_VERSION)return v43.choiceReason(s as v43.State,c as v43.Choice);
  if(s.version===PREVIOUS_FORTY_SEVENTH_ENGINE_VERSION)return v42.choiceReason(s as v42.State,c as v42.Choice);
  if(s.version===PREVIOUS_FORTY_EIGHTH_ENGINE_VERSION)return v41.choiceReason(s as v41.State,c as v41.Choice);
  if(s.version===PREVIOUS_FORTY_NINTH_ENGINE_VERSION)return v40.choiceReason(s as v40.State,c as v40.Choice);
  if(s.version===PREVIOUS_FIFTIETH_ENGINE_VERSION)return v39.choiceReason(s as v39.State,c as v39.Choice);
  if(s.version===PREVIOUS_FIFTY_FIRST_ENGINE_VERSION)return v38.choiceReason(s as v38.State,c as v38.Choice);
  if(s.version===PREVIOUS_FIFTY_SECOND_ENGINE_VERSION)return v37.choiceReason(s as v37.State,c as v37.Choice);
  if(s.version===PREVIOUS_FIFTY_THIRD_ENGINE_VERSION)return v36.choiceReason(s as v36.State,c as v36.Choice);
  if(s.version===PREVIOUS_FIFTY_FOURTH_ENGINE_VERSION)return v35.choiceReason(s as v35.State,c as v35.Choice);
  if(s.version===PREVIOUS_FIFTY_FIFTH_ENGINE_VERSION)return v34.choiceReason(s as v34.State,c as v34.Choice);
  if(s.version===PREVIOUS_FIFTY_SIXTH_ENGINE_VERSION)return v33.choiceReason(s as v33.State,c as v33.Choice);
  if(s.version===PREVIOUS_FIFTY_SEVENTH_ENGINE_VERSION)return v32.choiceReason(s as v32.State,c as v32.Choice);
  if(s.version===PREVIOUS_FIFTY_EIGHTH_ENGINE_VERSION)return v31.choiceReason(s as v31.State,c as v31.Choice);
  if(s.version===PREVIOUS_FIFTY_NINTH_ENGINE_VERSION)return v30.choiceReason(s as v30.State,c as v30.Choice);
  if(s.version===PREVIOUS_SIXTIETH_ENGINE_VERSION)return v29.choiceReason(s as v29.State,c as v29.Choice);
  if(s.version===PREVIOUS_SIXTY_FIRST_ENGINE_VERSION)return v28.choiceReason(s as v28.State,c as v28.Choice);
  if(s.version===PREVIOUS_SIXTY_SECOND_ENGINE_VERSION)return v27.choiceReason(s as v27.State,c as v27.Choice);
  if(s.version===PREVIOUS_SIXTY_THIRD_ENGINE_VERSION)return v26.choiceReason(s as v26.State,c as v26.Choice);
  if(s.version===PREVIOUS_SIXTY_FOURTH_ENGINE_VERSION)return v25.choiceReason(s as v25.State,c as v25.Choice);
  if(s.version===PREVIOUS_SIXTY_FIFTH_ENGINE_VERSION)return v24.choiceReason(s as v24.State,c as v24.Choice);
  if(s.version===PREVIOUS_SIXTY_SIXTH_ENGINE_VERSION)return v23.choiceReason(s as v23.State,c as v23.Choice);
  if(s.version===PREVIOUS_SIXTY_SEVENTH_ENGINE_VERSION)return v22.choiceReason(s as v22.State,c as v22.Choice);
  if(s.version===PREVIOUS_SIXTY_EIGHTH_ENGINE_VERSION)return v21.choiceReason(s as v21.State,c as v21.Choice);
  if(s.version===PREVIOUS_SIXTY_NINTH_ENGINE_VERSION)return v20.choiceReason(s as v20.State,c as v20.Choice);
  if(s.version===PREVIOUS_SEVENTIETH_ENGINE_VERSION)return v19.choiceReason(s as v19.State,c as v19.Choice);
  if(s.version===PREVIOUS_SEVENTY_FIRST_ENGINE_VERSION)return v18.choiceReason(s as v18.State,c as v18.Choice);
  if(s.version===PREVIOUS_SEVENTY_SECOND_ENGINE_VERSION)return v17.choiceReason(s as v17.State,c as v17.Choice);
  if(s.version===PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION)return v16.choiceReason(s as v16.State,c as v16.Choice);
  if(s.version===PREVIOUS_SEVENTY_FOURTH_ENGINE_VERSION)return v15.choiceReason(s as v15.State,c as v15.Choice);
  if(s.version===PREVIOUS_SEVENTY_FIFTH_ENGINE_VERSION)return v14.choiceReason(s as v14.State,c as v14.Choice);if(s.version===PREVIOUS_SEVENTY_SIXTH_ENGINE_VERSION)return v13.choiceReason(s as v13.State,c as v13.Choice);
  if(s.version===AKB_LIFE_VERSION)return v12.choiceReason(s as v12.State,c as v12.Choice);
  if(s.version===AKB_CALENDAR_VERSION)return v10.choiceReason(s as v10.State,c as v10.Choice);
  if(s.version===WORKLOAD_VERSION)return v09.choiceReason(s,c);
  if(s.version===WORKPLACE_VERSION)return v08.choiceReason(s,c);
  if(s.version===STUDENT_VERSION)return v07.choiceReason(s,c);
  if(s.version===FAMILY_CHANGE_VERSION)return v06.choiceReason(s,c);
  if(s.version===LEGACY_VERSION)return v03.choiceReason(s,c);
  if(s.version===PREVIOUS_VERSION)return v05.choiceReason(s,c);
  if(s.version===CONTEXT_VERSION)return v04.choiceReason(s,c);
  const akbReason=akbChoiceReason(s,c);if(akbReason)return akbReason;
  if(hasFanPaths(s.version)){
    const blocked=fanPathBlock(s,c.id)??householdBlock(s,c.id)??giftReason(s,c);
    if(blocked)return blocked;
    if(c.effect.akb?.type==='react' && c.effect.akb.response==='buy'){
      const limit=discBudgetBlock(s,c.cost);
      if(limit)return limit;
    }
  }
  if(c.effect.contribution&&s.savings<s.livingCost+c.effect.contribution)return '須先預留基本生活費和新增每月家用';
  if(c.cost>Math.max(0,s.savings-(age(s)>=18?s.livingCost:0))) return `需 ${c.cost} 生活單位，並預留下一月基本生活費 ${s.livingCost}`;
  if(c.time>s.freeHours) return `需 ${c.time} 小時，本月可用 ${s.freeHours}`;
  if(c.leave>s.leave) return `需 ${c.leave} 日空檔，班表只容許 ${s.leave} 日`;
  if(c.requiresSkill&&s.skills[c.requiresSkill[0]]<c.requiresSkill[1]) return `需${DOMAINS[c.requiresSkill[0]]}練習 ${c.requiresSkill[1]}，目前 ${s.skills[c.requiresSkill[0]]}`;
  if(c.minEnergy&&s.energy<c.minEnergy) return `需要體力 ${c.minEnergy}，目前 ${Math.round(s.energy)}`;
  return null;
}
const option=(id:string,label:string,description:string,effect:Effect,cost=0,time=0,leave=0):Choice=>({id,label,description,effect,cost,time,leave});
function relocationChoices(s:State):Choice[]{
  const current=s.residence,country=current.country;
  const rng={seed:s.config.seed+':move:'+s.date,counters:{}};
  const areas=areaOptions(country);
  const other=areas.filter(a=>a.id!==(current.prefecture??current.admin1));
  const pool=other.length?other:areas;
  const result:Choice[]=[];
  while(pool.length && result.length<2){
    const [area]=pool.splice(Math.floor(draw(rng,'area')*pool.length),1);
    const cities=cityOptions(country,area.id).filter(c=>c[0]!==current.locality);
    if(!other.length && !cities.length && area.id===(current.prefecture??current.admin1))continue;
    const city=cities.length?cities[Math.floor(draw(rng,'city')*cities.length)]:undefined;
    const destination=generatePlace(rng,'conservative',country,country==='JP'?area.id:undefined,{admin1:country==='JP'?undefined:area.id,locality:city?.[0]},'move');
    result.push(option('move-area:'+area.id,'搬到'+area.name+(city?' · '+city[1]:''),'搬遷需 100 生活單位和 8 小時；搬後按新住處計算交通及生活費。',{destination},100,8));
  }
  return result;
}
function jobChoice(s:State,id:Career):Choice {
  const j=JOBS[id],w=workplaceOffer(s.config.seed,s.date,id);return {...option(id,j.name,`這個機會：${workplaceLabel(w)}。月入基準 ${j.income}；每月工時負擔 ${j.hours}；空檔基準 ${j.leave} 日。`,{career:id}),requiresSkill:j.skill?[j.skill,j.level]:undefined,minEnergy:Math.max(20,j.effort)};
}
function careerChoices(s:State):Choice[] {
  const candidates=(Object.keys(JOBS) as Career[]).filter(id=>id!==s.job&&JOBS[id].from<=Number(s.date.slice(0,4))&&(s.careerFocus==='any'||JOBS[id].sector===s.careerFocus)&&!choiceReason(s,jobChoice(s,id)));
  const offered:Career[]=[];const anchor:Record<Sector,Career>={service:'service',industry:'factory',agriculture:'agriculture',office:'office',digital:'remote',creative:'creative'};
  if(s.careerFocus!=='any'&&candidates.includes(anchor[s.careerFocus])){offered.push(anchor[s.careerFocus]);candidates.splice(candidates.indexOf(anchor[s.careerFocus]),1);}
  const rng={seed:`${s.config.seed}:offers:${s.date}:${s.careerFocus}`,counters:{}};
  while(offered.length<careerMarket(s).offers&&candidates.length){const weights=Object.fromEntries(candidates.map(id=>[id,1+(JOBS[id].schedule==='seasonal'&&s.residence.urbanicity==='rural'?2:0)+(JOBS[id].skill&&s.interests[JOBS[id].skill!]>15?2:0)]));const id=weighted<string>(rng,'career.offers',weights) as Career;offered.push(id);candidates.splice(candidates.indexOf(id),1);}
  return [...offered.map(id=>jobChoice(s,id)),s.learning?
    option('cancel-learning','暫停這段進修','停止之後的費用和時間；保留已累積的能力，不退還已用材料。',{cancelLearning:true}):
    option('training',`安排${DOMAINS[s.learningFocus??'craft']}進修`,'材料 6；之後每個可負擔月份用 2 生活單位及 4 小時、累積 1 經驗。完成 6 個月再加 2；錢、時間或體力不足便暫停。沒有保證工作。',{training:true},6,2),
    option('rest','先維持現況','不鎖定職涯，日後仍有機會重新選擇。',{energy:3})];
}
type Rule = {id:string; cooldown:number; eligible:(s:State)=>boolean; chance?:(s:State)=>number; build:(s:State)=>Omit<Pending,'id'|'rule'|'origin'>};
const years=(s:State)=>age(s);
const rules:Rule[]=[
  {id:'workload_review',cooldown:1,eligible:s=>!!s.job&&!!s.workload?.active&&!s.workload.active.reviewed&&s.employment?.arrangement!=='leave',build:s=>({
    title:'工作這陣子較忙，其他生活怎樣安排？',text:'這段短期高峰已影響本月時間與體力。可以先照原安排、商量分攤／延期，或調整其他投入。忙碌不代表必定加薪、升職，也不會替你決定是否繼續追星。',
    causes:[`${workloadLabel(s.workload!.active!)}；原定至 ${s.workload!.active!.until} 前`,`原定額外 ${WORKLOAD_RULES.hours} 小時／${WORKLOAD_RULES.energy} 體力，減時另計`,`本次分攤協商 ${s.workload!.active!.support==='available'?'有空間配合':'暫難配合'}`],
    choices:[option('peak-keep','先照原定安排完成這段工作','保留原本高峰負擔，到期才移除；不保證加薪、升職或活動名額。',{peak:'keep'}),
      option('peak-request','商量分攤或延後部分工作',s.workload!.active!.support==='available'?`目前可以配合；下個完整月份額外負擔改為 ${WORKLOAD_RULES.sharedHours} 小時／${WORKLOAD_RULES.sharedEnergy} 體力，收入不變，本月不退時間。`:'目前暫難配合，今次會未獲同意；只花商量時間，不罰款或另外扣薪。',{peak:'request'},0,1),
      ...(s.employment?.arrangement!=='reduced'?[option('peak-reduced','改為減時工作','沿用既有虛構協商：整體工時約70%、月入約75%、工作體力負擔約60%。不收回本月已結算收入，不清除健康需要。高峰結束後仍保留減時，之後可另選恢復原工時。',{arrangement:'reduced'})]:[]),
      ...(s.learning?[option('cancel-learning','先停下這段進修','停止之後課程費與投入，保留能力；不退當月已用時間，也不自動重開課程。',{cancelLearning:true})]:[])]})},

  {id:'household_review',cooldown:12,eligible:s=>years(s)>=18&&!!(household(s).change||household(s).contribution||s.debt),build:s=>({
    title:'家裡與自己的預算，要怎樣安排？',text:'目前家境可以與出生時不同。分擔家用會持續佔用自己的預算；保留生活費、停止分擔也合理。這不是各地福利或真實收入預測。',
    causes:[`目前家庭資源 ${household(s).resources}`,`家用 ${household(s).contribution}／月；收入 ${s.income}／生活費 ${s.livingCost}`],choices:[
      ...(household(s).contribution?[option('stop-contribution','先保留自己的基本生活費','停止每月 5 單位家用；不抹去家人的需要，也不懲罰關係。',{contribution:0})]:
        [option('contribute','每月分擔少量家用','之後每月增加 5 生活單位支出，可在預算檢視時停止；不直接提升家庭資源級別。',{contribution:5})]),
      ...(s.learning?[option('cancel-learning','先停下進修支出','保留已學到的能力；日後可以重新安排。',{cancelLearning:true})]:[]),
      option('rest','先維持預算','不新增固定支出；仍可轉換工作或暫停粉絲活動。',{wellbeing:1})]})},
  {id:'work_adjustment',cooldown:6,eligible:s=>!!s.job&&(s.energy<55||s.health.supportNeeds||!!s.health.temporaryUntil||s.employment?.arrangement!=='standard'),build:s=>({
    title:'工作與身體，可以重新配合嗎？',text:'這段虛構工作容許商量安排。減時會減薪，短暫停工沒有工資；不代表任何年代或國家都保證批准，也不會治癒健康需要。',
    causes:[`體力 ${Math.round(s.energy)}`,`現有安排 ${s.employment?.arrangement}`,`月入 ${s.income}／生活費 ${s.livingCost}`],choices:[
      ...(s.employment?.arrangement!=='reduced'?[option('reduced','商量減時工作','工時負擔約 70%、收入約 75%、體力負擔約 60%；班表空檔日不自動增加。',{arrangement:'reduced'})]:[]),
      ...(s.employment?.arrangement==='standard'?[option('work-leave','先停工三個月','保留這份虛構工作，三個月沒有工資，仍有生活費；之後以減時安排返回。',{arrangement:'leave'})]:[]),
      ...(s.employment?.arrangement!=='standard'?[option('standard','恢復原有工時','恢復原本工時、收入與體力負擔；健康支援需要仍然保留。',{arrangement:'standard'})]:[]),
      option('rest','暫時維持安排','不強迫停工或離職。',{energy:3})]})},
  {id:'workplace_review',cooldown:WORKPLACE_RULES.reviewMonths,eligible:s=>!!s.job&&!!s.workplace&&s.workplace.notice==='short',build:s=>({
    title:'這份工作的班表，可以怎樣安排？',text:'相同職業仍會有不同職場條件。預早確認班表只減少臨時調動的負擔，不加薪、不保證活動當日有空；減時與停工是另外的安排。',
    causes:[workplaceLabel(s.workplace!),`本月可用時間 ${s.freeHours}／空檔 ${s.leave} 日`,s.workplace!.next?'已選的排班改動會在下個完整月份生效。':'原班表與協商空間為遊戲假設。'],
    choices:[...(!s.workplace!.advance&&s.workplace!.next!=='advance'?[option('roster-request','商量預早確認班表',s.workplace!.negotiation==='open'?'目前職場可以配合；下個完整月份開始，薪酬不變，本月不退回已用時間。':'目前職場暫難配合，這次商量會未獲同意；不罰款、不減薪，可之後再檢視或轉工。',{roster:'request'},0,1)]:[]),
      ...(s.workplace!.advance||s.workplace!.next==='advance'?[option('roster-original','返回原有排班方式','下個完整月份回到這個職場原有通知期；薪酬不變，本月已用時間不退還。',{roster:'original'})]:[]),
      option('rest','先維持現有安排','不強迫協商、減時、轉工或退出粉絲活動。',{})]})},
  {id:'support',cooldown:24,eligible:s=>years(s)>=6&&s.health.supportNeeds&&!s.health.supportPlan,build:s=>({
    title:'怎樣讓日常過得從容一點？',text:'學習與工作都需要配合你的狀況。支援安排會留下長期影響，並非一次選擇就能消除所有困難。',causes:[`日常支援需要；家庭支援 ${household(s).support}`],choices:[
      option('support','與家人／學校商量支援','改善可用時間與長期支出；不代表治癒。',{support:true,wellbeing:4}),
      option('rest','暫時減少安排','保留這項需要，之後仍可重新商量。',{wellbeing:2,energy:5})]})},
  {id:'family_exposure',cooldown:FAMILY_CULTURE_RULES.cooldownMonths,
    eligible:s=>familyCultureAvailable(s)&&!!s.familyCulture?.akbInterest&&years(s)>=FAMILY_CULTURE_RULES.minimumChoiceAge&&(years(s)<18||s.familyCulture.childhoodImpressions>0),
    build:s=>{
      const recall=years(s)>=18;
      const alternatives=domainKeys.filter(d=>d!=='music');
      const other=alternatives[Math.floor(draw(s.rng,'family.culture.alternative')*alternatives.length)];
      return {title:recall?'以前家裡聊起的名字':'家裡有人喜歡的音樂',
        text:recall?'家人又聊起 AKB48，讓你想起以前一起聽介紹的片刻。童年的印象可以留下，但現在是否想了解、是否參與，仍由你選擇。這是虛構家庭交流，沒有指稱某集節目或特定成員的話。':'家人聊起他們喜歡的 AKB48。你可以陪著聽一會，也可以探索別的喜好。家人的興趣不會決定你的強項、工作或將來是否成為粉絲；這不是某地某年必定播出的節目。',
        causes:[s.familyCulture!.presentAtBirth?'出生時家裡已有這份興趣':'家人在你出生後才開始關注',`家庭共同片刻 ${s.familyCulture!.sharedMoments}；童年印象 ${s.familyCulture!.childhoodImpressions}`,'家庭與孩子興趣分開；未對特定歌曲／節目／成員作無來源敘述'],
        choices:[option('family-share',recall?'再聽家人聊聊':'陪家人聽一會介紹','留下共同印象及少量音樂興趣；是否成為粉絲，仍可日後再決定。',{familyExposure:'share',wellbeing:2},0,2),
          option('family-other',`留時間試試${DOMAINS[other]}`,'嘗試自己的其他興趣；家人原有興趣保留，沒有關係懲罰。',{familyExposure:'other',practice:other,wellbeing:2},0,4),
          option('rest','今次先做自己的事','不增加AKB興趣，也不強迫你參與；以後仍可重新選擇。',{familyExposure:'decline',energy:3})]};
    }},
  {id:'school_circle',cooldown:SCHOOL_EXPOSURE.game_assumptions.cooldown_months,
    eligible:s=>years(s)>=SCHOOL_EXPOSURE.game_assumptions.minimum_age&&years(s)<=SCHOOL_EXPOSURE.game_assumptions.maximum_age&&['school','secondary'].includes(s.education)&&schoolTopics(s.residence.country,s.date,s.schoolCircle!.seenTopics).length>0,
    chance:()=>SCHOOL_EXPOSURE.game_assumptions.chance_per_eligible_month,build:s=>{
      const t=schoolTopics(s.residence.country,s.date,s.schoolCircle!.seenTopics)[0];
      return {title:'放學前，同學聊起的名字',text:`同學提起自己在新聞看過${t.title}。你可以聽一會，也可以聊自己的喜好。認識同一個名字，不代表大家都會喜歡，更不等於取得任何活動入場資格。`,
        causes:[`公開資料可知日期 ${t.available_from}：${t.summary}`,'同學對話為虛構，來源只支持公開背景，不是學生認知率',`新聞討論窗口 ${SCHOOL_EXPOSURE.game_assumptions.news_relevance_months} 月為遊戲假設，不是店舖營業區間`],choices:[
          option('school-listen','聽聽同學的介紹','先認識這個名字；不直接成為粉絲，之後仍可選擇在宅或不參與。',{schoolTopic:t.id,interest:5,wellbeing:1},0,2),
          option('school-exchange','交換各自喜歡的東西','可以建立虛構同學友情，興趣未必要相同。',{schoolTopic:t.id,friend:true,wellbeing:2},0,2),
          option('rest','先聊別的事情','不分配AKB興趣或粉絲身份，其他學習和生活照常。',{schoolTopic:t.id,energy:2})]};
    }},
  {id:'education',cooldown:24,eligible:s=>years(s)>=18&&years(s)<24&&s.education==='secondary',build:s=>({
    title:'離開中學後，先走哪一步？',text:'升學、就業和先摸索都可以。選擇不會決定你以後只能做一種工作。此處為抽象人生選項，並非各國入學制度。',causes:[`家庭資源 ${household(s).resources}`,`現有儲蓄 ${s.savings}`,`練習經驗 ${Object.values(s.skills).reduce((a,b)=>a+b,0)}`],choices:[
      option('college','繼續進修','需 80 生活單位；家庭支援按資源不同，每月 12／35／70；兩年後完成這段進修。',{study:true},80),
      option('entry','先做服務業',`這個機會：${workplaceLabel(workplaceOffer(s.config.seed,s.date,'service'))}。取得收入，仍能再學習或轉行。`,{career:'service'}),
      option('explore','再摸索一段時間','仍有基本生活支出，下一次職涯選擇可以轉方向。',{wellbeing:2})]})},
  {id:'student_work',cooldown:STUDENT_WORK_RULES.reviewMonths,eligible:s=>years(s)>=18&&s.education==='college',build:s=>({
    title:s.studentWork!.planned?'學習與兼職，安排要繼續嗎？':'進修期間，要試一段兼職嗎？',
    text:'兼職可以增加生活預算，也會用掉時間和體力。你仍然在學，不會因此自動轉成全職工作。這是虛構的少量工作安排，是否能參與會在每次月結再檢查。',
    causes:[`家庭支援與目前月入 ${s.income}／生活費 ${s.livingCost}`,`每個可參與完整月份：收入 ${STUDENT_WORK_RULES.income}、時間 ${STUDENT_WORK_RULES.hours}、體力 ${STUDENT_WORK_RULES.energy}`,`每 ${STUDENT_WORK_RULES.reviewMonths} 個月可再檢視；實際薪資／僱傭制度尚未校準`],
    choices:s.studentWork!.planned?[
      option('student-stop','先停止兼職安排','保留這個月已賺收入和已用時間，之後不再安排；學業與已學能力保留。',{studentWork:false}),
      option('rest','暫時維持這段安排','之後每個完整月份仍先檢查時間與體力；日後可以停止。',{})]:[
      option('student-start','試一段少量兼職',`下個完整月份起檢查：有 ${STUDENT_WORK_RULES.hours} 小時、體力至少 ${STUDENT_WORK_RULES.minEnergy} 才參與；有參與才收入 ${STUDENT_WORK_RULES.income}，不先發薪酬。`,{studentWork:true}),
      option('rest','暫時把時間留給學習和生活','不安排兼職，不影響學籍或粉絲身份；日後仍可再試。',{})]})},
  {id:'career',cooldown:18,eligible:s=>years(s)>=18&&s.education!=='college',build:s=>({
    title:s.job?'工作可以換一種方式':'嘗試第一份工作',text:(careerMarket(s).note??'')+'按現在的能力與體力，先看最多三個機會，再選一份。可以切換工作方向；未有合適機會時可先練習。不綁出生縣份，實際招募與薪資尚未校準。',causes:[`現居 ${placeName(s.residence)}`,`體力 ${Math.round(s.energy)}`,`日常支援 ${s.health.supportNeeds?'需要':'一般'}`],choices:careerChoices(s)})},
  {id:'encounter',cooldown:24,eligible:s=>s.date>=AKB_START&&years(s)>=10,
    chance:s=>s.residence.country==='JP'?0.11:(s.date>='2010-01-01'&&(s.origin.family.mediaAccess||s.skills.language>=4)?0.045:0),build:s=>({
      title:s.fan.aware?'再次聽見熟悉的名字':'朋友提起 AKB48',
      text:'一位虛構朋友分享他最近的音樂興趣。你可以好奇，也可以沒有興趣。這不是某地某年必定播出的節目，也不代表已取得任何活動資格。',
      causes:[`日期 ${s.date}，AKB48 已成立`,`朋友分享的虛構接觸機會；非曝光統計`],choices:[
        option('listen','留一點時間聽朋友介紹','增加接觸與音樂興趣；未必立刻成為粉絲。',{interest:12,practice:'music'},0,2),
        option('ask','交換各自喜歡的東西','興趣未必相同，也能慢慢認識朋友。',{friend:true,wellbeing:3},0,2),
        option('rest','這次先不深入','不會自動入坑；其他生活繼續。',{energy:2})]})},
  {id:'family',cooldown:36,eligible:s=>years(s)>=22,chance:()=>0.025,build:s=>({
    title:'家裡最近需要多一點時間',text:'家人與你商量日常照應的分工。這是虛構生活變動；責任可以協商，並非固定退坑路線。',causes:[`目前照應時間 ${household(s).careLoad} 小時`],choices:[
      option('share','分擔一部分日常','每月多 4 小時責任，也可能令聚會需要延期。',{careLoad:4,wellbeing:2}),
      option('negotiate','一起重新安排','共同分擔，每月責任減 2 小時（最低 0）。',{careLoad:-2},0,2),
      option('rest','先說明自己的限制','保留目前安排，關係不會因此自動斷絕。',{energy:2})]})},
  {id:'friendship',cooldown:24,eligible:s=>years(s)>=12&&s.friends.length>0,chance:()=>0.1,build:s=>({
    title:'即使喜歡的東西變了',text:`${s.friends[0].name}最近${s.friends[0].available?'有一點空檔':'正忙著自己的工作或家人'}。你們的關係可以在追星以外繼續。`,causes:[`朋友自己的照應責任 ${s.friends[0].ownCare}`,`你目前${s.fan.active?'有':'沒有'}參與追星`],choices:[
      option('chat','留一段訊息','對方未必即時回覆；友情不等於即時服務。',{friend:true,wellbeing:2},0,1),
      option('rest','各自忙完再約','維持關係，留待其他時候。',{energy:3})]})},
  {id:'fanlife',cooldown:12,eligible:s=>s.fan.aware&&years(s)>=6,build:s=>({
    title:s.fan.active?'喜歡，也需要留一點空間':'這份興趣要放在哪裡？',text:'在宅、和朋友見面、暫停都合理。沒有支出排名；花錢也不會增加真實成員的私人感情。',
    causes:[`興趣 ${s.fan.interest}`,`可用時間 ${s.freeHours}`,`班表空檔 ${s.leave}`,`旅程負擔級別 ${travelTier(s.residence)}（遊戲假設）`],choices:[
      option('home','留在家裡慢慢關注','不買票也能維持興趣；這是虛構生活安排，沒有提供未授權影片。',{joinFan:true,interest:5,wellbeing:3},0,3),
      {...option('meet','去東京見虛構飯友','非 AKB48 官方活動、沒有成員出席或門票保證。費用為抽象生活單位。',{meetup:true,friend:true,joinFan:true},20+travelTier(s.residence)*18,4+travelTier(s.residence)*2,s.residence.country!=='JP'?3:travelTier(s.residence)>=3?2:1), minEnergy:65},
      option('rest','今次不新增安排','保留目前關注狀態，沒有新增花費或記憶；日後仍可再選。',{}),
      option('pause','先把時間還給其他生活','可以淡出，也可以在下一次接觸後回來。',{pauseFan:true,energy:7,wellbeing:3})].filter(c=>years(s)>=18||c.id!=='meet')})},
  {id:'move',cooldown:48,eligible:s=>years(s)>=20,chance:()=>0.025,build:s=>({
    title:'住處與工作，要不要重新安排？',text:hasGeneration(s.version)?'你把兩個地址的回程和開支寫下來。可以搬，也可以留下。':'先在日本國內試試另一種生活環境。出生地會保留；跨國移居與簽證條件尚未實作。',causes:[`現居 ${placeName(s.residence)}`],choices:[
      ...(hasGeneration(s.version)?relocationChoices(s):s.residence.country==='JP'?[option('relocate','搬到另一個都道府縣','需 100 生活單位及安排時間；搬遷後交通負擔與生活費重新計算。',{relocate:true},100,8)]:[]),
      option('rest','繼續在這裡生活','地域不會限制你只能有一種工作或興趣。',{wellbeing:2})]})},
  {id:'practice',cooldown:12,eligible:s=>years(s)>=6,build:s=>{
    const pool=[...domainKeys], available:Domain[]=[];
    while(available.length<4) {
      const weights=Object.fromEntries(pool.map(d=>[d,1+(s.residence.urbanicity==='rural'&&['craft','movement'].includes(d)?2:0)+(s.residence.urbanicity==='urban'&&['music','digital'].includes(d)?1:0)+(d==='digital'&&s.origin.family.mediaAccess?1:0)]));
      const next=weighted<Domain>(s.rng,'growth.opportunities',weights as Record<Domain,number>);available.push(next);pool.splice(pool.indexOf(next),1);
    }
    return {title:years(s)<18?'慢慢發現自己喜歡甚麼':'生活裡，還想留時間做甚麼？',
      text:years(s)<18?'學校、家人與周圍的人帶來幾種接觸。試過才會形成興趣；反覆練習才有強項，之後也可以改變。':'工作以外仍有學習空間。舊興趣可以淡一點，新興趣也可以開始。',
      causes:[`家庭支援 ${household(s).support}`,`目前可用時間 ${s.freeHours}`,`日常支援安排 ${s.health.supportPlan?'已有':'未有'}`],choices:[
        ...available.map(d=>option(d,`試試${DOMAINS[d]}`,`累積${DOMAINS[d]}興趣及練習經驗；進度受家庭支援、時間與體力影響。`,{practice:d,wellbeing:2},0,4)),
        option('friend','和身邊的人聊聊','可能建立友情，不必每次都追求技能。',{friend:true,wellbeing:4},0,2),
        option('rest','這次先休息','不會得到固定標籤，以後還可以探索。',{energy:6,wellbeing:2})]};
  }}
];
export function ruleIds():string[] {return [...rules.map(r=>r.id),'akb_news','akb_lottery','akb_offer','akb_attendance','akb_echo','akb_project'];}
function propose(s:State):void {
  // Keep attendance and outstanding ticket results timely. An ordinary headline can wait.
  const ticketsDue = s.akb?.booking?.pool.eventMonth === s.date.slice(0, 7)
    || !!s.akb?.draws.some(draw => !draw.resolved)
    || !!(s.akb?.scheduled && s.date >= (s.akb.scheduled.resultDate ?? s.akb.scheduled.submitAt));
  if (s.annual && !ticketsDue) {
    const annual = annualDecision(s);
    if (annual) { s.pending = annual; return; }
  }
  // Imminent bookings/results and sourced encounters can interrupt generic life prompts.
  // A new work peak still gets its own response first; other life arcs remain available.
  if(!s.workload?.active||s.workload.active.reviewed||s.employment?.arrangement==='leave'){
    const akb=nextAkbPending(s);if(akb){s.pending=akb;return;}
  }
  for(const rule of rules) {
    if(!rule.eligible(s)||(s.last[rule.id]&&monthsBetween(s.last[rule.id],s.date)<rule.cooldown)) continue;
    if(rule.chance&&draw(s.rng,`event.${rule.id}`)>=rule.chance(s)) continue;
    const content=rule.build(s);s.last[rule.id]=s.date;
    s.pending={...content,id:`${rule.id}:${s.date}`,rule:rule.id,origin:'composite_fiction'};
    return;
  }
}
// Rates, tiers and durations below are explicit game assumptions, not economic/medical statistics.
function updateHousehold(s:State):void {
  const h=s.household!;
  if(h.change){
    if(s.date>=h.change.until){h.resources=h.change.previous;h.change=null;h.support=s.origin.family.support;
      log(s,'life','上一段家庭資源變動告一段落，預算可以重新檢視。',['九個月抽象變動；不是現實家庭必定復原'],[],s.date,'mixed');}
    return;
  }
  if(age(s)<6||draw(s.rng,'household.change')>=0.003)return;
  const tiers=['limited','steady','comfortable'] as const, before=tiers.indexOf(h.resources);
  const next=before===0?1:before===2?1:draw(s.rng,'household.direction')<0.5?0:2;
  h.change={previous:h.resources,until:addMonths(s.date,9)};h.resources=tiers[next];
  h.support=clamp(s.origin.family.support+(next-before)*20);
  log(s,'life',next>before?'家裡可運用的資源這陣子多了一點。':'家裡這陣子需要收緊預算。',['家庭資源變動；機率、幅度及九個月期間均為遊戲假設'],[],s.date,next>before?'positive':'negative');
}
function familyCultureAvailable(s:State):boolean {
  return s.date>=AKB_START&&(s.residence.country==='JP'||(s.date>=FAMILY_CULTURE_RULES.overseasReferenceStart&&(s.origin.family.mediaAccess||s.skills.language>=4)));
}
function updateFamilyCulture(s:State):void {
  const culture=s.familyCulture!;
  if(s.date<AKB_START)return;
  if(culture.lastChanged&&monthsBetween(culture.lastChanged,s.date)<FAMILY_CULTURE_RULES.minimumPhaseMonths)return;
  if(culture.akbInterest){
    if(draw(s.rng,'family.culture.pause')>=FAMILY_CULTURE_RULES.pauseMonthlyChance)return;
    culture.akbInterest=false;culture.lastChanged=s.date;culture.pauses=(culture.pauses??0)+1;
    log(s,'life','家人最近把時間留給其他生活，暫時少了關注 AKB48。一起留下的印象仍在；你可以保留自己的喜好與參與。',['虛構家人自身興趣變化；不更改孩子意願、資源、關係或童年印象；機率及最短階段為遊戲假設']);
    return;
  }
  if(!familyCultureAvailable(s))return;
  if(culture.knownSince){
    if(draw(s.rng,'family.culture.return')>=FAMILY_CULTURE_RULES.returnMonthlyChance)return;
    culture.akbInterest=true;culture.lastChanged=s.date;culture.returns=(culture.returns??0)+1;
    log(s,'life','家人最近又開始關注 AKB48。是否想一起了解、是否參與，仍然可以各自選擇。',['虛構家人重新接觸；不自動啟用孩子參與、不重設童年印象；機率及最短階段為遊戲假設']);
    return;
  }
  if(draw(s.rng,'family.culture.later')>=FAMILY_CULTURE_RULES.laterMonthlyChance)return;
  culture.akbInterest=true;culture.knownSince=s.date;culture.lastChanged=s.date;
  log(s,'life','家裡有人最近開始關注 AKB48。家人的新興趣不會替你決定是否喜歡。',['虛構家庭變化；機率及海外參考時間為遊戲假設，非歷史曝光統計']);
}
function progressStudentWork(s:State,fullMonth:boolean):void {
  const w=s.studentWork!;
  if(s.education!=='college'){
    if(w.planned)log(s,'life',`這段進修告一段落，原本的在學兼職安排亦結束。共參與 ${w.monthsWorked} 個月份、兼職收入 ${w.totalEarned}；下一份工作仍要另外選擇。`,['學習階段結束，不自動分配全職工作']);
    w.planned=false;w.lastReview='none';return;
  }
  if(!w.planned||!fullMonth){w.lastReview='none';return;}
  const status=s.energy<STUDENT_WORK_RULES.minEnergy?'energy':s.freeHours<STUDENT_WORK_RULES.hours?'time':'worked',previous=w.lastReview;
  w.lastReview=status;
  if(status!=='worked'){
    if(status!==previous)log(s,'life',`兼職這個月先暫停：${status==='energy'?'需要休息':'未能留出足夠時間'}。沒有兼職收入或工時，學業與已賺收入保留。`,['下個完整月份再檢查，不強迫休學；兼職條件為遊戲假設'],[],s.date,'mixed');
    return;
  }
  w.hoursUsed=STUDENT_WORK_RULES.hours;w.incomeEarned=STUDENT_WORK_RULES.income;w.monthsWorked++;w.totalEarned+=STUDENT_WORK_RULES.income;
  s.energy=clamp(s.energy-STUDENT_WORK_RULES.energy);
  if(previous!=='worked')log(s,'life',previous==='none'?'這個月開始參與在學兼職。收入和時間，都要放回日常預算裡。':'這個月時間和體力容許，原本的兼職安排可以再參與。',[`收入 ${STUDENT_WORK_RULES.income}；時間 ${STUDENT_WORK_RULES.hours}；體力 ${STUDENT_WORK_RULES.energy}，均為遊戲假設`],[],s.date,'mixed');
}
function progressLearning(s:State,fullMonth:boolean):void {
  const c=s.learning;if(!c||!fullMonth)return;
  const status=s.energy<20?'energy':s.freeHours<4?'time':s.debt>0||s.savings<s.livingCost+2?'money':'active';
  if(status!==c.status){log(s,'life',status==='active'?'時間、體力和預算容許，之前的進修繼續。':`進修暫停：${{money:'先預留基本生活費',time:'這個月沒有足夠時間',energy:'這陣子需要休息',active:''}[status]}。已學到的能力保留。`,['未進度月份不扣費；不為課程新增債務'],[],s.date,status==='active'?'positive':'mixed');c.status=status;}
  if(status!=='active')return;
  s.savings-=2;s.freeHours-=4;s.learningHours=4;s.energy=clamp(s.energy-2);c.completed++;s.skills[c.domain]=clamp(s.skills[c.domain]+1);
  if(c.completed===6){s.skills[c.domain]=clamp(s.skills[c.domain]+2);log(s,'life',`完成六個可持續參與的${DOMAINS[c.domain]}進修月份。能力逐步累積，工作仍須另作選擇。`,['每月費用 2／時間 4；完成加 2；全為遊戲假設'],[],s.date,'positive');s.learning=null;}
}
function updateWorkload(s:State,fullMonth:boolean):void {
  const w=s.workload!;
  if(w.active&&(w.active.job!==s.job||s.date>=w.active.until)){
    log(s,'life','這段短期工作高峰告一段落，額外負擔不再繼續。',['只移除額外負擔；不直接回滿體力、治癒或重開已停止安排'],[],s.date,'neutral');w.active=null;w.lastEndedAt=s.date;
  }
  if(!fullMonth)return;
  if(w.active?.nextShared){w.active.shared=true;w.active.nextShared=false;log(s,'life','這個月起，按已商量的分攤／延期安排工作。',[`額外負擔 ${WORKLOAD_RULES.sharedHours} 小時／${WORKLOAD_RULES.sharedEnergy} 體力；收入不變；不退上月時間`],[],s.date,'neutral');}
  if(w.active||!s.job||s.employment?.arrangement==='leave'||!s.workplace||monthsBetween(s.workplace.startedAt,s.date)<WORKLOAD_RULES.minimumTenureMonths)return;
  if(w.lastEndedAt&&monthsBetween(w.lastEndedAt,s.date)<WORKLOAD_RULES.cooldownMonths)return;
  if(draw(s.rng,'workload.start')>=WORKLOAD_RULES.chance)return;
  w.active=startWorkPeak(s.rng,s.job,s.date,addMonths(s.date,WORKLOAD_RULES.months));w.episodes++;
  log(s,'life',`這陣子${workloadLabel(w.active)}，時間和體力要重新分配。`,[`至 ${w.active.until} 前，原定額外 ${WORKLOAD_RULES.hours} 小時／${WORKLOAD_RULES.energy} 體力；沒有額外薪酬保證；全為遊戲假設`],[],s.date,'mixed');
}
// A dated trip may be the first playable day of the incoming roster. Open that
// month's time and health budget once; wages still settle on the regular payday.
function prepareMonthlyAvailability(s:State,complete:boolean):void {
  const a=age(s);
  if(s.health.temporaryUntil&&s.date>=s.health.temporaryUntil){s.health.temporaryUntil=null;log(s,'health','上次短期不適的生活調整告一段落。',['簡化生活狀態，非病程預測'],[],s.date,'positive');}
  if(a>=6&&draw(s.rng,'health.minor')<0.012&&!s.health.temporaryUntil){
    s.health.temporaryUntil=addMonths(s.date,2);s.energy=Math.max(20,s.energy-12);
    log(s,'health',s.config.healthStories?'短期不適讓你這陣子放慢步伐；可用時間減少。':'這陣子需要減少安排。',['隨機生活變化；機率為設計假設'],[],s.date,'negative');
  }
  if(heavyStoriesAllowed(s)&&a>=6&&!s.health.supportNeeds&&draw(s.rng,'health.longterm')<0.0007){
    s.health.supportNeeds=true;s.health.capacity=65;s.health.supportPlan=false;
    log(s,'health','你開始有持續的健康支援需要。工作與日常安排需要重新考量；未來仍有多種可能。',['虛構事件；非真實疾病風險或醫療建議'],[],s.date,'negative');
  }
  if(s.workplace&&s.job&&complete){
    const w=s.workplace;
    if(w.next){w.advance=w.next==='advance';w.next=null;log(s,'life',w.advance?'這個月起按已商量的預早班表安排。':'這個月起返回原有排班方式。',['不退上月已用時間／空檔；薪酬不變'],[],s.date,'neutral');}
    if(monthsBetween(w.reviewedAt,s.date)>=WORKPLACE_RULES.policyMonths&&reviewWorkplace(w,s.config.seed,s.date))log(s,'life','同一份工作，職場可協商排班的空間有了變化。',[workplaceLabel(w),'已同意的預早排班不會自動撤回'],[],s.date,'neutral');
  }
  updateWorkload(s,complete);
}

function month(s:State):true|void {
  if(s.annual)captureAnnualHistory(s);
  const from=s.akb?.monthAdvanceFrom??s.date,fullMonth=s.akb?.monthAdvanceUntil??addMonths(from,1),ticketResultDate=s.akb?.scheduled?.resultDate;
  const cursor=s.date;
  const fanDay=fanCheckpoint(s,cursor,fullMonth);
  const bookedDay=personalBookingDay(s);
  const tripDay=bookedDay && bookedDay>cursor && bookedDay<fullMonth ? bookedDay : undefined;
  const drawDay=ticketResultDate && ticketResultDate>(s.annual?cursor:from) && ticketResultDate<fullMonth ? ticketResultDate : undefined;
  const stopDay=[fanDay,tripDay,drawDay].filter((d):d is string=>!!d).sort()[0];
  if(stopDay && s.akb){
    s.akb.monthAdvanceFrom??=from;
    s.akb.monthAdvanceUntil??=fullMonth;
    s.date=stopDay;
    if(stopDay===tripDay && from.slice(0,7)!==stopDay.slice(0,7) && !s.rosterBudgetUntil){
      s.rosterBudgetUntil=fullMonth;
      s.learningHours=0;
      s.studentWork!.hoursUsed=0;
      prepareMonthlyAvailability(s,true);
      refresh(s);
    }
    if(stopDay===drawDay || stopDay===tripDay)s.pending=nextAkbPending(s);
    if(stopDay===fanDay)settleFanReservation(s,cursor);
    if(stopDay===fanDay || s.pending)return true;
    if(fanDay){
      s.date=fanDay;
      settleFanReservation(s,cursor);
      return true;
    }
    s.date=s.annual?cursor:from;
  }
  const openedBudget=!!s.rosterBudgetUntil;
  const budget=openedBudget?resources(s):undefined;
  const spentHours=budget?Math.max(0,budget.hours-(s.learningHours??0)-s.freeHours):0;
  const spentLeave=budget?Math.max(0,budget.leave-s.leave):0;
  if(openedBudget)delete s.rosterBudgetUntil;
  s.learningHours=0;s.studentWork!.hoursUsed=0;s.studentWork!.incomeEarned=0;
  s.date=fullMonth>SIMULATION_END?SIMULATION_END:fullMonth;
  if(s.akb){s.akb.monthAdvanceFrom=undefined;s.akb.monthAdvanceUntil=undefined;}
  const a=age(s),oldAge=Math.floor(monthsBetween(s.origin.birthDate,from)/12);
  updateHousehold(s);
  updateFamilyCulture(s);
  if(a!==oldAge){
    if(a===6){s.education='school';log(s,'life','開始接觸學校生活。興趣與能力仍等待一次次嘗試。');}
    if(a===12){s.education='secondary';log(s,'life','進入新的學習階段。你仍可改變興趣和方向。');}
    if(a===18){s.savings+=household(s).resources==='comfortable'?240:household(s).resources==='steady'?100:30;log(s,'life','開始獨立安排生活。家裡能提供的起步資源不同，並不決定以後的結局。',[`家庭資源 ${household(s).resources}`]);}
    if(a>=6&&a<18){s.savings+=household(s).resources==='comfortable'?18:household(s).resources==='steady'?10:4;}
  }
  if(s.education==='college'&&s.last.college&&monthsBetween(s.last.college,s.date)>=24){s.education='work_path';log(s,'life',`完成這一段進修。選擇下一份工作仍取決於能力、體力與自己的方向。${s.studentWork!.monthsWorked?`這段在學兼職共參與 ${s.studentWork!.monthsWorked} 個月份，收入合計 ${s.studentWork!.totalEarned}。`:''}`);}
  if (!openedBudget) prepareMonthlyAvailability(s,s.date===fullMonth);
  refresh(s);
  progressStudentWork(s,s.date===fullMonth);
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
  if(s.date===fullMonth){const factor=s.employment?.arrangement==='leave'?0:s.employment?.arrangement==='reduced'?0.6:1;s.energy=clamp(s.energy-workloadEnergy(s.workload?.active,s.job)*factor);}
  progressLearning(s, s.date===fullMonth);
  const effort=(s.job?JOBS[s.job].effort:0)*(s.employment?.arrangement==='leave'?0:s.employment?.arrangement==='reduced'?0.6:1);
  const strain=s.health.supportNeeds&&!s.health.supportPlan?6:0;
  s.energy=Math.min(s.health.capacity+(s.health.supportPlan?20:0),clamp(s.energy+8-effort/5-strain-(s.health.temporaryUntil?5:0)));
  s.wellbeing=clamp(s.wellbeing+(s.debt>0?-0.4:0.1));
  // Settle the entire last unpaid month before exposing the return arrangement.
  if(s.employment?.arrangement==='leave'&&s.employment.until&&s.date>=s.employment.until){s.employment={arrangement:'reduced',until:null};refresh(s);log(s,'life','短暫停工告一段落，以減時安排逐步返回工作。健康支援需要仍然保留。',['三個月無工資已結算；下期起按減時收入。虛構協商結果；非僱傭權利保證'],[],s.date,'mixed');}
  for(const f of s.friends){if(draw(s.rng,`npc.${f.id}`)<0.06){f.ownCare=Math.floor(draw(s.rng,`npc.${f.id}.care`)*10);f.available=f.ownCare<6 && (!f.home || f.home===experienceHome(s));}}
  for(const due of s.delayed.filter(d=>d.due<=s.date)) {s.skills[due.domain]+=6;log(s,'life','之前安排的實務練習累積了經驗。可以重新考慮職涯。',[`安排 ${due.id} → 半年後完成`]);}
  s.delayed=s.delayed.filter(d=>d.due>s.date);
  for(const fact of factsBetween(from,s.date)) log(s,'world',fact.text,[`公開資料日期 ${fact.available}；實際／預定事件日期 ${fact.date}`],fact.sourceIds,fact.available);
  recordAkbWorld(s,from);
  if (s.annual) {
    annualMilestone(s);
    if(s.ended)return;
    advanceFanLife(s, from);
    s.income = resources(s).income;
    if(hasFanPaths(s.version))observeSharedFan(s);
    observeEveryday(s);
  }
  if(openedBudget){
    s.freeHours=Math.max(0,s.freeHours-spentHours);
    s.leave=Math.max(0,s.leave-spentLeave);
  }
  if (s.date === SIMULATION_END) {
    recordDecemberReflection(s);
    s.ended = true;
    log(s, 'life', '2026年的最後一天到了。翻開你的人生手帳，看看哪些人和時刻留了下來。');
    return;
  }
  propose(s);
}
function choose(s:State,id:string):void {
  const p=s.pending;if(!p) throw new Error('目前沒有待選擇事件');
  const c=p.choices.find(x=>x.id===id);if(!c) throw new Error('不存在的選項');
  const reason=choiceReason(s,c);if(reason)throw new Error(reason);
  if(id==='akb-ignore' && p.akb)recordEncounter(s,'pass',p.title);
  const usedHours=Math.max(0,resources(s).hours-(s.learningHours??0)-s.freeHours),usedLeave=Math.max(0,resources(s).leave-s.leave);
  s.savings-=c.cost;s.freeHours-=c.time;s.leave-=c.leave;
  const e=c.effect;
  if(p.rule==='workload_review'&&s.workload?.active){
    const peak=s.workload.active;peak.reviewed=true;
    if(e.peak==='request'){
      if(peak.support==='available'){peak.nextShared=true;peak.response='accepted';}
      else{peak.response='declined';log(s,'life','這次分攤／延後工作未獲同意。原定期限仍保留，其他生活可再另作安排。',['沒有罰款或額外扣薪；不自動退出課程或粉絲活動'],[],s.date,'neutral');}
    }else peak.response=e.arrangement==='reduced'?'reduced':e.cancelLearning?'stopped_learning':'kept';
  }
  if(e.schoolTopic){s.schoolCircle!.seenTopics.push(e.schoolTopic);s.schoolCircle!.encounters++;}
  if(e.studentWork!==undefined)s.studentWork!.planned=e.studentWork;
  if(e.familyExposure){
    const culture=s.familyCulture!;culture.lastResponse=e.familyExposure;
    if(e.familyExposure==='share'){
      culture.sharedMoments++;if(age(s)<18)culture.childhoodImpressions++;
      s.fan.aware=true;s.fan.encounters++;s.fan.interest=clamp(s.fan.interest+3);s.interests.music=clamp(s.interests.music+2);
      log(s,'life',age(s)<18?'這段家庭交流留下了童年印象。知道這個名字，還不等於決定成為粉絲。':'你再次聽家人介紹。是否重新參與追星，仍要由你另外選擇。',['家庭印象／孩子意願分開；不自動啟用粉絲參與']);
    }
  }
  if(e.practice){
    const support=household(s).support+(s.health.supportPlan?15:0);
    const gain=Math.max(1,Math.round((1+support/40)*(s.energy/100)));
    s.skills[e.practice]=clamp(s.skills[e.practice]+gain);s.interests[e.practice]=clamp(s.interests[e.practice]+5+Math.floor(draw(s.rng,'growth.enjoyment')*6));
    s.energy=clamp(s.energy-3);
  }
  if(e.career){if(s.annual && hasGeneration(s.version))s.annual.entryMarket=careerMarket(s).offers<3?'tight':'usual';if(s.workload?.active){s.workload.active=null;s.workload.lastEndedAt=s.date;log(s,'life','離開原工作後，原職場的短期高峰不帶到下一份工作。');}s.employment={arrangement:'standard',until:null};s.job=e.career;s.education='work_path';s.last.career=s.date;s.workplace=workplaceOffer(s.config.seed,s.date,e.career);s.last.workplace_review=s.date;}
  if(e.study){if(s.workload?.active){s.workload.active=null;s.workload.lastEndedAt=s.date;}s.workplace=null;s.job=null;s.education='college';s.last.college=s.date;}
  if(e.roster&&s.workplace){
    const w=s.workplace;
    if(e.roster==='original'){w.next='original';w.lastRequest='withdrawn';}
    else if(w.negotiation==='open'){w.next='advance';w.lastRequest='accepted';}
    else {w.lastRequest='declined';log(s,'life','這次預早確認班表的商量未獲同意。你可以維持現況、之後再檢視或尋找別的工作。',['沒有罰款或減薪；不自動改變粉絲參與'],[],s.date,'neutral');}
  }
  if(e.support){s.health.supportPlan=true;}
  if(e.training){s.learning={domain:s.learningFocus??'craft',completed:0,status:'active'};}
  if(e.cancelLearning)s.learning=null;
  if(e.contribution!==undefined)s.household!.contribution=e.contribution;
  if(e.arrangement)s.employment={arrangement:e.arrangement,until:e.arrangement==='leave'?addMonths(s.date,3):null};
  if(e.careLoad)household(s).careLoad=Math.max(0,household(s).careLoad+e.careLoad);
  if(e.interest){s.fan.aware=true;s.fan.interest=clamp(s.fan.interest+e.interest);s.fan.encounters++;}
  if(e.joinFan){s.fan.active=true;s.fan.memories++;}
  if(e.pauseFan){s.fan.active=false;s.fan.interest=Math.max(0,s.fan.interest-3);}
  if(e.friend){
    if(!s.friends.length || s.friends.every(f=>f.home))s.friends.unshift({id:'friend-1',name:hasGeneration(s.version)?fictionalName(s,'friend-1'):'澄（虛構）',closeness:10,available:true,ownCare:0});
    else {const f=s.friends[0];f.closeness=clamp(f.closeness+(f.available?5:1));if(!f.available && !(hasStoryJournal(s.version) && s.annual && !e.meetup))log(s,'life','澄忙著自己的生活，暫時只能簡短回覆。友情仍然保留。');}
  }
  if(e.meetup){
    const f=s.friends[0];if(f.available){log(s,'life','你完成旅程，與虛構飯友見了面。這不是 AKB48 官方活動，也沒有成員互動。');s.fan.memories++;}
    else log(s,'life','行程已花時間和旅費，但飯友臨時有自己的責任，未能如約見面。');
  }
  if(e.destination)s.residence=structuredClone(e.destination);
  if(e.relocate){const choices=Array.from({length:47},(_,i)=>`JP-${String(i+1).padStart(2,'0')}`).filter(p=>p!==s.residence.prefecture);
    s.residence=generatePlace(s.rng,'conservative','JP',choices[Math.floor(draw(s.rng,'life.move')*choices.length)],{},'life.move');}
  if(e.relocate || e.destination){
    for(const f of s.friends)if(f.home)f.available=f.home===experienceHome(s) && f.ownCare<6;
    log(s,'life',`你搬到${placeName(s.residence)}。出生地仍然保留。`);}
  s.energy=Math.min(s.health.capacity+(s.health.supportPlan?20:0),clamp(s.energy+(e.energy??0)));s.wellbeing=clamp(s.wellbeing+(e.wellbeing??0));
  const improves=!!(e.peak||e.roster||e.studentWork!==undefined||e.practice||e.friend||e.support||e.training||(e.wellbeing??0)>0||(e.energy??0)>0||e.career||e.arrangement||e.contribution||(e.akb?.type==='react'&&(e.akb.response==='local-attend'||e.akb.response==='local-check'||e.akb.response==='local-plan')));
  const tradeoff=!!e.peak||!!e.roster||e.studentWork!==undefined||c.cost>0||(e.careLoad??0)>0||!!e.career||!!e.arrangement||!!e.contribution;
  log(s,'choice',`${p.title} → ${c.label}`,p.causes.concat([`花費 ${c.cost}；時間 ${c.time}；空檔 ${c.leave}`]),e.schoolTopic?(schoolTopic(e.schoolTopic)?.source_ids??[]):[],s.date,improves?(tradeoff?'mixed':'positive'):tradeoff?'negative':'neutral');
  const followup=applyAkbAction(s,c);
  const hoursBeforeStory=s.freeHours,leaveBeforeStory=s.leave;
  if (s.annual) {
    if(p.rule==='akb_news'||p.rule==='akb_echo'||p.rule==='akb_project')s.last.personalHeadline=s.date;
    resolveAnnualDecision(s,id);
    if(!reflectContextualChoice(s,c,p))reflectLifeChoice(s,c,p);
    observeFanChoice(s,c);
  }
  s.pending=followup;
  // Recompute schedule/cost after changes, but do not replenish spent time or leave in the same month.
  const spentHours=usedHours+c.time+Math.max(0,hoursBeforeStory-s.freeHours),spentLeave=usedLeave+c.leave+Math.max(0,leaveBeforeStory-s.leave);refresh(s);s.freeHours=Math.max(0,s.freeHours-spentHours);s.leave=Math.max(0,s.leave-spentLeave);
  const scheduledAkbDate=s.akb?.scheduled?.resultDate??s.akb?.scheduled?.submitAt;
  if(!s.pending&&(s.akb?.booking?.pool.eventMonth===s.date.slice(0,7)||(scheduledAkbDate&&s.date>=scheduledAkbDate)))s.pending=nextAkbPending(s);
}
function finishCommand(next:Session,input:Command):Session {
  const s=next.state;
  const cd=s.annual && s.pending?.choices.find(choice=>choice.id==='akb-buy');
  if(cd){
    cd.cost=0.8;
    cd.description='買普通版帶回家聽。想多買幾張，可以再看預算；握手會要另選合資格版本。';
  }
  if(hasFanPaths(s.version) && !s.ended)observeSharedFan(s);
  observeEveryday(s);
  next.commands.push(structuredClone(input));
  return next;
}
export function command(session:Session,input:Command):Session {
  if(input.type==='continueRememberedYears'){
    if(session.state.version!==JOURNAL_147_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_148_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueLightYears'){
    if(session.state.version!==JOURNAL_146_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_147_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continuePairedYears'){
    if(session.state.version!==JOURNAL_145_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_146_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueAppointmentPages'){
    if(session.state.version!==JOURNAL_144_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_145_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueResponsePages'){
    if(session.state.version!==JOURNAL_143_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_144_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueChoicePages'){
    if(session.state.version!==JOURNAL_142_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_143_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueErrandPages'){
    if(session.state.version!==JOURNAL_141_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_142_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueLaterPages'){
    if(session.state.version!==JOURNAL_140_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_141_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continuePersonalScenes'){
    if(session.state.version!==JOURNAL_139_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_140_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueLostShifts'){
    if(session.state.version!==JOURNAL_138_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_139_VERSION;
    resumeLostShifts(next.state);
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueOldFriends'){
    if(session.state.version!==JOURNAL_137_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);next.state.version=JOURNAL_138_VERSION;next.commands.push(input);return next;
  }
  if(input.type==='continueAttachments'){
    if(session.state.version!==JOURNAL_136_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);next.state.version=JOURNAL_137_VERSION;next.commands.push(input);return next;
  }
  if(input.type==='continueRegions'){
    if(session.state.version!==JOURNAL_135_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);next.state.version=JOURNAL_136_VERSION;next.commands.push(input);return next;
  }
  if(input.type==='continueGeneration'){
    if(session.state.version!==JOURNAL_134_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);next.state.version=JOURNAL_135_VERSION;next.commands.push(input);return next;
  }
  if(input.type==='continueSupper'){
    if(session.state.version!==JOURNAL_133_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);next.state.version=JOURNAL_134_VERSION;next.commands.push(input);return next;
  }
  if(input.type==='continueCrossings'){
    if(session.state.version!==JOURNAL_132_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);next.state.version=JOURNAL_133_VERSION;next.commands.push(input);return next;
  }
  if(input.type==='continueExperiences'){
    if(session.state.version!==JOURNAL_131_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_132_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='visitExperience'){
    if(session.state.pending || session.state.ended)throw new Error('請先回應眼前的選擇。');
    const page=experienceDecision(session.state,input.id);
    if(!page)throw new Error('這個邀約現在未有出現。');
    const next=structuredClone(session);
    next.state.pending=page;
    return finishCommand(next,input);
  }
  if(input.type==='allowHeavyHealth'){
    const s=session.state;
    if(!s.annual || !hasEveryday(s.version) || s.ended || heavyStoriesAllowed(s))throw new Error('此時不能變更健康故事設定');
    const next=structuredClone(session);
    next.state.annual!.heavyHealthConsent=true;
    return finishCommand(next,input);
  }
  if(input.type==='visitGift'){
    if(session.state.pending || session.state.ended)throw new Error('請先回應眼前的選擇');
    const pending=giftDecision(session.state,input.person);
    if(!pending)throw new Error('現在未有這個相聚的機會');
    const next=structuredClone(session);
    next.state.pending=pending;
    return finishCommand(next,input);
  }
  if(input.type==='visitFanPath'){
    const s=session.state;
    if(s.pending || s.ended || !hasFanPaths(s.version))throw new Error('請先完成眼前的選擇');
    const pending=fanPathDecision(s,input.id);
    if(!pending)throw new Error('現時沒有這個邀約');
    const next=structuredClone(session);
    next.state.pending=pending;
    return finishCommand(next,input);
  }
  if(input.type==='continueStory'){
    if(session.state.version!==JOURNAL_126_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_127_VERSION;
    enablePersonalHistory(next.state);
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueYears'){
    if(session.state.version!==JOURNAL_127_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_128_VERSION;
    resumeAnnualThreads(next.state);
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueOrigins'){
    if(session.state.version!==JOURNAL_128_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_129_VERSION;
    next.commands.push(input);
    return next;
  }
  if(input.type==='continueEveryday'){
    if(session.state.version!==JOURNAL_130_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_131_VERSION;
    next.state.annual!.heavyHealthConsent=false;
    const pendingPath=next.state.pending?.id;
    if(pendingPath==='fanpath:F09')next.state.pending=fanPathDecision(next.state,'F09');
    if(pendingPath && ['fanpath:F06','fanpath:F07','fanpath:F08'].includes(pendingPath)){
      const previous=next.state.annual!.fanPaths?.records[pendingPath.slice(8) as 'F06'|'F07'|'F08'];
      if(!previous?.entered)next.state.pending=null;
    }

    return finishCommand(next,input);
  }
  if(input.type==='continueFanPaths'){
    if(session.state.version!==JOURNAL_129_VERSION || !session.state.annual || session.state.ended)throw new Error('這份手帳不能在此頁接續新版');
    const next=structuredClone(session);
    next.state.version=JOURNAL_130_VERSION;
    return finishCommand(next,input);
  }
  if(input.type==='beginJournal'||input.type==='fanAction'){
    if(!hasStoryJournal(session.state.version) && session.state.version!==JOURNAL_126_VERSION)throw new Error('這份存檔使用舊版人生規則');
    if(session.state.ended)throw new Error('已到資料截止日，可以重播或開始另一個人生');
    const next=structuredClone(session);
    if(input.type==='beginJournal'){
      if(next.state.annual)throw new Error('這段人生已開始逐年記錄');
      beginAnnualLife(next.state);
    }else{
      if(!next.state.annual)throw new Error('請先開始這段人生');
      applyFanAction(next.state,input.id);
    }
    return finishCommand(next,input);
  }
  if(session.state.version===PREVIOUS_GROWTH_124_ENGINE_VERSION)return v124.command(session as v124.Session,input as v124.Command);
  if(session.state.version===PREVIOUS_GROWTH_123_ENGINE_VERSION)return v123.command(session as v123.Session,input as v123.Command);
  if(session.state.version===PREVIOUS_GROWTH_122_ENGINE_VERSION)return v122.command(session as v122.Session,input as v122.Command);
  if(session.state.version===PREVIOUS_GROWTH_121_ENGINE_VERSION)return v121.command(session as v121.Session,input as v121.Command);
  if(session.state.version===PREVIOUS_GROWTH_120_ENGINE_VERSION)return v120.command(session as v120.Session,input as v120.Command);
  if(session.state.version===PREVIOUS_GROWTH_119_ENGINE_VERSION)return v119.command(session as v119.Session,input as v119.Command);
  if(session.state.version===PREVIOUS_GROWTH_118_ENGINE_VERSION)return v118.command(session as v118.Session,input as v118.Command);
  if(session.state.version===PREVIOUS_GROWTH_117_ENGINE_VERSION)return v117.command(session as v117.Session,input as v117.Command);
  if(session.state.version===PREVIOUS_GROWTH_116_ENGINE_VERSION)return v116.command(session as v116.Session,input as v116.Command);
  if(session.state.version===PREVIOUS_GROWTH_115_ENGINE_VERSION)return v115.command(session as v115.Session,input as v115.Command);
  if(session.state.version===PREVIOUS_GROWTH_114_ENGINE_VERSION)return v114.command(session as v114.Session,input as v114.Command);
  if(session.state.version===PREVIOUS_GROWTH_113_ENGINE_VERSION)return v113.command(session as v113.Session,input as v113.Command);
  if(session.state.version===PREVIOUS_GROWTH_112_ENGINE_VERSION)return v112.command(session as v112.Session,input as v112.Command);
  if(session.state.version===PREVIOUS_GROWTH_111_ENGINE_VERSION)return v111.command(session as v111.Session,input as v111.Command);
  if(session.state.version===PREVIOUS_GROWTH_110_ENGINE_VERSION)return v110.command(session as v110.Session,input as v110.Command);
  if(session.state.version===PREVIOUS_GROWTH_109_ENGINE_VERSION)return v109.command(session as v109.Session,input as v109.Command);
  if(session.state.version===PREVIOUS_GROWTH_108_ENGINE_VERSION)return v108.command(session as v108.Session,input as v108.Command);
  if(session.state.version===PREVIOUS_GROWTH_107_ENGINE_VERSION)return v107.command(session as v107.Session,input as v107.Command);
  if(session.state.version===PREVIOUS_GROWTH_106_ENGINE_VERSION)return v106.command(session as v106.Session,input as v106.Command);
  if(session.state.version===PREVIOUS_GROWTH_105_ENGINE_VERSION)return v105.command(session as v105.Session,input as v105.Command);
  if(session.state.version===PREVIOUS_GROWTH_104_ENGINE_VERSION)return v104.command(session as v104.Session,input as v104.Command);
  if(session.state.version===PREVIOUS_GROWTH_103_ENGINE_VERSION)return v103.command(session as v103.Session,input as v103.Command);
  if(session.state.version===PREVIOUS_GROWTH_102_ENGINE_VERSION)return v102.command(session as v102.Session,input as v102.Command);
  if(session.state.version===PREVIOUS_GROWTH_101_ENGINE_VERSION)return v101.command(session as v101.Session,input as v101.Command);
  if(session.state.version===PREVIOUS_GROWTH_100_ENGINE_VERSION)return v100.command(session as v100.Session,input as v100.Command);
  if(session.state.version===PREVIOUS_GROWTH_099_ENGINE_VERSION)return v99.command(session as v99.Session,input as v99.Command);
  if(session.state.version===PREVIOUS_GROWTH_098_ENGINE_VERSION)return v98.command(session as v98.Session,input as v98.Command);
  if(session.state.version===PREVIOUS_GROWTH_097_ENGINE_VERSION)return v97.command(session as v97.Session,input as v97.Command);
  if(session.state.version===PREVIOUS_GROWTH_096_ENGINE_VERSION)return v96.command(session as v96.Session,input as v96.Command);
  if(session.state.version===PREVIOUS_GROWTH_095_ENGINE_VERSION)return v95.command(session as v95.Session,input as v95.Command);
  if(session.state.version===PREVIOUS_GROWTH_094_ENGINE_VERSION)return v94.command(session as v94.Session,input as v94.Command);
  if(session.state.version===PREVIOUS_GROWTH_093_ENGINE_VERSION)return v93.command(session as v93.Session,input as v93.Command);
  if(session.state.version===PREVIOUS_GROWTH_092_ENGINE_VERSION)return v92.command(session as v92.Session,input as v92.Command);
  if(session.state.version===PREVIOUS_GROWTH_091_ENGINE_VERSION)return v91.command(session as v91.Session,input as v91.Command);
  if(session.state.version===PREVIOUS_GROWTH_090_ENGINE_VERSION)return v90.command(session as v90.Session,input as v90.Command);
  if(session.state.version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.command(session as v89.Session,input as v89.Command);
  if(session.state.version===PREVIOUS_ENGINE_VERSION)return v88.command(session as v88.Session,input as v88.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.command(session as v87.Session,input as v87.Command);if(session.state.version===PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v86.command(session as v86.Session,input as v86.Command);if(session.state.version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.command(session as v85.Session,input as v85.Command);if(session.state.version===PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.command(session as v84.Session,input as v84.Command);if(session.state.version===PREVIOUS_SIXTH_ENGINE_VERSION)return v83.command(session as v83.Session,input as v83.Command);if(session.state.version===PREVIOUS_SEVENTH_ENGINE_VERSION)return v82.command(session as v82.Session,input as v82.Command);if(session.state.version===PREVIOUS_EIGHTH_ENGINE_VERSION)return v81.command(session as v81.Session,input as v81.Command);if(session.state.version===PREVIOUS_NINTH_ENGINE_VERSION)return v80.command(session as v80.Session,input as v80.Command);if(session.state.version===PREVIOUS_TENTH_ENGINE_VERSION)return v79.command(session as v79.Session,input as v79.Command);if(session.state.version===PREVIOUS_ELEVENTH_ENGINE_VERSION)return v78.command(session as v78.Session,input as v78.Command);if(session.state.version===PREVIOUS_TWELFTH_ENGINE_VERSION)return v77.command(session as v77.Session,input as v77.Command);if(session.state.version===PREVIOUS_THIRTEENTH_ENGINE_VERSION)return v76.command(session as v76.Session,input as v76.Command);if(session.state.version===PREVIOUS_FOURTEENTH_ENGINE_VERSION)return v75.command(session as v75.Session,input as v75.Command);if(session.state.version===PREVIOUS_FIFTEENTH_ENGINE_VERSION)return v74.command(session as v74.Session,input as v74.Command);if(session.state.version===PREVIOUS_SIXTEENTH_ENGINE_VERSION)return v73.command(session as v73.Session,input as v73.Command);if(session.state.version===PREVIOUS_SEVENTEENTH_ENGINE_VERSION)return v72.command(session as v72.Session,input as v72.Command);if(session.state.version===PREVIOUS_EIGHTEENTH_ENGINE_VERSION)return v71.command(session as v71.Session,input as v71.Command);if(session.state.version===PREVIOUS_NINETEENTH_ENGINE_VERSION)return v70.command(session as v70.Session,input as v70.Command);
  if(session.state.version===PREVIOUS_TWENTIETH_ENGINE_VERSION)return v69.command(session as v69.Session,input as v69.Command);
  if(session.state.version===PREVIOUS_TWENTY_FIRST_ENGINE_VERSION)return v68.command(session as v68.Session,input as v68.Command);
  if(session.state.version===PREVIOUS_TWENTY_SECOND_ENGINE_VERSION)return v67.command(session as v67.Session,input as v67.Command);
  if(session.state.version===PREVIOUS_TWENTY_THIRD_ENGINE_VERSION)return v66.command(session as v66.Session,input as v66.Command);
  if(session.state.version===PREVIOUS_TWENTY_FOURTH_ENGINE_VERSION)return v65.command(session as v65.Session,input as v65.Command);
  if(session.state.version===PREVIOUS_TWENTY_FIFTH_ENGINE_VERSION)return v64.command(session as v64.Session,input as v64.Command);
  if(session.state.version===PREVIOUS_TWENTY_SIXTH_ENGINE_VERSION)return v63.command(session as v63.Session,input as v63.Command);
  if(session.state.version===PREVIOUS_TWENTY_SEVENTH_ENGINE_VERSION)return v62.command(session as v62.Session,input as v62.Command);
  if(session.state.version===PREVIOUS_TWENTY_EIGHTH_ENGINE_VERSION)return v61.command(session as v61.Session,input as v61.Command);
  if(session.state.version===PREVIOUS_TWENTY_NINTH_ENGINE_VERSION)return v60.command(session as v60.Session,input as v60.Command);
  if(session.state.version===PREVIOUS_THIRTIETH_ENGINE_VERSION)return v59.command(session as v59.Session,input as v59.Command);
  if(session.state.version===PREVIOUS_THIRTY_FIRST_ENGINE_VERSION)return v58.command(session as v58.Session,input as v58.Command);if(session.state.version===PREVIOUS_THIRTY_SECOND_ENGINE_VERSION)return v57.command(session as v57.Session,input as v57.Command);if(session.state.version===PREVIOUS_THIRTY_THIRD_ENGINE_VERSION)return v56.command(session as v56.Session,input as v56.Command);
  if(session.state.version===PREVIOUS_THIRTY_FOURTH_ENGINE_VERSION)return v55.command(session as v55.Session,input as v55.Command);
  if(session.state.version===PREVIOUS_THIRTY_FIFTH_ENGINE_VERSION)return v54.command(session as v54.Session,input as v54.Command);
  if(session.state.version===PREVIOUS_THIRTY_SIXTH_ENGINE_VERSION)return v53.command(session as v53.Session,input as v53.Command);
  if(session.state.version===PREVIOUS_THIRTY_SEVENTH_ENGINE_VERSION)return v52.command(session as v52.Session,input as v52.Command);
  if(session.state.version===PREVIOUS_THIRTY_EIGHTH_ENGINE_VERSION)return v51.command(session as v51.Session,input as v51.Command);
  if(session.state.version===PREVIOUS_THIRTY_NINTH_ENGINE_VERSION)return v50.command(session as v50.Session,input as v50.Command);
  if(session.state.version===PREVIOUS_FORTIETH_ENGINE_VERSION)return v49.command(session as v49.Session,input as v49.Command);
  if(session.state.version===PREVIOUS_FORTY_FIRST_ENGINE_VERSION)return v48.command(session as v48.Session,input as v48.Command);
  if(session.state.version===PREVIOUS_FORTY_SECOND_ENGINE_VERSION)return v47.command(session as v47.Session,input as v47.Command);
  if(session.state.version===PREVIOUS_FORTY_THIRD_ENGINE_VERSION)return v46.command(session as v46.Session,input as v46.Command);
  if(session.state.version===PREVIOUS_FORTY_FOURTH_ENGINE_VERSION)return v45.command(session as v45.Session,input as v45.Command);
  if(session.state.version===PREVIOUS_FORTY_FIFTH_ENGINE_VERSION)return v44.command(session as v44.Session,input as v44.Command);
  if(session.state.version===PREVIOUS_FORTY_SIXTH_ENGINE_VERSION)return v43.command(session as v43.Session,input as v43.Command);
  if(session.state.version===PREVIOUS_FORTY_SEVENTH_ENGINE_VERSION)return v42.command(session as v42.Session,input as v42.Command);
  if(session.state.version===PREVIOUS_FORTY_EIGHTH_ENGINE_VERSION)return v41.command(session as v41.Session,input as v41.Command);
  if(session.state.version===PREVIOUS_FORTY_NINTH_ENGINE_VERSION)return v40.command(session as v40.Session,input as v40.Command);
  if(session.state.version===PREVIOUS_FIFTIETH_ENGINE_VERSION)return v39.command(session as v39.Session,input as v39.Command);
  if(session.state.version===PREVIOUS_FIFTY_FIRST_ENGINE_VERSION)return v38.command(session as v38.Session,input as v38.Command);
  if(session.state.version===PREVIOUS_FIFTY_SECOND_ENGINE_VERSION)return v37.command(session as v37.Session,input as v37.Command);
  if(session.state.version===PREVIOUS_FIFTY_THIRD_ENGINE_VERSION)return v36.command(session as v36.Session,input as v36.Command);
  if(session.state.version===PREVIOUS_FIFTY_FOURTH_ENGINE_VERSION)return v35.command(session as v35.Session,input as v35.Command);
  if(session.state.version===PREVIOUS_FIFTY_FIFTH_ENGINE_VERSION)return v34.command(session as v34.Session,input as v34.Command);
  if(session.state.version===PREVIOUS_FIFTY_SIXTH_ENGINE_VERSION)return v33.command(session as v33.Session,input as v33.Command);
  if(session.state.version===PREVIOUS_FIFTY_SEVENTH_ENGINE_VERSION)return v32.command(session as v32.Session,input as v32.Command);
  if(session.state.version===PREVIOUS_FIFTY_EIGHTH_ENGINE_VERSION)return v31.command(session as v31.Session,input as v31.Command);
  if(session.state.version===PREVIOUS_FIFTY_NINTH_ENGINE_VERSION)return v30.command(session as v30.Session,input as v30.Command);
  if(session.state.version===PREVIOUS_SIXTIETH_ENGINE_VERSION)return v29.command(session as v29.Session,input as v29.Command);
  if(session.state.version===PREVIOUS_SIXTY_FIRST_ENGINE_VERSION)return v28.command(session as v28.Session,input as v28.Command);
  if(session.state.version===PREVIOUS_SIXTY_SECOND_ENGINE_VERSION)return v27.command(session as v27.Session,input as v27.Command);
  if(session.state.version===PREVIOUS_SIXTY_THIRD_ENGINE_VERSION)return v26.command(session as v26.Session,input as v26.Command);
  if(session.state.version===PREVIOUS_SIXTY_FOURTH_ENGINE_VERSION)return v25.command(session as v25.Session,input as v25.Command);
  if(session.state.version===PREVIOUS_SIXTY_FIFTH_ENGINE_VERSION)return v24.command(session as v24.Session,input as v24.Command);
  if(session.state.version===PREVIOUS_SIXTY_SIXTH_ENGINE_VERSION)return v23.command(session as v23.Session,input as v23.Command);
  if(session.state.version===PREVIOUS_SIXTY_SEVENTH_ENGINE_VERSION)return v22.command(session as v22.Session,input as v22.Command);
  if(session.state.version===PREVIOUS_SIXTY_EIGHTH_ENGINE_VERSION)return v21.command(session as v21.Session,input as v21.Command);
  if(session.state.version===PREVIOUS_SIXTY_NINTH_ENGINE_VERSION)return v20.command(session as v20.Session,input as v20.Command);
  if(session.state.version===PREVIOUS_SEVENTIETH_ENGINE_VERSION)return v19.command(session as v19.Session,input as v19.Command);
  if(session.state.version===PREVIOUS_SEVENTY_FIRST_ENGINE_VERSION)return v18.command(session as v18.Session,input as v18.Command);
  if(session.state.version===PREVIOUS_SEVENTY_SECOND_ENGINE_VERSION)return v17.command(session as v17.Session,input as v17.Command);
  if(session.state.version===PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION)return v16.command(session as v16.Session,input as v16.Command);
  if(session.state.version===PREVIOUS_SEVENTY_FOURTH_ENGINE_VERSION)return v15.command(session as v15.Session,input as v15.Command);
  if(session.state.version===PREVIOUS_SEVENTY_FIFTH_ENGINE_VERSION)return v14.command(session as v14.Session,input as v14.Command);if(session.state.version===PREVIOUS_SEVENTY_SIXTH_ENGINE_VERSION)return v13.command(session as v13.Session,input as v13.Command);
  if(session.state.version===AKB_LIFE_VERSION)return v12.command(session as v12.Session,input as v12.Command);
  if(session.state.version===AKB_ROSTER_VERSION)return v11.command(session as v11.Session,input as v11.Command);
  if(session.state.version===AKB_CALENDAR_VERSION)return v10.command(session as v10.Session,input as v10.Command);
  if(session.state.version===WORKLOAD_VERSION)return v09.command(session as v09.Session,input);
  if(session.state.version===WORKPLACE_VERSION)return v08.command(session as v08.Session,input);
  if(session.state.version===STUDENT_VERSION)return v07.command(session as v07.Session,input);
  if(session.state.version===FAMILY_CHANGE_VERSION)return v06.command(session as v06.Session,input);
  if(session.state.version===PREVIOUS_VERSION)return v05.command(session as v05.Session,input);
  if(session.state.version===CONTEXT_VERSION)return v04.command(session as v04.Session,input);
  if(session.state.version===LEGACY_VERSION){
    if(input.type==='learningFocus')throw new Error('舊版人生沒有進修方向選項；請另開新版人生');
    return v03.command(session as v03.Session,input);
  }
  if(!hasStoryJournal(session.state.version) && session.state.version!==JOURNAL_126_VERSION && session.state.version!==PREVIOUS_GROWTH_125_ENGINE_VERSION)throw new Error('未知引擎版本');
  const next=structuredClone(session),s=next.state;
  if(s.ended)throw new Error('已到資料截止日，可以重播或開始另一個人生');
  if(input.type==='careerFocus'){
    if(s.pending?.rule!=='career'||(input.sector!=='any'&&!Object.hasOwn(SECTORS,input.sector)))throw new Error('工作方向只可在職涯機會中選擇');
    s.careerFocus=input.sector;s.pending.choices=careerChoices(s);
  }
  else if(input.type==='learningFocus'){
    if(s.pending?.rule!=='career'||!Object.hasOwn(DOMAINS,input.domain))throw new Error('進修方向只可在職涯機會中選擇');
    s.learningFocus=input.domain;s.pending.choices=careerChoices(s);
  }
  else if(input.type==='choose')choose(s,input.id);
  else {
    if(!Number.isInteger(input.months)||input.months<1||input.months>1200)throw new Error('前進月份須為 1–1200');
    if(s.pending)throw new Error('請先完成目前選擇');
    for(let i=0;i<input.months&&!s.pending&&!s.ended;i++) {
      const from = s.date;
      if (month(s)) break;
      if (s.annual && fanInvitationDue(s,from)) break;
    }
  }
  return finishCommand(next,input);
}
export function birthEngineVersion(commands:Command[],version:string):string {
  let startVersion=version;
  if(hasStoryJournal(version) && commands.some(c=>c.type==='continueStory'))startVersion=JOURNAL_126_VERSION;
  else if(hasMidlifeJournal(version) && commands.some(c=>c.type==='continueYears'))startVersion=JOURNAL_127_VERSION;
  else if(hasOrigins(version) && commands.some(c=>c.type==='continueOrigins'))startVersion=JOURNAL_128_VERSION;
  else if(hasFanPaths(version) && commands.some(c=>c.type==='continueFanPaths'))startVersion=JOURNAL_129_VERSION;
  else if(hasEveryday(version) && commands.some(c=>c.type==='continueEveryday'))startVersion=JOURNAL_130_VERSION;
  else if(hasExperiences(version) && commands.some(c=>c.type==='continueExperiences'))startVersion=JOURNAL_131_VERSION;
  else if(hasCrossings(version) && commands.some(c=>c.type==='continueCrossings'))startVersion=JOURNAL_132_VERSION;
  else if(hasSupper(version) && commands.some(c=>c.type==='continueSupper'))startVersion=JOURNAL_133_VERSION;
  else if(hasGeneration(version) && commands.some(c=>c.type==='continueGeneration'))startVersion=JOURNAL_134_VERSION;
  else if(hasRegions(version) && commands.some(c=>c.type==='continueRegions'))startVersion=JOURNAL_135_VERSION;
  else if(hasAttachments(version) && commands.some(c=>c.type==='continueAttachments'))startVersion=JOURNAL_136_VERSION;
  else if(hasOldFriends(version) && commands.some(c=>c.type==='continueOldFriends'))startVersion=JOURNAL_137_VERSION;
  else if(hasLostShifts(version) && commands.some(c=>c.type==='continueLostShifts'))startVersion=JOURNAL_138_VERSION;
  else if(hasPersonalScenes(version) && commands.some(c=>c.type==='continuePersonalScenes'))startVersion=JOURNAL_139_VERSION;
  else if(hasLaterPages(version) && commands.some(c=>c.type==='continueLaterPages'))startVersion=JOURNAL_140_VERSION;
  else if(hasErrandPages(version) && commands.some(c=>c.type==='continueErrandPages'))startVersion=JOURNAL_141_VERSION;
  else if(hasChoicePages(version) && commands.some(c=>c.type==='continueChoicePages'))startVersion=JOURNAL_142_VERSION;
  else if(hasResponsePages(version) && commands.some(c=>c.type==='continueResponsePages'))startVersion=JOURNAL_143_VERSION;
  else if(hasAppointmentPages(version) && commands.some(c=>c.type==='continueAppointmentPages'))startVersion=JOURNAL_144_VERSION;
  else if(hasPairedYears(version) && commands.some(c=>c.type==='continuePairedYears'))startVersion=JOURNAL_145_VERSION;
  else if(hasLightYears(version) && commands.some(c=>c.type==='continueLightYears'))startVersion=JOURNAL_146_VERSION;
  else if(version===JOURNAL_148_VERSION && commands.some(c=>c.type==='continueRememberedYears'))startVersion=JOURNAL_147_VERSION;
  return startVersion;
}
export function replay(initial:Config,commands:Command[],version=ENGINE_VERSION):Session {
  return commands.reduce((game,step)=>command(game,step),create(initial,birthEngineVersion(commands,version)));
}


