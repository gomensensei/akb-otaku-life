import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const rosterPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const register = JSON.parse(readFileSync(resolve(root, rosterPath), 'utf8'));
const scope = register.cohort_roster_scope_count_evidence.find((row) => row.id === 'team8-initial-2014-announced-intake');
if (!scope || scope.official_announced_member_count !== 47 || scope.scoped_roster_member_count !== 47) throw new Error('H648 requires the existing official 47-person initial Team 8 scope.');
if (scope.name_list_capture_status !== 'official_search_index_full_result; direct_historical_page_returns_404') throw new Error('H648 name evidence status changed; review the evidence before generating runtime data.');
if (scope.canonical_member_id_crosswalk_status !== 'all_47_names_exactly_mapped_to_existing_canonical_ids') throw new Error('H648 canonical ID crosswalk is no longer fully exact.');
const names = scope.member_name_rows;
if (names.length !== 47 || new Set(names.map((row) => row.name_ja)).size !== 47 || new Set(names.map((row) => row.canonical_member_id)).size !== 47 || new Set(names.map((row) => row.prefecture)).size !== 47) throw new Error('H648 requires 47 unique names, identities, and prefectures.');
if (names.some((row) => !row.name_ja || !row.prefecture || !/^akb-person:[a-f0-9]{12}$/.test(row.canonical_member_id))) throw new Error('H648 has an incomplete or malformed member crosswalk.');

const records = names.map((row) => `  {id:${JSON.stringify(row.canonical_member_id)},nameJa:${JSON.stringify(row.name_ja)},identityEvidenceFrom:'2014-04-03',sourceIds:['AKB15-S770','AKB15-S1253'],verification:'official_public_publication',eventScopes:[{momentId:'akb-2014-team8-first-reveal',groupLabel:'Team 8初期47名',subgroupLabel:${JSON.stringify(row.prefecture)},evidenceFrom:'2014-04-03',sourceIds:['AKB15-S770','AKB15-S1253'],selectableThrough:'2014-07-07',identityStatus:'resolved',nameEvidenceStatus:'official_search_index_only_direct_404'}]}`);
const output = `// growth-0.19.0 current unified event-scoped roster catalog. v18 remains frozen for 0.18 save/replay.
import * as V18 from './akb-members-v18';

export type EventScope=V18.EventScope&{subgroupLabel?:string;nameEvidenceStatus?:'direct_official_text'|'official_search_index_only_direct_404'};
export type AkbMemberRecord=Omit<V18.AkbMemberRecord,'eventScopes'>&{eventScopes?:EventScope[]};
export type EventRosterConfig=V18.EventRosterConfig;

export const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={
  ...V18.EVENT_ROSTER_CONFIGS,
  'akb-2014-team8-first-reveal':{groupLabels:['Team 8初期47名'],groupSize:47,selectableThrough:'2014-07-07',listTitle:'Team 8初披露47名',noticeText:'官方2014年活動報告確認首次公開47名成員；這份姓名與都道府縣對照來自官方搜尋索引保存的完整結果，舊歷史頁目前回傳404。每人只代表該次初披露名單，不等同完整Team 8歷代／當年在籍名冊，亦不證明玩家或成員曾參加某場活動。'}
};

const BASE_MEMBERS:readonly AkbMemberRecord[]=V18.AKB_MEMBERS.map((member)=>({...member,sourceIds:[...member.sourceIds],eventScopes:(member.eventScopes??[]).map((scope)=>({...scope,sourceIds:[...scope.sourceIds]}))}));
const TEAM8_INITIAL_ROSTER:readonly AkbMemberRecord[]=[
${records.join(',\n')}
];
const byId=new Map(BASE_MEMBERS.map((member)=>[member.id,member]));
for(const row of TEAM8_INITIAL_ROSTER){
  const existing=byId.get(row.id);
  if(!existing){byId.set(row.id,row);continue;}
  if(existing.nameJa!==row.nameJa)throw new Error('H648 canonical identity/name conflict for '+row.id);
  const eventScopes=[...(existing.eventScopes??[])];
  if(eventScopes.some((item)=>item.momentId==='akb-2014-team8-first-reveal'))throw new Error('Duplicate H648 Team 8 scope for '+row.id);
  eventScopes.push(...(row.eventScopes??[]));
  byId.set(row.id,{...existing,sourceIds:[...new Set([...existing.sourceIds,...row.sourceIds])],eventScopes});
}
export const AKB_MEMBERS:readonly AkbMemberRecord[]=[...byId.values()];
export const akbMember=(id:string)=>AKB_MEMBERS.find((member)=>member.id===id);
export const eventScopeFor=(member:AkbMemberRecord,momentId:string)=>member.eventScopes?.find((scope)=>scope.momentId===momentId);
export const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter((member)=>!!eventScopeFor(member,momentId)).sort((a,b)=>{
  const config=EVENT_ROSTER_CONFIGS[momentId];
  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||(left.subgroupLabel??'').localeCompare(right.subgroupLabel??'','ja')||a.nameJa.localeCompare(b.nameJa,'ja');
});
export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];
`;

writeFileSync(resolve(root, 'src/world/akb-members-v19.ts'), output, 'utf8');
console.log(JSON.stringify({ scope: scope.id, records: names.length, uniqueNames: new Set(names.map((row) => row.name_ja)).size, uniquePrefectures: new Set(names.map((row) => row.prefecture)).size, output: 'src/world/akb-members-v19.ts' }, null, 2));
