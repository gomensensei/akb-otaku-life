import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const groupEvents = read(`${pack}/events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const sourceIds = Array.from({ length: 9 }, (_, index) => `AKB15-S${1012 + index}`);
const claimIds = Array.from({ length: 8 }, (_, index) => `AKB15-C${1019 + index}`);
const eventIds = [
  'akb-2014-37th-election-candidacy-and-80-selection-seats-2014-03-22',
  'akb-2014-37th-election-voting-window-2014-05-20',
  'akb-2014-37th-election-broadcast-and-hakata-cafe-viewing-2014-06-07',
  'akb-2014-37th-election-actual-rain-delay-and-entry-checks-2014-06-07',
  'akb-2014-pennant-race-election-team-points-2014-06-10',
];
const resultEventId = 'akb-2014-37th-election-final-results-2014-06-07';
const resultEvent = groupEvents.find((row) => row.id === resultEventId);
if (sources.some((row) => sourceIds.includes(row.id)) || claims.some((row) => claimIds.includes(row.id)) ||
    groupEvents.some((row) => eventIds.includes(row.id)) || matrix.rows.some((row) => row.id === 'H195') ||
    matrix.counts.rows !== 195 || matrix.counts.checks !== 194 || !resultEvent ||
    !groupEvents.some((row) => row.id === 'akb-2014-june-stadium-safety-notice')) {
  throw new Error('H195 apply guard failed: duplicate records, missing election/access prerequisites, or changed matrix baseline.');
}

sources.push(
  {
    id: sourceIds[0], title: 'AKB48官方：第6回選抜総選挙開催與立候補資格公告',
    url: 'https://www.akb48.co.jp/news/detail.php?id=15016', published_at: '2014-03-22',
    publication_date_status: 'Official news page directly opened and dated 2014-03-22.', retrieved_at: '2026-10-29',
    source_level: 'A_official_election_announcement_and_candidate_eligibility',
    observed_via: 'The official announcement says the 37th-single election would be the sixth election, would choose 80 people across five 16-person rank blocks, and used candidacy by member self-submission. It lists eligibility criteria and the March 31–April 6 filing window, 12 voting paths and the May 20–June 6 voting window. It does not establish any player candidate preference, ballot or result.',
    content_sensitivity: 'public election eligibility, schedule and voting rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  },
  {
    id: sourceIds[1], title: 'AKB48官方：第6回總選舉概要更新、296名立候補者與80席分組',
    url: 'https://www.akb48.co.jp/news/detailpage/15986', published_at: '2014-05-08',
    publication_date_status: 'Official update page directly opened and dated 2014-05-08.', retrieved_at: '2026-10-29',
    source_level: 'A_official_final_candidate_counts_and_election_outline',
    observed_via: 'The official update counts 296 candidates as of May 8: AKB48 126, SKE48 59, NMB48 62, HKT48 46, JKT48 1 and SNH48 2. It repeats five rank blocks of 16 places each, lists 12 ballot eligibility categories and confirms the May 20 10:00–June 6 15:00 JST voting window. Concurrent members are attributed to their home group except the Nogizaka46 exchange student Ikoma Rina.',
    content_sensitivity: 'public candidate totals, team composition and ballot schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1], claimIds[2]],
  },
  {
    id: sourceIds[2], title: 'AKB48官方：37th單曲選拔總選舉投票方法與行動網路認證',
    url: 'https://www.akb48.co.jp/sousenkyo/37thsingle/vote.php', published_at: null,
    publication_date_status: 'Official election microsite directly opened; the preserved page shows the 2014 voting window but has no publication date. Earliest page publication is unknown.', retrieved_at: '2026-10-29',
    source_level: 'A_official_historical_vote_instructions_original_page_date_unknown',
    observed_via: 'The official methods page displays the 2014 election window, describes the mobile voting route and states that carrier authentication is required. It says official mobile voting is one ballot per mobile phone-line contract, and iPhone subscribers using both the web and iOS app routes still receive only one vote. This mobile limitation is not a global one-person limit across all 12 routes.',
    content_sensitivity: 'public authentication and ballot entitlement rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[3]],
  },
  {
    id: sourceIds[3], title: 'AKB48官方選舉網站索引：6月7日地上波與CS生中繼時段',
    url: 'https://cdn.akb48.co.jp/sousenkyo/37thsingle/Pid%3D16216_news_detail.html', published_at: '2014-05-22',
    publication_date_status: 'Official election-site index/search snapshot labels the notice 2014-05-22; direct archive retrieval returns 404.', retrieved_at: '2026-10-29',
    source_level: 'A_official_indexed_broadcast_notice_direct_archive_404',
    observed_via: 'The indexed official notice lists Fuji TV live broadcast 17:00–17:30 and 18:30–23:10, noting that some regions begin at 19:00, plus BSスカパー！/スカチャン5 from 16:30. The source is currently available only through the official search/index snippet; do not infer a player subscription, local affiliate availability, signal reception or overseas coverage.',
    content_sensitivity: 'public broadcast schedule and channel route', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[4]],
  },
  {
    id: sourceIds[4], title: 'フジテレビ官方節目頁：第6回選拔總選舉地上波生中繼',
    url: 'https://www.fujitv.co.jp/b_hp/140607akbsousenkyo_pr/', published_at: '2014-06-07',
    publication_date_status: 'Official Fuji TV program page says the program aired June 7, 2014; direct page opened.', retrieved_at: '2026-10-29',
    source_level: 'A_broadcaster_official_live_coverage_program_page',
    observed_via: 'Fuji TV describes an exclusive terrestrial live broadcast of the Ajinomoto Stadium election event and a pre-show. The page establishes broadcast intent/airing for its program listing, not local reception in every region, household viewing, current catch-up rights or coverage outside Japan.',
    content_sensitivity: 'broadcaster program information', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[4]],
  },
  {
    id: sourceIds[5], title: 'AKB48官方：AKB48 CAFE&SHOP HAKATA第6回總選舉觀戰公告',
    url: 'https://www.akb48.co.jp/news/detailpage/16408', published_at: '2014-06-05',
    publication_date_status: 'Official page directly opened and dated 2014-06-05; the final section identifies CAFE&SHOP HAKATA.', retrieved_at: '2026-10-29',
    source_level: 'A_official_regional_cafe_watch_event_notice',
    observed_via: 'The notice plans a live monitor viewing at AKB48 CAFE&SHOP HAKATA on June 7. It advertises a ¥3,500 tax-included set with hot dog, popcorn, drink bar and a selected mini-election-poster T-shirt; numbered entry tickets from 17:00 could be lottery-assigned, viewing resumes around 18:00 in half-standing format and seats are not guaranteed. This is an advertised route, not proof that a player attended or the cafe event was completed as planned.',
    content_sensitivity: 'public regional venue schedule, crowd rules and price', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[5]],
  },
  {
    id: sourceIds[6], title: 'ORICON 6月7日同期報道：雨中總選舉直播、加強檢查與開演延遲',
    url: 'https://www.oricon.co.jp/news/2038338/full/', published_at: '2014-06-07T15:20:00+09:00',
    publication_date_status: 'Contemporaneous ORICON report directly opened and timestamped June 7, 2014 at 15:20 JST.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_weather_access_and_schedule_report',
    observed_via: 'ORICON reports rain at Ajinomoto Stadium and says the first-stage group live began 45 minutes after its scheduled 14:30 start. It reports six gates, 106 baggage-screening staff and 122 handheld metal detectors after strengthened checks, and raincoats distributed in some venue sections. These are the outlet’s counts and event observations, not a complete roster, ticket scan or proof of any player’s attendance.',
    content_sensitivity: 'public event safety logistics and weather; no private or victim details retained', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[6]],
  },
  {
    id: sourceIds[7], title: 'AKB48官方：AKB48 Group 2014ペナントレース規則與總選舉計點方式',
    url: 'https://www.akb48.co.jp/news/detail.php?id=15740', published_at: '2014-04-22',
    publication_date_status: 'Official rules page directly opened; dated 2014-04-22.', retrieved_at: '2026-10-29',
    source_level: 'A_official_team_pennant_race_rules',
    observed_via: 'The official notice defines an April 22–October 31 competition across 12 domestic teams using paid-member theater application multipliers, theater-edition handshake sales and 37th-single election votes. It states that each team’s candidate vote totals are aggregated and converted to election points by the D’Hondt method. These official rule terms do not prove a fan attended, voted or bought handshakes.',
    content_sensitivity: 'public team-competition scoring rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[7]],
  },
  {
    id: sourceIds[8], title: 'AKB48官方：2014ペナントレース第6回總選舉團隊勝點',
    url: 'https://www.akb48.co.jp/news/detail.php?id=16481', published_at: '2014-06-10',
    publication_date_status: 'Official score notice directly opened and dated 2014-06-10.', retrieved_at: '2026-10-29',
    source_level: 'A_official_post_election_team_points',
    observed_via: 'The official June 10 notice says the scores were calculated from June 7 election results and lists points for all 12 domestic teams: A 36, K 33, B 41, 4 13, S 22, KII 11, E 22, N 21, M 6, BII 9, H 22 and KIV 12. It is an election-category score announcement, not the final October pennant-race standings.',
    content_sensitivity: 'public team points after election result', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[7]],
  },
);

claims.push(
  {
    id: claimIds[0],
    claim: 'AKB48官方2014-03-22宣布第6回37th單曲選抜総選挙採立候補制，資格依大組閣後的新隊伍與人事公告判定；當時公布的候選資格涵蓋AKB48、SKE48、NMB48、HKT48在籍成員（截止當日已宣布畢業者除外），以及已專任海外團體的仲川遥香、近野莉菜。受理期為3月31日16:30至4月6日23:00，屆時由80個名次形成五個16人演唱單位。這是當時的資格與收件規則，不代表任何角色替真實成員選擇報名。',
    source_ids: [sourceIds[0]], event_date: '2014-03-22', known_since: '2014-03-22',
    date_precision: 'Official announcement dated March 22; filing window is specified in JST.',
    verification_status: 'official_candidate_eligibility_and_filing_notice_directly_opened',
    claim_type: '2014_37TH_ELECTION_CANDIDACY_AND_SELECTION_FRAME', module: 'ERA_SPECIFIC_MEMBER_CANDIDACY_AND_PLAYER_ENTRY',
    sensitivity: 'public election eligibility rules', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep the contemporaneous eligibility statement separate from the later May 8 tally and do not equate eligibility with actual submission or selection.',
  },
  {
    id: claimIds[1],
    claim: 'AKB48官方2014-05-08更新報告以當日為基準，列出296名立候補者：AKB48 126、SKE48 59、NMB48 62、HKT48 46、JKT48 1、SNH48 2；兼任者原則按本所属團體計，乃木坂46交換留學生生駒里奈是明示例外。80個當選名次分成16名選抜、17–32名アンダーガールズ、33–48名ネクストガールズ、49–64名フューチャーガールズ、65–80名アップカミングガールズ。這是截至5月8日的官方候選母數，不是玩家的可推名單或成員全員在籍母數。',
    source_ids: [sourceIds[1]], event_date: '2014-05-08', known_since: '2014-05-08',
    date_precision: 'Official outline update dated May 8; candidate totals explicitly as of May 8.',
    verification_status: 'official_candidate_count_by_group_and_rank_bands_verified',
    claim_type: '2014_37TH_ELECTION_CANDIDATE_SNAPSHOT_AND_RANK_BLOCKS', module: 'CROSS_GROUP_HISTORY_AND_ELECTION_STRUCTURE',
    sensitivity: 'public roster-sized aggregate and ranked outcome structure', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Preserve the as-of date, distinguish candidates from all members, and do not deduplicate this count into AKB-only member years.',
  },
  {
    id: claimIds[2],
    claim: '2014年第6回選抜総選舉官方列12種投票資格入口：二本柱の会、AKB Mobile、AKB官方智能手機App、AKB／SKE／NMB／HKT的LIVE!! ON DEMAND月額會員、AKB OFFICIAL NET、三姊妹團Mobile，以及AKB48第36張《ラブラドール・レトリバー》初回限定盤／通常盤／劇場盤封入序號。投票期為2014-05-20 10:00至2014-06-06 15:00 JST。這些是12類資格入口，不能據此說人人可用、每類成本相同，亦不能把它誤寫成全體參與者的一人一票制度。',
    source_ids: [sourceIds[0], sourceIds[1]], event_date: '2014-05-20', known_since: '2014-03-22',
    date_precision: 'Initial official announcement provides the window; May 8 update confirms current ballot routes and dates.',
    verification_status: 'official_ballot_routes_and_voting_window_verified; universal_access_and_aggregate_person_cap_unknown',
    claim_type: '2014_37TH_ELECTION_VOTING_ENTITLEMENT_CHANNELS_AND_WINDOW', module: 'PLAYER_MONEY_TIME_AND_DIGITAL_ACCESS',
    sensitivity: 'public voting rules, subscriptions and CD-entry route', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not infer a total person-level ballot cap, overseas eligibility, cost equality, purchase, or player vote.',
  },
  {
    id: claimIds[3],
    claim: '官方投票方法頁指出，AKB Mobile手機投票須通過電信商認證，每份手機線路契約享一票；iPhone的AKB Mobile WEB與iOS App兩條入口重複註冊仍只得一票。這是AKB Mobile子路徑限制，並非整個總選舉跨12種入口的一人一票上限；其餘會員、CD序號如何在同一人身上累計，該頁未定義總上限。頁面所示投票期間對應2014年，但原始頁面發布日未標示。',
    source_ids: [sourceIds[2]], event_date: '2014-05-20', known_since: null,
    date_precision: '2014-specific official guide has no original publication date; event window begins May 20.',
    verification_status: 'official_mobile_carrier_authentication_and_per_line_limit_verified; guide_publication_date_and_global_person_cap_unknown',
    claim_type: '2014_MOBILE_VOTE_CARRIER_AND_DUPLICATE_APP_LIMIT', module: 'DEVICE_AND_MEMBERSHIP_CONDITIONED_ACTIONS',
    sensitivity: 'public voting authentication requirements', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not extrapolate the Mobile rule to CD serials or other memberships, or infer overseas carrier compatibility.',
  },
  {
    id: claimIds[4],
    claim: '2014年官方選舉公告索引列6月7日Fuji TV地上波時段17:00–17:30及18:30–23:10，註明部分地域19:00才開始；另列BSスカパー！／スカチャン5自16:30起完整中繼。該公告直連本輪404，時間取自官方索引；Fuji TV官方節目頁另確認當天有地上波獨家生中繼，但沒有證明每個地方可同時接收、每個家庭均有付費CS資格或海外觀看權。',
    source_ids: [sourceIds[3], sourceIds[4]], event_date: '2014-06-07', known_since: '2014-05-22',
    date_precision: 'Official election-site broadcast index is dated May 22; Fuji TV retrospective program page says the program aired June 7.',
    verification_status: 'official_indexed_channel_schedule_with_archive_404; broadcaster_directly_confirms_live_program; individual_signal_and_access_unknown',
    claim_type: '2014_37TH_ELECTION_BROADCAST_TIME_AND_CHANNEL_ROUTES', module: 'REGIONAL_MEDIA_AND_HOME_VIEWING_ACCESS',
    sensitivity: 'public broadcast schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Respect the later start in some regions; do not claim universal terrestrial coverage, household reception, paid channel subscription or overseas access.',
  },
  {
    id: claimIds[5],
    claim: 'AKB48官方2014-06-05公布AKB48 CAFE&SHOP HAKATA於6月7日用店內螢幕直播總選舉，17:00發整理券、視情況可抽選；18:00左右以半立食形式重開，無法保證座位，約21:00開票結束後關店。觀戰組3,500円含稅，包括熱狗、爆谷、飲品吧及可選mini選舉海報T恤；只供指定套餐，公布的是預定路徑，不證明實際舉辦、角色拿到券或能支付。',
    source_ids: [sourceIds[5]], event_date: '2014-06-07', known_since: '2014-06-05',
    date_precision: 'Official venue notice dated June 5; the June 7 viewing and hours were announced as planned, with some times explicitly approximate.',
    verification_status: 'official_hakata_cafe_viewing_plan_and_price_directly_opened; entry_ticket_may_be_lottery; event_completion_unknown',
    claim_type: '2014_FUKUOKA_CAFE_PUBLIC_VIEWING_PLAN', module: 'REGIONAL_FAN_COMMUNITY_AND_WORK_SCHEDULE',
    sensitivity: 'public venue price, crowd entry and schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'This venue option is not equivalent to free home viewing; do not imply guaranteed ticket, a chair, purchase, actual visit or complete event footage access.',
  },
  {
    id: claimIds[6],
    claim: 'ORICON於2014-06-07 15:20報道，味之素スタジアム第1部團體Live於預定14:30後45分鐘才開始；報道歸因於加強入場檢查，列6個閘口、106名手提物檢查人員及122部手持金屬探測器，並記錄持續降雨與場內部分區域派雨衣。數字及現場描述按同期報道歸因；不重述或遊戲化5月25日安全事件，不推任何個人到場或檢查經歷。',
    source_ids: [sourceIds[6], 'AKB15-S765'], event_date: '2014-06-07', known_since: '2014-06-07T15:20:00+09:00',
    date_precision: 'Contemporaneous report timestamped 15:20 JST; the delayed start is reported as 45 minutes after the scheduled 14:30 time.',
    verification_status: 'same_day_report_of_rain_and_delayed_opening; screening_counts_attributed; individual_presence_unknown',
    claim_type: '2014_37TH_ELECTION_ACTUAL_RAIN_AND_DELAYED_FIRST_STAGE', module: 'SCHEDULE_RISK_WEATHER_AND_ACCESSIBILITY',
    sensitivity: 'public safety logistics and weather; excludes graphic or victim-centered detail', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Safety checks and delays are not a reward/punishment mechanic. Do not dramatize the prior incident or infer individual health, disability, attendance or screening outcome.',
  },
  {
    id: claimIds[7],
    claim: 'AKB48 Group官方2014-04-22ペナントレース規則把2014-04-22至10-31的國內12隊競賽分成劇場有費會員申請倍率、AKB劇場盤握手會販售枚數及總選舉得票三項；總選舉候選人得票按所属隊伍合算，再用ドント方式轉成勝點。官方6月10日公布只以此次總選舉結果計的隊伍點數：Team A 36、K 33、B 41、4 13、S 22、KII 11、E 22、N 21、M 6、BII 9、H 22、KIV 12。這是長賽季的一個分項，不是整季最終排名；亦非玩家買握手券或隊伍支持者必須投票的證明。',
    source_ids: [sourceIds[7], sourceIds[8]], event_date: '2014-06-10', known_since: '2014-06-10',
    date_precision: 'Rules were announced April 22; this election component’s points were published June 10 after the June 7 count.',
    verification_status: 'official_team_competition_rules_and_post_election_points_directly_opened; season_final_standings_not_claimed',
    claim_type: '2014_ELECTION_VOTES_FEED_TEAM_PENNANT_POINTS', module: 'DELAYED_TEAM_LEVEL_FAN_MEMORY_AND_GROUP_RIVALRY',
    sensitivity: 'public team-level competition rules and score', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Preserve D’Hondt as the official stated scoring rule; do not equate team points with member ranking, total votes, final pennant result or mandatory fan action.',
  },
);

groupEvents.push(
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-03-22/2014-04-06',
    known_since: '2014-03-22', kind: '37th_election_candidacy_open_period_and_five_rank_groups',
    source_ids: [sourceIds[0]], claim_ids: [claimIds[0]],
    actual_attendance: 'The election was announced and official member candidacy was accepted at listed group-theater or designated filing desks. Actual individual submissions are not inferred in this record.',
    playability: 'research_only; candidate choice is an immutable member-side world fact. A player can follow a favorite already listed, discover new names, ignore the contest, or not yet be a fan; the player does not nominate or control real members.',
    group_relation: 'Defines the 80 ranked slots later filled by the 2014 election. The May 8 candidate snapshot is preserved as a dated update.',
    related_event_ids: [eventIds[1], 'akb-2014-37th-election-final-results-2014-06-07'],
    verification_status: 'official_announcement_and_filing_window_directly_opened',
    scope_note: 'Do not assign the member election decision to the player or infer who filed from being eligible.',
  },
  {
    id: eventIds[1], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-05-20/2014-06-06',
    known_since: '2014-03-22', kind: '37th_election_voting_eligibility_routes_and_cutoff',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]], claim_ids: [claimIds[1], claimIds[2], claimIds[3]],
    actual_attendance: 'The official schedule opened voting May 20 at 10:00 and closed June 6 at 15:00 JST, the day before the count event. Twelve official eligibility categories are listed, but the sources do not define a universal person-level ballot cap across them.',
    playability: 'research_only; a player with a valid existing route could vote, compare a paid monthly membership with a CD serial, stop at one ballot, use more than one lawful entitlement if actually held, miss the deadline, decline to vote, or be unable to authenticate. No route is required and no outcome is guaranteed.',
    group_relation: 'A ballot/action window feeding the June 7 individual rankings and later team-level pennant points.',
    related_event_ids: [eventIds[0], 'akb-2014-37th-election-final-results-2014-06-07', eventIds[4]],
    verification_status: 'official_route_list_and_voting_window_verified; mobile_per_line_limit_scoped; aggregate_person_cap_unknown',
    scope_note: 'Do not encode this as one person/one vote. Preserve device/carrier-specific authentication; do not infer overseas access, pricing equality, a player vote or a guaranteed rank change.',
  },
  {
    id: eventIds[2], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-06-07',
    known_since: '2014-05-22', kind: 'election_day_broadcast_and_regional_cafe_viewing_routes',
    source_ids: [sourceIds[3], sourceIds[4], sourceIds[5]], claim_ids: [claimIds[4], claimIds[5]],
    actual_attendance: 'The official notices scheduled Fuji terrestrial and BS/CS live broadcasts, with some Fuji regional starts later than the initial times. AKB48 CAFE&SHOP HAKATA advertised a numbered-entry public viewing with a limited ¥3,500 set; actual household reception, subscriptions, tickets and event completion for any individual are unknown.',
    playability: 'research_only; possible encounters include watching at home if the local channel/signal is available, following text updates, trying a regional cafe ticket queue, watching only a later result, staying at work, or skipping the whole event. The cafe choice can collide with shifts, travel and a fixed budget; no route is universal.',
    group_relation: 'Alternative ways to meet the same election night, distinct from attendance at Ajinomoto Stadium and from the fan-club museum event whose ticket terms are not covered here.',
    related_event_ids: [eventIds[3], resultEventId],
    verification_status: 'official_broadcast_schedule_indexed_plus_broadcaster_page; regional_cafe_plan_directly_opened; personal_access_unknown',
    scope_note: 'The Fuji schedule notice is available only through an official index snapshot; some regions start later. The Hakata venue was announced, not personally attended; entry numbers might be lottery-assigned and half-standing seating is not guaranteed.',
  },
  {
    id: eventIds[3], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-06-07',
    known_since: '2014-06-07T15:20:00+09:00', kind: 'rain_weather_and_actual_election_first_stage_delay',
    source_ids: [sourceIds[6], 'AKB15-S765'], claim_ids: [claimIds[6]],
    actual_attendance: 'A same-day report says the first group-live stage began at 15:15 rather than the scheduled 14:30, after enhanced entry screening; rain continued and raincoats were distributed in some sections. This report does not establish the player was at the stadium.',
    playability: 'research_only; a remote worker might miss the original first-stage time and catch later broadcast segments, a ticket holder could arrive earlier under the official notice, or a risk-averse player could remain indoors. Safety and the 45-minute delay are context, not a reward/punishment or a reason to ignore weather.',
    group_relation: 'The actual day-of result of the June 4 earlier-opening and stronger-screening notice. The count and live-stream routes are recorded in a separate related event.',
    related_event_ids: [eventIds[2], 'akb-2014-june-stadium-safety-notice', resultEventId],
    verification_status: 'actual_start_weather_and_screening_delay_reported_same_day; individual_experience_unknown',
    scope_note: 'Keep the contemporaneous counts attributed to ORICON. Do not reproduce or gamify details of the prior safety incident or infer personal screening, health or attendance.',
  },
  {
    id: eventIds[4], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-06-10',
    known_since: '2014-06-10', kind: 'election_component_of_team_pennant_race_points_published',
    source_ids: [sourceIds[7], sourceIds[8]], claim_ids: [claimIds[7]],
    actual_attendance: 'Official points were published for all 12 domestic teams after the June 7 result; Team B received 41 election-component points, Team A 36, Team K 33 and Team 4 13. This is not the final October competition ranking.',
    playability: 'research_only; the player may notice that an individual result also enters a team table, follow the team standings, discuss it as a sports-style side contest, or care only about the member-level ranking. No team or emotional response is required.',
    group_relation: 'A delayed consequence of election votes inside the April 22–October 31 team competition; the election score is only one of three listed components.',
    related_event_ids: [eventIds[1], resultEventId],
    verification_status: 'official_rules_and_june_10_component_scores_directly_opened',
    scope_note: 'D’Hondt converts candidate vote totals aggregated by home team to points. Do not call this the overall season winner or use the election points as raw votes.',
  },
);

resultEvent.related_event_ids = [...new Set([...(resultEvent.related_event_ids ?? []), eventIds[1], eventIds[2], eventIds[3], eventIds[4]])];
matrix.rows.push({
  id: 'H195',
  subject: '2014年第6回選抜総選舉：立候補與80席、12種投票入口、地域觀戰路徑及ペナントレース回響',
  year_range: '2014',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Official announcements document candidacy, five rank blocks/80 slots, a May 8 snapshot of 296 candidates, twelve voting-entitlement categories and a May 20–June 6 window. The official mobile guide limits one mobile ballot per phone-line contract but does not state a global one-person cap. Broadcast schedules include later starts in some regions; Fuji TV confirms a terrestrial broadcast. A Fukuoka cafe announced a ¥3,500 half-standing viewing route with a numbered ticket that might be drawn. ORICON reports rain, enhanced inspection and a 45-minute delayed first stage. An official team-pennant rule and June 10 notice link aggregate election votes to D’Hondt-calculated team points. No player access or vote is verified.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve March 22 eligibility/filing rules, the May 8 as-of date and 296 candidates, all five 16-person rank blocks, the stated 12 ballot routes and JST cutoff. A one-vote-per-phone-line mobile rule does not imply one person one vote globally. Do not infer overseas eligibility or channel reception. The regional Fukuoka cafe plan is scheduled-only; retain ¥3,500 price, 17:00 numbered tickets/maybe lottery, half-standing format and uncertain seat. Attribute rain, screening counts and 45-minute delay to ORICON; do not sensationalize the preceding safety event. Keep June 10 D’Hondt team points separate from member raw votes and the eventual full pennant standings. No new member topics, runtime, save/replay, or player access is established.',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    ...eventIds.map((id) => `data/research/2026-10-25-akb-milestones/events.json#${id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2014-37th-election-final-results-2014-06-07',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2014-june-stadium-safety-notice',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds nine sources, eight claims and five group-event rows, updates election-result links, and adds zero member-event rows/member-years. Ballot mechanics, regional media/cafe choices, weather delay and team-pennant echo are sourced; no runtime, save/replay or playthrough change.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, groupEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ added_sources: sourceIds, added_claims: claimIds, added_events: eventIds, updated_event: resultEventId, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, null, 2));
