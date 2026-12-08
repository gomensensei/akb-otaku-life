import fs from 'node:fs';

const MOMENT='ske48-jurina-exclusive-announcement-2015';
const PERSON='akb-person:d6bade0931c7';
const source='AKB15-S364',claim='AKB15-C2316';
if(!fs.existsSync('src/sim/akb-life-v83.ts')||!fs.readFileSync('src/sim/engine.ts','utf8').includes("ENGINE_VERSION = 'growth-0.84.0'"))throw new Error('Freeze .83 and activate .84 before wiring H734.');

const moments=`import {AKB_MOMENTS as V72} from './akb-moments-v72';
import type {AkbMoment} from './akb-moments-v12';
export {BEGINNER_RECORD_AWARD_NOMINATION,BEGINNER_RECORD_AWARD_RESULT,FLYING_GET_RECORD_AWARD_RESULT,RECORD_AWARD_MOMENTS} from './akb-moments-v72';

export const SKE_EXCLUSIVE_ANNOUNCEMENT='${MOMENT}';
export const SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT:AkbMoment={
  id:SKE_EXCLUSIVE_ANNOUNCEMENT,
  kind:'report',
  available:'2015-10-22',
  date:'2015-10-21',
  publiclyKnownFrom:'2015-10-22',
  title:'松井珠理奈宣布以SKE48專任方向活動：七年前的W Center回到報道中',
  text:'松井珠理奈於10月21日深夜在《AKB48のオールナイトニッポン》直播時公開宣布決定以SKE48專任方向活動。ORICON於翌日報道，並明言當時正式解除AKB48兼任的日期未定；文章同時回顧她與前田敦子在2008年《大声ダイヤモンド》擔任W Center。這是媒體對公開發言的記錄，不代表她否定AKB48，也不代表所有粉絲有同一反應。她的職涯選擇會按公開時間線發展，不受玩家取捨改寫。',
  quote:'SKE専任、SKE一本で行く',
  sources:['${source}'],
  memberIds:['${PERSON}'],
  mode:'news',
  audienceCountries:['JP'],
  exposureChance:0.24,
  availabilityNote:'2015-10-22是ORICON報道公開日；遊戲曝光權重是模擬參數，不是日本收聽率、全國到達率或實際粉絲比例。海外即時取得途徑未由本來源確認。'
};

export const AKB_MOMENTS:AkbMoment[]=[...V72,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
`;
fs.writeFileSync('src/world/akb-moments-v73.ts',moments,'utf8');

const members=`import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v42';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v42';
export * from './akb-members-v42';

const PERSON='${PERSON}';
const MOMENT='${MOMENT}';
const SOURCE_IDS=['${source}'];
const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
const member=byId.get(PERSON);
if(!member)throw new Error('H734 松井珠理奈 canonical identity missing from the shared member register.');
if(member.eventScopes?.some(scope=>scope.momentId===MOMENT))throw new Error('Duplicate H734 source-backed public activity scope.');
const scope:EventScope={momentId:MOMENT,groupLabel:'SKE48 1期',evidenceFrom:'2015-10-22',sourceIds:SOURCE_IDS,selectableThrough:'2015-10-22',identityStatus:'resolved'};
byId.set(PERSON,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={...BASE_EVENT_ROSTER_CONFIGS};
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(item=>item.id===id);
export const eventScopeFor=(item:BaseMember,momentId:string)=>item.eventScopes?.find(itemScope=>itemScope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(item=>!!eventScopeFor(item,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId],left=eventScopeFor(a,momentId)!,right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
`;
fs.writeFileSync('src/world/akb-members-v43.ts',members,'utf8');

const file='src/sim/akb-life.ts';
let life=fs.readFileSync(file,'utf8');
const put=(before,after,label)=>{if(!life.includes(before))throw new Error(`Missing ${label}`);life=life.replace(before,after);};
put("from '../world/akb-moments-v72';","from '../world/akb-moments-v73';",'active v72 moment import');
put("from '../world/akb-members-v42';","from '../world/akb-members-v43';",'active v42 member import');
put("|'oricon-annual-save'|'chocolove-follow'","|'oricon-annual-save'|'ske-exclusive-report-read'|'ske-exclusive-arc-compare'|'ske-exclusive-headline-save'|'chocolove-follow'",'typed response union');
put("const ORICON_ANNUAL_RESPONSES=new Set(['oricon-annual-read','oricon-annual-compare','oricon-annual-save']);\n","const ORICON_ANNUAL_RESPONSES=new Set(['oricon-annual-read','oricon-annual-compare','oricon-annual-save']);\nconst SKE_EXCLUSIVE_MOMENT='${MOMENT}';\nconst SKE_EXCLUSIVE_RESPONSES=new Set(['ske-exclusive-report-read','ske-exclusive-arc-compare','ske-exclusive-headline-save']);\n",'response identifiers');
put("  const priorOriconAnnual=m.id===BEGINNER_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response));\n",
  "  const priorOriconAnnual=m.id===BEGINNER_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response));\n"+
  "  const priorOogoeRelease=m.id===SKE_EXCLUSIVE_MOMENT&&s.akb!.memories.some(memory=>memory.id==='oogoe-diamond-2008'&&memory.response!=='ignore');\n"+
  "  const skeExclusiveFollowup=m.id===SKE_EXCLUSIVE_MOMENT?(priorOogoeRelease?'你曾在2008年留意《大声ダイヤモンド》；現在可以把當年的個人接觸與2015年新消息放在同一條記憶線上，兩件事沒有互相造成。':'如果你在2015年才開始接觸AKB48，這篇報道也可以是第一次認識七年前的W Center；不需要假裝自己當年已經入坑。'):'';\n",
  'optional early-fan/new-fan bridge');
put("const oriconAnnualLifeCue=(s:State)=>{",
  "const skeExclusiveLifeCue=(s:State)=>`${age(s)<18?'你當時仍在學，可把細讀安排在放學後與休息之間':s.workplace?.schedule==='rotating'?'你當時按輪班表及休息時間決定是否細讀':s.job?'你可以在工餘留一小時讀報，也可以只保存日期':'你按家庭、課業與生活安排決定花多少時間'}。這些是虛構玩家的時間取捨；遊戲沒有扣金錢，也不要求購買、請假、收聽直播或改變原有推し。`;\nconst oriconAnnualLifeCue=(s:State)=>{",
  'schedule-sensitive life cue');
put("  const oriconAnnualChoices=m.id===ORICON_2010_ANNUAL_CHART?[\n",
  "  const skeExclusiveChoices=m.id===SKE_EXCLUSIVE_MOMENT?[\n"+
  "    o('akb-ske-exclusive-report-read','細讀ORICON報道：意向公布與正式解除日期分開','花2小時整理松井珠理奈在10月21日深夜的公開宣布，以及ORICON寫明正式解除兼任日期仍未定；短句按報道歸因，不推定私人原因或飯圈共識。'+skeExclusiveLifeCue(s),{type:'react',id:m.id,response:'ske-exclusive-report-read'},0,2),\n"+
  "    o('akb-ske-exclusive-arc-compare','把2008與2015放進自己的七年時間線',priorOogoeRelease?'花1小時回望你曾留意的《大声ダイヤモンド》，再讀2015年的SKE48專任方向；這是個人追看次序，不是前者造成後者。':'花1小時由這篇2015報道第一次認識2008年的W Center背景；新飯不需要已有舊記憶，兩件事亦沒有互相造成。'+skeExclusiveLifeCue(s),{type:'react',id:m.id,response:'ske-exclusive-arc-compare'},0,1),\n"+
  "    o('akb-ske-exclusive-headline-save','只存下今天的標題，之後再決定要不要追',`花1小時保存這篇報道日期。你可以保留AKB48、SKE48或其他生活興趣，不必立刻選邊或承諾推し。${skeExclusiveLifeCue(s)}`,{type:'react',id:m.id,response:'ske-exclusive-headline-save'},0,1),\n"+
  "  ]:[];\n  const oriconAnnualChoices=m.id===ORICON_2010_ANNUAL_CHART?[\n",
  'SKE announcement choices');
put("    ...oriconAnnualChoices,\n    ...recordAwardChoices,","    ...oriconAnnualChoices,\n    ...skeExclusiveChoices,\n    ...recordAwardChoices,",'choice list wiring');
put("+akiMatsuriFollowup;","+akiMatsuriFollowup+skeExclusiveFollowup;",'conditional prior-fan callback');
put("const oriconAnnualMemoryText=ORICON_ANNUAL_RESPONSES.has(echo.response)&&echo.id===ORICON_2010_ANNUAL_CHART?",
  "const skeExclusiveMemoryText=SKE_EXCLUSIVE_RESPONSES.has(echo.response)&&echo.id===SKE_EXCLUSIVE_MOMENT?(echo.response==='ske-exclusive-arc-compare'?'你在'+echo.observed+'把2008《大声ダイヤモンド》的回顧和2015松井珠理奈公開宣布SKE48專任方向接到自己的閱讀時間線；它們是兩個時點，不是因果。':echo.response==='ske-exclusive-headline-save'?'你在'+echo.observed+'只保存了一則公開發言日期，當時仍按自己的步調決定要不要繼續看。':'你在'+echo.observed+'讀過ORICON對公開電台發言的報道；正式解除兼任日期當時仍未定，這段記憶不證明你收聽直播或出席任何活動。'):null;\n  const oriconAnnualMemoryText=ORICON_ANNUAL_RESPONSES.has(echo.response)&&echo.id===ORICON_2010_ANNUAL_CHART?",
  'dated personal-memory response');
put("??oriconAnnualMemoryText??recordAwardMemoryText","??skeExclusiveMemoryText??oriconAnnualMemoryText??recordAwardMemoryText",'memory echo dispatch');
put("ORICON_ANNUAL_RESPONSES.has(e.response)||RECORD_AWARD_RESPONSES.has(e.response)","SKE_EXCLUSIVE_RESPONSES.has(e.response)||ORICON_ANNUAL_RESPONSES.has(e.response)||RECORD_AWARD_RESPONSES.has(e.response)",'bounded interest increase');
put("    if(ORICON_ANNUAL_RESPONSES.has(e.response)&&e.id===ORICON_2010_ANNUAL_CHART){",
  "    if(SKE_EXCLUSIVE_RESPONSES.has(e.response)&&e.id===SKE_EXCLUSIVE_MOMENT){\n"+
  "      const previousOogoe=a.memories.some(memory=>memory.id==='oogoe-diamond-2008'&&memory.response!=='ignore');\n"+
  "      const bridge=previousOogoe?' 你在2008年留下過自己的單曲接觸記憶；兩則新聞前後相隔七年，不構成因果。':' 若你較晚才入坑，這篇報道可以獨立成為入口，不會補造2008年的玩家經歷。';\n"+
  "      const detail=e.response==='ske-exclusive-arc-compare'?'你把七年前單曲的W Center回顧和2015年的公開職涯方向並列':e.response==='ske-exclusive-headline-save'?'你只保存了2015-10-22這則報道的日期':'你讀過ORICON對松井珠理奈公開電台發言的報道，並記得正式解除兼任日期當時仍未定';\n"+
  `      note(s,detail+'。'+bridge+'這是你的讀報／保存記憶，不代表看過直播、出席活動、改變成員職涯或知道任何私人想法。','neutral',['${claim}','${source}：ORICON同期報道；故事中的玩家記憶屬虛構分支'],m.sources);return null;\n`+
  "    }\n    if(ORICON_ANNUAL_RESPONSES.has(e.response)&&e.id===ORICON_2010_ANNUAL_CHART){",
  'outcome and memory handler');
fs.writeFileSync(file,life,'utf8');
console.log('Created moments v73 and members v43; wired three free 2015 paths, threshold member-focus scope, and optional 2008/2015 memory bridge into active .84.');
