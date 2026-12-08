import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v41';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v41';
import {YAKUSHIJI_LINEUP,YAKUSHIJI_MEMBER_IDS} from './akb-moments-v70';
export * from './akb-members-v41';

const SOURCE_IDS=['AKB15-S1411'];
const LABEL='2010年薬師寺奉納公演的官方預定出演名單';
const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
if(YAKUSHIJI_MEMBER_IDS.length!==22||new Set(YAKUSHIJI_MEMBER_IDS).size!==22)throw new Error('H730 expected 22 unique planned Yakushiji identities');
for(const id of YAKUSHIJI_MEMBER_IDS){
  const member=byId.get(id);
  if(!member)throw new Error(`H730 source-backed Yakushiji identity missing from shared member register: ${id}`);
  if(member.eventScopes?.some(scope=>scope.momentId===YAKUSHIJI_LINEUP))throw new Error(`Duplicate H730 event scope: ${id}`);
  const identityStatus=id.startsWith('akb-candidate:')?'candidate':'resolved';
  const scope:EventScope={momentId:YAKUSHIJI_LINEUP,groupLabel:LABEL,evidenceFrom:'2010-09-20',sourceIds:SOURCE_IDS,selectableThrough:'2011-01-29',identityStatus};
  byId.set(id,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
}
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [YAKUSHIJI_LINEUP]:{groupLabels:[LABEL],groupSize:22,selectableThrough:'2011-01-29',listTitle:'薬師寺奉納公演的22名預定出演者',noticeText:'這是2010年9月20日公告中的預定出演名單，且官方明言可能臨時更改；不等於9月26日最終出演或入場證明。渡辺麻友身份仍標示為候選，不因本場名單而提升。可以自選、隨機建議、延期或略過。'},
};
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId],left=eventScopeFor(a,momentId)!,right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
