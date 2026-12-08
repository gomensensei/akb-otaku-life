import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v42';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v42';
export * from './akb-members-v42';

const PERSON='akb-person:d6bade0931c7';
const MOMENT='ske48-jurina-exclusive-announcement-2015';
const SOURCE_IDS=['AKB15-S364'];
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
