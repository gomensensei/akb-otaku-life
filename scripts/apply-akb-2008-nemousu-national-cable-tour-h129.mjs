import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const summaryPath = 'output/r15-h129-apply-summary.json';
const previous = existsSync(resolve(root, summaryPath)) ? read(summaryPath) : null;
if (matrix.rows.some((row) => row.id === 'H129') !== Boolean(previous)) throw new Error('H129 matrix and apply summary disagree; inspect before applying');

const sourceRows = [
  {
    id: 'AKB15-S746',
    title: 'livedoor：AKB48 ネ申テレビ兩夜三日全國有線電視宣傳行腳同期報道',
    url: 'https://news.livedoor.com/article/detail/3795090/',
    published_at: '2008-08-27',
    publication_time: '12:20 as displayed on page; timezone not stated',
    source_level: 'B_contemporary_press_report_directly_opened',
    observed_via: '直接開啟2008年8月27日同期報道。正文以完成式描述四名成員兩夜三日走訪札幌、仙台、大阪、名古屋、広島、福岡、東京七城的九個有線電視台，提及グルメリポート及生番組出演；另列節目將在8月31日及9月7日1:00–1:30於CSファミリー劇場播出的時段。報道未分配個別成員到各站，亦未附實際播出確認。',
    claims: ['AKB15-C736', 'AKB15-C737'],
  },
  {
    id: 'AKB15-S747',
    title: 'ファミリー劇場：ネ申テレビSeason 1全國行腳前後篇官方目錄',
    url: 'https://www.fami-geki.com/nemousu/season/index.html?nemousu_season_id=2',
    published_at: null,
    publication_date_status: 'Current official season catalogue; original page publication date is not displayed.',
    source_level: 'A_official_programme_holder_episode_archive_directly_opened',
    observed_via: '直接開啟ファミリー劇場現行Season 1節目目錄。Vol.6及Vol.7列「2泊3日 全国行脚 方言でPRの旅」前後篇、七個城市及浦野一美、大島麻衣、佐藤由加理、野呂佳代四名參加者。頁面未列2008年逐集播出日期、各站對應成員、地方台名稱或服務可達範圍。',
    claims: ['AKB15-C738'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C736',
    claim: 'livedoor於2008-08-27報道四名AKB48成員浦野一美、大島麻衣、佐藤由加理、野呂佳代已完成《AKB48 ネ申テレビ》兩夜三日宣傳行腳，整體行程到札幌、仙台、大阪、名古屋、広島、福岡及東京七城的九個有線電視台，包含美食報道與生節目出演。報道沒有逐站分配成員或觀眾資訊。',
    source_ids: ['AKB15-S746', 'AKB15-S747'], event_date: '2008-08', known_since: '2008-08-27',
    verification_status: 'Contemporary report describes the itinerary as completed; official programme archive corroborates its subject and participants. Exact trip dates, station mapping and local reach remain unknown.',
    scope: 'Treat as one month-level shared group-work topic. Do not infer each named person visited every city or appeared at every station.',
  },
  {
    id: 'AKB15-C737',
    claim: '同期報道列出《ネ申テレビ》全國行腳前後篇於2008-08-31及2008-09-07的1:00–1:30 CSファミリー劇場播放安排；官方現行節目目錄證明前後篇存在，但本次未找到歷史逐集播出日誌，故公告時段不等於已核實的實際播出。',
    source_ids: ['AKB15-S746', 'AKB15-S747'], event_date: '2008-08-31/2008-09-07', known_since: '2008-08-27',
    verification_status: 'Contemporary report carries scheduled airtimes; exact completed transmission dates are not established.',
    scope: 'Keep CS broadcast access separate from members’ local cable-station promotion visits; do not infer household channel access, viewing, recording or later memory.',
  },
  {
    id: 'AKB15-C738',
    claim: 'ファミリー劇場現行Season 1官方目錄將兩夜三日全國行腳分列Vol.6前編及Vol.7後編，重列七個城市及浦野一美、大島麻衣、佐藤由加理、野呂佳代四名參加者；現行目錄不提供2008年地方有線台的頻道上架、服務範圍或逐集實播日期。',
    source_ids: ['AKB15-S747'], event_date: null, known_since: null,
    verification_status: 'Directly inspected current official programme-holder archive; archival metadata confirms episode framing and named participants only.',
    scope: 'Use as retrospective episode metadata, not a complete membership roster, contemporaneous viewer survey, or 2008 distribution map.',
  },
];

const eventRow = {
  id: 'akb48-nemousu-tv-national-cable-promotion-tour-2008-08',
  generation: null,
  group_relation: 'AKB48 members carried out a two-night, three-day Nemousu TV promotion route through seven cities and nine cable television stations',
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-08',
  known_since: '2008-08-27',
  kind: 'completed_regional_cable_tv_programme_promotion_tour',
  source_ids: ['AKB15-S746', 'AKB15-S747'],
  claim_ids: ['AKB15-C736', 'AKB15-C737', 'AKB15-C738'],
  verification_status: 'Contemporary report dated August 27 describes the tour as completed; the official episode catalogue corroborates the route and four named participants. Exact dates and station-by-member mapping are unknown.',
  actual_attendance: 'The report confirms member promotion appearances at cable television stations but provides no audience count, open public access, or player presence.',
  playability: 'research_only; no local cable reach, CS subscription, broadcast completion, player viewing, interest change, or saved memory is implemented',
  scope_note: 'Record one month-level route. Seven cities and nine stations describe the whole tour; do not assign every member to every stop. Local cable appearances and the two scheduled CS broadcasts are separate access paths.',
  related_event_ids: ['akb-2008-nemousu-production-announcement'],
};

const people = [
  { id: 'akb-person:5b8b5d01ccba', name: '浦野一美', generation: 1, cohort: '1期' },
  { id: 'akb-person:69638ebca3fb', name: '大島麻衣', generation: 1, cohort: '1期' },
  { id: 'akb-person:16959b5a09f3', name: '佐藤由加理', generation: 1, cohort: '1期' },
  { id: 'akb-person:956c0ecc3696', name: '野呂佳代', generation: 2, cohort: '2期' },
];
const memberRows = people.map((person) => ({
  id: `akb15-member-h129-nemousu-cable-tour-2008-${person.id.split(':')[1]}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  event_date: '2008-08',
  announcement_date: null,
  known_since: '2008-08-27',
  kind: 'named_participant_in_completed_nemousu_tv_regional_cable_promotion_tour',
  topic_group: 'akb_2008_nemousu_nationwide_cable_pr_tour',
  related_event_id: eventRow.id,
  related_event_ids: [eventRow.id],
  source_ids: ['AKB15-S746', 'AKB15-S747'],
  claim_ids: ['AKB15-C736', 'AKB15-C738'],
  verification_status: 'verified_named_participant_in_the_shared_completed_group_promotion_tour; month-level date slice only; no individual station stop assigned',
  content_sensitivity: 'public_group_work_metadata',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; player location, viewing, attendance, interest and member response are never assumed',
  date_precision: 'Month-level: the tour had completed by the August 27 report; exact travel dates are not stated.',
  scope_note: 'One shared 2008 group-work topic for this named participant. The itinerary covers seven cities and nine stations collectively; this record does not locate the member at each stop or extend any membership interval.',
}));

const historyRow = {
  id: 'H129',
  subject: '2008年《ネ申テレビ》全國有線電視宣傳行腳與地方媒體接觸',
  year_range: '2008',
  claim_ids: claimRows.map((row) => row.id),
  claim_source: pack + '/claims.json',
  research_status: 'Contemporary reporting describes a completed two-night, three-day promotion route through seven cities and nine cable stations by four named AKB48 members; the official programme archive corroborates the route and participants. Local channel reach, exact tour dates, station-to-member mapping, and the announced CS broadcast outcomes are not established. This is research-only.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the completed regional cable-station promotion route separate from the two announced CS broadcast slots. Preserve month-level August timing and the August 27 knowledge date; do not invent exact travel days, open fan attendance, city-by-member assignments, local station coverage or actual transmission dates. Count four named people once each for one shared group-work topic only; no membership intervals are extended. Player location, household service, schedule, viewing, interest and memory remain research-only; no runtime/save/replay changes.',
  evidence: [
    ...claimRows.map((row) => pack + '/claims.json#' + row.id),
    ...sourceRows.map((row) => pack + '/sources.json#' + row.id),
    pack + '/events.json#' + eventRow.id,
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2008-nemousu-national-cable-tour-h129.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds two sources, three claims, one group event, and four shared member-year topics; adds zero new verified member-years because all four already have source-supported 2008 presence; research-only with no runtime changes.',
};

for (const [rows, newRows, label] of [[sources, sourceRows, 'source'], [claims, claimRows, 'claim'], [events, [eventRow], 'event'], [memberEvents, memberRows, 'member event']]) {
  const existing = new Set(rows.map((row) => row.id));
  for (const row of newRows) {
    if (existing.has(row.id)) throw new Error(`Duplicate ${label} ID: ${row.id}`);
    rows.push(row);
  }
}
const existingMatrixRow = matrix.rows.find((row) => row.id === 'H129');
if (existingMatrixRow && JSON.stringify(existingMatrixRow) !== JSON.stringify(historyRow)) throw new Error('Conflicting H129 acceptance row');
if (!existingMatrixRow) matrix.rows.push(historyRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = Math.max(matrix.counts.checks, matrix.rows.filter((row) => row.id !== 'H19').length);
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
const result = {
  batch: 'H129', sources_added: sourceRows.length, claims_added: claimRows.length,
  group_events_added: 1, member_topics_added: memberRows.length,
  new_unique_member_years: 0, matrix_rows: matrix.rows.length,
  research_only: true,
};
write(summaryPath, result);
console.log(JSON.stringify(result));
