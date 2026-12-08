import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v39';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v39';
import {AKBINGO_OHORI_MEMBER,AKBINGO_OHORI_START} from './akb-moments-v68';
export * from './akb-members-v39';

const SOURCE_IDS=['AKB15-S367','AKB15-S368'];
const LABEL='NTV官方節目檔案所列的大堀めしべ公開企劃';
const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
const member=byId.get(AKBINGO_OHORI_MEMBER);
if(!member||member.nameJa!=='大堀恵')throw new Error('H728 requires the existing canonical 大堀恵 record');
if(member.eventScopes?.some(scope=>scope.momentId===AKBINGO_OHORI_START))throw new Error('Duplicate H728 Ohori event scope');
const scope:EventScope={momentId:AKBINGO_OHORI_START,groupLabel:LABEL,evidenceFrom:'2008-10-01',sourceIds:[...SOURCE_IDS],selectableThrough:'2008-10-15',identityStatus:'resolved'};
byId.set(AKBINGO_OHORI_MEMBER,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});

const CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [AKBINGO_OHORI_START]:{groupLabels:[LABEL],groupSize:1,selectableThrough:'2008-10-15',listTitle:'官方節目檔案列出的大堀めしべ企劃',noticeText:'節目檔案只證明企劃名稱出現在節目表；選擇大堀恵作閱讀焦點只記錄玩家興趣，不代表看過節目、知道結果或得到成員回應。'},
};
export const EVENT_ROSTER_CONFIGS=CONFIGS;
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
// Earlier member snapshots export selectors bound to their own frozen arrays.
// Rebind selectors here so both H727 and H728 use the current roster and scopes.
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;
  const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
