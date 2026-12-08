import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v35';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v35';
import {UZA_FUKUOKA_NOTICE,UZA_FUKUOKA_UPDATE,UZA_FUKUOKA_INITIAL_MEMBER_IDS,UZA_FUKUOKA_UPDATED_MEMBER_IDS} from './akb-moments-v64';
export * from './akb-members-v35';

const INITIAL_LABEL='2013年2月7日官方九州場預定名單';
const UPDATED_LABEL='2013年2月8日官方福岡場lane名單';
const SELECTABLE_THROUGH='2013-02-10'; // Temporary event-choice window, not a member tenure date.
const NOTICE_SOURCE=['AKB15-S680'];
const UPDATE_SOURCE=['AKB15-S689'];
const UPDATED_ONLY_IDENTITIES=[
  {id:'akb-person:614627867980',nameJa:'小林茉里奈'},
  {id:'akb-person:d5fd5a394a81',nameJa:'藤田奈那'},
  {id:'akb-person:74fd2e1a9062',nameJa:'大島涼花'},
  {id:'akb-person:be366f9cb57a',nameJa:'武藤十夢'},
] as const;
const NAME_BY_ID=new Map<string,string>([
  ['akb-person:f8804114dac9','入山杏奈'],['akb-person:46cd10bce615','川栄李奈'],['akb-person:67e340476ea3','菊地あやか'],
  ['akb-person:fa184c895afe','篠田麻里子'],['akb-person:5545b8b6c087','高橋朱里'],['akb-person:0c0fa9e4aee8','田野優花'],
  ['akb-person:f86d201d8df6','松井咲子'],['akb-candidate:g3-watanabe-mayu','渡辺麻友'],['akb-person:dcd620ed3005','横山由依'],
  ['akb-person:58aae5951bd8','板野友美'],['akb-person:1cf17106cc30','大島優子'],['akb-person:9c82b4b78cbd','永尾まりや'],
  ['akb-person:d05fc2cc24fd','柏木由紀'],['akb-person:5ac014f3a16b','加藤玲奈'],['akb-person:952eeb36702b','島崎遥香'],
  ['akb-person:e61474d7bdcf','藤江れいな'],['akb-person:9eaa4a1b979b','阿部マリア'],['akb-person:929437455f6b','大場美奈'],
  ['akb-person:d02d64016495','竹内美宥'],['akb-person:9381db0a943b','中村麻里子'],['akb-person:49281d430e8c','名取稚菜'],
  ['akb-person:cf99e21c2a6c','山内鈴蘭'],['akb-person:614627867980','小林茉里奈'],['akb-person:d5fd5a394a81','藤田奈那'],
  ['akb-person:74fd2e1a9062','大島涼花'],['akb-person:be366f9cb57a','武藤十夢'],
]);

const byId=new Map<string,BaseMember>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))]}]));
for(const row of UPDATED_ONLY_IDENTITIES){
  if(!byId.has(row.id))throw new Error(`H724 lane-list identity missing from canonical register: ${row.nameJa}`);
  if(byId.get(row.id)?.nameJa!==row.nameJa)throw new Error(`H724 lane-list identity/name mismatch: ${row.id}`);
}
const addScope=(memberId:string,momentId:string,groupLabel:string,evidenceFrom:string,sourceIds:string[])=>{
  const member=byId.get(memberId);
  const expectedName=NAME_BY_ID.get(memberId);
  if(!member||!expectedName||member.nameJa!==expectedName)throw new Error(`H724 roster member not resolved: ${memberId}`);
  if(member.eventScopes?.some(scope=>scope.momentId===momentId))throw new Error(`Duplicate H724 event scope: ${memberId}/${momentId}`);
  const scope:EventScope={momentId,groupLabel,evidenceFrom,sourceIds:[...sourceIds],selectableThrough:SELECTABLE_THROUGH,identityStatus:'resolved'};
  byId.set(memberId,{...member,sourceIds:[...new Set([...member.sourceIds,...sourceIds])],eventScopes:[...(member.eventScopes??[]),scope]});
};
for(const id of UZA_FUKUOKA_INITIAL_MEMBER_IDS)addScope(id,UZA_FUKUOKA_NOTICE,INITIAL_LABEL,'2013-02-07',NOTICE_SOURCE);
for(const id of UZA_FUKUOKA_UPDATED_MEMBER_IDS)addScope(id,UZA_FUKUOKA_UPDATE,UPDATED_LABEL,'2013-02-08',UPDATE_SOURCE);

const CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...BASE_EVENT_ROSTER_CONFIGS,
  [UZA_FUKUOKA_NOTICE]:{groupLabels:[INITIAL_LABEL],groupSize:16,selectableThrough:SELECTABLE_THROUGH,listTitle:'官方預定名單（16人）',noticeText:'這是2013年2月7日公布、只適用於福岡九州場的16名預定成員。它不證明活動完成或任何人實際出演；選擇一位只代表你想追讀該公告。'},
  [UZA_FUKUOKA_UPDATE]:{groupLabels:[UPDATED_LABEL],groupSize:26,selectableThrough:SELECTABLE_THROUGH,listTitle:'更新後的lane名單（26人）',noticeText:'這是2013年2月8日官方lane表中的26個姓名，不是完場名單。當中六人另被明確稱作追加參加／放送部成員；另四個未見於前一日16人表的姓名只在lane表出現，不能推定其加入時間。選擇一位只代表閱讀焦點。'},
};

export const EVENT_ROSTER_CONFIGS=CONFIGS;
export const AKB_MEMBERS:readonly BaseMember[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:BaseMember,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{const config=CONFIGS[momentId];const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja')});
export const eventRosterConfigFor=(momentId:string)=>CONFIGS[momentId];
