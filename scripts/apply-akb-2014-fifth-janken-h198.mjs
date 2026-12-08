import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const sourceIds = Array.from({ length: 13 }, (_, index) => `AKB15-S${1034 + index}`);
const claimIds = Array.from({ length: 11 }, (_, index) => `AKB15-C${1039 + index}`);
const eventIds = [
  'akb-2014-fifth-janken-prelim-rules-and-allocation-announced-2014-08-06',
  'akb-2014-fifth-janken-preliminaries-summer-festival-2014-08-08',
  'akb-2014-fifth-janken-main-bracket-draw-2014-08-09',
  'akb-2014-fifth-janken-ticketless-merchandise-route-2014-09-15',
  'akb-2014-fifth-janken-budokan-event-and-tv-program-2014-09-17',
  'akb-2014-fifth-janken-final-results-and-solo-right-2014-09-17',
  'akb-2014-38th-single-double-center-and-selection-announced-2014-09-17',
  'akb-2014-miyuki-solo-debut-and-coupling-plan-announced-2014-11-03',
  'akb-2014-miyuki-solo-song-first-music-station-performance-2014-11-28',
  'akb-2014-miyuki-solo-mv-short-version-published-2014-12-22',
  'akb-2014-miyuki-solo-debut-single-release-2014-12-24',
];
const memberRowIds = [
  'akb15-member-h198-janken-watanabe-miyuki-winner',
  ...[
    'kojima-haruna', 'kawamoto-saya', 'iwatate-saho', 'miyazaki-miho', 'kotani-riho', 'nagao-mariya', 'owada-nana',
    'uchida-mayumi', 'tomonaga-mio', 'sato-kiara', 'okada-nana', 'kashiwagi-yuki', 'nakanishi-chiyori',
  ].map((slug) => `akb15-member-h198-janken-top16-${slug}`),
  ...['muto-tomu', 'oshima-ryoka', 'kawamoto-saya', 'mukaichi-mion', 'nakano-ikumi', 'shiroma-miru'].map((slug) => `akb15-member-h198-38th-first-selection-${slug}`),
  'akb15-member-h198-38th-double-center-miyawaki-sakura',
];
const existingJanken = events.some((row) => row.id.startsWith('akb-2014-fifth-janken-')) ||
  memberEvents.some((row) => row.id.startsWith('akb15-member-h198-'));
if (sourceIds.some((id) => sources.some((row) => row.id === id)) || claimIds.some((id) => claims.some((row) => row.id === id)) ||
    eventIds.some((id) => events.some((row) => row.id === id)) || memberRowIds.some((id) => memberEvents.some((row) => row.id === id)) ||
    matrix.rows.some((row) => row.id === 'H198') || matrix.counts.rows !== 198 || matrix.counts.checks !== 197 ||
    existingJanken || !events.some((row) => row.id === 'akb-2014-kokoro-single-release-and-video-award-opening-2014-08-27')) {
  throw new Error('H198 apply guard failed: duplicate records, missing H197 baseline, or changed prerequisites.');
}

const source = (id, title, url, published_at, publication_date_status, source_level, observed_via, claim_ids) => ({
  id, title, url, published_at, publication_date_status, retrieved_at: '2026-10-29', source_level,
  observed_via, content_sensitivity: 'public historical event, broadcast or product metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: claim_ids,
});
sources.push(
  source(sourceIds[0], 'AKB48官方 2014年第5回じゃんけん大会售票公告', 'https://www.akb48.co.jp/news/detailpage/17615', '2014-09-04', 'Official detail page directly opened and dated 2014-09-04.', 'A_official_event_ticket_and_admission_notice',
    'The official notice lists the September 17 Nippon Budokan event, planned field of 112, winner prize, doors/performance times, ticket categories and prices, eligible mobile/fan-club application routes, application window, and lottery rule. It is a pre-event notice and does not establish a player application, winning ticket or attendance.', [claimIds[0], claimIds[3]]),
  source(sourceIds[1], 'HKT48官方 2014-08-06 夏祭り與じゃんけん預選規則／時間表', 'https://www.hkt48.jp/news/2014/08/22', '2014-08-06', 'Official page directly opened; body gives publication date 2014-08-06.', 'A_official_preliminary_stage_allocation_and_schedule',
    'The official page lists preliminary allocations for AKB research trainees, SKE48, NMB48, HKT48 and Team 8, exemption for AKB regular/concurrent members, trainee-to-group preliminary routes, and planned B-stage times. Schedule entries are not full match results or evidence of individual viewing.', [claimIds[1]]),
  source(sourceIds[2], 'RBB TODAY 2014-08-06 じゃんけん預選ニコニコ生放送預告', 'https://www.rbbtoday.com/article/2014/08/06/122269.html', '2014-08-06T17:34:00+09:00', 'Contemporaneous report directly opened and timestamped 2014-08-06 17:34 JST.', 'B_contemporaneous_preliminary_stream_schedule_notice',
    'RBB reports a planned Nico Nico live broadcast of the August 8 preliminary at 11:15 and another scheduled summer-festival broadcast on August 10. The page does not prove successful stream completion, overseas availability or a player’s access.', [claimIds[2]]),
  source(sourceIds[3], '日刊スポーツ 2014-08-10 第5回大会抽籤與參賽數報道', 'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20140810-1348564.html', '2014-08-10T07:44:00+09:00', 'Contemporaneous report directly opened; article time is 2014-08-10 07:44 JST.', 'B_contemporaneous_bracket_draw_and_entrant_count_report',
    'The report says a drawing took place August 9 at Makuhari Messe and states 113 participants had assembled. This differs from the official planned 112 and later sources; no explanation is supplied, so retain the source-specific count rather than silently reconcile it.', [claimIds[3]]),
  source(sourceIds[4], 'AKB48官方 2014-09-15 じゃんけん大会會場周邊公告', 'https://www.akb48.co.jp/news/detailpage/17792', '2014-09-15', 'Official detail page directly opened and dated 2014-09-15.', 'A_official_ticketless_merchandise_access_notice',
    'The notice says visitors without event tickets may buy merchandise at Nippon Budokan; September 16 is photo-only pre-sale, while the September 17 lineup includes guidebook and merchandise. It states stock is limited and products may sell out.', [claimIds[4]]),
  source(sourceIds[5], '富士電視台 2014-09-17《AKBじゃんけん大会～ソロデビュー決定SP～》節目資料', 'https://www.fujitv.co.jp/b_hp/140917akb-jyanken/', null, 'Broadcaster episode page directly opened; it says the program aired September 17 but has no separate posting timestamp.', 'A_broadcaster_event_program_and_backstage_description',
    'Fuji TV describes a late-night program with the Budokan tournament, Fuji-TV-only backstage interviews and commentary. It does not establish national affiliate carriage or individual viewing.', [claimIds[0]]),
  source(sourceIds[6], '日刊スポーツ 第5回AKB48じゃんけん大会結果／對戰記事', 'https://www.nikkansports.com/entertainment/akb48/janken/result/result2014.html', null, 'Tournament result archive directly opened; the page lists the September 17, 2014 event, without a separate posting date.', 'B_contemporaneous_tournament_result_and_match_report',
    'The archive records the winner, match-hand outcomes, final against Kojima Haruna, and the separate post-tournament 38th single announcement. It describes the winner as an NMB48/SKE48 concurrent member, not an AKB48 roster member-year.', [claimIds[3], claimIds[5]]),
  source(sourceIds[7], 'Billboard Japan 2014-09-18 第5回じゃんけん大会現場報道', 'https://www.billboard-japan.com/d_news/detail/22561/2', '2014-09-18T12:07:00+09:00', 'Contemporaneous report directly opened and timestamped 2014-09-18 12:07 JST.', 'B_contemporaneous_tournament_observation_and_selection_report',
    'The report describes 112 participants, costumes, match narratives, Watanabe Miyuki’s NMB48 first-win context, some audience response, and the separately announced 38th single W centers and newcomer selections. Reactions remain this outlet’s account, not a population-wide fan response.', [claimIds[3], claimIds[5], claimIds[6]]),
  source(sourceIds[8], 'ORICON 2014-09-18 AKB38th單曲32人選拔與雙Center公布', 'https://www.oricon.co.jp/news/2042253/full/', '2014-09-18T00:10:00+09:00', 'Contemporaneous report directly opened and timestamped 2014-09-18 00:10 JST.', 'B_contemporaneous_38th_single_selection_and_center_report',
    'ORICON reports that the 38th single’s 32-member selection and W centers Mayu Watanabe/Sakura Miyawaki were announced at the tournament, and names the new selections. This was a separate selection announcement, not a result of the janken bracket.', [claimIds[6]]),
  source(sourceIds[9], 'ORICON 2014-11-03 渡辺美優紀個人出道與春風ピアニッシモ公告', 'https://www.oricon.co.jp/news/2044064/full/', '2014-11-03', 'Contemporaneous report directly opened and dated 2014-11-03.', 'B_contemporaneous_solo_release_and_coupling_announcement',
    'ORICON reports the planned December 24 solo single, the song by tournament places 2–16, Kojima Haruna as that song’s center, and the 2015 Request Hour announcement. It confirms the announced plan, not player purchase or participation.', [claimIds[7]]),
  source(sourceIds[10], 'ORICON 2014-11-28 渡辺美優紀在Music Station首次披露', 'https://www.oricon.co.jp/news/2045142/full/', '2014-11-28T21:00:00+09:00', 'Contemporaneous report directly opened and timestamped 2014-11-28 21:00 JST.', 'B_contemporaneous_television_performance_and_coupling_roster_report',
    'ORICON reports the solo song’s first Music Station performance and lists the 15 members ranked 2–16 who sing the coupling song, including SKE/NMB/HKT identities where stated. This is not proof of every region’s broadcast or player viewing.', [claimIds[8]]),
  source(sourceIds[11], 'AKB48公式YouTube 2014-12-22 渡辺美優紀ソロ曲MV short ver.', 'https://www.youtube.com/watch?v=rYsDjGcxS-0', '2014-12-22', 'Official artist channel search metadata gives 2014-12-22 and 2014-12-24 on-sale copy; direct page fetch was unsupported.', 'A_official_artist_channel_music_video_metadata_direct_fetch_limited',
    'Official channel metadata identifies the short-version MV and its December 24, 2014 on-sale date, describing an 1980s-idol-song motif. The video itself is not mirrored and individual viewing or regional access is unknown.', [claimIds[9]]),
  source(sourceIds[12], 'ORICON 2014-12-27 渡辺美優紀個人出道後訪問', 'https://www.oricon.co.jp/news/2046561/full/', '2014-12-27T09:40:00+09:00', 'Contemporaneous interview directly opened and timestamped 2014-12-27 09:40 JST.', 'B_contemporaneous_post_release_member_interview',
    'The interview confirms the December 24 release and attributes to Watanabe that she had never asked to debut solo and felt surprised and happy upon winning. This is a public statement reported in an interview, not evidence of her private feelings beyond the quoted answer or fan consensus.', [claimIds[10]]),
);

const claim = (id, text, source_ids, event_date, known_since, date_precision, verification_status, claim_type, module, content_review_status, extra = {}) => ({
  id, claim: text, source_ids, event_date, known_since, date_precision, verification_status, claim_type, module,
  sensitivity: 'public event, media, selection or release history', rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status, ...extra,
});
claims.push(
  claim(claimIds[0], 'AKB48官方2014-09-04售票公告將9月17日日本武道館活動定為開場16:00、開演17:30，公布112人本戰、勝者個人出道（已出道者為個人單曲及個人演唱會）、三種票價與Mobile／ファンクラブ先行抽選期。售票公告不證明玩家申請、中選或到場。', [sourceIds[0], sourceIds[5]], '2014-09-17', '2014-09-04', 'Official pre-event rules/date and scheduled times; the broadcast listing separately identifies a same-day television program.', 'official_event_rules_and_ticket_window_directly_opened; attendance_unknown', '2014_FIFTH_JANKEN_EVENT_AND_TICKET_ACCESS', 'TICKETED_EVENT_AND_MEDIA_ALTERNATIVES', 'Keep advertised times and lottery terms separate from any player action or broadcast region.'),
  claim(claimIds[1], 'HKT48官方2014-08-06公告列じゃんけん預選名額：AKB研究生1、SKE48 8、NMB48 7、HKT48 5、Team 8 3；AKB正規及兼任成員免預選，部分姊妹團研究生需先進團體預選。各舞台時間是預告排程，不是完整賽果。', [sourceIds[1]], '2014-08-08', '2014-08-06', 'Official published schedule/eligibility allocation; detailed final preliminary rosters and all results are outside this claim.', 'official_group_preliminary_rules_and_planned_timetable_directly_opened', '2014_FIFTH_JANKEN_PRELIMINARY_ROUTES', 'COHORT_ELIGIBILITY_AND_REGIONAL_STAGE_ACCESS', 'Do not infer the character’s own group, eligibility, or any unlisted preliminary winner.'),
  claim(claimIds[2], 'RBB於2014-08-06報道8月8日じゃんけん預選預定由ニコニコ生放送於11:15直播，另列夏祭り其他場次。這是媒體預告，不確認直播實際完成、海外服務可用或玩家收視。', [sourceIds[2]], '2014-08-08', '2014-08-06T17:34:00+09:00', 'Contemporaneous published schedule; no after-event stream completion source in this claim.', 'contemporaneous_stream_schedule_notice_directly_opened; completion_and_access_unknown', '2014_FIFTH_JANKEN_PRELIMINARY_STREAM_NOTICE', 'ONLINE_ACCESS_AND_LIVE_SCHEDULE', 'A live schedule is not a replay entitlement or proof of individual viewing.'),
  claim(claimIds[3], '官方9月4日售票公告列本戰112人；日刊スポーツ8月10日報抽籤時113人到齊；官方會場照相商品頁列112款，Billboard與賽後ORICON報道亦列112。本批保留報道與官方計畫的112／113差異，沒有資料解釋口徑，不把「1/300」標題當確定參賽母數或均等勝率。', [sourceIds[0], sourceIds[3], sourceIds[4], sourceIds[6], sourceIds[7]], '2014-08-09/2014-09-17', '2014-08-10', 'Source-reported announcement and drawing counts from separate publication dates; discrepancy unresolved.', 'official_planned_field_112_vs_nikkansports_draw_113_conflict_unresolved', '2014_FIFTH_JANKEN_PARTICIPANT_COUNT_RECONCILIATION', 'DATA_CONFLICT_AND_RANDOM_OUTCOME', 'Keep both source-specific counts and do not calculate individual odds from the event title.'),
  claim(claimIds[4], 'AKB48官方2014-09-15周邊公告稱9月16及17日在日本武道館販售，無活動門票者也可購買；16日只限會場生寫真預售，17日另有指南與商品，數量有限且可能售罄。這是付費替代接觸路徑，不代表必有存貨或購買。', [sourceIds[4]], '2014-09-16/2014-09-17', '2014-09-15', 'Official merchandise schedule and ticketless access notice; stock is expressly limited.', 'official_merchandise_rules_directly_opened; actual_stock_unknown', '2014_FIFTH_JANKEN_TICKETLESS_MERCH_ACCESS', 'OPTIONAL_ONSITE_ACCESS_WITHOUT_ADMISSION', 'Keep a no-purchase/skip branch and do not infer stock, player visit or purchase.'),
  claim(claimIds[5], '日刊スポーツ記第5回じゃんけん大会於2014-09-17日本武道館舉行，渡辺美優紀在第二回戰後出場，依次以チョキ、グー、チョキ、グー、グー、グー晉級並於決賽以グー擊敗小嶋陽菜，取得個人出道權。Billboard把她描述為由NMB預選一路晉級的NMB初位優勝者；這是固定賽果，不是玩家可操控結果。', [sourceIds[6], sourceIds[7]], '2014-09-17', '2014-09-17', 'Event/result date; detailed result was published the same night and the next day.', 'contemporaneous_result_archive_and_report_cross_checked', '2014_FIFTH_JANKEN_WINNER_AND_MATCH_CHAIN', 'FIXED_WORLD_RESULT_AND_PUBLIC_MEMBER_WORK', 'No outcome reroll, purchase-based influence, or private member-player relationship.'),
  claim(claimIds[6], 'ORICON報道2014-09-17大會另行公布38th單曲32名選拔及渡辺麻友／宮脇咲良雙Center；有7名初選拔者，包括Team 8中野郁海。此為同晚獨立的選拔公告，不是猜拳賽果決定的名單。', [sourceIds[7], sourceIds[8]], '2014-09-17', '2014-09-18T00:10:00+09:00', 'Official event night described by reports published that night/next day.', 'contemporaneous_reports_identify_32_member_selection_and_double_center', '2014_38TH_SINGLE_SELECTION_ANNOUNCEMENT', 'SEPARATE_SELECTION_MECHANISM_AND_GENERATION_ENTRY', 'Do not attribute the 38th single selection to the tournament bracket or claim all 32 were present in every media report.'),
  claim(claimIds[7], 'ORICON於2014-11-03報道渡辺美優紀個人單曲預定12月24日發售；大會第2至16位合唱c/w曲「春風ピアニッシモ」，小嶋陽菜擔任Center。公布的獎項安排可形成跨月回響，但未證明任何玩家購買。', [sourceIds[9]], '2014-12-24', '2014-11-03', 'A November announcement of a planned December release date and coupling lineup.', 'contemporaneous_release_plan_and_coupling_roster_report', '2014_JANKEN_PRIZE_TO_SOLO_AND_TOP16_COUPLING', 'DELAYED_REWARD_AND_SHARED_MEMBER_TOPIC', 'Do not treat winning a group contest as proof that the winner personally desired this specific prize.'),
  claim(claimIds[8], 'ORICON於2014-11-28報道渡辺美優紀在《ミュージックステーション》首次表演個人出道曲，並列出2至16位15名c/w演唱者，第二名小嶋陽菜任Center。此為節目報道和具名名單，不代表各地聯播或玩家收視。', [sourceIds[10]], '2014-11-28', '2014-11-28T21:00:00+09:00', 'Contemporaneous performance report and the report’s named coupling roster.', 'contemporaneous_first_television_performance_and_ranked_roster_report', '2014_MUSIC_STATION_SOLO_DEBUT_AND_TOP16_ROSTER', 'PUBLIC_BROADCAST_AND_SHARED_GROUP_TOPIC', 'Retain each sister-group affiliation as reported; do not treat all names as AKB-only members.'),
  claim(claimIds[9], 'AKB48公式YouTube頻道索引於2014-12-22發布「やさしくするよりキスをして」short ver.並標示12月24日發售；頁面直讀受限，保留索引metadata與官方頻道歸屬，不推個人觀看或地區播放權。', [sourceIds[11]], '2014-12-22', '2014-12-22', 'Official channel index metadata; direct page fetch unsupported.', 'official_artist_channel_indexed_video_metadata_only', '2014_MIYUKI_SOLO_MV_DIGITAL_PREVIEW', 'DIGITAL_MEDIA_ACCESS_AND_DELAYED_DISCOVERY', 'Do not mirror the copyrighted video or claim this particular player watched it.'),
  claim(claimIds[10], 'ORICON於2014-12-27訪問確認渡辺美優紀個人曲已於12月24日發售；她在訪問中表示自己從未要求個人出道，勝出時既驚訝也高興。這是受訪者公開說法，不推為所有成員／玩家態度，也不把她的話改寫成對玩家的對話。', [sourceIds[12]], '2014-12-24', '2014-12-27T09:40:00+09:00', 'Release date confirmed in a post-release member interview published December 27.', 'post_release_interview_directly_opened_and_paraphrased', '2014_JANKEN_PRIZE_ACTUAL_RELEASE_AND_MEMBER_REFLECTION', 'PUBLIC_MEMBER_REFLECTION_AND_DELAYED_ECHO', 'Attribute the perspective only to Watanabe’s published interview; do not invent player reply or private emotion.'),
);

const event = (id, event_date, known_since, kind, source_ids, claim_ids, actual_attendance, playability, group_relation, related_event_ids, verification_status, scope_note) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date, known_since, kind, source_ids, claim_ids,
  actual_attendance, playability: `research_only; ${playability}`, group_relation, related_event_ids, verification_status, scope_note,
});
events.push(
  event(eventIds[0], '2014-08-06', '2014-08-06', 'fifth_janken_preliminary_rules_quotas_and_stage_times_announced', [sourceIds[1]], [claimIds[1]],
    'HKT48 official notice states category quotas, exemptions, trainee feeder rounds and planned stage times.',
    'a character may notice a local member in a feeder bracket, learn that AKB regulars skip the prelim, or ignore the schedule.',
    'A group-wide tournament begins with different member eligibility routes; it is not an individually chosen character contest.', [eventIds[1], eventIds[2]], 'official_notice_directly_opened',
    'The notice predates the event and lists plans; do not infer a full participant roster or every completed result.'),
  event(eventIds[1], '2014-08-08', '2014-08-06', 'summer_festival_janken_preliminaries_and_nico_live_schedule', [sourceIds[1], sourceIds[2]], [claimIds[1], claimIds[2]],
    'Official schedule lists planned Makuhari Messe B-stage preliminaries; RBB announces a Nico Nico stream at 11:15. Stream completion and local access are unverified.',
    'a player may try the scheduled stream, travel to an event they already have access to, follow later qualification news, or miss the daytime window because of work/school.',
    'The online and venue routes are alternatives with distinct time and geography costs; the stream notice does not establish a replay.', [eventIds[0], eventIds[2]], 'official_schedule_plus_contemporaneous_stream_notice; completion_unknown',
    'Do not mark a planned broadcast as watched or guarantee the platform’s actual regional availability.'),
  event(eventIds[2], '2014-08-09', '2014-08-10T07:44:00+09:00', 'fifth_janken_main_bracket_draw_and_entrant_count_report', [sourceIds[3], sourceIds[0], sourceIds[7]], [claimIds[3]],
    'Nikkansports reports the August 9 drawing and 113 entrants; official notice and later reports use 112. The discrepancy remains unresolved.',
    'a character may follow the bracket draw, compare competing counts on fan sites, or only learn the bracket when the tournament starts.',
    'The draw creates a tournament map and matchup anticipation, not a guaranteed preference or forecast accuracy.', [eventIds[0], eventIds[4], eventIds[5]], 'contemporaneous_draw_report_and_official_count_conflict_preserved',
    'Do not resolve 112 versus 113 by inventing a late entrant, withdrawal or alternate counting rule.'),
  event(eventIds[3], '2014-09-16/2014-09-17', '2014-09-15', 'ticketless_janken_venue_merchandise_and_photo_sales', [sourceIds[4]], [claimIds[4]],
    'Official notice says ticketless visitors may buy goods; September 16 is a photo-only pre-sale and 17th has more products. Stock is limited.',
    'a local worker may stop by after a shift, a distant character may skip travel, or anyone may choose no purchase and follow reports instead.',
    'This separates being physically near the venue from having a contest ticket; spending is optional and stock is uncertain.', [eventIds[4], eventIds[5]], 'official_merchandise_notice_directly_opened',
    'No evidence establishes player presence, purchase, remaining stock or access to the event hall.'),
  event(eventIds[4], '2014-09-17', '2014-09-04', 'fifth_janken_budokan_tournament_and_late_night_tv_program', [sourceIds[0], sourceIds[5]], [claimIds[0]],
    'Official ticket notice lists Budokan doors at 16:00, start at 17:30 and lottery terms; Fuji TV page says its separate program aired September 17 and included backstage interviews/commentary.',
    'a character may apply for a seat, watch the Fuji program if carried locally, check next-day coverage, or be unable to take time off.',
    'The live venue, broadcaster program and later reporting are distinct access windows.', [eventIds[3], eventIds[5], eventIds[6]], 'official_ticket_notice_and_broadcaster_program_page_opened',
    'No affiliate map, individual ticket result, venue attendance or completed television viewing is known.'),
  event(eventIds[5], '2014-09-17', '2014-09-17', 'fifth_janken_final_result_watanabe_miyuki_wins_solo_debut_right', [sourceIds[6], sourceIds[7]], [claimIds[5]],
    'Nikkansports result archive and Billboard report document Watanabe Miyuki’s win over Kojima Haruna and the solo-debut prize.',
    'a player may follow a chosen favorite, react to a surprise upset, only learn the result after work, or not follow the contest.',
    'A public, fixed world outcome opens later career echoes; player choices change memory and exposure, not the actual winner.', [eventIds[4], eventIds[6], eventIds[7], eventIds[8], eventIds[9], eventIds[10]], 'two_contemporaneous_outlets_and_result_archive',
    'Watanabe is identified as NMB48/SKE48, so this group event does not make her an AKB48 member-year.'),
  event(eventIds[6], '2014-09-17', '2014-09-18T00:10:00+09:00', '38th_single_selection_and_w_centers_announced_separately', [sourceIds[7], sourceIds[8]], [claimIds[6]],
    'ORICON reports a separate 32-member selection announcement with Mayu Watanabe and Sakura Miyawaki as double centers, including seven first-selection newcomers.',
    'a viewer may discuss the contrast between the bracket winner’s solo prize and the separately chosen W centers, or remember only one announcement.',
    'Contest success and management selection are different systems appearing on the same night.', [eventIds[5]], 'two_contemporaneous_reports_identify_separate_selection_mechanism',
    'Do not claim the janken tournament selected the 38th single lineup.'),
  event(eventIds[7], '2014-11-03', '2014-11-03', 'solo_debut_release_date_and_top16_coupling_song_announced', [sourceIds[9]], [claimIds[7]],
    'ORICON reports a planned December 24 solo single and the coupling song by places 2–16 with Kojima Haruna as center.',
    'a player may recognize the delayed result of the contest, follow Kojima’s coupling role, or hear the announcement from a friend later.',
    'A tournament ranking becomes a shared music product while the winner’s solo path and finalists’ group track remain distinct.', [eventIds[5], eventIds[8], eventIds[9], eventIds[10]], 'contemporaneous_release_plan_directly_opened',
    'The article is an announcement; it does not establish player purchase, broadcast access or fan response.'),
  event(eventIds[8], '2014-11-28', '2014-11-28T21:00:00+09:00', 'miyuki_solo_song_first_music_station_performance', [sourceIds[10]], [claimIds[8]],
    'ORICON reports the first Music Station performance and lists the 15 rank-2-to-16 coupling singers.',
    'a character may watch the show live if locally carried, catch the song later, or miss the performance during a shift or exam.',
    'The television debut reconnects the winner and finalists after the live tournament has ended.', [eventIds[7], eventIds[9], eventIds[10]], 'contemporaneous_tv_performance_report_directly_opened',
    'No region-by-region carriage or player viewing is inferred.'),
  event(eventIds[9], '2014-12-22', '2014-12-22', 'official_short_music_video_published_before_release', [sourceIds[11]], [claimIds[9]],
    'Official artist-channel index metadata lists the short MV on December 22 and the December 24 release; direct page fetch was limited.',
    'a player may see the short official clip, encounter the song only through TV/CD, or miss the online preview.',
    'An online preview can arrive before the paid physical product and should have separate access conditions.', [eventIds[7], eventIds[8], eventIds[10]], 'official_channel_index_metadata_only',
    'Do not mirror the video or assume platform availability in the character’s region.'),
  event(eventIds[10], '2014-12-24', '2014-12-27T09:40:00+09:00', 'miyuki_solo_debut_single_release_and_public_reflection', [sourceIds[12]], [claimIds[10]],
    'ORICON post-release interview confirms the December 24 release and attributes to Watanabe a public reflection that winning brought an unrequested solo debut and surprise/happiness.',
    'a player may buy, borrow, stream where available, discuss the unexpected prize or skip it; the published reflection may be encountered later.',
    'A public tournament result has an individual career echo without implying a personal relationship with fans.', [eventIds[5], eventIds[7], eventIds[8], eventIds[9]], 'post_release_interview_directly_opened',
    'Paraphrase the interview as Watanabe’s own public view; do not make her speak to a fictional player.'),
);

const memberBase = (id, generation, cohort, member_id, member_name_ja, event_date, kind, topic_group, related_event_ids, source_ids, claim_ids, participation_role, member_year_counted, member_year_count_reason = null) => ({
  id, generation, cohort, member_id, member_name_ja, event_date, announcement_date: event_date, known_since: event_date,
  kind, topic_group, related_event_id: related_event_ids[0], related_event_ids, source_ids, claim_ids,
  verification_status: 'contemporaneous_public_event_or_selection_record; shared_group_topic; no_private_member_player_contact',
  content_sensitivity: 'public competition result, ranked song participation or official single selection',
  member_year_counted, ...(member_year_count_reason ? { member_year_count_reason } : {}),
  participation_role, playability: 'research_only; no individual encounter or outcome has been implemented',
  research_target_tier: 'historical_member_topic_reference_non_mandatory',
  date_precision: 'Publicly named participation/selection on the reported 2014-09-17 event date.',
  scope_note: 'This row shares a documented group topic; do not infer private personality, audience response, player choice or an independent personal highlight.',
});

const finalists = [
  ['kojima-haruna', 1, '1期', 'akb-person:d49b6f930135', '小嶋陽菜'],
  ['kawamoto-saya', null, 'ドラフト1期', 'akb-person:3ce58544a023', '川本紗矢'],
  ['iwatate-saho', 13, '13期', 'akb-person:970d4c9e44b3', '岩立沙穂'],
  ['miyazaki-miho', 5, '5期', 'akb-person:10c4d382c1d4', '宮崎美穂'],
  ['kotani-riho', null, 'NMB48 1期／AKB48兼任', 'akb-person:613d637b832f', '小谷里歩'],
  ['nagao-mariya', 9, '9期', 'akb-person:9c82b4b78cbd', '永尾まりや'],
  ['owada-nana', 15, '15期', 'akb-person:e154c19fc42d', '大和田南那'],
  ['uchida-mayumi', 5, '5期', 'akb-person:ff3ba6b79038', '内田眞由美'],
  ['tomonaga-mio', null, 'HKT48 2期／AKB48兼任', 'akb-person:b00179fe6056', '朝長美桜'],
  ['sato-kiara', 15, '15期', 'akb-person:4fb8fc7b7fa7', '佐藤妃星'],
  ['okada-nana', 14, '14期', 'akb-person:3f9643b6390a', '岡田奈々'],
  ['kashiwagi-yuki', 3, '3期', 'akb-person:d05fc2cc24fd', '柏木由紀'],
  ['nakanishi-chiyori', null, 'HKT48 2期／AKB48 Team A', 'akb-person:0fceb34d3111', '中西智代梨'],
];
for (const [slug, generation, cohort, member_id, member_name_ja] of finalists) {
  memberEvents.push(memberBase(
    `akb15-member-h198-janken-top16-${slug}`, generation, cohort, member_id, member_name_ja, '2014-09-17',
    '2014_janken_top16_shared_coupling_song', '2014_fifth_janken_top16_and_spring_wind_pianissimo',
    [eventIds[5], eventIds[7], eventIds[8]], [sourceIds[6], sourceIds[9], sourceIds[10]], [claimIds[5], claimIds[7], claimIds[8]],
    'Named by contemporaneous reporting as a rank-2-to-16 finalist and singer in 「春風ピアニッシモ」; the topic is shared across the ranked lineup.', true,
  ));
}
memberEvents.push(memberBase(
  'akb15-member-h198-janken-watanabe-miyuki-winner', null, 'NMB48 1期／SKE48 Team S兼任', 'akb-person:f3a8399edf6e', '渡辺美優紀', '2014-09-17',
  '2014_janken_winner_and_solo_debut_prize', '2014_fifth_janken_winner_and_solo_debut_echo',
  [eventIds[5], eventIds[7], eventIds[10]], [sourceIds[6], sourceIds[7], sourceIds[9], sourceIds[12]], [claimIds[5], claimIds[7], claimIds[10]],
  'Winner of the group tournament and publicly awarded a solo-debut project; active affiliation in this event is NMB48/SKE48, not the AKB48 cohort.', false,
  'The sourced 2014 affiliation is NMB48/SKE48; preserve her shared 48 Group story but do not count a non-AKB roster year in this AKB48 member-year ledger.',
));

const firstSelections = [
  ['muto-tomu', 12, '12期', 'akb-person:be366f9cb57a', '武藤十夢', true],
  ['oshima-ryoka', 13, '13期', 'akb-person:74fd2e1a9062', '大島涼花', true],
  ['kawamoto-saya', null, 'ドラフト1期', 'akb-person:3ce58544a023', '川本紗矢', true],
  ['mukaichi-mion', 15, '15期', 'akb-person:9ae91ffcbfd6', '向井地美音', true],
  ['nakano-ikumi', null, 'Team 8／鳥取県代表', 'akb-person:573af5827ae6', '中野郁海', true],
  ['shiroma-miru', null, 'NMB48 1期', 'akb-person:d978333a8f8f', '白間美瑠', false],
];
for (const [slug, generation, cohort, member_id, member_name_ja, member_year_counted] of firstSelections) {
  memberEvents.push(memberBase(
    `akb15-member-h198-38th-first-selection-${slug}`, generation, cohort, member_id, member_name_ja, '2014-09-17',
    '2014_38th_single_first_selection_shared_public_announcement', '2014_38th_single_first_selection_newcomer_group_topic',
    [eventIds[6]], [sourceIds[7], sourceIds[8]], [claimIds[6]],
    'Named in the contemporaneous report as a first-time 38th single selection; this selection was announced separately from the janken tournament result.', member_year_counted,
    member_year_counted ? null : 'The cited role is as an NMB48-only member in the 2014 38th single selection; keep the public group event but do not count an AKB48 roster year.',
  ));
}
memberEvents.push(memberBase(
  'akb15-member-h198-38th-double-center-miyawaki-sakura', null, 'HKT48 1期／AKB48 Team A兼任', 'akb-person:e71204103339', '宮脇咲良', '2014-09-17',
  '2014_38th_single_w_center_announcement', '2014_38th_single_double_center_announcement',
  [eventIds[6]], [sourceIds[8]], [claimIds[6]],
  'Named as one of the 38th single’s W centers in a separate public announcement; the same source states her HKT48/AKB48 concurrent affiliation.', true,
));

matrix.rows.push({
  id: 'H198', subject: '2014年第5回じゃんけん大会：預賽名額、武道館本戰、個人出道獎項與38th單曲分軌', year_range: '2014',
  claim_ids: claimIds, claim_source: `${pack}/claims.json`,
  research_status: 'Official HKT48/AKB48 notices record preliminary routes, planned time slots, the 112-person official ticket field, prices and ticketless merch access. RBB reports a planned Nico Nico stream; Nikkansports reports 113 at the bracket draw, a conflict that remains unresolved. Nikkansports/Billboard record Watanabe Miyuki’s win and solo prize. The 38th single selection and double center were separately announced that night; ORICON then records the solo plan, top-16 coupling song, Music Station performance and post-release interview. Thirteen canonical AKB/dual top-16 members share one topic; two unmapped sisters-group names are not assigned IDs. Newcomers share a separate 38th selection topic; Watanabe Miyuki and NMB-only Shirama are not counted as AKB48 member-years.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve 112/113 as a source conflict and do not infer literal 1/300 odds. Keep public contest outcome fixed, separate the janken prize from the independently announced 38th single lineup, and distinguish preliminary, venue, merchandise, television and online routes. Attribute interview statements only to the named public interviewee. The top-16 coupling and first-selection entries share sourced group topics; do not fabricate individual member highlights. Do not count sister-group-only identities as AKB48 member-years or invent canonical mappings for 東由樹／荒井優希/森保まどか where unresolved. Research-only; runtime, save and replay unchanged.',
  evidence: [...sourceIds.map((id) => `${pack}/sources.json#${id}`), ...claimIds.map((id) => `${pack}/claims.json#${id}`),
    ...eventIds.map((id) => `${pack}/events.json#${id}`), ...memberRowIds.map((id) => `${pack}/member-events.json#${id}`)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds thirteen sources, eleven claims, eleven group events and twenty-one sourced member-topic candidates; member-year changes are determined by the validated chronology builder.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ added_sources: sourceIds, added_claims: claimIds, added_events: eventIds, added_member_rows: memberRowIds.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, null, 2));
