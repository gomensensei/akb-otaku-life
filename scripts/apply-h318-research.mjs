import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, paths[key]), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('members');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary'), validation = read('validation');
const roster = JSON.parse(readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-roster-register.json'), 'utf8'));
const baseline = { sources: 1369, claims: 1377, events: 1072, members: 3990, rows: 305, checks: 304, gaps: 288, years: 989, dateFacts: 2586, passed: 319 };
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || memberEvents.length !== baseline.members ||
    matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks || matrix.counts.gap !== baseline.gaps ||
    coverage.counts.source_member_event_candidate_rows !== baseline.members || coverage.counts.known_verified_member_year_records !== baseline.years ||
    coverage.counts.verified_member_year_denominator !== null || roster.counts.member_date_evidence_facts !== baseline.dateFacts ||
    validation.passed !== baseline.passed || validation.failed !== 0) {
  throw new Error('H318 baseline changed; refusing to apply to an unexpected corpus.');
}
const ids = { source: 'AKB15-S1371', claim: 'AKB15-C1378', event: 'akb-2009-kohaku-performance-confirmed-by-2010-member-post', matrix: 'H318' };
const url = 'https://www.oricon.co.jp/news/72117/full/';
const event = events.find((row) => row.id === ids.event);
if (sources.some((row) => row.id === ids.source || row.url === url) || claims.some((row) => row.id === ids.claim) ||
    events.filter((row) => row.id === ids.event).length !== 1 || matrix.rows.some((row) => row.id === ids.matrix)) {
  throw new Error('H318 source/claim/matrix ID collision or missing existing performance event.');
}
if (!event.source_ids.includes('AKB15-S499') || !event.claim_ids.includes('AKB15-C483') || event.event_date !== '2009-12-31' ||
    event.member_ids.length !== 0 || event.member_names_ja.length !== 0) {
  throw new Error('H318 needs the existing group-only 2009 performance row and must not promote a complete cast.');
}

const backupDir = path.resolve(root, 'output/r15/backups/h318-before-apply-attempt2');
mkdirSync(backupDir, { recursive: false });
for (const relative of [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary, paths.validator]) {
  const source = path.resolve(root, relative), target = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(source, target);
}

sources.push({
  id: ids.source,
  title: 'ORICON同期會後報道：第60回NHK紅白 AKB48以72人編成演出',
  url,
  published_at: '2009-12-31T23:55:00+09:00',
  publication_date_status: 'The directly opened ORICON article displays 2009-12-31 23:55 JST and describes the just-aired 60th NHK Kōhaku.',
  retrieved_at: '2026-11-15',
  source_level: 'B_contemporaneous_national_press_post_broadcast_report_directly_opened',
  observed_via: 'Directly opened ORICON post-broadcast report dated 2009-12-31 23:55 JST. It says the 60th NHK Kōhaku took place on December 31 at NHK Hall and reports that AKB48 performed in a record-high 「72人編成」. The article does not name the 72 people or explain their AKB48/sister-group affiliation breakdown; do not infer a complete roster from its group headline.',
  content_sensitivity: 'Public live-broadcast reporting; no private information.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'ORICON article directly opened; the report is explicitly timestamped after the 2009-12-31 broadcast and includes the reported 72-person formation wording.',
});
claims.push({
  id: ids.claim,
  claim: 'ORICON於2009-12-31 23:55刊出的第60回紅白會後報道稱，節目於12月31日在東京・渋谷NHKホール舉行，AKB48以「紅白史上最多の72人編成」進行演出。這是同期媒體對實際團體舞台與編制人數的報述；報道沒有列出72人的具名名單或AKB48／姊妹團分項，也不證明任何玩家當晚觀看。',
  source_ids: [ids.source],
  event_date: '2009-12-31',
  known_since: '2009-12-31',
  valid_from: null,
  valid_to: null,
  date_precision: 'ORICON reports the event and is timestamped 2009-12-31 23:55 JST, shortly after the broadcast. It gives a group-level 72-person formation description only.',
  verification_status: 'One directly opened contemporaneous post-broadcast ORICON report confirms the group-level performance and reports a 72-person formation; the identities and group breakdown are not supplied.',
  claim_type: '2009_60TH_KOHAKU_AKB48_POST_BROADCAST_72_PERSON_FORMATION_REPORT',
  module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public broadcast reporting; no private information.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Record 「72人編成」 as ORICON’s contemporary wording for the performance, not as a verified canonical member roster. Do not infer 72 AKB48-contract members, a sister-group breakdown, individual identities, or relation to the separate December 29 rehearsal count.',
  content_review_status: 'A fictional viewer could notice a large group formation if the player had suitable broadcast access and chose to watch; work, family, school, household viewing choices or later news may produce different routes. The source does not establish any player’s access or response. No viewing, memory, fan growth or runtime is implemented.',
});
event.source_ids.push(ids.source);
event.claim_ids.push(ids.claim);
event.status_timeline = [
  {
    status: 'official_member_authored_post_recalls_2009_year_end_group_performance',
    date: '2010-01-01',
    source_ids: ['AKB15-S499'],
    note: 'The official post names 「RIVERサプライズ！紅白Remix」 and says research students participated in 「涙サプライズ！」; it does not give a complete cast.',
  },
  {
    status: 'contemporaneous_post_broadcast_ORICON_report_confirms_group_stage_and_reports_72_person_formation',
    date: '2009-12-31',
    source_ids: [ids.source],
    note: 'Directly opened article timestamped 23:55 JST; 72 is the outlet’s group-level formation wording, not a named cast list or group-affiliation breakdown.',
  },
];
event.verification_status = 'The AKB48 official member-authored post published 2010-01-01 recalls the December 31 group performance and names the medley title; the directly opened ORICON post-broadcast report dated 2009-12-31 independently confirms the NHK Hall broadcast and reports a 72-person formation. Neither source supplies a complete named stage roster or group breakdown; complete performer list not given.';
event.actual_attendance = 'The official post and contemporaneous ORICON article support an actual AKB48 group performance. ORICON reports a 72-person formation but does not name those 72 people or state a group-by-group breakdown; no player viewing or audience list is inferred.';
event.playability = 'Research-only: a fictional player with a locally available broadcast route may watch the group stage, miss it due to work, school or household plans, or learn of it later through a source path. The 72-person formation report can prompt curiosity, but does not identify every member. No reception, viewing, choice, memory, fan-growth effect or save/replay behavior is implemented.';
event.scope_note += ' ORICON’s post-broadcast report adds a reported 72-person formation for the December 31 performance. This is distinct from H317’s December 29 rehearsal article index, which used tentative 100-plus wording; neither figure supplies a full roster, and the two reports must not be averaged, merged, or interpreted as the same attendance scope.';

matrix.rows.push({
  id: ids.matrix,
  subject: '2009-12-31第60回NHK紅白：本番演出與ORICON報述72人編成',
  year_range: 'Broadcast and post-broadcast report dated 2009-12-31; 72 is a contemporary outlet’s formation count, not a named roster',
  claim_ids: [ids.claim],
  claim_source: paths.claims,
  research_status: 'ORICON會後報道直讀確認第60回紅白在NHKホール於12/31舉行，並稱AKB48以「72人編成」演出；既有2010-01-01 AKB官方成員署名帖回述團體演出及《RIVERサプライズ！紅白Remix》。沒有具名72人名單或組別分布。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把ORICON「72人編成」保存為同期報道的演出編制描述，不展開成72人名單或推定AKB48／SKE48／SDN48等組別分布。與H317 12/29彩排索引的「100人以上」分開保留，因日期、報道與事件階段不同，不可平均或視為相同範圍。玩家可依家中節目安排、工作／學校／家庭時間及經來源核實的地域播出入口選擇觀看、錯過或稍後得知；本批未驗收任何地區接收或個人觀看，未接runtime／存檔／replay。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S499',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C483',
    'data/research/2026-10-25-akb-milestones/sources.json#' + ids.source,
    'data/research/2026-10-25-akb-milestones/claims.json#' + ids.claim,
    'data/research/2026-10-25-akb-milestones/events.json#' + ids.event,
    'docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H318 adds one directly opened contemporaneous post-broadcast source and claim, and enriches the existing group-only December 31 event; zero new group-event rows, member rows, identities, member-years or lifecycle date facts. The 72-person description is not expanded into names or affiliations.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length ||
    matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H318 history matrix count reconciliation failed.');

let validatorText = readFileSync(path.resolve(root, paths.validator), 'utf8');
const replacements = [
  [/sources\.length===1369/g, 'sources.length===1370'],
  [/claims\.length===1377/g, 'claims.length===1378'],
  [/historyMatrix\.counts\.rows===305/g, 'historyMatrix.counts.rows===306'],
  [/historyMatrix\.counts\.checks===304/g, 'historyMatrix.counts.checks===305'],
  [/historyMatrix\.counts\.gap===288/g, 'historyMatrix.counts.gap===289'],
];
for (const [pattern, replacement] of replacements) {
  const before = validatorText;
  validatorText = validatorText.replace(pattern, replacement);
  if (validatorText === before) throw new Error('H318 expected validator aggregate token missing: ' + pattern);
}
const marker = 'const result = {';
const checkName = "check('H318 confirms the post-broadcast 72-person formation report without inventing its roster'";
if (!validatorText.includes(marker) || validatorText.includes(checkName)) throw new Error('H318 validator insertion point missing or duplicate.');
const test = `
check('H318 confirms the post-broadcast 72-person formation report without inventing its roster', () => {
 const source=sources.find(x=>x.id==='AKB15-S1371'), claim=claims.find(x=>x.id==='AKB15-C1378');
 const event=groupEvents.find(x=>x.id==='akb-2009-kohaku-performance-confirmed-by-2010-member-post'), row=historyMatrix.rows.find(x=>x.id==='H318');
 const report=readFileSync(resolve(root,'docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md'),'utf8');
 requireValue(source?.url==='https://www.oricon.co.jp/news/72117/full/'&&source.source_level.includes('post_broadcast_report_directly_opened')&&source.observed_via.includes('72人編成')&&source.retrieval_status.includes('directly opened'),'H318 must preserve the directly opened contemporaneous ORICON report');
 requireValue(claim?.event_date==='2009-12-31'&&claim.claim.includes('72人編成')&&claim.claim.includes('沒有列出72人的具名名單')&&claim.scope.includes('Do not infer 72 AKB48-contract members'),'H318 must attribute the number and prohibit roster inference');
 requireValue(event?.source_ids.includes('AKB15-S499')&&event.source_ids.includes('AKB15-S1371')&&event.claim_ids.includes('AKB15-C483')&&event.claim_ids.includes('AKB15-C1378')&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.scope_note.includes('distinct from H317'),'H318 must enrich the existing group-only broadcast without inventing members or merging the rehearsal count');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1378'&&row.acceptance_contract.includes('未接runtime'),'H318 matrix must remain an unimplemented player-access gap');
 requireValue(report.includes('72人編成')&&report.includes('H317')&&report.includes('具名名單')&&report.includes('research-only'),'H318 report must distinguish the performance count from the rehearsal excerpt and preserve runtime status');
 requireValue(historyMatrix.counts.rows===306&&historyMatrix.counts.checks===305&&historyMatrix.counts.gap===289&&sources.length===1370&&claims.length===1378&&groupEvents.length===1072&&memberEvents.length===3990&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H318 must add no group event row, member candidate, new year, identity or lifecycle-date fact');
});
`;
validatorText = validatorText.replace(marker, test + marker);
writeFileSync(path.resolve(root, paths.validator), validatorText, 'utf8');

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  latest_research_batch: ids.matrix, latest_batch: ids.matrix,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  latest_research_batch_note: 'H318 adds a directly opened ORICON post-broadcast report dated 2009-12-31, which says AKB48 performed in a reported 72-person formation. It enriches the existing official-member-post event; no named cast or AKB48/sister-group breakdown is inferred, and the H317 100-plus rehearsal snippet remains separate.',
  latest_batch_note: 'H318: one ORICON source and claim update the existing group-only 2009-12-31 Kōhaku event; zero new member candidates or year/identity/date facts.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0, latest_batch_new_member_years_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 0, latest_batch_member_event_rows_promoted: 0,
  latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [], latest_batch_runtime_changed: false,
  latest_batch_topic_counts: {},
  research_validation_passed: 320, research_validation_failed: 0,
  member_year_coverage: {
    ...summary.member_year_coverage,
    known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
    verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
    source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
    latest_batch_member_event_rows: 0, latest_batch_new_member_years: 0, latest_batch_sources_added: 1,
    latest_batch_claims_added: 1, latest_batch_group_events_added: 0, latest_batch_completed_member_topics: 0,
    latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  },
});

const report = `# H318｜2009年第60回NHK紅白的72人編成報道與實際接觸差異

## 同期會後報道能確認的內容

ORICON於2009年12月31日23:55刊出的會後報道，記錄第60回NHK紅白於當日在東京・渋谷NHKホール舉行，並稱AKB48以「紅白史上最多の72人編成」演出。這是同期媒體對實際本番的群體級報道，與H317的12月29日彩排索引不同：H317索引使用「100人以上」概數，且原文cache miss；H318的ORICON報道則直接開啟，寫「72人編成」。兩數涉及不同報道、日期階段和表述，不應合併或平均。

AKB48官方於2010年1月1日刊出的9期研究生高松恵理署名帖，回述2009年最後一天的紅白表演、提到《RIVERサプライズ！紅白Remix》，並稱研究生參與《涙サプライズ！》。兩來源交叉支持團體演出及歌名資訊，但沒有列出72人的完整名單，亦沒有說清AKB48與姊妹團的逐組構成；本稿不建立完整具名名單。ORICON的「72人編成」原樣保留為媒體描述，不能自行轉成72位AKB48正式成員或全體48 Group的分組名冊。

## 玩法研究角度（未實作）

- 玩家若在當地能收看、當晚有空並能使用家中電視，可以選擇看直播；家人想看其他節目、臨時加班、照顧弟妹或不感興趣，都可能令玩家錯過。
- 沒看直播的玩家仍可在翌日新聞、同學或同事談話中得知紅白舞台；跨國收視、海外授權、地方播送及單一玩家的新聞來源仍要按地域另找證據，不能假設人人能看。
- 對新飯或多年後回坑者，72人的群體規模可成為理解早期大型電視曝光的入口；個人可以覺得熱鬧、只記得一首歌、對人數沒感覺或直接略過。
- 不建立完整cast，不自動加粉絲度、指定推し或稱號；來源只證明媒體報述，不提供玩家觀看或反應。此研究尚未接入runtime、存檔或replay。

## 入庫與驗收

- 新增1份ORICON同期會後報道（S1371）、1項主張（C1378），更新既有2009-12-31團體演出事件；沒有新增事件表行。
- 新增0成員候選／身份／人年／日期履歷事實。Matrix新增H318一列，runtime仍為gap。
- Corpus：1,370來源／1,378主張／1,072團體事件／3,990成員事件候選；989已核人年、完整分母unknown、2,586日期事實。
- History matrix：306列／305檢查／289 gap／16 partial／1 reference／0 full；指定研究validator預期320/320，執行結果為準。
- research-only；runtime、存檔、replay、凍結0.11均未改。

## 來源

1. [ORICON同期會後報道](https://www.oricon.co.jp/news/72117/full/)（2009-12-31 23:55 JST，直讀）：確認第60回於12月31日在NHKホール舉行並報述「72人編成」，沒有具名72人名單或所屬組別拆分。
2. [AKB48官方新聞：高松恵理新年網誌](https://www.akb48.co.jp/news/detailpage/6181)（2010-01-01，既有來源S499）：官方成員署名回述《RIVERサプライズ！紅白Remix》及研究生參與《涙サプライズ！》，不列完整cast。
`;
writeFileSync(path.resolve(root, 'docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md'), report, 'utf8');
write('sources', sources); write('claims', claims); write('events', events); write('matrix', matrix); write('summary', summary);
console.log(JSON.stringify({ batch: 'H318', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrix: matrix.counts, updatedEvent: event.id, backupDir }, null, 2));
