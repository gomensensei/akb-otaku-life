// H719: one event-scoped, source-backed roster for the official planned Team 8 Okinawa anniversary lineup.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v30';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v30';
export * from './akb-members-v30';

export const OKINAWA_ANNIVERSARY_MOMENT='akb-2016-team8-okinawa-anniversary-scheduled';
const GROUP_LABEL='2016沖繩2周年公告：預定47人名單';
const SELECTABLE_THROUGH='2026-10-23'; // Archive-choice window, not a membership/activity end date.
const SOURCE_IDS=['AKB15-S827'];
const OKINAWA_ROSTER=[
  {id:'akb-person:bf78c41f2be2',nameJa:'永野芹佳'},
  {id:'akb-person:e938a7da8cda',nameJa:'太田奈緒'},
  {id:'akb-person:f9f0aa096778',nameJa:'山田菜々美'},
  {id:'akb-person:92ca6cbe52c9',nameJa:'山本瑠香'},
  {id:'akb-person:194608bb5a40',nameJa:'大西桃香'},
  {id:'akb-person:8cf2563b605e',nameJa:'濵咲友菜'},
  {id:'akb-person:573af5827ae6',nameJa:'中野郁海'},
  {id:'akb-person:1b2e6811cbb2',nameJa:'阿部芽唯'},
  {id:'akb-person:e6853f5415af',nameJa:'人見古都音'},
  {id:'akb-person:c20908b07e9f',nameJa:'谷優里'},
  {id:'akb-person:9748dce38fd5',nameJa:'下尾みう'},
  {id:'akb-person:8ccee6966cd7',nameJa:'濵松里緒菜'},
  {id:'akb-person:304f4e0cb8a2',nameJa:'行天優莉奈'},
  {id:'akb-person:f010887d2468',nameJa:'高岡薫'},
  {id:'akb-person:32e61e9531a7',nameJa:'廣瀬なつき'},
  {id:'akb-person:2655393a3dd0',nameJa:'吉田華恋'},
  {id:'akb-person:c4ead3cd1711',nameJa:'福地礼奈'},
  {id:'akb-person:8094bba435e0',nameJa:'岩﨑萌花'},
  {id:'akb-person:47bff33f309c',nameJa:'倉野尾成美'},
  {id:'akb-person:8cd02ee9ebe9',nameJa:'吉野未優'},
  {id:'akb-person:03dbef5eca86',nameJa:'谷口もか'},
  {id:'akb-person:bf191440a56b',nameJa:'下青木香鈴'},
  {id:'akb-person:419d533a2133',nameJa:'宮里莉羅'},
  {id:'akb-person:06872cbfe699',nameJa:'坂口渚沙'},
  {id:'akb-person:e0c64bf28fab',nameJa:'横山結衣'},
  {id:'akb-person:15dcea7b238f',nameJa:'谷川聖'},
  {id:'akb-person:bc2f7bc85cf2',nameJa:'佐藤七海'},
  {id:'akb-person:a0ba450ad26e',nameJa:'早坂つむぎ'},
  {id:'akb-person:da6c57dc1e5a',nameJa:'佐藤朱'},
  {id:'akb-person:c1192cbf226a',nameJa:'舞木香純'},
  {id:'akb-person:a19bc4e95a37',nameJa:'岡部麟'},
  {id:'akb-person:daf78d3cf03a',nameJa:'本田仁美'},
  {id:'akb-person:9f90241ec256',nameJa:'清水麻璃亜'},
  {id:'akb-person:3727e64ae29f',nameJa:'髙橋彩音'},
  {id:'akb-person:d844972331b0',nameJa:'吉川七瀬'},
  {id:'akb-person:0e3a383ff464',nameJa:'小栗有以'},
  {id:'akb-person:bf65e0a53ba3',nameJa:'小田えりな'},
  {id:'akb-person:b443df9c1990',nameJa:'佐藤栞'},
  {id:'akb-person:0b4f1b4adee3',nameJa:'左伴彩佳'},
  {id:'akb-person:cd0801b9c66e',nameJa:'藤村菜月'},
  {id:'akb-person:9856d3239057',nameJa:'横道侑里'},
  {id:'akb-person:d503ffec3a49',nameJa:'服部有菜'},
  {id:'akb-person:ce748ea27821',nameJa:'山本亜依'},
  {id:'akb-person:4e6a39710b7a',nameJa:'橋本陽菜'},
  {id:'akb-person:163192be0850',nameJa:'北玲名'},
  {id:'akb-person:770fda837046',nameJa:'長久玲奈'},
  {id:'akb-person:9f2c628f6141',nameJa:'近藤萌恵里'},
] as const;

if(OKINAWA_ROSTER.length!==47||new Set(OKINAWA_ROSTER.map(member=>member.id)).size!==47)throw new Error('H719 Okinawa roster must contain 47 unique identities');
export const OKINAWA_SCHEDULED_MEMBER_IDS=OKINAWA_ROSTER.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [OKINAWA_ANNIVERSARY_MOMENT]:{
    groupLabels:[GROUP_LABEL],groupSize:47,selectableThrough:SELECTABLE_THROUGH,
    listTitle:'沖繩2周年公告中的預定47人名單',
    noticeText:'這是2016年2月2日公告的預定演唱會名單，不是兩日完整到場名冊；官方明示成員可能缺席。此處只讓玩家按公開名單選擇想多了解的人，延期窗口不是成員在籍期限。',
  },
};

const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[
  member.id,
  {...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]},
]));
for(const row of OKINAWA_ROSTER){
  let member=byId.get(row.id);
  // A small number of source-confirmed Team 8 identities are not yet in the
  // prior runtime roster. Add only the public identity and this dated roster
  // scope; do not infer generation, membership start/end, or continuous status.
  if(!member){
    member={id:row.id,nameJa:row.nameJa,identityEvidenceFrom:'2016-02-02',sourceIds:[...SOURCE_IDS],verification:'official_public_publication',eventScopes:[]};
    byId.set(row.id,member);
  }
  if(member.nameJa!==row.nameJa)throw new Error('H719 Okinawa roster identity mismatch: '+row.id);
  if(member.eventScopes?.some(scope=>scope.momentId===OKINAWA_ANNIVERSARY_MOMENT))throw new Error('Duplicate H719 Okinawa event scope: '+row.id);
  const scope:EventScope={momentId:OKINAWA_ANNIVERSARY_MOMENT,groupLabel:GROUP_LABEL,evidenceFrom:'2016-02-02',sourceIds:[...SOURCE_IDS],selectableThrough:SELECTABLE_THROUGH,identityStatus:'resolved'};
  byId.set(row.id,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
}

export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
