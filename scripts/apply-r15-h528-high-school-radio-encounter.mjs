import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H528-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', readme: 'README.md',
  report: 'docs/research/akb-2007-high-school-graduation-trip-radio-encounter-h528.md',
};
if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const relative of Object.values(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H527' || summary.h527_validated !== true || summary.h527_validation_passed !== 534 || sources.length !== 2107 || claims.length !== 2221 || events.length !== 1577 || matrix.counts.rows !== 512 || matrix.counts.checks !== 511 || matrix.counts.gap !== 494 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error('Unexpected H528 pre-apply baseline; inspect current state before applying.');
}
const sourceId = 'AKB15-S2112', claimId = 'AKB15-C2230', eventId = 'akb-2007-akiba-high-school-graduation-trip-radio-surprise-meet';
if (sources.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) || events.some((row) => row.id === eventId) || matrix.rows.some((row) => row.id === 'H528')) throw new Error('Possible duplicate H528 record exists.');

const source = {
  id: sourceId,
  title: 'ORICON同期報道索引：AKB48秋葉原高校畢業旅行企劃驚喜會面',
  url: 'https://www.oricon.co.jp/news/43106/',
  published_at: '2007-03-20T13:00:00+09:00',
  publication_date_status: 'ORICON search-index excerpt dates the story 2007-03-20 13:00 JST; the original article body returned a cache miss during the 2026-11-19 retrieval.',
  retrieved_at: '2026-11-19',
  retrieval_status: 'Search-index excerpt states that AKB48 members met 20 listeners who were graduating high school that spring, as a project of やまだひさしのラジアンリミテッドDX, in Akihabara. It describes the weekday 1 a.m. JFN 36-station network programme generally. Direct opening of the article failed with a cache miss; no names, exact venue, entry rules, travel details or as-run broadcast slot are available in the excerpt.',
  source_level: 'B_contemporaneous_media_report_search_excerpt',
  observed_via: 'ORICON article title, date/time and excerpt surfaced in web search on 2026-11-19. Direct URL opening returned cache miss. Preserve only the visible excerpt; do not infer the full article, cast or exact radio airing.',
  content_sensitivity: 'public_group_promotion_and_youth_life_stage; no personal listener identities inferred',
  rights_status: 'Title/metadata and concise paraphrase only; no full article or photograph copied.',
  claims: [claimId],
};
const claim = {
  id: claimId,
  claim: 'ORICON於2007-03-20 13:00的同期報道搜尋索引摘錄稱，AKB48成員在秋葉原與20名當年春季高中畢業的聽眾驚喜會面，屬於「やまだひさしのラジアンリミテッドDX」節目企劃。摘錄並以一般資料描述節目為JFN系36局網絡、平日深夜1時播放；不能據此推定該企劃的實際廣播時段、36台同時播出、個別地域收聽或玩家接觸。原文頁直連回傳cache miss，故不補成員姓名、具體場址、報名／遴選資格、旅費及參加者身份。',
  source_ids: [sourceId],
  event_date: '2007-03-20',
  known_since: '2007-03-20T13:00:00+09:00',
  date_precision: 'Same-day contemporaneous media search excerpt; exact meet time and radio as-run time unknown.',
  verification_status: 'ORICON search-index excerpt reports the meeting; direct article page returned a cache miss, so the claim is limited to the visible excerpt and is not independently cross-confirmed in this batch.',
  claim_type: 'AKB48_RADIO_PROMOTION_HIGH_SCHOOL_GRADUATION_TRIP_REPORTED_MEET',
  module: 'GROUP_PUBLIC_ENCOUNTERS_AND_LIFE_STAGE',
  sensitivity: 'normal',
  content_sensitivity: 'public_group_event_and_listener_life_stage',
  rights_status: 'Concise paraphrase only; no full report text or photo copied.',
  content_review_status: 'Keep the unnamed 20 listeners aggregated. Do not invent contest rules, identify participants, assume they were prior fans, or claim that the meet itself aired live on all 36 network stations.',
};
const event = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2007-03-20', known_since: '2007-03-20T13:00:00+09:00',
  kind: 'reported_group_surprise_meet_with_high_school_graduation_trip_listeners',
  source_ids: [sourceId], claim_ids: [claimId],
  verification_status: 'One same-day ORICON search excerpt reports the meeting. The original page was not directly retrievable in this batch; use only the excerpt and do not infer named cast, exact time or broadcast occurrence.',
  actual_attendance: 'ORICON excerpt reports a group of 20 graduating-high-school listeners; no individual roster or independent headcount is available.',
  event_access: 'Reported as a radio-programme project and a surprise meeting in Akihabara. Entry, selection, trip costs, exact site, general access and any programme broadcast of the meeting are unknown.',
  scope_note: 'Group-only meeting record. The adjacent Starter Kit release does not prove the 20 participants bought it or were AKB48 fans before the event.',
  playability: 'research_only; possible future fiction may let a player hear about a radio-linked graduation-trip encounter or discuss a similar trip with classmates. The source does not establish entry eligibility or odds, regional signal access, a broadcast slot or player participation; no runtime behavior is implemented.',
};
sources.push(source); claims.push(claim); events.push(event);
matrix.rows.push({
  id: 'H528',
  subject: '2007秋葉原高中畢業旅行廣播企劃會面（ORICON同期搜尋摘錄）',
  year_range: 'ORICON result: 2007-03-20 13:00 JST; reported meeting on 2007-03-20; exact event/broadcast time unknown',
  claim_ids: [claimId], claim_source: paths.claims,
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'ORICON同日搜尋索引摘錄稱AKB48成員在秋葉原與20名當年春季高中畢業聽眾驚喜會面，屬「やまだひさしのラジアンリミテッドDX」企劃；其JFN 36局與平日深夜1時資料只指一般節目背景。原文直連cache miss；保留媒體報道層級，不推成完整實播、各台覆蓋、先前入坑、具名成員、玩家資格／抽選／旅費或現場普遍開放。僅增群體事件，不加成員／人年／presence。任何人生分支research-only。',
  evidence: [`${paths.sources}#${sourceId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, paths.report],
  research_status: 'One same-day search-index media report supports a group encounter and life-stage framing; no member-specific row or date-presence added. The original article and exact broadcast/entry conditions remain unverified.',
  note: 'Unknown: original ORICON article body, named members, venue/time, how the 20 listeners were selected, travel subsidy, exact programme segment/as-run and regional reception.',
});
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H528', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H528 records one ORICON same-day search-index excerpt about an AKB48 surprise meeting with 20 listeners graduating high school in spring 2007, as a radio-programme project in Akihabara. The original article returned a cache miss; no member names, selection details, exact venue/time, as-run radio slot or participant identities are inferred.',
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 1, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_count: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_member_year_names: [], latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0, latest_batch_topic_counts: {}, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'ORICON same-day search-index excerpt; direct article page returned cache miss.',
  latest_batch_note: 'High-school graduation trip and radio-link story captured at group level only. No member cast, selection rule, local reception or prior fan identity is established.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, h528_sources_added: 1, h528_claims_added: 1,
  h528_group_events_added: 1, h528_member_event_candidates_added: 0, h528_new_member_years_added: 0,
  h528_date_evidence_facts_added: 0, h528_identity_records_added: 0, h528_runtime_changed: false,
  h528_validated: false, h528_validation_passed: null, h528_validation_failed: null,
  h528_validation_scope: 'R15 source/claim/event/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events);
writeJson(paths.matrix, matrix); writeJson(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H528', backup, additions: { sources: 1, claims: 1, groupEvents: 1, memberCandidates: 0, memberYears: 0, dateFacts: 0, identities: 0, runtimeChanged: false }, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: summary.member_event_candidates, memberYears: summary.known_verified_member_year_records, dateFacts: summary.member_date_evidence_facts, matrix: matrix.counts } }, null, 2));
