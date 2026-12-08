import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const people = read('data/research/2026-10-25-member-chronology/staged-members.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const expected = { sources: 995, claims: 1002, events: 827, memberEvents: 3127 };
if (Object.keys(expected).some((key) => before[key] !== expected[key])) throw new Error(`H192 base changed: ${JSON.stringify(before)}`);
if (matrix.rows.some((row) => row.id === 'H192')) throw new Error('H192 already exists; refusing duplicate application');
for (let n = 996; n <= 1004; n++) if (sources.some((row) => row.id === `AKB15-S${n}`)) throw new Error(`Source already exists: AKB15-S${n}`);
for (let n = 1003; n <= 1011; n++) if (claims.some((row) => row.id === `AKB15-C${n}`)) throw new Error(`Claim already exists: AKB15-C${n}`);

const norm = (name) => name.normalize('NFKC').replace(/\s/gu, '');
const peopleByName = new Map(people.map((person) => [norm(person.name_ja), person]));
const candidateByName = new Map();
for (const row of memberEvents) {
  if (row.member_id?.startsWith('akb-candidate:')) candidateByName.set(norm(row.member_name_ja), row.member_id);
}
const aliasToCanonical = new Map([['木崎ゆりあ', '木﨑ゆりあ']]);
const resolveMember = (sourceName) => {
  const canonicalName = aliasToCanonical.get(sourceName) ?? sourceName;
  const person = peopleByName.get(norm(canonicalName));
  if (person) return { member_id: person.id, canonicalName: person.name_ja, cohort: person.cohort, counted: true, mapped: true };
  const candidateId = candidateByName.get(norm(canonicalName));
  if (candidateId) return { member_id: candidateId, canonicalName, cohort: '3期', counted: false, mapped: false };
  return null;
};

const sourcesAdded = [
  {
    id: 'AKB15-S996', title: 'AKB48官方公告：第3回AKB48紅白対抗歌合戦舉辦與活動說明',
    url: 'https://www.akb48.co.jp/news/detailpage/13628', published_at: '2013-12-03',
    publication_date_status: 'The official notice displays 2013-12-03; its legacy news endpoint now returns 404 to direct fetch, while the indexed official notice remains readable.',
    retrieved_at: '2026-10-29', source_level: 'A_official_event_announcement',
    observed_via: 'Official AKB48 search-index result reproduces the dated notice. It describes the annual red/white performance competition, date 2013-12-17, doors 17:00, scheduled start 18:00 at TOKYO DOME CITY HALL, and jokes that this is not the NHK New Year’s Eve program for「恋チュン新規」readers. Treat the joke as the official notice’s copy, not a general fan label or a fact about newcomers.',
    content_sensitivity: 'public event announcement and attributed official editorial copy', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1003'],
  },
  {
    id: 'AKB15-S997', title: 'AKB48官方公告：第3回AKB48紅白対抗歌合戦一般售票條件',
    url: 'https://www.akb48.co.jp/news/detailpage/13688', published_at: '2013-12-08',
    publication_date_status: 'The official notice displays 2013-12-08; the legacy news endpoint now returns 404 to direct fetch, while the indexed official notice remains readable.',
    retrieved_at: '2026-10-29', source_level: 'A_official_ticket_notice',
    observed_via: 'Official AKB48 search-index result reproduces the dated general-sale notice: 2013-12-17 at TOKYO DOME CITY HALL, reserved seats ¥4,800, maximum two tickets per application, pickup through 7-Eleven or FamilyMart, no transfer/resale, preschool children excluded, and some seats may have restricted views. It provides no application total or probability of winning.',
    content_sensitivity: 'public ticketing and venue rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1004'],
  },
  {
    id: 'AKB15-S998', title: 'AKB48官方公告：第3回AKB48紅白対抗歌合戦電影館直播與戲院票',
    url: 'https://www.akb48.co.jp/news/detailpage/13721', published_at: '2013-12-10',
    publication_date_status: 'Official notice is dated 2013-12-10 and was directly opened; it describes the event and viewing arrangements for December 17.',
    retrieved_at: '2026-10-29', source_level: 'A_official_liveviewing_notice',
    observed_via: 'Directly opened the official notice. It says many ticket applications had been received and a cinema liveviewing was added at 129 locations;「映画館票」would return. It lists live viewing from 18:00 at all venues, a 19:00 catch-up showing at some venues, and ¥2,400 admission. The notice does not establish overseas availability, the number of unique viewers, a vote weight, or any individual’s access.',
    content_sensitivity: 'public screening and audience participation rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1005'],
  },
  {
    id: 'AKB15-S999', title: '日刊スポーツ同期報道：第3回紅白對抗歌合戰分組與參演名單公告',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20131210-1229735.html', published_at: '2013-12-10T22:26:00+09:00',
    publication_date_status: 'Contemporaneous Nikkansports article is timestamped 2013-12-10 22:26 JST.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_pre_event_roster_report',
    observed_via: 'Directly opened the complete article. It reports the announced red/white allocation, Watanabe Mayu as red captain and Yokoyama Yui as white captain (first time in those roles), plus the scheduled participation of AKB48, SKE48, NMB48 and HKT48 members. This is an advance roster announcement, not a complete actual-attendance or performance-by-song report.',
    content_sensitivity: 'public event roster and role assignment', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1006'],
  },
  {
    id: 'AKB15-S1000', title: 'MANTANWEB同期報道：白組勝利、172人出演報道與國立競技場驚喜公告',
    url: 'https://mantan-web.jp/article/20131217dog00m200063000c.html', published_at: '2013-12-17T22:40:00+09:00',
    publication_date_status: 'Contemporaneous MANTANWEB report is timestamped 2013-12-17 22:40 JST.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_event_and_announcement_report',
    observed_via: 'Directly opened the report. MANTAN describes 172 performers, Watanabe Mayu and Yokoyama Yui as captains, Yokoyama’s white team winning, and the announcement of March 29 solo and March 30 group concerts at the National Stadium. Billboard Japan separately reports 129 members appearing; preserve the conflict and do not choose or average the two counts.',
    content_sensitivity: 'public performance count, result and scheduled concert announcement', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1007','AKB15-C1009'],
  },
  {
    id: 'AKB15-S1001', title: 'Billboard JAPAN同期報道：紅白表演選曲、具名成員與後續演唱會日程',
    url: 'https://www.billboard-japan.com/d_news/detail/17080/2', published_at: '2013-12-18T12:10:00+09:00',
    publication_date_status: 'Contemporaneous Billboard JAPAN article is timestamped 2013-12-18 12:10 JST and was directly opened.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_setlist_and_named_performance_report',
    observed_via: 'Directly opened the full report and its setlist. It lists selected named units and solos including「まこきー」「ラッパ練習中」「Dear J」「2人はデキテル」「波乗りかき氷」「君だけにChu!Chu!Chu!」「友達より大事な人」「誘惑のガーター」「君の名は希望」「深呼吸」「渚のCHERRY」and group songs. It reports 129 members appeared, differing from MANTAN’s 172. It lists the six future National Stadium/Saitama Super Arena concert and Request Hour dates.',
    content_sensitivity: 'public setlist, named stage work and scheduled dates', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1007','AKB15-C1008','AKB15-C1009'],
  },
  {
    id: 'AKB15-S1002', title: 'AKB48官方第6回特設頁：2011–2015年紅白對抗歌合戰回顧',
    url: 'https://www.akb48.co.jp/akb48_kouhaku_6th/', published_at: null,
    publication_date_status: 'Official retrospective page covers the sixth event in 2016 and includes a 2013 setlist/result archive; the archive section’s original publication date is not exposed, and direct page fetch returned 404 while the official indexed section was readable.',
    retrieved_at: '2026-10-29', source_level: 'A_official_later_retrospective_indexed',
    observed_via: 'Official AKB48 search-index result for the sixth-event feature reproduces its 2013 setlist and says the white team won 8–3. Because the archive section’s first-publication date is unknown, the exact score is not backdated as player knowledge on 2013-12-17. The 2013 winner itself is independently confirmed by same-day MANTAN and next-day Billboard reports.',
    content_sensitivity: 'public retrospective competition result and setlist', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1011'],
  },
  {
    id: 'AKB15-S1003', title: 'AKB48官方公告：第3回紅白對抗歌合戰DVD及Blu-ray預約發售',
    url: 'https://www.akb48.co.jp/news/detailpage/14515', published_at: '2014-02-14',
    publication_date_status: 'Official notice is indexed as dated 2014-02-14; its legacy news endpoint now returns 404 to direct fetch.',
    retrieved_at: '2026-10-29', source_level: 'A_official_home_video_preorder_notice',
    observed_via: 'Official AKB48 search-index result reproduces the dated notice: DVD and Blu-ray release on 2014-04-09, preorder period 2014-02-14 through 2014-04-08, a two-disc package, booklet and randomly included photos. The catalogue is the safer evidence for the actual release date; preorder details do not show that a particular fan bought or watched it.',
    content_sensitivity: 'public home-video offer and product terms', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1010'],
  },
  {
    id: 'AKB15-S1004', title: 'HKT48官方唱片目錄：第3回紅白對抗歌合戰DVD／Blu-ray曲目與發售日',
    url: 'https://www.hkt48.jp/discography/group/30', published_at: null,
    publication_date_status: 'Current official catalogue directly lists the DVD and Blu-ray release date as 2014-04-09 and identifies the 2013-12-17 event; original catalogue publication date is unknown.',
    retrieved_at: '2026-10-29', source_level: 'A_official_catalogue_and_later_setlist_record',
    observed_via: 'Directly opened the official HKT48 catalogue page. It lists two-disc DVD and Blu-ray editions dated 2014-04-09, describes the December 17 event and records 33 numbered setlist entries plus making-of and member-commentary bonus video. It does not prove any fan purchased or viewed the release.',
    content_sensitivity: 'public home-video release and setlist metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1008','AKB15-C1010'],
  },
];

const claimsAdded = [
  {
    id: 'AKB15-C1003', claim: 'AKB48官方於2013-12-03公布第3回「AKB48紅白対抗歌合戦」於12月17日在TOKYO DOME CITY HALL舉行，預定17:00開場、18:00開演；官方公告另以玩笑口吻解釋這不是NHK大晦日節目。這是48集團成員分紅白交替表演的內部年度活動，不能與NHK紅白歌合戦合併。',
    source_ids: ['AKB15-S996'], event_date: '2013-12-17', known_since: '2013-12-03',
    date_precision: 'Official announcement dated December 3 states the December 17 venue and planned doors/start times; these are scheduled times, not verified actual start time.',
    verification_status: 'official_event_announcement; planned_start_not_actual_start; internal_event_distinguished_from_nhk', claim_type: '2013_THIRD_AKB48_RED_WHITE_ANNOUNCEMENT', module: 'EVENT_IDENTITY_AND_EARLY_FAN_KNOWABILITY', sensitivity: 'public event schedule and official editorial copy', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Use the official newcomer joke only as dated source copy, not as a general fan label or gatekeeping norm; allow a newcomer to confuse, learn, ignore or miss the event.',
  },
  {
    id: 'AKB15-C1004', claim: '2013-12-08官方一般售票公告列指定席4,800円、每次申請最多兩張、於7-Eleven或FamilyMart取票、禁止轉讓與轉售；部分座位可能較難看清舞台。來源未公布申請數或中選率，故不推導抽中機率。',
    source_ids: ['AKB15-S997'], event_date: '2013-12-17', known_since: '2013-12-08',
    date_precision: 'Official general-sale notice is dated December 8; price and ticket conditions apply to the announced December 17 performance.',
    verification_status: 'official_ticket_conditions; demand_probability_and_individual_result_unknown', claim_type: '2013_THIRD_AKB48_RED_WHITE_GENERAL_TICKET_TERMS', module: 'TIME_MONEY_AND_TICKET_ACCESS', sensitivity: 'public ticketing rules', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Budget and travel can shape a choice to apply, skip, or follow news; do not invent a win probability, a resale route, or guaranteed attendance.',
  },
  {
    id: 'AKB15-C1005', claim: '官方於2013-12-10因門票申請踴躍而加開全國129處電影館直播；既有「映画館票」恢復。全場直播預定18:00開始，部分影院提供19:00追蹤放映，票價2,400円。公告未證明海外可用、不同影城的票數如何換算、或任何個人能否買到／前往。',
    source_ids: ['AKB15-S998'], event_date: '2013-12-17', known_since: '2013-12-10',
    date_precision: 'Official notice dated December 10 lists the planned December 17 live and catch-up start times; exact local cinema availability depends on the venue list.',
    verification_status: 'official_screening_route_and_cinema_vote_notice; overseas_access_and_individual_availability_unknown', claim_type: '2013_THIRD_AKB48_RED_WHITE_CINEMA_LIVEVIEWING', module: 'REGIONAL_ACCESS_AND_REMOTE_PARTICIPATION', sensitivity: 'public screening access and vote participation', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Treat a listed venue as an option, not a guaranteed seat or feasible journey; do not turn the single cinema vote into an invented individual ballot or a vote weight.',
  },
  {
    id: 'AKB15-C1006', claim: '日刊スポーツ於2013-12-10 22:26報道紅組由渡辺麻友、白組由横山由依首次擔任隊長，並刊出AKB48、SKE48、NMB48、HKT48的預定分組名單。這是活動前名單，不是完整演出後到場表，也不能單憑預告推定每位成員實際演出。',
    source_ids: ['AKB15-S999'], event_date: '2013-12-17', known_since: '2013-12-10T22:26:00+09:00',
    date_precision: 'Nikkansports article timestamped 2013-12-10 22:26 JST; it reports the pre-event allocation and captains.',
    verification_status: 'contemporaneous_pre_event_captain_and_roster_notice; actual_attendance_not_inferred', claim_type: '2013_THIRD_AKB48_RED_WHITE_CAPTAINS_AND_SCHEDULED_ROSTER', module: 'MEMBER_TIMELINE_AND_GROUP_CROSSOVER', sensitivity: 'public member role and scheduled allocation', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Use role assignments as a way to build anticipation; preserve roster/attendance uncertainty and do not assign a loss as a personal failure.',
  },
  {
    id: 'AKB15-C1007', claim: '同期報道確認2013-12-17活動舉行、橫山由依率領白組勝出。出演人數報道有差異：MANTAN寫172人，Billboard JAPAN寫129名成員；兩者不能合併成確定總數。Billboard明列不同年代與姊妹團的跨隊歌目，但未提供逐人實際到場驗證名冊。',
    source_ids: ['AKB15-S1000','AKB15-S1001'], event_date: '2013-12-17', known_since: '2013-12-17T22:40:00+09:00',
    date_precision: 'MANTAN report timestamped 22:40 JST on event day; Billboard report published 2013-12-18 12:10 JST. Exact event end and venue roll-call are not stated.',
    verification_status: 'contemporaneous_reports_agree_on_event_and_white_team_win_but_conflict_on_172_vs_129_participants', claim_type: '2013_THIRD_AKB48_RED_WHITE_EVENT_AND_RESULT', module: 'CUP_EVENT_RESULT_AND_SOURCE_DISAGREEMENT', sensitivity: 'public event result and conflicting attendance counts', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not pick a participant total, infer how many people voted, or make winning a player success condition; the contest is a single event, not a league season.',
  },
  {
    id: 'AKB15-C1008', claim: '同期Billboard JAPAN具名報道小嶋真子演出「まこきー（わるきー）」、川栄李奈演出「ラッパ練習中」、木崎ゆりあ演出「Dear J」、小嶋陽菜與工作人員北川謙二演出新曲「2人はデキテル」，以及高橋みなみ與OJS48演出「深呼吸」、大島優子表演「渚のCHERRY」。HKT48官方影像目錄確認當晚共有33個編號曲目及跨團曲目；未列名參演者不補造個人故事。',
    source_ids: ['AKB15-S1001','AKB15-S1004'], event_date: '2013-12-17', known_since: '2013-12-18T12:10:00+09:00',
    date_precision: 'Billboard report supplies named performances on December 18 at 12:10 JST; the official HKT48 catalogue later preserves the complete 33-entry order but not the complete named cast.',
    verification_status: 'contemporaneous_named_stage_report_and_official_catalogue_setlist; unlisted_individual_cast_not_inferred', claim_type: '2013_THIRD_AKB48_RED_WHITE_NAMED_PERFORMANCES', module: 'MEMBER_SPOTLIGHTS_AND_CROSSOVER_SONG_MEMORY', sensitivity: 'public stage work and named collaborations', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Use Japanese titles as printed. A player may encounter one unit through attendance, reporting or later video; member-to-player dialogue and universal fan reactions are not implied.',
  },
  {
    id: 'AKB15-C1009', claim: '紅白活動最後的MC期間公布2014年後續行程：3月29日AKB48國立競技場單獨演唱會、3月30日AKB48集團公演；4月4日至6日於さいたまスーパーアリーナ另有SKE48、HKT48、NMB48單獨演唱會及Request Hour。這是2013-12-17的公告，不代表之後每場必定按原計劃舉行。',
    source_ids: ['AKB15-S1000','AKB15-S1001'], event_date: '2013-12-17', known_since: '2013-12-17T22:40:00+09:00',
    date_precision: 'MANTAN and Nikkansports date the surprise announcement to the final MC on December 17; Billboard published the six announced show dates the following day.',
    verification_status: 'contemporaneous_announcement_of_future_concert_dates; later_event_outcomes_not_collapsed', claim_type: '2013_THIRD_AKB48_RED_WHITE_FUTURE_CONCERTS_ANNOUNCEMENT', module: 'DELAYED_EVENT_CHAIN_AND_WORK_LEAVE_PLANNING', sensitivity: 'public concert announcement', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'The player may start saving or request leave, wait for details, follow a local sister-group date, or ignore the announcement; do not promise a ticket or successful future event.',
  },
  {
    id: 'AKB15-C1010', claim: 'AKB官方與HKT48官方唱片目錄均列「第3回AKB48 紅白対抗歌合戦」DVD及Blu-ray於2014-04-09發售；官方預約公告列2月14日至4月8日預約期與雙碟等商品資料。這提供較晚的付費回看選項，但不證明特定角色購買、負擔得起或看過。',
    source_ids: ['AKB15-S1003','AKB15-S1004'], event_date: '2014-04-09', known_since: '2014-02-14',
    date_precision: 'The official preorder notice is dated February 14; the HKT48 official catalogue directly lists April 9 release.',
    verification_status: 'official_home_video_release_date_and_optional_paid_access_route', claim_type: '2014_THIRD_AKB48_RED_WHITE_HOME_VIDEO_RELEASE', module: 'DELAYED_ARCHIVE_AND_RETURNING_FAN_ACCESS', sensitivity: 'public home-video offer', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Allow purchase, borrowing where lawful, later discovery, or no access; spending is not a loyalty measure or an affection score.',
  },
  {
    id: 'AKB15-C1011', claim: 'AKB48官方第6回特設頁的歷代セットリスト索引回載第3回白組以8比3勝出；此精確票數在同期MANTAN與Billboard可見報道中未列，官方索引原始刊登時間也未能核清。因此只保留為官方後來回顧資料，不把8比3設為2013年當晚角色必然知悉的數字。',
    source_ids: ['AKB15-S1002'], event_date: '2013-12-17', known_since: null,
    date_precision: 'The indexed official retrospective contains the score, but its first-publication date is unknown; same-day reports confirm only the white-team win.',
    verification_status: 'official_later_retrospective_score_indexed; earliest_public_knowledge_date_unknown', claim_type: '2013_THIRD_AKB48_RED_WHITE_RECORDED_SCORE_RETROSPECTIVE', module: 'RETROSPECTIVE_KNOWABILITY_BOUNDARY', sensitivity: 'public archived event score', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep the score separate from contemporaneous event knowledge until a dated publication path is verified; do not invent the ballot breakdown.',
  },
];

const mainId = 'akb-2013-third-kouhaku-performance-2013-12-17';
const eventRows = [
  { id: 'akb-2013-third-kouhaku-announced-2013-12-03', group_relation: 'The official notice establishes this as AKB48 Group’s internal red/white performance contest, distinct from the NHK New Year’s Eve program.', event_date: '2013-12-03', known_since: '2013-12-03', kind: 'annual_red_white_event_announcement', source_ids: ['AKB15-S996'], claim_ids: ['AKB15-C1003'], verification_status: 'official_announcement_with_scheduled_time; actual_event_start_not_yet_known', related_event_ids: [mainId], scope_note: 'The playful newcomer-facing copy is official editorial voice. A player may learn the distinction, remain confused, ignore it, or not encounter the notice.' },
  { id: 'akb-2013-third-kouhaku-ticket-terms-2013-12-08', group_relation: 'General-sale conditions create a real but optional money and travel route to the December 17 event.', event_date: '2013-12-17', known_since: '2013-12-08', kind: 'general_ticket_sale_and_access_conditions', source_ids: ['AKB15-S997'], claim_ids: ['AKB15-C1004'], verification_status: 'official_price_and_conditions; ticket_probability_and_personal_result_unknown', related_event_ids: [mainId], scope_note: 'Price, two-ticket limit and transfer ban are documented; application totals, odds and player location/access are unknown.' },
  { id: 'akb-2013-third-kouhaku-roster-announced-2013-12-10', group_relation: 'The pre-event roster report establishes the two captains and cross-group allocation, not final stage attendance.', event_date: '2013-12-17', known_since: '2013-12-10T22:26:00+09:00', kind: 'pre_event_captain_and_group_allocation_notice', source_ids: ['AKB15-S999'], claim_ids: ['AKB15-C1006'], verification_status: 'contemporaneous_pre_event_notice; actual_performance_cast_not_fully_reconstructed', related_event_ids: [mainId], scope_note: 'Scheduled names are not silently upgraded to confirmed attendance. Captain roles may shape anticipation but do not predict a win.' },
  { id: 'akb-2013-third-kouhaku-cinema-liveviewing-2013-12-17', group_relation: 'The official cinema route expands viewing beyond the hall and restores a collective cinema vote; it is a separate access path from the ticket lottery.', event_date: '2013-12-17', known_since: '2013-12-10', kind: 'national_cinema_liveviewing_and_cinema_vote', source_ids: ['AKB15-S998'], claim_ids: ['AKB15-C1005'], verification_status: 'official_129_location_notice_and_2400_yen_terms; personal_seat_and_overseas_access_unknown', related_event_ids: [mainId], actual_attendance: 'The notice specifies 129 screening locations, live and selected catch-up sessions, and a cinema vote. It does not establish a particular viewer or local seat availability.', scope_note: 'A listed cinema, suitable shift, transport and affordable ticket can create a conditional route; skipping or learning from next-day reporting remains valid.' },
  { id: mainId, group_relation: 'The event alternated performances by red and white teams, including cross-group songs, one-off combinations and special collaborations; contemporary reports confirm the white team won.', event_date: '2013-12-17', known_since: '2013-12-17T22:40:00+09:00', kind: 'cross_group_red_white_performance_and_result', source_ids: ['AKB15-S1000','AKB15-S1001','AKB15-S1004'], claim_ids: ['AKB15-C1007','AKB15-C1008'], verification_status: 'event_and_white_team_win_confirmed; attendance_total_conflict_172_vs_129; full_actual_roster_not_reconstructed', member_ids: [], member_names_ja: [], actual_attendance: 'MANTAN reports 172 performers while Billboard Japan reports 129 members. This batch preserves the discrepancy and records only explicitly named performers; it does not state a resolved attendance total.', scope_note: 'This is an authored cup-like rivalry metaphor for a one-night contest, not a literal league, season table or evidence that every fan voted. The archived 8–3 score has an unknown first-publication date and is not backdated into event-day knowledge.' },
  { id: 'akb-2013-third-kouhaku-future-concerts-announced-2013-12-17', group_relation: 'The event’s final-MC reveal opened a future multi-event chain that later included the National Stadium and sister-group arena shows.', event_date: '2013-12-17', known_since: '2013-12-17T22:40:00+09:00', kind: 'surprise_future_concert_schedule_announcement', source_ids: ['AKB15-S1000','AKB15-S1001'], claim_ids: ['AKB15-C1009'], related_event_ids: [mainId,'akb-2014-national-stadium-second-day-cancelled-2014-03-30'], verification_status: 'six_future_show_dates_announced; later outcome not implied by announcement', actual_attendance: 'This is an announcement, not evidence that any fan requested leave, travelled, obtained a ticket, or attended a later concert.', scope_note: 'Leave, travel, budget, family plans and weather can reshape later intentions; the 2014-03-30 cancellation is a separate downstream event and must not be foreshadowed as known in 2013.' },
  { id: 'akb-2014-third-kouhaku-home-video-release-2014-04-09', group_relation: 'The one-night event later became available as a two-disc home-video release, enabling an optional revisit.', event_date: '2014-04-09', known_since: '2014-02-14', kind: 'official_home_video_release_and_later_revisit_route', source_ids: ['AKB15-S1003','AKB15-S1004'], claim_ids: ['AKB15-C1010'], related_event_ids: [mainId], verification_status: 'official_preorder_notice_and_official_catalogue_release_date', actual_attendance: 'A later disc release does not prove purchase, affordability, viewing, or a particular household’s device access.', scope_note: 'A player may buy if budget allows, wait for a lawful later broadcast/archive, read a setlist, or never revisit the event.' },
];

const memberDefs = [
  { name: '小嶋真子', song: 'まこきー（わるきー）', slug: 'mako-key', group: 'white' },
  { name: '西野未姫', song: '波乗りかき氷', slug: 'naminori-kakigori', group: 'white' },
  { name: '岡田奈々', song: '波乗りかき氷', slug: 'naminori-kakigori', group: 'white' },
  { name: '田島芽瑠', song: '波乗りかき氷', slug: 'naminori-kakigori', group: 'white' },
  { name: '朝長美桜', song: '波乗りかき氷', slug: 'naminori-kakigori', group: 'white' },
  { name: '木崎ゆりあ', canonical: '木﨑ゆりあ', song: 'Dear J', slug: 'dear-j', group: 'white' },
  { name: '木崎ゆりあ', canonical: '木﨑ゆりあ', song: '渚のCHERRY', slug: 'nagisa-no-cherry', group: 'white' },
  { name: '小嶋陽菜', song: '2人はデキテル', slug: 'futari-wa-dekiteru', group: 'white' },
  { name: '中村麻里子', song: '上からマリコ', slug: 'ue-kara-mariko', group: 'white', roleExtra: 'One named performer in「上からマリコ」; Billboard lists her with fifteen additional performers but does not identify all fifteen in that setlist entry.' },
  { name: '古畑奈和', song: '走れ! ペンギン', slug: 'hashire-penguin', group: 'white' },
  { name: '矢倉楓子', song: '走れ! ペンギン', slug: 'hashire-penguin', group: 'white' },
  { name: '兒玉遥', song: '走れ! ペンギン', slug: 'hashire-penguin', group: 'white' },
  { name: '渋谷凪咲', song: '走れ! ペンギン', slug: 'hashire-penguin', group: 'white' },
  { name: '北川綾巴', song: '走れ! ペンギン', slug: 'hashire-penguin', group: 'white' },
  { name: '倉持明日香', song: '虫のバラード', slug: 'mushi-no-ballad', group: 'white' },
  { name: '大和田南那', song: '初めてのジェリービーンズ', slug: 'hajimete-no-jelly-beans', group: 'white' },
  { name: '島崎遥香', song: '初めてのジェリービーンズ', slug: 'hajimete-no-jelly-beans', group: 'white' },
  { name: '横山由依', song: '初めてのジェリービーンズ', slug: 'hajimete-no-jelly-beans', group: 'white' },
  { name: '横山由依', topic: '2013_akb_3rd_kouhaku_white_captain_and_winner', song: '白組キャプテン', slug: 'white-captain', group: 'white', sourceIds: ['AKB15-S999','AKB15-S1000'] },
  { name: '山本彩', song: '12月31日', slug: 'december-31', group: 'white' },
  { name: '大島優子', song: '渚のCHERRY', slug: 'nagisa-no-cherry', group: 'white' },
  { name: '岩立沙穂', song: '渚のCHERRY', slug: 'nagisa-no-cherry', group: 'white' },
  { name: '川栄李奈', song: 'ラッパ練習中', slug: 'rappa-renshu-chu', group: 'red' },
  { name: '高橋朱里', song: '君だけにChu!Chu!Chu!', slug: 'kimi-dake-ni-chu', group: 'red' },
  { name: '田野優花', song: '君だけにChu!Chu!Chu!', slug: 'kimi-dake-ni-chu', group: 'red' },
  { name: '大島涼花', song: '君だけにChu!Chu!Chu!', slug: 'kimi-dake-ni-chu', group: 'red' },
  { name: '白間美瑠', song: '君だけにChu!Chu!Chu!', slug: 'kimi-dake-ni-chu', group: 'red' },
  { name: '宮脇咲良', song: '君だけにChu!Chu!Chu!', slug: 'kimi-dake-ni-chu', group: 'red' },
  { name: '峯岸みなみ', song: '友達より大事な人', slug: 'tomodachi-yori-daiji-na-hito', group: 'red' },
  { name: '柏木由紀', song: '誘惑のガーター', slug: 'yuuwaku-no-garter', group: 'red' },
  { name: '渡辺美優紀', song: '誘惑のガーター', slug: 'yuuwaku-no-garter', group: 'red' },
  { name: '竹内美宥', song: '予約したクリスマス', slug: 'yoyaku-shita-christmas', group: 'red' },
  { name: '松井咲子', song: '予約したクリスマス', slug: 'yoyaku-shita-christmas', group: 'red' },
  { name: '北原里英', song: 'マジスカロックンロール', slug: 'majisuka-rock-n-roll', group: 'red' },
  { name: '高城亜樹', song: 'マジスカロックンロール', slug: 'majisuka-rock-n-roll', group: 'red' },
  { name: '藤江れいな', song: 'マジスカロックンロール', slug: 'majisuka-rock-n-roll', group: 'red' },
  { name: '永尾まりや', song: 'マジスカロックンロール', slug: 'majisuka-rock-n-roll', group: 'red' },
  { name: '梅田彩佳', song: 'マジスカロックンロール', slug: 'majisuka-rock-n-roll', group: 'red' },
  { name: '多田愛佳', song: 'マジスカロックンロール', slug: 'majisuka-rock-n-roll', group: 'red' },
  { name: '入山杏奈', song: 'てもでもの涙', slug: 'temo-demo-no-namida', group: 'red' },
  { name: '加藤玲奈', song: 'てもでもの涙', slug: 'temo-demo-no-namida', group: 'red' },
  { name: '松井珠理奈', song: 'ハート・エレキ', slug: 'heart-eleki', group: 'red' },
  { name: '指原莉乃', song: 'サシハラブ!', slug: 'sashihara-love', group: 'red' },
  { name: '高橋みなみ', song: '深呼吸', slug: 'shinkokyu', group: 'red', roleExtra: 'Billboard describes the final contest performance with OJS48, a unit of former police officers; this is a public stage collaboration, not a private fan interaction.' },
  { name: '渡辺麻友', cohort: '3期', generation: 3, memberId: 'akb-candidate:g3-watanabe-mayu', counted: false, song: '君の名は希望', slug: 'kimi-no-na-wa-kibou', group: 'red' },
  { name: '渡辺麻友', cohort: '3期', generation: 3, memberId: 'akb-candidate:g3-watanabe-mayu', counted: false, topic: '2013_akb_3rd_kouhaku_red_captain', song: '紅組キャプテン', slug: 'red-captain', group: 'red', sourceIds: ['AKB15-S999'] },
];

const addedEventIds = [];
for (const row of eventRows) {
  if (events.some((existing) => existing.id === row.id)) throw new Error(`Duplicate event ${row.id}`);
  events.push({ generation: null, member_ids: [], member_names_ja: [], actual_attendance: 'A contemporaneous source reports the event, announcement or access rule; individual fan attendance, access and reaction are not inferred.', playability: 'research_only; possible routes include an application, cinema viewing, news, a lawful later archive, other interests, no access or no encounter. No mandatory purchase, attendance, vote or emotional response.', ...row });
  addedEventIds.push(row.id);
}

const topicSeen = new Set(memberEvents.map((row) => `${row.member_id}|${row.topic_group}`));
const newMemberRows = [];
const unresolvedNames = new Set();
for (const def of memberDefs) {
  const resolved = def.memberId ? { member_id: def.memberId, canonicalName: def.name, cohort: def.cohort, counted: def.counted, mapped: false } : resolveMember(def.name);
  if (!resolved) { unresolvedNames.add(def.name); continue; }
  const cohort = def.cohort ?? resolved.cohort;
  const parsedGeneration = Number(cohort.match(/(\d+)期/u)?.[1] ?? 0) || null;
  const generation = def.generation ?? parsedGeneration;
  const slug = def.slug;
  const topic = def.topic ?? `2013_akb_3rd_kouhaku_${slug}`;
  if (topicSeen.has(`${resolved.member_id}|${topic}`)) throw new Error(`Duplicate member topic ${def.name} ${topic}`);
  const isCaptain = slug.endsWith('captain');
  const sourceIds = def.sourceIds ?? ['AKB15-S1001'];
  const claimIds = isCaptain ? ['AKB15-C1006','AKB15-C1007'] : ['AKB15-C1008'];
  const sourceSpellingNote = def.canonical && def.canonical !== def.name ? `The contemporaneous report prints「${def.name}」and clarifies the uncommon 崎 glyph; this row links to the existing canonical identity「${def.canonical}」without creating a duplicate person.` : '';
  const row = {
    id: `akb15-member-h192-${topic}-${resolved.member_id.replace(/^akb-(?:person|candidate):/u, '')}`,
    generation, cohort, member_id: resolved.member_id, member_name_ja: resolved.canonicalName,
    event_date: '2013-12-17', known_since: isCaptain ? '2013-12-17T22:40:00+09:00' : '2013-12-18T12:10:00+09:00',
    kind: isCaptain ? 'member_publicly_announced_contest_captain_role_and_result' : 'member_named_in_contemporaneous_red_white_performance_report',
    topic_group: topic, related_event_id: mainId, source_ids: sourceIds, claim_ids: claimIds,
    verification_status: isCaptain ? 'Nikkansports reports the assigned captain role before the event; MANTAN confirms the white-team result after the event. No private response is inferred.' : 'Billboard JAPAN contemporaneous report names this member in a performed song or unit; no private dialogue or audience consensus is inferred.',
    content_sensitivity: 'public group performance and member role; no private relationship inferred',
    member_year_counted: resolved.counted,
    research_target_tier: 'One source-backed named public-work topic; no annual quota is filled by inference or repeated wording.',
    participation_role: def.roleExtra ?? `${resolved.canonicalName} is named as a performer in「${def.song}」for the ${def.group} team.`,
    playability: 'research_only; the player may encounter this through an eligible live/cinema route, next-day reporting, or a lawful later recording; a player’s access, reaction or member relationship is not inferred.',
    date_precision: isCaptain ? 'Captain assignment was reported on 2013-12-10; the competition result was reported at 22:40 JST on 2013-12-17.' : 'Billboard JAPAN published the named performance report on 2013-12-18 at 12:10 JST; a live attendee could know earlier, but the event’s precise performance time is not sourced.',
    scope_note: [sourceSpellingNote, 'This row records only the named public role or song, not a complete career summary, personal response, private member-player interaction, or full event cast.'].filter(Boolean).join(' '),
  };
  memberEvents.push(row);
  newMemberRows.push(row);
  topicSeen.add(`${resolved.member_id}|${topic}`);
}

const mappedNames = [...new Set(newMemberRows.map((row) => row.member_name_ja))];
const mainEvent = events.find((row) => row.id === mainId);
mainEvent.member_ids = [...new Set(newMemberRows.map((row) => row.member_id))];
mainEvent.member_names_ja = mappedNames;
mainEvent.actual_attendance += ` Named performer rows cover ${mappedNames.length} mapped identities; the official full cast is not reconstructed.`;

sources.push(...sourcesAdded);
claims.push(...claimsAdded);

const matrixRow = {
  id: 'H192', subject: '2013年第3回AKB48紅白対抗歌合戰：戲院投票、跨團具名舞台與國立競技場驚喜公告', year_range: '2013–2016',
  claim_ids: claimsAdded.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Official event/ticket notices and contemporaneous MANTAN, Nikkansports and Billboard reports establish the December 17 event, ticket/cinema routes, red/white captains, named setlist details, white-team win and the later concert announcement. Two contemporaneous reports conflict on event participant totals (172 vs 129); neither is selected. The official later setlist index lists the result as 8–3, but its first publication date is unknown, so that exact score is not backdated to event-night knowledge. The HKT48 official catalogue confirms a 2014-04-09 two-disc DVD/Blu-ray route and preserves 33 setlist entries. Named-member rows are limited to source-identified performers with existing identity mappings or a clearly uncounted provisional candidate.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep this AKB48 Group internal red/white contest distinct from NHK’s New Year’s Eve broadcast. Preserve official ticket conditions and cinema viewing/vote access without inventing odds, individual vote weights, overseas access or seats. Report the 172 vs 129 participant-count conflict without averaging or choosing. Use same-day sources for the white-team win; keep the official retrospective 8–3 score’s earliest knowledge date unknown. Preserve Japanese titles and named collaborations; only create member rows where the source names a performer and identity mapping is defensible. Treat 2014 concert dates as announcements, including the downstream March 30 weather cancellation only as a separate later event. DVD is an optional paid revisit route. Research-only; no runtime, save/replay, or player access is claimed.',
  evidence: [
    ...sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimsAdded.map((row) => `${pack}/claims.json#${row.id}`),
    ...eventRows.map((row) => `${pack}/events.json#${row.id}`),
    ...newMemberRows.map((row) => `${pack}/member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: `Research-only. Adds ${sourcesAdded.length} sources, ${claimsAdded.length} claims, ${eventRows.length} group events and ${newMemberRows.length} date-specific named member topics (${mappedNames.length} mapped identities; ${newMemberRows.filter((row) => !row.member_year_counted).length} uncounted provisional identity rows). Participant totals remain conflicted; unresolved identities are not assigned fabricated IDs. No runtime/save/replay/playthrough change.`,
};
matrix.rows.push(matrixRow);
matrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

const unresolvedText = [...unresolvedNames].sort().join('、') || '無';
const report = `# H192 — 2013年第3回AKB48紅白対抗歌合戰：戲院票、跨團舞台與國立競技場驚喜公告\n\n**狀態：research-only。** 本批只新增史料索引、具來源的成員公開演出題材、研究稿與驗收矩陣；沒有改runtime、存檔、replay或0.11凍結內容，也沒有遊戲實玩證據。故事遭遇草案與史實分開。\n\n## 核實到的時間線\n\n- **12月3日：公布年度活動。** AKB48官方預告第3回「AKB48紅白対抗歌合戦」於12月17日在TOKYO DOME CITY HALL舉行，預定17:00開場、18:00開演。官方公告特別解釋這不是NHK大晦日的「紅白歌合戦」，並以帶玩笑的口吻向「恋チュン新規」解說；這是官方文案，不當成飯圈普遍稱呼，也不拿來羞辱新飯。實際開演時間本批未核。\n- **12月8日：一般售票。** 官方公告列指定席4,800円、每次申請最多兩張、7-Eleven／FamilyMart取票，並禁止轉讓與轉售；另提醒部分座位可能較難看清舞台。官方只說曾收到很多申請，沒有公開母數或中選率。\n- **12月10日：增加戲院入口。** 官方因申請踴躍而加開全國129處戲院直播，恢復「映画館票」。官方列18:00直播、部分影院19:00追蹤放映，票價2,400円。這證明有戲院參與路徑，不能推出海外場次、個人中選、每院觀眾數或各類票重。\n- **12月10日晚上：隊長與分組公布。** 日刊スポーツ22:26報道渡辺麻友與横山由依首次擔任紅、白隊長，並列出AKB48、SKE48、NMB48、HKT48預定分組。此為活動前名單，不等於完整到場名冊。\n- **12月17日：紅白對抗公演。** MANTAN當晚22:40與Billboard JAPAN翌日12:10都報道白組勝出、横山由依任白組隊長。兩篇對出演人數報道衝突：MANTAN寫172人，Billboard寫129名；本批不選邊、不平均、不把它們誤當成票數，也不以預告名單補造實際名冊。官方後來索引列勝方為8比3，但索引最早刊登時間不明；目前只把白組勝出放入當晚可知時間，不把8比3回填到玩家必知事件。\n- **跨團與限定組合。** 同期Billboard列出小嶋真子的「まこきー」、川栄李奈的「ラッパ練習中」、木崎ゆりあ的「Dear J」、小嶋陽菜與工作人員北川謙二的「2人はデキテル」、高橋みなみ與OJS48的「深呼吸」、大島優子的「渚のCHERRY」等。HKT48官方目錄保存33個編號曲目，包括「波乗りかき氷」「君だけにChu!Chu!Chu!」「サシハラブ!」和壓軸「恋するフォーチュンクッキー」。每位成員只記有來源具名的公開工作；未映射姓名保留缺口，沒有硬造身份。\n- **最後MC公布下一條長線。** 2014年3月29日AKB48國立競技場單獨公演、3月30日集團公演，以及4月4至6日さいたまスーパーアリーナ的姊妹團單獨演唱會與Request Hour，都是2013年12月17日公布的未來行程。之後才發生的改期或取消屬另一條史料，不是當晚玩家已知結果。現有資料已有2014-03-30因天候取消的獨立事件，不能把它預告成命定結局。\n- **2014年4月9日：合法回看入口。** HKT48官方目錄列DVD／Blu-ray雙碟發售日及33曲曲目；AKB官方預約公告另列2月14日至4月8日預約期。這是可選的付費回看路徑，不等於每位角色都買得起、買到或看過。\n\n## 玩家遭遇草稿（未接入runtime）\n\n1. **「係NHK嗰個紅白嗎？」** 新飯在官方公告看見一個同名年末活動；可以問朋友、弄清楚這是AKB48集團內部歌合戰，或者把它當普通演唱會略過。老飯可能記得前兩回，新飯也可以只因「紅白」二字第一次點進去；不設古參優越感。\n2. **同一晚的幾種到場路。** 東京近郊角色可衡量4,800円門票、交通及翌日課業／工作；遠方角色可查129處戲院、選18:00直播或當地有提供的19:00追蹤放映。輪班、照顧家人、年紀與收入會改變可行選項；也可不申請，或次日只讀報道。戲院售票無已核的抽中率，遊戲不可亂填。\n3. **一晚像杯賽，但只有一場。** 把交替表演、隊長、裁判與一面倒或接近的得票氣氛寫成玩家的「年末杯賽」比喻；資料只證明紅白分隊、表演競爭與白組勝出，不把它寫成真正聯賽、淘汰賽或玩家可以左右的總選。看完可以加入朋友討論，也可以更在意某一首跨團合作而非勝負。\n4. **限定組合讓不同人記住不同入口。** 看慣AKB48的角色可能先認「まこきー」或「ラッパ練習中」；喜歡跨團合作的人也可能被「君の名は希望」或「深呼吸」吸引；其他人只記得「2人はデキテル」這個意外搭配。這些是由具名舞台衍生的虛構玩家感受，不是成員私下對玩家的互動或全體觀眾的共同評價。\n5. **驚喜公布改變明年的行事曆。** 2013年角色可先存交通費、問雇主能否請假、比較東京與姊妹團活動，或不作承諾等詳情。翌年3月30日取消公演可在回顧時形成失望、慶幸自己沒花交通費或單純錯過新聞的不同回聲；只有角色曾接觸該新聞時才成為個人記憶。\n6. **買不買影像商品。** 有閒錢的人可以在預約期買DVD／Blu-ray；學生或海外角色可以先看公開曲目清單、等待合法播放機會，或不作購買。購買不增加「成員好感」，不買也不等於不支持。\n\n## 成員題材與缺口\n\n- 本批新增 **${newMemberRows.length}筆具名公開演出／職務題材**，涉及 **${mappedNames.length}個現有或候選身份**。橫山由依的隊長與白組勝出分開與歌曲題材記錄；渡辺麻友仍連到現有3期生候選身份，故此處` + '`member_year_counted:false`' + `，未當作已核人年。\n- 來源點名但尚未對應到可用身份的成員名保留為缺口，包括：${unresolvedText}。這些姓名仍保留在Billboard setlist claim和來源中，不創建重複人物。\n- Billboard給出的明確具名演出逐人列入；「中村麻里子＋15名」只記錄已具名的中村麻里子，不猜其餘十五人。沒有完整實際到場名冊。\n- 人數差異、戲院單場可用座位、實際開演時間、票房抽選率、戲院票計算公式、海外影院權益與個人觀賞路徑均未核實。\n\n## 驗收狀態\n\n- 新增 ${sourcesAdded.length}個來源、${claimsAdded.length}條主張、${eventRows.length}個群體時間節點及 ${newMemberRows.length}筆具名成員題材。\n- 0個runtime／存檔／replay改動；0.11凍結不變；研究稿不代表可玩。\n- 下一步：驗收H192的來源引用、事件時間與身份對應，更新來源索引、進度和交接；再沿2014年國立競技場公告的後續事件追查，避免將已取消場次誤寫成完成。\n\n## 來源\n\n- [AKB48官方 2013-12-03 活動公告](https://www.akb48.co.jp/news/detailpage/13628)（舊頁直取404；官方索引可讀）\n- [AKB48官方 2013-12-08 一般售票公告](https://www.akb48.co.jp/news/detailpage/13688)（舊頁直取404；官方索引可讀）\n- [AKB48官方 2013-12-10 戲院中継公告](https://www.akb48.co.jp/news/detailpage/13721)\n- [日刊スポーツ 2013-12-10 22:26 分組名單](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20131210-1229735.html)\n- [MANTANWEB 2013-12-17 22:40 活動報道](https://mantan-web.jp/article/20131217dog00m200063000c.html)\n- [Billboard JAPAN 2013-12-18 12:10 表演名單與演唱會日程](https://www.billboard-japan.com/d_news/detail/17080/2)\n- [AKB48官方歷代紅白對抗歌合戰索引](https://www.akb48.co.jp/akb48_kouhaku_6th/)（直接頁面404；索引顯示2013年結果8比3；最早刊登日unknown）\n- [HKT48官方唱片目錄：雙碟發售與完整曲目](https://www.hkt48.jp/discography/group/30)\n- [AKB48官方 2014-02-14 DVD／Blu-ray預約公告](https://www.akb48.co.jp/news/detailpage/14515)（舊頁直取404；官方索引可讀）\n`;
writeFileSync(resolve(root, 'docs/research/akb-2013-third-kouhaku-h192.md'), report, 'utf8');

matrix.rows.push(matrixRow);
matrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ batch: 'H192', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, added: { sources: sourcesAdded.length, claims: claimsAdded.length, groupEvents: eventRows.length, memberRows: newMemberRows.length, mappedIdentities: mappedNames.length, uncountedRows: newMemberRows.filter((row) => !row.member_year_counted).length, unresolvedNames: [...unresolvedNames] }, matrix: matrix.counts }, null, 2));
