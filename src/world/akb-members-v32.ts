// H720: source-linked identities named in the 2018 third Draft report; not a full event cast or full candidate list.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v31';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v31';
export * from './akb-members-v31';

export const DRAFT3_RESULT_MOMENT='akb-2018-draft3-fan-representative-results';
const GROUP_LABEL='2018年第3回AKB48グループドラフト会議：報道列名的AKB身份';
const SELECTABLE_THROUGH='2026-10-23'; // Archive-choice window; not a membership/activity end date.
const RESULT_SOURCE_IDS=['AKB15-S1799'];
const CANDIDATE_SOURCE_IDS=['AKB15-S1799','AKB15-S2318'];
const CANDIDATE_IDS=new Set<string>(["akb-person:6f1dc6ea2edf","akb-person:cba459b213ea","akb-person:3c064194a64e","akb-person:dbb11db593bd","akb-person:f08afca775e3","akb-person:56812f1fb4f4","akb-person:56cae2d3441f","akb-person:98de312a1971","akb-person:7ecbe619eba0","akb-person:3103226e7f0c","akb-person:f294bb190e34","akb-person:460de4943423","akb-candidate:draft3-omori-maho","akb-person:9f2d0881f8d7","akb-candidate:draft3-yoshihashi-yuka","akb-person:6151193c1520","akb-person:02b629da2281","akb-person:2eba941fb9a5"]);
const NAMED_IDENTITIES=[
  {id:"akb-person:a19bc4e95a37",nameJa:"岡部麟"},
  {id:"akb-person:97b5f36b1e4f",nameJa:"込山榛香"},
  {id:"akb-person:dcd620ed3005",nameJa:"横山由依"},
  {id:"akb-person:bb28a665f56a",nameJa:"小嶋真子"},
  {id:"akb-person:be366f9cb57a",nameJa:"武藤十夢"},
  {id:"akb-person:47bff33f309c",nameJa:"倉野尾成美"},
  {id:"akb-person:3f9643b6390a",nameJa:"岡田奈々"},
  {id:"akb-person:6f1dc6ea2edf",nameJa:"佐藤詩識"},
  {id:"akb-person:cba459b213ea",nameJa:"本田そら"},
  {id:"akb-person:3c064194a64e",nameJa:"古川夏凪"},
  {id:"akb-person:dbb11db593bd",nameJa:"矢作萌夏"},
  {id:"akb-person:f08afca775e3",nameJa:"末永祐月"},
  {id:"akb-person:56812f1fb4f4",nameJa:"勝又彩央里"},
  {id:"akb-person:56cae2d3441f",nameJa:"小林蘭"},
  {id:"akb-person:98de312a1971",nameJa:"岡田梨奈"},
  {id:"akb-person:7ecbe619eba0",nameJa:"永野恵"},
  {id:"akb-person:3103226e7f0c",nameJa:"齋藤陽菜"},
  {id:"akb-person:f294bb190e34",nameJa:"神山莉穂"},
  {id:"akb-person:460de4943423",nameJa:"大竹ひとみ"},
  {id:"akb-candidate:draft3-omori-maho",nameJa:"大盛真歩"},
  {id:"akb-person:9f2d0881f8d7",nameJa:"石綿星南"},
  {id:"akb-candidate:draft3-yoshihashi-yuka",nameJa:"吉橋柚花"},
  {id:"akb-person:6151193c1520",nameJa:"多田京加"},
  {id:"akb-person:02b629da2281",nameJa:"蔵本美結"},
  {id:"akb-person:2eba941fb9a5",nameJa:"原澤音妃"},
] as const;

const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
for(const row of NAMED_IDENTITIES){
  const sourceIds=CANDIDATE_IDS.has(row.id)?CANDIDATE_SOURCE_IDS:RESULT_SOURCE_IDS;
  let member=byId.get(row.id);
  // Candidate IDs remain candidate IDs; only identity and this dated public event scope are asserted.
  if(!member){
    member={id:row.id,nameJa:row.nameJa,identityEvidenceFrom:'2018-01-21',sourceIds:[...sourceIds],verification:'official_public_publication',eventScopes:[]};
    byId.set(row.id,member);
  }
  if(member.nameJa!==row.nameJa)throw new Error('H720 Draft 3 public identity mismatch: '+row.id);
  if(member.eventScopes?.some(scope=>scope.momentId===DRAFT3_RESULT_MOMENT))throw new Error('Duplicate H720 Draft 3 scope: '+row.id);
  const scope:EventScope={momentId:DRAFT3_RESULT_MOMENT,groupLabel:GROUP_LABEL,evidenceFrom:'2018-01-21',sourceIds:[...sourceIds],selectableThrough:SELECTABLE_THROUGH,identityStatus:row.id.startsWith('akb-candidate:')?'candidate':'resolved'};
  byId.set(row.id,{...member,sourceIds:[...new Set([...member.sourceIds,...sourceIds])],eventScopes:[...(member.eventScopes??[]),scope]});
}

export const DRAFT3_REPORTED_MEMBER_IDS=NAMED_IDENTITIES.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={...BASE_EVENT_ROSTER_CONFIGS,[DRAFT3_RESULT_MOMENT]:{groupLabels:[GROUP_LABEL],groupSize:25,selectableThrough:SELECTABLE_THROUGH,listTitle:'第3回ドラフト報道中列出的25個AKB身份',noticeText:'這是ORICON報道具名的7位現役成員公開場面與18位AKB候補指名身份；不含未能連到canonical身份的事件級名字「北川悠理」，也不是完整出演名單、全68/72名候補清單或正式在籍名冊。指名不等於已接受或正式加入；選擇只代表玩家想了解這段公開歷史。'}};
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{const config=EVENT_ROSTER_CONFIGS[momentId];const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja')});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
