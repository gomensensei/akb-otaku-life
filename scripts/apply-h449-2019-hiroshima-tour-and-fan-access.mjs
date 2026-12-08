import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const m = 'data/research/2026-10-25-akb-milestones/';
const c = 'data/research/2026-10-25-member-chronology/';
const f = {
  sources: m + 'sources.json', claims: m + 'claims.json', events: m + 'events.json', members: m + 'member-events.json',
  coverage: c + 'member-year-coverage.json', roster: c + 'member-roster-register.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2019-hiroshima-tour-two-shows-and-stream-route-h449.md', readme: 'README.md', progress: 'PROGRESS.md',
  tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md'
};
const backup = 'output/r15/backups/H449-2026-11-17-preapply';
const sourceIds = ['AKB15-S1869', 'AKB15-S1870', 'AKB15-S1871', 'AKB15-S1872'];
const claimIds = Array.from({ length: 5 }, (_, i) => 'AKB15-C' + (1934 + i));
const eventIds = {
  performance: 'akb-2019-national-tour-hiroshima-performance-as-reported',
  stream: 'akb-2019-national-tour-hiroshima-niconico-livestream-notice',
  goods: 'akb-2019-national-tour-hiroshima-random-goods-and-sales-windows'
};
const topics = {
  performance: 'akb48_2019_hiroshima_national_tour_performance',
  opening: 'akb48_2019_hiroshima_opening_siri_parody_as_reported',
  gondola: 'akb48_2019_hiroshima_chuchuchu_gondola_as_reported',
  duet: 'akb48_2019_hiroshima_futari_nori_duet_scene_as_reported'
};
const officialGoodsUrl = 'https://www.akb48.co.jp/news/detailpage/36535976';
const officialIndexUrl = 'https://www.akb48.co.jp/news/?category=6&date=2019-07-26';
const newsUrl = 'https://news.joysound.com/article/341557';
const fanReportUrl = 'https://ameblo.jp/spectro2/entry-12501552765.html';
const read = p => readFileSync(resolve(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => write(p, JSON.stringify(value, null, 2) + '\n');
const must = (condition, message) => { if (!condition) throw Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };
const replaceBetween = (text, start, end, replacement, label) => {
  const a = text.indexOf(start), b = text.indexOf(end, a + start.length);
  must(a >= 0 && b > a, label + ' anchors missing.');
  return text.slice(0, a) + replacement + text.slice(b);
};

const sources = json(f.sources), claims = json(f.claims), events = json(f.events), members = json(f.members);
const coverage = json(f.coverage), roster = json(f.roster), summary = json(f.summary), matrix = json(f.matrix);
let validator = read(f.validator);
const mutable = [f.sources, f.claims, f.events, f.members, f.coverage, f.roster, f.summary, f.matrix,
  f.validator, f.readme, f.progress, f.tasks, f.index, f.inventory, f.handoff, f.debug];
const backupPath = resolve(root, backup);
const backupReady = existsSync(backupPath);
must(summary.latest_research_batch === 'H448' && summary.research_validation_passed === 456 && summary.research_validation_failed === 0 &&
  sources.length === 1866 && claims.length === 1926 && events.length === 1417 && members.length === 4757 &&
  coverage.members.length === 421 && coverage.member_years.length === 1197 && roster.date_evidence.length === 3188 &&
  matrix.counts.rows === 436 && matrix.counts.checks === 435 && matrix.counts.gap === 418,
  'H449 baseline mismatch; refusing apply.');
must(!matrix.rows.some(x => x.id === 'H449') && !sourceIds.some(id => sources.some(x => x.id === id)) &&
  !claimIds.some(id => claims.some(x => x.id === id)) && Object.values(eventIds).every(id => !events.some(x => x.id === id)),
  'H449 appears partially or fully applied.');
for (const p of mutable) must(existsSync(resolve(root, p)), 'Missing file: ' + p);
if (!backupReady) {
  mkdirSync(backupPath, { recursive: true });
  for (const p of mutable) {
    const dest = resolve(root, backup, p); mkdirSync(dirname(dest), { recursive: true }); copyFileSync(resolve(root, p), dest);
  }
} else {
  for (const p of mutable) must(existsSync(resolve(root, backup, p)), 'Existing H449 backup is incomplete: ' + p);
}

const source = (id, title, url, publishedAt, dateStatus, level, retrieval) => ({
  id, title, url, published_at: publishedAt, publication_date_status: dateStatus,
  retrieved_at: '2026-11-17', retrieval_status: retrieval, source_level: level, observed_via: url,
  content_sensitivity: 'public_event_or_product_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no photos, video, music or full transcript copied.', claims: []
});
const claim = (i, text, date, knownSince, status, scope, sourceIndexes) => ({
  id: claimIds[i], claim: text, source_ids: sourceIndexes, event_date: date, known_since: knownSince,
  date_precision: 'day', verification_status: status, scope
});
const addedSources = [
  source(sourceIds[0], 'AKB48官方：廣島場商品、生寫真及購入者活動規則', officialGoodsUrl, '2019-08-01',
    'Publication date shown on article', 'A_official_merchandise_and_access_terms', 'official_article_directly_opened'),
  source(sourceIds[1], 'AKB48官方2019-07-26新聞索引：廣島場ニコ生直播公告標題', officialIndexUrl, '2019-07-26',
    'Date and title shown on official archived news index; detail article not retrieved', 'A_official_archive_index_title_only',
    'official_archive_index_search_result_text'),
  source(sourceIds[2], 'ナタリー／JOYSOUND同期報道：廣島場ニコ生獨家直播及視聽限制', newsUrl, '2019-07-29',
    'Publication date shown on contemporaneous report', 'B_contemporaneous_livestream_schedule_and_service_terms', 'article_directly_opened'),
  source(sourceIds[3], '廣島場觀眾第一身Blog：日夜兩場、歌單與個人應援記憶', fanReportUrl, null,
    'Original article publication timestamp not visible in retrieved article view', 'C_single_firsthand_fan_report_named_cast_setlist_and_personal_memory',
    'firsthand_report_directly_opened')
];
const addedClaims = [
  claim(0, 'AKB48官方Chronicle將2019-08-03列為「AKB48 Tour 2019（Hiroshima Performance）」；既有官方廣島追加票公告列明上野学園ホール同日午場／夜場及16名預定出演者。Chronicle與預告證明官方記錄的演出日期及排程；實演細節與完整as-run名單另由一篇觀眾報告支持。',
    '2019-08-03', null, 'verified_official_retrospective_and_prior_schedule_plus_single_firsthand_report',
    'Official retrospective and earlier official notice establish event/date and scheduled cast; one attendee is the sole as-run witness used here.',
    ['AKB15-S01', 'AKB15-S1865', sourceIds[3]]),
  claim(1, '一位觀眾寫道自己因日程只能申請廣島一站，卻抽中日夜兩場；其記錄日場坐一樓第26列、夜場第13列，並稱第二場主要留意現場。作者猜測同日舉行的TOKYO IDOL FESTIVAL可能令廣島較易中選，但這只是個人推測，沒有抽選資料或交叉來源證明兩活動有競爭效果。',
    '2019-08-03', null, 'single_firsthand_fan_account_of_personal_lottery_and_seats',
    'One attendee’s ticket and seat experience only; no odds, typical results, causation or population-level fan movement inferred.', [sourceIds[3]]),
  claim(2, '同一篇觀眾報告列出一套包含27首歌的日夜場歌單，並描述自己如何在日場先觀察、夜場再加入歌曲應援／振りコピ；作者亦回憶同日開場的Siri式短劇、岡田奈々乘坐ゴンドラ接近觀眾區，以及「2人乗りの自転車」段落中的込山榛香與岩立沙穂互動。以上均屬單一觀眾對兩場公演的記憶，不是官方逐字稿、全場實錄、典型演出反應或成員對玩家的私人回應。',
    '2019-08-03', null, 'single_firsthand_fan_account_partial_setlist_and_stage_scenes',
    'Paraphrase one eyewitness report; do not generalize member persona, audience consensus, exact choreography or private affinity.', [sourceIds[3]]),
  claim(3, 'AKB48官方2019-08-01廣島物販公告安排9:00–11:30場外先行銷售；日場開場期間及夜場開場期間的場內銷售分別要求相應場次門票。廣島限定隨機生写真為16名×3款、48款、每5張一組1,050円，每次交易最多10組；符合活動條款的廣島會場版每組含抽選券，公告列37個獎項名額。公告沒有提供抽中率、實際庫存、售出或個人結果。',
    '2019-08-03', '2019-08-01', 'official_pre_event_goods_and_sales_terms',
    'Official advance sales terms only; no stock, sales, draw odds, purchase or winner inferred.', [sourceIds[0]]),
  claim(4, 'AKB48官方2019-07-26新聞索引列有「ニコニコ生放送にて生中継決定！」廣島公演公告；同期ナタリー／JOYSOUND報道稱8月3日18:30–21:00安排獨家生中継，且部分時段限プレミアム会員觀看。這是當時的直播預告及媒體轉述；本次沒有找到可信的當晚播出完成證據、完整免費範圍、後續回看期限或海外觀看規則。',
    '2019-08-03', '2019-07-26', 'official_notice_index_plus_contemporaneous_media_schedule',
    'A planned digital alternative, not proof of as-run transmission or later archive availability; service territory and full free/paid split remain unknown.',
    [sourceIds[1], sourceIds[2]])
];
for (const row of addedSources) { must(!sources.some(x => x.id === row.id), 'Duplicate source ' + row.id); sources.push(row); }
for (const row of addedClaims) { must(!claims.some(x => x.id === row.id), 'Duplicate claim ' + row.id); claims.push(row); }
for (const id of ['AKB15-S01', 'AKB15-S1865']) {
  const existing = sources.find(x => x.id === id); must(existing, 'Missing reused source ' + id); add(existing.claims, claimIds[0]);
}
for (const row of addedClaims) for (const sourceId of row.source_ids) {
  const sourceRow = sources.find(x => x.id === sourceId); must(sourceRow, 'Missing claim source ' + sourceId); add(sourceRow.claims, row.id);
}

const namedMembers = ['岡部麟','小栗有以','西川怜','向井地美音','倉野尾成美','込山榛香','武藤十夢','岩立沙穂',
  '柏木由紀','久保怜音','佐々木優佳里','福岡聖菜','岡田奈々','坂口渚沙','村山彩希','山内瑞葵'];
const personByName = new Map();
for (const name of namedMembers) {
  const person = coverage.members.find(x => x.name_ja === name);
  must(person, 'Canonical identity missing for ' + name); personByName.set(name, person);
  const year = coverage.member_years.find(x => x.member_id === person.id && x.year === 2019);
  must(year, 'H449 2019 point-year missing for ' + name);
  must(!members.some(x => x.member_id === person.id && x.topic_group === topics.performance), 'H449 main topic already exists for ' + name);
}
const dateFacts = [], memberRows = [];
const reportScope = 'A single attendee report names this member in the Hiroshima tour cast/scene; not an official complete as-run cast, transcript, stable personality fact, direct member-player relationship or continuous membership interval.';
const addRole = (name, topic, eventId, kind, participation, counted, fact = false) => {
  const person = personByName.get(name); must(person, 'Missing canonical identity ' + name);
  const year = coverage.member_years.find(x => x.member_id === person.id && x.year === 2019); must(year, 'Missing 2019 point-year for ' + name);
  const topicSlug = topic.replace(/^akb48_2019_hiroshima_/, '').replaceAll('_', '-');
  const id = `akb15-member-h449-hiroshima-${person.id.split(':').at(-1)}-${topicSlug}`;
  must(!members.some(x => x.id === id), 'Duplicate H449 member row ' + id);
  const row = { id, generation: year.generation ?? null, cohort: person.cohort_labels.join('／'), member_id: person.id,
    member_name_ja: name, event_date: '2019-08-03', announcement_date: null, known_since: null, kind,
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId], source_ids: [sourceIds[3]], claim_ids: [claimIds[0], claimIds[2]],
    verification_status: reportScope, content_sensitivity: 'public_member_work_or_public_statement_metadata',
    member_year_counted: counted, participation_role: participation,
    playability: 'research_only; attend, stream if actually available, follow later reports, skip or keep another commitment are conditional; no response is invented.',
    research_target_tier: year.generation !== null && year.generation <= 7 ? 'generation_1_to_7_5_topics' :
      person.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_8_topics' : 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Day-specific stage role in one first-hand attendee report; no continuous membership interval inferred.',
    scope_note: reportScope };
  members.push(row); memberRows.push(row);
  person.member_event_candidates.push({ id, member_id: person.id, member_name_ja: name, event_date: row.event_date,
    topic_group: topic, related_event_id: eventId, kind, source_ids: row.source_ids, claim_ids: row.claim_ids,
    member_year_counted: counted, verification_status: reportScope });
  add(person.source_ids, sourceIds[3]);
  if (counted) {
    add(year.counted_topic_ids, topic); year.counted_topic_count = year.counted_topic_ids.length;
    year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    person.coverage_status_by_year['2019'] = year.coverage_status;
  }
  if (fact) {
    const factType = 'date_specific_member_role_in_single_firsthand_hiroshima_2019_national_tour_report';
    must(!roster.date_evidence.some(x => x.member_id === person.id && x.date_value === row.event_date && x.fact_type === factType),
      'Duplicate H449 date fact for ' + name);
    const evidence = { member_id: person.id, cohort_label: person.cohort_labels[0], cohort_path_labels: person.cohort_labels,
      fact_type: factType, date_value: row.event_date, date_precision: 'day', source_ids: [sourceIds[3]], status: reportScope,
      interpretation: '2019-08-03 AKB48全国ツアー2019広島；官方年表記錄演出日，一篇觀眾Blog具名列出演者。' };
    roster.date_evidence.push(evidence); dateFacts.push(evidence);
    add(year.supporting_date_facts, { date_value: evidence.date_value, date_precision: evidence.date_precision,
      fact_type: evidence.fact_type, source_ids: evidence.source_ids, status: evidence.status, interpretation: evidence.interpretation });
    add(year.interval_source_ids, sourceIds[3]);
  }
};
for (const name of namedMembers) addRole(name, topics.performance, eventIds.performance,
  'named_member_role_in_single_firsthand_hiroshima_day_and_night_tour_report',
  'One fan report names the member in the daytime and nighttime cast; individual spotlight or player interaction is not inferred.', true, true);
for (const name of ['村山彩希','岡田奈々']) addRole(name, topics.opening, eventIds.performance,
  'member_named_in_single_fan_reported_opening_siri_parody', 'One attendee attributes the opening sketch roles to these members in the day/night performances.', true);
addRole('岡田奈々', topics.gondola, eventIds.performance, 'member_named_in_single_fan_reported_gondola_song_segment',
  'One attendee describes a gondola segment during「君だけにChu! Chu! Chu!」; not evidence of a personal response.', true);
for (const name of ['込山榛香','岩立沙穂']) addRole(name, topics.duet, eventIds.performance,
  'members_named_in_single_fan_reported_duet_song_comedy_segment', 'One attendee recalls a comic stage exchange during「2人乗りの自転車」; not a stable persona or transcript.', true);

const groups = [
  { id: eventIds.performance, date: '2019-08-03', kind: 'completed_tour_event_with_single_fan_as_run_report',
    title: '廣島一日兩場：觀眾用首場熟悉歌單，再以自己的方式看夜場', sourceIds: [sourceIds[3]], claimIx: [0,1,2],
    status: 'The official retrospective records the Hiroshima performance. One attendee reports attending both shows and supplies the names, setlist and personal view; there is no full official as-run report in this batch.',
    memberList: namedMembers,
    access: { venue_ja: '上野学園ホール', prefecture_ja: '広島県', city_ja: '広島市', event_date: '2019-08-03', scheduled_shows: 2,
      official_prior_schedule_event_id: 'akb-2019-national-tour-hiroshima-equipment-seat-lottery',
      fan_reported_personal_entry: 'writer says schedule allowed applying only for Hiroshima; reports winning both daytime and night tickets',
      fan_reported_seats: { daytime: '1F 26th row', night: '1F 13th row' },
      reported_member_list_ja: namedMembers, reported_song_count: 27,
      reported_fan_learning_arc: 'daytime: mostly watch/learn; night: author says they focused more on favorite performances and calls',
      full_official_as_run_cast_and_setlist: 'not located; one attendee report only', player_ticket_and_attendance: 'unknown outside that author account' } },
  { id: eventIds.stream, date: '2019-08-03', kind: 'official_archive_index_and_media_advance_notice_for_livestream',
    title: '留在家中也有入口：廣島夜場的ニコ生獨家直播預告', sourceIds: [sourceIds[1], sourceIds[2]], claimIx: [4],
    status: 'The official dated archive index lists the livestream notice title; a contemporaneous Natalie/JOYSOUND article gives planned start and premium-only segments. Actual transmission, full access split and archive are not verified.', memberList: [],
    access: { platform_ja: 'ニコニコ生放送', show: 'night performance', scheduled_start: '2019-08-03T18:30', scheduled_end: '2019-08-03T21:00',
      exclusive_live_broadcast_in_advance_report: true, some_segments_premium_only: true, actual_as_run_status: 'unknown',
      later_archive_or_replay_window: 'unknown', overseas_eligibility: 'unknown', individual_viewer_access: 'unknown' } },
  { id: eventIds.goods, date: '2019-08-03', kind: 'official_advance_goods_and_limited_random_photo_access_terms',
    title: '場館限定生写真與抽選：販售時段會改變可走的路線', sourceIds: [sourceIds[0]], claimIx: [3],
    status: 'Official pre-event sales details; product stock, actual sales, draw odds, winner and individual purchase remain unknown.', memberList: [],
    access: { notice_date: '2019-08-01', venue_ja: '上野学園ホール', sales_windows: [
      { type: 'pre_sale', start: '09:00', end: '11:30', ticket_required: false },
      { type: 'day_show_inside_venue', start: '12:00', end: '13:00', ticket_required: 'day-show ticket' },
      { type: 'night_show_inside_venue', start: '17:00', end: '18:30', ticket_required: 'night-show ticket' }],
      local_random_photo_set: { members: 16, cuts_per_member: 3, total_cuts: 48, photos_per_set: 5, price_yen: 1050,
        max_sets_per_item_per_transaction: 10, random_selection: true },
      prize_draw: { announced_slots_total: 37, individual_A4_photos: 16, signed_comment_photos: 16, complete_sets: 5,
        odds: 'unknown', inventory: 'unknown' }, actual_sales_and_player_result: 'unknown' } }
];
for (const spec of groups) {
  must(!events.some(x => x.id === spec.id), 'Duplicate group event ' + spec.id);
  const resolvedNames = spec.memberList || [];
  events.push({ id: spec.id, generation: null, member_ids: resolvedNames.map(n => personByName.get(n).id), member_names_ja: resolvedNames,
    event_date: spec.date, known_since: spec.id === eventIds.goods ? '2019-08-01' : spec.id === eventIds.stream ? '2019-07-26' : null,
    kind: spec.kind, title: spec.title, source_ids: spec.sourceIds, claim_ids: spec.claimIx.map(i => claimIds[i]),
    verification_status: spec.status, actual_attendance: 'unknown',
    playability: 'research_only; location, age, schedule, budget, leave, ticket draw, internet, platform access and player viewing remain conditional. Preserve one-show, livestream if available, miss, skip and later-discovery routes; no route is guaranteed.',
    access: spec.access, scope_note: 'Official schedule, retrospective event date, contemporaneous stream notice and one attendee report remain distinct evidence states.' });
}

coverage.member_years.sort((a,b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja,'ja'));
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter(x => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter(x => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter(x => x.counted_topic_count >= 2).length;
roster.date_evidence.sort((a,b) => a.date_value.localeCompare(b.date_value) || a.member_id.localeCompare(b.member_id));
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null; roster.counts.full_roster_denominator = null;
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17'; matrix.date = '2026-11-17';

const matrixRow = { id: 'H449', subject: '2019-08-03廣島巡演：日夜兩場、個人應援學習與ニコ生預告',
  year_range: '2019-07-26 to 2019-08-03', claim_ids: claimIds, claim_source: f.claims,
  research_status: 'Four new sources / five claims / three group rows. Official Chronicle and H447 ticket announcement establish the date and schedule; one attendee reports both shows, a partial as-run list and their own seat/response sequence. Official goods rules provide a separate pre-sale and ticket-gated in-venue route. A dated official archive index plus contemporaneous media describe a planned evening stream, not proven transmission or replay. Sixteen shared performance roles and five attributed stage-scene roles create 21 member-topic candidates; all sixteen existing 2019 point-years updated, zero identities or years added, sixteen date facts.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep official event chronology, planned cast, one fan’s attended shows, merchandise schedule and planned Niconico stream distinct. The author’s TIF competition idea is explicitly their speculation, not a causal finding. Do not infer lottery odds, universal seating, full official cast/setlist, actual stream completion, replay, territory, purchase, prize or member response. Count the 16 named members as one shared Hiroshima performance topic from a single fan report; the five extra stage roles are individually attributed scenes, not stable personalities. Player paths include one show, stream only if actually available, no ticket, conflicting work/family, skip and later discovery. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceIds.map(x => f.sources + '#' + x), 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S01',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1865', ...claimIds.map(x => f.claims + '#' + x),
    ...Object.values(eventIds).map(x => f.events + '#' + x), f.members + '#H449 21 attributed member-topic rows',
    c + 'member-year-coverage.json#H449 2019 topic updates', c + 'member-roster-register.json#H449 date-presence facts'],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'Unknown: full official as-run cast/setlist, exact results for other ticket applicants, ticket odds, live stream as-run capture, free/paid segment boundary, later replay, overseas eligibility, actual photo stock/sales, draw odds/results, individual player attendance and complete 2019 member-year denominator.' };
matrix.rows.unshift(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;

const batchNote = 'H449 researches the 2019-08-03 Hiroshima tour performance, one attendee’s day/night experience, official goods windows/random photos and the announced Niconico evening stream. Four new sources, five claims, three group rows, 21 member-topic rows (16 shared cast roles and five attributed stage-scene roles), 16 updated 2019 point-years, 16 date facts, zero new identities or point-years. TIF competition is one attendee’s speculation; actual livestream, archive, full cast, odds, sales and other players’ access remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: members.length,
  known_verified_member_year_records: coverage.member_years.length, verified_member_year_denominator: null,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H449', latest_research_batch_date: '2026-11-17', latest_batch_sources_added: 4, latest_batch_claims_added: 5,
  latest_batch_group_events_added: 3, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 21,
  latest_batch_member_event_candidates_added: 21, latest_batch_member_event_candidates_updated: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_member_years_updated: 16,
  latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 16,
  latest_batch_date_evidence_facts_added: 16, latest_batch_date_evidence_rows_added: 16, latest_batch_runtime_changed: false,
  latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: 21,
  latest_batch_completed_member_topic_names: namedMembers.join('、') + '；村山彩希、岡田奈々；岡田奈々；込山榛香、岩立沙穂',
  latest_batch_topic_counts: { [topics.performance]: 16, [topics.opening]: 2, [topics.gondola]: 1, [topics.duet]: 2 },
  latest_batch_member_event_candidates_counted: 21, latest_batch_member_event_candidates_count: 21,
  latest_batch_non_counted_selection_candidates: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_note: batchNote, latest_batch_source_note: batchNote, latest_research_batch_note: batchNote, latest_batch: batchNote,
  latest_batch_member_year_names_added: '', latest_batch_member_year_names_updated: namedMembers.join('、'),
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null,
    scope: 'pending H449 research-data and frozen-v0.11 integrity checks; not gameplay' }
});
summary.latest_batch_counts = { sources: 4, claims: 5, group_events_added: 3, group_events_updated: 0,
  member_event_rows_added: 21, member_event_candidates_added: 21, member_event_candidates_updated: 0,
  member_event_candidates_counted: 21, member_years_added: 0, member_years_updated: 16, identities_added: 0,
  date_presence_facts_added: 16, date_evidence_rows_added: 16, date_facts_enriched: 0, matrix_rows_added: 1, annual_topic_counts_added: 21 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}),
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  verified_member_year_denominator: null };

const counts = `${sources.length}/${claims.length}/${events.length}/${members.length}; ${coverage.members.length} identities / ${coverage.member_years.length} point-years (denominator unknown) / ${roster.date_evidence.length} date facts; matrix ${matrix.counts.rows}/${matrix.counts.checks}/${matrix.counts.gap} gap`;
const shortAcceptance = `4來源／5主張／3個群體事件／21筆成員題材（16名共同出演、5筆單一觀眾轉述的舞台段落）；新增0人年、更新16年、16筆日期presence、0身份。總庫${counts}。research-only；runtime／存檔／replay／凍結v0.11未改。`;
const report = [
  '# H449｜2019年廣島巡演：日夜兩場、應援學習與直播入口', '',
  '## 研究界線', '',
  'AKB48官方Chronicle記錄2019年8月3日舉行廣島公演；此前官方追加票公告列出兩場時間與16名預定出演者。一名觀眾的第一身Blog稱自己實際看了日夜兩場，並提供座位、歌單和場上片段。它不是官方as-run紀錄，沒有在本批找到完整官方歌單／名單。ニコ生是當時的直播預告，不等於已核實當晚播出；回看期限及海外資格未知。', '',
  '## 從「只能申請一站」到日夜兩張票', '',
  '作者說自己因日程只能申請廣島，卻意外抽中日夜兩場：日場一樓第26列，夜場第13列。作者猜測同日有TOKYO IDOL FESTIVAL，或會令廣島較容易中選；這只是該粉絲的猜測，沒有抽選數據支持，不能寫成票務因果或普遍粉絲移動。', '',
  '這條經歷提供了可玩的條件組合，而不是標準飯的成功路線：外地玩家可能只請到一天假、只中一場，或只能在直播預定時段留在家；住附近的玩家也可能看一場便回家照顧家人。是否去現場、參加抽選、用錢買限定物、留在家看直播，都由玩家的地域、班表、預算、網路與當日安排共同決定。', '',
  '## 首場先熟悉，夜場按自己的節奏投入', '',
  '這位觀眾記錄了27首歌的歌單；他在日場主要用望遠鏡觀察，到了夜場才更投入歌曲應援與振りコピ。文章提及「真夏のSounds good !」「Everyday、カチューシャ」「そばかすのキス」「ただいま恋愛中」「RUN RUN RUN」「言い訳Maybe」「大声ダイヤモンド」「サステナブル」等，同一晚把舊歌、新歌與公演曲接在一起。這些細節屬一篇日記，不是完整官方歌單或大多數觀眾的反應。', '',
  '該作者亦回憶兩場的開場短劇由村山彩希與岡田奈々交換Siri式角色；「君だけにChu! Chu! Chu!」段落有岡田奈々乘ゴンドラ靠近觀眾；「2人乗りの自転車」則被作者記成込山榛香與岩立沙穂的相撲式趣味橋段。這是單一觀眾對公開舞台內容的轉述，不能延伸成成員固定性格、對玩家的個別好感或全體觀眾的共識。', '',
  '## 現場以外的兩條路：物販時段與ニコ生預告', '',
  '官方物販公告把時間切成不同入口：9:00–11:30場外先行販售；日場及夜場開場期間的場內販售，分別要求該場門票。廣島會場版5張隨機生写真組為1,050円、16名各3款共48款，每次交易每項最多10組；官方列出37個抽選獎項名額，但沒有公布中獎率或實際結果。玩家可以只買一組、買別的商品、只排演出、錯過先行販售，或者完全不購買。', '',
  '官方7月26日新聞索引列出廣島公演ニコ生直播公告；同期ナタリー／JOYSOUND報道安排8月3日18:30–21:00獨家直播，並稱部分時段限プレミアム會員。玩家可以在家留意預告、因工作而錯過、只看可觀看部分，或完全不接觸。現有證據不足以確認直播完整實際播出、免費／付費邊界、後續存檔或海外資格，所以不承諾直播或延後回看路線一定存在。', '',
  '## 可生成的玩家遭遇（創作提案，非史實玩家）', '',
  '> 你原本只請到8月3日一天假，抽選頁只讓你按下廣島這一站。抽選結果寄來時，日場與夜場都中選。你可以多花一晚交通費把兩場都看完、轉讓安排依正式規則處理、留一場給同行者，或者把其中一場改成休息。', '',
  '> 日場時你不熟每一段歌，安靜望着舞台記住曲目；夜場時已經認得副歌，選擇跟唱幾首。旁邊的朋友很熟「大声ダイヤモンド」，你反而第一次被「サステナブル」吸引。兩個人的記憶可以不同，誰也不必證明自己才是懂AKB的粉絲。', '',
  '> 你人在北海道、香港或值夜班，無法到廣島。你看到當年的直播公告，但不知道自己能否完整觀看；可以試着查當時的會員條件、看當晚報道，也可以略過。若後來找不到回放，就留下「錯過那一晚」的空白，而不是系統保證補回。', '',
  '上述是由來源延伸的虛構玩家路線，未接入runtime。', '',
  '## 成員軸與計數', '',
  '官方先行公告與單一觀眾報告交叉提供16名同日出演者；每人共用一個廣島巡演題材。另只將五筆可辨識的公開舞台片段歸到四位成員，並明確標記為單一觀眾轉述；沒有把受歡迎程度、粉絲反應或完整劇情捏造為個人事件。16名成員全已有2019點狀人年，本批不新增身份／人年，只更新來源並記錄日期presence。', '',
  '## 驗收與實裝狀態', '',
  `${shortAcceptance} 指定研究驗收器待跑；矩陣列H449標示runtime gap。`, '',
  'Sources:',
  '- [AKB48官方Chronicle：2019-08-03廣島公演](https://www.akb48.co.jp/about/chronicle/)',
  '- [AKB48官方：大阪、宮城、廣島追加票與演出名單](https://www.akb48.co.jp/news/detailpage/36095499)',
  '- [AKB48官方：廣島物販、生寫真及活動規則（2019-08-01）](https://www.akb48.co.jp/news/detailpage/36535976)',
  '- [AKB48官方2019-07-26新聞索引：廣島ニコ生公告標題](https://www.akb48.co.jp/news/?category=6&date=2019-07-26)',
  '- [ナタリー／JOYSOUND：廣島公演ニコ生預告與視聽條件](https://news.joysound.com/article/341557)',
  '- [廣島觀眾第一身Blog](https://ameblo.jp/spectro2/entry-12501552765.html)',
  '- [先前H447巡演票務與大阪開幕研究](akb-2019-national-tour-launch-and-osaka-opening-h447.md)'
].join('\n');

const check = [
  "check('H449 separates Hiroshima as-run testimony, planned stream and goods access',()=>{",
  " const row=historyMatrix.rows.find(x=>x.id==='H449'),performance=groupEvents.find(x=>x.id==='akb-2019-national-tour-hiroshima-performance-as-reported'),stream=groupEvents.find(x=>x.id==='akb-2019-national-tour-hiroshima-niconico-livestream-notice'),goods=groupEvents.find(x=>x.id==='akb-2019-national-tour-hiroshima-random-goods-and-sales-windows'),topicRows=memberEvents.filter(x=>x.id.includes('h449-hiroshima-')),report=readFileSync(resolve(root,'docs/research/akb-2019-hiroshima-tour-two-shows-and-stream-route-h449.md'),'utf8');",
  " requireValue(['AKB15-S1869','AKB15-S1870','AKB15-S1871','AKB15-S1872'].every(id=>sources.some(x=>x.id===id))&&Array.from({length:5},(_,i)=>'AKB15-C'+(1934+i)).every(id=>claims.some(x=>x.id===id))&&['akb-2019-national-tour-hiroshima-performance-as-reported','akb-2019-national-tour-hiroshima-niconico-livestream-notice','akb-2019-national-tour-hiroshima-random-goods-and-sales-windows'].every(id=>groupEvents.some(x=>x.id===id)),'H449 sources, claims and separate event/access rows exist.');",
  " requireValue(performance?.event_date==='2019-08-03'&&performance.member_ids.length===16&&performance.access.scheduled_shows===2&&performance.access.reported_song_count===27&&performance.access.fan_reported_seats.night==='1F 13th row'&&performance.access.full_official_as_run_cast_and_setlist.includes('not located'),'H449 keeps the one-attendee double-show account scoped.');",
  " requireValue(stream?.access.scheduled_start==='2019-08-03T18:30'&&stream.access.scheduled_end==='2019-08-03T21:00'&&stream.access.some_segments_premium_only===true&&stream.access.actual_as_run_status==='unknown'&&stream.access.later_archive_or_replay_window==='unknown','H449 keeps a scheduled stream separate from transmission and replay evidence.');",
  " requireValue(goods?.access.sales_windows[0].ticket_required===false&&goods.access.sales_windows[1].ticket_required==='day-show ticket'&&goods.access.local_random_photo_set.total_cuts===48&&goods.access.prize_draw.announced_slots_total===37&&goods.access.prize_draw.odds==='unknown','H449 preserves time-gated purchase access and unknown odds.');",
  " requireValue(topicRows.length===21&&topicRows.filter(x=>x.topic_group==='akb48_2019_hiroshima_national_tour_performance').length===16&&topicRows.every(x=>x.source_ids.includes('AKB15-S1872'))&&memberRosterRegister.date_evidence.length===3204&&coverageRaw.member_years.length===1197&&coverageRaw.members.length===421,'H449 adds 21 attributed member topics, sixteen dates, and no new identity/year denominator.');",
  " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&row.claim_ids.length===5&&historyMatrix.counts.rows===437&&historyMatrix.counts.checks===436&&historyMatrix.counts.gap===419&&researchSummary.latest_research_batch==='H449'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('未接入runtime')&&report.includes('直播是否實際按計劃播出')&&report.includes('單一觀眾'),'H449 remains research-only and preserves the evidence boundary.');",
  "});"
].join('\n');
must(validator.includes("check('H448 separates Miyagi tour facts"), 'H448 validator anchor missing.');
validator = validator.replace("check('H448 separates Miyagi tour facts", check + "\n\ncheck('H448 separates Miyagi tour facts");
validator = validator.replace('memberRosterRegister.date_evidence.length===3188', 'memberRosterRegister.date_evidence.length===3204');
validator = validator.replace('historyMatrix.counts.rows===436&&historyMatrix.counts.checks===435&&historyMatrix.counts.gap===418',
  'historyMatrix.counts.rows>=437&&historyMatrix.counts.checks>=436&&historyMatrix.counts.gap>=419');
validator = validator.replace("researchSummary.latest_research_batch==='H448'&&researchSummary.latest_batch_runtime_changed===false",
  "researchSummary.latest_research_batch==='H449'&&researchSummary.latest_batch_runtime_changed===false");
validator = validator.replace(/(\[[^\]]*)'H448'(\]\.includes\(researchSummary\.latest_research_batch\))/g, (match, before, after) =>
  before.includes("'H449'") ? match : before + "'H449'" + after);
must(validator.includes("researchSummary.latest_research_batch==='H449'"), 'H449 latest-batch validator assertion missing.');

const acceptance = `${shortAcceptance} 詳見[H449研究稿](docs/research/akb-2019-hiroshima-tour-two-shows-and-stream-route-h449.md)。`;
let progress = read(f.progress);
progress = replaceBetween(progress, '## H448研究批次', '## H447研究批次',
  `## H449研究批次\n\n- 驗收待跑。${acceptance}\n- 成員年度目標只計來源支持的不同公開工作；5筆舞台角色均屬一篇觀眾轉述，未知串流as-run與回看仍留空。\n- 下一步：執行研究驗收器後，沿時間線查2019-08-17埼玉場；保留官方預定、完成演出與玩家接觸的證據差異。\n\n## H448研究批次\n\n- 3來源／6主張／5群體事件／21筆題材；456/456 PASS；H449接續8月3日廣島。`, 'PROGRESS');
let tasks = read(f.tasks);
tasks = replaceBetween(tasks, '## H448完成／已驗收', '## H447完成／已驗收',
  `## H449已整理／驗收待跑\n\n- [x] ${acceptance}\n- [ ] 執行唯一指定研究驗收器；通過後核對矩陣／交接，再沿2019-08-17埼玉巡演繼續。\n\n## H448完成／已驗收\n\n- H448：3來源／6主張、5個群體事件、21個共享／歸因題材；456/456 PASS。`, 'TASKS');
let readme = read(f.readme);
readme = replaceBetween(readme, '## 最新研究批次｜H448', '\n\n- [x] H442',
  `## 最新研究批次｜H449\n\n- [x] ${acceptance}\n\n> 指定研究驗收器待跑。H449仍為research-only；runtime／存檔／replay／凍結v0.11未改。`, 'README');
let index = read(f.index);
must(index.includes('### H448｜'), 'RESEARCH_REPORT H448 anchor missing.');
index = index.replace('### H448｜', `### H449｜廣島巡演、日夜兩場與ニコ生預告\n\n- ${acceptance}\n\n### H448｜`);
let inventory = read(f.inventory);
must(inventory.startsWith('# R15 Source Inventory'), 'Source inventory header missing.');
const inventoryBlock = `\n> H449加入廣島巡演：官方場館物販列兩種隨機生写真與分時販售門檻；官方日期索引及ナタリー／JOYSOUND同期新聞列出夜場ニコ生直播預告及部分會員限制。單一觀眾Blog記錄日夜兩場與個人座位／應援變化；TIF對抽選的影響只是作者推測。當晚直播、回看、抽選率、售出及其他玩家到場均未核實。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n| ${sourceIds[0]} | AKB48官方：廣島物販、生寫真與購入者活動公告 | ${officialGoodsUrl} | A_official_merchandise_and_access_terms |\n| ${sourceIds[1]} | AKB48官方2019-07-26新聞索引：廣島場ニコ生公告標題 | ${officialIndexUrl} | A_official_archive_index_title_only |\n| ${sourceIds[2]} | ナタリー／JOYSOUND：廣島ニコ生預告及會員限制 | ${newsUrl} | B_contemporaneous_livestream_schedule_and_service_terms |\n| ${sourceIds[3]} | 廣島場觀眾第一身Blog：日夜場回憶 | ${fanReportUrl} | C_single_firsthand_fan_report_named_cast_setlist_and_personal_memory |\n\n`;
inventory = inventory.replace('# R15 Source Inventory\n', '# R15 Source Inventory\n' + inventoryBlock);
let handoff = read(f.handoff);
handoff = replaceBetween(handoff, '## Latest checkpoint — H448', '## Previous checkpoint — H446',
  `## Latest checkpoint — H449\n- ${shortAcceptance}\n- Official Chronicle + prior official ticket notice establish the event date and scheduled lineup; one fan report supports their own double-show attendance, partial setlist, seat locations and changing participation. TIF demand impact is one fan’s speculation only.\n- Official Hiroshima goods notice lists a no-ticket 09:00–11:30 pre-sale and ticket-gated in-venue windows; 16×3 random photos and 37 announced prize slots do not provide odds or outcomes.\n- Official date index and Natalie/JOYSOUND describe a planned 18:30–21:00 Niconico stream with some premium-only sections. Actual broadcast, replay, full payment boundary and overseas access are unknown.\n- Validator pending; research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: validate H449 and continue with the 2019-08-17 Saitama tour stop.`, 'CODEX_HANDOFF');
let debug = read(f.debug);
debug = replaceBetween(debug, '## Current checkpoint — after H448', '## Previous checkpoint — after H446',
  `## Current checkpoint — after H449\n- ${shortAcceptance}\n- Added one validator assertion for source references, member/date counts, schedule/actual distinction, random-goods limits, planned livestream vs replay, and frozen-runtime boundary. Validator pending.\n- No code/runtime implementation or gameplay/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: run only the designated research validator, record its actual result, then research 2019-08-17 Saitama.`, 'DEBUG_HANDOFF');

write(f.report, report + '\n'); write(f.progress, progress); write(f.tasks, tasks); write(f.readme, readme);
write(f.index, index); write(f.inventory, inventory); write(f.handoff, handoff); write(f.debug, debug);
writeJson(f.sources, sources); writeJson(f.claims, claims); writeJson(f.events, events); writeJson(f.members, members);
writeJson(f.coverage, coverage); writeJson(f.roster, roster); writeJson(f.summary, summary); writeJson(f.matrix, matrix); write(f.validator, validator);
console.log(JSON.stringify({ batch: 'H449', sources_added: 4, claims_added: 5, group_events_added: 3,
  member_topic_rows_added: memberRows.length, new_member_years: 0, existing_member_years_updated: namedMembers.length,
  date_facts_added: dateFacts.length, identities_added: 0, matrix: matrix.counts,
  totals: { sources: sources.length, claims: claims.length, events: events.length, member_rows: members.length,
    identities: coverage.members.length, point_years: coverage.member_years.length, date_facts: roster.date_evidence.length },
  backup: backupPath, validator: 'pending' }, null, 2));
