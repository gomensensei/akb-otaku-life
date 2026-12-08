import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H523-2026-11-19-preapply');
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
if (summary.latest_research_batch !== 'H522' || sources.length !== 2094 || claims.length !== 2211 || events.length !== 1569 || memberEvents.length !== 5452 || coverage.counts.source_member_event_candidate_rows !== memberEvents.length || coverage.members.length !== 421 || coverage.member_years.length !== 1302 || coverage.counts.verified_member_year_denominator !== null || matrix.counts.rows !== 507 || matrix.counts.checks !== 506 || matrix.counts.gap !== 489) {
  throw new Error('Unexpected H523 pre-apply baseline; inspect current state before applying.');
}
if (events.some((row) => JSON.stringify(row).toLowerCase().includes('hits from the heart') || JSON.stringify(row).includes('スペイン坂')) && events.some((row) => row.event_date === '2007-10-27')) {
  throw new Error('Possible duplicate H523 event already exists; inspect before applying.');
}
const sonySchedule = sources.find((row) => row.id === 'AKB15-S315');
if (!sonySchedule || !sonySchedule.url.includes('akb48-web.com/m_media.html')) throw new Error('H523 reused official Sony Music source S315 is missing or changed.');
if (!sonySchedule.observed_via.includes('H523: directly reopened')) {
  sonySchedule.observed_via += ' H523: directly reopened 2026-11-19; Radio section displays a 2007-10-27 TOKYO FM 「DoCoMo Hits from the Heart」16:00–16:55 listing, says the Saturday show was broadcast live from Spain-zaka Studio, and schedules AKB48 for 16:20–16:40 with 大島優子、小嶋陽菜、高橋みなみ、宮澤佐江. Original page update time and as-run completion remain unknown.';
}

const source = {
  id: 'AKB15-S2099',
  title: 'TOKYO FM：DoCoMo Hits from the Heart・FOMA Vライブ視聴対応の公式案内',
  url: 'https://www.tfm.co.jp/company/pdf/news000046.pdf',
  published_at: '2005-12-20',
  publication_date_status: 'The directly opened TOKYO FM press release is dated 2005-12-20; it establishes an earlier service announcement, not 2007 event-day availability.',
  retrieval_status: 'Directly opened official TOKYO FM PDF. It describes video access to the talk portion of DoCoMo Hits from the Heart through FOMA Vライブ/compatible video-call phones, subject to FOMA coverage and additional video-call charges. It says some broadcasts might not carry video and service operated only during broadcasts.',
  retrieved_at: '2026-11-19',
  source_level: 'A_broadcaster_official_service_announcement',
  observed_via: 'The official TOKYO FM 2005-12-20 release says DoCoMo Hits from the Heart, then broadcast Saturdays 16:00–16:55 from Spain-zaka Studio and carried by TOKYO FM plus 37 JFN stations, had added a FOMA Vライブ video-phone viewing option. Only the talk portion was viewable, not music audio; a compatible FOMA phone and FOMA coverage were required, video-call charges applied separately, and video was not guaranteed on every broadcast. This is historical service context only: it does not establish the 2007-10-27 AKB48 segment was streamed, that the service remained available in 2007, or a player’s device/territory access.',
  content_sensitivity: 'public_broadcast_service_access_history',
  rights_status: 'Metadata and concise factual paraphrase only; no PDF text or broadcast content reproduced.',
  claims: ['AKB15-C2221'],
};
const newClaims = [
  {
    id: 'AKB15-C2220',
    claim: 'Sony Music Online Japan 的 AKB48 官方媒體頁列出：2007-10-27（六）TOKYO FM「DoCoMo Hits from the Heart」16:00–16:55，說節目由スペイン坂スタジオ直播，並預告AKB48於16:20–16:40生出演，安排名單為大島優子、小嶋陽菜、高橋みなみ、宮澤佐江。該頁原始刊登／更新時間不明，這是官方預告，不是節目完成、逐人實播或個別收聽紀錄。',
    source_ids: ['AKB15-S315'],
    event_date: '2007-10-27',
    known_since: null,
    date_precision: 'The official artist-media page lists the 2007-10-27 programme window and a planned 16:20–16:40 appearance; original page publication/update time and as-run completion are unknown.',
    verification_status: 'Directly reopened official Sony Music artist media schedule; schedule and member list are explicitly planned, not as-run evidence.',
    claim_type: 'TOKYO_FM_DOCOMO_HITS_AKB48_SCHEDULED_GUEST_SLOT',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_scheduled_group_radio_appearance',
    rights_status: 'Concise metadata and paraphrase only; no audio/video copied.',
    content_review_status: 'Keep all four members as uncounted schedule candidates. Do not infer that the slot aired, a member attended, a listener watched/heard it, a Spain-zaka queue/admission existed, or 2007 radio/network coverage matched older service descriptions.',
  },
  {
    id: 'AKB15-C2221',
    claim: 'TOKYO FM 於2005-12-20公告，曾為「DoCoMo Hits from the Heart」提供FOMA Vライブ影像電話收看talk部分的路線；當時公告列出相容FOMA機種、FOMA服務範圍、另計影像電話通信費，並提醒並非每次廣播都提供影像。這只證明同一節目的早期服務公告，不能證明2007-10-27 AKB48時段仍有影像、播出或特定玩家能接收。',
    source_ids: ['AKB15-S2099'],
    event_date: '2005-12-20',
    known_since: '2005-12-20',
    date_precision: 'The broadcaster release is directly dated 2005-12-20; this is a prior technical-access announcement, not a claim of 2007 availability.',
    verification_status: 'Directly opened official TOKYO FM service announcement; contemporaneous only for the 2005 addition of FOMA Vライブ viewing.',
    claim_type: 'TOKYO_FM_DOCOMO_HITS_FOMA_VIDEO_VIEWING_SERVICE_ANNOUNCEMENT',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_legacy_mobile_media_access',
    rights_status: 'Concise factual paraphrase only.',
    content_review_status: 'Do not carry 2005 FOMA eligibility or station network reach forward as a confirmed 2007 arrangement; 2007 slot, service continuity, device/territory access and individual viewing remain unknown.',
  },
];
const eventId = 'akb-2007-docomo-hits-from-the-heart-scheduled-live-guest-slot';
const sourceNameCandidates = [
  { sourceName: '大島優子', name: '大島優子', id: 'akb-person:1cf17106cc30', cohort: '2期', generation: 2 },
  { sourceName: '小嶋陽菜', name: '小嶋陽菜', id: 'akb-person:d49b6f930135', cohort: '1期', generation: 1 },
  { sourceName: '高橋みなみ', name: '高橋みなみ', id: 'akb-person:b74d55ad9b06', cohort: '1期', generation: 1 },
  { sourceName: '宮澤佐江', name: '宮澤佐江', id: 'akb-person:6e30a19da54e', cohort: '2期', generation: 2 },
];
const newMemberRows = sourceNameCandidates.map((person, index) => ({
  id: `akb15-member-h523-docomo-hits-scheduled-${String(index + 1).padStart(2, '0')}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  source_name_form: person.sourceName,
  event_date: '2007-10-27',
  event_year: 2007,
  announcement_date: null,
  known_since: null,
  kind: 'scheduled_radio_guest_roster_candidate_not_as_run_confirmed',
  topic_group: '2007_docomo_hits_from_the_heart_scheduled_guest_slot',
  related_event_id: eventId,
  source_ids: ['AKB15-S315'],
  claim_ids: ['AKB15-C2220'],
  verification_status: 'The official Sony Music artist-media page lists this member in the planned 2007-10-27 programme slot. The original page update time and the as-run appearance are not established; this candidate is for schedule indexing only.',
  content_sensitivity: 'public_scheduled_media_roster; no private relationship, reaction or member-to-fan response inferred',
  member_year_counted: false,
  research_target_tier: 'uncounted scheduled-work candidate; no member-year topic until as-run evidence is independently established',
  participation_role: 'Sony Music official media-page scheduled guest candidate for the planned 16:20–16:40 AKB48 segment.',
  playability: 'research_only; a fictional player could encounter a scheduled radio listing, hear the broadcast if locally available, travel toward the public studio if access rules allow, try a compatible mobile-video route if it existed that day, or miss/ignore the slot. These are conditional player possibilities; 2007 reception, venue viewing/admission, FOMA continuity and individual exposure are unknown and not implemented.',
  date_precision: 'Planned programme date and slot are listed; individual as-run presence is not confirmed.',
  scope_note: 'Uncounted planned-roster candidate only. Do not claim the member attended, broadcast occurred as scheduled, the player watched/heard it, the member recognized a fan, or FOMA video was available for this appearance.',
}));
const newEvent = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-10-27',
  known_since: null,
  kind: 'announced_public_studio_radio_guest_slot_with_legacy_mobile_video_context',
  source_ids: ['AKB15-S315', 'AKB15-S2099'],
  claim_ids: ['AKB15-C2220', 'AKB15-C2221'],
  verification_status: 'Official Sony Music artist-media page directly lists a planned 16:00–16:55 Saturday broadcast from Spain-zaka Studio, with AKB48 scheduled 16:20–16:40 and four named members. A 2005 TOKYO FM release documents a FOMA Vライブ option for the same programme at that earlier time, but does not establish service continuity or video for this 2007 slot. No as-run log is present.',
  actual_attendance: 'No retrieved 2007 as-run or attendance report confirms that the planned segment aired, each named person appeared, anyone visited the studio, or a player listened/watched. Venue viewing and admission conditions remain unknown.',
  event_access: 'The official schedule describes a live Saturday radio programme from Spain-zaka. A 2005 broadcaster notice documents an earlier FOMA Vライブ video-call option for the talk portion, with FOMA coverage, compatible-phone and additional-telecom-charge conditions; it also warns video was not available on every broadcast. Whether any such option remained for this 2007 slot is unknown. Do not treat old 37-station network details as 2007 coverage.',
  scope_note: 'One scheduled 2007 radio guest slot, not a verified transmission or four individual appearance facts. Four named people are preserved as uncounted schedule candidates. The 2005 FOMA notice is historical service precedent only; no 2007 video, regional coverage, venue sightline/queue, admission, cost or personal audience is inferred.',
  playability: 'research_only; possible fictional routes include seeing the schedule in time, having Saturday afternoon free, hearing a local station if reception and carriage permit, traveling to Spain-zaka if venue access allows, or using a compatible mobile-video service only if still available that day. Shift work, school, care, distance, household phone ownership, fees, a missed slot, later recap or disinterest can change the player route. These are unimplemented design conditions, not historical audience claims.',
};
const matrixRow = {
  id: 'H523',
  subject: 'TOKYO FM「DoCoMo Hits from the Heart」：2007-10-27スペイン坂預告出演及FOMA舊服務背景',
  year_range: 'Planned guest slot 2007-10-27 16:20–16:40; prior FOMA viewing feature announced 2005-12-20; 2007 continuity unknown',
  claim_ids: ['AKB15-C2220', 'AKB15-C2221'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Sony Music官方媒體頁列出2007-10-27 16:00–16:55「DoCoMo Hits from the Heart」スペイン坂生放送與預定16:20–16:40 AKB48出演，名單為大島優子、小嶋陽菜、高橋みなみ、宮澤佐江；頁面原始刊登／更新日、節目是否完成及四人as-run均unknown。TOKYO FM 2005-12-20公告只證明該節目當年曾提供FOMA Vライブ觀看talk部分，並有FOMA範圍／相容電話／另計通信費／非每次均提供等條件；不能推定此服務在2007仍然存在或當日有播。四人只保留未計數排程候選；玩家的收聽、到場、影像觀看、交通與工作／上學衝突都屬research-only條件，未接runtime／存檔／replay／凍結v0.11。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2099',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2220–C2221',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'data/research/2026-10-25-akb-milestones/member-events.json#four-planned-guests-uncounted',
    'docs/research/akb-2007-tokyo-fm-docomo-hits-scheduled-studio-slot-h523.md',
  ],
  research_status: 'One official artist-media schedule supports a planned radio slot and a four-name planned roster; one earlier official broadcaster release supports only historical FOMA-service precedent. As-run attendance, 2007 service continuity, regional availability, venue access and player exposure remain unknown. All member candidates are uncounted; gameplay/runtime remains a gap.',
};

appendUnique(sources, source, 'id', 'source ID');
appendUnique(claims, newClaims[0], 'id', 'claim ID');
appendUnique(claims, newClaims[1], 'id', 'claim ID');
appendUnique(events, newEvent, 'id', 'group event ID');
for (const candidate of newMemberRows) appendUnique(memberEvents, candidate, 'id', 'member event ID');
matrix.rows.push(matrixRow);

for (const person of sourceNameCandidates) {
  const member = coverage.members.find((row) => row.id === person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const candidate = newMemberRows.find((row) => row.member_id === person.id);
  if (!member || !cohort || !Array.isArray(member.member_event_candidates)) throw new Error(`H523 member/cohort link missing for ${person.name}`);
  if (member.member_event_candidates.some((row) => row.id === candidate.id)) throw new Error(`Duplicate H523 coverage candidate for ${person.name}`);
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
if (coverage.counts.source_member_event_candidate_rows !== memberEvents.length) throw new Error('H523 source-member-candidate total failed to reconcile.');

matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.latest_research_batch = 'H523';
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
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_topic_groups_added = 0;
summary.latest_batch_topic_counts = {};
summary.latest_research_batch_counts = { sources: 1, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 4, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.latest_research_batch_note = 'H523 adds a scheduled-only 2007-10-27 DoCoMo Hits from the Heart guest-slot record and a separate, earlier 2005 TOKYO FM FOMA Vライブ service-context source. Four named guests remain uncounted roster candidates; the 2005 feature does not prove 2007 availability. No as-run, member-year, date-presence, identity or runtime facts are added.';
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
Object.assign(summary, {
  h523_sources_added: 1,
  h523_claims_added: 2,
  h523_group_events_added: 1,
  h523_member_event_candidates_added: newMemberRows.length,
  h523_shared_member_topic_groups_added: 0,
  h523_member_years_added: 0,
  h523_date_evidence_facts_added: 0,
  h523_identity_records_added: 0,
  h523_runtime_changed: false,
  h523_validated: false,
  h523_validation_passed: null,
  h523_validation_failed: null,
  h523_validation_scope: 'R15 research-data integrity, uncounted scheduled-member candidates, matrix and frozen-version checks; not simulation or browser playthrough',
});

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({ backup, sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, matrix: matrix.counts }, null, 2));
