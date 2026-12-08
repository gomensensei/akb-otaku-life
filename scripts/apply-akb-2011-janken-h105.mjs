import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const appendUnique = (rows, values) => [...new Set([...(rows ?? []), ...values])];
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};

const sourceRows = [
  {
    id: 'AKB15-S587',
    title: 'ORICON：AKB48 announces its second janken-based 24th-single selection',
    url: 'https://www.oricon.co.jp/news/89458/',
    published_at: '2011-07-03T15:00:00+09:00',
    publication_date_status: 'ORICON dates its report July 3, 2011 at 15:00 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_named_media_tournament_announcement_directly_accessed',
    observed_via: 'ORICON reports the announcement at a Tokyo handshake event: the second janken selection would take place at Nippon Budokan on September 20, and the winners would sing the planned December 24th single. This records an announcement and schedule, not the player’s exposure, eligibility, attendance, or vote.',
    content_sensitivity: 'public event schedule; do not infer player access or universal awareness',
    claims: ['AKB15-C578'],
  },
  {
    id: 'AKB15-S588',
    title: 'AKB48公式ニュース：24thシングル選抜じゃんけん大会 AKB48研究生予備戦結果',
    url: 'https://www.akb48.co.jp/news/detailpage/4635',
    published_at: '2011-07-19',
    publication_date_status: 'The official news page is dated July 19 and identifies the preliminary as having taken place the previous day.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_preliminary_results_directly_accessed',
    observed_via: 'The official notice says the AKB48 research-student preliminary was held at AKB48 Theater on July 18 and names three Nippon Budokan qualifiers: 伊豆田莉奈, 入山杏奈, and 小林茉里奈, all identified there as 10期 research students. It does not establish the full preliminary roster or later attendance.',
    content_sensitivity: 'public participant and career-stage metadata; no private reactions',
    claims: ['AKB15-C579'],
  },
  {
    id: 'AKB15-S589',
    title: 'AKB48公式ニュース：じゃんけん大会トーナメント表',
    url: 'https://www.akb48.co.jp/news/detailpage/4617',
    published_at: '2011-07-24',
    publication_date_status: 'The official notice is dated July 24 and says the bracket was drawn and announced at that day’s Seibu Dome concert.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_bracket_notice_directly_accessed',
    observed_via: 'The official page says the tournament would be held at Nippon Budokan on September 20 and displays bracket positions numbered 1–71. Accessible page text does not resolve all names shown in the linked bracket artwork or reconcile its 71 numbered positions with ORICON’s event-day report of 68 participants.',
    content_sensitivity: 'public bracket structure; preserve the unresolved planned-slot and reported-participant count difference',
    claims: ['AKB15-C580'],
  },
  {
    id: 'AKB15-S590',
    title: 'ORICON：篠田麻里子 wins the second janken tournament; first single without 前田敦子',
    url: 'https://www.oricon.co.jp/news/2001965/full/',
    published_at: '2011-09-20T21:39:00+09:00',
    publication_date_status: 'ORICON dates the event report September 20, 2011 at 21:39 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_named_media_event_report_directly_accessed',
    observed_via: 'ORICON reports 68 participants and 11,000 attendees at Nippon Budokan; 篠田麻里子 defeated 藤江れいな after three tied hands, became the winner and first-time selection center, and cried on receiving the trophy. It also reports that 前田敦子 lost her first match to 秋元才加 and missed selection for the first time after having been selected in every prior single; it names the top 16 and describes a number of first-round losses. Crowd response is attributed to this report, not generalized to all fans.',
    content_sensitivity: 'public contest results and attributed public stage behavior; no invented inner state beyond reported words/actions',
    claims: ['AKB15-C581'],
  },
  {
    id: 'AKB15-S591',
    title: 'AKB48 Official Blog：24th single janken selection and ranks 1–8',
    url: 'https://ameblo.jp/akihabara48/entry-11024136395.html',
    published_at: '2011-09-20',
    publication_date_status: 'The official blog page is dated September 20. Its displayed 12:41:53 posting time conflicts with its text saying the final had just ended; do not use that time as the result’s knowledge gate.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_same_day_selection_results_directly_accessed',
    observed_via: 'The official blog lists ranks 1–8 and names the remaining eight members selected for the 24th single. It says the release date was planned for December 7. The page’s displayed posting time is not reliable for ordering the result against the event’s planned 18:00 start.',
    content_sensitivity: 'public results and scheduled release metadata; preserve the timestamp ambiguity',
    claims: ['AKB15-C582'],
  },
  {
    id: 'AKB15-S592',
    title: 'BARKS：nationwide cinema relay planned for the 24th-single janken tournament',
    url: 'https://barks.jp/news/662567/',
    published_at: 'not established',
    publication_date_status: 'The extracted page gives no publication date. It describes the September 20 event as upcoming and says the theatre list and ticketing method would be announced later.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_media_planned_cinema_relay_directly_accessed',
    observed_via: 'BARKS describes a planned live cinema relay of the September 20 event, scheduled for 18:00 with a 2,400-yen viewing fee. It says theatre locations and ticket-purchase details were still to be announced; the advance plan does not prove a specific cinema screened it, tickets sold, or a player attended.',
    content_sensitivity: 'public planned screening and listed price; do not treat an advance plan as completed access',
    claims: ['AKB15-C583'],
  },
  {
    id: 'AKB15-S593',
    title: 'Thai Hyper：Bangkok-area report on the AKB48 janken cinema relay ticket',
    url: 'https://www.thaich.net/news/20110911a.htm',
    published_at: '2011-09-11',
    publication_date_status: 'The Thai Hyper article is dated September 11, 2011.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_local_media_report_on_overseas_screening',
    observed_via: 'The report says tickets for a Thai cinema live relay would go on sale September 11, at 500 baht for 300 seats, and suggests SF World Cinema at CentralWorld. The same article explicitly says it could not find the venue on SF Cinema’s website or Facebook and presents that venue as an assumption. Ticket sale completion and actual audience remain unknown.',
    content_sensitivity: 'local media report with an explicit venue uncertainty; do not infer ticket sales or attendance',
    claims: ['AKB15-C584'],
  },
  {
    id: 'AKB15-S594',
    title: 'AKB48公式ニュース：AKB48 Mobile janken速報 report',
    url: 'https://www.akb48.co.jp/news/detailpage/4446',
    published_at: '2011-09-20',
    publication_date_status: 'The official page is dated the tournament day.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_day_of_mobile_reporting_notice_directly_accessed_via_index',
    observed_via: 'The official notice says the mobile site and official smartphone application would deliver match results quickly and report on backstage member activity. The extracted page is reachable via the official dated news index/search record; access fees, account requirements, device/region compatibility, actual update timing, and player use are unknown.',
    content_sensitivity: 'public media-channel metadata; do not assume a free or universally accessible service',
    claims: ['AKB15-C585'],
  },
  {
    id: 'AKB15-S595',
    title: 'AKB48公式ニュース：24th janken tournament goods mobile sales',
    url: 'https://www.akb48.co.jp/news/detailpage/4445',
    published_at: '2011-09-20',
    publication_date_status: 'The official page is dated September 20 and says online mobile orders begin at 16:00 that day.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_day_of_goods_sales_directly_accessed',
    observed_via: 'The official notice lists a T-shirt at 2,500 yen and a stick light at 1,500 yen, warns that quantities are limited and items may sell out, and gives mobile order links. It does not establish actual stock, a purchase, or that goods were needed to follow the tournament.',
    content_sensitivity: 'public listed goods and prices; spending is optional and does not measure fandom',
    claims: ['AKB15-C586'],
  },
  {
    id: 'AKB15-S596',
    title: 'AKB48 Official News: “Super long distance category” for the 24th janken tournament',
    url: 'https://www.akb48.co.jp/news/detailpage/3783',
    published_at: '2011-08-25',
    publication_date_status: 'The official English notice is dated August 25 and announces the special route for the September 20 Nippon Budokan event.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_overseas_ticket_route_directly_accessed',
    observed_via: 'The notice describes a special lottery application route for people living overseas who can prove entry to Japan within one month. It explicitly excludes foreigners living in Japan from this special category and requires applicants to use email while in Japan and pay in Japanese yen on the event day. Price, capacity, draw odds, general-ticket eligibility and individual outcomes are not established.',
    content_sensitivity: 'public special-ticket eligibility; do not generalize its restriction to other ticket paths',
    claims: ['AKB15-C587'],
  },
  {
    id: 'AKB15-S597',
    title: 'ORICON：24th single title announced as 上からマリコ',
    url: 'https://www.oricon.co.jp/news/2003236/full/',
    published_at: '2011-10-29T18:12:00+09:00',
    publication_date_status: 'ORICON dates its report October 29, 2011 at 18:12 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_named_media_title_announcement_directly_accessed',
    observed_via: 'ORICON reports that the title 上からマリコ was announced at an October 29 handshake event. The 16 janken-selected members would sing the December 7 single, 篠田麻里子 would be its first-time center, and it was the first AKB48 single titled with a member’s name. The report does not prove any particular fan was at the event.',
    content_sensitivity: 'public release and member career metadata; preserve the scheduled/reported distinction',
    claims: ['AKB15-C588'],
  },
  {
    id: 'AKB15-S598',
    title: 'AKB48 Official Discography：24th single 上からマリコ',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=20&po=3',
    published_at: 'not established',
    publication_date_status: 'The official catalog is a living discography entry; it directly lists the release date as December 7, 2011.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_discography_catalog_directly_accessed_via_search',
    observed_via: 'The official catalog lists 上からマリコ as released December 7, 2011, and its Type-B description includes a documentary of the 24th-single janken selection. It does not establish an individual purchase, playback, or regional distribution route.',
    content_sensitivity: 'public product metadata; no purchase or exposure assumed',
    claims: ['AKB15-C589'],
  },
  {
    id: 'AKB15-S599',
    title: 'AKB48 Official Discography：DVD MAGAZINE VOL.08',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=191',
    published_at: 'not established',
    publication_date_status: 'The official product catalog lists DVD release December 24, 2011; it is a living catalog entry.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_retrospective_video_catalog_directly_accessed',
    observed_via: 'The official description says the DVD contains the Osaka, Tokyo and Aichi preliminaries, Nippon Budokan main tournament, selected live segments, backstage documentary, and the 3rd–8th-place playoff; it says the booklet includes results. Its product title labels the tournament “2011.9.21”, while the official bracket notice, official results and contemporaneous ORICON place the tournament on September 20. Preserve this one-day discrepancy; do not change the event date or claim the full roster was rechecked from the product description.',
    content_sensitivity: 'public product and event-date metadata; retain the conflicting catalogue label',
    claims: ['AKB15-C590'],
  },
];

const claims = [
  {
    id: 'AKB15-C578',
    claim: 'ORICON於2011-07-03報道AKB48在握手會公布第二屆24th單曲選拔じゃんけん大会，預定9月20日在日本武道館舉行；勝出的選拔成員將演唱預定12月推出的24th單曲。這是公告及排期，不代表玩家當時看見、投票、購票或到場。',
    source_ids: ['AKB15-S587'], event_date: '2011-07-03', known_since: '2011-07-03',
    date_precision: 'Contemporaneous ORICON report dated July 3 gives the announcement and scheduled event date.',
    verification_status: 'contemporaneous_announcement_of_second_janken_selection; player_exposure_unknown',
    scope: 'Keep this as a scheduled tournament announcement. It is not a fan vote and does not prove any individual player knew about it.',
  },
  {
    id: 'AKB15-C579',
    claim: 'AKB48官方報道7月18日在AKB48劇場舉行研究生預備戰，並公布三名晉級日本武道館者：伊豆田莉奈、入山杏奈、小林茉里奈；公告當時將三人標為10期研究生。來源沒有提供完整參賽名冊，也不單獨證明三人之後的本戰出席。',
    source_ids: ['AKB15-S588'], event_date: '2011-07-18', known_since: '2011-07-19',
    date_precision: 'The official result report is dated July 19 and retrospectively dates the preliminary to July 18.',
    verification_status: 'officially_named_three_akb_research_student_qualifiers; complete_preliminary_roster_unknown',
    scope: 'Record the three named qualifiers and one shared preliminary topic; do not infer the full field, draw odds, or main-event attendance.',
  },
  {
    id: 'AKB15-C580',
    claim: '官方於2011-07-24記錄在西武ドーム抽籤並公布本戰表，預定9月20日在日本武道館舉行；可讀取的官方文字版顯示籤位由1至71。ORICON在活動當晚報道68人參加，兩個數字代表公告抽籤表與當日媒體報道不同口徑；目前沒有足夠來源調和三個席位差異。',
    source_ids: ['AKB15-S589', 'AKB15-S590'], event_date: '2011-07-24/2011-09-20', known_since: '2011-07-24',
    date_precision: 'The bracket notice is dated July 24; ORICON separately reports the September 20 event-day participant count.',
    verification_status: 'official_numbered_bracket_positions_and_contemporaneous_event_report_disagree_on_count; cause_unknown',
    scope: 'Keep 71 numbered draw positions distinct from ORICON’s 68 event-day participants. Do not infer which three positions were absent or why.',
  },
  {
    id: 'AKB15-C581',
    claim: 'ORICON於2011-09-20報道第二屆じゃんけん大会在日本武道館舉行，68名參賽、約11,000名觀眾；篠田麻里子決賽擊敗藤江れいな，三次平手後勝出，首次成為AKB單曲選拔Center。報道描述她接過獎盃時落淚及場內出現掌聲與「まりこ」呼聲；這是媒體對當晚現場的描述，不外推成所有觀眾反應。',
    source_ids: ['AKB15-S590'], event_date: '2011-09-20', known_since: '2011-09-20',
    date_precision: 'ORICON report timestamp is September 20 at 21:39 JST.',
    verification_status: 'same_day_media_report_of_68_contestants_11000_attendees_final_result_and_center_debut; attributed_crowd_response',
    scope: 'Treat 11,000 as ORICON’s event report, not a universal audience response or player attendance. Keep the 68 figure separate from the official 71-position bracket.',
  },
  {
    id: 'AKB15-C582',
    claim: 'AKB48官方部落格列出24th單曲的16人選拔：第1至8位依次為篠田麻里子、藤江れいな、峯岸みなみ、小林茉里奈、秋元才加、大家志津香、前田亜美、佐藤すみれ；另8人為肥川彩愛、梅田彩佳、河西智美、桑原みずき、小嶋陽菜、山口夕輝、山内鈴蘭、北原里英。來源沒有列出後8人的名次。頁面顯示的12:41:53時間與決賽結束後的內文矛盾，不能把此時間用作結果最早可知時間。',
    source_ids: ['AKB15-S591'], event_date: '2011-09-20', known_since: '2011-09-20',
    date_precision: 'The official blog is dated September 20; its displayed time is not used because it conflicts with its own post-final text and the scheduled event.',
    verification_status: 'official_same_day_top16_and_top8_results; displayed_posting_time_internally_inconsistent',
    scope: 'Only the top eight are ranked in the official blog’s list. Preserve all 16 named choices, and do not invent the order of the remaining eight.',
  },
  {
    id: 'AKB15-C583',
    claim: 'BARKS預告日本全國電影館直播，排定2011-09-20 18:00開演、鑑賞費2,400円；該篇當時說戲院名單與購票方法將另行公布。這只能證明媒體報道中的預定方案，不能推出每個縣均有場、實際上映、售票結果或玩家出席。',
    source_ids: ['AKB15-S592'], event_date: '2011-09-20', known_since: 'not established',
    date_precision: 'Article publication date is not visible in the extracted page; event date, planned start time and listed viewing fee are explicit.',
    verification_status: 'media_reported_advance_nationwide_cinema_relay_plan; local_screenings_and_sales_unknown',
    scope: 'Do not translate “nationwide” into a cinema in every location. Keep the announcement’s missing theatre list and purchase method visible.',
  },
  {
    id: 'AKB15-C584',
    claim: 'Thai Hyper於2011-09-11報道泰國電影直播票預定當日起售，票價500泰銖、名額300席；文章把地點推測為曼谷CentralWorld的SF World Cinema，同時註明SF官方網站及Facebook當時未列出演戲院。此為地方媒體報道的售票條件與明示地點不確定性，不代表實際售罄或入場。',
    source_ids: ['AKB15-S593'], event_date: '2011-09-20', known_since: '2011-09-11',
    date_precision: 'Thai Hyper published the reported ticket information September 11, nine days before the event.',
    verification_status: 'contemporaneous_local_reported_thailand_relay_price_and_capacity; exact_venue_and_outcome_unconfirmed',
    scope: 'Use as a Thailand-local access lead, not a verified attendance list or certain venue confirmation.',
  },
  {
    id: 'AKB15-C585',
    claim: 'AKB48官方於本戰當日公告，AKB48 Mobile及官方智能電話應用將快速提供對戰勝負速報，並報道幕後成員情況；頁面沒有在本研究可核資料中說明費用、登記資格、裝置或地域支援及個別使用者是否成功收看。',
    source_ids: ['AKB15-S594'], event_date: '2011-09-20', known_since: '2011-09-20',
    date_precision: 'Official day-of notice is dated September 20.',
    verification_status: 'official_mobile_result_and_backstage_reporting_channel_announcement; service_access_details_unknown',
    scope: 'Treat this as an announced information route, not a free or universally available stream.',
  },
  {
    id: 'AKB15-C586',
    claim: '官方於2011-09-20宣布16:00起開放手機網店銷售猜拳大會T恤2,500円及應援燈1,500円，並提醒數量有限、可能完售。這是商品與標價公告；不需購買商品才能追蹤賽果，實際庫存及個人購買未知。',
    source_ids: ['AKB15-S595'], event_date: '2011-09-20', known_since: '2011-09-20',
    date_precision: 'Official mobile-goods notice is dated September 20 and sets online orders from 16:00.',
    verification_status: 'official_listed_goods_and_prices; stock_and_player_purchase_unknown',
    scope: 'Keep goods optional and do not turn spending into a fandom or story-success requirement.',
  },
  {
    id: 'AKB15-C587',
    claim: 'AKB48官方英語頁於2011-08-25公布「Super long distance category」特別抽選：適用於居住海外且能證明一個月內入境日本的申請者，居日外國人不符合此特殊類別；公告另要求能在日本收發電郵並以日圓付款。特別票價、名額、中選率、結果及其他一般票路規則不明。',
    source_ids: ['AKB15-S596'], event_date: '2011-08-25/2011-09-20', known_since: '2011-08-25',
    date_precision: 'The official English notice is dated August 25 and applies to the September 20 Nippon Budokan event.',
    verification_status: 'official_overseas_resident_special_category; limits_do_not_apply_to_other_ticket_routes',
    scope: 'Do not generalize this special category’s residency restriction to all overseas or foreign fans.',
  },
  {
    id: 'AKB15-C588',
    claim: 'ORICON於2011-10-29報道，24th單曲名稱「上からマリコ」在味の素スタジアム握手會公布，16名猜拳選拔成員演唱，篠田麻里子首次擔任Center；這亦是AKB48首次以成員姓名命名的單曲。這是翌月的公開回響，不表示某位玩家當天參加握手會。',
    source_ids: ['AKB15-S597'], event_date: '2011-10-29', known_since: '2011-10-29',
    date_precision: 'ORICON reports the title announcement October 29 at 18:12 JST.',
    verification_status: 'contemporaneous_title_and_center_announcement',
    scope: 'Do not assume every player heard the announcement on the same day or attended the handshake event.',
  },
  {
    id: 'AKB15-C589',
    claim: 'AKB48官方唱片目錄把24th單曲「上からマリコ」列為2011-12-07發售；官方Type-B目錄並列出じゃんけん大會紀錄影片作為DVD內容之一。此為商品目錄資料，沒有推定玩家購買、播放或海外可取得。',
    source_ids: ['AKB15-S598'], event_date: '2011-12-07', known_since: '2011-12-07',
    date_precision: 'Official catalog lists the single release date as December 7, 2011.',
    verification_status: 'official_discography_release_date_and_documentary_inclusion',
    scope: 'Keep release and actual player access separate.',
  },
  {
    id: 'AKB15-C590',
    claim: 'AKB48官方商品目錄列DVD MAGAZINE VOL.08於2011-12-24發售，內容包含大阪、東京、愛知預備戰、日本武道館本戰、部分Live、幕後紀錄與3至8位決定戰；目錄標題將大會標為「2011.9.21」，與同一官方本戰抽籤頁、官方結果公告及同期ORICON所列9月20日不一致。研究保留此日期異文，以9月20日作本戰日期，不推玩家買到或看過DVD。',
    source_ids: ['AKB15-S599', 'AKB15-S589', 'AKB15-S591', 'AKB15-S590'], event_date: '2011-12-24', known_since: '2011-12-24',
    date_precision: 'Official DVD catalog gives a December 24 release and a conflicting one-day event label; three event-time sources specify September 20.',
    verification_status: 'official_retrospective_product_contents_with_internal_event_date_conflict; event_date_resolved_by_contemporaneous_sources',
    scope: 'Do not mirror the DVD/video or copy its booklet. The catalogue description is not a verified transcription of the complete bracket.',
  },
];

const events = read(milestones + '/events.json');
const sourcePath = milestones + '/sources.json';
const claimPath = milestones + '/claims.json';
write(sourcePath, upsert(read(sourcePath), sourceRows));
write(claimPath, upsert(read(claimPath), claims));

const announcementId = 'akb-2011-24th-single-janken-second-edition-announced';
const preliminaryId = 'akb-2011-24th-single-janken-akb-research-student-preliminary';
const bracketId = 'akb-2011-24th-single-janken-bracket-draw';
const tournamentId = 'akb-2011-24th-single-janken-budokan-results';
const accessId = 'akb-2011-24th-single-janken-cinema-mobile-and-ticket-access';
const followupId = 'akb-2011-24th-single-janken-ue-kara-mariko-and-dvd-catchup';

const finalSelection = [
  { name: '篠田麻里子', rank: 1, role: 'tournament_winner_and_first_time_single_center' },
  { name: '藤江れいな', rank: 2, role: 'runner_up' },
  { name: '峯岸みなみ', rank: 3, role: 'rank_3' },
  { name: '小林茉里奈', rank: 4, role: 'rank_4_and_first_single_selection' },
  { name: '秋元才加', rank: 5, role: 'rank_5' },
  { name: '大家志津香', rank: 6, role: 'rank_6_and_first_single_selection' },
  { name: '前田亜美', rank: 7, role: 'rank_7' },
  { name: '佐藤すみれ', rank: 8, role: 'rank_8' },
  { name: '肥川彩愛', rank: null, role: 'selected_outside_officially_ranked_top_eight' },
  { name: '梅田彩佳', rank: null, role: 'selected_outside_officially_ranked_top_eight' },
  { name: '河西智美', rank: null, role: 'selected_outside_officially_ranked_top_eight' },
  { name: '桑原みずき', rank: null, role: 'selected_outside_officially_ranked_top_eight' },
  { name: '小嶋陽菜', rank: null, role: 'selected_outside_officially_ranked_top_eight_and_selection_streak_continued' },
  { name: '山口夕輝', rank: null, role: 'selected_outside_officially_ranked_top_eight' },
  { name: '山内鈴蘭', rank: null, role: 'selected_outside_officially_ranked_top_eight' },
  { name: '北原里英', rank: null, role: 'selected_outside_officially_ranked_top_eight' },
];
const trackedFinalNames = finalSelection.map((row) => row.name).filter((name) => !['肥川彩愛', '桑原みずき', '山口夕輝'].includes(name));
const preliminary = [
  { name: '伊豆田莉奈', block: 'A' },
  { name: '入山杏奈', block: 'B' },
  { name: '小林茉里奈', block: 'C' },
];
const maeda = { name: '前田敦子', role: 'lost_first_round_to_秋元才加; ORICON reports first miss from selection after every prior single' };

const eventRows = [
  {
    id: announcementId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2011-07-03', known_since: '2011-07-03',
    kind: 'second_janken_tournament_announced_as_24th_single_selection',
    source_ids: ['AKB15-S587'], claim_ids: ['AKB15-C578'],
    verification_status: 'contemporaneous_ORICON_announcement_and_scheduled_date',
    actual_attendance: 'no_player_awareness_or_attendance_assumed',
    playability: 'research_only; this is an optional historical notice, not a mandatory fan vote or purchase opportunity',
    scope_note: 'The July 3 report announces that the 24th single selection will be decided through a janken tournament on September 20. Keep the event announcement separate from later bracket draw, participation, result and release.',
  },
  {
    id: preliminaryId, generation: null,
    member_ids: preliminary.map((row) => resolvePerson(row.name).id),
    member_names_ja: preliminary.map((row) => row.name),
    event_date: '2011-07-18', known_since: '2011-07-19',
    kind: 'official_akb_research_student_preliminary_and_three_budokan_qualifiers',
    source_ids: ['AKB15-S588'], claim_ids: ['AKB15-C579'],
    verification_status: 'official_next_day_notice_names_three_10th_generation_research_student_qualifiers',
    actual_attendance: 'date-specific preliminary participation/qualification only; no later main-event attendance assumed',
    playability: 'research_only; the qualifier result can be encountered later, skipped, or missed',
    scope_note: 'Only 伊豆田莉奈, 入山杏奈 and 小林茉里奈 are named as block winners advancing to Nippon Budokan; full field and player access are unknown.',
  },
  {
    id: bracketId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2011-07-24', known_since: '2011-07-24',
    kind: 'official_janken_tournament_bracket_draw_and_position_map',
    source_ids: ['AKB15-S589', 'AKB15-S590'], claim_ids: ['AKB15-C580'],
    verification_status: 'official_bracket_shows_positions_1_to_71; ORICON_later_reports_68_event_day_participants',
    actual_attendance: 'not assumed; this is a draw announcement at the Seibu Dome concert',
    playability: 'research_only; a player may follow one entrant, make a bracket note, or ignore the draw',
    scope_note: 'The official text shows slots numbered 1–71. ORICON later reports 68 actual participants; the three-position difference is not reconciled and must not be explained by guessed withdrawals.',
  },
  {
    id: tournamentId, generation: null,
    member_ids: trackedFinalNames.concat([maeda.name]).map((name) => resolvePerson(name).id),
    member_names_ja: trackedFinalNames.concat([maeda.name]),
    event_date: '2011-09-20', known_since: '2011-09-20',
    kind: 'second_janken_tournament_results_and_24th_single_selection',
    source_ids: ['AKB15-S590', 'AKB15-S591'],
    claim_ids: ['AKB15-C581', 'AKB15-C582'],
    verification_status: 'same_day_ORICON_event_report_and_official_selection_results; 68_reported_contestants_vs_71_official_draw_positions_remains_open',
    actual_attendance: 'ORICON reports 11,000 attendees; no player attendance is assumed',
    playability: 'research_only; cup-style single-elimination results may be followed at venue, cinema, mobile news, later report, or not at all',
    scope_note: 'Officially named top 16 determine the 24th single lineup; only ranks 1–8 are given in the official blog. The full result list also names NMB48/SKE48 participants, but this batch creates AKB canonical member-year rows only. ORICON reports 前田敦子’s first-round loss to 秋元才加 and first miss from single selection after all prior singles; 篠田麻里子 won and became first-time center. These are attributed public career facts, not universal fan emotions.',
  },
  {
    id: accessId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2011-09-20', known_since: '2011-08-25',
    kind: 'janken_tournament_regional_live_cinema_mobile_and_special_ticket_routes',
    source_ids: ['AKB15-S592', 'AKB15-S593', 'AKB15-S594', 'AKB15-S595', 'AKB15-S596'],
    claim_ids: ['AKB15-C583', 'AKB15-C584', 'AKB15-C585', 'AKB15-C586', 'AKB15-C587'],
    verification_status: 'advance_Japan_cinema_plan_plus_local_Thailand_ticket_report_and_official_mobile_goods_and_overseas_special_route; outcomes_unknown',
    actual_attendance: 'no cinema attendance, overseas lottery result, online use or purchase assumed',
    playability: 'research_only; ticketed venue, cinema, Bangkok report, mobile updates, online goods, later news and no-contact routes remain design ideas',
    scope_note: 'BARKS lists a planned 18:00 Japan cinema relay at 2,400 yen but says theatres and ticket method were forthcoming. Thai Hyper reports a 500-baht, 300-seat route but explicitly leaves the exact venue uncertain. Official mobile reporting access cost/eligibility, special overseas ticket price/capacity/outcome, screening completion and all player use remain unknown. Goods are optional.',
  },
  {
    id: followupId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2011-10-29/2011-12-24', known_since: '2011-10-29',
    kind: 'janken_result_to_single_title_release_and_later_documentary',
    source_ids: ['AKB15-S597', 'AKB15-S598', 'AKB15-S599', 'AKB15-S589', 'AKB15-S591', 'AKB15-S590'],
    claim_ids: ['AKB15-C588', 'AKB15-C589', 'AKB15-C590'],
    verification_status: 'contemporaneous_title_announcement_and_official_release_catalog; DVD catalog contains a one-day event-date discrepancy',
    actual_attendance: 'no title-event attendance, single purchase, DVD access or playback assumed',
    playability: 'research_only; October title reveal and December release/DVD may create a later memory callback only if the player encounters them',
    scope_note: '「上からマリコ」was announced October 29, released December 7, and DVD MAGAZINE VOL.08 is catalogued for December 24. The DVD title labels the tournament 2011.9.21 while several event-time sources give September 20; keep this discrepancy visible. Do not make purchase necessary for recall.',
  },
];

function resolvePerson(name) {
  const matches = read(chronology + '/staged-members.json').filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error('Expected exactly one canonical AKB identity for ' + name + '; found ' + matches.length);
  return matches[0];
}

write(milestones + '/events.json', upsert(events, eventRows));

const datedNames = [...new Set(trackedFinalNames.concat([maeda.name], preliminary.map((row) => row.name)))];
const stagedMembers = read(chronology + '/staged-members.json');
function addPresence(name, date, sourceId) {
  const matches = stagedMembers.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error('Expected one canonical member row for ' + name + '; found ' + matches.length);
  const person = matches[0];
  person.source_ids = appendUnique(person.source_ids, [sourceId]);
  person.membership_years_verified = appendUnique(person.membership_years_verified, [2011]).sort((a, b) => a - b);
  const intervals = person.membership_intervals_verified ?? [];
  const existing = intervals.find((row) => row.activity_presence_at === date);
  if (existing) {
    existing.source_ids = appendUnique(existing.source_ids, [sourceId]);
    existing.verification_status = 'source-backed date-specific activity/result presence only; no continuous membership interval inferred';
  } else {
    intervals.push({
      activity_presence_at: date,
      valid_from: null,
      valid_to: null,
      interval_type: 'source-backed public janken preliminary or 24th-single selection result; date-specific activity presence only',
      source_ids: [sourceId],
      verification_status: 'source-backed date-specific activity/result presence only; no continuous membership interval inferred',
    });
  }
  person.membership_intervals_verified = intervals;
  for (const path of person.cohort_memberships ?? []) {
    path.source_ids = appendUnique(path.source_ids, [sourceId]);
    path.membership_years_verified = appendUnique(path.membership_years_verified, [2011]).sort((a, b) => a - b);
    const pathIntervals = path.membership_intervals_verified ?? [];
    const pathExisting = pathIntervals.find((row) => row.activity_presence_at === date);
    if (pathExisting) {
      pathExisting.source_ids = appendUnique(pathExisting.source_ids, [sourceId]);
      pathExisting.verification_status = 'source-backed date-specific activity/result presence only; no continuous membership interval inferred';
    } else {
      pathIntervals.push({
        activity_presence_at: date,
        valid_from: null,
        valid_to: null,
        interval_type: 'source-backed public janken preliminary or 24th-single selection result; date-specific activity presence only',
        source_ids: [sourceId],
        verification_status: 'source-backed date-specific activity/result presence only; no continuous membership interval inferred',
      });
    }
    path.membership_intervals_verified = pathIntervals;
  }
}
for (const item of preliminary) addPresence(item.name, '2011-07-18', 'AKB15-S588');
for (const item of trackedFinalNames) addPresence(item, '2011-09-20', 'AKB15-S591');
addPresence(maeda.name, '2011-09-20', 'AKB15-S590');
write(chronology + '/staged-members.json', stagedMembers);

function memberMetadata(name) {
  const person = resolvePerson(name);
  const cohort = (person.cohort_labels ?? []).find((label) => /^\d+(?:\.\d+)?期$/.test(label)) ?? null;
  const generation = cohort && /^\d+期$/.test(cohort) ? Number(cohort.slice(0, -1)) : null;
  const tier = person.research_priority_groups?.includes('historical_kami8')
    ? 'historical_kami8_priority_8_topics'
    : generation !== null && generation >= 1 && generation <= 7
      ? 'generation_1_to_7_5_topics'
      : 'other_generations_2_to_3_topics';
  return { person, cohort, generation, tier };
}
const memberRows = [
  ...finalSelection.filter((row) => trackedFinalNames.includes(row.name)).map((item) => {
    const meta = memberMetadata(item.name);
    return {
      id: 'akb15-member-h105-janken-selection-' + meta.person.id.split(':')[1],
      generation: meta.generation,
      cohort: meta.cohort,
      member_id: meta.person.id,
      member_name_ja: item.name,
      event_date: '2011-09-20',
      announcement_date: '2011-09-20',
      known_since: '2011-09-20',
      kind: 'official_janken_result_and_24th_single_selection',
      participation_role: item.role + (item.rank ? '; official rank ' + item.rank : ''),
      topic_group: 'akb_2011_24th_single_janken_tournament_and_selection',
      related_event_id: tournamentId,
      related_event_ids: [tournamentId, bracketId, followupId],
      source_ids: ['AKB15-S591'],
      claim_ids: ['AKB15-C582'],
      verification_status: 'official_same_day_blog_names_the_member_in_the_24th_single_janken_selection; one date-specific result presence only',
      content_sensitivity: 'public_group_selection_and_career_metadata; no invented private reaction',
      member_year_counted: true,
      research_target_tier: meta.tier,
      playability: 'research_only; player support, attention, attendance, purchase and member-player relationship are not assumed',
      date_precision: 'Official result list is dated September 20; displayed posting time is internally inconsistent and is not used.',
      scope_note: item.rank
        ? 'Official blog reports this rank among the top eight; do not infer a player encounter, personal emotion beyond a sourced quotation, or same-day access.'
        : 'Official blog names this member among the eight selected outside its ranked top-eight list; do not invent an individual rank.',
    };
  }),
  (() => {
    const meta = memberMetadata(maeda.name);
    return {
      id: 'akb15-member-h105-janken-selection-streak-break-' + meta.person.id.split(':')[1],
      generation: meta.generation,
      cohort: meta.cohort,
      member_id: meta.person.id,
      member_name_ja: maeda.name,
      event_date: '2011-09-20',
      announcement_date: '2011-09-20',
      known_since: '2011-09-20',
      kind: 'public_janken_result_and_first_miss_from_single_selection',
      participation_role: maeda.role,
      topic_group: 'akb_2011_24th_single_janken_tournament_and_selection',
      related_event_id: tournamentId,
      related_event_ids: [tournamentId, bracketId],
      source_ids: ['AKB15-S590'],
      claim_ids: ['AKB15-C581'],
      verification_status: 'same_day_ORICON_reports_first_round_loss_and_first_miss_from_selection_after_all_prior_singles; exact private reaction_not_asserted',
      content_sensitivity: 'public career milestone; do not invent personal or fan emotion',
      member_year_counted: true,
      research_target_tier: meta.tier,
      playability: 'research_only; a player may hear the result later, feel surprised, feel no particular way, or miss it',
      date_precision: 'ORICON report dated September 20 at 21:39 JST.',
      scope_note: 'The shared tournament topic records a public career result, not a separate extra topic for each round. ORICON says 前田敦子 lost to 秋元才加 in the first round and missed the selection for the first time; no motive or private reaction is inferred.',
    };
  })(),
  ...preliminary.map((item) => {
    const meta = memberMetadata(item.name);
    return {
      id: 'akb15-member-h105-janken-preliminary-' + meta.person.id.split(':')[1],
      generation: meta.generation,
      cohort: meta.cohort,
      member_id: meta.person.id,
      member_name_ja: item.name,
      event_date: '2011-07-18',
      announcement_date: '2011-07-19',
      known_since: '2011-07-19',
      kind: 'official_akb_research_student_preliminary_winner',
      participation_role: 'winner of block ' + item.block + '; named as one of three 10期 research students advancing to Nippon Budokan',
      topic_group: 'akb_2011_24th_single_janken_akb_research_preliminary',
      related_event_id: preliminaryId,
      related_event_ids: [preliminaryId, bracketId],
      source_ids: ['AKB15-S588'],
      claim_ids: ['AKB15-C579'],
      verification_status: 'official_next_day_result_notice_identifies_a_preliminary_qualifier; no inferred continuous membership interval',
      content_sensitivity: 'public career and preliminary result metadata',
      member_year_counted: true,
      research_target_tier: meta.tier,
      playability: 'research_only; this is a shared research-student group result, not a fabricated member-player response',
      date_precision: 'Official result notice dated July 19 retrospectively identifies July 18 as the preliminary date.',
      scope_note: 'Only the three named block qualifiers are counted in this shared topic; the full preliminary field, player access and later main-event participation are not inferred.',
    };
  }),
];
write(milestones + '/member-events.json', upsert(read(milestones + '/member-events.json'), memberRows));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H105',
  title: '2011第二屆24th單曲じゃんけん大會：杯賽、地域直播與延後回響',
  year_range: '2011',
  claim_ids: claims.map((row) => row.id),
  claim_source: milestones + '/claims.json',
  research_status: 'Official and contemporaneous sources document the July 3 announcement, July 18 AKB research-student preliminary winners, July 24 bracket drawing, September 20 24th-single tournament and result, cinema/mobile/overseas access announcements, October 29 title reveal, December 7 single and December 24 DVD. Official bracket text displays 71 numbered positions while ORICON reports 68 event-day participants; this remains unresolved. Official DVD catalogue title says 2011.9.21 while event-time sources say September 20; preserve the catalogue discrepancy. The official top 16 are named, but only the top eight are ranked in the official blog. Access outcomes and individual exposure remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep this as a cup-style single-elimination selection determined by janken, separate from fan-vote elections. Preserve the timeline from announcement to preliminary, draw, event, title reveal and later release/DVD; a player can choose one favorite to follow, sketch a bracket, wait for result coverage, attend the Japan event if work/transport/eligibility allow, consider a reported cinema route, read official mobile updates only if accessible, defer to the later release, or miss/skip the entire event. Do not assume all 71 drawn positions were filled or explain the 71/68 difference. Keep the Bangkok venue uncertain, the official overseas category limited to its published eligibility, and the official blog posting time unresolved. Show results only after the chosen knowledge route; the player may have no prior knowledge. Member topics share sourced tournament/preliminary events; 前田敦子’s first selection miss is a sourced public career fact, not a required tragedy or universal fan reaction. Costs for the Japanese cinema, Thai report and goods are optional and do not determine fandom, outcomes, access or achievements. No private member response, parasocial reward, forced attendance, purchase or emotional outcome. Research-only; no runtime/save/replay change.',
  evidence: [
    ...sourceRows.map((row) => milestones + '/sources.json#' + row.id),
    ...claims.map((row) => milestones + '/claims.json#' + row.id),
    ...eventRows.map((row) => milestones + '/events.json#' + row.id),
    ...memberRows.map((row) => milestones + '/member-events.json#' + row.id),
    'data/research/2026-10-25-member-chronology/staged-members.json#2011-janken-date-presence',
    'docs/research/akb-2011-janken-h105.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H105 adds 13 sources, 13 claims, six group events and 17 member event candidates across 16 unique AKB canonical identities; 12 new 2011 member-years are based on date-specific source slices. This is research-only, not runtime gameplay.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = [
  '# H105：2011年第二屆24th單曲じゃんけん大會',
  '',
  '研究更新：2026-10-27。歷史資料截止日仍為2026-10-23。**Research-only；未接入runtime、存檔或replay。**',
  '',
  '## 從公告到後來回看',
  '',
  '- **7月3日：大會作為選拔方式再次公布。** ORICON記錄在握手會宣布第二屆じゃんけん大会，勝出選拔成員將演唱24th單曲；本戰排期為9月20日日本武道館。這是「杯賽式淘汰」的公開規則，不是粉絲投票。[ORICON公告](https://www.oricon.co.jp/news/89458/)',
  '- **7月18–19日：研究生預備戰。** AKB48官方公布伊豆田莉奈、入山杏奈、小林茉里奈三位10期研究生晉級武道館。[官方結果](https://www.akb48.co.jp/news/detailpage/4635)',
  '- **7月24日：抽出本戰籤位。** 官方頁稱在西武ドーム公布本戰表，文字版席位號由1到71；ORICON在9月20日報道當日68人參賽。兩個數字未能由現有來源調和，不猜測三個席位的缺席原因。[官方籤表公告](https://www.akb48.co.jp/news/detailpage/4617) [ORICON當晚報道](https://www.oricon.co.jp/news/2001965/full/)',
  '- **9月20日：本戰結果與兩條成員軸。** ORICON報道篠田麻里子決賽勝藤江れいな，三次平手後勝出，首次擔任單曲Center；同一報道記錄前田敦子首戰敗給秋元才加，首次未能進入選拔，並稱此前每張單曲均入選。她的選拔連續紀錄中斷是有來源的公開結果，不代表當事人或所有粉絲有特定情緒。[ORICON完整結果](https://www.oricon.co.jp/news/2001965/full/)',
  '- 官方部落格列出完整16人選拔，但只替前8名排名；其餘8人不編造名次。頁面顯示12:41:53，卻稱決賽剛結束，而事件排程與同期報道在18:00後，故只用日期，不拿該時刻作最早可知門檻。[官方結果名單](https://ameblo.jp/akihabara48/entry-11024136395.html)',
  '- **現場以外的地域接觸。** BARKS預告日本電影館18:00直播，鑑賞費2,400円；當時戲院名單和售票方式尚待公布。Thai Hyper報道泰國票價500泰銖、300席，推測在曼谷CentralWorld的SF World Cinema，但同篇明言SF官方網站及Facebook未列影院，故場址未確認。官方另公告AKB48 Mobile／官方應用提供快速賽果與幕後報道；收費與登記條件未知。[BARKS預告](https://barks.jp/news/662567/) [Thai Hyper](https://www.thaich.net/news/20110911a.htm) [官方Mobile公告](https://www.akb48.co.jp/news/detailpage/4446)',
  '- 官方公布的海外「Super long distance category」只適用於居住海外、能證明一個月內入境日本的申請者，居日外國人不合這個特殊類別；不可把它外推成所有購票規則。官方網店另列T恤2,500円、應援燈1,500円；不買周邊仍可追蹤結果。[海外特別票路](https://www.akb48.co.jp/news/detailpage/3783) [周邊網售](https://www.akb48.co.jp/news/detailpage/4445)',
  '- **延後回響：** 10月29日公布單曲名「上からマリコ」；12月7日發行。官方目錄列DVD MAGAZINE VOL.08於12月24日推出，收錄三地預備戰、本戰、部分Live與幕後內容。目錄標題將大會寫成「2011.9.21」，與本戰公告、結果公告及同期報道所列9月20日不符；保留異文，不改本戰日期。[ORICON曲名公布](https://www.oricon.co.jp/news/2003236/full/) [官方單曲目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=20&po=3) [官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=191)',
  '',
  '## 可轉成遊戲遭遇的原創分支（不是已實玩內容）',
  '',
  '1. **追一位、看整張籤表或不追：** 七月看到「用猜拳決定單曲選拔」的玩家，可挑一位想跟的成員、和同學畫下自己理解的杯賽籤表，或因學業／工作／其他嗜好略過。玩家無法左右真實賽果；記下的只是個人期待。',
  '2. **學生的星期二：** 本戰是星期二18:00排程。當年有課、交通或家庭安排的玩家可把場次當成同學話題、在翌日找報道，或完全錯過。沒有即時收看不會扣粉絲度。',
  '3. **輪班工作者：** 上班時段與戲院18:00場衝突時，可以只在休息後看賽果、延後至單曲或DVD推出時補看，亦可轉回日常。不能因買票或請假便保證抽中、到場或喜歡結果。',
  '4. **海外／不同地方玩家：** 日本境內的預告電影票價與泰國同期報道能形成不同生活路徑；若角色無法赴日，可看所在地媒體、查證當地中繼、等稍後消息，或沒有接觸。泰國影院地點保持問號；海外特殊票路不自動適用居日外國人。',
  '5. **本戰後：** 篠田首次Center、前田首次落選與小嶋陽菜繼續入選可分別成為不同玩家記憶；同一件事有人驚訝、有人關心另一團、有人沒有感覺。10月曲名、12月發行或DVD只在角色實際接觸後才回響。',
  '6. **無消費版本：** 讀免費報道、聽同學轉述、只跟進某一局、什麼都不買、錯過直播或不感興趣都可成為完整人生分支。票價與周邊只作當年可選成本，沒有消費、熬夜或到場成就。',
  '',
  '以上全部是待接runtime並實玩驗收的情境設計；不模擬成員對玩家的私人好感或回應，不把現場觀眾反應推成普遍飯圈感受。',
  '',
  '## 成員／人年入庫與缺口',
  '',
  '- 新增AKB48官方預備戰三位勝者及官方／ORICON可核對的14位AKB成員本戰結果題材；其中前田敦子是本戰落選者，不冒充16人選拔。小林茉里奈分別參與預備戰勝者與本戰選拔兩個不同公開節點。',
  '- 共17筆成員事件候選、16個AKB唯一身份；為12位此前沒有2011已核人年者新增2011日期限定切片。全部只記2011-07-18或2011-09-20有來源支持的活動存在，不推完整在籍起訖。AKB官方結果亦列肥川彩愛、桑原みずき、山口夕輝三位姊妹團成員；她們的AKB成員身份／期別不會被本批錯加進AKB統一人年表。',
  '- 日本戲院實際清單與票務方法、泰國影院確切場址／售票結果、海外特別票價格／容量／中選、Mobile收費與裝置地區支援、個別玩家曝光均未知。完整參賽名冊的71與68差異未調和；不按成員逐人強行補名。',
  '- History matrix列H105為runtime gap；來源與故事草稿仍是research-only。未修改0.11凍結runtime、存檔格式或replay；本批沒有遊戲實玩驗收。',
];
writeFileSync(resolve(root, 'docs/research/akb-2011-janken-h105.md'), report.join('\n') + '\n', 'utf8');

console.log(JSON.stringify({
  batch: 'H105',
  sources_added: sourceRows.length,
  claims_added: claims.length,
  group_events_added: eventRows.length,
  member_event_candidates_added: memberRows.length,
  unique_tracked_akb_identities: datedNames.length,
  new_2011_member_years_expected: 12,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
}, null, 2));
