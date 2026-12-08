import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S500',
    title: 'ORICON同期報道：RIVER発売初日デイリー1位・8.8万枚',
    url: 'https://www.oricon.co.jp/news/70000/',
    published_at: '2009-10-22T11:00:00+09:00',
    publication_date_status: 'The ORICON page displays 2009-10-22 11:00 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_chart_report',
    observed_via: 'ORICON reports 「RIVER」 sold 88,000 copies on its release day and debuted at No. 1 on the 10/20-dated daily singles chart. This is a daily chart result, not the weekly chart milestone.',
    content_sensitivity: 'chart_metric_scope_must_remain_daily; reported_sales_not_shipments_or_unique_buyers',
    claims: ['AKB15-C485'],
  },
  {
    id: 'AKB15-S501',
    title: 'ORICON同期報道：AKB48首張週間單曲冠軍《RIVER》',
    url: 'https://www.oricon.co.jp/news/70103/',
    published_at: '2009-10-27T05:00:00+09:00',
    publication_date_status: 'The ORICON page displays 2009-10-27 05:00 JST and identifies 「RIVER」 as released on 2009-10-21.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_chart_report',
    observed_via: 'ORICON reports 179,000 first-week sales and the No. 1 position on the 11/2-dated weekly singles chart; it calls this AKB48’s first singles-chart No. 1. It compares the first-week figure with the previous 「涙サプライズ!」 cumulative 144,000 after 18 weeks. These are reported sales figures, not unique listeners or proof of fandom.',
    content_sensitivity: 'weekly_chart_and_first_week_metric; report_date_distinct_from_chart_week; no_buyer_count_inference',
    claims: ['AKB15-C485', 'AKB15-C486'],
  },
  {
    id: 'AKB15-S502',
    title: 'スポニチ同期報道：RIVER初週首位とよみうりランド発売記念握手会',
    url: 'https://www.sponichi.co.jp/entertainment/news/2009/10/27/kiji/K20091027Z00000200.html',
    published_at: '2009-10-27T10:41:00+09:00',
    publication_date_status: 'The page displays 2009-10-27 10:41.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_chart_and_event_report',
    observed_via: 'Sponichi reports that 「RIVER」 was No. 1 on the 11/2-dated ORICON weekly singles chart, described as AKB48’s first since debut, and says 8,000 fans attended a release handshake event at Yomiuri Land on October 25. The article does not specify entry eligibility, individual attendance, ticket rules, or whether the 8,000 figure counts distinct people under a formal methodology.',
    content_sensitivity: 'press_reported_event_and_attendance_figure; access_rules_and_counting_method_unknown',
    claims: ['AKB15-C486', 'AKB15-C487'],
  },
];

const claims = [
  {
    id: 'AKB15-C485',
    claim: '《RIVER》於2009-10-21發售；ORICON 2009-10-22報道其在發售初日售出8.8萬枚並取得10月20日付デイリーシングルランキング初登場第1位。初日／日榜不能與翌週週榜首位混為同一紀錄。',
    source_ids: ['AKB15-S500', 'AKB15-S501'],
    event_date: '2009-10-21',
    known_since: '2009-10-22',
    date_precision: 'Release date is explicitly given by ORICON as 2009-10-21; daily result was published 2009-10-22.',
    verification_status: 'Contemporaneous ORICON report; daily-chart date and release day preserved as separately labelled fields.',
    scope: 'Reported sales are not shipments, unique purchasers, listeners, or proof of any individual fan’s purchase.',
  },
  {
    id: 'AKB15-C486',
    claim: 'ORICON於2009-10-27報道《RIVER》以17.9萬枚初動登上11月2日付週間シングルランキング第1位，並稱這是AKB48首次取得單曲週榜首位。該數值是報道所稱首週銷量，非累積總銷量、出貨量、獨立購買人數或現場觀眾數。',
    source_ids: ['AKB15-S501', 'AKB15-S502'],
    event_date: '2009-11-02',
    known_since: '2009-10-27',
    date_precision: 'The ranking is labelled 11/2; the result became knowable from the 2009-10-27 contemporaneous reports.',
    verification_status: 'Two contemporaneous national press reports agree on the first weekly No. 1; ORICON provides the first-week figure.',
    scope: 'Do not backdate knowledge of the completed weekly ranking to the release day or to earlier fan interactions.',
  },
  {
    id: 'AKB15-C487',
    claim: 'スポニチ於2009-10-27回報稱，10月25日よみうりランド的《RIVER》發售記念握手會有8,000名粉絲到場。本文只保留媒體所報日期與人數；入場資格、售票／抽選規則、個人出席與人數統計口徑未由此文確認。',
    source_ids: ['AKB15-S502'],
    event_date: '2009-10-25',
    known_since: '2009-10-27',
    date_precision: 'Event date is reported as October 25 in a 2009-10-27 article.',
    verification_status: 'Single contemporaneous newspaper report; event access terms and counting methodology remain unknown.',
    scope: 'The reported turnout is not a probability, sales conversion rate, or evidence that any particular character could enter.',
  },
];

const events = [
  {
    id: 'akb-2009-river-release-day-daily-chart', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-10-21', known_since: '2009-10-22', kind: 'river_release_day_daily_chart_first_place',
    source_ids: ['AKB15-S500'], claim_ids: ['AKB15-C485'],
    verification_status: 'Contemporaneous ORICON report: release-day reported sales 88,000 and first place on the 10/20-dated daily singles chart.',
    actual_attendance: 'not_applicable; chart result, not a live event.',
    playability: 'research_only; may surface through accessible music news, a shop display or a personal listening path only when those channels are established for the character.',
    scope_note: 'Do not infer weekly No. 1 on release day, actual access to the report, or that buying the single is required.',
  },
  {
    id: 'akb-2009-river-yomiuriland-release-handshake-event', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-10-25', known_since: '2009-10-27', kind: 'river_release_event_at_yomiuriland_reported_turnout',
    source_ids: ['AKB15-S502'], claim_ids: ['AKB15-C487'],
    verification_status: 'Sponichi’s October 27 report retrospectively places the release handshake event at Yomiuri Land on October 25 and reports 8,000 attendees; access conditions and count method are not provided.',
    actual_attendance: 'reported by contemporaneous press; individual character attendance remains unknown.',
    playability: 'research_only; as an October 27 news item it can become a local or delayed story, subject to the character’s region, time, age, money and plausible information channels.',
    scope_note: 'Do not present the event as open-entry or claim a ticket/CD entitlement. The source supplies no eligibility or ticket mechanics.',
  },
  {
    id: 'akb-2009-river-first-weekly-single-no1', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-11-02', known_since: '2009-10-27', kind: 'first_akb48_weekly_singles_chart_no1_river',
    source_ids: ['AKB15-S501', 'AKB15-S502'], claim_ids: ['AKB15-C486'],
    verification_status: 'ORICON and Sponichi reports dated October 27 identify 「RIVER」 as AKB48’s first weekly singles-chart No. 1 on the 11/2-labelled chart; ORICON reports 179,000 first-week sales.',
    actual_attendance: 'not_applicable; a chart milestone, not a concert or fan-vote result.',
    playability: 'research_only; this is a dated media / conversation encounter, not an automatic increase to affection, loyalty or spending.',
    scope_note: 'The player may hear the news, discuss chart meanings, ignore rankings, be at work, or discover the milestone later. The achievement does not prove nationwide consensus.',
  },
];

write(`${pack}/sources.json`, upsert(read(`${pack}/sources.json`), sources));
write(`${pack}/claims.json`, upsert(read(`${pack}/claims.json`), claims));
write(`${pack}/events.json`, upsert(read(`${pack}/events.json`), events));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H74',
  title: '2009《RIVER》發售、初日榜、首次週榜首位與握手活動報道',
  year_range: '2009',
  claim_ids: ['AKB15-C485', 'AKB15-C486', 'AKB15-C487'],
  research_status: 'Contemporaneous ORICON reporting separates release-day daily-chart No. 1 and 88,000 reported sales from the later first weekly singles-chart No. 1 (179,000 reported first-week sales). Sponichi reports an Oct 25 Yomiuri Land release handshake event and 8,000 attendees; access and count methodology remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '分開2009-10-21發售、10-22可知的初日／日榜、10-25已發生但10-27才由報道得知的よみうりランド握手會，以及10-27可知的11月2日付週榜首位。17.9萬是ORICON報道首週銷量，不是獨立買家、出貨量或粉絲人數；8.8萬是初日報道數。Sponichi所報8,000到場不等於玩家可入場、抽選率或有CD即可參加，規則和統計口徑未知。原創遭遇可由玩家已聽過歌曲／看到可及新聞後展開：收藏排名、同學／同事談論、忙於輪班而翌日才讀到、只聽歌不追榜、無感、或因首冠而首次注意團名；選擇不花錢、不必增加推し參數，不推出全國共同情緒。現有媒體沒有支持逐縣曝光、海外當週可及性或具名成員對此榜單的特定個人故事，不補成員年度topic。全部research-only，未接runtime。',
  evidence: [`${pack}/sources.json#AKB15-S500`, `${pack}/sources.json#AKB15-S501`, `${pack}/sources.json#AKB15-S502`, 'docs/research/akb-2009-river-first-weekly-no1.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Three group-level dated records; no new member event candidate and no runtime change.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'complete' && row.runtime_verified === true).length;
write(matrixPath, matrix);

const summary = read('output/r15-summary.json');
summary.implementation.source_count = read(`${pack}/sources.json`).length;
summary.implementation.claim_count = read(`${pack}/claims.json`).length;
summary.implementation.early_group_event_research_rows = read(`${pack}/events.json`).length;
summary.implementation.history_matrix_rows = matrix.counts.rows;
summary.implementation.history_matrix_checks = matrix.counts.checks;
summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_gap = matrix.counts.gap;
summary.implementation.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.implementation.latest_batch = 'H74: 2009 RIVER release-day chart, first weekly No. 1, and contemporaneous report of the Yomiuri Land release event; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
Object.assign(summary.implementation, {
  research_batch_h74_sources_added: 3,
  research_batch_h74_claims_added: 3,
  research_batch_h74_group_events_added: 3,
  research_batch_h74_member_candidates_added: 0,
  research_batch_h74_runtime_changed: false,
});
write('output/r15-summary.json', summary);

console.log(JSON.stringify({
  h74: { sourcesAdded: sources.length, claimsAdded: claims.length, groupEventsAdded: events.length, memberCandidatesAdded: 0 },
  totals: { sources: summary.implementation.source_count, claims: summary.implementation.claim_count, groupEvents: summary.implementation.early_group_event_research_rows, memberCandidates: summary.implementation.early_member_event_candidates, counted: summary.implementation.early_member_event_candidates_counted },
  matrix: matrix.counts,
}, null, 2));
