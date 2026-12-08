import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  memberEvents: `${base}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md',
  inventory: 'SOURCE_INVENTORY.md', timeline: 'docs/research/akb-2005-2008-timeline.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H388-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H388 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.memberEvents));
const coverage = JSON.parse(read(files.coverage));
const matrix = JSON.parse(read(files.matrix));
const summary = JSON.parse(read(files.summary));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H387' && sources.length === 1526 && claims.length === 1558
  && events.length === 1147 && memberEvents.length === 4163 && matrix.counts.rows === 375
  && matrix.counts.checks === 374 && matrix.counts.gap === 357
  && coverage.counts.unique_member_identity_records === 421
  && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null,
  'Expected validated H387 baseline before H388.');
need(!matrix.rows.some((row) => row.id === 'H388'), 'H388 matrix row already exists.');

const sourceId = 'AKB15-S1529', claimIds = ['AKB15-C1559', 'AKB15-C1560'];
const eventIds = ['akb-2019-aichi-girls-expo-ske48', 'akb-2019-aichi-girls-expo-ctv-scheduled-report'];
const url = 'https://www.zest-corp.com/wp/wp-content/uploads/2020/03/20190929_AICHI-GIRLS-EXPO-2019.pdf';
need(!sources.some((row) => row.id === sourceId || row.url === url)
  && !claimIds.some((id) => claims.some((row) => row.id === id))
  && !eventIds.some((id) => events.some((row) => row.id === id))
  && !memberEvents.some((row) => row.id === 'akb15-member-h388-name-only-takayanagi-akane'),
  'An H388 identifier or source URL already exists; inspect before reusing.');

sources.push({
  id: sourceId,
  title: '株式会社ゼスト：AICHI GIRL’S EXPO 2019活動報道、SKE48總出演與中京テレビ播出預告',
  url, published_at: '2019-09-30',
  publication_date_status: 'The official management-company PDF is dated 2019-09-30 and reports the event held the prior day.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_ske_management_company_post_event_report_and_scheduled_broadcast_notice',
  observed_via: 'Directly opened the official Zest PDF. It reports AICHI GIRL’S EXPO 2019 at Aichi Sky Expo on 2019-09-29 with 64 SKE48 performers, names the 64-member lineup, identifies 高柳明音 performing 「世界が泣いているなら」, and records her public retrospective that she learned of the SKE48 second-generation audition through 中京テレビ’s 「SAKAE TA☆RO」, where audition footage aired. It also announces a planned local television broadcast on October 10 at 25:09. The report does not date the historical audition-footage episode or establish whether the scheduled 2019 broadcast completed or was later available.',
  content_sensitivity: 'official_public_event_report_and_attributed_member_recollection',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: claimIds, retrieval_status: 'directly_opened_official_ske_management_company_pdf',
});
claims.push({
  id: claimIds[0],
  claim: '株式会社ゼスト於2019-09-30的官方活動報道記載「AICHI GIRL’S EXPO 2019」於前一日（2019-09-29）在Aichi Sky Expo舉行，SKE48共64名成員參演，並列出完整當場名單與部分曲目。報道稱高柳明音演唱「世界が泣いているなら」，並記錄她公開回憶曾透過中京テレビ《SAKAE TA☆RO》得知SKE48二期生招募、節目中播有招募影像。這是她2019年的公開回憶，不是2008年節目存檔；實際集數／播出日、其他申請者經歷與甄選全流程未知。',
  source_ids: [sourceId], event_date: '2019-09-29', known_since: '2019-09-30',
  date_precision: 'The official report is dated 2019-09-30 and identifies the event as held on 2019-09-29; the past 「SAKAE TA☆RO」 audition footage is not dated.',
  verification_status: 'direct_official_ske_management_company_post_event_report;_member_statement_is_attributed_2019_retrospective;_historical_tv_episode_date_unknown',
  valid_from: '2019-09-29', valid_to: '2019-09-29',
  claim_type: 'SKE_GROUP_EVENT_AND_MEMBER_PUBLIC_RETROSPECTIVE_OF_LOCAL_TV_AUDITION_DISCOVERY',
  module: 'MEMBER_PUBLIC_WORK_AND_REGIONAL_MEDIA_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_group_performance_and_member_attributed_personal_recollection',
  rights_status: 'limited_attributed_factual_paraphrase_only',
  scope: 'The 64 count is the SKE48 event lineup reported by management for this 2019 event, not a full historical cohort denominator. The audition story is 高柳明音’s attributed retrospective; it does not establish a 2008 episode date, a universal applicant route, her complete application sequence, school policy, or private events beyond the published comment. Do not add her to an AKB numbered cohort from this SKE48 source.',
  content_review_status: 'May inspire an optional local-TV discovery and career-choice chain with no-trigger, defer, decline, or later-recall branches. Keep member speech attributable to this public 2019 report; never turn it into fictional private dialogue with the player.',
});
claims.push({
  id: claimIds[1],
  claim: '同一份ゼスト官方活動報道把「AICHI GIRL’S EXPO 2019」於中京テレビ的播出列為預定10月10日25:09。這是9月30日刊出的未來節目表資訊，不證明實際播出、任何住戶收看或其後存在回放。',
  source_ids: [sourceId], event_date: '2019-10-10', known_since: '2019-09-30',
  date_precision: 'The station listing uses the original program-day notation 2019-10-10 25:09; no as-run record was retrieved.',
  verification_status: 'direct_official_post_event_report_announces_scheduled_ctv_broadcast_only;_as_run_record_not_retrieved',
  valid_from: '2019-09-30', valid_to: '2019-10-10',
  claim_type: 'SCHEDULED_REGIONAL_TELEVISION_BROADCAST',
  module: 'PLAYER_LIFE_ROUTINE_AND_REGIONAL_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_broadcast_schedule_notice', rights_status: 'limited_factual_paraphrase_only',
  scope: 'Retain the broadcaster’s exact 25:09 program-day notation. Do not convert the planned notice into a completed broadcast, household access, online availability, or replay guarantee.',
  content_review_status: 'The scheduled local television slot may be a conditional exposure opportunity for an Aichi-area player; actual carriage, reception and viewing remain unknown.',
});
events.push({
  id: eventIds[0], generation: null, member_ids: [], member_names_ja: [],
  event_date: '2019-09-29', event_end_date: null, known_since: '2019-09-30',
  kind: 'aichi_girls_expo_ske48_group_appearance_with_public_member_retrospective',
  source_ids: [sourceId], claim_ids: [claimIds[0]],
  verification_status: 'Official Zest report describes a completed 2019-09-29 event, 64 SKE48 performers, song-level information and 高柳明音’s publicly attributed recollection of learning about the SKE second-generation audition from local programme 「SAKAE TA☆RO」. The audition programme episode itself is not dated.',
  actual_attendance: 'The management-company report states the group performed; no independent attendance count or player attendance is inferred.',
  playability: 'research_only; a player may encounter the 2019 local group event, its scheduled television notice, or the member’s retrospective at different times; prior exposure to the 2008 programme is optional and may never occur. Work, school, region and media habits shape possible contact; the player can defer, skip, or remember a different SKE entry point.',
  scope_note: 'Group event is the 2019 Aichi appearance. 高柳明音’s SKE48 career recollection is attributed to her public statement in the report; do not infer exact 2008 broadcast date, full audition history, other applicants’ experiences or an AKB48 cohort identity.',
  related_event_ids: [eventIds[1]],
});
events.push({
  id: eventIds[1], generation: null, member_ids: [], member_names_ja: [],
  event_date: '2019-10-10', event_end_date: null, known_since: '2019-09-30',
  kind: 'scheduled_ctv_broadcast_of_aichi_girls_expo_report',
  source_ids: [sourceId], claim_ids: [claimIds[1]],
  verification_status: 'Official Zest report says the Aichi event report was scheduled on CTV for October 10 at 25:09; no post-broadcast record was retrieved.',
  actual_attendance: 'No viewer evidence. Broadcast completion and recording/replay access are unknown.',
  playability: 'research_only; possible local-TV discovery is conditional on the announced schedule, actual station availability and household reception. Preserve the 25:09 schedule notation; allow work/school conflict, missed viewing, later news contact or no contact.',
  scope_note: 'Scheduled-only event. Do not mark it as actually broadcast or watched, normalize away the broadcaster’s 25-hour notation, or promise a replay.',
  related_event_ids: [eventIds[0]],
});

memberEvents.push({
  id: 'akb15-member-h388-name-only-takayanagi-akane', generation: null, cohort: null,
  member_id: null, member_name_ja: '高柳明音', event_date: '2019-09-29', known_since: '2019-09-30',
  kind: 'official_event_report_names_ske_member_with_public_audition_discovery_recollection',
  topic_group: '2019_aichi_girls_expo_ske48_local_tv_audition_memory',
  related_event_id: eventIds[0], source_ids: [sourceId], claim_ids: [claimIds[0]],
  verification_status: 'Official Zest event report names 高柳明音 as an SKE48 performer and attributes the 「SAKAE TA☆RO」 audition-discovery recollection to her. The current AKB chronology ledger has no canonical identity resolved for this SKE48 member.',
  content_sensitivity: 'public_performance_and_attributed_member_recollection; no private relationship inferred',
  member_year_counted: false,
  member_year_count_reason: 'Name-only SKE48 public-work record; no canonical AKB chronology identity or member-year is inferred.',
  research_target_tier: 'Name-only sourced event candidate; do not count or expand into AKB numbered-generation coverage until canonical identity/affiliation scope is resolved.',
  participation_role: 'Named in the official 2019 event report as performing 「世界が泣いているなら」 and publicly recalling how 「SAKAE TA☆RO」 exposed her to SKE48’s second-generation audition notice.',
  playability: 'research_only; preserve the 2019 public statement as a retrospectively reported group member story. No player attendance, 2008 exposure, audition action, or member-player relationship is assumed.',
  date_precision: 'Official report identifies the event date as 2019-09-29 and is dated 2019-09-30; the recalled 「SAKAE TA☆RO」 episode date is unknown.',
  scope_note: 'This is a name-only SKE48 candidate, not a canonical AKB48 identity or numbered cohort member-year. Keep the original source attribution and unknown 2008 episode date.',
});

matrix.rows.push({
  id: 'H388', subject: '地方節目作為入團前入口：高柳明音於2019年回憶《SAKAE TA☆RO》',
  year_range: '2019-09-29 AICHI GIRL’S EXPO; 2019-10-10 25:09 CTV broadcast announced; historical audition footage episode undated',
  claim_ids: claimIds, claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Official Zest report directly describes the 2019 SKE48 appearance, its 64 named performers, 高柳明音’s song-level work and her attributed recollection of learning about the second-generation audition through local show 「SAKAE TA☆RO」. It also lists a future CTV slot at 25:09. The 2008 audition-footage episode date and the 2019 scheduled broadcast outcome remain unknown. Her row is name-only; no AKB member-year or canonical identity was created.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2019 group event, name-only public member candidate, retrospective SKE career memory and scheduled CTV program-day notice separate. Do not date the old audition-footage episode, generalize one member’s path, infer other applicants’ outcomes, or place a SKE 2期 member into an AKB48 numbered cohort. Permit local-TV discovery, late contact, different career choices and no-trigger paths as research-only ideas. Treat 10/10 25:09 as scheduled only; do not infer broadcast completion, viewing or replay. No runtime, save/replay or frozen-v0.11 changes.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    ...eventIds.map((id) => `data/research/2026-10-25-akb-milestones/events.json#${id}`),
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h388-name-only-takayanagi-akane',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H388 adds 1 source, 2 claims, 2 group records, 1 name-only non-counted member candidate and 1 matrix row; no canonical identity, member-year or date-presence fact. Research-only.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 1; summary.claims += 2; summary.group_events += 2;
summary.group_event_research_rows = events.length;
summary.member_event_candidates += 1;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
  partial_mechanism: matrix.counts.partial_mechanism, gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H388';
summary.latest_batch = 'H388 records the official Zest report of AICHI GIRL’S EXPO 2019, 高柳明音’s publicly attributed recollection that 「SAKAE TA☆RO」 introduced her to SKE48’s second-generation audition, and a scheduled CTV report. The historical episode date and as-run schedule are unknown; the member remains name-only outside the AKB chronology cohort table.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 1; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_identities_added = 0;
summary.h388_sources_added = 1; summary.h388_claims_added = 2; summary.h388_group_events_added = 2;
summary.h388_member_event_candidates_added = 1; summary.h388_member_years_added = 0;
summary.h388_date_presence_facts_added = 0; summary.h388_date_evidence_facts_added = 0;
summary.h388_runtime_changed = false; summary.h388_matrix_rows_added = 1;
summary.latest_batch_counts = { sources: 1, claims: 2, group_events_added: 2,
  group_events_updated: 0, member_event_candidates_added: 1, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };

const h387Latest = "['H387','H388'].includes(researchSummary.latest_research_batch)";
need(validator.includes("researchSummary.latest_research_batch==='H387'"), 'H387 exact-latest assertion was not found.');
validator = validator.replace("researchSummary.latest_research_batch==='H387'", h387Latest);
for (const before of [
  "['H385','H386','H387'].includes(researchSummary.latest_research_batch)",
  "['H384','H385','H386','H387'].includes(researchSummary.latest_research_batch)",
  "['H383','H384','H385','H386','H387'].includes(researchSummary.latest_research_batch)",
  "['H382','H383','H384','H385','H386','H387'].includes(researchSummary.latest_research_batch)",
  "['H381','H382','H383','H384','H385','H386','H387'].includes(researchSummary.latest_research_batch)",
  "['H380','H381','H382','H383','H384','H385','H386','H387'].includes(researchSummary.latest_research_batch)",
]) {
  need(validator.includes(before), `Historical validator allowance missing: ${before}`);
  validator = validator.replace(before, before.replace("'H387'", "'H387','H388'"));
}

const h388Check = `\ncheck('H388 preserves the SKE member’s regional-TV recollection and scheduled CTV report without AKB identity inference',()=>{\n  const source=sources.find(x=>x.id==='${sourceId}'), event=groupEvents.find(x=>x.id==='${eventIds[0]}');\n  const scheduled=groupEvents.find(x=>x.id==='${eventIds[1]}'), row=historyMatrix.rows.find(x=>x.id==='H388');\n  const named=memberEvents.find(x=>x.id==='akb15-member-h388-name-only-takayanagi-akane');\n  const report=readFileSync(resolve(root,'docs/research/akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md'),'utf8');\n  requireValue(source?.url==='${url}'&&source?.published_at==='2019-09-30'&&source?.retrieval_status.includes('directly_opened_official'),'H388 must retain the official management-company source and publication date');\n  requireValue(event?.event_date==='2019-09-29'&&event?.source_ids.includes('${sourceId}')&&scheduled?.event_date==='2019-10-10'&&scheduled?.verification_status.includes('scheduled'),'H388 must separate the completed expo from the future CTV schedule');\n  requireValue(named?.member_name_ja==='高柳明音'&&named?.member_id===null&&named?.member_year_counted===false&&named?.scope_note.includes('not a canonical AKB48 identity'),'H388 member row must remain a non-counted name-only SKE candidate');\n  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('2008年')&&report.includes('未接入runtime')&&report.includes('canonical identity未解'),'H388 remains research-only with the old programme date and AKB identity unresolved');\n  requireValue(!coverage.members.some(x=>x.name_ja==='高柳明音')&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null,'H388 must not create an AKB identity or member-year from a SKE source');\n  requireValue(sources.length>=1527&&claims.length>=1560&&groupEvents.length>=1149&&memberEvents.length>=4164&&historyMatrix.counts.rows>=376&&historyMatrix.counts.checks>=375&&historyMatrix.counts.gap>=358&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch==='H388'&&researchSummary.latest_batch_runtime_changed===false,'H388 corpus/matrix totals and runtime status must reconcile');\n});\n`;
need(!validator.includes("check('H388 preserves the SKE member’s regional-TV recollection"), 'H388 validator check already exists.');
const anchor = "check('H387 separates NTV’s episode archive";
need(validator.includes(anchor), 'Could not locate H387 validator anchor.');
validator = validator.replace(anchor, `${h388Check}\n${anchor}`);

write(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(files.events, `${JSON.stringify(events, null, 2)}\n`);
write(files.memberEvents, `${JSON.stringify(memberEvents, null, 2)}\n`);
write(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
write(files.validator, validator);
console.log(JSON.stringify({
  batch: 'H388', source: sourceId, claims: claimIds, events: eventIds,
  sources: sources.length, claimsTotal: claims.length, groupEvents: events.length,
  memberEvents: memberEvents.length, matrix: matrix.counts,
  backup: 'output/r15/backups/H388-2026-11-16', runtimeChanged: false,
}, null, 2));
