import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H520-2026-11-19-preapply');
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
const uniqueAppend = (target, rows, key, label) => {
  for (const row of rows) {
    if (target.some((existing) => existing[key] === row[key])) throw new Error(`Duplicate ${label}: ${row[key]}`);
    target.push(row);
  }
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H519' || sources.length !== 2091 || claims.length !== 2206 || events.length !== 1566 || memberEvents.length !== 5442 || coverage.counts.source_member_event_candidate_rows !== memberEvents.length || coverage.members.length !== 421 || coverage.member_years.length !== 1302 || coverage.counts.verified_member_year_denominator !== null || matrix.counts.rows !== 504 || matrix.counts.checks !== 503 || matrix.counts.gap !== 486) {
  throw new Error('Unexpected H520 pre-apply baseline; inspect current state before applying.');
}

const official = {
  id: 'AKB15-S2096',
  title: '文化放送：AKB48冠ラジオ番組の公式回顧（2007年10月～2012年3月）',
  url: 'https://www.joqr.co.jp/ic/article/155050/',
  published_at: '2025-06-25',
  publication_date_status: 'The directly opened Culture Broadcasting article is dated 2025-06-25; the 2007-10 to 2012-03 interval is a retrospective, not an original broadcast schedule.',
  retrieval_status: 'Directly opened Culture Broadcasting official notice for a 2025 AKB48 radio programme; the article retrospectively gives the former show’s run period.',
  retrieved_at: '2026-11-19',
  source_level: 'A_broadcaster_official_retrospective',
  observed_via: 'Culture Broadcasting’s 2025-06-25 official announcement for a new AKB48 member programme states that the broadcaster previously aired 「AKB48 明日までもうちょっと。」 from 2007-10 through 2012-03. This retrospective confirms the programme’s broad run interval, not an exact first/last broadcast day, weekly cast, audience, regional reception, or player access.',
  content_sensitivity: 'public_broadcaster_program_history',
  rights_status: 'Metadata and concise paraphrase only; no audio, video, or transcript copied.',
  claims: ['AKB15-C2215'],
};

const sony = sources.find((row) => row.id === 'AKB15-S315');
if (!sony || !sony.url.includes('akb48-web.com/m_media.html')) throw new Error('H520 reused official Sony Music source S315 is missing or changed.');
const h520Observation = ' H520: directly reopened 2026-11-19; under its Radio section the official Sony Music media page displays a 2007/09/26 date label, an Oct 1 Monday 23:35–23:50 planned weekly slot in 「レコメン」, a longer Oct 3 Wednesday 21:00–21:30 digital-radio version, a Culture Broadcasting website bonus-video notice, and first/second-program abbreviated member lists. The source page’s original publication time, actual first transmission, digital service coverage/technical requirements, archived video, and actual audience remain unknown.';
if (!sony.observed_via.includes('H520: directly reopened')) sony.observed_via += h520Observation;

const newClaims = [
  {
    id: 'AKB15-C2215',
    claim: '文化放送於2025-06-25發布AKB48新廣播節目公告時，回顧AKB48過往曾在該台播出《AKB48 明日までもうちょっと。》，節目期為2007年10月至2012年3月。這是播出方的年份／月份層級回顧；沒有提供2007年首播完成記錄、每週陣容、收聽數或地域接收資料。',
    source_ids: ['AKB15-S2096'],
    event_date: '2007-10/2012-03',
    known_since: '2025-06-25',
    date_precision: 'The broadcaster gives a month-level retrospective run interval only; exact first and final transmission dates are not established by this article.',
    verification_status: 'Directly opened official broadcaster retrospective; supports the show’s broad run period only.',
    claim_type: 'BUNKA_HOSO_AKB48_RADIO_PROGRAM_HISTORICAL_RUN_INTERVAL',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_broadcaster_program_history',
    rights_status: 'Concise paraphrase only.',
    content_review_status: 'Do not use the later retrospective to assert that a specific scheduled first-episode slot aired on time or that any player had access.',
  },
  {
    id: 'AKB15-C2216',
    claim: 'Sony Music Online Japan的官方AKB48媒體頁在「2007/09/26」日期標籤下列出：文化放送「レコメン」內的15分鐘每週一節目預定由10月1日23:35–23:50開始；另列10月3日起每週三21:00–21:30的較長數位廣播版，並提及文化放送網站有加值影片。頁面列初回名單時只寫「大島麻・大島優・前田・野呂・佐藤・秋元」，第二回名單亦用縮寫。日期標籤不是已核實的原文刊登時間；排程與名單不是實際播出／完整收聽／個人曝光證據。',
    source_ids: ['AKB15-S315', 'AKB15-S2096'],
    event_date: '2007-10-01/2007-10-03',
    known_since: null,
    date_precision: 'The archived Sony page displays a 2007/09/26 heading and planned Oct 1/3 programme slots. Original post time and as-run completion are unknown; use schedule dates as announced windows only.',
    verification_status: 'Official artist-media schedule and later official broadcaster programme-history note; schedule is not an as-run log.',
    claim_type: 'ASHIMOTO_TERRESTRIAL_AND_DIGITAL_RADIO_SCHEDULE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_scheduled_group_media_work',
    rights_status: 'Concise metadata and paraphrase only; no audio/video copied.',
    content_review_status: 'Preserve the source’s surname-only forms; five names can be linked to existing unique in-period roster identities for uncounted candidates, while 「佐藤」 remains unresolved between multiple AKB members. Do not treat planned lineups as as-run appearances.',
  },
];

const sourceNameCandidates = [
  { source_name: '大島麻', name: '大島麻衣', id: 'akb-person:69638ebca3fb', cohort: '1期', generation: 1 },
  { source_name: '大島優', name: '大島優子', id: 'akb-person:1cf17106cc30', cohort: '2期', generation: 2 },
  { source_name: '前田', name: '前田敦子', id: 'akb-person:6df6b6046973', cohort: '1期', generation: 1 },
  { source_name: '野呂', name: '野呂佳代', id: 'akb-person:956c0ecc3696', cohort: '2期', generation: 2 },
  { source_name: '佐藤', name: '佐藤', id: null, cohort: null, generation: null },
  { source_name: '秋元', name: '秋元才加', id: 'akb-person:b264a34e48ed', cohort: '2期', generation: 2 },
];
const sharedTopic = '2007_ashimoto_weekly_radio_program_first_week_schedule';
const eventId = 'akb-2007-ashimoto-terrestrial-and-digital-radio-launch-schedule';
const newMemberRows = sourceNameCandidates.map((person, index) => ({
  id: `akb15-member-h520-ashimoto-scheduled-${String(index + 1).padStart(2, '0')}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  source_name_form: person.source_name,
  event_date: '2007-10-01/2007-10-03',
  event_year: 2007,
  announcement_date: null,
  known_since: null,
  kind: 'scheduled_radio_first_week_roster_candidate_not_as_run_confirmed',
  topic_group: sharedTopic,
  related_event_id: eventId,
  source_ids: ['AKB15-S315', 'AKB15-S2096'],
  claim_ids: ['AKB15-C2216'],
  verification_status: person.id
    ? `The official Sony media page lists the source form 「${person.source_name}」 for the planned first programme. This is linked to the existing in-period canonical identity ${person.name} for indexing only; no first-episode as-run record or individual listening/access is established.`
    : 'The official Sony media page lists 「佐藤」 in the planned first-programme roster, but surname alone cannot distinguish 佐藤夏希 from 佐藤由加理. Keep as an unresolved name-only scheduled candidate; no identity or member-year is created.',
  content_sensitivity: 'public_scheduled_media_roster; no private relationship or reaction inferred',
  member_year_counted: false,
  research_target_tier: 'uncounted schedule candidate; not included in member-year topic totals until individual as-run evidence exists',
  participation_role: `Sony Music official media-page source form: ${person.source_name}; scheduled first-week candidate only.`,
  playability: 'research_only; late-night listening, radio-device/service availability, household routines, school/work next morning, digital-radio access and missing/ignoring the programme are fictional route conditions; no runtime is implemented.',
  date_precision: 'The official page lists planned Oct 1 and Oct 3 slots; this candidate does not prove the person’s actual recording/broadcast presence.',
  scope_note: person.id
    ? 'Scheduled-only candidate, not a confirmed performance/recording appearance or member-year topic. The canonical link preserves the source abbreviation and is not evidence of personal contact or fan exposure.'
    : 'Unresolved surname-only scheduled candidate. Do not merge into either 佐藤夏希 or 佐藤由加理; no identity, member-year or counted topic is added.',
}));

const newEvent = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-10-01/2007-10-03',
  known_since: null,
  kind: 'announced_weekly_radio_program_terrestrial_and_digital_start_schedule',
  source_ids: ['AKB15-S315', 'AKB15-S2096'],
  claim_ids: ['AKB15-C2215', 'AKB15-C2216'],
  verification_status: 'Culture Broadcasting later confirms the broad 2007-10 to 2012-03 programme interval. The archived Sony page lists planned terrestrial and digital-radio start slots and an abbreviated first-week roster; it does not confirm the exact first transmission or individual as-run lineup.',
  actual_attendance: 'No in-person event. Broadcast completion for the exact scheduled dates, individual listening, regional reception, household access and audience size remain unknown.',
  event_access: 'The page labels a weekly Monday 23:35–23:50 terrestrial-radio slot and a Wednesday 21:00–21:30 digital-radio version, plus a Culture website bonus-video notice. Historical signal footprint, digital receiver/service eligibility, website/video availability, costs, regional reception and overseas access are unknown.',
  scope_note: 'Keep the 15-minute terrestrial slot and the longer digital version as two access windows within one shared programme topic, not two personal events. The six first-week names are schedule candidates only; five abbreviated forms link to existing roster identities for indexing, while surname-only 「佐藤」 remains unresolved. No date-presence facts or member-year topics are added.',
  playability: 'research_only; possible fictional routes include a student listening before class, a night-shift worker missing Monday’s slot, a household radio competing with another programme, a compatible digital-radio listener choosing the longer version, or a player who never encounters it. These are design conditions, not historical audience facts, and nothing is implemented or playtested.',
};

const matrixRow = {
  id: 'H520',
  subject: '文化放送「AKB48 明日までもうちょっと。」：深夜地上波與數位延長版排程',
  year_range: '2007-10-01 terrestrial schedule / 2007-10-03 digital-radio schedule; official retrospective run interval 2007-10 to 2012-03',
  claim_ids: ['AKB15-C2215', 'AKB15-C2216'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '以文化放送2025年官方回顧支持節目大致播出期2007-10至2012-03，以Sony Music官方媒體頁記錄2007-09-26頁面標籤下的10/1每週一23:35–23:50地上波排程、10/3每週三21:00–21:30較長數位廣播版與加值影片提示；原始刊登日、首播是否如期、數位服務規格／地域訊號、網站影片內容與玩家收聽均unknown。首週六個姓氏縮寫只作排程候選：五名用既有時期名冊作索引連結但不計人年topic，佐藤姓氏未解、不建立identity。保留學生／輪班／家用收音設備及略過等fictional routes；不新增date-presence、人年或計數topic，不接runtime／存檔／replay／凍結v0.11。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2096',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2215–C2216',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'data/research/2026-10-25-akb-milestones/member-events.json#scheduled-first-week-roster-candidates',
    'docs/research/akb-2007-bunka-hoso-ashimoto-radio-schedule-h520.md',
  ],
  research_status: 'One official broadcaster retrospective and one reused official Sony Music schedule page support the broad show period and planned two-format launch. Exact as-run dates, complete first-week identity resolution, access footprint and listeners remain unverified; scheduled member candidates are uncounted.',
};

uniqueAppend(sources, [official], 'id', 'source ID');
uniqueAppend(claims, newClaims, 'id', 'claim ID');
uniqueAppend(events, [newEvent], 'id', 'group event ID');
uniqueAppend(memberEvents, newMemberRows, 'id', 'member event ID');
matrix.rows.push(matrixRow);

for (const person of sourceNameCandidates.filter((row) => row.id)) {
  const member = coverage.members.find((row) => row.id === person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  if (!member || !cohort || !Array.isArray(member.member_event_candidates)) throw new Error(`H520 canonical member/cohort link missing for ${person.name}`);
  const candidate = newMemberRows.find((row) => row.member_id === person.id);
  if (member.member_event_candidates.some((row) => row.id === candidate.id)) throw new Error(`Duplicate H520 coverage candidate ${candidate.id}`);
  member.member_event_candidates.push({
    id: candidate.id,
    event_date: candidate.event_date,
    event_year: 2007,
    kind: candidate.kind,
    topic_group: candidate.topic_group,
    source_ids: candidate.source_ids,
    verification_status: candidate.verification_status,
    counted_toward_member_year_target: false,
  });
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(candidate.id);
}
coverage.counts.source_member_event_candidate_rows += newMemberRows.length;
if (coverage.counts.source_member_event_candidate_rows !== memberEvents.length) throw new Error('H520 source-candidate total failed to reconcile.');

matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.latest_research_batch = 'H520';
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
summary.latest_batch_member_topic_names = [];
summary.latest_batch_existing_member_topic_year_pairs = [];
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = newClaims.length;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_topic_groups_added = 0;
summary.latest_batch_topic_counts = {};
summary.latest_research_batch_counts = { sources: 1, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 6, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.latest_research_batch_note = 'H520 records the planned 2007 launch schedule for 「AKB48 明日までもうちょっと。」: Monday terrestrial slot, Wednesday digital-radio longer version, and six abbreviated first-week roster candidates. Culture Broadcasting retrospectively confirms the broad Oct 2007–Mar 2012 run period; Sony Music’s schedule is not an as-run log. Five candidate names are linked to existing in-period roster identities for indexing only; surname-only 「佐藤」 stays unresolved. All six remain uncounted schedule candidates; no identity/year/date-presence or runtime change.';
Object.assign(summary, {
  h520_sources_added: 1,
  h520_claims_added: 2,
  h520_group_events_added: 1,
  h520_member_event_candidates_added: newMemberRows.length,
  h520_shared_member_topic_groups_added: 0,
  h520_member_years_added: 0,
  h520_date_evidence_facts_added: 0,
  h520_identity_records_added: 0,
  h520_runtime_changed: false,
  h520_validated: false,
  h520_validation_passed: null,
  h520_validation_failed: null,
  h520_validation_scope: 'R15 research-data integrity, official schedule/retrospective attribution, uncounted member roster candidates, matrix and frozen-version checks; not simulation or browser playthrough',
});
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
  latest_batch_member_year_names: [],
  latest_batch_member_topic_names: [],
};
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.distinct_counted_member_topic_groups = new Set(memberEvents.filter((row) => row.member_year_counted).map((row) => row.topic_group)).size;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({
  batch: 'H520', backup,
  additions: { sources: 1, claims: newClaims.length, groupEvents: 1, memberCandidates: newMemberRows.length, countedMemberTopics: 0, memberYears: 0, dateEvidenceFacts: 0, identities: 0 },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, candidateRows: coverage.counts.source_member_event_candidate_rows, denominator: coverage.counts.verified_member_year_denominator },
  matrix: matrix.counts,
}, null, 2));
