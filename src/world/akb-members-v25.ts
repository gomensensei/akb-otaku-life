// H685: one contemporaneous Team B stage report supplies a date-bounded name roster.
// No joining/departure interval, full-year roster, or private member trait is inferred.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v24';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v24';
export * from './akb-members-v24';

const MOMENT_ID='team-b-first-stage-2007';
const SOURCE_ID='AKB15-S327';
const EVIDENCE_FROM='2007-04-09'; // Day-granular game trigger after the 2007-04-08 17:23 JST report.
const SELECTABLE_THROUGH='2007-07-12'; // 95-day in-game recall window, not an official deadline.
const GROUP_LABEL='同期觀演者報告提及的Team B舞台出演者';

type H685Member=Omit<BaseMember,'verification'|'eventScopes'>&{
  verification:BaseMember['verification']|'source_limited_contemporaneous_fan_performance_report';
  eventScopes?:EventScope[];
};

export const H685_TEAM_B_REPORT_MEMBERS=[
  {id:'akb-person:9c9a05fc7050',nameJa:'井上奈瑠',identityStatus:'resolved'},
  {id:'akb-person:5b8b5d01ccba',nameJa:'浦野一美',identityStatus:'resolved'},
  {id:'akb-person:e339e66c49e4',nameJa:'多田愛佳',identityStatus:'resolved'},
  {id:'akb-person:d05fc2cc24fd',nameJa:'柏木由紀',identityStatus:'resolved'},
  {id:'akb-person:f1ddb5551ebd',nameJa:'片山陽加',identityStatus:'resolved'},
  {id:'akb-candidate:g3-kikuchi-ayaka',nameJa:'菊地彩香',identityStatus:'candidate'},
  {id:'akb-person:4f08340fc3c6',nameJa:'早乙女美樹',identityStatus:'resolved'},
  {id:'akb-person:46bb449f25c1',nameJa:'田名部生来',identityStatus:'resolved'},
  {id:'akb-person:d1345d339665',nameJa:'仲川遥香',identityStatus:'resolved'},
  {id:'akb-person:fcb20afe6315',nameJa:'仲谷明香',identityStatus:'resolved'},
  {id:'akb-person:faa9bdd8be7b',nameJa:'野口玲菜',identityStatus:'resolved'},
  {id:'akb-person:4d0591b9bcdb',nameJa:'平嶋夏海',identityStatus:'resolved'},
  {id:'akb-person:c04e8fb0f5f1',nameJa:'松岡由紀',identityStatus:'resolved'},
  {id:'akb-person:a899b22c255e',nameJa:'米沢瑠美',identityStatus:'resolved'},
  {id:'akb-person:076ca1ab0705',nameJa:'渡邊志穂',identityStatus:'resolved'},
  {id:'akb-candidate:g3-watanabe-mayu',nameJa:'渡辺麻友',identityStatus:'candidate'},
] as const;

export const H685_TEAM_B_REPORT_MEMBER_IDS=H685_TEAM_B_REPORT_MEMBERS.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT_ID]:{
    groupLabels:[GROUP_LABEL],groupSize:16,selectableThrough:SELECTABLE_THROUGH,
    listTitle:'同期觀演者報告所列的Team B舞台名單',
    noticeText:'此名單只依一篇2007-04-08同期觀演報告中被列出的16個姓名建立事件限定範圍，不是Team B完整在籍名冊，也不證明每人加入／離隊日期、整年活動或各場出席。官方當日公告稱Team B舞台出道；同期報告標題使用「ゲネプロ」，用詞差異保留。名單自選期限是本作95日回看規則，不是官方期限。身份仍標為候選的成員不作額外推定。',
  },
};

const byId=new Map<string,H685Member>(BASE_MEMBERS.map(member=>[
  member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))} as H685Member,
]));
for(const row of H685_TEAM_B_REPORT_MEMBERS){
  const scope:EventScope={momentId:MOMENT_ID,groupLabel:GROUP_LABEL,evidenceFrom:EVIDENCE_FROM,sourceIds:[SOURCE_ID],selectableThrough:SELECTABLE_THROUGH,identityStatus:row.identityStatus};
  const existing=byId.get(row.id);
  if(existing){
    if(existing.nameJa!==row.nameJa)throw new Error(`H685 event-name identity mismatch: ${row.id} (${existing.nameJa} != ${row.nameJa})`);
    if(existing.eventScopes?.some(item=>item.momentId===MOMENT_ID))throw new Error(`Duplicate H685 scope: ${row.id}`);
    byId.set(row.id,{...existing,sourceIds:[...new Set([...existing.sourceIds,SOURCE_ID])],eventScopes:[...(existing.eventScopes??[]),scope]});
  }else{
    byId.set(row.id,{id:row.id,nameJa:row.nameJa,identityEvidenceFrom:'2007-04-08',sourceIds:[SOURCE_ID],verification:'source_limited_contemporaneous_fan_performance_report',eventScopes:[scope]});
  }
}

export const AKB_MEMBERS:readonly H685Member[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:H685Member,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
