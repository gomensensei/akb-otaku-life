import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H524-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  dateRegister: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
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
const dateRegister = readJson(paths.dateRegister);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H523' || sources.length !== 2095 || claims.length !== 2213 || events.length !== 1570 || memberEvents.length !== 5456 || coverage.counts.source_member_event_candidate_rows !== memberEvents.length || coverage.members.length !== 421 || coverage.member_years.length !== 1302 || coverage.counts.verified_member_year_denominator !== null || dateRegister.date_evidence.length !== 3638 || matrix.counts.rows !== 508 || matrix.counts.checks !== 507 || matrix.counts.gap !== 490) {
  throw new Error('Unexpected H524 pre-apply baseline; inspect current state before applying.');
}
const eventId = 'akb-2007-cosmo-clean-campaign-shibuya-as-run';
const recapId = 'akb-2007-cosmo-clean-campaign-tokyo-fm-recap-scheduled';
if (events.some((row) => row.id === eventId || row.id === recapId) || events.some((row) => row.event_date === '2007-10-27' && JSON.stringify(row).toLowerCase().includes('cosmo'))) {
  throw new Error('Possible duplicate H524 campaign record exists; inspect before applying.');
}
const sony = sources.find((row) => row.id === 'AKB15-S315');
if (!sony || !sony.url.includes('akb48-web.com/m_media.html')) throw new Error('H524 reused official Sony Music source S315 is missing or changed.');
if (!sony.observed_via.includes('H524: directly reopened')) {
  sony.observed_via += ' H524: directly reopened 2026-11-19; under its Radio section the page label 2007/11/01 introduces a planned 19:00–19:55 TOKYO FM recap of the 2007-10-27 「コスモ アースコンシャス アクト クリーンキャンペーン イン 東京」. It says the event was held on Oct 27 and names 大島優子、小嶋陽菜、高橋みなみ、宮澤佐江 as participants whose comments and talk-event footage would be broadcast. The original page update timestamp and the recap as-run are not established.';
}
sony.claims = [...new Set([...(sony.claims ?? []), 'AKB15-C2223', 'AKB15-C2224'])];

const newSource = {
  id: 'AKB15-S2100',
  title: 'ORICON NEWS：AKB48與RAG FAIR參與渋谷清掃活動（同期報道搜尋摘錄）',
  url: 'https://www.oricon.co.jp/news/49227/full/',
  published_at: '2007-10-29 21:00',
  publication_date_status: 'ORICON search result displays 2007-10-29 21:00; the original article returned a Unicode decoding error when opened.',
  retrieval_status: 'Search result exposed the original headline, publication timestamp, and a substantial excerpt. Direct opening the original ORICON page returned a Unicode decoding error, so preserve only the indexed excerpt and do not claim full-text review.',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_news_report_search_excerpt',
  observed_via: 'The ORICON News search result for its 2007-10-29 21:00 article 「落ちていいのは恋だけ!? AKB48&RAG FAIRが都内をゴミ拾い」 says AKB48 and RAG FAIR took part on Saturday the 27th in the TOKYO FM-hosted 「コスモ アースコンシャス アクト クリーン・キャンペーン in TOKYO」 around Shibuya C.C.Lemon Hall, collecting litter with about 350 fans and raising environmental awareness. The article page could not be opened because of a Unicode decoding error. Treat the approximate fan count as ORICON’s contemporaneous report, not an organizer count, total capacity, or proof of individual fan attendance.',
  content_sensitivity: 'public_group_environmental_activity; no personal fan/member interaction inferred',
  rights_status: 'Bibliographic metadata and concise paraphrase only; no article text or photographs copied.',
  claims: ['AKB15-C2222'],
};
const newClaims = [
  {
    id: 'AKB15-C2222',
    claim: 'ORICON NEWS 的搜尋索引顯示一篇標記2007-10-29 21:00的同期報道，稱AKB48與RAG FAIR於10月27日在東京・渋谷C.C.Lemonホール周邊參與TOKYO FM主辦的「コスモ アースコンシャス アクト クリーン・キャンペーン in TOKYO」，與約350名粉絲一同清掃垃圾並傳達環境保護訊息。原文開啟時發生Unicode解碼錯誤；「約350」只保留為ORICON報道估數，不是主辦方核實總人數或抽選／入場容量。',
    source_ids: ['AKB15-S2100'],
    event_date: '2007-10-27',
    known_since: '2007-10-29',
    date_precision: 'ORICON search metadata dates the report 2007-10-29 21:00 and the excerpt identifies Saturday Oct 27 as the event date; original article text was not directly retrievable.',
    verification_status: 'Contemporaneous ORICON search-result excerpt reports the group event and approximate fan count; direct article retrieval failed with Unicode decoding error.',
    claim_type: 'COSMO_CLEAN_CAMPAIGN_TOKYO_AKB48_AS_RUN_GROUP_REPORT',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_environmental_activity',
    rights_status: 'Concise paraphrase only.',
    content_review_status: 'Attribute approximate attendance to ORICON. Do not infer exact headcount, participant eligibility, registration rules, complete lineup, or the player’s attendance.',
  },
  {
    id: 'AKB15-C2223',
    claim: 'Sony Music Online Japan 的官方AKB48媒體頁在「2007/11/01」標籤下回顧10月27日已舉行的東京清掃活動，並稱當日參加的AKB48成員為大島優子、小嶋陽菜、高橋みなみ、宮澤佐江。這為四人參與提供官方回顧名單；頁面原始刊登／更新時間不明，不代表四人逐一完成每項清掃、逐字說過特定內容或與個別粉絲互動。',
    source_ids: ['AKB15-S315'],
    event_date: '2007-10-27',
    known_since: null,
    date_precision: 'The archived artist-media page carries a 2007/11/01 section label and describes the Oct 27 event in the past tense; original posting/update timestamp is unknown.',
    verification_status: 'Official artist-media page retrospectively names four participants and says the Oct 27 campaign was held; this is not an individual interview transcript or a complete event roster.',
    claim_type: 'COSMO_CLEAN_CAMPAIGN_AKB48_NAMED_PARTICIPANTS_OFFICIAL_RETROSPECTIVE',
    module: 'GROUP_EVENTS_AND_MEMBER_PUBLIC_WORK',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_member_participation',
    rights_status: 'Concise paraphrase only; no member dialogue copied.',
    content_review_status: 'Use only for group-level participation by the four named members on the date. Do not infer complete lineup, exact duties, individual speech, private traits, or player/member contact.',
  },
  {
    id: 'AKB15-C2224',
    claim: 'Sony Music Online Japan 的官方媒體頁列出TOKYO FM於2007-11-01 19:00–19:55播出「コスモアースコンシャスアクト クリーンキャンペーン イン 東京」回顧特別節目的安排，表示會播放10月27日活動的成員留言與talk event片段。原始頁面更新時間、該時段是否實際播出、完整剪輯、各地域接收與聽眾觀看均未由此來源確認。',
    source_ids: ['AKB15-S315'],
    event_date: '2007-11-01',
    known_since: null,
    date_precision: 'The page labels the notice 2007/11/01 and lists a 19:00–19:55 schedule; the original update timestamp and as-run completion are unknown.',
    verification_status: 'Official artist-media page announces a recap broadcast slot; schedule is not proof of transmission, regional access, or individual listening.',
    claim_type: 'COSMO_CLEAN_CAMPAIGN_TOKYO_FM_RECAP_BROADCAST_SCHEDULE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_broadcast_schedule',
    rights_status: 'Concise metadata and paraphrase only.',
    content_review_status: 'Keep the recap as a scheduled follow-up, not a verified as-run recording, archive, or universal regional signal.',
  },
];
const people = [
  { id: 'akb-person:1cf17106cc30', name: '大島優子', cohort: '2期', generation: 2 },
  { id: 'akb-person:d49b6f930135', name: '小嶋陽菜', cohort: '1期', generation: 1 },
  { id: 'akb-person:b74d55ad9b06', name: '高橋みなみ', cohort: '1期', generation: 1 },
  { id: 'akb-person:6e30a19da54e', name: '宮澤佐江', cohort: '2期', generation: 2 },
];
const topicGroup = '2007_cosmo_clean_campaign_shibuya_shared_public_work';
const candidateRows = people.map((person, index) => ({
  id: `akb15-member-h524-cosmo-clean-campaign-${String(index + 1).padStart(2, '0')}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  source_name_form: person.name,
  event_date: '2007-10-27',
  event_year: 2007,
  announcement_date: null,
  known_since: null,
  kind: 'official_retrospective_named_member_public_participation',
  topic_group: topicGroup,
  related_event_id: eventId,
  source_ids: ['AKB15-S315', 'AKB15-S2100'],
  claim_ids: ['AKB15-C2222', 'AKB15-C2223'],
  verification_status: 'Sony Music official retrospective page explicitly says this named member participated in the Oct 27 event; contemporaneous ORICON search excerpt independently reports the group cleanup took place. Original ORICON article retrieval failed; no individual dialogue, task, or fan interaction is established.',
  content_sensitivity: 'public_group_environmental_activity; no private relationship, reaction or member-to-fan response inferred',
  member_year_counted: true,
  research_target_tier: 'one shared source-backed 2007 group public-work topic; not an individual scene or popularity claim',
  participation_role: 'Named as an AKB48 participant in the Sony Music official retrospective; exact individual task and stage segment are not specified.',
  playability: 'research_only; fictional routes may include noticing the event early, applying if eligible, setting aside a Saturday and travel time, hearing the local recap if receivable, discovering it through a later report, or missing/skipping it for work, school, care or other plans. Registration and audience eligibility are unknown; no runtime behavior is implemented or playtested.',
  date_precision: 'Event date 2007-10-27; the official Sony retrospective names the participant but does not specify exact attendance time or duration.',
  scope_note: 'Count one shared public-work topic for each of four official source-named members. ORICON’s roughly 350-fan figure remains attributed and approximate. Do not infer complete lineup, an individual member’s exact cleanup duties, direct fan contact, private personality or continuous membership from this one date.',
}));
const newEvents = [
  {
    id: eventId,
    generation: null,
    member_ids: people.map((person) => person.id),
    member_names_ja: people.map((person) => person.name),
    event_date: '2007-10-27',
    known_since: '2007-10-29',
    kind: 'contemporaneously_reported_public_environmental_cleanup_and_talk_event',
    source_ids: ['AKB15-S315', 'AKB15-S2100'],
    claim_ids: ['AKB15-C2222', 'AKB15-C2223'],
    verification_status: 'ORICON’s 2007-10-29 search excerpt reports AKB48 and RAG FAIR at the Oct 27 Shibuya event with about 350 fans; official Sony Music’s later-labeled page says the event was held and names four AKB participants. The ORICON page could not be directly opened; its approximate count is attributed, not an organizer tally.',
    actual_attendance: 'The event is retrospectively stated as held; Sony names four AKB48 participants. ORICON reports about 350 fans but the original page was not directly retrievable; this is not total attendance or proof of any player’s presence.',
    event_access: 'Reported location is around 渋谷C.C.Lemonホール. Start/end times, participant application/eligibility, fees, route, public viewing, crowd limits and exact activity schedule are not established by the two cited pages.',
    scope_note: 'One shared public-work topic for four source-named members. Keep the cleanup event separate from the same-day Spain-zaka radio schedule and the Nov 1 recap announcement; no overlap, attendance by the player, exact individual duties or member-fan contact is inferred.',
    playability: 'research_only; a fictional player might encounter a local volunteer notice, apply if eligible, weigh Saturday travel and time, hear a later recap if locally receivable, learn about it after the event, or skip it for work, school, care, distance or disinterest. Eligibility and broadcast access are unknown; these are design conditions, not historical audience facts, and no game behavior is implemented.',
  },
  {
    id: recapId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-11-01',
    known_since: null,
    kind: 'announced_radio_recap_of_completed_group_campaign',
    source_ids: ['AKB15-S315'],
    claim_ids: ['AKB15-C2224'],
    verification_status: 'The official Sony Music media page lists a 19:00–19:55 TOKYO FM recap slot for the Oct 27 campaign and says comments/talk footage would be broadcast; no as-run record or regional reception evidence is present.',
    actual_attendance: 'Not an in-person event. Actual transmission, recording availability and individual listening are not established.',
    event_access: 'Scheduled TOKYO FM broadcast 19:00–19:55. Local station carriage/reception, recording, replay, overseas access and individual household equipment remain unknown.',
    scope_note: 'Follow-up media route to the Oct 27 campaign, not a second member-work topic and not a verified broadcast archive.',
    playability: 'research_only; fictional access may depend on seeing the notice, being free Thursday evening, having a receivable station, choosing the recap over other plans, or discovering/missing it later. No historical listener behavior or runtime effect is asserted.',
  },
];
const matrixRow = {
  id: 'H524',
  subject: '2007「コスモ アースコンシャス アクト クリーン・キャンペーン in TOKYO」成行、四名官方參與及後續廣播預告',
  year_range: 'As-run campaign 2007-10-27; ORICON report 2007-10-29; recap slot announced for 2007-11-01 19:00–19:55',
  claim_ids: ['AKB15-C2222', 'AKB15-C2223', 'AKB15-C2224'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'ORICON同期搜尋摘錄（2007-10-29 21:00；原文因Unicode decoding error未直讀）報道AKB48與RAG FAIR於10/27在渋谷C.C.Lemonホール周邊參與清掃，與約350名粉絲同行；人數只屬ORICON約數。Sony Music官方媒體頁回顧活動已舉行並點名大島優子、小嶋陽菜、高橋みなみ、宮澤佐江，四人可各計一個共用2007團體公開工作topic與單日presence；頁面標籤／更新時間不等於原始刊登時間，沒有個別任務或粉絲互動證據。另把11/1 19:00–19:55回顧節目獨立記為預告only，as-run／region／replay unknown。入場資格、申請、費用、活動時間與玩家到場未核；事件與回顧仍research-only，未接runtime／存檔／replay／凍結v0.11。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2100',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2222–C2224',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${recapId}`,
    'data/research/2026-10-25-akb-milestones/member-events.json#four-officially-named-participants-one-shared-topic',
    'data/research/2026-10-25-member-chronology/member-roster-register.json#four-date-presence-facts',
    'docs/research/akb-2007-cosmo-clean-campaign-shibuya-h524.md',
  ],
  research_status: 'One contemporaneous news search excerpt supports event occurrence and an attributed approximate fan count; the official Sony artist-media page names four participants and schedules a later recap. Four shared member-year topics and date-specific presence records are source-linked; individual task, public eligibility, as-run recap and all gameplay remain unverified.',
};

appendUnique(sources, newSource, 'id', 'source ID');
for (const claim of newClaims) appendUnique(claims, claim, 'id', 'claim ID');
for (const event of newEvents) appendUnique(events, event, 'id', 'group event ID');
for (const candidate of candidateRows) appendUnique(memberEvents, candidate, 'id', 'member event ID');
matrix.rows.push(matrixRow);

for (const person of people) {
  const member = coverage.members.find((row) => row.id === person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2007);
  const candidate = candidateRows.find((row) => row.member_id === person.id);
  if (!member || !cohort || !year || !Array.isArray(member.member_event_candidates)) throw new Error(`H524 member/year/cohort link missing for ${person.name}`);
  if (year.counted_topic_ids.includes(topicGroup) || member.member_event_candidates.some((row) => row.id === candidate.id)) throw new Error(`Duplicate H524 member-year topic for ${person.name}`);
  year.counted_topic_ids.push(topicGroup);
  year.supporting_date_facts.push({
    fact_type: 'date_specific_public_activity_presence',
    date_value: '2007-10-27',
    source_ids: ['AKB15-S315'],
    status: 'official_Sony_Music_retrospective_names_member_as_an_oct27_campaign_participant; original_page_update_timestamp_unknown; no_individual_task_or_continuous_interval_inferred',
    interpretation: 'One date only; does not imply continuous membership before or after.',
  });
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
  const dateFact = {
    member_id: person.id,
    cohort_label: person.cohort,
    cohort_path_labels: [person.cohort],
    fact_type: 'date_specific_public_activity_presence',
    date_value: '2007-10-27',
    date_precision: 'day',
    source_ids: ['AKB15-S315'],
    status: 'official_Sony_Music_retrospective_names_member_as_an_oct27_campaign_participant; original_page_update_timestamp_unknown; no_individual_task_or_continuous_interval_inferred',
    interpretation: 'One date only; does not imply continuous membership before or after.',
  };
  if (dateRegister.date_evidence.some((row) => row.member_id === person.id && row.date_value === dateFact.date_value)) throw new Error(`Duplicate H524 date fact for ${person.name}`);
  dateRegister.date_evidence.push(dateFact);
}
coverage.counts.source_member_event_candidate_rows += candidateRows.length;
if (coverage.counts.source_member_event_candidate_rows !== memberEvents.length) throw new Error('H524 source-member-candidate total failed to reconcile.');
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
dateRegister.updated_at = '2026-11-19';
dateRegister.counts.member_date_evidence_facts = dateRegister.date_evidence.length;
dateRegister.counts.date_specific_presence_fact_count = dateRegister.date_evidence.filter((row) => row.fact_type === 'date_specific_public_activity_presence').length;

matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.latest_research_batch = 'H524';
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
summary.member_date_evidence_facts = dateRegister.date_evidence.length;
summary.latest_batch_member_event_rows = candidateRows.length;
summary.latest_batch_member_event_rows_added = candidateRows.length;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_new_member_names = [];
summary.latest_batch_member_year_names = people.map((person) => person.name);
summary.latest_batch_member_year_pairs = people.map((person) => `${person.name}@2007`);
summary.latest_batch_member_topic_names = people.map((person) => person.name);
summary.latest_batch_existing_member_topic_year_pairs = people.map((person) => `${person.name}@2007`);
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_completed_member_topics = 4;
summary.latest_batch_member_topic_groups_added = 1;
summary.latest_batch_topic_counts = Object.fromEntries(people.map((person) => [person.name, 1]));
summary.latest_research_batch_counts = { sources: 1, claims: 3, group_events_added: 2, group_events_updated: 0, member_event_candidates_added: 4, shared_member_topic_groups: 1, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 4, runtime_changed: false };
summary.latest_research_batch_note = 'H524 records the 2007-10-27 Tokyo clean campaign as-run from a contemporaneous ORICON search excerpt plus Sony Music’s official retrospective naming four participants. ORICON’s approximately 350-fan figure is attributed; its original page could not be decoded. Four existing 2007 member-years gain one shared topic and one date-presence fact each. The Nov 1 19:00–19:55 radio recap remains schedule-only. No new identities, member-years or runtime.';
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  latest_batch_member_event_rows: candidateRows.length,
  latest_batch_new_member_years: 0,
  latest_batch_member_year_names: people.map((person) => person.name),
  latest_batch_member_topic_names: people.map((person) => person.name),
};
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.distinct_counted_member_topic_groups = new Set(memberEvents.filter((row) => row.member_year_counted).map((row) => row.topic_group)).size;
Object.assign(summary, {
  h524_sources_added: 1,
  h524_claims_added: 3,
  h524_group_events_added: 2,
  h524_member_event_candidates_added: candidateRows.length,
  h524_shared_member_topic_groups_added: 1,
  h524_member_years_added: 0,
  h524_date_evidence_facts_added: 4,
  h524_identity_records_added: 0,
  h524_runtime_changed: false,
  h524_validated: false,
  h524_validation_passed: null,
  h524_validation_failed: null,
  h524_validation_scope: 'R15 research-data integrity, as-run member participation, single shared member-year topic, date-presence, recap schedule and frozen-version checks; not simulation or browser playthrough',
});

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.dateRegister, dateRegister);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({
  batch: 'H524', backup,
  additions: { sources: 1, claims: 3, groupEvents: 2, memberCandidates: candidateRows.length, sharedMemberTopicGroups: 1, memberYears: 0, dateEvidenceFacts: 4, identities: 0, runtimeChanged: false },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, dateFacts: dateRegister.date_evidence.length, matrix: matrix.counts },
  topicCounts: people.map((person) => ({ name: person.name, topicCount: coverage.member_years.find((row) => row.member_id === person.id && row.year === 2007).counted_topic_count })),
}, null, 2));
