// H676: event-scoped 43rd single title-track credit roster; no membership intervals inferred.
// v23 remains frozen for growth-0.26 saves and replays.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v23';
import type {AkbMemberRecord,EventRosterConfig,EventScope} from './akb-members-v23';
export * from './akb-members-v23';

const MOMENT_ID='akb-2016-43rd-kimi-wa-melody-release';
const SOURCE_ID='AKB15-S1120';
const EVIDENCE_FROM='2016-03-09';
const SELECTABLE_THROUGH='2016-06-12'; // 95-day game recall window, not a historic or ticketing deadline.
const GROUP_LABEL='43rd「君はメロディー」Type A主打歌credit';

export const H674_43RD_CREDIT_MEMBERS=[
  {id:'akb-person:f8804114dac9',nameJa:'入山杏奈',status:'resolved'},
  {id:'akb-person:d05fc2cc24fd',nameJa:'柏木由紀',status:'resolved'},
  {id:'akb-person:5ac014f3a16b',nameJa:'加藤玲奈',status:'resolved'},
  {id:'akb-person:87b19a257ab9',nameJa:'木﨑ゆりあ',status:'resolved'},
  {id:'akb-person:b44351c409fd',nameJa:'北原里英',status:'resolved'},
  {id:'akb-person:d49b6f930135',nameJa:'小嶋陽菜',status:'resolved'},
  {id:'akb-person:5c726a530349',nameJa:'指原莉乃',status:'resolved'},
  {id:'akb-person:952eeb36702b',nameJa:'島崎遥香',status:'resolved'},
  {id:'akb-person:d6bade0931c7',nameJa:'松井珠理奈',status:'resolved'},
  {id:'akb-person:268d09987699',nameJa:'峯岸みなみ',status:'resolved'},
  {id:'akb-person:6e30a19da54e',nameJa:'宮澤佐江',status:'resolved'},
  {id:'akb-person:e71204103339',nameJa:'宮脇咲良',status:'resolved'},
  {id:'akb-person:9ae91ffcbfd6',nameJa:'向井地美音',status:'resolved'},
  {id:'akb-person:5c451e54a54d',nameJa:'山本彩',status:'resolved'},
  {id:'akb-person:dcd620ed3005',nameJa:'横山由依',status:'resolved'},
  {id:'akb-candidate:g3-watanabe-mayu',nameJa:'渡辺麻友',status:'candidate'},
  {id:'akb-person:b74d55ad9b06',nameJa:'高橋みなみ',status:'resolved'},
  {id:'akb-person:6df6b6046973',nameJa:'前田敦子',status:'resolved'},
  {id:'akb-person:1cf17106cc30',nameJa:'大島優子',status:'resolved'},
  {id:'akb-person:58aae5951bd8',nameJa:'板野友美',status:'resolved'},
  {id:'akb-person:fa184c895afe',nameJa:'篠田麻里子',status:'resolved'},
] as const;

export const H674_43RD_CREDIT_MEMBER_IDS=H674_43RD_CREDIT_MEMBERS.map(member=>member.id);

export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT_ID]:{
    groupLabels:[GROUP_LABEL],groupSize:21,selectableThrough:SELECTABLE_THROUGH,
    listTitle:'43rd「君はメロディー」主打歌credit名單',
    noticeText:'名單只列KING RECORDS Type A商品頁列出的21位主打歌歌唱者，包括已畢業成員；它是單一作品credit，不是2016年完整或現役名冊，也不證明每位成員當時持續在籍。可選期限是本作自發售日起95日的玩家回看窗口，不是官方活動或售票期限。渡辺麻友沿用中央索引的身份候選標記。',
  },
};

const baseById=new Map<string,AkbMemberRecord>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))}]));
for(const credit of H674_43RD_CREDIT_MEMBERS){
  const identityStatus=credit.status;
  const scope:EventScope={momentId:MOMENT_ID,groupLabel:GROUP_LABEL,evidenceFrom:EVIDENCE_FROM,sourceIds:[SOURCE_ID],selectableThrough:SELECTABLE_THROUGH,identityStatus,nameEvidenceStatus:'direct_official_text'};
  const existing=baseById.get(credit.id);
  if(existing){
    if(existing.nameJa!==credit.nameJa)throw new Error(`H676 canonical identity/name conflict for ${credit.id}`);
    if(existing.eventScopes?.some(item=>item.momentId===MOMENT_ID))throw new Error(`Duplicate H676 event scope for ${credit.id}`);
    baseById.set(credit.id,{...existing,sourceIds:[...new Set([...existing.sourceIds,SOURCE_ID])],eventScopes:[...(existing.eventScopes??[]),scope]});
  }else{
    baseById.set(credit.id,{id:credit.id,nameJa:credit.nameJa,identityEvidenceFrom:EVIDENCE_FROM,sourceIds:[SOURCE_ID],verification:'official_public_publication',eventScopes:[scope]});
  }
}

export const AKB_MEMBERS:readonly AkbMemberRecord[]=[...baseById.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:AkbMemberRecord,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
