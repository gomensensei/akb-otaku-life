// H717: date-scoped public member names in the 2011 Seibu Dome Team 4 notice.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v29';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v29';
export * from './akb-members-v29';

const MOMENT='akb-2011-seibu-dome-team4-captain-and-promotions-notice';
const GROUP_LABEL='2011-07-23官方チーム4任命／正式加入公告';
const SELECTABLE_THROUGH='2026-10-23'; // Archive-choice window; not a membership or activity end date.
const SOURCE_IDS=['AKB15-S585'];
const NAMED_MEMBERS=[
  {id:'akb-person:929437455f6b',nameJa:'大場美奈'},
  {id:'akb-person:9eaa4a1b979b',nameJa:'阿部マリア'},
  {id:'akb-person:f8804114dac9',nameJa:'入山杏奈'},
] as const;

const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[
  member.id,
  {...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]},
]));

for(const row of NAMED_MEMBERS){
  const member=byId.get(row.id);
  if(!member||member.nameJa!==row.nameJa)throw new Error('H717 Team 4 member identity mismatch: '+row.id);
  if(member.eventScopes?.some(scope=>scope.momentId===MOMENT))throw new Error('Duplicate H717 Team 4 event scope: '+row.id);
  const scope:EventScope={momentId:MOMENT,groupLabel:GROUP_LABEL,evidenceFrom:'2011-07-23',sourceIds:[...SOURCE_IDS],selectableThrough:SELECTABLE_THROUGH,identityStatus:'resolved'};
  byId.set(row.id,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
}

export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>=BASE_EVENT_ROSTER_CONFIGS;
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
