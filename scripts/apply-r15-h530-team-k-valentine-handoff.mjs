import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H530-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', readme: 'README.md',
  report: 'docs/research/akb-2007-team-k-valentine-kiss-chocolate-handoff-h530.md',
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
if (summary.latest_research_batch !== 'H529' || summary.h529_validated !== true || summary.h529_validation_passed !== 536 || sources.length !== 2109 || claims.length !== 2223 || events.length !== 1580 || matrix.counts.rows !== 514 || matrix.counts.checks !== 513 || matrix.counts.gap !== 496 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error('Unexpected H530 pre-apply baseline; inspect current state before applying.');
}
const sourceIds = ['AKB15-S2114', 'AKB15-S2115'], claimId = 'AKB15-C2232';
const eventId = 'akb-2007-team-k-valentine-kiss-chocolate-handoff';
if (sourceIds.some((id) => sources.some((row) => row.id === id)) || claims.some((row) => row.id === claimId) || events.some((row) => row.id === eventId) || matrix.rows.some((row) => row.id === 'H530')) throw new Error('Possible duplicate H530 record exists.');

const newSources = [
  {
    id: sourceIds[0],
    title: 'AKB48官方Chronicle：2007-02-14 Team K情人節特別活動',
    url: 'https://www.akb48.co.jp/about/chronicle/',
    published_at: null,
    publication_date_status: 'Current official retrospective chronology; original page publication or revision date is not displayed.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly reopened the official AKB48 Chronicle. Its 2007-02-14 entry records a Team K special event, a cover of a song sung by Sayuri Kokusho and surprise chocolates handed directly to fans after the performance. This is a current retrospective entry, not a ticketing, full cast or audience record.',
    source_level: 'A_official_retrospective_chronology',
    observed_via: 'Direct page open on 2026-11-19; the dated February 14, 2007 entry was visible in the official chronology. No original notice date, complete attendee list, ticket terms, quantity or participant-level account is provided.',
    content_sensitivity: 'public_group_theater_and_fan_interaction_history',
    rights_status: 'Factual metadata and concise paraphrase only; no lyrics, photographs or performance recording copied.',
    claims: [claimId],
  },
  {
    id: sourceIds[1],
    title: 'AKB48＠メモリスト：Team K 3rd Stage同期公演摘要（2007-02-14條目）',
    url: 'https://akb48.blog.fc2.com/blog-entry-442.html',
    published_at: '2007-02-23T23:18:00+09:00',
    publication_date_status: 'The directly opened page displays 2007/02/23 23:18. Its body says the author compiled notable events from the Team K 3rd Stage performances; it is one author’s contemporaneous digest, not an official production record.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the fan archive. Its February 14 entry labels the show the 41st Team K 3rd Stage performance and records an告白-themed MC, a post-final-song「バレンタインキッス」with choreography, and chocolate handoff after the performance. This single-author summary does not establish a full as-run cast, every audience member’s experience, ticket access or handoff quantity.',
    source_level: 'B_contemporaneous_fan_blog_stage_digest',
    observed_via: 'Direct article body displays the publication timestamp and the dated February 14 entry. Treat event details as this author’s archive notes; do not infer universal reactions, official lineup, attendance totals or access rules.',
    content_sensitivity: 'public_fan_archive_notes; no private member or attendee details added',
    rights_status: 'Paraphrase only; no extended blog text, lyrics, images or recordings copied.',
    claims: [claimId],
  },
];
const claim = {
  id: claimId,
  claim: 'AKB48官方現行Chronicle在2007-02-14項下記錄Team K情人節特別活動：Team K翻唱由Sayuri Kokusho演唱的歌曲，公演後成員把驚喜巧克力直接交給粉絲。2007-02-23刊出的AKB48＠メモリスト單一作者Team K 3rd Stage摘要把2月14日列為第41回，並記下最後一曲後演唱「バレンタインキッス」及散場後巧克力手渡。官方Chronicle是現行回顧資料，Fan archive是單一作者紀錄；兩者不提供完整演出名單、觀眾數、巧克力數量、票務／入場規則或普遍觀眾反應。',
  source_ids: sourceIds, event_date: '2007-02-14', known_since: null,
  date_precision: 'Both sources date the event to 2007-02-14; the fan digest was published 2007-02-23. The official chronology’s original publication/revision date is unknown.',
  verification_status: 'Current official retrospective chronology and one contemporaneous fan stage digest agree on the Team K Valentine event and post-show chocolate handoff; exact as-run cast and fan access details are not established.',
  claim_type: 'AKB48_2007_TEAM_K_VALENTINE_THEATER_EVENT_AND_CHOCOLATE_HANDOFF',
  module: 'GROUP_THEATER_AND_FAN_INTERACTION', sensitivity: 'normal',
  content_sensitivity: 'public_group_theater_event_and_personal_fan_archive',
  rights_status: 'Factual paraphrase only; no lyrics or copyrighted performance material copied.',
  content_review_status: 'Keep the official retrospective and one fan writer’s digest separate in attribution. Do not infer a named lineup, complete as-run cast, every attendee receiving chocolate, ticket eligibility, capacity, quantity, popularity or a real audience member’s reaction.',
};
const event = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2007-02-14', known_since: '2007-02',
  kind: 'team_k_theater_valentine_song_and_surprise_chocolate_handoff',
  title: 'Team K情人節特別公演、「バレンタインキッス」與驚喜巧克力手渡',
  venue: 'not independently stated for this date in the two cited entries',
  source_ids: sourceIds, claim_ids: [claimId],
  verification_status: 'The current official chronology lists the Feb. 14, 2007 Team K special event, song cover and direct post-performance chocolate handoff. One fan digest published nine days later adds the 41st Team K 3rd Stage context and describes the song after the last number. Neither source provides a complete official as-run cast or access protocol.',
  actual_attendance: 'No attendance total. The official chronology reports direct handoff to fans, but does not state that every audience member received chocolate or how many pieces were available.',
  event_access: 'Ticket eligibility, application procedure, price, venue capacity, attendance result and whether a specific player could enter are unknown.',
  scope_note: 'One group-level performance interaction. The fan archive is a single author’s digest; do not promote the report into a full cast list, a universal fan memory or member-specific topics.',
  playability: 'research_only; a fictional player with separately established access could attend, while school, work, distance or choice could lead another player to miss it and learn about it later. No ticket odds, chocolate receipt, member interaction, fan reaction or runtime behavior is established.',
};
sources.push(...newSources); claims.push(claim); events.push(event);
matrix.rows.push({
  id: 'H530', subject: 'Team K 2007年情人節特別公演與驚喜巧克力手渡',
  year_range: '2007-02-14 event; official retrospective plus 2007-02-23 single-author stage digest',
  claim_ids: [claimId], claim_source: paths.claims,
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: '官方現行Chronicle與同期一位作者的Team K公演摘要支持2007-02-14團體情人節表演及公演後驚喜巧克力手渡；不新增具名成員、人年、身份或日期presence。完整出演名單、每位觀眾是否收到、票務／入場條件、數量與普遍反應未知。玩家出席／錯過／日後得知只屬可選research-only故事構想，不生成機率或runtime結果。',
  evidence: [`${paths.sources}#${sourceIds[0]}`, `${paths.sources}#${sourceIds[1]}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, paths.report],
  research_status: 'Two source records: one current official retrospective and one contemporaneous single-author fan digest. The shared group interaction is documented; member and individual fan outcomes are not.',
  note: 'Unknown: original chronology page publication date, complete as-run cast, ticket/application rules, venue-specific capacity, attendance total, chocolate quantity and distribution, individual fan exposure or reaction.',
});
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H530', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H530 adds the official retrospective entry and one contemporary fan archive digest for Team K’s 2007-02-14 Valentine event, including the song cover and reported post-show surprise chocolate handoff. No member lineup, ticket access, universal receipt or player reaction is inferred.',
  latest_research_batch_counts: { sources: 2, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 2, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_count: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_member_year_names: [], latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0, latest_batch_topic_counts: {}, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Directly opened the official AKB48 Chronicle and one contemporaneous fan archive digest.',
  latest_batch_note: 'Group-level Valentine theater event; any character attendance or later discovery is fictional and research-only.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, h530_sources_added: 2, h530_claims_added: 1,
  h530_group_events_added: 1, h530_member_event_candidates_added: 0, h530_new_member_years_added: 0,
  h530_date_evidence_facts_added: 0, h530_identity_records_added: 0, h530_runtime_changed: false,
  h530_validated: false, h530_validation_passed: null, h530_validation_failed: null,
  h530_validation_scope: 'R15 source/claim/event/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events);
writeJson(paths.matrix, matrix); writeJson(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H530', backup, additions: { sources: 2, claims: 1, groupEvents: 1, memberCandidates: 0, memberYears: 0, dateFacts: 0, identities: 0, runtimeChanged: false }, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: summary.member_event_candidates, memberYears: summary.known_verified_member_year_records, dateFacts: summary.member_date_evidence_facts, matrix: matrix.counts } }, null, 2));
