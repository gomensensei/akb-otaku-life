import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v38';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v38';
import {BINGO_SHIBUYA_NOTICE,BINGO_SHIBUYA_SCHEDULED_MEMBER_IDS} from './akb-moments-v67';
export * from './akb-members-v38';

const LABEL='2007年7月15日官方公告中的預定活動成員';
const SOURCE_IDS=['AKB15-S42'];
const IDENTITY_NAMES:Readonly<Record<string,string>>={
  'akb-person:6df6b6046973':'前田敦子','akb-person:b74d55ad9b06':'高橋みなみ','akb-person:fa184c895afe':'篠田麻里子',
  'akb-person:58aae5951bd8':'板野友美','akb-person:268d09987699':'峯岸みなみ','akb-person:34c54e5ca901':'中西里菜',
  'akb-person:69638ebca3fb':'大島麻衣','akb-person:b264a34e48ed':'秋元才加','akb-person:6e30a19da54e':'宮澤佐江',
  'akb-person:d97b20b602bd':'小野恵令奈','akb-person:893bd299b707':'河西智美','akb-person:1cf17106cc30':'大島優子',
  'akb-candidate:2ki-masuda-yuka':'増田有華','akb-person:3aff7e2c8c8d':'奥真奈美',
};
const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
for(const id of BINGO_SHIBUYA_SCHEDULED_MEMBER_IDS){
  const nameJa=IDENTITY_NAMES[id];
  if(!nameJa)throw new Error(`H727 scheduled identity has no reviewed name: ${id}`);
  let member=byId.get(id);
  if(member&&member.nameJa!==nameJa)throw new Error(`H727 scheduled identity/name mismatch: ${id}`);
  if(!member)member={id,nameJa,identityEvidenceFrom:'2007-07-15',sourceIds:[...SOURCE_IDS],verification:'official_public_publication',eventScopes:[]} as BaseMember;
  if(member.eventScopes?.some(scope=>scope.momentId===BINGO_SHIBUYA_NOTICE))throw new Error(`Duplicate H727 event scope: ${id}`);
  const scope:EventScope={momentId:BINGO_SHIBUYA_NOTICE,groupLabel:LABEL,evidenceFrom:'2007-07-15',sourceIds:[...SOURCE_IDS],selectableThrough:'2007-07-20',identityStatus:id.startsWith('akb-candidate:')?'candidate':'resolved'};
  byId.set(id,{...member,sourceIds:[...new Set([...member.sourceIds,...SOURCE_IDS])],eventScopes:[...(member.eventScopes??[]),scope]});
}
const CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [BINGO_SHIBUYA_NOTICE]:{groupLabels:[LABEL],groupSize:14,selectableThrough:'2007-07-20',listTitle:'官方公告中的14名預定成員',noticeText:'官方Blog列出14名預定參加者；公告沒有證明活動最終舉行或個人出席。選擇一位作為自己的關注起點只記錄玩家興趣，不代表成員曾與玩家見面或記得玩家。'},
};
export const EVENT_ROSTER_CONFIGS=CONFIGS;
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
