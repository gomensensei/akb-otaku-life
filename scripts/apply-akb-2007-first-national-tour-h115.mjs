import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const appendUnique = (array, values) => [...new Set([...(array ?? []), ...values])];
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(label + ' ' + row.id + ' exists but differs; inspect before applying');
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(dataRoot + '/sources.json');
const claims = read(dataRoot + '/claims.json');
const events = read(dataRoot + '/events.json');
const memberEvents = read(dataRoot + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const batchSources = [
  {
    id: 'AKB15-S639',
    title: 'AKB48 Official Blog「最終公演」：首次全國巡演預告、六個預定日期與柱の会先行',
    url: 'https://ameblo.jp/akihabara48/entry-10022464074.html',
    published_at: null,
    publication_date_status: 'The directly opened post is a year-end 2006 notice; the article body and current page do not expose a precise publication timestamp.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_primary_announcement_directly_opened',
    observed_via: 'Directly opened the AKB48 Official Blog post. It announces the group’s first nationwide tour for the following spring; lists planned dates for Tokyo, Aichi, Fukuoka and Osaka; gives a Fan Club advance application deadline of January 15 at 23:59, a four-ticket limit, and multiple-show applications. The post explicitly says opening/show times are planned. It does not give lottery odds, price, general-sale rules, or proof of each date’s completion.',
    content_sensitivity: 'Official ticket and tour announcement; preserve planned status and do not infer application eligibility details, results, or attendance',
    claims: ['AKB15-C631', 'AKB15-C637'],
  },
  {
    id: 'AKB15-S640',
    title: 'AKB48 Official Blog「今日は寒すぎます」：巡演候選池與拍攝工作衝突',
    url: 'https://ameblo.jp/akihabara48/entry-10023788640.html',
    published_at: '2007-01-19',
    publication_date_status: 'The AKB48 official January archive indexes this entry on January 19, 2007; the directly opened article body does not print a separate timestamp.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_primary_roster_plan_directly_opened',
    observed_via: 'Directly opened the official post and checked its January archive date. It lists 26 Team A/K names as the tour pool, says 20 would be selected to appear, and says per-show assignments would follow after filming schedules were known. It is a future roster pool, not a final 20-person cast or city-by-city attendance list.',
    content_sensitivity: 'Official future schedule and named work conflicts; do not treat the candidate pool as a completed performance roster',
    claims: ['AKB15-C632'],
  },
  {
    id: 'AKB15-S641',
    title: 'AKB48 Official Blog「ツアー参加メンバーのお知らせ」：愛知・福岡場次更動及梅田彩佳部分出演預告',
    url: 'https://ameblo.jp/akihabara48/entry-10026081460.html',
    published_at: '2007-02-19',
    publication_date_status: 'The official February archive indexes this post on February 19, 2007; the directly opened article body does not print a separate timestamp.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_primary_schedule_update_directly_opened',
    observed_via: 'Directly opened the official post through the AKB48 February archive. It says Oshima Yuko and Akimoto Sayaka had film-shooting work for the Aichi/Fukuoka performances; Team B members identified only as Kashiwagi and Inoue would appear instead; and Umeda, then recovering from a leg injury, was scheduled for part of the Fukuoka performance. This is an advance schedule notice, not proof of completed attendance or a full cast.',
    content_sensitivity: 'Brief public health and work-schedule notice; retain only the wording needed to explain the announced partial appearance, with no diagnosis or injury spectacle',
    claims: ['AKB15-C633'],
  },
  {
    id: 'AKB15-S642',
    title: 'livedoor：AKB48首次全國巡演東京場開幕的同期現場報道',
    url: 'https://news.livedoor.com/article/detail/3069225/',
    published_at: '2007-03-12T05:00:00+09:00',
    publication_date_status: 'The directly opened contemporary report is timestamped March 12, 2007 at 05:00 JST and describes the March 10–11 Tokyo performances.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_media_live_report_directly_opened',
    observed_via: 'Directly opened the report. It describes the March 10 Tokyo opening and March 11 two-show day; calls the wider run four cities and seven performances; reports 33 Team A/K performers, about 2,000 attendees at each Tokyo show, 29 songs, post-show handshakes, and a March 11 afternoon first video showing for 「軽蔑していた愛情」. These are one report’s counts and descriptions, not official capacity, a complete named cast, or universal audience reactions.',
    content_sensitivity: 'Contemporary event coverage; attribute attendance and count estimates to the report and do not reproduce lyrics or infer access guarantees',
    claims: ['AKB15-C634', 'AKB15-C635', 'AKB15-C637'],
  },
  {
    id: 'AKB15-S643',
    title: 'AKB48 Official Blog「春のちょこっとだけ全国ツアーを終えて」：大阪後的個人回憶',
    url: 'https://ameblo.jp/akihabara48/entry-10029834848.html',
    published_at: null,
    publication_date_status: 'The directly opened post is an after-tour April 2007 reflection; the page body does not expose a precise publication timestamp.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_staff_retrospective_directly_opened',
    observed_via: 'Directly opened the AKB48 Official Blog tour reflection. The author says the tour had ended and recounts one friend, who had not visited the AKB48 Theater since the previous January, attending the Osaka show and crying after the encore 「桜の花びらたち」. This is one staff member’s account of one friend, not a named fan, an audience survey, or a general response.',
    content_sensitivity: 'Attributed account of one unnamed friend’s public concert response; paraphrase and do not generalize or identify the person',
    claims: ['AKB15-C636'],
  },
];

const batchClaims = [
  {
    id: 'AKB15-C631',
    claim: 'AKB48 Official Blog年末文章預告翌年春季舉行首次全國巡演，列東京厚生年金会館（3月10、11日）、愛知厚生年金会館（3月17日）、福岡国際会議場（3月18日）及NHK大阪ホール（3月31日、4月1日）六個預定日期；同文列柱の会先行登記截止翌年1月15日23:59、每次最多4張及可申請多場。時段標明為預定，票價、一般發售、中選率與完成狀態未由此公告證明。',
    source_ids: ['AKB15-S639'],
    event_date: '2007-03-10/2007-04-01',
    known_since: '2006-12',
    date_precision: 'The official notice is a year-end 2006 post with no precise displayed timestamp; each listed 2007 venue date is a planned schedule.',
    verification_status: 'official advance schedule and FC application window directly accessed; show times marked planned and outcome unknown',
    scope: 'Treat this as the first announced itinerary, not proof of admission, a won lottery, public sale, or that every planned show occurred exactly as listed.',
  },
  {
    id: 'AKB15-C632',
    claim: 'AKB48 Official Blog於2007-01-19列出Team A、Team K合計26名巡演候選，說明只會從中選出20名出演，逐場分配要待拍攝工作時間表確定後再公布。候選池不是最終20人名單，也不能把名單中的每人寫成已出席全程。',
    source_ids: ['AKB15-S640'],
    event_date: '2007-03-10/2007-04-01',
    known_since: '2007-01-19',
    date_precision: 'The official January archive indexes the planning notice on January 19; the listed tour dates remain future plans at that point.',
    verification_status: 'direct official roster-pool announcement; only the planned pool size and selection process are supported',
    scope: 'Use scheduling work as a condition on future member availability; do not infer the complete selected cast or player access to any member.',
  },
  {
    id: 'AKB15-C633',
    claim: '2007-02-19的AKB48官方公告更新愛知、福岡巡演安排：大島優子、秋元才加因電影拍攝工作安排，由Team B的柏木、井上出演；梅田彩佳正因腳部受傷療養，預定在福岡公演部分出演。公告只記預定變更，不證實最終出席；「井上」依原公告保留姓氏，不補全名或推個人關係。',
    source_ids: ['AKB15-S641'],
    event_date: '2007-03-17/2007-03-18',
    known_since: '2007-02-19',
    date_precision: 'The update is indexed by the official February archive on February 19; it concerns the planned March 17–18 shows.',
    verification_status: 'official advance schedule change; the film conflict and partial-appearance plan are documented, completed attendance is not',
    scope: 'Retain the brief injury statement only as a schedule constraint. Do not add medical details, blame, a guaranteed appearance, or a recovery outcome.',
  },
  {
    id: 'AKB15-C634',
    claim: 'livedoor於2007-03-12的東京開幕報道稱，3月10日有一場、3月11日有兩場東京演出，並把巡演概述為四城市七場；文章另報33名Team A/K成員及每場約2,000名觀眾、全29曲和演後握手。人數及場數按該篇同期報道保留，不當成官方容量、完整逐場名單或所有人可參加的規則。',
    source_ids: ['AKB15-S642'],
    event_date: '2007-03-10/2007-03-11',
    known_since: '2007-03-12',
    date_precision: 'The directly accessed report is timestamped March 12 and describes the prior March 10–11 Tokyo events.',
    verification_status: 'one contemporaneous media report for Tokyo opening, song count, attendance estimates, and post-show activity',
    scope: 'Do not convert the reported attendance estimate to venue capacity, a ticket draw probability, or universal access.',
  },
  {
    id: 'AKB15-C635',
    claim: '同一篇livedoor同期報道稱，2007-03-11東京午場首次公開播放預定4月18日發售的「軽蔑していた愛情」音樂錄影帶，並描述16名選拔成員演出。這是該篇報道所述的當日安排；不表示每名巡演觀眾均看見、玩家在場或其他場次有相同內容。',
    source_ids: ['AKB15-S642'],
    event_date: '2007-03-11',
    known_since: '2007-03-12',
    date_precision: 'A next-day report dates this preview to the March 11 Tokyo afternoon performance.',
    verification_status: 'one contemporaneous report of a dated new-single video preview and named selection size',
    scope: 'Use the new song/video as optional information exposure, not a mandatory encounter, purchase gate, or guaranteed fan-interest increase.',
  },
  {
    id: 'AKB15-C636',
    claim: 'AKB48 Official Blog的巡演後記稱巡演已結束，並由文章作者轉述一位朋友在大阪場聽到安可後「桜の花びらたち」時哭泣；作者說這位朋友自上一年1月後少有到劇場。這是單一匿名朋友的媒體接觸與個人反應，不代表所有觀眾或新飯。',
    source_ids: ['AKB15-S643'],
    event_date: '2007-03-31/2007-04-01',
    known_since: '2007-04',
    date_precision: 'The post is an April 2007 after-tour reflection; it does not display a precise timestamp or identify the friend.',
    verification_status: 'official staff retrospective confirms the tour had ended and reports one unnamed friend’s reaction',
    scope: 'A lapsed or occasional attendee returning for a nearby show can be one fictional player path; the source describes only one anonymous person.',
  },
  {
    id: 'AKB15-C637',
    claim: 'Sony Music官方DVD檔案列巡演東京公演DVD於2007-07-18發售、定價5,800円另加稅，並描述收錄東京演出及場間移動影像。其產品文案寫巡演由3月9日開始、四場地六公演；2006年官方預告列3月10日起六個日期，livedoor同期報道則稱3月10日開幕、四城市七場。起始日期與總場數的口徑差異未解，不把DVD說法倒灌成2007年玩家當時所知。',
    source_ids: ['AKB15-S01', 'AKB15-S20', 'AKB15-S642', 'AKB15-S639'],
    event_date: '2007-07-18',
    known_since: '2007-07-18',
    date_precision: 'The label catalogue lists a July 18 DVD release; its later product copy gives a tour start/count that conflicts with the year-end official planned dates and a contemporary report.',
    verification_status: 'official label product record plus earlier official plan and contemporary report; March 9/10 and six/seven show descriptions remain unreconciled',
    scope: 'The DVD is an optional later-viewing route; current stock, rental, overseas availability, purchase, and player viewing are unknown.',
  },
];

const announcementEvent = {
  id: 'akb-2006-first-national-tour-advance-announcement',
  generation: null,
  group_relation: 'AKB48 first announced tour beyond its Tokyo theater base; named venues include Tokyo, Aichi, Fukuoka, and Osaka',
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-12',
  known_since: '2006-12',
  kind: 'first_national_tour_fc_advance_announcement',
  source_ids: ['AKB15-S639'],
  claim_ids: ['AKB15-C631'],
  verification_status: 'official year-end announcement directly accessed; article timestamp unavailable and all 2007 venue times were marked planned',
  actual_attendance: 'This record is the public announcement and planned FC application window, not a concert or a ticket result.',
  playability: 'research_only; a player may notice the first tour announcement, compare nearby and distant venues, apply through the reported FC route if independently eligible, wait for coverage, or continue other interests; no entry or attendance is guaranteed.',
  scope_note: 'Keep the year-end announcement separate from the January candidate pool, February city-specific changes, completed Tokyo reporting, and later DVD. Lottery odds, ticket cost, general sale, exact article timestamp, and individual fan access remain unknown.',
  related_event_ids: ['akb-2007-first-national-tour-roster-pool-and-schedule-adjustment', 'akb-first-nationwide-tour-2007'],
};

const rosterEvent = {
  id: 'akb-2007-first-national-tour-roster-pool-and-schedule-adjustment',
  generation: null,
  group_relation: 'AKB48 Team A/K touring plans with Team B substitutions reported for Aichi and Fukuoka',
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-01-19/2007-02-19',
  known_since: '2007-02-19',
  kind: 'first_national_tour_roster_pool_and_city_schedule_adjustment',
  source_ids: ['AKB15-S640', 'AKB15-S641'],
  claim_ids: ['AKB15-C632', 'AKB15-C633'],
  verification_status: 'official future roster pool and later city-specific schedule update; full selected roster and completed performance attendance remain unknown',
  actual_attendance: 'The January post describes 26 candidates and a 20-person plan; the February post gives select Aichi/Fukuoka updates, not the final cast for every venue.',
  playability: 'research_only; a player tracking a named member may see work schedules and recovery affect a planned local appearance, but can choose another date, wait for confirmed reporting, or skip; no member appearance or personal response is guaranteed.',
  scope_note: 'Keep planned availability distinct from attendance. Do not treat the 26-name pool as the final 20, expand 「井上」 beyond the source spelling, infer a full city roster, or dramatize Umeda Ayaka’s brief public injury note.',
  related_event_ids: ['akb-2006-first-national-tour-advance-announcement', 'akb-first-nationwide-tour-2007'],
};

const sourceAdditions = batchSources.map((row) => addExact(sources, row, 'source'));
for (const row of batchClaims) addExact(claims, row, 'claim');
addExact(events, announcementEvent, 'group event');
addExact(events, rosterEvent, 'group event');

for (const id of ['AKB15-S01', 'AKB15-S20']) {
  const source = sources.find((row) => row.id === id);
  if (!source) throw new Error('Missing existing first-tour source ' + id);
  source.claims = appendUnique(source.claims, ['AKB15-C637']);
}

const tour = events.find((row) => row.id === 'akb-first-nationwide-tour-2007');
const dvd = events.find((row) => row.id === 'akb-first-tour-dvd-2007');
if (!tour || !dvd) throw new Error('Missing existing first-tour performance or DVD event; do not add duplicates');
tour.source_ids = appendUnique(tour.source_ids, ['AKB15-S639', 'AKB15-S642', 'AKB15-S643']);
tour.claim_ids = appendUnique(tour.claim_ids, ['AKB15-C29', 'AKB15-C634', 'AKB15-C635', 'AKB15-C636', 'AKB15-C637']);
tour.actual_attendance = 'The March 12 contemporary report describes completed March 10–11 Tokyo shows and says the wider run had four cities/seven performances; the official April post says the tour had ended. Venue-by-venue attendance and the count conflict with Sony’s later six-show product copy are not resolved.';
tour.playability = 'research_only; city, school/work schedule, ticket access, announced member changes, later reporting, and optional DVD viewing form unimplemented encounter paths; no player attendance or branch has been tested.';
tour.scope_note = 'The original official schedule, contemporary tour-opening report, April staff reflection, and Sony product page use different levels and dates. Preserve March 9 versus March 10 and six versus seven show wording; do not infer a full cast, ticket odds, completed attendance at every listed date, or universal fan response.';
tour.related_event_ids = appendUnique(tour.related_event_ids, [announcementEvent.id, rosterEvent.id, dvd.id]);

dvd.source_ids = appendUnique(dvd.source_ids, ['AKB15-S639', 'AKB15-S642']);
dvd.claim_ids = appendUnique(dvd.claim_ids, ['AKB15-C637']);
dvd.playability = 'research_only; optional later recap candidate from an official DVD catalogue, not an implemented purchase or viewing branch.';
dvd.scope_note = 'Sony lists the Tokyo recording, a between-venues road movie, July 18, 2007 release and ¥5,800 plus tax. Its March 9/six-performance copy conflicts with the contemporaneous March 10/seven-performance description; availability, rental, shipment, and player purchase are unknown.';
dvd.related_event_ids = appendUnique(dvd.related_event_ids, [tour.id]);

if (memberEvents.some((row) => row.id.startsWith('akb15-member-h115-'))) throw new Error('Unexpected H115 member-event rows; this batch is group/schedule research only');
if (coverage.counts.known_verified_member_year_records !== 522) throw new Error('H115 must not change verified member-year counts');

const matrixRow = {
  id: 'H115',
  subject: '2006年末預告、2007年AKB48首個全國巡演與地域／工作班表分流',
  year_range: '2006-2007',
  claim_ids: batchClaims.map((row) => row.id),
  claim_source: dataRoot + '/claims.json',
  research_status: 'Expanded existing first-tour and DVD records with the official year-end itinerary and FC window, January 26-person candidate pool/20-person plan, February film-work substitutions and Umeda Ayaka partial Fukuoka schedule, March Tokyo live-report detail, one official staff account of a friend returning to Osaka, and the July Sony DVD. Sources disagree on March 9/10 and six/seven shows; no full final cast or per-show ticket outcomes are inferred.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep public tour announcement, roster-pool and city-specific updates, Tokyo live report, April personal reflection, and July DVD knowledge at separate dates. Let local distance, school/work shifts, family budget, member availability, ticket application and later media exposure create alternatives. Retain free/no-application, miss, wait, no interest, and optional delayed viewing paths. Do not convert one friend’s tears into a general fan reaction, present planned appearances as completed, or reconcile the six/seven and March 9/10 discrepancies without evidence. Research-only; no runtime/save/replay proof.',
  evidence: [
    ...batchSources.map((row) => dataRoot + '/sources.json#' + row.id),
    ...batchClaims.map((row) => dataRoot + '/claims.json#' + row.id),
    dataRoot + '/events.json#' + announcementEvent.id,
    dataRoot + '/events.json#' + rosterEvent.id,
    dataRoot + '/events.json#akb-first-nationwide-tour-2007',
    dataRoot + '/events.json#akb-first-tour-dvd-2007',
    'docs/research/akb-2007-first-national-tour-h115.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds five sources, seven claims, and two distinct announcement/schedule group events; enriches the existing 2007 tour and DVD events. Adds zero member-event rows or member-years. The 26-name candidate pool, 20-person planned selection, and city changes do not establish a complete final cast. All player paths remain research-only.',
};
addExact(matrix.rows, matrixRow, 'history matrix row');
matrix.date = '2026-10-27';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;

const reportPath = resolve(root, 'docs/research/akb-2007-first-national-tour-h115.md');
const report = `# 2006–2007年：AKB48首個全國巡演的預售、名單變動與地方接觸

更新：2026-10-27。狀態：直接查看AKB48官方Blog、livedoor同期報道及Sony Music官方DVD檔案；史實增補research-only，沒有接入runtime或做存檔／browser驗收。

## 查證時間線

| 時間 | 可核內容 | 知識日期與界線 |
|---|---|---|
| 2006年末 | AKB48官方Blog預告翌年春季首個全國巡演，列東京、愛知、福岡、大阪六個預定日期；柱の会先行登記至1月15日23:59、每次最多4張並可申請多場。 | 文章沒有顯示精確發布時間；開場時間明言為預定。沒有票價、中選率、一般售票、個人資格或入場結果。 |
| 2007-01-19 | 官方Blog列出26名Team A/K巡演候選，預計選20人，逐場安排等拍攝日程確認後再公布。 | 是候選池及選人計畫，不是最後20人完整名單或各地出勤名冊。工作安排會改變成員可用日期。 |
| 2007-02-19 | 官方更新愛知、福岡場次：大島優子、秋元才加有電影拍攝工作，由Team B「柏木」「井上」出演；梅田彩佳正因腳部受傷療養，預定在福岡部分出演。 | 這是事前安排，並非最終出席證明；「井上」依來源保留姓氏。梅田的健康描述僅保留官方公告所需內容，不延伸診斷或受傷細節。 |
| 2007-03-10／11 | livedoor於3月12日報道東京場已開幕：10日一場、11日兩場；文章稱每場約2,000人、33名Team A/K成員、29曲及演後握手。 | 人數為單篇媒體報道口徑，不是官方容量或所有人的入場規則。沒有完整33人名單。 |
| 2007-03-11 | 同篇報道稱，東京午場首次公開播放預定4月18日推出的「軽蔑していた愛情」MV，並列該曲16名選拔。 | 可成為現場看見、其後從報道得知或完全錯過的不同路徑；不保證玩家在場或每個地區同步接觸。 |
| 2007年4月 | 官方巡演後記稱巡演已結束，並轉述一位自上一年1月後少有去劇場的朋友在大阪場聽到安可曲「桜の花びらたち」後哭泣。 | 只是一位匿名朋友的個人反應，不代表大阪觀眾、所有回坑者或全體粉絲。 |
| 2007-07-18 | Sony Music官方檔案列東京公演DVD發售，5,800円另加稅，包含東京演出與會場間移動影像。 | 產品文案說巡演3月9日開始、四場地六公演；官方年末預告以3月10日為首個日期，livedoor同期報道則稱3月10日開幕、四城市七場。起始日期與場數差異未解。DVD只是可選後看路徑，不保證現今有貨、借到或海外寄送。 |

## 可寫成遊戲遭遇的因果線（未實作）

- **家附近只有一站，想看的人卻在別站**：東京、愛知、福岡、大阪的路線令交通、住宿、上課／輪班、家庭責任和預算改變選擇。玩家可申請柱の会先行、等候後續售票資訊、只看本地報道、留在劇場支持，或完全不追；公告的四張上限不等於必須買票或抽中。
- **候選名單會改**：初始26名候選中只預計選20名，逐場安排還待拍攝時間表。後續的電影工作和Team B代演消息，讓玩家可能調整原本的遠征計畫，也可能根本沒追名單。不能把26人寫成每場演出者。
- **身體狀態只影響已公告的工作安排**：梅田彩佳的官方簡短說明只支持她預定在福岡部分出演。遊戲可讓角色收到變更消息、改看其他內容或略過，不把傷勢變成奇觀或獎勵。
- **新歌可以先在演唱會、後來在街上或報道遇到**：「軽蔑していた愛情」MV被報道於東京午場首次播放，發售日期另有來源。遠地學生、忙碌上班族和現場觀眾不必有同一接觸時間；沒有自動粉絲度或推し忠誠增長。
- **回坑不等於全場共識**：官方Blog作者描述一位低頻到訪的朋友在大阪聽到「桜の花びらたち」後哭泣。可以改寫成某位虛構玩家多年後重看早期舞台、某位同伴只在附近場次回來，也可以無感、只記得新曲或選擇其他興趣。原文不代表所有觀眾。
- **DVD是可選延後記憶**：2007年官方DVD可以讓後來才入坑的人看東京公演與路途影像，但年代、所在地、售價、供應與玩家選擇都要符合角色當時條件。不得用購買當作成功標準。

## 矩陣處理與限制

H115新增5個來源、7條claim及2個群體公告／班表事件；補強既有「AKB48首次全國巡演」與DVD事件，沒有新增member-event列或人年。候選26人和預計20人不視為完成cast；兩位Team B替代者只照來源寫姓氏。人數、票路、每場完成狀態與觀眾反應均依來源層級呈現。

票價與中選率、一般售票、完整城市cast、實際逐場人數／握手資格、梅田最終出場時間、DVD庫存／租借／海外寄送，以及3月9／10日和六／七場差異仍未知。所有遭遇為research-only，沒有runtime／存檔／replay／browser驗收。

## 來源

- [AKB48 Official Blog：「最終公演」與巡演預告](https://ameblo.jp/akihabara48/entry-10022464074.html)
- [AKB48 Official Blog：「今日は寒すぎます」與26人候選池](https://ameblo.jp/akihabara48/entry-10023788640.html)
- [AKB48 Official Blog：巡演成員安排更新](https://ameblo.jp/akihabara48/entry-10026081460.html)
- [livedoor：東京開幕同期現場報道](https://news.livedoor.com/article/detail/3069225/)
- [AKB48 Official Blog：巡演後記](https://ameblo.jp/akihabara48/entry-10029834848.html)
- [Sony Music：2007年東京公演DVD檔案](https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFBL-7102)
`;
if (existsSync(reportPath)) {
  if (readFileSync(reportPath, 'utf8') !== report) throw new Error('H115 report exists with different contents; review rather than overwrite');
} else {
  writeFileSync(reportPath, report, 'utf8');
}

for (const [path, value] of [
  [dataRoot + '/sources.json', sources],
  [dataRoot + '/claims.json', claims],
  [dataRoot + '/events.json', events],
  ['config/qa/history-interaction-matrix.json', matrix],
]) write(path, value);

console.log(JSON.stringify({
  batch: 'H115',
  sources_added: batchSources.length,
  claims_added: batchClaims.length,
  group_events_added: 2,
  existing_group_events_enriched: 2,
  member_event_rows_added: 0,
  new_member_years: 0,
  member_year_records: coverage.counts.known_verified_member_year_records,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_events: memberEvents.length },
  matrix: matrix.counts,
}));
