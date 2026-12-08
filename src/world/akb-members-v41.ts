import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v40';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v40';
import {TEAM_B_WAITING_LINEUP,TEAM_B_WAITING_MEMBER_IDS} from './akb-moments-v69';
export * from './akb-members-v40';

const SOURCE_IDS=['AKB15-S668'];
const LABEL='2012年新Team B「ウェイティング公演」初日預定名單';
const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
if(TEAM_B_WAITING_MEMBER_IDS.length!==16||new Set(TEAM_B_WAITING_MEMBER_IDS).size!==16)throw new Error('H729 expected 16 unique scheduled Team B identities');
for(const id of TEAM_B_WAITING_MEMBER_IDS){
  const member=byId.get(id);
  if(!member)throw new Error(`H729 source-backed Team B identity missing from canonical roster: ${id}`);
  if(member.eventScopes?.some(scope=>scope.momentId===TEAM_B_WAITING_LINEUP))throw new Error(`Duplicate H729 event scope: ${id}`);
  const scope:EventScope={momentId:TEAM_B_WAITING_LINEUP,groupLabel:LABEL,evidenceFrom:'2012-10-21',sourceIds:SOURCE_IDS,selectableThrough:'2012-11-19',identityStatus:'resolved'};
  byId.set(id,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
}
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [TEAM_B_WAITING_LINEUP]:{groupLabels:[LABEL],groupSize:16,selectableThrough:'2012-11-19',listTitle:'新Team B初日預定16人名單',noticeText:'這是官方排定的起始演出名單，不是當時Team B完整名冊或最終出席證明；未列者不等於永久落選。玩家可以從16人中自選、隨機建議、延期或略過。'},
};
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId],left=eventScopeFor(a,momentId)!,right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
