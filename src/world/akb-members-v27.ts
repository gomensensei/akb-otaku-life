// H687: event-scoped work for the three members named in the women-only show report.
// This is not a full Team K lineup, membership interval, or member-year expansion.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v26';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v26';
export * from './akb-members-v26';

const NOTICE='akb-women-only-theater-notice-2007';
const MEDIA_REPORT='akb-women-only-barks-report-2007-undated';
const GROUP_LABEL='2007-06-03女性限定公演與Chocolove公開舞台';
const MEMBERS=[
  {id:'akb-person:34c54e5ca901',nameJa:'中西里菜'},
  {id:'akb-person:b264a34e48ed',nameJa:'秋元才加'},
  {id:'akb-person:6e30a19da54e',nameJa:'宮澤佐江'},
] as const;
const scopeRows=[
  {momentId:NOTICE,memberIds:['akb-person:34c54e5ca901'],evidenceFrom:'2007-05-27',selectableThrough:'2007-09-02',sourceId:'AKB15-S2131'},
  {momentId:MEDIA_REPORT,memberIds:MEMBERS.map(member=>member.id),evidenceFrom:'2007-06-04',selectableThrough:'2007-09-10',sourceId:'AKB15-S2134'},
] as const;
type H687Member=Omit<BaseMember,'verification'|'eventScopes'>&{
  verification:BaseMember['verification']|'source_limited_women_only_public_work';
  eventScopes?:EventScope[];
};

export const H687_WOMEN_ONLY_MEMBER_IDS=MEMBERS.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [NOTICE]:{groupLabels:[GROUP_LABEL],groupSize:1,selectableThrough:'2007-09-02',listTitle:'官方公告特別列出的出演者',noticeText:'報名公告只寫中西里菜以Chocolove身分出演，不提供完整Team K或其他Chocolove成員的當日舞台名單。'},
  [MEDIA_REPORT]:{groupLabels:[GROUP_LABEL],groupSize:3,selectableThrough:'2007-09-10',listTitle:'BARKS報道中的Chocolove三位演出者',noticeText:'BARKS明確列出秋元才加、中西里菜、宮澤佐江於第二次安可演出兩首歌；不表示完整Team K名單、每場演出或玩家到場。'},
};

const byId=new Map<string,H687Member>(BASE_MEMBERS.map(member=>[
  member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))} as H687Member,
]));
for(const row of MEMBERS){
  const existing=byId.get(row.id);
  if(!existing||existing.nameJa!==row.nameJa)throw new Error(`H687 source identity missing or mismatched: ${row.id} (${row.nameJa})`);
  const scopes=scopeRows.filter(item=>item.memberIds.some(id=>id===row.id)).map(item=>({momentId:item.momentId,groupLabel:GROUP_LABEL,evidenceFrom:item.evidenceFrom,sourceIds:[item.sourceId],selectableThrough:item.selectableThrough,identityStatus:'resolved' as const}));
  if(scopes.some(scope=>existing.eventScopes?.some(old=>old.momentId===scope.momentId)))throw new Error(`Duplicate H687 women-only scope: ${row.id}`);
  const sourceIds=[...new Set([...existing.sourceIds,...scopes.flatMap(scope=>scope.sourceIds)])];
  byId.set(row.id,{...existing,sourceIds,eventScopes:[...(existing.eventScopes??[]),...scopes]});
}

export const AKB_MEMBERS:readonly H687Member[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:H687Member,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
