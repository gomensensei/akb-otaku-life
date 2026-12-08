// H660 adds a source-bounded partial roster from one same-day participant diary.
// v21 remains frozen for growth-0.23 and earlier engines.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v21';
import type {AkbMemberRecord,EventRosterConfig,EventScope} from './akb-members-v21';
export * from './akb-members-v21';

const MOMENT_ID='akb-2006-hanayashiki-single-attendee-diary';
const SOURCE_ID='AKB15-S555';
const SELECTABLE_THROUGH='2006-10-26'; // 95-day story window, a game rule rather than an event deadline.
const memberIds=[
  'akb-person:f9f105bde854', // 星野みちる
  'akb-person:956c0ecc3696', // 野呂佳代
  'akb-person:696e6351652c', // 今井優
  'akb-person:5b8b5d01ccba', // 浦野一美
  'akb-person:b264a34e48ed', // 秋元才加
  'akb-person:f14b013cfcf1', // 成田梨紗
  'akb-person:268d09987699', // 峯岸みなみ
  'akb-person:820d7e3ac64d', // 戸島花
  'akb-person:7a61c70a02ec', // 駒谷仁美
  'akb-person:96578de08477', // 大堀恵
] as const;
const selected=new Set<string>(memberIds);
const groupLabel='單一參加者日記具名／唯一對應者';
const rosterScope:EventScope={momentId:MOMENT_ID,groupLabel,evidenceFrom:'2006-07-23',sourceIds:[SOURCE_ID],selectableThrough:SELECTABLE_THROUGH,identityStatus:'resolved'};

export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT_ID]:{
    groupLabels:[groupLabel],groupSize:memberIds.length,selectableThrough:SELECTABLE_THROUGH,
    listTitle:'日記提到的部分成員名單',
    noticeText:'這份名單只列一位參加者當日記下、具名或可唯一對應的10位成員；不是官方完整出席名單。日記中的主持人宇佐美友紀已於2006年3月畢業，故不列作當時現役成員選擇。可選日期至10月26日是本作95日回顧窗口，並非活動或官方名單期限。',
  },
};

export const AKB_MEMBERS:readonly AkbMemberRecord[]=BASE_MEMBERS.map(member=>{
  if(!selected.has(member.id))return member;
  const scopes=[...(member.eventScopes??[])];
  if(!scopes.some(scope=>scope.momentId===MOMENT_ID))scopes.push({...rosterScope});
  return {...member,sourceIds:[...new Set([...member.sourceIds,SOURCE_ID])],eventScopes:scopes};
});

export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:AkbMemberRecord,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
