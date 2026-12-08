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
  report: 'docs/research/akb-2010-sakura-no-shiori-yomiuriland-handshake-h322.md',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, files[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, files[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('memberEvents');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary');
const validation = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
const baseline = { sources: 1376, claims: 1383, events: 1073, members: 3992, rows: 309, checks: 308, gap: 292, validation: 323, years: 989 };
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || memberEvents.length !== baseline.members ||
    coverage.counts.source_member_event_candidate_rows !== baseline.members || coverage.counts.known_verified_member_year_records !== baseline.years ||
    coverage.counts.verified_member_year_denominator !== null || matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks || matrix.counts.gap !== baseline.gap ||
    validation.passed !== baseline.validation || validation.failed !== 0 || summary.latest_research_batch !== 'H321') {
  throw new Error('H321 baseline changed or has not passed the research validator; refusing H322 apply.');
}

const ids = {
  officialRoute: 'AKB15-S1378', officialTokyo: 'AKB15-S1379', mynavi: 'AKB15-S1380', thetv: 'AKB15-S1381',
  routeClaim: 'AKB15-C1384', scheduleClaim: 'AKB15-C1385', completionClaim: 'AKB15-C1386', crowdClaim: 'AKB15-C1387',
  event: 'akb-2010-sakura-no-shiori-yomiuriland-two-day-handshake',
  topic: 'akb_2010_sakura_no_shiori_yomiuriland_shared_handshake_event', matrix: 'H322',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/5819',
  'https://www.akb48.co.jp/news/detailpage/5717',
  'https://news.mynavi.jp/article/20100402-a020/',
  'https://thetv.jp/news/detail/13841/',
];
const names = ['板野友美','大島優子','柏木由紀','北原里英','小嶋陽菜','篠田麻里子','高城亜樹','高橋みなみ','前田敦子','宮崎美穂','宮澤佐江','渡辺麻友'];
const graduatingNames = new Set(['前田敦子','高橋みなみ','高城亜樹','北原里英','柏木由紀','板野友美']);
const event = events.find((row) => row.id === ids.event);
if (sources.some((row) => ids[Object.keys(ids).find((key) => key === 'officialRoute')] === row.id || urls.includes(row.url)) ||
    claims.some((row) => [ids.routeClaim, ids.scheduleClaim, ids.completionClaim, ids.crowdClaim].includes(row.id)) ||
    events.some((row) => row.id === ids.event) || memberEvents.some((row) => row.topic_group === ids.topic) ||
    matrix.rows.some((row) => row.id === ids.matrix) || existsSync(path.resolve(root, files.report))) {
  throw new Error('H322 identifiers, URLs, event, topic, matrix row, or report already exist; refusing to apply twice.');
}

const people = names.map((name) => {
  const matches = coverage.members.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error(`H322 expected one canonical identity for ${name}; found ${matches.length}.`);
  const person = matches[0];
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2010);
  const cohort = person.cohort_labels.find((label) => /^\d+(?:\.\d+)?期$/.test(label));
  if (!year || !cohort || !Array.isArray(person.member_event_candidates) || year.counted_topic_ids.includes(ids.topic)) {
    throw new Error(`H322 requires an existing 2010 member-year and an unused shared topic for ${name}.`);
  }
  return { id: person.id, name, cohort, generation: Number.parseFloat(cohort), person, year, before: year.counted_topic_count };
});
if (people.length !== 12 || new Set(people.map((row) => row.id)).size !== 12) throw new Error('H322 roster did not resolve to twelve unique canonical identities.');

const backupDir = path.resolve(root, 'output/r15/backups/h322-before-apply');
if (existsSync(backupDir)) throw new Error('H322 backup already exists; inspect it before retrying.');
mkdirSync(backupDir, { recursive: false });
for (const key of Object.keys(files)) {
  const from = path.resolve(root, files[key]);
  if (!existsSync(from)) continue;
  const to = path.resolve(backupDir, files[key].replaceAll('/', '__'));
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}
for (const relative of [
  'output/r15/research-validation.json',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
]) {
  const from = path.resolve(root, relative);
  if (!existsSync(from)) continue;
  const to = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}

const sourceRows = [
  {
    id: ids.officialRoute, title: 'AKB48官方新聞索引：2010年《桜の栞》全国握手會預定路線及東京隨機日期券', url: urls[0],
    published_at: '2010-02-05', publication_date_status: 'The official search result displays 2010.02.05; the detail page is no longer directly retrievable and returned 404 in this check.',
    retrieved_at: '2026-11-15', source_level: 'A_official_search_index_excerpt_direct_page_unavailable',
    observed_via: 'The official AKB48 search-index capture displays the dated full notice for 「桜の栞【通常盤】全国握手会イベント powered by ネ申テレビ」. It lists Sendai, Sapporo, Hiroshima, Osaka, Fukuoka, two Tokyo dates and Nagoya; says participation tickets are packed only in first-press regular editions, Tokyo’s ticket randomly specifies one of the two days, and either ticket type is valid at non-Tokyo venues. Direct opening of detailpage/5819 returned 404, so this record is explicitly index-only.',
    content_sensitivity: 'Public event announcement, ticket eligibility and regional route; no private data.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.routeClaim],
    retrieval_status: 'Official search-index excerpt captured with substantial announcement text; original detail page returned 404 and was not directly opened.',
  },
  {
    id: ids.officialTokyo, title: 'AKB48官方東京握手會公告：4月1／2日排程、成員、券制與入場注意', url: urls[1],
    published_at: '2010-03-26', publication_date_status: 'The directly opened official page displays publication date 2010.03.26.', retrieved_at: '2026-11-15',
    source_level: 'A_official_group_site_event_announcement_directly_opened',
    observed_via: 'Directly opened official AKB48 notice. It schedules 4/1 and 4/2 at よみうりランド オープンシアターEAST; gives 9:00 numbered-ticket distribution, 11:30 event start, the same 12-member roster on both days, 200-yen separate park admission, one handshake group per ticket and two members per group. For 4/2 it plans 高橋みなみ and 小嶋陽菜 to join the handshake portion only after 14:00 due to media appearances. The notice warns against overnight/early-morning queues, says transport/lodging are self-funded, and reserves the possibility of entry limits for mini-live/talk if attendance exceeds expectations. It is a schedule and policy notice; it does not establish either day’s completed cast or an individual’s attendance.',
    content_sensitivity: 'Public event schedule, eligibility and conduct notice; no private data.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.scheduleClaim],
    retrieval_status: 'Directly opened official detail page; the publication date, scheduled time, named roster and terms are visible in the page body.',
  },
  {
    id: ids.mynavi, title: 'マイナビニュース同期報道：よみうりランド《桜の栞》4月1日發售記念活動與高中畢業回望', url: urls[2],
    published_at: '2010-04-02T11:00:00+09:00', publication_date_status: 'The directly opened article displays publication time 2010-04-02 11:00.', retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_byline_news_and_photo_caption_directly_opened',
    observed_via: 'Directly opened Mynavi News report by 高橋千文, published the day after the event. It says AKB48 held the 「桜の栞」 release event at よみうりランド on 4/1, names twelve members in its photo caption and says twelve selection members appeared; reports about 8,000 spectators, three songs, a talk segment and a handshake event. It explicitly identifies 前田敦子、高橋みなみ、高城亜樹、北原里英、柏木由紀、板野友美 as high-school graduates and describes their on-stage congratulation. One sentence spells RIVER as “REVER”; the corroborating WEBザテレビジョン report uses RIVER, so preserve that transcription discrepancy rather than reproduce the typo as a song title.',
    content_sensitivity: 'Public performance, public media comments and reported education milestone; no private data.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.completionClaim, ids.crowdClaim],
    retrieval_status: 'Directly opened contemporaneous bylined article with named photo caption and report of a completed April 1 event; no audited crowd count.',
  },
  {
    id: ids.thetv, title: 'WEBザテレビジョン同期報道：4月1日よみうりランド《桜の栞》演出與「1万人以上」握手報述', url: urls[3],
    published_at: '2010-04-05T21:00:00+09:00', publication_date_status: 'The directly opened article displays publication time 2010-04-05 21:00.', retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_tv_entertainment_news_report_directly_opened',
    observed_via: 'Directly opened WEBザテレビジョン article. It dates the completed よみうりランド event to 4/1, reports handshake interactions with more than 10,000 fans, describes the three songs as 「桜の栞」「言い訳Maybe」「RIVER」 and reports public comments about the single and the graduation-song context. The title/body metric is “fans shaken hands with,” not a formal unique-attendee count; no counting method is stated.',
    content_sensitivity: 'Public event report and outlet-attributed participation estimate only.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.completionClaim, ids.crowdClaim],
    retrieval_status: 'Directly opened contemporaneous event report; supports a completed April 1 event and the outlet’s own “10,000+ handshake” wording, not a formal headcount.',
  },
];

const claimRows = [
  {
    id: ids.routeClaim,
    claim: 'AKB48官方2010-02-05新聞索引摘錄列出《桜の栞》通常盤全国握手會預定在仙台、札幌、廣島、大阪、福岡、東京（兩日）及名古屋舉行，並稱初回通常盤附參加券；東京券隨機標明兩日其中一日且必須按券上日期赴會，東京以外場次可用任一券型。detailpage/5819直連已404，本主張只取可見官方索引摘錄，沒有把預定路線等同所有場次已舉辦。',
    source_ids: [ids.officialRoute], event_date: '2010-02-20/2010-04-04', known_since: '2010-02-05', valid_from: null, valid_to: null,
    date_precision: 'The official index displays publication date 2010-02-05 and announced a scheduled route from 2010-02-20 through 2010-04-04; venue-specific completion is not established by this notice.',
    verification_status: 'Official search-index excerpt only; direct detail page returned 404. Preserve the route and ticket wording as attributed official indexed content, not direct-page verification.',
    claim_type: '2010_SAKURA_NO_SHIORI_NATIONWIDE_HANDSHAKE_ROUTE_AND_RANDOM_TOKYO_TICKET', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'Public event schedule and ticket terms.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The source is a planned itinerary, not proof that every listed stop happened. “First-press regular edition” is a purchase-format condition; the notice does not establish a fictional player’s purchase, eligibility outcome, travel or entry. Tokyo is date-restricted by the randomly packed ticket; non-Tokyo coupon interchangeability is limited to the announced events.',
    content_review_status: 'A player can read about a distant stop, match a coupon to the printed Tokyo date, prefer a regional stop if reachable, or skip purchase and later encounter coverage. Do not force a purchase, trip or handshake, and do not claim every planned regional stop was held from this notice alone.',
  },
  {
    id: ids.scheduleClaim,
    claim: 'AKB48官方2010-03-26直接可讀東京公告預定4月1、2日於よみうりランド オープンシアターEAST舉行，兩日共用12名成員名單，9:00派發隨機號碼整理券、11:30活動開始，另付200円園區入場費；每券可握手一組、每組兩名，分組於當日公布。公告規劃4月2日高橋みなみ及小嶋陽菜因媒體工作在14時過後才參與握手。這些是預定時間與規則，不是兩日完成紀錄。',
    source_ids: [ids.officialTokyo], event_date: '2010-04-01/2010-04-02', known_since: '2010-03-26', valid_from: null, valid_to: null,
    date_precision: 'Official notice dated 2010-03-26 gives exact planned days and times; the page does not prove the April 2 plan happened as written.',
    verification_status: 'Direct official event announcement. It verifies the announced roster, timetable, admission and queue rules as planned terms only; no completed attendance or individual player access is implied.',
    claim_type: '2010_SAKURA_NO_SHIORI_YOMIURILAND_OFFICIAL_SCHEDULE_AND_ACCESS_RULES', module: 'FAN_SYSTEMS_AND_LIVE_EVENTS', sensitivity: 'normal',
    content_sensitivity: 'Public activity plan and youth / venue conduct notice.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The official text says venue admission cost 200 yen, transport and lodging are at the attendee’s expense, the Tokyo ticket date is randomized, group assignments are announced on site, an entry restriction may affect the mini-live/talk at high attendance, and the organizers prohibit night-before/early-morning queues. Its reference to local youth ordinances is explicitly locality-dependent; do not generalize one legal rule to all regions. April 2 availability for Takahashi and Kojima is scheduled after 14:00 only, not a confirmed completed appearance.',
    content_review_status: 'Choice research can model weekday leave, school and household duties, transport budget, the printed day and arrival before 9:00; it must also allow refusal, media-only interest, later recap, and no exposure. The official conduct notice is a safety rule, not an invitation to queue overnight.',
  },
  {
    id: ids.completionClaim,
    claim: 'マイナビニュース（2010-04-02）與WEBザテレビジョン（2010-04-05）同期報道均確認よみうりランド《桜の栞》活動在4月1日舉行。Mynavi稱12名選拔成員出演，圖片說明具名板野友美、大島優子、柏木由紀、北原里英、小嶋陽菜、篠田麻里子、高城亜樹、高橋みなみ、前田敦子、宮崎美穂、宮澤佐江、渡辺麻友；並記載演唱、談話、握手及六名高中畢業成員被祝福。ザテレビジョン報道歌曲包括《桜の栞》《言い訳Maybe》《RIVER》。只確認4月1日完成，不把官方預定的4月2日活動也說成已完成。',
    source_ids: [ids.mynavi, ids.thetv], event_date: '2010-04-01', known_since: '2010-04-02', valid_from: null, valid_to: null,
    date_precision: 'Two contemporaneous reports dated 2010-04-02 and 2010-04-05 independently locate the completed event on 2010-04-01.',
    verification_status: 'Two directly opened contemporaneous reports confirm the April 1 event. Mynavi names twelve members in a photo caption and describes six public high-school graduation acknowledgements; the evidence is one shared group-work topic, not twelve individual highlights. The separate April 2 stop remains scheduled-only in this batch.',
    claim_type: '2010_SAKURA_NO_SHIORI_YOMIURILAND_APRIL_FIRST_EVENT_AND_SHARED_ROSTER', module: 'GROUP_PUBLIC_WORK_AND_MEMBER_YEAR_TOPICS', sensitivity: 'normal',
    content_sensitivity: 'Public professional performance and publicly reported education milestone.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The member list is limited to the twelve reported event participants. Six names (前田敦子、高橋みなみ、高城亜樹、北原里英、柏木由紀、板野友美) are described by Mynavi as actual high-school graduates and congratulated at the same event; count the shared appearance once per person and do not split songs, handshake, remarks and graduation acknowledgement into multiple topics. No private member-fan conversation is asserted.',
    content_review_status: 'A student, recent graduate, worker or overseas fan may relate differently to the graduation context, but those are composite player responses. The public report cannot determine any fictional player’s school year, viewing, attendance, memory or favorite member.',
  },
  {
    id: ids.crowdClaim,
    claim: '同期媒體對4月1日活動的規模使用不同口徑：Mynavi報「約8,000人」觀眾，WEBザテレビジョン則稱與「1万人以上」粉絲握手。沒有主辦方驗票數或計數方法可供核對，故保留為各媒體分別報述的估算／互動數字，不把兩數互換、相加或轉成唯一到場人數。',
    source_ids: [ids.mynavi, ids.thetv], event_date: '2010-04-01', known_since: '2010-04-02', valid_from: null, valid_to: null,
    date_precision: 'The reports published April 2 and April 5 refer to the April 1 event.',
    verification_status: 'Directly opened contemporaneous reports use unlike metrics (“about 8,000 spectators” versus “handshakes with more than 10,000 fans”). No official count method or unique-person count was located; retain the discrepancy as reported.',
    claim_type: '2010_SAKURA_NO_SHIORI_PRESS_REPORTED_CROWD_METRICS_WITH_UNRESOLVED_SCOPE', module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'Outlet-attributed crowd / interaction estimates only.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Do not convert these press numbers to unique event attendance, entry capacity, CD sales, fan conversion, handshake eligibility, handshakes per person or an individual player’s access. The apparent difference may reflect metric or scope; that explanation is not proven.',
    content_review_status: 'Use only as an attributed, nonessential historical media note. Do not use crowd size as a required success condition, probability weight or measure of member popularity.',
  },
];

const memberRows = people.map((person) => ({
  id: `akb15-member-h322-sakura-yomiuri-${person.id.split(':').at(-1)}`,
  generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: person.name,
  event_date: '2010-04-01', announcement_date: '2010-03-26', known_since: '2010-03-26',
  kind: 'member_named_in_official_scheduled_tokyo_roster_and_april_first_event_report', topic_group: ids.topic,
  related_event_id: ids.event, related_event_ids: [ids.event], source_ids: [ids.officialTokyo, ids.mynavi], claim_ids: [ids.scheduleClaim, ids.completionClaim],
  verification_status: 'One shared 2010 public-work topic. The official notice scheduled this member for the April 1/2 Tokyo event; Mynavi’s contemporaneous report confirms the April 1 event and names the twelve-person stage roster. No individual handshake, private reply, or April 2 completion is inferred.',
  content_sensitivity: graduatingNames.has(person.name) ? 'Public professional activity and contemporaneously reported high-school graduation acknowledgement; no private details.' : 'Public professional activity; no private details.',
  member_year_counted: true,
  research_target_tier: person.year.reference_topic_count === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
  playability: 'research_only; no CD purchase, printed coupon, schedule matching, leave approval, travel, venue access, handshake, member response, media reach or saved memory is implemented',
  date_precision: 'Official schedule dated 2010-03-26 lists the member for both Tokyo days; Mynavi’s report dated 2010-04-02 confirms the April 1 event and names the twelve participants. The April 2 plan is not confirmed as completed here.',
  scope_note: graduatingNames.has(person.name)
    ? 'Count one shared Tokyo event topic for this member. Mynavi also identifies this member among six high-school graduates publicly congratulated at the same event; that is a detail of this topic, not a second separate member-topic or private-life inference.'
    : 'Count one shared Tokyo event topic for this member. No individual highlight, private member-fan exchange, personal response or April 2 completion is asserted.',
}));

const eventRow = {
  id: ids.event, generation: null, member_ids: people.map((person) => person.id), member_names_ja: names,
  event_date: '2010-04-01/2010-04-02', known_since: '2010-02-05', kind: 'two_day_tokyo_release_handshake_route_with_first_day_completion_report',
  source_ids: sourceRows.map((row) => row.id), claim_ids: claimRows.map((row) => row.id),
  verification_status: 'The Tokyo stop was officially scheduled for April 1 and 2; two directly opened contemporary reports confirm that April 1 occurred. April 2 remains schedule-only in this batch. Regional dates outside Tokyo come only from the 2010-02-05 official search-index excerpt.',
  actual_attendance: 'For April 1, Mynavi reports about 8,000 spectators and WEBザテレビジョン reports handshakes with more than 10,000 fans; these are outlet-specific metrics without a documented official count method, not a reconciled headcount. No source here confirms April 2 completion or any fictional player attendance.',
  playability: 'research_only; a player may first notice the graduation-season single, compare Type A / Type B tracks from already indexed official discography, decide whether any purchase fits their budget, then match a randomly printed Tokyo date against weekday school/work/family time or consider an announced regional stop. They may also skip, miss, follow a later report or never encounter it. No purchase, travel, entry, handshake or private member response is guaranteed or implemented.',
  scope_note: 'The 2010-02-05 indexed official route names Sendai, Sapporo, Hiroshima, Osaka, Fukuoka, Tokyo (two days) and Nagoya; it is a schedule, not proof every stop occurred. The directly opened 2010-03-26 official Tokyo notice gives 9:00 random queue-number ticket distribution, 11:30 start, ¥200 separate park admission, self-funded transport/lodging, one ticket for one two-member handshake group, groups revealed on site, possible restriction of mini-live/talk entry at high attendance, and a prohibition on overnight/early queueing. Its youth-ordinance statement is locality-dependent. The report-confirmed April 1 event names twelve members; six are publicly identified as high-school graduates and congratulated during this same event, counted as one shared topic. April 2 remains scheduled-only; no ticket purchase, attendance, crowd denominator, or unique handshake count is inferred.',
  status_timeline: [
    { status: 'national_route_and_random_tokyo_date_announced_in_official_index', date: '2010-02-05', source_ids: [ids.officialRoute], note: 'Index-only official excerpt: regional itinerary and random Tokyo date ticket; the detail page currently returns 404.' },
    { status: 'tokyo_hours_roster_and_ticket_terms_published', date: '2010-03-26', source_ids: [ids.officialTokyo], note: 'Direct official notice gives both scheduled dates, identical roster, times, added park admission and conduct/access terms.' },
    { status: 'first_day_event_confirmed_by_contemporary_reports', date: '2010-04-01', source_ids: [ids.mynavi, ids.thetv], note: 'Two later reports confirm April 1 occurred; they do not establish April 2 completion.' },
  ],
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(eventRow);
memberEvents.push(...memberRows);
for (const person of people) {
  const cohortRow = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const addition = memberRows.find((row) => row.member_id === person.id);
  if (!cohortRow || cohortRow.member_event_candidate_ids.includes(addition.id)) throw new Error(`H322 cohort index missing or duplicate for ${person.name}.`);
  person.year.counted_topic_count += 1;
  person.year.counted_topic_ids.push(ids.topic);
  person.year.coverage_status = person.year.counted_topic_count >= person.year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  person.year.assigned_target_status = person.year.counted_topic_count >= person.year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.person.member_event_candidates.push({
    id: addition.id, event_date: addition.event_date, event_year: 2010, kind: addition.kind, topic_group: ids.topic,
    source_ids: [ids.officialTokyo, ids.mynavi], verification_status: addition.verification_status, counted_toward_member_year_target: true,
  });
  person.person.event_count_by_verified_year['2010'] = (person.person.event_count_by_verified_year['2010'] ?? 0) + 1;
  cohortRow.member_event_candidate_record_count += 1;
  cohortRow.member_event_candidate_ids.push(addition.id);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

const matrixRow = {
  id: ids.matrix, subject: '2010《桜の栞》よみうりランド東京兩日握手會：隨機日期券、平日行程與畢業季舞台',
  year_range: '2010-02-05 official index itinerary / 2010-03-26 direct Tokyo schedule / April 1 completed in contemporary reports / April 2 completion unknown',
  claim_ids: claimRows.map((row) => row.id), claim_source: files.claims,
  research_status: 'AKB官方索引摘錄提供全国握手會各地預定路線及東京隨機日期券；3月26日官方詳細公告直讀確認東京兩日排程、時間、12人預定陣容與現場規則。Mynavi與WEBザテレビジョン直讀確認4月1日舉行，並報道12人、歌曲及高中畢業成員祝福；約8,000觀眾與1萬以上握手是不同媒體口徑，無主辦方計數方法。4月2日實際舉辦未核。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把官方預定、現場規則與4/1事後確認分開；4/2只能保留scheduled-only。保留東京隨機日期券限制、非東京券型通用安排（僅依官方索引）、平日假期／工作／學業／家庭、交通及額外200円入園費差異，玩家可拒買、錯過、改追本地消息或完全無感。不要把六名高中畢業祝福拆成額外人年topic；12名被官方列名且Mynavi具名的成員共用一個活動topic。不同媒體規模數字不可轉成入場率、獨立觀眾數或成員人氣分數。無runtime／存檔／replay／實玩證據。',
  evidence: [
    ...sourceRows.map((row) => `data/research/2026-10-25-akb-milestones/sources.json#${row.id}`),
    ...claimRows.map((row) => `data/research/2026-10-25-akb-milestones/claims.json#${row.id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    ...memberRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    `data/research/2026-10-25-member-chronology/member-year-coverage.json#${ids.topic}`,
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S614',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S615',
    `docs/research/${path.basename(files.report)}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H322 adds four sources/four claims, one group event and twelve shared 2010 member topics, without adding identities, member-years, or lifecycle date facts. Tokyo April 1 is report-confirmed; April 2 and other regional stops remain planned-only in this batch. Crowd metrics retain outlet attribution and unresolved scope.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) {
  throw new Error('H322 matrix count reconciliation failed.');
}

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = ids.matrix; summary.latest_batch = ids.matrix;
summary.latest_research_batch_counts = { sources: 4, claims: 4, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 12, member_years_added: 0, identities_added: 0 };
summary.latest_research_batch_note = 'H322: official Tokyo schedule plus two contemporaneous reports establish the April 1 Sakura no Shiori handshake event; April 2 is not confirmed completed. Four sources/four claims, one group event and twelve shared member-year topics. Two outlet-specific crowd metrics remain unreconciled.';
summary.latest_batch_note = summary.latest_research_batch_note; summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0; summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 12; summary.latest_batch_member_event_candidates_added = 12; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_year_names = []; summary.latest_batch_member_years_added = 0; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_completed_member_topics = 12; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2010`); summary.latest_batch_runtime_changed = false;
summary.latest_batch_topic_counts = Object.fromEntries(people.map((person) => [person.name, person.before + 1]));
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  latest_batch_member_event_rows: 12, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [],
  latest_batch_sources_added: 4, latest_batch_claims_added: 4, latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0, latest_batch_existing_member_rows_enriched: 0,
  early_member_event_candidates: memberEvents.length - 42, latest_batch_completed_member_topics: 12,
  latest_batch_member_names: names, latest_batch_member_year_pairs: names.map((name) => `${name}@2010`), deduplicated_member_year_records_added: 0,
};

const report = `# H322｜2010《桜の栞》：よみうりランド兩日握手會、隨機日期券與畢業季

## 這條路線提供的玩家條件

《桜の栞》於2010年2月17日發售（沿用既有官方唱片目錄S614–S615）。官方2月5日新聞索引摘錄列出仙台、札幌、廣島、大阪、福岡、東京兩日及名古屋的預定場次，並說初回通常盤參加券在東京隨機標示4月1日或4月2日其中一日；東京以外的券型可互用。該頁直連今次回傳404，故全國路線只記為官方索引內容，不能宣稱其他各站都已舉行。

AKB48官方3月26日東京詳細公告可直接讀取：4月1、2日均預定在よみうりランド オープンシアターEAST舉行；9:00派隨機號碼整理券、11:30開始，另付200円園區入場費，交通與住宿由來客自付。參加券每張可握手一組、每組兩名，分組當天公布。若人數遠超預期，迷你live及談話部分可能限制入場。公告亦明確禁止會場周邊前夜及清晨排隊，並提及不同地方自治體對18歲以下夜間外出的規定；這是地域條件，不能抽象成所有地方同一法例。

4月1日活動由同期《マイナビニュース》及《WEBザテレビジョン》事後報道確認舉行。Mynavi的圖片說明與報道列12名出演成員：板野友美、大島優子、柏木由紀、北原里英、小嶋陽菜、篠田麻里子、高城亜樹、高橋みなみ、前田敦子、宮崎美穂、宮澤佐江、渡辺麻友。Mynavi還記高橋、前田、高城、北原、柏木、板野六名實際高中畢業成員在同一活動獲祝福；這是群體活動中的一個共同題材，不拆成額外成員topic，也不由新聞推斷玩家年齡或校園反應。

《WEBザテレビジョン》把現場三曲列為《桜の栞》《言い訳Maybe》《RIVER》，Mynavi報道其中一次把RIVER拼作「REVER」，保留轉錄差異，不把錯字當另一首歌。規模數字亦不能合併：Mynavi說「約8,000人」觀眾，ザテレビジョン說與「1万人以上」粉絲握手；計數方法、是否為同一口徑及獨立人數均未知，沒有官方驗票數可調和。不能把它們轉成入場率、握手機率或人氣值。

## 原創遭遇方向（未實作）

- 東京玩家抽到4月1日或2日其中一日後，要看平日課業、輪班、照顧責任及交通時間能否配合；另一日的東京活動不能當作自由替代。也可以不買、不請假、錯過，後來從報道認識歌曲。
- 非東京玩家看到官方索引列出的本地路線時，若持有適用參加券，可按當地活動規則再作安排；路線只是公告，不保證每站完成或當地玩家都能負擔交通。
- 特別在意《桜の栞》的畢業季意象、或Type A《遠距離ポスター》／Type B《Choose me!》不同曲目的角色，可能產生不同接觸點；既有產品頁不構成購買建議，也不保證抽券或入場。
- 4月2日高橋みなみ與小嶋陽菜「14時過後才預定參加握手」只屬官方事前安排；本批沒有足夠事後資料確認實際到場時間。不能讓玩家按錯誤時段作出必然結果。
- 成員對粉絲的私下好感、任何玩家本人入場或握手，以及活動對全日本／海外的普遍影響，都沒有被史料證明。

## 成員年度索引與驗收

同期報道具名十二位共享活動成員；同一活動的歌曲、握手、畢業祝福及新聞人數只算各人一個2010 topic。名單按唯一canonical identity連結，包括渡辺麻友既有候選身份及篠田麻里子1.5期標籤，沒有另造人員列。十二人全已有2010來源人年，不新增身份、人年、履歷日期或日期事實。

- 新增4來源AKB15-S1378–S1381、4主張AKB15-C1384–C1387、1團體活動事件、12筆共享成員topic；0新人年／身份／履歷日期／日期事實。
- H321基線1,376來源／1,383主張／1,073事件／3,992成員候選、989已核人年、2,586日期事實；H322套用後預期1,380／1,387／1,074／4,004、989、2,586，完整分母仍unknown。
- 預期matrix 310列／309檢查／293 gap／16 partial／1 reference／0 full；指定研究validator預期324/324，最終結果待執行後同步。
- H322為research-only；未修改runtime、存檔、replay或凍結0.11。來源與所有玩家路徑、購買、旅行、入場、觀看及感受都保持分層。

## 來源

- [AKB48官方2010-02-05全國場次索引摘錄（原詳頁404）](https://www.akb48.co.jp/news/detailpage/5819)
- [AKB48官方2010-03-26東京詳細公告（直接讀取）](https://www.akb48.co.jp/news/detailpage/5717)
- [Mynavi 2010-04-02同期報道](https://news.mynavi.jp/article/20100402-a020/)
- [WEBザテレビジョン 2010-04-05同期報道](https://thetv.jp/news/detail/13841/)
- 既有唱片目錄：[Type A](https://www.akb48.co.jp/about/discography/detail_cd/media_id-32/)、[Type B](https://www.akb48.co.jp/about/discography/detail_cd/media_id-32/po-2/)。
`;

write('sources', sources); write('claims', claims); write('events', events); write('memberEvents', memberEvents);
write('coverage', coverage); write('matrix', matrix); write('summary', summary);
writeFileSync(path.resolve(root, files.report), report, 'utf8');
console.log(JSON.stringify({ ids, counts: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }, backupDir }, null, 2));
