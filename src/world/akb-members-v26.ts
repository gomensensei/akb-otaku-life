// H686: source-limited public-work scopes for the three officially named Chocolove members.
// These event scopes do not imply complete AKB membership intervals or every show appearance.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v25';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v25';
export * from './akb-members-v25';

const ANNOUNCEMENT='chocolove-unit-announcement-2007';
const OSAKA_REPORT='akb-2007-osaka-tour-finale-chocolove-report';
const STREAM='akb-chocolove-debut-song-online-stream-2007-06-06';
const GROUP_LABEL='Chocolove官方公告與同期公開工作';
const MEMBERS=[
  {id:'akb-person:34c54e5ca901',nameJa:'中西里菜'},
  {id:'akb-person:b264a34e48ed',nameJa:'秋元才加'},
  {id:'akb-person:6e30a19da54e',nameJa:'宮澤佐江'},
] as const;
const scopeRows=[
  {momentId:ANNOUNCEMENT,evidenceFrom:'2007-03-24',selectableThrough:'2007-06-05',sourceId:'AKB15-S2125'},
  {momentId:OSAKA_REPORT,evidenceFrom:'2007-04-02',selectableThrough:'2007-07-05',sourceId:'AKB15-S2126'},
  {momentId:STREAM,evidenceFrom:'2007-06-06',selectableThrough:'2007-09-08',sourceId:'AKB15-S26'},
] as const;
type H686Member=Omit<BaseMember,'verification'|'eventScopes'>&{
  verification:BaseMember['verification']|'source_limited_chocolove_public_work';
  eventScopes?:EventScope[];
};

export const H686_CHOCOLOVE_MEMBER_IDS=MEMBERS.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [ANNOUNCEMENT]:{groupLabels:[GROUP_LABEL],groupSize:3,selectableThrough:'2007-06-05',listTitle:'官方公告列出的Chocolove三位成員',noticeText:'此名單依2007-03-24官方公告，只界定當時公開公布的三位組合成員；不表示玩家本人觀看、購買、赴大阪或知道全部AKB成員。自選期為遊戲設計。'},
  [OSAKA_REPORT]:{groupLabels:[GROUP_LABEL],groupSize:3,selectableThrough:'2007-07-05',listTitle:'同期大阪報告提及的Chocolove成員',noticeText:'此三人名單依官方組合公告與一位2007-04-01觀演者的記述；不等於完整巡演名單，也不證明玩家出席或一般票務規則。自選期為遊戲設計。'},
  [STREAM]:{groupLabels:[GROUP_LABEL],groupSize:3,selectableThrough:'2007-09-08',listTitle:'免費串流報道列出的Chocolove成員',noticeText:'此名單依同期媒體對組合及歌曲的介紹；不表示玩家所在地可用、成功播放、購買唱片或構成完整成員年表。自選期為遊戲設計。'},
};

const byId=new Map<string,H686Member>(BASE_MEMBERS.map(member=>[
  member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))} as H686Member,
]));
for(const row of MEMBERS){
  const existing=byId.get(row.id);
  if(existing&&existing.nameJa!==row.nameJa)throw new Error(`H686 event-name identity mismatch: ${row.id} (${existing.nameJa} != ${row.nameJa})`);
  const scopes=scopeRows.map(item=>({momentId:item.momentId,groupLabel:GROUP_LABEL,evidenceFrom:item.evidenceFrom,sourceIds:[item.sourceId],selectableThrough:item.selectableThrough,identityStatus:'resolved' as const}));
  if(existing){
    if(scopes.some(scope=>existing.eventScopes?.some(old=>old.momentId===scope.momentId)))throw new Error(`Duplicate H686 Chocolove scope: ${row.id}`);
    const sourceIds=[...new Set([...existing.sourceIds,...scopes.flatMap(scope=>scope.sourceIds)])];
    byId.set(row.id,{...existing,sourceIds,eventScopes:[...(existing.eventScopes??[]),...scopes]});
  }else{
    byId.set(row.id,{id:row.id,nameJa:row.nameJa,identityEvidenceFrom:'2007-03-24',sourceIds:scopes.flatMap(scope=>scope.sourceIds),verification:'source_limited_chocolove_public_work',eventScopes:scopes});
  }
}

export const AKB_MEMBERS:readonly H686Member[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:H686Member,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
