import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v36';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v36';
import {NAGAOKA_NOTICE,NAGAOKA_REPORT,NAGAOKA_SCHEDULED_MEMBER_IDS,NAGAOKA_REFLECTION_MEMBER_IDS} from './akb-moments-v65';
export * from './akb-members-v36';

const NOTICE_LABEL='2014長岡まつり官方預定出演名單';
const REFLECTION_LABEL='2014長岡まつり官方活動日記具名回顧';
const SOURCE_NOTICE=['AKB15-S1262'];
const SOURCE_REPORT=['AKB15-S1263'];
const SELECTABLE_NOTICE_THROUGH='2014-08-03';
const SELECTABLE_REPORT_THROUGH='2014-08-07';
const NAME_BY_ID=new Map<string,string>([
  ['akb-person:a19bc4e95a37','岡部麟'],['akb-person:daf78d3cf03a','本田仁美'],['akb-person:9f90241ec256','清水麻璃亜'],
  ['akb-person:3727e64ae29f','髙橋彩音'],['akb-person:d844972331b0','吉川七瀬'],['akb-person:0e3a383ff464','小栗有以'],
  ['akb-person:bf65e0a53ba3','小田えりな'],['akb-person:b443df9c1990','佐藤栞'],['akb-person:0b4f1b4adee3','左伴彩佳'],
  ['akb-person:9856d3239057','横道侑里'],['akb-person:d503ffec3a49','服部有菜'],['akb-person:ce748ea27821','山本亜依'],
  ['akb-person:4e6a39710b7a','橋本陽菜'],['akb-person:163192be0850','北玲名'],['akb-person:770fda837046','長久玲奈'],
  ['akb-person:9f2c628f6141','近藤萌恵里'],
]);
const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
const addScope=(memberId:string,momentId:string,groupLabel:string,evidenceFrom:string,sourceIds:string[],selectableThrough:string)=>{
  const member=byId.get(memberId),expected=NAME_BY_ID.get(memberId);
  if(!member||!expected||member.nameJa!==expected)throw new Error(`H725 Nagaoka canonical identity missing or mismatched: ${memberId}`);
  if(member.eventScopes?.some(scope=>scope.momentId===momentId))throw new Error(`Duplicate H725 Nagaoka scope: ${memberId}/${momentId}`);
  const scope:EventScope={momentId,groupLabel,evidenceFrom,sourceIds:[...sourceIds],selectableThrough,identityStatus:'resolved'};
  byId.set(memberId,{...member,sourceIds:[...new Set([...member.sourceIds,...sourceIds])],eventScopes:[...(member.eventScopes??[]),scope]});
};
for(const id of NAGAOKA_SCHEDULED_MEMBER_IDS)addScope(id,NAGAOKA_NOTICE,NOTICE_LABEL,'2014-07-28',SOURCE_NOTICE,SELECTABLE_NOTICE_THROUGH);
for(const id of NAGAOKA_REFLECTION_MEMBER_IDS)addScope(id,NAGAOKA_REPORT,REFLECTION_LABEL,'2014-08-06',SOURCE_REPORT,SELECTABLE_REPORT_THROUGH);

const CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [NAGAOKA_NOTICE]:{groupLabels:[NOTICE_LABEL],groupSize:16,selectableThrough:SELECTABLE_NOTICE_THROUGH,listTitle:'公告中的預定名單（16人）',noticeText:'這是官方於7月28日公布的16名預定參加者，不是最終完場名單；公告提示時間及成員可能變更。選擇名字只表示自己的閱讀焦點。'},
  [NAGAOKA_REPORT]:{groupLabels:[REFLECTION_LABEL],groupSize:6,selectableThrough:SELECTABLE_REPORT_THROUGH,listTitle:'官方回顧中具名發言的6人',noticeText:'這是官方活動日記中具名的六位公開回顧者，不是兩日完整出演名單，也不代表她們曾對玩家作私人回應。'},
};
export const EVENT_ROSTER_CONFIGS=CONFIGS;
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>a.nameJa.localeCompare(b.nameJa,'ja'));
export const eventRosterConfigFor=(momentId:string)=>CONFIGS[momentId];
