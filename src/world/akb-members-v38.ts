import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v37';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v37';
import {DAREKA_NOTICE,DAREKA_SCHEDULED_MEMBER_IDS} from './akb-moments-v66';
export * from './akb-members-v37';

const LABEL='2013年3月11日官方公告中的預定出演者';
const SOURCE_IDS=['AKB15-S988'];
const IDENTITY_NAMES:Readonly<Record<string,string>>={
  'akb-person:b0b745f1970f':'伊豆田莉奈','akb-person:614627867980':'小林茉里奈','akb-candidate:g10-nakamata-shiori':'仲俣汐里',
  'akb-person:303f0b226dd4':'森川彩香','akb-person:ba0207174e40':'近野莉菜','akb-person:f000fa7cb0c4':'中田ちさと',
  'akb-person:d5fd5a394a81':'藤田奈那','akb-person:b112fb4e7fb7':'松原夏海','akb-person:250f9d11106e':'石田晴香',
  'akb-person:3db308e56291':'市川美織','akb-person:9381db0a943b':'中村麻里子','akb-person:d01d31879b5c':'相笠萌',
  'akb-person:970d4c9e44b3':'岩立沙穂','akb-person:53067f8d49e6':'内山奈月','akb-person:d29365cdf6af':'梅田綾乃',
  'akb-person:6d9d28a38d87':'大森美優','akb-person:2e690b83e5ee':'岡田彩花','akb-person:3f9643b6390a':'岡田奈々',
  'akb-person:ee538c20d01d':'北澤早紀','akb-person:bb28a665f56a':'小嶋真子','akb-person:19e990671058':'佐々木優佳里',
  'akb-person:cc58c08322ee':'篠崎彩奈','akb-person:37dd5b1c5442':'西野未姫','akb-person:b377f8a35f72':'橋本耀',
  'akb-person:5136d6e240a9':'平田梨奈','akb-person:16f70260c59d':'前田美月','akb-candidate:13ki-murayama-yuiri':'村山彩希',
};
const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
for(const id of DAREKA_SCHEDULED_MEMBER_IDS){
  const nameJa=IDENTITY_NAMES[id];
  if(!nameJa)throw new Error(`H726 scheduled identity has no reviewed name: ${id}`);
  let member=byId.get(id);
  if(member&&member.nameJa!==nameJa)throw new Error(`H726 scheduled identity/name mismatch: ${id}`);
  if(!member)member={id,nameJa,identityEvidenceFrom:'2013-03-11',sourceIds:[...SOURCE_IDS],verification:'official_public_publication',eventScopes:[]} as BaseMember;
  if(member.eventScopes?.some(scope=>scope.momentId===DAREKA_NOTICE))throw new Error(`Duplicate H726 event scope: ${id}`);
  const scope:EventScope={momentId:DAREKA_NOTICE,groupLabel:LABEL,evidenceFrom:'2013-03-11',sourceIds:[...SOURCE_IDS],selectableThrough:'2013-03-12',identityStatus:id.startsWith('akb-candidate:')?'candidate':'resolved'};
  byId.set(id,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
}
const CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [DAREKA_NOTICE]:{groupLabels:[LABEL],groupSize:27,selectableThrough:'2013-03-12',listTitle:'可對上成員資料的預定名單（27／官方公布28名）',noticeText:'公告原文列28名預定出演者；目前此互動名單有27個可核對的成員身份。高島祐利奈的名字在既有研究表中仍有字形／身份交叉核對缺口，因此不猜測連結。全部只是預定名單，不證明最終出演、在籍區間或玩家到場。'},
};
export const EVENT_ROSTER_CONFIGS=CONFIGS;
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>a.nameJa.localeCompare(b.nameJa,'ja'));
export const eventRosterConfigFor=(momentId:string)=>CONFIGS[momentId];
