import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H522-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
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
const appendUnique = (array, item, key, label) => {
  if (array.some((existing) => existing[key] === item[key])) throw new Error(`Duplicate ${label}: ${item[key]}`);
  array.push(item);
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H521' || sources.length !== 2093 || claims.length !== 2210 || events.length !== 1568 || memberEvents.length !== 5448 || coverage.counts.source_member_event_candidate_rows !== memberEvents.length || coverage.members.length !== 421 || coverage.member_years.length !== 1302 || coverage.counts.verified_member_year_denominator !== null || matrix.counts.rows !== 506 || matrix.counts.checks !== 505 || matrix.counts.gap !== 488) {
  throw new Error('Unexpected H522 pre-apply baseline; inspect current state before applying.');
}

const newSource = {
  id: 'AKB15-S2098',
  title: 'AKB48＠メモリスト：STARdigio「AKB48の全力で聴かなきゃだめじゃん!!」第10回前後の同期番組評・搜尋摘錄',
  url: 'https://akb48.blog.fc2.com/blog-entry-909.html',
  published_at: '2007-12-07',
  publication_date_status: 'Search result displays 2007-12-07 23:50. Direct retrieval of the original article returned a cache miss; use the index-displayed date only.',
  retrieval_status: 'Search result exposed the article heading, timestamp, and a substantial excerpt; opening the original URL returned a cache miss. This is one contemporary fan reviewer’s summary and opinion, not an official station archive or complete recording.',
  retrieved_at: '2026-11-19',
  source_level: 'C_contemporaneous_fan_program_review_search_excerpt',
  observed_via: 'A web-search result for the original AKB48＠メモリスト article displays the 2007-12-07 23:50 timestamp and reports a weekly Wednesday 23:30–24:00 SkyPerfect! STARdigio programme, saying it began in October and its previous broadcast was the tenth. The excerpt describes 戸島花、佐藤夏希、野呂佳代 as the three main talkers and 大堀恵 as hosting an approximately five-minute advice segment, with two songs in the programme. It also contains the author’s personal enthusiasm and account of following earlier episodes. Direct retrieval returned a cache miss. It does not provide an official schedule, complete episode log, exact tenth-episode as-run cast, subscription/receiver conditions, audience statistics, or other listeners’ experiences.',
  content_sensitivity: 'public_single_fan_review; attribute the personal opinion to the author without username or generalization',
  rights_status: 'Bibliographic metadata and concise factual paraphrase only; no audio or full text copied.',
  claims: ['AKB15-C2219'],
};
const newClaim = {
  id: 'AKB15-C2219',
  claim: 'AKB48＠メモリスト的一篇搜尋索引可見同期文章，標示2007-12-07 23:50；作者稱SkyPerfect! STARdigio每週三23:30–24:00播出《AKB48の全力で聴かなきゃだめじゃん!!》，節目於當年10月開始，最近一次已到第10回。作者把戸島花、佐藤夏希、野呂佳代描述為主要三人談話，把大堀恵描述為約五分鐘相談環節主持。這只是一篇原文未能直讀的同期粉絲節目評，不是台方節目表或第10回完整實播cast；不推論衛星方案、收聽資格、其他聽眾或逐集出席。',
  source_ids: ['AKB15-S2098'],
  event_date: '2007-10/2007-12-07',
  known_since: '2007-12-07',
  date_precision: 'The article search excerpt displays a 2007-12-07 23:50 page timestamp and says the show began in October; the exact first transmission and exact date of episode ten are not independently established.',
  verification_status: 'One contemporaneous fan review search excerpt with direct page cache miss; host roles and episode count are attributed to that report only.',
  claim_type: 'STARDIGIO_AKB48_WEEKLY_RADIO_PROGRAM_CONTEMPORARY_REVIEW',
  module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'public_fan_program_review; personal enjoyment is not collective sentiment',
  rights_status: 'Concise paraphrase only.',
  content_review_status: 'Do not treat the article as an official schedule, episode-ten cast log, satellite subscription rule, or evidence that every named host appeared in each episode. No member dialogue is copied or presented as a verified quotation.',
};

const eventId = 'akb-2007-stardigio-zenryoku-early-program-review';
const topicGroup = '2007_stardigio_zenryoku_early_program_and_listener_review';
const memberSpecs = [
  { id: 'akb-person:820d7e3ac64d', name: '戸島花', cohort: '1期', generation: 1, role: 'Named in the fan reviewer’s report as one of the programme’s three principal talkers; not an episode-specific as-run confirmation.' },
  { id: 'akb-person:1db386f46abf', name: '佐藤夏希', cohort: '2期', generation: 2, role: 'Named in the fan reviewer’s report as one of the programme’s three principal talkers; not an episode-specific as-run confirmation.' },
  { id: 'akb-person:956c0ecc3696', name: '野呂佳代', cohort: '2期', generation: 2, role: 'Named in the fan reviewer’s report as one of the programme’s three principal talkers; not an episode-specific as-run confirmation.' },
  { id: 'akb-person:96578de08477', name: '大堀恵', cohort: '2期', generation: 2, role: 'Named in the fan reviewer’s report as hosting an approximately five-minute advice segment; not an episode-specific as-run confirmation.' },
];
const newMemberRows = memberSpecs.map((person, index) => ({
  id: `akb15-member-h522-stardigio-early-show-${String(index + 1).padStart(2, '0')}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  source_name_form: person.name,
  event_date: '2007-10/2007-12-07',
  event_year: 2007,
  announcement_date: null,
  known_since: '2007-12-07',
  kind: 'contemporaneous_fan_review_of_recurring_radio_program_role',
  topic_group: topicGroup,
  related_event_id: eventId,
  source_ids: ['AKB15-S2098'],
  claim_ids: ['AKB15-C2219'],
  verification_status: `${person.role} Evidence supports one shared 2007 programme-work topic from a contemporary fan-review excerpt; the original page is not directly retrievable, and this is not a per-episode cast log.`,
  content_sensitivity: 'public_group_work_role; no private traits, genuine member reaction, or private relationship inferred',
  member_year_counted: true,
  research_target_tier: 'one shared source-backed 2007 group-programme topic; not an individual episode appearance or a special fame claim',
  participation_role: person.role,
  playability: 'research_only; an original player route may depend on whether the household had access to the named satellite-radio service, suitable equipment, a Wednesday night free, or a later fan-written recap. Historical 2007 package, receiver, subscription, replay, and individual player access are unverified; not implemented or playtested.',
  date_precision: 'The review says the programme began in October and describes it as active by a Dec 7 article; the exact start transmission and exact episode-ten air date are not established.',
  scope_note: 'Count only one shared yearly programme-work topic for this member based on the contemporaneous review’s role description. Do not infer exact episode attendance, every-week participation, member personality, direct speech, audience reach, or a private response to a fan.',
}));

const newEvent = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-10/2007-12-07',
  known_since: '2007-12-07',
  kind: 'contemporaneous_fan_review_of_weekly_satellite_radio_program',
  source_ids: ['AKB15-S2098'],
  claim_ids: ['AKB15-C2219'],
  verification_status: 'A search-index excerpt of a contemporaneous fan review reports the programme began in October, had reached episode ten by the review date, aired weekly on Wednesday night, and had three principal talkers plus an advice segment. The original page is not directly retrievable; details remain attributed to one writer, not an official archive or episode-specific cast list.',
  actual_attendance: 'No in-person event. One reviewer describes following the programme and enjoying its weekly releases; the review does not establish a listener count or the author’s satellite subscription/receiver conditions.',
  event_access: 'The reviewer names SkyPerfect! STARdigio and Wednesday 23:30–24:00. Historical subscription tier, decoder/equipment requirements, footprint, reception, replay availability, and access for individual households are unknown.',
  scope_note: 'One shared 2007 programme-work topic for four named members: 戸島花、佐藤夏希、野呂佳代、大堀恵. No exact October premiere date, episode-ten as-run lineup, or every-episode appearance is established. The source is a single contemporaneous fan review search excerpt; personal praise is not generalized.',
  playability: 'research_only; fictional conditions can include having a household satellite-radio option, being awake for a Wednesday late-night slot, reading a fan recap afterward, missing the programme, or not following it. Only one author’s reported viewing/following and personal opinion are sourced; package access and every other player route need separate research and are not implemented or playtested.',
};

const matrixRow = {
  id: 'H522',
  subject: 'STARdigio「AKB48の全力で聴かなきゃだめじゃん!!」早期節目與同期節目評',
  year_range: '2007-10 to a 2007-12-07 review; exact first and tenth episode transmission dates unknown',
  claim_ids: ['AKB15-C2219'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '一篇2007-12-07同期粉絲節目評搜尋摘錄稱SkyPerfect! STARdigio每週三23:30–24:00播出、當年10月啟播且當時已到第10回，並描述戸島花／佐藤夏希／野呂佳代三人談話及大堀恵約五分鐘相談環節。原文未能直讀，官方台表、節目首播／第10回確切日期、逐集as-run cast、衛星服務historical subscription／receiver／regional footprint及個別收聽均unknown。四人共用一個2007研究topic，不把角色描述當每集出席或直接引語；玩家的夜間作息、家庭設備、閱覽摘要與錯過路線為fictional research design，未接runtime／存檔／replay／凍結v0.11。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2098',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2219',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'data/research/2026-10-25-akb-milestones/member-events.json#shared-four-member-2007-radio-topic',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#four-2007-shared-topic-links',
    'docs/research/akb-2007-stardigio-zenryoku-early-show-h522.md',
  ],
  research_status: 'One contemporary fan-review search excerpt supports a shared early-program topic and named recurring role descriptions. Its original page was not directly retrievable. The entry does not independently establish official schedule, exact transmission, episode-specific cast or historical satellite access terms; all game routes remain research-only.',
};

appendUnique(sources, newSource, 'id', 'source ID');
appendUnique(claims, newClaim, 'id', 'claim ID');
appendUnique(events, newEvent, 'id', 'group event ID');
for (const candidate of newMemberRows) appendUnique(memberEvents, candidate, 'id', 'member event ID');
matrix.rows.push(matrixRow);

for (const person of memberSpecs) {
  const member = coverage.members.find((row) => row.id === person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2007);
  const candidate = newMemberRows.find((row) => row.member_id === person.id);
  if (!member || !cohort || !year || !Array.isArray(member.member_event_candidates)) throw new Error(`H522 member/year/cohort link missing for ${person.name}`);
  if (year.counted_topic_ids.includes(topicGroup) || member.member_event_candidates.some((row) => row.id === candidate.id)) throw new Error(`Duplicate H522 member-year topic for ${person.name}`);
  year.counted_topic_ids.push(topicGroup);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  member.event_count_by_verified_year['2007'] = (member.event_count_by_verified_year['2007'] ?? 0) + 1;
  member.member_event_candidates.push({
    id: candidate.id,
    event_date: candidate.event_date,
    event_year: 2007,
    kind: candidate.kind,
    topic_group: candidate.topic_group,
    source_ids: candidate.source_ids,
    verification_status: candidate.verification_status,
    counted_toward_member_year_target: true,
  });
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(candidate.id);
}
coverage.counts.source_member_event_candidate_rows += newMemberRows.length;
if (coverage.counts.source_member_event_candidate_rows !== memberEvents.length) throw new Error('H522 source-member-candidate total failed to reconcile.');
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.latest_research_batch = 'H522';
summary.latest_research_batch_runtime_changed = false;
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = coverage.counts.verified_member_year_denominator;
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
summary.member_date_evidence_facts = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json').date_evidence.length;
summary.latest_batch_member_event_rows = newMemberRows.length;
summary.latest_batch_member_event_rows_added = newMemberRows.length;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_new_member_names = [];
summary.latest_batch_member_year_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_member_topic_names = memberSpecs.map((row) => row.name);
summary.latest_batch_existing_member_topic_year_pairs = memberSpecs.map((row) => `${row.name}@2007`);
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_completed_member_topics = newMemberRows.length;
summary.latest_batch_member_topic_groups_added = 1;
summary.latest_batch_topic_counts = Object.fromEntries(memberSpecs.map((person) => [person.name, 1]));
summary.latest_research_batch_counts = { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 4, shared_member_topic_groups: 1, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.latest_research_batch_note = 'H522 records one 2007 StarDigio radio-program work topic from a contemporaneous fan-review search excerpt, shared by 戸島花、佐藤夏希、野呂佳代 and 大堀恵 according to the author’s role description. The original post was not directly retrievable; exact first/tenth transmission, episode cast and satellite access terms remain unknown. Adds four counted shared-topic candidates to existing 2007 member-years, but no new identity, member-year, date-presence or runtime.';
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  latest_batch_member_event_rows: newMemberRows.length,
  latest_batch_new_member_years: 0,
  latest_batch_member_year_names: memberSpecs.map((row) => row.name),
  latest_batch_member_topic_names: memberSpecs.map((row) => row.name),
};
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.distinct_counted_member_topic_groups = new Set(memberEvents.filter((row) => row.member_year_counted).map((row) => row.topic_group)).size;
Object.assign(summary, {
  h522_sources_added: 1,
  h522_claims_added: 1,
  h522_group_events_added: 1,
  h522_member_event_candidates_added: newMemberRows.length,
  h522_shared_member_topic_groups_added: 1,
  h522_member_years_added: 0,
  h522_date_evidence_facts_added: 0,
  h522_identity_records_added: 0,
  h522_runtime_changed: false,
  h522_validated: false,
  h522_validation_passed: null,
  h522_validation_failed: null,
  h522_validation_scope: 'R15 research-data integrity, shared member-year topic attribution, matrix and frozen-version checks; not simulation or browser playthrough',
});

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({
  batch: 'H522', backup,
  additions: { sources: 1, claims: 1, groupEvents: 1, memberCandidates: newMemberRows.length, sharedMemberTopicGroups: 1, memberYears: 0, dateEvidenceFacts: 0, identities: 0, runtimeChanged: false },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, candidateRows: coverage.counts.source_member_event_candidate_rows, denominator: coverage.counts.verified_member_year_denominator },
  touchedMemberYears: memberSpecs.map((person) => ({ name: person.name, year: 2007, topicCount: coverage.member_years.find((row) => row.member_id === person.id && row.year === 2007).counted_topic_count })),
  matrix: matrix.counts,
}, null, 2));
