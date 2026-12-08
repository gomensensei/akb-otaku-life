// H723 corrects the source-level verification label for the Asia Festival identity first added in v34.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v34';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v34';
export * from './akb-members-v34';

type RuntimeMember=Omit<BaseMember,'verification'>&{verification:BaseMember['verification']|'contemporaneous_media_reporting'};
export const ASIA_FESTIVAL_REPORT='akb-2021-asia-festival-media-recap-2021-06-27';
const GROUP_LABEL='2021 ONLINE Asia Festival：同期媒體具名的AKB48公開發言';
const SELECTABLE_THROUGH='2026-12-31'; // Archive-choice window, not a membership/activity end date.
const SOURCE_IDS=['AKB15-S1170','AKB15-S1171'];
const NAMED_IDENTITIES=[
  {id:'akb-person:58acc539cf8e',nameJa:'久保怜音'},
  {id:'akb-person:0e3a383ff464',nameJa:'小栗有以'},
  {id:'akb-person:daf78d3cf03a',nameJa:'本田仁美'},
  {id:'akb-person:3f9643b6390a',nameJa:'岡田奈々'},
] as const;

const byId=new Map<string,RuntimeMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
for(const row of NAMED_IDENTITIES){
  let member=byId.get(row.id);
  // Media reports support this public identity and remarks only; they do not establish a generation or membership period.
  if(!member){member={id:row.id,nameJa:row.nameJa,identityEvidenceFrom:'2021-06-27',sourceIds:[...SOURCE_IDS],verification:'contemporaneous_media_reporting',eventScopes:[]};}
  if(member.nameJa!==row.nameJa)throw new Error('H723 Asia Festival public identity mismatch: '+row.id);
  const scopes=member.eventScopes??[];
  const existingScope=scopes.find(scope=>scope.momentId===ASIA_FESTIVAL_REPORT);
  if(existingScope&&(existingScope.groupLabel!==GROUP_LABEL||existingScope.evidenceFrom!=='2021-06-27'))throw new Error('H723 Asia Festival scope mismatch: '+row.id);
  const scope:EventScope={momentId:ASIA_FESTIVAL_REPORT,groupLabel:GROUP_LABEL,evidenceFrom:'2021-06-27',sourceIds:[...SOURCE_IDS],selectableThrough:SELECTABLE_THROUGH,identityStatus:'resolved'};
  byId.set(row.id,{...member,verification:'contemporaneous_media_reporting',sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:existingScope?scopes:[...scopes,scope]});
}

export const ASIA_FESTIVAL_REPORTED_MEMBER_IDS=NAMED_IDENTITIES.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={...BASE_EVENT_ROSTER_CONFIGS,[ASIA_FESTIVAL_REPORT]:{groupLabels:[GROUP_LABEL],groupSize:4,selectableThrough:SELECTABLE_THROUGH,listTitle:'同期報道具名的4位AKB48公開發言者',noticeText:'這是兩篇同期報道具名提及的四位成員，不是完整16人預定名單或完場名單。選人只代表你想追讀哪段公開報道，不代表實際收看、現場出席或成員對玩家有私人回應。'}};
export const AKB_MEMBERS:readonly RuntimeMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:RuntimeMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{const config=EVENT_ROSTER_CONFIGS[momentId];const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja')});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
