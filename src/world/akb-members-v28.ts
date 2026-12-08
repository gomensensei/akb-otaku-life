// H688: one contemporaneous public-media topic; not a complete 14-member selection list.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v27';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v27';
export * from './akb-members-v27';

const ID='akb-person:6df6b6046973';
const MOMENT='akb-2007-seifuku-release-shibuya-report';
type H688Member=Omit<BaseMember,'verification'|'eventScopes'>&{verification:BaseMember['verification']|'source_limited_public_media_topic';eventScopes?:EventScope[]};
const members: H688Member[]=BASE_MEMBERS.map(member=>{
  if(member.id!==ID)return member as H688Member;
  if(member.nameJa!=='前田敦子')throw new Error('H688 source identity mismatch for 前田敦子');
  if(member.eventScopes?.some(scope=>scope.momentId===MOMENT))throw new Error('Duplicate H688 event scope for 前田敦子');
  const scope:EventScope={momentId:MOMENT,groupLabel:'2007-01-31「制服が邪魔をする」發售日澀谷街頭表演報道',evidenceFrom:'2007-02-01',sourceIds:['AKB15-S322'],selectableThrough:'2007-05-02',identityStatus:'resolved'};
  return {...member,verification:'source_limited_public_media_topic',sourceIds:[...new Set([...member.sourceIds,'AKB15-S322'])],eventScopes:[...(member.eventScopes??[]),scope]};
});
export const AKB_MEMBERS:readonly H688Member[]=members;
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>=BASE_EVENT_ROSTER_CONFIGS;
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:H688Member,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
