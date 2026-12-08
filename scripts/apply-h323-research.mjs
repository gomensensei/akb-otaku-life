import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, files[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, files[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('memberEvents');
const coverage = read('coverage'), staged = read('staged'), roster = read('roster'), matrix = read('matrix'), summary = read('summary');
const validation = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
const baseline = { sources: 1380, claims: 1387, events: 1074, members: 4004, years: 989, rows: 310, checks: 309, gaps: 293, dateFacts: 2586, passed: 324 };
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || memberEvents.length !== baseline.members ||
    coverage.counts.source_member_event_candidate_rows !== baseline.members || coverage.counts.known_verified_member_year_records !== baseline.years ||
    coverage.counts.verified_member_year_denominator !== null || matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks || matrix.counts.gap !== baseline.gaps ||
    roster.counts.member_date_evidence_facts !== baseline.dateFacts || validation.passed !== baseline.passed || validation.failed !== 0 || summary.latest_research_batch !== 'H322') {
  throw new Error('H322 baseline changed or has not passed the research validator; refusing H323 apply.');
}

const ids = {
  officialTicket: 'AKB15-S1382', officialGoods: 'AKB15-S1383', thetv: 'AKB15-S1384', arena: 'AKB15-S1385', oricon: 'AKB15-S1386',
  ticketClaim: 'AKB15-C1388', goodsClaim: 'AKB15-C1389', eventClaim: 'AKB15-C1390', memberClaim: 'AKB15-C1391', followupClaim: 'AKB15-C1392',
  event: 'akb-2010-manseki-matsuri-yokohama-arena-concert', topic: 'akb_2010_manseki_matsuri_yokohama_arena_press_and_concert_topic', matrix: 'H323',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/3814',
  'https://www.akb48.co.jp/news/detailpage/5725',
  'https://thetv.jp/news/detail/13685/',
  'https://www.yokohama-arena.co.jp/pastevents/2010',
  'https://www.oricon.co.jp/news/75132/full/',
];
const names = ['高橋みなみ', '大島優子', '前田敦子', '松井珠理奈'];
const existingIds = new Set([...sources.map((x) => x.id), ...claims.map((x) => x.id), ...events.map((x) => x.id), ...memberEvents.map((x) => x.id), ...matrix.rows.map((x) => x.id)]);
if ([...Object.values(ids), ...urls].some((value) => existingIds.has(value) || sources.some((row) => row.url === value)) || existsSync(path.resolve(root, files.report))) {
  throw new Error('H323 identifier, URL, matrix row, or report already exists; refusing duplicate apply.');
}

const sourceRows = [
  {
    id: ids.officialTicket, title: 'AKB48官方：橫濱Arena公演「柱の会」先行抽選公告', url: urls[0], published_at: '2010-01-28',
    publication_date_status: 'Direct official page displays 2010-01-28.', retrieved_at: '2026-11-15', source_level: 'A_official_group_site_ticket_announcement_directly_opened',
    observed_via: 'Directly opened official AKB48 notice for 「AKB48 満席祭り希望 賛否両論」 at 横浜アリーナ. It lists three scheduled shows: 2010-03-24 18:00, 2010-03-25 13:00 and 18:00; AKB48 with SKE48 and SDN48; reserved and family seats at ¥6,800 including tax. The fan-club presale ran 2010-01-29 12:00 through 2010-02-05 15:00, results were scheduled for Feb 9 and payment for selected applicants by Feb 12. It was limited to 「柱の会」 members whose membership card had already arrived; the notice does not give application odds or a complete general-sale route.',
    content_sensitivity: 'Public concert schedule, ticket price and presale conditions; no private data.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.ticketClaim],
    retrieval_status: 'Directly opened official detail page; show schedule, price, presale period, card eligibility and payment deadlines are visible.',
  },
  {
    id: ids.officialGoods, title: 'AKB48官方：橫濱Arena公演物販及無票購物安排', url: urls[1], published_at: '2010-03-23',
    publication_date_status: 'Direct official page displays 2010-03-23.', retrieved_at: '2026-11-15', source_level: 'A_official_group_site_merchandise_notice_directly_opened',
    observed_via: 'Directly opened official AKB48 goods notice. It says customers without concert tickets may use the permanent sales area 「センテニアルホール」 on Yokohama Arena 2F: Mar 24 12:00–21:30 and Mar 25 10:00–19:00. The separate 1F lobby sales during concert admission windows require a concert ticket. The notice says some items only are sold at each location and schedules may change without notice; example prices include team T-shirts at ¥3,000 and a towel at ¥1,500.',
    content_sensitivity: 'Public retail access, hours and listed item prices; no private data.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.goodsClaim],
    retrieval_status: 'Directly opened official detail page; ticketless 2F sales and ticket-required 1F lobby sales are explicit.',
  },
  {
    id: ids.thetv, title: 'WEBザテレビジョン同期報道：橫濱Arena公演、公開彩排及公開發言', url: urls[2], published_at: '2010-03-29T17:24:00+09:00',
    publication_date_status: 'Direct article displays 2010-03-29 17:24.', retrieved_at: '2026-11-15', source_level: 'B_contemporaneous_byline_entertainment_news_directly_opened',
    observed_via: 'Directly opened WEBザテレビジョン report. It says 「満席祭り 希望 賛否両論」 took place at Yokohama Arena on Mar 24 and 25, reporting more than 30,000 attendees across the two days. It describes a press-facing public rehearsal before the first show, where AKB48 performed 「君と虹と太陽と」 and SKE48 performed 「青空片想い」. It attributes public statements about the best-of album, consecutive Oricon weekly No.1 singles, the large arena stage and the goal of enjoying the performance to 高橋みなみ, 大島優子, 松井珠理奈 and 前田敦子. The article also reports that the final-day concert announced 「ポニーテールとシュシュ」 and a 2010 selection general election. This is not a complete concert cast list or an audited attendance count.',
    content_sensitivity: 'Public professional performance, public media comments and outlet-attributed attendance estimate.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.eventClaim, ids.memberClaim],
    retrieval_status: 'Directly opened contemporaneous report; event dates, press rehearsal, reported content and attributed public comments read in article body.',
  },
  {
    id: ids.arena, title: '橫濱Arena官方2010年活動檔案：AKB48 3月24、25日', url: urls[3], published_at: null,
    publication_date_status: 'Retrospective facility archive; no original entry publication date is displayed.', retrieved_at: '2026-11-15', source_level: 'A_venue_operator_historical_event_archive_directly_opened',
    observed_via: 'Directly opened Yokohama Arena 2010 past-events archive, which independently lists 「AKB48 満席祭り希望 賛否両論」 on both 3/24 and 3/25 as concerts. It corroborates venue and dates only; it does not give attendance, lineup, ticket terms or player access.',
    content_sensitivity: 'Public venue event archive metadata.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.eventClaim],
    retrieval_status: 'Directly opened venue operator archive; both event dates are visible.',
  },
  {
    id: ids.oricon, title: 'ORICON同期報道：橫濱Arena公演售罄報述與《神曲たち》發售', url: urls[4], published_at: '2010-04-08T21:50:00+09:00',
    publication_date_status: 'Direct article displays 2010-04-08 21:50.', retrieved_at: '2026-11-15', source_level: 'B_contemporaneous_music_news_directly_opened',
    observed_via: 'Directly opened ORICON report. It describes the Yokohama Arena concert tickets as 「即日完売」 without identifying the exact sales window or number of purchasers; it also reports that the Apr 7 best album 「神曲たち」 reached the Oricon daily chart top position. Its wording about gaining new fans is the outlet’s characterization, not audience research.',
    content_sensitivity: 'Public ticket-sales and chart reporting; outlet claims retain attribution.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.followupClaim],
    retrieval_status: 'Directly opened contemporaneous ORICON article; sale-out wording and album chart report are visible.',
  },
];

const claimRows = [
  {
    id: ids.ticketClaim,
    claim: 'AKB48官方2010-01-28公告為「AKB48 満席祭り希望 賛否両論」安排「柱の会」先行抽選：3月24日18時、3月25日13時及18時共三場；一般指定席與着席限定ファミリー席均為6,800円含稅。抽選申請期1月29日至2月5日，2月9日公布結果，獲選者須於2月12日前繳款；只限會員證已送達的會籍會員申請。公告沒有抽選中選率或完整一般售票路徑。',
    source_ids: [ids.officialTicket], event_date: '2010-03-24/2010-03-25', known_since: '2010-01-28', valid_from: null, valid_to: null,
    date_precision: 'Official notice dated Jan 28 publishes all three show slots and presale dates; this is an announced schedule and eligibility, not proof of any fictional player application or ticket.',
    verification_status: 'Direct official fan-club presale notice; all three scheduled show slots, stated ticket prices, membership-card eligibility and payment deadline are directly visible.',
    claim_type: '2010_MANSEKI_MATSURI_OFFICIAL_FAN_CLUB_PRESALE_AND_SHOW_SCHEDULE', module: 'FAN_SYSTEMS_AND_LIVE_EVENTS', sensitivity: 'normal',
    content_sensitivity: 'Public ticket price, schedule and presale eligibility.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The result deadline, nonpayment consequence and already-delivered membership card requirement may shape the fictional player route. Application volume, winning odds, general sale timing, travel cost, leave approval and actual attendance are not stated here.',
    content_review_status: 'Model conditional choices only: an eligible member may apply, then decide whether a successful result fits cash and time constraints; a player may also lack membership, decline, miss the deadline or learn of the concert later. No ticket or win is guaranteed.',
  },
  {
    id: ids.goodsClaim,
    claim: 'AKB48官方2010-03-23物販公告明確說明：沒有演唱會門票的顧客也可到横浜アリーナ2F「センテニアルホール」常設物販區購物，3月24日12:00–21:30、3月25日10:00–19:00；1F場內ロビー物販則只限持公演票者。場地、可售品項與時間可能按情況改動；公告列Team T-shirt 3,000円及毛巾1,500円等價格例子。無票購物不等同獲准入場觀演。',
    source_ids: [ids.officialGoods], event_date: '2010-03-24/2010-03-25', known_since: '2010-03-23', valid_from: null, valid_to: null,
    date_precision: 'Official retail notice dated Mar 23 gives exact planned sales windows for Mar 24 and 25; hours are subject to change.',
    verification_status: 'Direct official notice distinguishes ticketless 2F retail from ticket-required 1F lobby sales.',
    claim_type: '2010_MANSEKI_MATSURI_TICKETLESS_MERCHANDISE_ROUTE', module: 'FAN_SYSTEMS_AND_LIVE_EVENTS', sensitivity: 'normal',
    content_sensitivity: 'Public shopping access and example prices.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The notice establishes an announced ticketless shopping option at a specific sales area; it does not prove free venue entry, an open concert seat, merchandise stock, a player’s purchase, or access to the 1F lobby.',
    content_review_status: 'A player without a ticket may compare optional merchandise spending and travel time, go only to the announced shop, or skip the trip. Never turn shopping access into concert attendance.',
  },
  {
    id: ids.eventClaim,
    claim: 'WEBザテレビジョン同期報道與橫濱Arena官方年度檔案均記「AKB48 満席祭り希望 賛否両論」在2010-03-24、25於横浜アリーナ舉行。ザテレビジョン另報兩日合計「3万人以上」動員，並記24日首場前有面向媒體的公開彩排；官方場館檔案只確認日期、場地及活動名稱。3萬以上是單一媒體報述，沒有場館核數方法或獨立觀眾口徑。',
    source_ids: [ids.thetv, ids.arena], event_date: '2010-03-24/2010-03-25', known_since: '2010-03-29', valid_from: null, valid_to: null,
    date_precision: 'The venue archive lists both days and a contemporaneous report dated Mar 29 describes the completed two-day concerts and the Mar 24 press-facing rehearsal.',
    verification_status: 'The two dates and venue are independently listed by the arena operator and reported contemporaneously. The “30,000+” figure is attributed only to WEBザテレビジョン and is not an audited unique-attendee count.',
    claim_type: '2010_MANSEKI_MATSURI_COMPLETION_AND_PRESS_REHEARSAL', module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'Public concert and outlet-attributed crowd estimate.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The public rehearsal is explicitly described as press-facing; it is not a fan-access promise. Do not infer exact capacity, attendance per show, unique attendees, member-fan contact or the fictional player’s access.',
    content_review_status: 'The player may encounter a report or album later, but no media reach or memory is implied; press-only access stays unavailable unless a separate source establishes a fan route.',
  },
  {
    id: ids.memberClaim,
    claim: 'WEBザテレビジョン在橫濱Arena公演報道中，分別記錄高橋みなみ對精選輯《神曲たち》的期待、大島優子對兩張連續Oricon週榜第一單曲後推出專輯的公開感想、松井珠理奈代表SKE48盼望兩團都能取得第一的公開目標，以及前田敦子對首次與AKB48站上該大型Arena舞台的公開感想。報道把這些話歸於公開媒體場合；只建立四個2010共同公演／媒體題材，不補完整演出名單，不虛構私下互動。',
    source_ids: [ids.thetv], event_date: '2010-03-24', known_since: '2010-03-29', valid_from: null, valid_to: null,
    date_precision: 'Article dated Mar 29 covers the Mar 24–25 concerts and identifies the press-facing rehearsal on Mar 24; public remarks are retained at event-window precision, not treated as individual complete biographies.',
    verification_status: 'One contemporaneous report attributes distinct public remarks to four named members; it is not a complete member roster and does not prove any player heard the remarks live.',
    claim_type: '2010_MANSEKI_MATSURI_FOUR_PUBLIC_MEMBER_REMARKS', module: 'GROUP_PUBLIC_WORK_AND_MEMBER_YEAR_TOPICS', sensitivity: 'normal',
    content_sensitivity: 'Public professional comments; no private life or private member-fan relationship.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Four topics share one press/concert story: do not split each person’s statements, rehearsal songs and attendance report into extra topics. The article names 松井珠理奈 as an SKE48 member selected into AKB48; this supports one dated 2010 activity-presence slice only, not a formal join date or continuous SKE/AKB membership interval.',
    content_review_status: 'A fictional fan may read only one comment, care about the album or SKE48, attend neither day, or encounter the material years later; all are player-side possibilities, not reported audience behavior.',
  },
  {
    id: ids.followupClaim,
    claim: 'ORICON於2010-04-08報道將橫濱Arena公演門票描述為「即日完売」，但沒有說明所指售票窗口日期或買家人數；同文報《神曲たち》於4月7日發售後取得Oricon每日榜首。報道稱AKB48一年間迅速獲得新粉絲屬媒體描述，不是人口調查或新飯數量。',
    source_ids: [ids.oricon], event_date: '2010-03-24/2010-04-08', known_since: '2010-04-08', valid_from: null, valid_to: null,
    date_precision: 'ORICON article date is Apr 8; it retrospectively describes the concert as sold out “the same day” without naming which sale date and reports Apr 7 album release and chart status.',
    verification_status: 'Direct contemporaneous report. Keep the outlet’s sell-out and daily-chart wording attributed; exact sale date, buyer count and fan-conversion evidence remain unknown.',
    claim_type: '2010_MANSEKI_MATSURI_ORICON_SELL_OUT_AND_KAMIKYOKUTACHI_CHART_REPORT', module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'Public music-industry reporting; no individual private information.', rights_status: 'limited_factual_paraphrase_only',
    scope: '“Immediate sellout” does not mean every show had the same access or that the player tried and failed; no ticket probability is derivable. The outlet’s “new fans” phrase is not a quantified audience measurement.',
    content_review_status: 'Possible later ripple: a player who skipped the concert may notice the album chart story, revisit a previous song, or remain uninterested. This is an authored conditional pathway, not a measured conversion effect.',
  },
];

const people = names.map((name) => {
  const person = coverage.members.find((row) => row.name_ja === name);
  const stagedPerson = staged.find((row) => row.name_ja === name);
  if (!person || !stagedPerson) throw new Error(`H323 could not resolve the canonical and staged row for ${name}.`);
  const memberYear = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2010);
  if (name !== '松井珠理奈' && !memberYear) throw new Error(`H323 requires an existing 2010 person-year for ${name}.`);
  if (name === '松井珠理奈' && (memberYear || !person.cohort_labels.includes('SKE48 1期'))) throw new Error('H323 expects Jurina’s new 2010 point-presence year and existing SKE48 1期 identity.');
  const pathRow = person.cohort_memberships.find((row) => row.cohort_label === 'SKE48 1期') ?? person.cohort_memberships[0];
  const cohortLabel = name === '松井珠理奈' ? 'SKE48 1期' : memberYear.cohort_label;
  const tier = memberYear?.reference_topic_count === 8 ? 'historical_kami8_priority_8_topics' : name === '松井珠理奈' ? 'non_numbered_or_special_cohort_shared_topic' : 'generation_1_to_7_5_topics';
  return { id: person.id, name, person, stagedPerson, memberYear, pathRow, cohortLabel, tier, before: memberYear?.counted_topic_count ?? 0 };
});
if (new Set(people.map((row) => row.id)).size !== names.length || people.some((row) => row.person.member_event_candidates.some((x) => x.topic_group === ids.topic))) {
  throw new Error('H323 member topics duplicate or fail to resolve to unique identities.');
}

const backupDir = path.resolve(root, 'output/r15/backups/h323-before-apply');
if (existsSync(backupDir)) throw new Error('H323 backup already exists; inspect it before retrying.');
mkdirSync(backupDir, { recursive: false });
for (const key of Object.keys(files)) {
  const from = path.resolve(root, files[key]);
  if (!existsSync(from)) continue;
  const to = path.resolve(backupDir, files[key].replaceAll('/', '__'));
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}
for (const relative of ['output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'scripts/validate-r15-research.mjs']) {
  const from = path.resolve(root, relative);
  if (!existsSync(from)) continue;
  const to = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}

const topicRows = people.map((row) => ({
  id: `akb15-member-h323-manseki-${row.id.split(':').at(-1)}`,
  generation: row.memberYear?.generation ?? null, cohort: row.cohortLabel, member_id: row.id, member_name_ja: row.name,
  event_date: '2010-03-24/2010-03-25', announcement_date: '2010-01-28', known_since: '2010-03-29',
  kind: 'member_named_in_contemporaneous_report_about_yokohama_arena_public_comments', topic_group: ids.topic,
  related_event_id: ids.event, related_event_ids: [ids.event], source_ids: [ids.thetv], claim_ids: [ids.memberClaim],
  verification_status: 'One shared 2010 public-work topic, based on a contemporaneous article that attributes public remarks to this member around the Yokohama Arena concert. It does not establish the complete lineup, the player’s media exposure, or private communication.',
  content_sensitivity: 'Public professional media statement; no private details.', member_year_counted: true,
  research_target_tier: row.tier,
  playability: 'research_only; a fictional player may hear about the concert or album before/afterward, read this comment, ignore it, attend a separately eligible route, or encounter it years later; no access or memory is implemented',
  date_precision: 'The contemporaneous report dated Mar 29 describes Mar 24–25 concerts and a press-facing rehearsal on Mar 24. The topic is attached to that event window; it does not establish a complete individual activity calendar.',
  scope_note: 'Count one shared concert/media topic. The article’s statement is public and attributed; no private response, personal affection, full cast membership or extra independent highlight is inferred.',
}));

const eventRow = {
  id: ids.event, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2010-03-24/2010-03-25', known_since: '2010-01-28', kind: 'two_day_yokohama_arena_concert_with_fan_club_lottery_and_ticketless_merchandise_route',
  source_ids: sourceRows.map((row) => row.id), claim_ids: claimRows.map((row) => row.id),
  verification_status: 'The official fan-club notice scheduled three shows on Mar 24–25. The Yokohama Arena archive lists both dates and WEBザテレビジョン contemporaneously reports the completed concerts and press-facing rehearsal. ORICON later reports tickets as immediately sold out without identifying the sale window. Four named member remarks are not a complete cast list.',
  actual_attendance: 'WEBザテレビジョン reports more than 30,000 attendees across two days; this is an outlet-attributed estimate, not an official audited unique-person count. ORICON reports “immediate sellout” without naming the sales date/window or buyer count. Do not use either as a player access probability.',
  playability: 'research_only; a 「柱の会」 member with a delivered membership card could consider a limited presale before the deadline and, if selected, balance ¥6,800 plus unspecified fees, travel, school/work leave and family care against one of three announced show times. A person without a concert ticket may still consider the explicitly ticketless 2F Centennial Hall goods shop during its announced hours, with optional budgeted spending, or simply read later coverage / hear 「神曲たち」 / skip / never encounter the event. The press-facing rehearsal is not player access. No ticket, winning odds, goods stock, travel, leave approval, entry, attendance or saved memory is implemented.',
  scope_note: 'Official ticket presale is limited to 「柱の会」 members whose card had already arrived; general sale details and application odds are unknown. The official goods page separates ticketless 2F Centennial Hall shopping from ticket-required 1F lobby sales and does not establish free venue access. Press rehearsal was for media. The four member public-comment topics are from one article and do not imply a full lineup. Keep the 30,000+ report attributed and separate it from the official venue dates; ORICON “即日完売” does not identify a sale day. The concert announced 「ポニーテールとシュシュ」 and a 2010 election, but downstream effects belong to separate sourced events.',
  status_timeline: [
    { status: 'fan_club_presale_and_three_show_slots_announced', date: '2010-01-28', source_ids: [ids.officialTicket], note: 'Official notice gives date, price, eligibility and application/result/payment windows; no odds.' },
    { status: 'ticketless_2f_goods_area_announced', date: '2010-03-23', source_ids: [ids.officialGoods], note: 'Ticketless retail at the 2F Centennial Hall is distinct from ticket-required 1F lobby sales.' },
    { status: 'two_concert_dates_and_press_rehearsal_reported', date: '2010-03-29', source_ids: [ids.thetv, ids.arena], note: 'Contemporary report and venue archive confirm the date window; only the report supplies a 30,000+ crowd estimate.' },
    { status: 'sellout_and_album_chart_followup_reported', date: '2010-04-08', source_ids: [ids.oricon], note: 'ORICON uses “immediate sellout” without naming the sale window and reports the album daily chart position.' },
  ],
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(eventRow);
memberEvents.push(...topicRows);

const jurina = people.find((row) => row.name === '松井珠理奈');
const jurinaSlice = {
  valid_from: null, valid_to: null, activity_presence_at: '2010-03-24',
  interval_type: 'one-date contemporaneous media-reported public work as an SKE48 member selected into the AKB48 arena concert',
  source_ids: [ids.thetv],
  verification_status: 'Contemporaneous WEBザテレビジョン report attributes a public statement to 松井珠理奈 as an SKE48 member selected into AKB48 and places her in the Yokohama Arena concert context; one date-specific activity slice only, with no formal accession date or continuous membership interval inferred.',
  scope: 'This source-backed point presence verifies a 2010 public activity year for the shared topic only; it does not prove exact contract affiliation, year-round service, or continuous SKE48/AKB48 membership before or after Mar 24.',
};
for (const row of [jurina.person, jurina.stagedPerson]) {
  row.source_ids = [...new Set([...(row.source_ids ?? []), ids.thetv])];
  row.membership_years_verified = [...new Set([...(row.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
  row.membership_intervals_verified ??= [];
  if (!row.membership_intervals_verified.some((x) => x.activity_presence_at === '2010-03-24' && x.source_ids?.includes(ids.thetv))) row.membership_intervals_verified.push(structuredClone(jurinaSlice));
  row.roster_source_status = `${row.roster_source_status ?? ''}; WEBザテレビジョン 2010-03-29 names 松井珠理奈 as an SKE48 member selected into AKB48 in the Yokohama Arena concert context; 2010-03-24 one-date public activity presence only, no continuous membership interval inferred.`.replace(/^; /, '');
  const pathRow = row.cohort_memberships.find((path) => path.cohort_label === 'SKE48 1期');
  if (!pathRow) throw new Error('H323 Jurina does not resolve to the unified SKE48 1期 cohort path.');
  pathRow.source_ids = [...new Set([...(pathRow.source_ids ?? []), ids.thetv])];
  pathRow.membership_years_verified = [...new Set([...(pathRow.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
  pathRow.membership_intervals_verified ??= [];
  if (!pathRow.membership_intervals_verified.some((x) => x.activity_presence_at === '2010-03-24' && x.source_ids?.includes(ids.thetv))) pathRow.membership_intervals_verified.push(structuredClone(jurinaSlice));
}
jurina.person.event_count_by_verified_year['2010'] = 1;
jurina.person.member_event_candidates.push({ id: topicRows.find((row) => row.member_id === jurina.id).id, event_date: '2010-03-24/2010-03-25', event_year: 2010, kind: topicRows.find((row) => row.member_id === jurina.id).kind, topic_group: ids.topic, source_ids: [ids.thetv], verification_status: topicRows.find((row) => row.member_id === jurina.id).verification_status, counted_toward_member_year_target: true });
const jurinaYear = {
  member_id: jurina.id, name_ja: jurina.name, year: 2010, interval_source_ids: [ids.thetv], cohort_label: 'SKE48 1期',
  counted_topic_count: 1, counted_topic_ids: [ids.topic], generation: null, assigned_priority_groups: [], reference_topic_count: 2,
  required_topic_count: 2, target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup',
  assigned_target_status: 'below_assigned_target_no_forced_search', id: `${jurina.id}@2010`, cohort_labels: ['SKE48 1期'],
};
const jurinaInsertAt = coverage.member_years.findIndex((row) => row.member_id === jurina.id && row.year > 2010);
if (coverage.member_years.some((row) => row.id === jurinaYear.id)) throw new Error('H323 Jurina member-year already exists.');
if (jurinaInsertAt < 0) coverage.member_years.push(jurinaYear); else coverage.member_years.splice(jurinaInsertAt, 0, jurinaYear);

for (const row of people) {
  const cohort = coverage.cohorts.find((item) => item.cohort_label === row.cohortLabel);
  const memberEvent = topicRows.find((item) => item.member_id === row.id);
  if (!cohort || cohort.member_event_candidate_ids.includes(memberEvent.id)) throw new Error(`H323 cohort candidate index is missing or duplicated for ${row.name}.`);
  if (row.memberYear) {
    row.memberYear.counted_topic_count += 1;
    row.memberYear.counted_topic_ids.push(ids.topic);
    row.memberYear.coverage_status = row.memberYear.counted_topic_count >= row.memberYear.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    row.memberYear.assigned_target_status = row.memberYear.counted_topic_count >= row.memberYear.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    row.person.event_count_by_verified_year['2010'] = (row.person.event_count_by_verified_year['2010'] ?? 0) + 1;
  }
  row.person.member_event_candidates.push({ id: memberEvent.id, event_date: memberEvent.event_date, event_year: 2010, kind: memberEvent.kind, topic_group: ids.topic, source_ids: [ids.thetv], verification_status: memberEvent.verification_status, counted_toward_member_year_target: true });
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(memberEvent.id);
}
const skeCohort = coverage.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
skeCohort.member_year_record_ids.push(jurinaYear.id);
skeCohort.member_year_record_ids.sort((a, b) => Number(a.split('@').at(-1)) - Number(b.split('@').at(-1)));
skeCohort.known_verified_member_year_count += 1;

coverage.counts.source_member_event_candidate_rows += topicRows.length;
coverage.counts.known_verified_member_year_records += 1;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

const jurinaDateFact = {
  member_id: jurina.id, cohort_label: 'SKE48 1期', cohort_path_labels: ['SKE48 1期'], fact_type: 'date_specific_public_activity_presence',
  date_value: '2010-03-24', date_precision: 'day', source_ids: [ids.thetv],
  status: jurinaSlice.verification_status, interpretation: 'One date only; does not imply a formal join date, continuous membership before or after, or year-round activity.',
};
roster.date_evidence.push(jurinaDateFact);
roster.counts.known_date_presence_member_year_records += 1;
roster.counts.member_date_evidence_facts += 1;
const rosterSke = roster.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
rosterSke.date_presence_member_year_records += 1;
rosterSke.date_specific_presence_fact_count += 1;

const matrixRow = {
  id: ids.matrix, subject: '2010「満席祭り希望 賛否両論」横浜アリーナ三場、公演票與無票物販的分岔',
  year_range: '2010-01-28 official fan-club presale / 2010-03-23 ticketless goods schedule / Mar 24–25 completed concerts / Apr 8 media follow-up',
  claim_ids: claimRows.map((row) => row.id), claim_source: files.claims,
  research_status: '官方先行抽選公告與物販公告均直讀：三場時間、會員卡資格、6,800円票價及無票可到2Fセンテニアルホール購物。橫濱Arena檔案和同期WEBザテレビジョン報道確認3月24、25日公演；30,000+為媒體估算。報道提供四位成員的公開發言，但不是完整演出名單。ORICON稱門票即日完賣而未指明售票時段，並報《神曲たち》日榜首位。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '按官方會員證資格、抽選及付款期限、三場時間、收入／交通／假期／家庭照顧條件，分開決定申請、拒絕、未中／未付、觀演、只逛2F無票物販、事後讀報、聽到《神曲たち》或無觸發；不假設得票率、玩家中選、一般售票、旅費、入場或媒體接觸。公開彩排僅面向媒體；無票購物不代表可進1F場內。3萬以上、即日完賣及榜首保留媒體歸因，不生成唯一觀眾數或人氣／入坑參數。四個成員topic只跟有來源的公開報道相連，不捏造完整cast或私人回應。所有玩法仍research-only，未實作或實玩。',
  evidence: [
    ...sourceRows.map((row) => `data/research/2026-10-25-akb-milestones/sources.json#${row.id}`),
    ...claimRows.map((row) => `data/research/2026-10-25-akb-milestones/claims.json#${row.id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    ...topicRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    `data/research/2026-10-25-member-chronology/member-year-coverage.json#${jurinaYear.id}`,
    'data/research/2026-10-25-member-chronology/member-roster-register.json#akb-person:d6bade0931c7@2010-03-24',
    `docs/research/${path.basename(files.report)}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H323 adds five sources/five claims, one group event and four shared 2010 member topics; it adds one date-specific 2010 activity-presence member-year for 松井珠理奈 based on the contemporaneous report, without asserting continuous SKE48 membership. Ticketless goods shopping remains separate from concert entry; sold-out and 30,000+ figures are attributed and do not establish player access.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H323 matrix counts did not reconcile.');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = ids.matrix; summary.latest_batch = ids.matrix;
summary.latest_research_batch_counts = { sources: 5, claims: 5, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 4, member_years_added: 1, identities_added: 0 };
summary.latest_research_batch_note = 'H323: official 横浜アリーナ fan-club presale and ticketless goods routes, venue archive and contemporaneous reports document three show slots, two concert dates, four public member remarks, press-only rehearsal, later sellout and album-chart coverage. Adds five sources/claims, one event, four shared topics and one source-backed 2010 point-presence year for 松井珠理奈; no continuous membership inferred.';
summary.latest_batch_note = summary.latest_research_batch_note; summary.latest_batch_sources_added = 5; summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0; summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 4; summary.latest_batch_member_event_candidates_added = 4; summary.latest_batch_new_member_years_added = 1;
summary.latest_batch_new_member_year_names = ['松井珠理奈']; summary.latest_batch_member_years_added = 1; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_completed_member_topics = 4; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2010`); summary.latest_batch_runtime_changed = false;
summary.latest_batch_topic_counts = Object.fromEntries(people.map((row) => [row.name, row.before + 1]));
summary.member_year_coverage = {
  ...summary.member_year_coverage, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  latest_batch_member_event_rows: 4, latest_batch_new_member_years: 1, latest_batch_new_member_year_names: ['松井珠理奈'],
  latest_batch_sources_added: 5, latest_batch_claims_added: 5, latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0, latest_batch_existing_member_rows_enriched: 0,
  early_member_event_candidates: memberEvents.length - 42, latest_batch_completed_member_topics: 4,
  latest_batch_member_names: names, latest_batch_member_year_pairs: names.map((name) => `${name}@2010`), deduplicated_member_year_records_added: 1,
};

const report = `# H323｜2010「満席祭り希望 賛否両論」横浜アリーナ：三場抽選、無票物販與新飯的遠近

## 可核實的歷史資料

AKB48官方2010年1月28日「柱の会」先行抽選公告把「AKB48 満席祭り希望 賛否両論」排在横浜アリーナ：3月24日18時、3月25日13時與18時三場。指定席及着席限定ファミリー席都是6,800円含稅；先行抽選只限已收到會員證的「柱の会」會員，申請期由1月29日中午到2月5日15時，2月9日確認結果、獲選後要在2月12日21時前繳款。公告沒有中選率或完整一般發售資料，選中也不等於玩家有假期、交通預算或必須付款。

官方3月23日物販公告提供另一條很實際的路：沒有公演票仍可到横浜アリーナ2F「センテニアルホール」購物，3月24日12:00–21:30、25日10:00–19:00；1F場內ロビー銷售則需要公演票。公告舉例Team T-shirt 3,000円、毛巾1,500円，亦提醒部分商品及時間可能不同。這是特定物販空間的購買安排，不代表免費參觀整個場館或進入演唱會。

横浜アリーナ官方年度檔案將活動列在3月24及25日；3月29日《WEBザテレビジョン》同期報道亦記公演已舉行，報兩日「3万人以上」動員。這個人數是該媒體口徑，沒有官方核數方法或唯一人數資料。《ORICON》4月8日稱公演門票「即日完売」，但沒有指出具體哪一天、哪一輪售票或購票人數；同文報《神曲たち》於4月7日發售後取得每日榜首。這些說法保留媒體歸因，不轉為人人能抽到票、售罄等於全部觀眾入場，或新粉絲增加多少人的統計。

ザテレビジョン還報3月24日首場前有面向媒體的公開彩排：AKB48表演《君と虹と太陽と》，SKE48表演《青空片想い》。報道分別記高橋みなみ對《神曲たち》的期待、大島優子談連續兩張週榜第一後推出專輯、松井珠理奈以SKE48成員身份談兩團都想取得第一，以及前田敦子對AKB48首次站上該大型Arena舞台的感想。四個公開發言各形成一個共享公演／媒體topic；文章沒有提供完整演出名單。松井珠理奈只新增2010年3月24日一項有來源的公開活動人年，不推定正式加入日期、全年在籍或連續服務。

## 玩家遭遇草稿（未實作）

同一份演出消息可以在不同生命處境出現，也可以完全沒有觸發：

- 收到公告時仍持有已寄達會員證的玩家，可以在期限內申請，之後再按抽選結果、6,800円票價、手續費、交通、學校／輪班／照顧責任，決定是否繳款及赴其中一場；不假設抽選中選率，也保留拒絕付款和錯過期限。
- 沒有票或不符合會員資格的玩家，仍可比較是否只去2F「センテニアルホール」看商品，或省下交通與購物支出；去物販不會自動進場。
- 對公開彩排或「神曲たち」有興趣的人，可能看同期新聞、留意4月7日的專輯榜報，之後才接觸《君と虹と太陽と》；也可以只關注SKE48、已經支持AKB、對大型場館無感，或多年後才看回顧。
- 若主角住得遠、是學生、輪班工作或要照顧家人，三個場次的平日時間會影響選擇；但這些身份只改變條件，不鎖定玩家一定缺席或一定入坑。

報道中的成員感想是公開工作場合內容；玩家是否讀到、記得誰的話、因此轉推或日後回想，全部是遊戲創作，不能說成成員對玩家的私人回應或全體粉絲共同感受。公開彩排面向媒體，不作一般粉絲可入場事件。

## 成員年度索引與驗收

新增4個有來源的共享個人topic：高橋みなみ、大島優子、前田敦子及松井珠理奈@2010；同場演出、彩排及報道細節不拆成多份。前三人已有2010來源人年；松井珠理奈以同一canonical身份及「SKE48 1期」路徑補入3月24日單日活動事實。沒有新增身份或完整在籍區間。

- H322基線：1,380來源／1,387主張／1,074團體事件／4,004成員候選；989已核來源人年、2,586日期事實；完整人年及名冊分母仍unknown。
- H323新增5來源／5主張／1團體事件／4成員topic／1人年／1日期事實／0身份。更新後：1,385／1,392／1,075／4,008；990已核來源人年、2,587日期事實，完整分母仍unknown。
- 預期matrix 311列／310檢查／294 gap／16 partial／1 reference／0 full。指定研究validator預期325/325、0 FAIL；最終值待驗證器執行後同步。
- 內容目前只有資料與遭遇草稿，runtime／存檔／replay／凍結0.11均未修改；未實作、未實玩。

## 來源

- [AKB48官方「柱の会」先行抽選公告（2010-01-28）](${urls[0]})
- [AKB48官方橫濱Arena物販公告（2010-03-23）](${urls[1]})
- [WEBザテレビジョン同期報道（2010-03-29）](${urls[2]})
- [横浜アリーナ官方2010活動檔案](${urls[3]})
- [ORICON同期報道（2010-04-08）](${urls[4]})
`;

write('sources', sources); write('claims', claims); write('events', events); write('memberEvents', memberEvents);
write('coverage', coverage); write('staged', staged); write('roster', roster); write('matrix', matrix); write('summary', summary);
writeFileSync(path.resolve(root, files.report), report, 'utf8');
console.log(JSON.stringify({ ids, counts: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }, backupDir }, null, 2));
