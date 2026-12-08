// H711: event-scoped 2010 janken participant selector. The complete names come from one secondary transcription.
import {AKB_MEMBERS as BASE_MEMBERS,EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS} from './akb-members-v28';
import type {AkbMemberRecord as BaseMember,EventRosterConfig,EventScope} from './akb-members-v28';
export * from './akb-members-v28';

const MOMENT='akb-2010-janken-tournament-oricon-and-roster-report';
const GROUP_LABEL='2010-09-21第19張單曲猜拳大會具名參賽者';
const SELECTABLE_THROUGH='2026-10-23'; // Game archive window only; not an AKB membership date.
const SOURCE_IDS=['AKB15-S414','AKB15-S480','AKB15-S482'];
const JANKEN_ROSTER_SOURCE_ID='AKB15-S482';
const MEMBERS=[
  {
    id: "akb-person:250f9d11106e",
    nameJa: "石田晴香",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:d49b6f930135",
    nameJa: "小嶋陽菜",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:ff3ba6b79038",
    nameJa: "内田眞由美",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:10c4d382c1d4",
    nameJa: "宮崎美穂",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:1a789dea6896",
    nameJa: "仁藤萌乃",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:1cf17106cc30",
    nameJa: "大島優子",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:1db386f46abf",
    nameJa: "佐藤夏希",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:25421e751160",
    nameJa: "野中美郷",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:268d09987699",
    nameJa: "峯岸みなみ",
    identityStatus: 'resolved'
  },
  {
    id: "akb-candidate:2ki-masuda-yuka",
    nameJa: "増田有華",
    identityStatus: 'candidate'
  },
  {
    id: "akb-person:341d41227184",
    nameJa: "倉持明日香",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:3aff7e2c8c8d",
    nameJa: "奥真奈美",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:4677fcfefb2e",
    nameJa: "佐藤すみれ",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:46bb449f25c1",
    nameJa: "田名部生来",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:4be98a066377",
    nameJa: "佐藤亜美菜",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:4d0591b9bcdb",
    nameJa: "平嶋夏海",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:4d6f30258f7a",
    nameJa: "中塚智実",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:58aae5951bd8",
    nameJa: "板野友美",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:5c726a530349",
    nameJa: "指原莉乃",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:5f82c6a406b1",
    nameJa: "小林香菜",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:614627867980",
    nameJa: "小林茉里奈",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:61afe6149b43",
    nameJa: "鈴木まりや",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:67e340476ea3",
    nameJa: "菊地あやか",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:6df6b6046973",
    nameJa: "前田敦子",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:6e30a19da54e",
    nameJa: "宮澤佐江",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:87231df49b63",
    nameJa: "大家志津香",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:893bd299b707",
    nameJa: "河西智美",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:9381db0a943b",
    nameJa: "中村麻里子",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:9c82b4b78cbd",
    nameJa: "永尾まりや",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:a899b22c255e",
    nameJa: "米沢瑠美",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:b112fb4e7fb7",
    nameJa: "松原夏海",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:b264a34e48ed",
    nameJa: "秋元才加",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:b44351c409fd",
    nameJa: "北原里英",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:b6a51f4e8000",
    nameJa: "岩佐美咲",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:b74d55ad9b06",
    nameJa: "高橋みなみ",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:ba0207174e40",
    nameJa: "近野莉菜",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:bb56fd47f677",
    nameJa: "梅田彩佳",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:d05fc2cc24fd",
    nameJa: "柏木由紀",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:d1345d339665",
    nameJa: "仲川遥香",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:d3e528ee5c4d",
    nameJa: "前田亜美",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:e339e66c49e4",
    nameJa: "多田愛佳",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:e61474d7bdcf",
    nameJa: "藤江れいな",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:ecafea03dcdf",
    nameJa: "小森美果",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:f000fa7cb0c4",
    nameJa: "中田ちさと",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:f1ddb5551ebd",
    nameJa: "片山陽加",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:f86d201d8df6",
    nameJa: "松井咲子",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:fa184c895afe",
    nameJa: "篠田麻里子",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:fcb20afe6315",
    nameJa: "仲谷明香",
    identityStatus: 'resolved'
  },
  {
    id: "akb-person:fe5dc9d9c394",
    nameJa: "高城亜樹",
    identityStatus: 'resolved'
  },
  {
    id: "akb-candidate:g10-nakamata-shiori",
    nameJa: "仲俣汐里",
    identityStatus: 'candidate'
  },
  {
    id: "akb-candidate:g3-watanabe-mayu",
    nameJa: "渡辺麻友",
    identityStatus: 'candidate'
  }
] as const;
type H711Member=Omit<BaseMember,'eventScopes'|'verification'>&{
 verification:BaseMember['verification']|'source_limited_janken_roster';
 eventScopes?:EventScope[];
};
export const H711_JANKEN_MEMBER_IDS=MEMBERS.map(member=>member.id);
export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
 ...BASE_EVENT_ROSTER_CONFIGS,
 [MOMENT]:{groupLabels:[GROUP_LABEL],groupSize:51,selectableThrough:SELECTABLE_THROUGH,listTitle:'猜拳大會51名具名參賽者',noticeText:'這份名單依AKB48＠メモリスト的逐場轉錄；AKB48官方DVD目錄支持51種參賽者照片變體的總數，但不是官方完整具名成員表。未具名退賽對手不加入第52人；身份對應仍待核者會保留候選標記。名單自選期限至遊戲資料截止日，只是本作檔案選擇窗口，不是成員在籍期限。'}
};
const byId=new Map<string,H711Member>(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:(member.eventScopes??[]).map(scope=>({...scope,sourceIds:[...scope.sourceIds]}))} as H711Member]));
for(const row of MEMBERS){
 let member=byId.get(row.id);
 if(member&&member.nameJa!==row.nameJa)throw new Error('H711 janken identity mismatch: '+row.id);
 if(!member)member={id:row.id,nameJa:row.nameJa,identityEvidenceFrom:'2010-09-22',sourceIds:[JANKEN_ROSTER_SOURCE_ID],verification:'source_limited_janken_roster',eventScopes:[]} as H711Member;
 if(member.eventScopes?.some(scope=>scope.momentId===MOMENT))throw new Error('Duplicate H711 janken scope: '+row.id);
 const scope:EventScope={momentId:MOMENT,groupLabel:GROUP_LABEL,evidenceFrom:'2010-09-22',sourceIds:[JANKEN_ROSTER_SOURCE_ID],selectableThrough:SELECTABLE_THROUGH,identityStatus:row.identityStatus};
 byId.set(row.id,{...member,sourceIds:[...new Set([...member.sourceIds,JANKEN_ROSTER_SOURCE_ID])],eventScopes:[...(member.eventScopes??[]),scope]});
}
export const AKB_MEMBERS:readonly H711Member[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:H711Member,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
 const config=EVENT_ROSTER_CONFIGS[momentId];const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
 return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
