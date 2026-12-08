// H721: the 19 members listed as planned participants in the 2007 Naeba tour notice.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v32';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v32';
export * from './akb-members-v32';

export const NAEBA_TOUR_NOTICE='akb-2007-naeba-tour-planned-roster-notice';
const GROUP_LABEL='2007苗場一泊二日巴士旅行：官方公告之預定名單';
const SELECTABLE_THROUGH='2026-12-31'; // Archive-choice window; not a membership/activity end date.
const SOURCE_IDS=['AKB15-S2116'];
const NAMED_IDENTITIES=[
  {id:'akb-person:58aae5951bd8',nameJa:'板野友美'},
  {id:'akb-person:1cf17106cc30',nameJa:'大島優子'},
  {id:'akb-person:69638ebca3fb',nameJa:'大島麻衣'},
  {id:'akb-person:96578de08477',nameJa:'大堀恵'},
  {id:'akb-person:b733bfa0fe2a',nameJa:'川崎希'},
  {id:'akb-person:d97b20b602bd',nameJa:'小野恵令奈'},
  {id:'akb-person:d49b6f930135',nameJa:'小嶋陽菜'},
  {id:'akb-person:893bd299b707',nameJa:'河西智美'},
  {id:'akb-person:16959b5a09f3',nameJa:'佐藤由加理'},
  {id:'akb-person:5f82c6a406b1',nameJa:'小林香菜'},
  {id:'akb-person:fa184c895afe',nameJa:'篠田麻里子'},
  {id:'akb-person:1db386f46abf',nameJa:'佐藤夏希'},
  {id:'akb-person:b74d55ad9b06',nameJa:'高橋みなみ'},
  {id:'akb-person:956c0ecc3696',nameJa:'野呂佳代'},
  {id:'akb-person:820d7e3ac64d',nameJa:'戸島花'},
  {id:'akb-person:2ab712e3e3dd',nameJa:'早野薫'},
  {id:'akb-person:f14b013cfcf1',nameJa:'成田梨紗'},
  {id:'akb-person:b112fb4e7fb7',nameJa:'松原夏海'},
  {id:'akb-person:268d09987699',nameJa:'峯岸みなみ'},
] as const;

const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
for(const row of NAMED_IDENTITIES){
  let member=byId.get(row.id);
  if(!member){member={id:row.id,nameJa:row.nameJa,identityEvidenceFrom:'2007-10',sourceIds:[...SOURCE_IDS],verification:'official_public_publication',eventScopes:[]};byId.set(row.id,member);}
  if(member.nameJa!==row.nameJa)throw new Error('H721 Naeba public identity mismatch: '+row.id);
  if(member.eventScopes?.some(scope=>scope.momentId===NAEBA_TOUR_NOTICE))throw new Error('Duplicate H721 Naeba scope: '+row.id);
  const scope:EventScope={momentId:NAEBA_TOUR_NOTICE,groupLabel:GROUP_LABEL,evidenceFrom:'2007-10',sourceIds:[...SOURCE_IDS],selectableThrough:SELECTABLE_THROUGH,identityStatus:'resolved'};
  byId.set(row.id,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
}

export const NAEBA_PLANNED_MEMBER_IDS=NAMED_IDENTITIES.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={...BASE_EVENT_ROSTER_CONFIGS,[NAEBA_TOUR_NOTICE]:{groupLabels:[GROUP_LABEL],groupSize:19,selectableThrough:SELECTABLE_THROUGH,listTitle:'苗場巴士旅行官方公告列出的19名預定成員',noticeText:'這是AKB48 Official Blog公布的預定名單，不是最終出席名單；原公告提醒名單可能更改，三人預定於10月20日晚才加入。從名單選人只代表玩家對公開歷史的興趣，不代表實際到場、見面或成員對玩家有私人回應。'}};
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{const config=EVENT_ROSTER_CONFIGS[momentId];const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja')});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
