import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const base = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${base}/sources.json`);
const claims = read(`${base}/claims.json`);
const events = read(`${base}/events.json`);
const memberEvents = read(`${base}/member-events.json`);
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');

function upsert(rows, row) {
  const index = rows.findIndex((existing) => existing.id === row.id);
  if (index === -1) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
}

const sourceAdditions = [
  {
    id: 'AKB15-S54',
    title: 'ORICON：峯岸みなみ劇場卒業公演與AKB48活動終了同期報道',
    url: 'https://www.oricon.co.jp/news/2194922/full/',
    published_at: '2021-05-28',
    publication_date_status: 'contemporary report dated 2021-05-28',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'ORICON reports 峯岸みなみ’s final AKB48 Theater performance on 2021-05-28, says she began public theater activity on 2005-12-08, and describes the end of her AKB48 activity. It does not establish her formal audition, contract, or administrative accession date.',
    content_sensitivity: 'public_member_metadata_and_stage_report',
    claims: ['ORICON報道峯岸みなみ於2005-12-08劇場初日登台、2021-05-28舉行最後卒業公演並結束AKB48活動。'],
  },
  {
    id: 'AKB15-S55',
    title: 'AKB48公式：疫情下峯岸みなみ卒業演唱會延期公告',
    url: 'https://www.akb48.co.jp/news/detailpage/40650858',
    published_at: '2020-03-18',
    publication_date_status: 'official notice dated 2020-03-18',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_event_notice',
    observed_via: 'AKB48 states that the 2020-04-02 横浜アリーナ graduation concert was postponed because of COVID-19 spread and public conditions; a replacement date would be announced later. The notice explicitly distinguishes postponement from cancellation.',
    content_sensitivity: 'public_event_change_and_public_health_context',
    claims: ['AKB48官方於2020-03-18宣布因疫情將原定4月2日峯岸みなみ卒業演唱會延期，並表示稍後公布新日期。'],
  },
  {
    id: 'AKB15-S56',
    title: 'AKB48公式：峯岸みなみ延期卒業演唱會重排日期與售票資訊',
    url: 'https://www.akb48.co.jp/news/detailpage/48312174',
    published_at: '2021-03-29',
    publication_date_status: 'official notice dated 2021-03-29',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_schedule_and_ticket_notice',
    observed_via: 'Officially reschedules 峯岸みなみ卒業コンサート to 2021-05-22 at ぴあアリーナMM as part of 17LIVE presents AKB48 15th Anniversary LIVE; identifies it as the previous year’s postponed concert and provides ticket information. Listing is not a player application or admission result.',
    content_sensitivity: 'public_event_schedule_and_access_rules',
    claims: ['AKB48官方於2021-03-29重排峯岸みなみ卒業コンサート至5月22日ぴあアリーナMM，並以15周年LIVE名義公布售票。'],
  },
  {
    id: 'AKB15-S57',
    title: 'AKB48公式：峯岸みなみAKB48劇場卒業公演日程公告',
    url: 'https://www.akb48.co.jp/news/detailpage/50731781',
    published_at: '2021-05-20',
    publication_date_status: 'official notice dated 2021-05-20',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_schedule_notice',
    observed_via: 'Official notice schedules 峯岸みなみ’s AKB48 Theater graduation performance for 2021-05-28 and lists the final service dates for fan letters, AKB48 Mail, Mobile and SHOWROOM. These service end dates are not themselves the membership end date.',
    content_sensitivity: 'public_member_metadata_and_service_schedule',
    claims: ['AKB48官方於2021-05-20公布峯岸みなみ劇場卒業公演為5月28日，另列各服務的結束日期。'],
  },
  {
    id: 'AKB15-S58',
    title: '日刊スポーツ：峯岸みなみ於AKB48劇場14周年公演宣布畢業',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/201912080000642.html',
    published_at: '2019-12-08',
    publication_date_status: 'contemporary report dated 2019-12-08',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'Same-day reporting records 峯岸みなみ announcing graduation during AKB48劇場14周年特別記念公演 and identifies the then-planned 2020-04-02 横浜アリーナ graduation concert. The 2020 date is a plan later officially postponed.',
    content_sensitivity: 'public_member_statement_and_future_schedule',
    claims: ['同期報道記錄峯岸みなみ於2019-12-08劇場14周年公演宣布畢業，並提及原定2020-04-02的卒業コンサート。'],
  },
  {
    id: 'AKB15-S59',
    title: 'ORICON：峯岸みなみ一年延期後於ぴあアリーナMM舉行卒業コンサート',
    url: 'https://www.oricon.co.jp/news/2194077/',
    published_at: '2021-05-22',
    publication_date_status: 'same-day contemporary report dated 2021-05-22',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_event_report',
    observed_via: 'ORICON reports the actual 2021-05-22 graduation concert at ぴあアリーナMM, notes the 2020-04-02 plan was postponed due to COVID-19, and states the 2021-05-28 theater graduation performance remained ahead. The article’s attendance and fan imagery are not generalized to all players.',
    content_sensitivity: 'public_member_event_report',
    claims: ['ORICON同期報道確認峯岸みなみ於2021-05-22舉行延期後的卒業コンサート，並預告5月28日劇場卒業公演。'],
  },
];
sourceAdditions.forEach((row) => upsert(sources, row));

const claimAdditions = [
  {
    id: 'AKB15-C62',
    claim: 'ORICON同期報道峯岸みなみ為最後一名1期生，於2005-12-08劇場初日登台，2021-05-28在AKB48劇場舉行卒業公演並結束AKB48活動。此為首次公開劇場活動到最後劇場卒業公演區間；甄選合格、合約及行政正式加入日未由此資料確定。',
    source_ids: ['AKB15-S54', 'AKB15-S57'],
    event_date: '2005-12-08/2021-05-28',
    known_since: null,
    date_precision: 'first public theater performance and final graduation theater performance; formal accession date unknown',
    verification_status: 'contemporary_first_public_stage_and_final_activity_report_crosschecked_with_official_final_performance_notice',
    scope: 'Supports 17 active calendar years from 2005 through 2021 inclusive. 2005-12-08 is the first public performance boundary, not a formal join date; original disclosure of the full interval is not established.',
  },
  {
    id: 'AKB15-C63',
    claim: 'AKB48 Official Blog列峯岸みなみ為2007-07-20 Tower Records渋谷《BINGO!》特別BINGO及握手活動參加成員；指定期間購碟僅取得抽選券，仍須中選並換票，不能視為保證入場。',
    source_ids: ['AKB15-S42'],
    event_date: '2007-07-20',
    known_since: null,
    date_precision: 'event date and participant listing confirmed; original post date not visible in reviewed page',
    verification_status: 'verified_official_contemporaneous_event_notice; player attendance not inferred',
    scope: 'One 2007 member topic candidate; no fictional player purchase, lottery win, attendance, or private interaction is asserted.',
  },
  {
    id: 'AKB15-C64',
    claim: 'AKB48 Official Blog列峯岸みなみ於2007-07-22石丸ソフト１《BINGO!》握手會18:00–19:00場次；該公告未確認購買或入場資格。',
    source_ids: ['AKB15-S43'],
    event_date: '2007-07-22',
    known_since: null,
    date_precision: 'event day and named session confirmed; original post date and entry rules unknown',
    verification_status: 'verified_official_contemporaneous_event_schedule; player attendance not inferred',
    scope: 'This is a separately scheduled venue event; do not copy the Tower Records buyer-lottery rules onto it.',
  },
  {
    id: 'AKB15-C65',
    claim: 'Cinema Today同期報道於2007-08-07列峯岸みなみ為電影《伝染歌》宣傳活動中，與松本伊代一同演唱《僕の花》的成員之一；該公開表演不是電影內容或個人玩家到場證明。',
    source_ids: ['AKB15-S30'],
    event_date: '2007-08-06',
    known_since: '2007-08-07',
    date_precision: 'event date stated in report published the following day',
    verification_status: 'verified_contemporary_named_performance_report; content adaptation sensitivity retained',
    scope: 'May count as one separately sourced 2007 topic after the active interval is verified; do not import the film’s horror/self-harm narrative or infer a fan’s presence.',
  },
  {
    id: 'AKB15-C66',
    claim: '日刊スポーツ於2019-12-08報道峯岸みなみ在AKB48劇場14周年特別記念公演宣布畢業，並表示原定2020-04-02在橫浜アリーナ舉行卒業コンサート。此日期是當時安排，之後官方宣布延期。',
    source_ids: ['AKB15-S58'],
    event_date: '2019-12-08',
    known_since: '2019-12-08',
    date_precision: 'same-day announcement report and then-current future concert schedule',
    verification_status: 'verified_contemporary_announcement_and_initial_schedule; later_change_crosschecked_separately',
    scope: 'The report documents public announcement and planned concert, not the private date of decision or a completed event.',
  },
  {
    id: 'AKB15-C67',
    claim: 'AKB48官方於2020-03-18因疫情擴散、政府方針及公共情況宣布原定4月2日峯岸みなみ卒業コンサート延期，並表示日後再公布日期；公告把延期與取消分清。',
    source_ids: ['AKB15-S55'],
    event_date: '2020-03-18',
    known_since: '2020-03-18',
    date_precision: 'official notice and future schedule change dated 2020-03-18',
    verification_status: 'verified_official_postponement_not_cancellation',
    scope: 'Useful for modeling a planned live event becoming unavailable and a long wait; the narrative must not make a disease itself a reward or use inaccurate attendance assumptions.',
  },
  {
    id: 'AKB15-C68',
    claim: 'AKB48官方於2021-03-29公布延期後的峯岸みなみ卒業コンサート改於2021-05-22在ぴあアリーナMM舉行，列為17LIVE presents AKB48 15th Anniversary LIVE一場；官方售票公告不證明任何玩家申請或入場。',
    source_ids: ['AKB15-S56'],
    event_date: '2021-05-22',
    known_since: '2021-03-29',
    date_precision: 'official event and ticket notice dated 2021-03-29',
    verification_status: 'verified_official_rescheduled_event_notice',
    scope: 'The postponement timeline creates a leave/travel re-planning window, but player attendance, eligibility, ticket outcome, and health condition remain individual or unknown.',
  },
  {
    id: 'AKB15-C69',
    claim: 'ORICON於2021-05-22同期報道確認峯岸みなみ卒業コンサート在ぴあアリーナMM實際舉行，並稱原定2020-04-02活動因疫情延期一年；同場演唱會與之後5月28日劇場卒業公演分開記錄。',
    source_ids: ['AKB15-S59'],
    event_date: '2021-05-22',
    known_since: '2021-05-22',
    date_precision: 'same-day contemporary event report',
    verification_status: 'verified_contemporary_event_report_and_postponement_context',
    scope: 'Event imagery and reported audience response are not generalized to all fans or players.',
  },
  {
    id: 'AKB15-C70',
    claim: 'AKB48官方於2021-05-20公布峯岸みなみ劇場卒業公演為5月28日；官方列出的Mail、Mobile、SHOWROOM服務截止日為5月29日，不能把服務截止時間誤作AKB48在籍結束日。',
    source_ids: ['AKB15-S57'],
    event_date: '2021-05-28',
    known_since: '2021-05-20',
    date_precision: 'official schedule notice and separately listed service cutoff dates',
    verification_status: 'verified_official_final_theater_schedule_with_service_dates_separated',
    scope: 'Supports a short public notice-to-performance window and service end dates, not a claim that players could access each service.',
  },
  {
    id: 'AKB15-C71',
    claim: 'ORICON同期報道確認峯岸みなみ於2021-05-28完成AKB48劇場卒業公演；報道上的AKB48公開活動區間為2005-12-08至2021-05-28。',
    source_ids: ['AKB15-S54', 'AKB15-S57'],
    event_date: '2021-05-28',
    known_since: '2021-05-20',
    date_precision: 'official schedule announcement crosschecked with same-day contemporary career-end report',
    verification_status: 'verified_final_public_performance_and_activity_end_report',
    scope: 'Do not infer the formal accession date, individual attendance, or universal fan response.',
  },
];
claimAdditions.forEach((row) => upsert(claims, row));

const groupEventAdditions = [
  {
    id: 'akb-minegishi-graduation-announcement-2019-12-08', generation: 1,
    member_ids: ['akb-person:268d09987699'], member_names_ja: ['峯岸みなみ'],
    event_date: '2019-12-08', known_since: '2019-12-08', kind: 'member_public_graduation_announcement_and_initial_concert_schedule',
    source_ids: ['AKB15-S58'], claim_ids: ['AKB15-C66'],
    verification_status: 'same-day contemporary report; initial future concert date later changed',
    actual_attendance: 'player_not_assumed', playability: 'research_only_member_and_event_candidate',
    scope_note: 'The 2019 report names a planned 2020-04-02 concert; do not present the plan as an event that occurred. Player awareness and attendance at the anniversary stage are not inferred.',
  },
  {
    id: 'akb-minegishi-graduation-concert-postponed-2020-03-18', generation: 1,
    member_ids: ['akb-person:268d09987699'], member_names_ja: ['峯岸みなみ'],
    event_date: '2020-03-18', known_since: '2020-03-18', kind: 'official_covid_related_graduation_concert_postponement',
    source_ids: ['AKB15-S55'], claim_ids: ['AKB15-C67'],
    verification_status: 'official_notice explicitly says postponed, not cancelled',
    actual_attendance: 'not_applicable_event_postponed', playability: 'research_only_member_and_event_candidate',
    scope_note: 'A changed plan can affect leave bookings, refunds and expectations. Keep the health crisis restrained and factual; do not turn illness or exposure into a gameplay reward.',
  },
  {
    id: 'akb-minegishi-graduation-concert-2021-05-22', generation: 1,
    member_ids: ['akb-person:268d09987699'], member_names_ja: ['峯岸みなみ'],
    event_date: '2021-05-22', known_since: '2021-03-29', kind: 'rescheduled_member_graduation_concert',
    source_ids: ['AKB15-S56', 'AKB15-S59'], claim_ids: ['AKB15-C68', 'AKB15-C69'],
    verification_status: 'official_rescheduled_date crosschecked with same-day report',
    actual_attendance: 'player_not_assumed', playability: 'research_only_member_and_event_candidate',
    scope_note: 'The concert took place at ぴあアリーナMM after the 2020 postponement; ORICON reports a simultaneous stream and 5,000 attendees, but no player viewing/attendance is inferred.',
  },
  {
    id: 'akb-minegishi-final-theater-graduation-performance-2021-05-28', generation: 1,
    member_ids: ['akb-person:268d09987699'], member_names_ja: ['峯岸みなみ'],
    event_date: '2021-05-28', known_since: '2021-05-20', kind: 'member_final_theater_graduation_performance',
    source_ids: ['AKB15-S54', 'AKB15-S57'], claim_ids: ['AKB15-C70', 'AKB15-C71'],
    verification_status: 'official date notice crosschecked with same-day contemporary career-end report',
    actual_attendance: 'player_not_assumed', playability: 'research_only_member_and_event_candidate',
    scope_note: 'This is the final theater performance, separate from the 2021-05-22 arena concert; the two events belong to one 2021 farewell topic group for annual coverage counting.',
  },
];
groupEventAdditions.forEach((row) => upsert(events, row));

const itanoTower = events.find((row) => row.id === 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20');
const ish = events.find((row) => row.id === 'akb-bingo-single-ishimaru-handshake-event-2007-07-22');
for (const row of [itanoTower, ish]) {
  if (!row) throw new Error('Expected both sourced 2007 BINGO group events before adding Minegishi');
  row.member_ids = [...new Set([...(row.member_ids ?? []), 'akb-person:268d09987699'])];
  row.member_names_ja = [...new Set([...(row.member_names_ja ?? []), '峯岸みなみ'])];
  row.scope_note = `${row.scope_note} 峯岸みなみも在官方同期名單中具名；此處只擴充成員研究子集，不推定玩家參與。`;
}

const candidateAdditions = [
  {
    id: 'akb15-member-bingo-tower-minegishi-2007-07-20', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ',
    event_date: '2007-07-20', known_since: null, kind: 'named_member_buyer_lottery_bingo_and_handshake_event_candidate',
    topic_group: 'tower_shibuya_bingo_buyer_lottery_event', campaign_group: 'bingo_single_release_2007',
    related_event_id: 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20', source_ids: ['AKB15-S42'], claim_ids: ['AKB15-C63'],
    verification_status: 'official_contemporaneous member listing; active interval independently verified', content_sensitivity: 'public_event_terms_and_member_metadata',
    member_year_counted: true, playability: 'research_only; no runtime choice or player participation implemented', date_precision: 'event 2007-07-20; original notice date not visible',
    scope_note: 'Official Tower participant list names 峯岸みなみ. Purchase yielded a lottery ticket, not guaranteed entry; player purchase, win, attendance, and private response are not inferred.',
  },
  {
    id: 'akb15-member-bingo-ishimaru-minegishi-2007-07-22', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ',
    event_date: '2007-07-22', known_since: null, kind: 'named_member_handshake_session_schedule_candidate',
    topic_group: 'ishimaru_soft1_bingo_release_handshake_sessions', campaign_group: 'bingo_single_release_2007',
    related_event_id: 'akb-bingo-single-ishimaru-handshake-event-2007-07-22', source_ids: ['AKB15-S43'], claim_ids: ['AKB15-C64'],
    verification_status: 'official_contemporaneous member schedule; active interval independently verified', content_sensitivity: 'public_event_schedule_and_member_metadata',
    member_year_counted: true, playability: 'research_only; no runtime choice or player participation implemented', date_precision: 'event 2007-07-22; original notice date and access terms unknown',
    scope_note: '峯岸みなみ is listed for 18:00–19:00 at 石丸ソフト１. The source does not establish purchase or admission rules; do not copy Tower conditions.',
  },
  {
    id: 'akb15-member-minegishi-graduation-announcement-2019-12-08', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ',
    event_date: '2019-12-08', known_since: '2019-12-08', kind: 'member_public_graduation_announcement_candidate',
    topic_group: 'minegishi_graduation_public_announcement', campaign_group: 'minegishi_graduation_2019_2021',
    related_event_id: 'akb-minegishi-graduation-announcement-2019-12-08', source_ids: ['AKB15-S58'], claim_ids: ['AKB15-C66'],
    verification_status: 'same-day contemporary report; public activity interval independently verified', content_sensitivity: 'public_member_statement',
    member_year_counted: true, playability: 'research_only; no player presence or announcement awareness assumed', date_precision: 'announcement and report 2019-12-08',
    scope_note: 'The same-day report gives the initial 2020-04-02 concert plan; the player may learn later or not at all through historically plausible media routes.',
  },
  {
    id: 'akb15-member-minegishi-concert-postponement-2020-03-18', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ',
    event_date: '2020-03-18', known_since: '2020-03-18', kind: 'official_member_graduation_event_postponement_candidate',
    topic_group: 'minegishi_covid_era_graduation_concert_delay', campaign_group: 'minegishi_graduation_2019_2021',
    related_event_id: 'akb-minegishi-graduation-concert-postponed-2020-03-18', source_ids: ['AKB15-S55'], claim_ids: ['AKB15-C67'],
    verification_status: 'officially documented postponement; original schedule and future re-date separated', content_sensitivity: 'public_event_change_and_public_health_context',
    member_year_counted: true, playability: 'research_only; no ticket, leave, or attendance outcome implemented', date_precision: 'official postponement notice 2020-03-18',
    scope_note: 'The event was postponed, not cancelled. The individual player’s work leave, refund, travel loss, feelings, and later return to fandom must remain conditional or unknown.',
  },
  {
    id: 'akb15-member-minegishi-concert-2021-05-22', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ',
    event_date: '2021-05-22', known_since: '2021-03-29', kind: 'rescheduled_member_graduation_concert_candidate',
    topic_group: 'minegishi_two_event_graduation_farewell_2021', campaign_group: 'minegishi_graduation_2019_2021',
    related_event_id: 'akb-minegishi-graduation-concert-2021-05-22', related_event_ids: ['akb-minegishi-graduation-concert-2021-05-22', 'akb-minegishi-final-theater-graduation-performance-2021-05-28'],
    source_ids: ['AKB15-S56', 'AKB15-S59'], claim_ids: ['AKB15-C68', 'AKB15-C69'],
    verification_status: 'official reschedule and same-day report; 1期 active interval independently verified', content_sensitivity: 'public_member_event_report',
    member_year_counted: true, playability: 'research_only; ticket, live stream, travel, and attendance not implemented', date_precision: 'official notice 2021-03-29; event/report 2021-05-22',
    scope_note: 'Arena concert opens the graduation-farewell sequence. It and the 2021-05-28 final theater stage are separate dated events but one annual topic; live stream, location and attendance remain separate possible paths.',
  },
  {
    id: 'akb15-member-minegishi-final-theater-2021-05-28', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ',
    event_date: '2021-05-28', known_since: '2021-05-20', kind: 'member_final_theater_graduation_performance_candidate',
    topic_group: 'minegishi_two_event_graduation_farewell_2021', campaign_group: 'minegishi_graduation_2019_2021',
    related_event_id: 'akb-minegishi-final-theater-graduation-performance-2021-05-28', related_event_ids: ['akb-minegishi-graduation-concert-2021-05-22', 'akb-minegishi-final-theater-graduation-performance-2021-05-28'],
    source_ids: ['AKB15-S54', 'AKB15-S57'], claim_ids: ['AKB15-C70', 'AKB15-C71'],
    verification_status: 'official final date and same-day career-end report crosschecked', content_sensitivity: 'public_member_event_metadata',
    member_year_counted: true, playability: 'research_only; ticket, leave, live stream, and attendance not implemented', date_precision: 'official notice 2021-05-20; performance/report 2021-05-28',
    scope_note: 'This final theater stage closes the two-event farewell sequence after the arena concert. Count this pair once toward 2021 topic coverage; do not infer either attendance or universal fan sentiment.',
  },
];
const duplicateSongCandidateIndex = memberEvents.findIndex((row) => row.id === 'akb15-member-minegishi-matsumoto-iyo-performance-2007-08-06');
if (duplicateSongCandidateIndex !== -1) memberEvents.splice(duplicateSongCandidateIndex, 1);
candidateAdditions.forEach((row) => upsert(memberEvents, row));

const minegishi = staged.find((row) => row.id === 'akb-person:268d09987699' && row.cohort === '1期');
if (!minegishi) throw new Error('Could not find the staged 1期 峯岸みなみ record');
minegishi.source_ids = [...new Set([...(minegishi.source_ids ?? []), 'AKB15-S54', 'AKB15-S55', 'AKB15-S56', 'AKB15-S57', 'AKB15-S58', 'AKB15-S59'])];
minegishi.joined_at = null;
minegishi.last_enrolled_at = '2021-05-28';
minegishi.last_enrolled_original = '2021年5月28日';
minegishi.departure_type = 'graduation';
minegishi.valid_from = '2005-12-08';
minegishi.valid_to = '2021-05-28';
minegishi.activity_started_at = '2005-12-08';
minegishi.membership_intervals_verified = [{
  valid_from: '2005-12-08',
  first_public_activity_at: '2005-12-08',
  valid_to: '2021-05-28',
  last_theater_graduation_performance_at: '2021-05-28',
  interval_type: 'contemporary report of first theater debut through official scheduled and same-day reported final graduation performance',
  formal_join_date_status: 'unknown; first public debut does not establish audition, contract, or administrative accession date',
  source_ids: ['AKB15-S54', 'AKB15-S57'],
  verification_status: 'contemporary full activity interval crosschecked with official final theater date',
  contemporaneous_full_interval_disclosure_date: null,
}];
minegishi.membership_years_verified = Array.from({ length: 17 }, (_, index) => 2005 + index);
minegishi.verification_status = 'contemporary_report_confirms_1ki_first_public_theater_debut_2005-12-08_and_2021-05-28_final_activity_crosschecked_with_official_schedule; formal_join_day_unknown';
minegishi.visible_from = null;
minegishi.next_action = 'Verify membership chronology separately. Public topics are counted by distinct sourced topic group; below-reference years are not automatic follow-up. Add more only when a concrete reliable source lead exists; shared group work can count where participation is sourced.';

const densenUtaPerformance = memberEvents.find((row) => row.id === 'akb15-member-densenuta-12-268d09987699');
if (!densenUtaPerformance) throw new Error('Expected the existing named 峯岸みなみ 2007 松本伊代 performance candidate');
densenUtaPerformance.claim_ids = [...new Set([...(densenUtaPerformance.claim_ids ?? []), 'AKB15-C65'])];
densenUtaPerformance.member_year_counted = true;
densenUtaPerformance.verification_status = 'member_named_in_contemporary_report; 1期 and 2005-12-08 to 2021-05-28 public activity interval crosschecked';
densenUtaPerformance.playability = 'research_only; public music performance candidate, no runtime encounter or player attendance implemented';
densenUtaPerformance.scope_note = 'Cinema Today names 峯岸みなみ among performers of「僕の花」with 松本伊代. Count as a distinct public music appearance, not a scene from the film or a personal fan encounter; horror/self-harm plot remains excluded.';

write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);
write(`${base}/events.json`, events);
write(`${base}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);
console.log(JSON.stringify({
  added_source_ids: sourceAdditions.map((row) => row.id),
  added_claim_ids: claimAdditions.map((row) => row.id),
  group_events_upserted: groupEventAdditions.map((row) => row.id),
  member_events_upserted: candidateAdditions.map((row) => row.id),
  promoted_research_candidate: densenUtaPerformance.id,
  member_years: { '峯岸みなみ': minegishi.membership_years_verified.length },
  formal_join_date_remains_unknown: minegishi.joined_at === null,
  two_2021_farewell_events_count_as_one_member_year_topic: true,
}, null, 2));
