import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H521-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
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
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H520' || sources.length !== 2092 || claims.length !== 2208 || events.length !== 1567 || matrix.counts.rows !== 505 || matrix.counts.checks !== 504 || matrix.counts.gap !== 487) {
  throw new Error('Unexpected H521 pre-apply baseline; inspect current state before applying.');
}

const sony = sources.find((row) => row.id === 'AKB15-S315');
if (!sony || sony.url !== 'https://www.akb48-web.com/m_media.html') throw new Error('H521 reused official Sony Music source S315 is missing or changed.');
if (!sony.observed_via.includes('H520: directly reopened')) throw new Error('H520 Sony-page observation must be present before H521 reuse.');
sony.observed_via += ' H521: directly reopened 2026-11-19; the Radio section lists the 2007-09-17 BAY FM 「bayfm Holiday Special bayfm meets AKB48」, 13:00–16:00, and says AKB48 would appear live. This is an official schedule/announcement, not proof that the entire programme aired as listed or that an individual heard it.';

const newSource = {
  id: 'AKB15-S2097',
  title: 'cinderella story：2007-09-17 bayfm Holiday Special月別檔案搜尋摘錄',
  url: 'https://uranokazumi.hatenadiary.jp/archive/2007/09',
  published_at: '2007-09-17',
  publication_date_status: 'A search-index excerpt from the monthly archive associates the relevant entry with 2007-09-17. The original entry page and its full timestamp were not directly retrieved.',
  retrieval_status: 'The monthly archive and individual entry returned cache miss when opened; the search tool exposed a dated entry heading and a short excerpt only. Treat all details as one author’s attributed report, not independently verified broadcast or attendance data.',
  retrieved_at: '2026-11-19',
  source_level: 'C_contemporaneous_single_fan_blog_search_index_excerpt',
  observed_via: 'A web-search result for the author-maintained September 2007 Hatena archive exposed a 2007-09-17 entry headed 「Holiday Special AKB48 2ndStage〜Dreamin\' Girls〜」. The visible excerpt says the author skipped the preliminary intro quiz, could listen to about half of the on-air programme, and had made a recording. Direct retrieval of the archive and individual entry failed. This supports only one person’s dated account and stated listening/recording choice; it does not identify the author, establish the official stage subtitle, confirm full transmission, prove the recording’s completeness or later playback, or represent other listeners.',
  content_sensitivity: 'public_single_person_fan_account; omit username and unrelated personal details; do not generalize the individual preference or schedule',
  rights_status: 'Bibliographic metadata and concise factual paraphrase only; no full entry text or image copied.',
  claims: ['AKB15-C2217', 'AKB15-C2218'],
};

const newClaims = [
  {
    id: 'AKB15-C2217',
    claim: 'AKB48官方Sony Music媒體頁在2007-09-17列出BAY FM「bayfm Holiday Special bayfm meets AKB48」，安排於9月17日（星期一・祝日）13:00–16:00，並稱AKB48將以生出演方式參與。此為官方排程／宣傳，不提供完整當日流程、逐人成員名單或整段節目實際播畢紀錄。',
    source_ids: ['AKB15-S315'],
    event_date: '2007-09-17',
    known_since: null,
    date_precision: 'Sony Music’s official media page displays a 2007/09/17 heading and the planned 13:00–16:00 slot. The original page-post timestamp is not established.',
    verification_status: 'Directly reopened official AKB48 Sony Music media page; supports the announced special and planned time, not a full as-run record.',
    claim_type: 'BAYFM_AKB48_HOLIDAY_SPECIAL_ANNOUNCED_SCHEDULE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_scheduled_group_media_work',
    rights_status: 'Concise paraphrase only; no programme audio or video copied.',
    content_review_status: 'Do not infer a full broadcast, a complete cast, household reception or regional signal access from the promotional entry.',
  },
  {
    id: 'AKB15-C2218',
    claim: '一個標示為2007-09-17的同期粉絲月別檔案搜尋摘錄，稱作者略過イントロクイズ預賽、聽到約半段特番並自行錄音。原文頁未能直讀；此只支持一位作者的個人敘述，不能確認全節目播出、錄音完整度、其後重聽、現場入場或其他聽眾的經歷。',
    source_ids: ['AKB15-S2097'],
    event_date: '2007-09-17',
    known_since: null,
    date_precision: 'The monthly archive search result displays the entry under 2007-09-17; the individual entry and exact time were not directly retrieved.',
    verification_status: 'Search-index excerpt only; a single author’s statement is attributed and bounded. Direct page retrieval returned a cache miss.',
    claim_type: 'SINGLE_FAN_REPORTED_PARTIAL_BAYFM_LISTENING_AND_RECORDING',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_single_person_fan_account; no username or private traits retained',
    rights_status: 'Limited factual paraphrase only.',
    content_review_status: 'Do not identify the author’s preferred person from the ambiguous 「miho」 wording; do not generalize the skip choice, infer attendance, or claim the recording was later replayed.',
  },
];

const eventId = 'akb-2007-bayfm-holiday-special-partial-listener-report';
const newEvent = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-09-17',
  known_since: null,
  kind: 'announced_bayfm_holiday_special_with_one_reported_partial_listener',
  source_ids: ['AKB15-S315', 'AKB15-S2097'],
  claim_ids: ['AKB15-C2217', 'AKB15-C2218'],
  verification_status: 'Official artist-media source announced a 13:00–16:00 BAY FM holiday special and live AKB48 appearance. One search-indexed contemporaneous fan archive excerpt, whose full page could not be retrieved, reports that its author listened to about half and recorded it. This is not a complete as-run record, audience survey, or individual member-appearance log.',
  actual_attendance: 'No in-person attendance is established. A single author’s archive excerpt reports partial listening and recording; exact listening window, signal/location, recording completeness and later playback are unknown.',
  event_access: 'The official announcement gives the BAY FM 13:00–16:00 schedule. Historical transmitter reach, reception by prefecture, online access, devices, costs, recording access for other listeners and any replay availability are unknown.',
  scope_note: 'The subtitle 「2ndStage〜Dreamin\' Girls〜」 is visible only in the fan archive heading and is not promoted to an official title. The fan excerpt’s intro-quiz choice and partial listening remain one attributed listener account. No member is named or inferred; no member-year candidate, identity or date-presence fact is added.',
  playability: 'research_only; an original player route may include choosing whether to follow a scheduled holiday-radio window, listening only to part, recording for possible later use, skipping an interactive segment, missing the time, or never encountering the special. Only one listener’s partial-listening, skip and recording report is sourced; all other player paths are fictional possibilities, not implemented or playtested.',
};

const matrixRow = {
  id: 'H521',
  subject: '2007 BAY FM假日特別節目與單一聽眾的部分收聽記錄',
  year_range: '2007-09-17; official 13:00–16:00 schedule plus one archive search excerpt dated the same day',
  claim_ids: ['AKB15-C2217', 'AKB15-C2218'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '以AKB官方Sony Music媒體頁記錄2007-09-17 13:00–16:00 BAY FM假日特番及AKB48生出演宣傳；同日粉絲月別檔案搜尋摘錄僅支持一位作者略過イントロクイズ預賽、聽約半段並錄音。原文不可直讀；不推成完整播出、現場出席、逐人成員cast、地區訊號、後續重聽或普遍偏好。粉絲標題的「2ndStage〜Dreamin\' Girls〜」不升格為官方副題；不新增個人成員／人年／日期presence或計數題材。可供玩家作為生活作息、興趣選擇、部分收聽、記錄或略過的research-only條件，不接runtime／存檔／replay／凍結v0.11。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2097',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2217–C2218',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2007-bayfm-holiday-special-partial-listener-h521.md',
  ],
  research_status: 'One official announcement supports the scheduled special; one search-index-only contemporaneous personal account reports partial listening, skipping a segment and making a recording. The full post, full transmission, signal access, recording replay, cast and member-level exposure are unverified. This is a group-only research topic.',
};

const appendUnique = (array, item, key, label) => {
  if (array.some((existing) => existing[key] === item[key])) throw new Error(`Duplicate ${label}: ${item[key]}`);
  array.push(item);
};
appendUnique(sources, newSource, 'id', 'source ID');
for (const claim of newClaims) appendUnique(claims, claim, 'id', 'claim ID');
appendUnique(events, newEvent, 'id', 'group-event ID');
matrix.rows.push(matrixRow);

matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.latest_research_batch = 'H521';
summary.latest_research_batch_runtime_changed = false;
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_new_member_names = [];
summary.latest_batch_member_year_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_member_topic_names = [];
summary.latest_batch_existing_member_topic_year_pairs = [];
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = newClaims.length;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_topic_groups_added = 0;
summary.latest_batch_topic_counts = {};
summary.latest_research_batch_counts = { sources: 1, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.latest_research_batch_note = 'H521 records the 2007-09-17 BAY FM Holiday Special schedule from the official AKB48 Sony Music media page and one dated search-index-only fan archive excerpt. The excerpt reports one listener skipped the intro-quiz preliminaries, heard about half the special and made a recording; the full post, complete as-run, reception footprint, replay and any member-level exposure are unverified. Group-only research topic; no member, year, date-presence or runtime change.';
summary.member_date_evidence_facts = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json').date_evidence.length;
summary.implementation.early_member_event_candidates = readJson('data/research/2026-10-25-akb-milestones/member-events.json').length;
summary.implementation.distinct_counted_member_topic_groups = new Set(readJson('data/research/2026-10-25-akb-milestones/member-events.json').filter((row) => row.member_year_counted).map((row) => row.topic_group)).size;
Object.assign(summary, {
  h521_sources_added: 1,
  h521_claims_added: 2,
  h521_group_events_added: 1,
  h521_member_event_candidates_added: 0,
  h521_shared_member_topic_groups_added: 0,
  h521_member_years_added: 0,
  h521_date_evidence_facts_added: 0,
  h521_identity_records_added: 0,
  h521_runtime_changed: false,
  h521_validated: false,
  h521_validation_passed: null,
  h521_validation_failed: null,
  h521_validation_scope: 'R15 research-data integrity, single-listener source boundaries, matrix and frozen-version checks; not simulation or browser playthrough',
});

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({
  batch: 'H521', backup,
  additions: { sources: 1, claims: newClaims.length, groupEvents: 1, memberCandidates: 0, memberYears: 0, dateEvidenceFacts: 0, identities: 0, runtimeChanged: false },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: summary.member_event_candidates, memberYears: summary.known_verified_member_year_records, denominator: summary.verified_member_year_denominator },
  matrix: matrix.counts,
}, null, 2));
