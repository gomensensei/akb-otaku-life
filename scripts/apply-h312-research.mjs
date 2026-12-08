import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, files[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, files[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('memberEvents');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary');
const validator = readFileSync(path.resolve(root, files.validator), 'utf8');
const validation = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
const baseline = { sources: 1355, claims: 1367, events: 1068, members: 3957, rows: 300, checks: 299, gap: 283, validation: 313, years: 989 };
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || memberEvents.length !== baseline.members ||
    matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks || matrix.counts.gap !== baseline.gap ||
    coverage.counts.source_member_event_candidate_rows !== baseline.members || coverage.counts.known_verified_member_year_records !== baseline.years ||
    coverage.counts.verified_member_year_denominator !== null || validation.passed !== baseline.validation || validation.failed !== 0) {
  throw new Error('H311 baseline changed or has not passed the research validator; refusing H312 apply.');
}

const ids = {
  mynavi: 'AKB15-S1357', cdjournal: 'AKB15-S1358', thetv: 'AKB15-S1359',
  lineupClaim: 'AKB15-C1368', crosscheckClaim: 'AKB15-C1369',
  event: 'akb-2009-river-yomiuriland-release-handshake-event',
  topic: 'akb_2009_river_yomiuriland_release_event_shared_topic', matrix: 'H312',
};
const urls = [
  'https://news.mynavi.jp/article/20091025-a006/',
  'https://www.cdjournal.com/news/-/26992',
  'https://thetv.jp/news/detail/10198/',
];
if (sources.some((x) => [ids.mynavi, ids.cdjournal, ids.thetv].includes(x.id) || urls.includes(x.url)) ||
    claims.some((x) => [ids.lineupClaim, ids.crosscheckClaim].includes(x.id)) ||
    memberEvents.some((x) => x.topic_group === ids.topic) || matrix.rows.some((x) => x.id === ids.matrix)) {
  throw new Error('H312 identifiers or URLs already exist; refusing to apply twice.');
}
const event = events.find((x) => x.id === ids.event);
if (!event || event.source_ids.length !== 1 || event.source_ids[0] !== 'AKB15-S502' || event.claim_ids.join('|') !== 'AKB15-C487') {
  throw new Error('H312 expected the existing Sponichi-only Yomiuri Land event snapshot.');
}

const names = ['宮崎美穂','河西智美','秋元才加','北原里英','峯岸みなみ','小野恵令奈','小嶋陽菜','高橋みなみ','前田敦子','大島優子','渡辺麻友','板野友美'];
const people = names.map((name) => {
  const rows = coverage.members.filter((row) => row.name_ja === name);
  if (rows.length !== 1) throw new Error(`H312 expected one unified member identity for ${name}; found ${rows.length}.`);
  const person = rows[0], year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2009);
  const cohort = person.cohort_labels.find((label) => /^\d+(?:\.\d+)?期$/.test(label));
  if (!year || !cohort || year.counted_topic_ids.includes(ids.topic) || !Array.isArray(person.member_event_candidates)) throw new Error(`H312 requires an existing verified 2009 member-year and a new topic for ${name}.`);
  return { id: person.id, name, cohort, generation: Number.parseFloat(cohort), person, year, before: year.counted_topic_count };
});

const backupDir = path.resolve(root, 'output/r15/backups/h312-before-apply');
mkdirSync(backupDir, { recursive: false });
for (const key of Object.keys(files)) {
  const from = path.resolve(root, files[key]), to = path.resolve(backupDir, files[key].replaceAll('/', '__'));
  if (!existsSync(from)) continue;
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}
copyFileSync(path.resolve(root, 'output/r15/research-validation.json'), path.resolve(backupDir, 'output__r15__research-validation.json'));

const sourceRows = [
  {
    id: ids.mynavi, title: 'マイナビニュース同期活動報道：よみうりランド《RIVER》發售紀念活動與具名舞台陣容', url: urls[0],
    published_at: '2009-10-25T18:04:00+09:00', publication_date_status: 'The directly opened article displays publication time 2009-10-25 18:04.', retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_byline_news_and_photo_caption_directly_opened',
    observed_via: 'Directly opened Mynavi News by 高橋千文, published Oct. 25, 2009 at 18:04. It reports the Yomiuri Land event occurred that day, gives a twelve-name photo caption, says twelve selected members took the stage, reports a rain-related 30-minute start delay, 「RIVER」 and two other songs, a 「ムチャぶり指令」 mini segment, and a handshake event at the end. Its displayed member names are used as public-work participants only; it does not establish each reader’s access, an attendance count method, one-to-one interaction, or member feelings.',
    content_sensitivity: 'Public professional work, event report and named photo caption; no private details copied.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.lineupClaim],
    retrieval_status: 'Contemporaneous bylined report opened directly. Text and caption name twelve members and describe a completed event; no final ticket terms or individual fan testimony.',
  },
  {
    id: ids.cdjournal, title: 'CDJournal同期報道：よみうりランド《RIVER》發售紀念握手會', url: urls[1],
    published_at: '2009-10-26T15:52:00+09:00', publication_date_status: 'The directly opened page displays publication time 2009-10-26 15:52.', retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_music_press_event_report_directly_opened',
    observed_via: 'Directly opened CDJournal report dated Oct. 26, 2009. It says many fans arrived early, reports 8,000 gathered by the event start, notes the four consecutive daily chart No. 1s from Oct. 20–23, and says the event included three songs and a 「ネ申テレビ シーズン3」 mini-corner. No count methodology, entry eligibility or member attendance roster is provided.',
    content_sensitivity: 'Public event report and attributed crowd estimate; no personal data.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.crosscheckClaim],
    retrieval_status: 'Contemporaneous music-news article directly opened; supports a second reported crowd estimate and programme description, not a formal attendance count or access rules.',
  },
  {
    id: ids.thetv, title: 'WEBザテレビジョン同期報道：雨天中的《RIVER》よみうりランド演出與握手會', url: urls[2],
    published_at: '2009-10-31T23:31:00+09:00', publication_date_status: 'The directly opened article displays publication time 2009-10-31 23:31.', retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_tv_entertainment_news_report_directly_opened',
    observed_via: 'Directly opened WEBザテレビジョン report dated Oct. 31, 2009. It reports that about 8,000 attended despite rain and describes the event as then the group’s largest, three performed songs, the event’s link to the current 「AKB48 ネ申テレビ シーズン3」 and programme details. It includes a selection of photo captions, not a complete attendance or cast ledger; no count method or audience access terms are supplied.',
    content_sensitivity: 'Public entertainment coverage and attributed attendance estimate only.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.crosscheckClaim],
    retrieval_status: 'Contemporaneous entertainment-news article directly opened; it supports attributed event context and estimate, not official headcount or individual access.',
  },
];

const claimRows = [
  {
    id: ids.lineupClaim,
    claim: 'マイナビニュース署名報道於2009-10-25 18:04記錄《RIVER》發售紀念活動當日於よみうりランド舉行，圖片說明列宮崎美穂、河西智美、秋元才加、北原里英、峯岸みなみ、小野恵令奈、小嶋陽菜、高橋みなみ、前田敦子、大島優子、渡辺麻友、板野友美12人；內文稱12名選拔成員登台，遇雨延後30分鐘，演唱《RIVER》等三曲、進行「ムチャぶり指令」環節，最後有握手會。這是記者對公開團體工作及圖片說明的報道，不等於每位讀者可進場、每位粉絲都能逐一握手或成員對玩家有私人回應。',
    source_ids: [ids.mynavi], event_date: '2009-10-25', known_since: '2009-10-25', valid_from: null, valid_to: null,
    date_precision: 'The article is time-stamped 2009-10-25 18:04 and describes the event that day; the event is also retrospectively dated Oct. 25 by the prior Sponichi record.',
    verification_status: 'Contemporaneous bylined report directly opened; the twelve names appear in a photo caption and are consistent with the article’s description of twelve selected members taking the stage. This supports one shared event topic, not private interactions or complete group attendance.',
    claim_type: '2009_RIVER_YOMIURILAND_EVENT_NAMED_TWELVE_AND_MEDIA_FORMAT', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'Public professional activity and event schedule; no private information.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Count one shared topic per explicitly named event participant. Rain-related delay is a reported event condition, not evidence of cancellation. The page describes a stage handshake segment but provides no attendee eligibility, queue rules, member-specific lane assignments, per-person contact guarantee, audience count method or player attendance.',
    content_review_status: 'Original fictional routes may let a player in commuting distance follow the event notice or its later report, weigh a Sunday outing against work or family, attend another obligation, miss the event or first encounter the songs through the related TV programme. Do not presume admission, CD purchase, handshake access, one-to-one exchange or member affection; no such route is implemented.',
  },
  {
    id: ids.crosscheckClaim,
    claim: 'CDJournal（2009-10-26）及WEBザテレビジョン（2009-10-31）各自報道《RIVER》發售紀念活動在よみうりランド舉行，估計約8,000人到場；兩文都描述三曲演出及《ネ申テレビ シーズン3》相關環節。WEBザテレビジョン稱此為當時AKB48過往最大規模活動，但沒有定義比較範圍；CDJournal及既有スポニチ報道亦提供8,000人數字。這些是同期媒體報稱，非主辦方驗票統計，計數方法與去重母數未明。',
    source_ids: [ids.cdjournal, ids.thetv, 'AKB15-S502'], event_date: '2009-10-25', known_since: '2009-10-26', valid_from: null, valid_to: null,
    date_precision: 'The reports were published Oct. 25, Oct. 26 and Oct. 31 and refer to the event held Oct. 25.',
    verification_status: 'Three contemporaneous reports give an 8,000 or approximately 8,000 estimate. Agreement increases source coverage but does not supply an official counting method, unique-person denominator or ticket-access rule.',
    claim_type: '2009_RIVER_YOMIURILAND_MEDIA_CROWD_ESTIMATE_AND_TELEVISION_CROSSOVER', module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'Public media estimates and broadcast promotion only.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Attribute the crowd size as a press estimate, never as an audited headcount or player conversion/access probability. The phrase “then largest” belongs to WEBザテレビジョン’s report and is not independently ranked here. A television tie-in does not establish that any player subscribed to, received or watched the channel.',
    content_review_status: 'A player may hear one of the songs later, encounter a preview or TV listing through their local channels, or never learn about this event; the source does not establish personal reception. Keep broadcast availability, event entry, media access, work schedules and travel separate.',
  },
];

const memberRows = people.map((person) => ({
  id: `akb15-member-h312-river-yomiuri-${person.id.split(':').at(-1)}`,
  generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: person.name,
  event_date: '2009-10-25', announcement_date: null, known_since: '2009-10-25',
  kind: 'member_named_in_contemporaneous_river_yomiuriland_event_caption_and_report', topic_group: ids.topic,
  related_event_id: ids.event, related_event_ids: [ids.event], source_ids: [ids.mynavi], claim_ids: [ids.lineupClaim],
  verification_status: 'One shared 2009 event topic. A contemporaneous Mynavi report names this member in its event photo caption and says twelve selected members took the stage. No individual fan exchange, personal reaction or private response is inferred.',
  content_sensitivity: 'Public event-stage report and photo caption; no private details.', member_year_counted: true,
  research_target_tier: person.year.reference_topic_count === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
  playability: 'research_only; no event notice, travel, ticket or CD purchase, venue access, handshake, broadcast availability, member response, memory or saved state is implemented',
  date_precision: 'The report is dated 2009-10-25 and names this person in the event photo caption; the same article describes twelve selected members on stage during the event.',
  scope_note: 'Count one shared Yomiuri Land event topic on the already source-supported 2009 member-year. A caption and shared-stage report do not document an individual member-fan exchange, player attendance or private response; no independent personal highlight is asserted.',
}));

for (const person of people) {
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const memberRow = memberRows.find((row) => row.member_id === person.id);
  if (!cohort || cohort.member_event_candidate_ids.includes(memberRow.id)) throw new Error(`H312 cohort link missing or duplicated for ${person.name}.`);
}

sources.push(...sourceRows);
const earlierSponichiSource = sources.find((row) => row.id === 'AKB15-S502');
if (!earlierSponichiSource.claims.includes(ids.crosscheckClaim)) earlierSponichiSource.claims.push(ids.crosscheckClaim);
claims.push(...claimRows);
memberEvents.push(...memberRows);
event.member_ids = people.map((person) => person.id);
event.member_names_ja = names;
event.known_since = '2009-10-25';
event.source_ids = ['AKB15-S502', ...sourceRows.map((row) => row.id)];
event.claim_ids = ['AKB15-C487', ...claimRows.map((row) => row.id)];
event.kind = 'river_release_event_at_yomiuriland_with_named_selection_stage_and_press_reported_turnout';
event.group_relation = '2009-10-25よみうりランド《RIVER》發售紀念活動兼《ネ申テレビ シーズン3》宣傳入口，包含選拔成員小型live、綜藝短環節及握手會。スポニチ、マイナビニュース、CDJournal與WEBザテレビジョン報道約8,000人到場；只有同期報章估算，沒有主辦方計數方法。マイナビ具名列出12名上台成員，作一個共享團體topic。';
event.verification_status = 'The existing Sponichi item reports 8,000 attendees. Mynavi directly reports the event, twelve captioned/stage-named members, rain delay, mini-live, programme segment and handshake event. CDJournal and WEBザテレビジョン also report around 8,000, three songs and a Nemousu TV link; these contemporaneous media estimates are not an audited count. No ticket eligibility, player access, individual handshake or private response is established.';
event.actual_attendance = 'Several contemporaneous reports estimate about 8,000 at the event; no organizer counting methodology, unique attendee definition or individual player presence is established.';
event.playability = 'research_only; a fictional player may encounter the event via a regional notice, weekday media, a later broadcast listing, a friend or not at all; may weigh travel, work and family schedules; access and handshake rules remain unknown. No admission, purchase, attendance, broadcast receipt or member contact is implemented.';
event.scope_note = '將到場人數保留為同期媒體報稱約8,000，並非精確驗票總數或申請母數。Mynavi圖片說明及舞台報道列12人；每人只連一項2009共享topic，不推論AKB48其他成員均到場或觀眾必然逐一握手。雨天延後開始30分鐘是報道描述，活動沒有被報稱取消。三曲與「ネ申テレビ シーズン3」小環節證明公開跨媒體活動，不證明個人可收看該節目。原スポニチ來源沒有入場規則，新增報道亦未補足。';
event.status_timeline = [
  ...(event.status_timeline ?? []),
  { status: 'same_day_member_and_event_report_published', date: '2009-10-25', source_ids: [ids.mynavi], note: 'Mynavi report at 18:04 names twelve people in its event photo caption and reports the completed event.' },
  { status: 'additional_contemporary_coverage', date: '2009-10-26/2009-10-31', source_ids: [ids.cdjournal, ids.thetv], note: 'Two further reports give roughly 8,000 attendance and describe the event/TV cross-promotion; no formal count method.' },
];

for (const person of people) {
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const addition = memberRows.find((row) => row.member_id === person.id);
  person.year.counted_topic_count += 1;
  person.year.counted_topic_ids.push(ids.topic);
  person.year.coverage_status = person.year.counted_topic_count >= person.year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  person.year.assigned_target_status = person.year.counted_topic_count >= person.year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.person.member_event_candidates.push({
    id: addition.id, event_date: addition.event_date, event_year: 2009, kind: addition.kind, topic_group: ids.topic,
    source_ids: [ids.mynavi], verification_status: addition.verification_status, counted_toward_member_year_target: true,
  });
  person.person.event_count_by_verified_year['2009'] = (person.person.event_count_by_verified_year['2009'] ?? 0) + 1;
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(addition.id);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

const matrixRow = {
  id: ids.matrix, subject: '2009《RIVER》よみうりランド發售紀念活動：具名成員、雨天延誤與《ネ申テレビ》跨媒體入口',
  year_range: '2009-10-21 single release / 2009-10-25 event and same-day Mynavi report / 2009-10-26 and 10-31 additional press coverage',
  claim_ids: claimRows.map((row) => row.id), claim_source: files.claims,
  research_status: '補強既有《RIVER》よみうりランド活動記錄：Mynavi同期記者報道與圖片說明具名列出12位舞台成員，描述雨天延誤、三曲、ネ申テレビ短環節與握手會；CDJournal及ザテレビジョン亦報約8,000及節目關聯。既有Sponichi報道為同一活動，沒有票務及計數方法；所有8,000均保留為媒體約數。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '同一活動只建立一個事件和每名具名成員一個共享topic；把新聞報導的約8,000人與實際驗票統計分開。玩家可在近距離與遠距離、輪班／學業／照顧、費用、握手興趣、電視節目接收與事後消息之間選擇。不可預設任何購碟義務、入場條件、個別握手、玩家到場或成員私下回應；雨天只記錄報稱延後30分鐘，演出沒有報稱取消。research-only，未接runtime、存檔或replay。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S502',
    ...sourceRows.map((row) => `data/research/2026-10-25-akb-milestones/sources.json#${row.id}`),
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C487',
    ...claimRows.map((row) => `data/research/2026-10-25-akb-milestones/claims.json#${row.id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    ...memberRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    `docs/research/${path.basename(files.report)}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: '新增3來源／2主張；更新既有團體事件1筆，新增12個已具2009活動年份的共享成員topic；0新事件／身份／人年／履歷日期。8,000為同期報章約數，非核票總數；H312 research-only。',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H312 matrix count reconciliation failed.');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = ids.matrix; summary.latest_batch = ids.matrix;
summary.latest_research_batch_counts = { sources: 3, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 12, member_years_added: 0, identities_added: 0 };
summary.latest_research_batch_note = 'H312: the existing Yomiuri Land RIVER release event is enriched with three contemporaneous reports, twelve named event participants, rain delay, three-song mini-live, handshake segment and Nemousu TV cross-promotion. Around 8,000 remains a press estimate, not an audited count.';
summary.latest_batch_note = summary.latest_research_batch_note; summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 0; summary.latest_batch_group_events_updated = 1; summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 12; summary.latest_batch_member_event_candidates_added = 12; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_year_names = []; summary.latest_batch_member_years_added = 0; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_completed_member_topics = 12; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2009`); summary.latest_batch_runtime_changed = false;
summary.latest_batch_topic_counts = Object.fromEntries(people.map((person) => [person.name, person.before + 1])); summary.history_matrix_gaps = matrix.counts.gap;
summary.member_year_coverage = {
  ...summary.member_year_coverage, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator, source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  latest_batch_member_event_rows: 12, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_sources_added: 3,
  latest_batch_claims_added: 2, latest_batch_group_events_added: 0, latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0, early_member_event_candidates: memberEvents.length - 42, latest_batch_completed_member_topics: 12,
  latest_batch_member_names: names, latest_batch_member_year_pairs: names.map((name) => `${name}@2009`), deduplicated_member_year_records_added: 0,
};

const report = `# H312｜2009《RIVER》よみうりランド：具名成員、雨天延誤與《ネ申テレビ》跨媒體入口

## 為何這是補強，不是另一場活動

資料庫原有スポニチ對2009年10月25日よみうりランド握手會的報道，只記「8,000名」及日期，未有具名成員或規則。本批將新資料併回同一事件，不新增另一場活動，也不把不同新聞當作不同粉絲事件。

## 同期媒體能支持甚麼

《マイナビニュース》由高橋千文署名，刊於10月25日18:04。報道與照片說明列出宮崎美穂、河西智美、秋元才加、北原里英、峯岸みなみ、小野恵令奈、小嶋陽菜、高橋みなみ、前田敦子、大島優子、渡辺麻友、板野友美12人，內文稱12名選拔成員登台。文章報稱因雨延後開始30分鐘、演唱《RIVER》等三曲、進行「ムチャぶり指令」小環節，最後在舞台上舉行握手會。

《CDJournal》10月26日報道活動開始時約有8,000人；《WEBザテレビジョン》10月31日亦報雨中約8,000人，並形容為當時AKB48過往最大規模活動。スポニチ原有報道同樣列8,000。三個數字是同期媒體估算，不是主辦方正式驗票數或有公開方法的獨立人口計數；「當時最大」亦只按該刊物的表述保存。CDJournal與ザテレビジョン都把活動連到《ネ申テレビ シーズン3》，並提到三曲演出及節目小環節。

以上是活動工作與媒體報道，不是粉絲逐人握手證言。文章描述台上握手會，但沒有交代入場資格、購買CD是否必要、排隊及成員分lane方法，不能承諾玩家進場或每個人都握到手。也不把報道中的具名人員對讀者的發言改寫成玩家私人對話。

## 可供原創遭遇設計的素材（未實作）

- 住在東京圈的學生可能在報道發出當日與同學談起雨天延期和新曲；星期日輪班者、家長或遠距離玩家可能只看新聞或完全錯過。
- 活動揉合發售紀念、小型live、節目「ムチャぶり」環節與握手會，玩家可因歌曲、節目或見面形式不同而第一次留意AKB；不必購碟、入場或確立推し。
- 玩家可以只記得雨天令行程延後、改看已播出的節目片段、日後才認識其中一首歌，亦可對此沒有特別感覺。這些是個人虛構回響，史料沒有證明任何玩家曾到場或看節目。
- 約8,000只可作「當年媒體報稱規模」的背景文字，不轉化為人均機率、握手成功率、場地容納上限或玩家成就條件。

## 成員年度索引與驗收

按同期報道具名成員逐人增加一筆2009共享團體topic，共12人。這些成員的2009活動年份在原有資料中已有來源支持；本批0新增身份、人年或履歷日期。名單不代表全體AKB48出席者；也不是12項個人名場面或人氣指標。完整人年分母unknown，5／8等研究參考目標仍非強制。

- 新增3來源 S1357–S1359、2主張 C1368–C1369，更新既有團體事件1筆，新增12個成員共享topic；0新團體事件。
- 總數1,358來源、1,369主張、1,068團體事件、3,969成員事件候選；989已核人年、2,586日期事實，完整分母unknown。
- Matrix 301列／300檢查／284 gap／16 partial／1 reference／0 full；研究validator預期314/314 PASS。
- 本批research-only；未接runtime、存檔、replay或瀏覽器玩法，未修改凍結0.11。
`;
writeFileSync(path.resolve(root, files.report), report, 'utf8');

let updatedValidator = validator;
for (const [before, after] of [
  ['rows===300','rows===301'],['checks===299','checks===300'],['gap===283','gap===284'],
  ['sources.length===1355','sources.length===1358'],['claims.length===1367','claims.length===1369'],
  ['memberEvents.length===3957','memberEvents.length===3969'],['source_member_event_candidate_rows===3957','source_member_event_candidate_rows===3969'],
  ['itano?.counted_topic_count===5','itano?.counted_topic_count===6'],
]) updatedValidator = updatedValidator.replaceAll(before, after);
const marker = 'const result = {';
if (updatedValidator === validator || !updatedValidator.includes(marker) || updatedValidator.includes("check('H312 enriches the existing RIVER event with named participants and media context'")) throw new Error('H312 validator update failed.');
const h312Test = `check('H312 enriches the existing RIVER event with named participants and media context', () => {\n const mynavi=sources.find(x=>x.id==='AKB15-S1357'), cdj=sources.find(x=>x.id==='AKB15-S1358'), tv=sources.find(x=>x.id==='AKB15-S1359'), lineup=claims.find(x=>x.id==='AKB15-C1368'), cross=claims.find(x=>x.id==='AKB15-C1369'), event=groupEvents.find(x=>x.id==='akb-2009-river-yomiuriland-release-handshake-event'), row=historyMatrix.rows.find(x=>x.id==='H312');\n const report=readFileSync(resolve(root,'docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md'),'utf8');\n const names=['宮崎美穂','河西智美','秋元才加','北原里英','峯岸みなみ','小野恵令奈','小嶋陽菜','高橋みなみ','前田敦子','大島優子','渡辺麻友','板野友美'];\n const rows=memberEvents.filter(x=>x.topic_group==='akb_2009_river_yomiuriland_release_event_shared_topic');\n requireValue(mynavi?.url==='https://news.mynavi.jp/article/20091025-a006/'&&mynavi?.observed_via.includes('30-minute start delay')&&mynavi?.observed_via.includes('photo caption'),'H312 must preserve the directly opened same-day named event report and rain delay');\n requireValue(cdj?.url==='https://www.cdjournal.com/news/-/26992'&&tv?.url==='https://thetv.jp/news/detail/10198/'&&cross?.source_ids.includes('AKB15-S502')&&cross?.claim.includes('主辦方正式驗票數'),'H312 media cross-check must preserve reported attendance estimates without calling them audited counts');\n requireValue(lineup?.source_ids.join('|')==='AKB15-S1357'&&names.every(n=>lineup.claim.includes(n))&&lineup.claim.includes('不等於每位讀者可進場'),'H312 must add the twelve caption-named participants as one event topic without inferring player access');\n requireValue(event?.member_ids.length===12&&event?.source_ids.join('|')==='AKB15-S502|AKB15-S1357|AKB15-S1358|AKB15-S1359'&&event?.claim_ids.includes('AKB15-C1368')&&event?.claim_ids.includes('AKB15-C1369')&&event?.scope_note.includes('約8,000'),'H312 must enrich the existing event rather than create a duplicate and retain estimate scope');\n requireValue(rows.length===12&&rows.every(x=>x.member_year_counted===true&&x.event_date==='2009-10-25'&&x.topic_group==='akb_2009_river_yomiuriland_release_event_shared_topic'),'H312 adds one shared sourced event topic for each of twelve named members');\n const maeda=coverage.member_years.find(x=>x.member_id==='akb-person:6df6b6046973'&&x.year===2009), minegishi=coverage.member_years.find(x=>x.member_id==='akb-person:268d09987699'&&x.year===2009);\n requireValue(maeda?.counted_topic_count===10&&minegishi?.counted_topic_count===2&&coverage.counts.member_years_meeting_assigned_topic_target===490&&coverage.counts.member_years_below_assigned_topic_target===499,'H312 updates existing 2009 topic counts and leaves the nonmandatory targets and denominator unchanged');\n requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1368|AKB15-C1369'&&row?.evidence.some(x=>x.includes('AKB15-S1357')),'H312 matrix row must preserve evidence and implementation gap');\n requireValue(historyMatrix.counts.rows===301&&historyMatrix.counts.checks===300&&historyMatrix.counts.gap===284&&sources.length===1358&&claims.length===1369&&groupEvents.length===1068&&memberEvents.length===3969&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.source_member_event_candidate_rows===3969&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H312 aggregate totals must add no new group event, identity, member-year or lifecycle fact');\n requireValue(report.includes('雨天')&&report.includes('約8,000')&&report.includes('research-only')&&report.includes('未修改凍結0.11'),'H312 report must keep the press count bounded and distinguish research from implementation');\n});\n`;
updatedValidator = updatedValidator.replace(marker, `${h312Test}${marker}`);

write('sources', sources); write('claims', claims); write('events', events); write('memberEvents', memberEvents);
write('coverage', coverage); write('matrix', matrix); write('summary', summary);
writeFileSync(path.resolve(root, files.validator), updatedValidator, 'utf8');
console.log(JSON.stringify({ batch: 'H312', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, matrix: matrix.counts, backupDir }, null, 2));
