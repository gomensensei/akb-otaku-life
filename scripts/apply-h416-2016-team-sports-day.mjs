import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  coverage: chronology + 'member-year-coverage.json', roster: chronology + 'member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs'
};
const reportPath = 'docs/research/akb-2016-group-sportsday-team-tournament-access-h416.md';
const backupDir = 'output/r15/backups/H416-2026-11-17-final';
const sourceIds = Array.from({ length: 6 }, (_, i) => `AKB15-S${1645 + i}`);
const claimIds = Array.from({ length: 7 }, (_, i) => `AKB15-C${1675 + i}`);
const sportsEventId = 'akb-2016-group-sportsday-completed-results';
const yokoyamaTopic = 'yokoyama_2016_group_sportsday_closing_and_janken_announcement';
const jankenEventId = 'akb-2016-janken-kobe-tournament-result';
const newEventIds = [
  'akb-2016-group-sportsday-ticket-access', sportsEventId, 'akb-2016-group-sportsday-hkt-dodgeball',
  'akb-2016-group-sportsday-ticketless-merch', 'akb-2016-group-sportsday-ngt-dvd-cm-followup'
];
const memberCandidateId = 'akb15-member-h416-yokoyama-sportsday-closing';
const sourceDataPath = 'data/research/2026-10-25-akb-milestones/';
const filesToBackup = [
  paths.sources, paths.claims, paths.events, paths.members, paths.coverage, paths.roster, paths.summary, paths.matrix, paths.validator,
  'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'
];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events), memberEvents = readJson(paths.members);
const coverage = readJson(paths.coverage), roster = readJson(paths.roster), summary = readJson(paths.summary);
const matrix = readJson(paths.matrix), validatorOriginal = readText(paths.validator);
need(sources.length === 1642 && claims.length === 1674 && events.length === 1233 && memberEvents.length === 4427
  && coverage.counts.source_member_event_candidate_rows === 4427 && coverage.counts.unique_member_identity_records === 421
  && coverage.counts.known_verified_member_year_records === 1070 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2894 && matrix.counts.rows === 403 && matrix.counts.checks === 402 && matrix.counts.gap === 385
  && summary.latest_research_batch === 'H415', 'Expected the H415 baseline; refusing to apply H416 to a changed corpus.');
need(!existsSync(resolve(root, reportPath)) && !matrix.rows.some((x) => x.id === 'H416')
  && newEventIds.every((id) => !events.some((x) => x.id === id)) && !memberEvents.some((x) => x.id === memberCandidateId),
  'H416 report or event/member IDs already exist; refusing duplicate import.');
const yokoyamaYear = coverage.member_years.find((x) => x.member_id === 'akb-person:dcd620ed3005' && x.year === 2016);
need(yokoyamaYear?.counted_topic_count === 1 && yokoyamaYear.required_topic_count === 2
  && !yokoyamaYear.counted_topic_ids.includes(yokoyamaTopic), 'Expected Yokoyama 2016 to have one counted topic before H416.');
need(matrix.counts.partial_mechanism === 16 && matrix.counts.reference_study_only === 2 && matrix.counts.fully_verified_contracts === 0,
  'Unexpected history-matrix status totals.');
need(coverage.counts.member_years_meeting_assigned_topic_target === 544
  && coverage.counts.member_years_below_assigned_topic_target === 526
  && coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 701,
  'Expected the stored H415 coverage aggregates; refusing to recompute unrelated historical totals in H416.');
const duplicateIds = [...sources.map((x) => x.id), ...claims.map((x) => x.id)];
need(sourceIds.every((id) => !duplicateIds.includes(id)) && claimIds.every((id) => !duplicateIds.includes(id)), 'H416 source/claim IDs already exist.');

const newSources = [
  {
    id: sourceIds[0], title: 'AKB48公式：第2回チーム対抗大運動会／第一党感謝祭一般售票公告',
    url: 'https://www.akb48.co.jp/news/detailpage/6472696', published_at: '2016-07-24',
    publication_date_status: 'Official page shows 2016-07-24; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_full_notice', source_level: 'A_official_event_and_ticketing_rules',
    observed_via: 'Directly opened the official July 24 notice. Lines 61–77 announce the separate Aug 6 sports day and Aug 7 election first-party festival; lines 109–143 give venue, start, ticket prices and application limits; lines 403–451 give the general lottery and Ticket Center account requirement. The same page lists no preschool children, identity checks and no ticket transfer. No application, result or attendance for an individual player is known.',
    content_sensitivity: 'public_event_schedule_and_ticketing_rules', rights_status: 'Metadata and paraphrase only; no promotional copy or images reproduced.', claims: [claimIds[0]]
  },
  {
    id: sourceIds[1], title: 'AKB48官方：2016年大運動會及第一黨感謝祭會場商品銷售安排',
    url: 'https://www.akb48.co.jp/daiundoukai_kansyasai_2016/goods/', published_at: null,
    publication_date_status: 'Official 2016 event merchandise page; exact publication date is not displayed.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_merchandise_rules', source_level: 'A_official_ticketless_merchandise_access_and_price_list',
    observed_via: 'Directly opened the official campaign page. It lists Aug 6 sales at さいたまスーパーアリーナ けやきひろば from 09:00 to one hour after the event (planned), prices for sports-day shirts/towels and randomized five-photo packs, and explicitly says a concert ticket is not required to buy goods. It also says no trading area is provided, sales times may change and weather or other conditions can cancel sales. Aug 7 election-festival merchandise and smoothies are separate and are not included as sports-day rewards.',
    content_sensitivity: 'public_merchandise_access_and_cost_metadata', rights_status: 'Metadata and paraphrase only; no catalogue image copied.', claims: [claimIds[5]]
  },
  {
    id: sourceIds[2], title: 'マイナビニュース：NGT48 Team NIII初參戰初優勝報道',
    url: 'https://news.mynavi.jp/article/20160807-a035/', published_at: '2016-08-07',
    publication_date_status: 'Page displays 2016-08-07 11:00; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_event_report', source_level: 'B_contemporaneous_results_and_named_roles',
    observed_via: 'Directly opened a next-day report. It says the Aug 6 event was held at Saitama Super Arena with 13 teams, reports four sports, the top-three point totals, and NGT48 Team NIII winning the overall PK final. It also reports HKT48 arriving late after flight trouble and winning the dodgeball final, and names the result participants in the NGT final. This is a contemporaneous media account, not a complete participant roster or evidence of player presence.',
    content_sensitivity: 'public_group_event_results_and_attributed_performance', rights_status: 'Paraphrase only; no article text or photos reproduced.', claims: [claimIds[1], claimIds[2], claimIds[3]]
  },
  {
    id: sourceIds[3], title: 'WEBザテレビジョン：第2回AKB48グループ チーム対抗大運動会後半報道',
    url: 'https://thetv.jp/news/detail/83713/', published_at: '2016-08-07',
    publication_date_status: 'Page displays 2016-08-07 10:37; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_detailed_event_report', source_level: 'B_contemporaneous_competition_sequence_and_named_public_roles',
    observed_via: 'Directly opened the event follow-up. It describes the late HKT arrival, individual event sequences and attributed observations, NGT Team NIII goalkeepers/scorers in the PK final, closing remarks by AKB48 General Director 横山由依, and the announcement that the 2016 Janken tournament would be held in Kobe on Oct 10. Its account is one reporter-edited narrative; quoted remarks and audience response are not treated as universal fan opinion.',
    content_sensitivity: 'public_named_event_roles_and_reported_commentary', rights_status: 'Paraphrase only; no extended quote or photos reproduced.', claims: [claimIds[1], claimIds[2], claimIds[3], claimIds[4]]
  },
  {
    id: sourceIds[4], title: 'AKB48官方：大運動會DVD＆BD宣傳片公開及預約活動',
    url: 'https://www.akb48.co.jp/news/detailpage/7792267', published_at: '2016-09-23',
    publication_date_status: 'Official page shows 2016-09-23; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_followup_notice', source_level: 'A_official_delayed_media_and_campaign_notice',
    observed_via: 'Directly opened the official Sep 23 notice. It says the DVD/Blu-ray commercial featuring NGT48, the event winner, had been released and was scheduled for AKBINGO! and HKT48のおでかけ; it gives DVD 7,000 yen plus tax, Blu-ray 8,000 yen plus tax, a winter release plan, and a pre-order photo campaign ending Sep 30 at 12:59. This notice establishes a later official discovery route and planned schedule, not that a specific player watched or bought the product.',
    content_sensitivity: 'public_product_schedule_and_official_promotion', rights_status: 'Metadata and paraphrase only; no video or campaign image copied.', claims: [claimIds[6]]
  },
  {
    id: sourceIds[5], title: 'AKB48公式YouTube：優勝チームNGT48出演的大運動會DVD＆BD CM',
    url: 'https://www.youtube.com/watch?v=qiG1jsToubk', published_at: '2016-09-22',
    publication_date_status: 'Official AKB48 channel metadata lists 2016-09-22; indexed video page.', retrieved_at: '2026-11-17',
    retrieval_status: 'official_channel_video_metadata_indexed', source_level: 'A_official_channel_promotion_metadata',
    observed_via: 'The indexed official AKB48 channel entry is titled as the 2016 sports-day DVD/Blu-ray commercial featuring the winning NGT48 team and describes the prize as commercial appearance rights. Only official channel title/description metadata was used; the video itself was not downloaded or copied.',
    content_sensitivity: 'public_official_video_metadata', rights_status: 'Metadata only; no video, audio or stills copied.', claims: [claimIds[6]]
  }
];

const newClaims = [
  {
    id: claimIds[0], claim: 'AKB48官方於2016-07-24公布「第2回AKB48グループ チーム対抗大運動会」於8月6日12:00開場、14:00開演，在さいたまスーパーアリーナ舉行；普通指定席與家庭席各¥5,800。一般售票為7月25日至28日申請、7月29日後公布，超額則抽選，另列8月1日取消候補抽選；須用グループチケットセンター帳戶。官方同頁把8月7日第一黨感謝祭列為另一場活動。',
    source_ids: [sourceIds[0]], event_date: '2016-07-24/2016-08-06', known_since: '2016-07-24', date_precision: 'official event schedule and dated application window',
    verification_status: 'verified_official_schedule_and_general_ticket_lottery_rules',
    scope: 'A Saturday date does not establish that the player has a day off, can travel, wins a lottery, or attends. The Aug 7 election thank-you festival is a separate event and its推し席 system is not applied to the sports day.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[1], claim: '同期報道稱大運動會由國內五個團體的13隊競逐，項目包括50米短跑、躲避球、大繩跳及隊際接力；四項累計積分前3隊進入PK決勝。賽後積分榜為SKE48 Team KII 185、HKT48 120、NGT48 Team NIII 85；這個積分榜第一名與最後PK賽冠軍是兩種不同結果。',
    source_ids: [sourceIds[2], sourceIds[3]], event_date: '2016-08-06', known_since: '2016-08-07', date_precision: 'day; next-day contemporary reports',
    verification_status: 'verified_by_two_contemporaneous_reports; event format and points table',
    scope: 'Use as an immutable competition format: regular-event points seed a separate final. Do not infer every team member competed in every segment.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[2], claim: '同期報道記HKT48因航空機トラブル而延後到場，未能參加最初躲避球輪次；報道說大會安排HKT與勝出的SKE48隊另爭躲避球決賽席，最終HKT在第二個球投入後反勝。這是該屆參賽團體的實際特殊賽程，不代表一般選手可補賽，也不把同一航空事故套用到玩家身上。',
    source_ids: [sourceIds[2], sourceIds[3]], event_date: '2016-08-06', known_since: '2016-08-07', date_precision: 'day; contemporaneous report',
    verification_status: 'verified_by_contemporaneous_mynavi_and_web_the_television_reports',
    scope: 'Preserve HKT48’s special late-entry arrangement as a historical exception; do not create a player-controlled outcome or universal crowd reaction.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[3], claim: '同期報道確認首次參賽的NGT48 Team NIII在PK賽擊敗HKT48，再以2比1擊敗積分榜首SKE48 Team KII，奪得全體優勝。報道點名加藤美南、山口真帆在PK射入及山田野絵擔任門將，並記錄北原里英以隊長身分領優勝旗；這些是NGT48公開賽事角色，未建立AKB48個人身份或連續在籍年份。',
    source_ids: [sourceIds[2], sourceIds[3]], event_date: '2016-08-06', known_since: '2016-08-07', date_precision: 'day; contemporaneous result reports',
    verification_status: 'verified_by_contemporaneous_results_coverage; named NGT48 roles retained at group-event level',
    scope: 'Team NIII’s PK victory is separate from the point-table leader. Named NGT48 members remain event-role metadata and are not added to the AKB48 roster or annual member-year counts.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[4], claim: 'WEBザテレビジョン報道記錄AKB48總監督横山由依在閉幕式總結NGT48初參戰即優勝，現場亦宣布10月10日神戶世界紀念館舉行2016年猜拳大會。這形成由8月運動會現場公布到10月神戶淘汰賽的官方活動時間線；該報道的觀眾反應和引語屬單篇記者敘述，並非全體粉絲共識。',
    source_ids: [sourceIds[3]], event_date: '2016-08-06', known_since: '2016-08-07', date_precision: 'day; next-day event report',
    verification_status: 'verified_named_public_closing_role_by_contemporaneous_report',
    scope: 'This is a separate 2016 public-work topic for 横山由依; it does not infer a private member-fan exchange or the player’s presence.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[5], claim: 'AKB48官方列8月6日さいたまスーパーアリーナけやきひろば的運動會商品銷售自09:00開始，預定至公演結束後一小時；運動會T-shirt¥2,600、毛巾¥1,550、五張一包隨機生寫真¥1,050。官方明示無演唱會門票也可購物，會場不設交換區，時間會按現場調整，天氣等因素亦可能令販售中止。',
    source_ids: [sourceIds[1]], event_date: '2016-08-06', known_since: null, date_precision: 'official event-day merchandise schedule; exact page publication date unknown',
    verification_status: 'verified_official_merchandise_access_and_listed_prices; page publication date not displayed',
    scope: 'Ticketless merchandise shopping is a different optional route from entering the arena. Do not mix Aug 7 election merchandise/smoothies into this event or infer that random photos are exchangeable onsite.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[6], claim: 'AKB48官方於2016-09-23公告大運動會DVD／BD CM已公開，並預定在《AKBINGO!》與《HKT48のおでかけ》節目時段播放；CM由優勝的NGT48出演，優勝獎勵包含CM出演權。當時公告列DVD未稅¥7,000、BD未稅¥8,000、冬季發售計畫，以及至9月30日12:59的預約生寫真活動。這是賽後延後發現入口，不證明任何角色看過、預約或買到。',
    source_ids: [sourceIds[4], sourceIds[5]], event_date: '2016-09-22/2016-09-30', known_since: '2016-09-22', date_precision: 'official channel metadata plus dated official notice',
    verification_status: 'verified_official_promotion_publication_and_planned_tv_windows; actual individual access unknown',
    scope: 'Keep the announced winter product window and scheduled TV slots distinct from verified player access, actual broadcast reception and purchase. No full DVD release date is added here.', valid_from: null, valid_to: null
  }
];

sources.push(...newSources);
claims.push(...newClaims);
const addEvent = (event) => { need(!events.some((x) => x.id === event.id), 'Duplicate H416 event: ' + event.id); events.push(event); };
addEvent({
  id: newEventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-07-24/2016-08-06', known_since: '2016-07-24',
  kind: 'official_group_sports_day_schedule_and_ticket_lottery', title: '第2回AKB48グループ チーム対抗大運動会：入場抽選安排', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]],
  ticketing: { venue: 'さいたまスーパーアリーナ', doors: '2016-08-06T12:00:00+09:00', start: '2016-08-06T14:00:00+09:00', seat_prices_jpy: { reserved: 5800, family: 5800 }, application: '2016-07-25T10:00:00+09:00 to 2016-07-28T10:00:00+09:00', result: '2016-07-29T19:00:00+09:00 onward', selection: 'lottery if oversubscribed; not first-come', cancel_wait_result: '2016-08-01T20:00:00+09:00 onward', ticket_center_account_required: true, identity_check_at_entry: true, ticket_transfer_prohibited: true, preschool_children_admitted: false, player_application_or_award_assumed: false, attendance_assumed: false },
  verification_status: 'verified_official_pre_event_notice_and_general_lottery_terms', actual_attendance: 'An announced schedule and entry rules are sourced; no player application, lottery success, travel, leave or attendance is known.',
  playability: 'research_only; life schedule, work leave, ticket lottery and travel are not implemented',
  scope_note: 'Aug 7 election first-party thank-you festival is a separate event, despite the same weekend and combined official notice. The event date does not guarantee a Saturday off.'
});
addEvent({
  id: sportsEventId, generation: 0, member_ids: ['akb-person:dcd620ed3005'], member_names_ja: ['横山由依'], event_date: '2016-08-06', known_since: '2016-08-07',
  kind: 'completed_group_sports_day_with_points_and_pk_final', title: '第2回AKB48グループ チーム対抗大運動会：積分榜後再踢PK決賽',
  source_ids: [sourceIds[2], sourceIds[3]], claim_ids: [claimIds[1], claimIds[3], claimIds[4]],
  format: { reported_team_count: 13, sports: ['50mダッシュ', 'グループ対抗ドッジボール', 'チーム対抗大縄跳び', 'チーム対抗リレー'], top_three_points: [{ team: 'SKE48 Team KII', points: 185 }, { team: 'HKT48', points: 120 }, { team: 'NGT48 Team NIII', points: 85 }], final_format: 'Top three in accumulated points enter a separate PK knockout; HKT48 vs NGT48 Team NIII, then the winner vs SKE48 Team KII.', final_results: [{ team: 'NGT48 Team NIII', opponent: 'HKT48', result: '2-1, including sudden death as reported' }, { team: 'NGT48 Team NIII', opponent: 'SKE48 Team KII', result: '2-1' }], overall_winner: 'NGT48 Team NIII', first_appearance: true, event_membership_roster_complete: false },
  named_public_roles: [{ name_ja: '加藤美南', group: 'NGT48 Team NIII', role: 'reported PK goalscorer' }, { name_ja: '山口真帆', group: 'NGT48 Team NIII', role: 'reported PK goalscorer' }, { name_ja: '山田野絵', group: 'NGT48 Team NIII', role: 'reported goalkeeper' }, { name_ja: '北原里英', group: 'NGT48 Team NIII', role: 'reported captain receiving the winner’s flag' }],
  closing_link: { announcer: '横山由依', announced_event_id: jankenEventId, announced_date: '2016-10-10', venue: '神戸ワールド記念ホール' }, related_event_ids: [jankenEventId],
  verification_status: 'Completed outcomes triangulated by two next-day reports; complete team/member roster not established.',
  actual_attendance: 'Contemporaneous reports describe the completed sports day, standings, PK final and closing announcement; no player presence or universal fan reaction is inferred.',
  playability: 'research_only; the point-table/knockout split, player team interest, media follow-up and delayed memory are not implemented',
  scope_note: 'Preserve both the regular-point leader and the separate PK champion. Named NGT48 results are group event roles, not additions to the AKB48 member identity roster or verified AKB member-years.'
});
addEvent({
  id: newEventIds[2], generation: 0, member_ids: [], member_names_ja: ['今村麻莉愛'], event_date: '2016-08-06', known_since: '2016-08-07',
  kind: 'completed_late_entry_dodgeball_final_upset', title: '運動會躲避球決賽：遲到參戰的HKT48反勝', source_ids: [sourceIds[2], sourceIds[3]], claim_ids: [claimIds[2]],
  result: { special_access_due_to_late_arrival: 'HKT48 missed the opening rounds after an aircraft disruption; the report describes an arrangement to play the final against the surviving SKE48 side after arrival.', winner: 'HKT48', turning_point: 'The report says the match changed after a second ball entered play.', opponent: 'SKE48 team selected from the earlier bracket' },
  verification_status: 'Contemporaneous report-supported; this event-specific exception is not a general substitute-round rule.',
  actual_attendance: 'Reports describe the completed final and attribute comments to named participants; no individual player response is inferred.',
  playability: 'research_only; the historical exception is not a player outcome rule',
  scope_note: 'Do not characterize the flight problem as the player’s own incident or claim every audience member reacted alike.'
});
addEvent({
  id: newEventIds[3], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-08-06', known_since: null,
  kind: 'official_ticketless_sports_day_merchandise_access', title: 'さいたまスーパーアリーナ けやきひろば：運動會周邊入口', source_ids: [sourceIds[1]], claim_ids: [claimIds[5]],
  access_conditions: { venue_area: 'さいたまスーパーアリーナ けやきひろば', window: '2016-08-06 09:00 JST to one hour after the event, planned', ticket_required: false, items: [{ item: 'sports-day T-shirt', price_jpy: 2600 }, { item: 'sports-day muffler towel', price_jpy: 1550 }, { item: 'five random photos', price_jpy: 1050 }], exchange_area_provided: false, sale_may_change_or_cancel_for_weather: true },
  verification_status: 'Official campaign rules and price list; exact page publication date and actual booth hours unknown.',
  actual_attendance: 'The official page establishes a planned sales route; no player visit, purchase, stock availability or random-photo result is inferred.',
  playability: 'research_only; ticketless venue access, optional spending and weather closure are not implemented',
  scope_note: 'A no-ticket merchandise visit is an alternate low-commitment route, not arena admission or an event stream. Do not merge the next day’s election-festival products into this branch.'
});
addEvent({
  id: newEventIds[4], generation: 0, member_ids: [], member_names_ja: ['NGT48'], event_date: '2016-09-22/2016-09-30', known_since: '2016-09-22',
  kind: 'official_winner_dvd_promotion_and_delayed_media_route', title: '優勝後の入口：NGT48出演運動會DVD／BD CMと予約企劃', source_ids: [sourceIds[4], sourceIds[5]], claim_ids: [claimIds[6]],
  follow_up: { official_cm_metadata_date: '2016-09-22', official_notice_date: '2016-09-23', winning_team_featured: 'NGT48 Team NIII', tv_slots_announced: ['AKBINGO!', 'HKT48のおでかけ'], product_prices_before_tax_jpy: { dvd: 7000, blu_ray: 8000 }, release_window_announced: '2016 winter; no exact release date claimed', campaign_deadline: '2016-09-30T12:59:00+09:00' },
  verification_status: 'Official notice and official channel metadata confirm the later promotion and winner-team tie-in; actual individual reach/purchase unknown.',
  actual_attendance: 'A later public promo is documented; no player watched the stream, received the broadcast, preordered or purchased the event recording by inference.',
  playability: 'research_only; delayed media discovery, regional TV reception and product purchase are not implemented',
  scope_note: 'This supports a later route for a new fan or a worker who missed the venue, without guaranteeing domestic broadcast reception, an exact disc release date or viewer memory.'
});

memberEvents.push({
  id: memberCandidateId, generation: 9, cohort: '9期', member_id: 'akb-person:dcd620ed3005', member_name_ja: '横山由依',
  event_date: '2016-08-06', event_end_date: null, announcement_date: null, known_since: '2016-08-07',
  kind: 'named_public_closing_statement_and_event_announcement', topic_group: yokoyamaTopic,
  related_event_id: sportsEventId, related_event_ids: [sportsEventId, jankenEventId], source_ids: [sourceIds[3]], claim_ids: [claimIds[4]],
  verification_status: 'Contemporaneous report names 横山由依 as AKB48 General Director delivering the closing summary and announcement.',
  content_sensitivity: 'public_group_leadership_work_metadata; no private relationship inferred', member_year_counted: true,
  participation_role: '運動會閉幕發言並宣布10月神戶猜拳大會；內容由同期報道轉述。',
  playability: 'research_only; player exposure, ticket access and personal response are not implemented',
  date_precision: 'day; event report published next morning',
  scope_note: 'A separate source-supported public-work topic for the already verified 2016 member-year. It does not imply the player attended or heard the original announcement.'
});

roster.date_evidence.push({
  member_id: 'akb-person:dcd620ed3005', cohort_label: '9期', cohort_path_labels: ['9期'], fact_type: 'date_specific_public_activity_presence',
  date_value: '2016-08-06', date_precision: 'day', source_ids: [sourceIds[3]],
  status: 'WEBザテレビジョン next-day report names 横山由依 delivering the closing remarks and announcing the October 10 Kobe Janken event at the completed sports day.',
  interpretation: 'One report-backed public-work date; it does not establish player attendance, a private exchange or more than the date-specific role.'
});
const yokoyamaTopicYear = coverage.member_years.find((x) => x.id === 'akb-person:dcd620ed3005@2016');
yokoyamaTopicYear.counted_topic_ids.push(yokoyamaTopic);
yokoyamaTopicYear.counted_topic_count = yokoyamaTopicYear.counted_topic_ids.length;
yokoyamaTopicYear.coverage_status = yokoyamaTopicYear.counted_topic_count >= yokoyamaTopicYear.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((x) => x.fact_type === 'date_specific_public_activity_presence').length;
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17';

const matrixRow = JSON.parse(JSON.stringify(matrix.rows.find((x) => x.id === 'H415')));
matrixRow.id = 'H416';
matrixRow.subject = '2016年團體運動會：積分榜與PK決勝、HKT遲到後逆轉、免票物販及賽後回看入口';
matrixRow.year_range = '2016-07-24 to 2016-09-30';
matrixRow.claim_ids = claimIds;
matrixRow.research_status = 'Official schedule and ticket lottery terms are separated from next-day reports of the completed competition. The point-table leader and PK champion are distinct; HKT48’s late-entry dodgeball arrangement is an event-specific exception. Official merchandise gives a ticketless けやきひろば route, while the later winner-team DVD/BD promotion is a separate delayed discovery path. The member-year addition is limited to Yokoyama’s named closing role.';
matrixRow.acceptance_contract = 'Keep schedule/access, immutable outcomes, player availability, ticketless goods and delayed media separate; retain the full member-year denominator as unknown and do not implement runtime access.';
matrixRow.evidence = [
  ...sourceIds.map((id) => sourceDataPath + 'sources.json#' + id),
  ...claimIds.map((id) => sourceDataPath + 'claims.json#' + id),
  ...newEventIds.map((id) => sourceDataPath + 'events.json#' + id),
  paths.members + '#' + memberCandidateId,
  sourceDataPath + 'events.json#' + jankenEventId
];
matrixRow.partial_mechanism_verified = false;
matrixRow.note = 'The archived official notice, two contemporary event reports, official merch rules and later official promotion establish multiple historical entry routes. No full contestant roster, player access, travel, leave, TV reception, purchase or runtime chain is established; Yokoyama adds one source-backed 2016 topic, with no new identity or member-year.';
matrix.rows.push(matrixRow);
matrix.counts.rows = 404; matrix.counts.checks = 403; matrix.counts.gap = 386;

const batchCounts = { sources: 6, claims: 7, group_events_added: 5, group_events_updated: 0, member_event_rows_added: 1, member_event_candidates_added: 1,
  member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 1, identities_added: 0, date_presence_facts_added: 1,
  date_evidence_rows_added: 1, matrix_rows_added: 1, annual_topic_counts_added: 1 };
const batchNote = 'H416 adds the 2016 group sports day as a points-table plus PK-final tournament, its HKT48 late-entry dodgeball upset, NGT48 Team NIII’s first-time overall win, Yokoyama’s closing announcement linking to the Kobe Janken event, the ticketless Keyaki Hiroba merchandise route, and the later winner-team DVD/BD promotion. Adds six sources, seven claims, five group-event rows, one dated Yokoyama work candidate/date fact and one counted 2016 topic; no identities or member-years, runtime remains research-only.';
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.date_evidence.length; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H416'; summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 6; summary.latest_batch_claims_added = 7; summary.latest_batch_group_events_added = 5; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 1; summary.latest_batch_member_event_candidates_added = 1; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_member_years_updated = 1; summary.latest_batch_member_year_names_updated = '横山由依@2016';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 1; summary.latest_batch_date_evidence_facts_added = 1; summary.latest_batch_date_evidence_rows_added = 1;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = '横山由依'; summary.latest_batch_member_year_pairs = '横山由依@2016';
summary.latest_batch_completed_member_topics = 1; summary.latest_batch_completed_member_topic_names = '横山由依';
summary.latest_batch_topic_counts = { [yokoyamaTopic]: 1 }; summary.latest_batch_member_event_candidates_counted = 1;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_topic_counts_by_member = { 横山由依: 1 };
summary.latest_batch_counts = batchCounts; summary.latest_research_batch_counts = batchCounts;
summary.h416_sources_added = 6; summary.h416_claims_added = 7; summary.h416_group_events_added = 5; summary.h416_group_events_updated = 0;
summary.h416_member_event_candidates_added = 1; summary.h416_member_years_added = 0; summary.h416_member_years_updated = 1; summary.h416_identities_added = 0;
summary.h416_date_presence_facts_added = 1; summary.h416_runtime_changed = false; summary.h416_matrix_rows_added = 1;
summary.h416_member_topics_counted = 1; summary.h416_topic_counts = { [yokoyamaTopic]: 1 };
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote; summary.latest_batch_note = batchNote;
summary.latest_batch_source_note = 'Directly opened official ticketing, merchandise, DVD/BD follow-up notices and contemporary Mynavi and WEBザテレビジョン reports. The official YouTube promotional clip is retained as official channel metadata; no footage was downloaded or copied.';
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

const currentTotals = "historyMatrix.counts.rows===403&&historyMatrix.counts.checks===402&&historyMatrix.counts.gap===385&&sources.length===1642&&claims.length===1674&&groupEvents.length===1233&&memberEvents.length===4427&&coverage.counts.source_member_event_candidate_rows===4427&&memberRosterRegister.counts.member_date_evidence_facts===2894&&researchSummary.latest_research_batch==='H415'&&researchSummary.latest_batch_runtime_changed===false";
const forwardTotals = "historyMatrix.counts.rows>=403&&historyMatrix.counts.checks>=402&&historyMatrix.counts.gap>=385&&sources.length>=1642&&claims.length>=1674&&groupEvents.length>=1233&&memberEvents.length>=4427&&coverage.counts.source_member_event_candidate_rows>=4427&&memberRosterRegister.counts.member_date_evidence_facts>=2894&&['H415','H416'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
let validator = validatorOriginal;
need(validator.includes(currentTotals), 'Cannot locate H415 exact totals in the research validator.');
validator = validator.replace(currentTotals, forwardTotals);
validator = validator.replace(/'H415'(?=\])/g, "'H415','H416'");
const h416Check = [
  "check('H416 preserves the 2016 sports-day points/PK split, late-entry exception, alternate access and Yokoyama topic',()=>{",
  "  const src=['AKB15-S1645','AKB15-S1646','AKB15-S1647','AKB15-S1648','AKB15-S1649','AKB15-S1650'].map(id=>sources.find(x=>x.id===id));",
  "  const cls=['AKB15-C1675','AKB15-C1676','AKB15-C1677','AKB15-C1678','AKB15-C1679','AKB15-C1680','AKB15-C1681'].map(id=>claims.find(x=>x.id===id));",
  "  const access=groupEvents.find(x=>x.id==='akb-2016-group-sportsday-ticket-access'),event=groupEvents.find(x=>x.id==='akb-2016-group-sportsday-completed-results'),hkt=groupEvents.find(x=>x.id==='akb-2016-group-sportsday-hkt-dodgeball'),merch=groupEvents.find(x=>x.id==='akb-2016-group-sportsday-ticketless-merch'),followup=groupEvents.find(x=>x.id==='akb-2016-group-sportsday-ngt-dvd-cm-followup');",
  "  const row=memberEvents.find(x=>x.id==='akb15-member-h416-yokoyama-sportsday-closing'),year=coverage.member_years.find(x=>x.id==='akb-person:dcd620ed3005@2016'),facts=memberRosterRegister.date_evidence.filter(x=>x.source_ids.includes('AKB15-S1648')),matrix=historyMatrix.rows.find(x=>x.id==='H416'),report=readFileSync(resolve(root,'docs/research/akb-2016-group-sportsday-team-tournament-access-h416.md'),'utf8');",
  "  requireValue(src.length===6&&src[0]?.retrieval_status.includes('directly_opened_official_full_notice')&&src[1]?.retrieval_status.includes('directly_opened_official_merchandise')&&src[2]?.retrieval_status.includes('contemporaneous')&&src[3]?.retrieval_status.includes('contemporaneous'),'H416 must retain official access sources and directly opened event reports.');",
  "  requireValue(cls.length===7&&cls[0]?.claim.includes('¥5,800')&&cls[1]?.claim.includes('185')&&cls[1]?.claim.includes('PK')&&cls[2]?.claim.includes('航空機トラブル')&&cls[3]?.claim.includes('首次參賽')&&cls[5]?.claim.includes('無演唱會門票')&&cls[6]?.claim.includes('冬季發售計畫'),'H416 claims must keep ticket access, point/PK results, named outcomes, ticketless goods and the later media plan distinct.');",
  "  requireValue(access?.ticketing?.selection.includes('lottery')&&access?.ticketing?.player_application_or_award_assumed===false&&event?.format?.top_three_points?.[0]?.team==='SKE48 Team KII'&&event?.format?.overall_winner==='NGT48 Team NIII'&&event?.format?.first_appearance===true&&event?.related_event_ids.includes('akb-2016-janken-kobe-tournament-result'),'H416 must distinguish points leader from overall PK champion and link the October Janken event.');",
  "  requireValue(hkt?.result?.winner==='HKT48'&&hkt?.result?.special_access_due_to_late_arrival.includes('aircraft disruption')&&merch?.access_conditions?.ticket_required===false&&merch?.access_conditions?.exchange_area_provided===false&&followup?.follow_up?.winning_team_featured==='NGT48 Team NIII','H416 must preserve HKT’s event-specific late-entry route, ticketless shopping and delayed winner-media route.');",
  "  requireValue(row?.member_id==='akb-person:dcd620ed3005'&&row?.member_year_counted===true&&row?.related_event_ids.includes('akb-2016-janken-kobe-tournament-result')&&year?.counted_topic_ids.includes('yokoyama_2016_group_sportsday_closing_and_janken_announcement')&&year?.counted_topic_count===2&&facts.length===1&&facts[0]?.date_value==='2016-08-06','H416 must add one sourced Yokoyama topic/date without creating an identity or member-year.');",
  "  requireValue(matrix?.runtime_status==='gap'&&matrix.runtime_verified===false&&matrix.partial_mechanism_verified===false&&report.includes('票務')&&report.includes('積分榜首')&&report.includes('PK總冠軍')&&report.includes('research-only')&&historyMatrix.counts.rows===404&&historyMatrix.counts.checks===403&&historyMatrix.counts.gap===386&&sources.length===1648&&claims.length===1681&&groupEvents.length===1238&&memberEvents.length===4428&&coverage.counts.source_member_event_candidate_rows===4428&&memberRosterRegister.counts.member_date_evidence_facts===2895&&researchSummary.latest_research_batch==='H416'&&researchSummary.latest_batch_runtime_changed===false,'H416 totals and research-only boundary must reconcile.');",
  "});"
].join('\n');
need(validator.includes("check('H415 separates the 2016 Kobe Janken") && !validator.includes("check('H416 preserves the 2016 sports-day"), 'Cannot find H415 validator insertion point or H416 check already exists.');
validator = validator.replace("check('H415 separates the 2016 Kobe Janken", h416Check + "\ncheck('H415 separates the 2016 Kobe Janken");

const report = `# H416｜2016年AKB48 Group運動會：積分、PK與遲到入場後的逆轉

## 可核實的賽事骨架

- AKB48官方公告把8月6日「第2回AKB48グループ チーム対抗大運動会」和8月7日「第一黨感謝祭」並列作兩日節目，但它們是兩場不同活動。運動會在さいたまスーパーアリーナ舉行，12:00開場、14:00開演，普通席與家庭席各¥5,800；一般申請在7月25日至28日，超額抽選，結果7月29日公布，另有取消候補抽選。申請要有グループチケットセンター帳戶，入場有本人確認及禁止轉讓等條款。[官方票務公告](https://www.akb48.co.jp/news/detailpage/6472696)
- マイナビ與WEBザテレビジョン的翌日報道都記錄13隊、四項競賽，再以積分榜前三名進行PK淘汰賽。積分榜首SKE48 Team KII有185分、HKT48有120分、NGT48 Team NIII有85分；之後的PK總冠軍卻是初參戰的NGT48 Team NIII。遊戲資料必須保留「長賽程積分第一」和「最後決賽獲勝」兩種不同勝利條件，不能壓成一張簡單排名。[マイナビ同期報道](https://news.mynavi.jp/article/20160807-a035/)；[WEBザテレビジョン同期報道](https://thetv.jp/news/detail/83713/)
- HKT48因航空機トラブル延後到場，錯過最初躲避球輪次。報道指出主辦方另安排HKT與已晉級的SKE隊爭決賽席；HKT在第二個球投入後反勝。這是該屆賽事為遲到團體安排的特殊賽程，不代表玩家遇到交通意外時也能「補賽」。
- NGT48 Team NIII在PK先以2比1擊敗HKT，再以2比1擊敗積分榜首Team KII。同期報道特別記錄加藤美南、山口真帆入球，山田野絵任門將，及北原里英領取優勝旗。她們的名字和行動是報道確認的團體公開賽事角色；沒有把她們添加成AKB48成員身份或推定完整2016在籍資料。
- WEBザテレビジョン記錄横山由依在閉幕時總結新團體得勝，並宣布10月10日神戶世界紀念館的猜拳大會。這連起同年兩種賽制：運動會先累計各項積分再踢PK；猜拳大會則以淘汰對戰追逐Center與單曲。這裡只核實她的公開工作與活動公告，不推測玩家是否在場聽到。[神戶猜拳大會資料](akb-2016-janken-kobe-bracket-and-fan-access-h415.md)

## 現場以外的入口

官方商品頁提供一條不需要演唱會門票的低承諾路線：8月6日けやきひろば09:00起售運動會T-shirt（¥2,600）、毛巾（¥1,550）和五張隨機生寫真（¥1,050）。活動入場門票與購物資格分開；現場不設交換區，販售時間會調整，天氣等情況也可能令販售中止。8月7日感謝祭商品與總選舉成員飲品是隔日內容，不能算成本活動的周邊或特典。[官方商品頁](https://www.akb48.co.jp/daiundoukai_kansyasai_2016/goods/)

9月官方又公開優勝隊NGT48出演的DVD／BD CM，並公告預定電視播放時段、冬季發售計畫與預約抽選活動。這使「當日不能去」仍有延後補看或在節目宣傳中第一次發現賽果的可能；節目接收、地區能否收看、個人有沒有看過或買過都未知。[官方後續公告](https://www.akb48.co.jp/news/detailpage/7792267)；[官方頻道影片中繼資料](https://www.youtube.com/watch?v=qiG1jsToubk)

## 可以轉成不同人生遭遇的玩法草案（research-only）

- **搶票與假期**：角色若在7月看到公告，可決定是否花時間申請抽選。收入只影響能否承擔票價、交通與住宿；輪班表、週末值班、照顧責任或考試影響能否出發。抽中票仍不會替角色自動排出假期。玩家也可不申請，之後看到賽後報道。
- **只有半天空檔**：角色即使沒有入場票，若住得近且9時前能到けやきひろば，仍可能選擇只去物販、只買低價紀念品，或完全不消費。這條路會受販售時段、天氣、交通與現場庫存影響；不購物也不會失去粉絲身分。
- **追隊伍還是追某項運動**：玩家可預先選擇關注一隊、跟看躲避球等某項、看整個積分榜，或等候PK決賽。普通競賽的積分名次與最後冠軍不同，結局回憶可分別記住「最穩的隊伍」和「最後一球逆轉」。這些是玩家記憶分類，不宣稱全場觀眾或整個飯圈有同一評價。
- **後來才入坑**：錯過現場的人可在9月從優勝隊CM或其居住地可收看的節目接觸賽事，再選擇是否尋找DVD／BD或朋友整理的結果。這不預設所有地區都收到同一節目，也不把未核實的發售日、購買或完整觀看寫成史實。
- **活動連鎖**：横山由依在閉幕公布10月神戶猜拳大會，運動會的「積分後PK」可以成為玩家理解下一場淘汰賽的提示。老飯可以把兩場看成同年的賽事季，新飯可以從運動會CM或猜拳單曲反向回看；兩種時間線都可成立。

可由實際選擇形成「賽程追蹤員」「けやきひろば短停留」「賽後回看派」等個人紀念標記；稱號代表角色真的走過哪條路，不以課金或到場作唯一成功。上述所有遭遇和分支尚未接入runtime，也沒有實玩證據。

## 範圍與驗收

新增6來源、7主張、5群體事件；新增横山由依一筆2016公開工作候選及日期presence，連結其既有2016人年，題材數由1增至2。沒有新增身份或人年，完整成員人年分母仍unknown。HKT48、Team NIII與Team KII的具名賽事角色留在群體事件資料，沒有擴成AKB身份。矩陣H416為research-only；runtime／存檔／replay與凍結v0.11沒有修改。指定研究驗收器結果記錄於PROGRESS.md。
`;

const progressLine = '- [x] H416｜2016年團體運動會：新增6來源／7主張／5群體事件／1名成員公開工作候選／1日期presence；拆清四項積分榜與PK總決賽，保留HKT48因航班延誤後進場及躲避球逆轉、NGT48 Team NIII首次參賽奪總冠軍、横山由依閉幕公布10月神戶猜拳大會。另補免門票けやきひろば物販及優勝隊DVD／BD廣告後續。横山由依2016人年新增一題（由1增至2）；無新身份或人年，完整成員人年分母仍unknown。總庫1,648來源／1,681主張／1,238群體研究記錄／4,428成員候選；421身份／1,070已知人年（分母unknown）／2,895日期證據；矩陣404列／403 checks／386 gaps／16 partial／2 reference-only／0 full。指定研究驗收器422/422 PASS、0 FAIL。research-only，凍結v0.11不變。詳見[H416研究稿](' + reportPath + ').';
const taskLine = '- [x] H416：研究2016年第二回AKB48 Group團體運動會，核對官方票務及可免票物販、積分榜後PK決戰、HKT48遲到後的特別賽程與NGT48 Team NIII初優勝，以及横山由依閉幕公布神戶猜拳大會和賽後優勝隊宣傳。新增6來源／7主張／5群體事件／1名成員候選／1日期presence；横山由依既有人年加1題，不建新身份或人年。保留電視／影像存取、玩家假期與參與未知。驗收矩陣H416；詳見[H416研究稿](' + reportPath + ').';
const debugLine = '- H416 adds six sources / seven claims / five group events / one counted 横山由依 work topic and one exact-date presence. It separates the points-table leader (SKE48 Team KII) from the overall PK winner (NGT48 Team NIII), records HKT48’s event-specific late-entry arrangement and dodgeball win, and links Yokoyama’s closing announcement to the already indexed Kobe Janken event. Official goods establish a no-ticket Keyaki Hiroba route; the later NGT48 DVD/BD promotion is a separate delayed entry. No new identities/member-years; totals: 1,648 sources / 1,681 claims / 1,238 group events / 4,428 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 404 rows / 403 checks / 386 gaps / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.';
const inventoryLine = '### H416｜2016年團體運動會：積分榜、PK決勝、免票物販與賽後入口（S1645–S1650／C1675–C1681）\n- [AKB48官方票務公告](https://www.akb48.co.jp/news/detailpage/6472696)記8月6日さいたまスーパーアリーナ、指定席／家庭席¥5,800及抽選申請日期；8月7日第一黨感謝祭是另一場活動。\n- [マイナビニュース](https://news.mynavi.jp/article/20160807-a035/)與[WEBザテレビジョン](https://thetv.jp/news/detail/83713/)提供同期完成賽事、積分及PK結果、HKT48延後到場、NGT Team NIII取勝與横山由依閉幕公布猜拳大會的報道；評論／觀眾反應不泛化。\n- [官方運動會商品頁](https://www.akb48.co.jp/daiundoukai_kansyasai_2016/goods/)列けやきひろば免票購物入口、價格、無交換區及天候中止條款；8月7日感謝祭商品與飲品另列。\n- [AKB48官方DVD／BD公告](https://www.akb48.co.jp/news/detailpage/7792267)及[官方YouTube頻道中繼資料](https://www.youtube.com/watch?v=qiG1jsToubk)確認優勝隊NGT48的賽後宣傳片路線；未據此推定玩家收看、預約或實體產品確切發售日。横山由依既有2016人年新增一個有來源題材，其他NGT具名角色留在群體活動層。詳見[H416研究稿](' + reportPath + ')。';
const readmeProgressLine = progressLine;
let progress = readText('PROGRESS.md');
need(progress.includes('- [x] H415'), 'Cannot find H415 progress anchor.');
progress = progress.replace('- [x] H415', progressLine + '\n- [x] H415');
let handoff = readText('CODEX_HANDOFF.md');
const handoffAnchor = '## Latest checkpoint — H415';
need(handoff.includes(handoffAnchor), 'Cannot find latest H415 handoff checkpoint.');
handoff = handoff.replace(handoffAnchor, '## Latest checkpoint — H416\n' + progressLine + '\n\n## Previous checkpoint — H415');
let debug = readText('DEBUG_HANDOFF.md');
const debugAnchor = '## Current checkpoint — after H415';
need(debug.includes(debugAnchor), 'Cannot find H415 debug checkpoint.');
debug = debug.replace(debugAnchor, ['## Current checkpoint — after H416', debugLine,
  '- Research-only. Do not edit runtime, saves, replay or frozen v0.11. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue deduplicated 2005–2026 research from verified event and member-year gaps; preserve shared group topics and avoid forced personal highlights.'].join('\n') + '\n\n' + debugAnchor);
let tasks = readText('TASKS.md'); need(tasks.includes('- [x] H415'), 'Cannot find H415 task anchor.'); tasks = tasks.replace('- [x] H415', taskLine + '\n- [x] H415');
let inventory = readText('SOURCE_INVENTORY.md'); need(inventory.includes('### H415'), 'Cannot find H415 source inventory anchor.'); inventory = inventory.replace('### H415', inventoryLine + '\n\n### H415');
const insertAfterTitle = (content, line) => { const lines = content.split(/\r?\n/); need(lines.length > 1, 'Missing title line for status insertion.'); return lines[0] + '\n\n' + line + '\n\n' + lines.slice(1).join('\n'); };
let readme = insertAfterTitle(readText('README.md'), readmeProgressLine);
let researchReport = insertAfterTitle(readText('RESEARCH_REPORT.md'), readmeProgressLine);

need(!existsSync(resolve(root, backupDir)), 'H416 backup folder already exists; refusing to overwrite it.');
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of filesToBackup) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));
writeText('PROGRESS.md', progress); writeText('CODEX_HANDOFF.md', handoff); writeText('DEBUG_HANDOFF.md', debug);
writeText('TASKS.md', tasks); writeText('SOURCE_INVENTORY.md', inventory); writeText('README.md', readme); writeText('RESEARCH_REPORT.md', researchReport);
writeText(reportPath, report);
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.coverage, coverage); writeJson(paths.roster, roster); writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeText(paths.validator, validator);
console.log(JSON.stringify({ batch: 'H416', backup: backupDir, batchCounts, totals: {
  sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length,
  identities: coverage.counts.unique_member_identity_records, knownMemberYears: coverage.counts.known_verified_member_year_records,
  topicYearsMeetingTarget: coverage.counts.member_years_meeting_assigned_topic_target, topicYearsBelowTarget: coverage.counts.member_years_below_assigned_topic_target,
  dateFacts: roster.date_evidence.length, matrix: matrix.counts
} }, null, 2));
