import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S417', title: 'カゴメ官方：AKB48出演「野菜一日これ一本」テレビ廣告公告',
    url: 'https://www.kagome.co.jp/company/news/2010/000081.html', published_at: '2010-04-27',
    publication_date_status: 'Official press release dated 2010-04-27; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_advertising_announcement',
    observed_via: 'KAGOME announced on April 27 that a 「野菜一日これ一本」 TV commercial featuring 25 AKB48 members as 25 vegetables was scheduled to begin May 10 nationwide. It describes two 15/30-second versions and a workday/late-work setting. This verifies the campaign announcement and planned scope, not actual airing in every locality or the complete named cast.',
    content_sensitivity: 'public_commercial_schedule_and_group_cast_count', claims: ['AKB15-C398'],
  },
  {
    id: 'AKB15-S418', title: 'カゴメ官方：2010年春季AKB48手機serial応募活動公告',
    url: 'https://www.kagome.co.jp/company/news/2010/000083.html', published_at: '2010-05-07',
    publication_date_status: 'Official press release dated 2010-05-07; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_product_promotion_notice',
    observed_via: 'KAGOME announced a May 11–July 31 product promotion. Entry used a serial inside a seal on eligible products and a mobile phone site; PC and postcard entry were excluded. It described 2,000 voice strap prizes across eight types and 25 random wallpaper types for all applicants, repeat applications by purchase, and reference retail prices for the two eligible pack formats. No entrant count or prize odds are stated.',
    content_sensitivity: 'public_purchase_linked_campaign_rules', claims: ['AKB15-C399'],
  },
  {
    id: 'AKB15-S419', title: 'カゴメ官方：秋季「野菜シスターズ」第二輪活動公告',
    url: 'https://www.kagome.co.jp/company/news/2010/000175/', published_at: '2010-09-14',
    publication_date_status: 'Official press release dated 2010-09-14; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_product_promotion_notice',
    observed_via: 'KAGOME announced an October 1–December 31 campaign for two named products. It says the May–July campaign received over four million applications (応募件数; not unique people). The autumn prizes included 2,500 personalized photo books and 25 random mobile wallpapers for applicants. Its two layout routes used PC or mobile respectively; mobile entry could use QR or a URL, but some devices could not display the wallpaper. A winner’s selectable layout is not a promise of winning.',
    content_sensitivity: 'public_purchase_linked_campaign_rules_and_company_reported_application_count', claims: ['AKB15-C400'],
  },
  {
    id: 'AKB15-S420', title: 'KING RECORDS官方商品頁：ヘビーローテーション Type-A',
    url: 'https://store.kingrecords.co.jp/shop/g/gKIZM-57/', published_at: null,
    publication_date_status: 'Official product catalog page currently available; original page publication/update date is not stated.', retrieved_at: '2026-10-26',
    source_level: 'A_official_product_catalog',
    observed_via: 'The official catalog lists the Type-A CD/DVD as released 2010-08-18 and gives its track/video contents, including 「野菜シスターズ」, the second general-election documentary, and an 「いっしょにこれイチ！」 video. The maintained product page is not treated as a contemporaneous notice of what every player knew on release day.',
    content_sensitivity: 'public_release_and_tracklist_metadata', claims: ['AKB15-C401'],
  },
  {
    id: 'AKB15-S421', title: 'AKB48官方：2010-08-18 NHK-BS2「AKB48ライブ＠YYG」節目公告',
    url: 'https://www.akb48.co.jp/news/detailpage/5429', published_at: '2010-08-18',
    publication_date_status: 'Official news page dated 2010-08-18; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'A_official_same_day_broadcast_schedule',
    observed_via: 'The same-day notice scheduled an 89-minute NHK-BS2 broadcast from 20:00 to 21:29, using July Yoyogi concert footage and backstage material; it says the broadcast would show the first presentation of the newly released 「ヘビーローテーション」. The page is a schedule/promotion notice, not an independent transmission log, and does not prove a household could receive BS2.',
    content_sensitivity: 'public_broadcast_schedule_and_group_performance_metadata', claims: ['AKB15-C402'],
  },
  {
    id: 'AKB15-S422', title: 'ORICON：ヘビーローテーション首週榜單及大島優子Center報道',
    url: 'https://www.oricon.co.jp/news/79340/', published_at: '2010-08-24',
    publication_date_status: 'Contemporaneous ORICON report dated 2010-08-24 04:00; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_chart_and_member_comment_report',
    observed_via: 'ORICON reports that 「ヘビーローテーション」, released August 18, sold 527,000 copies in its first week and topped the August 30 weekly singles chart; the article calls it 大島優子’s first center and quotes her public comment. Its consecutive 500,000-first-week comparison is ORICON’s chart framing; the figure is not shipments, cumulative sales, buyers, or proof of universal awareness.',
    content_sensitivity: 'public_chart_metric_and_attributed_member_comment', claims: ['AKB15-C403'],
  },
];

const claims = [
  {
    id: 'AKB15-C398', claim: 'カゴメ於2010-04-27公告，預定5月10日起在日本全國播出「野菜一日これ一本」廣告，由25名AKB48成員扮演25種蔬菜；公司介紹15秒／30秒兩種「部長」與「殘業」篇。這是廣告公告及預定播出範圍，不證明每個地區實際播出或任何具名成員的完整陣容。',
    source_ids: ['AKB15-S417'], event_date: '2010-05-10', known_since: '2010-04-27',
    date_precision: 'Announcement dated April 27; May 10 is the stated start date, not independently verified local transmission.',
    verification_status: 'official_advance_ad_announcement; local_airing_logs_and_complete_named_cast_unknown',
    scope: 'A possible player route is incidental TV exposure at home, work or a shop; actual media access depends on region, schedule and household access. Do not turn the advertised national scope into universal exposure.',
  },
  {
    id: 'AKB15-C399', claim: 'カゴメ於2010-05-07公告5月11日至7月31日第一輪活動：指定商品封貼內serial經手機網站応募，不能用PC或明信片；以抽選送出2,000個聲音吊飾（8種、每種250個），応募者可得25種隨機手機待機圖，商品每購買一次可再次応募。公告列200ml「野菜一日これ一本」參考零售價114円、280g「濃い緑黄色野菜」168円；不知實際售價、応募總數、獨立人數或中獎率。',
    source_ids: ['AKB15-S418'], event_date: '2010-05-11/2010-07-31', known_since: '2010-05-07',
    date_precision: 'Promotion window is announced as May 11 through July 31; no transaction or prize result is inferred.',
    verification_status: 'official_campaign_rules_and_reference_prices; entrant_count_and_odds_unknown',
    scope: 'Entry requires an eligible purchased item, its code and mobile web access. The player may notice the ad without buying, check a compatible phone, buy once, repeat an entry, wait or skip; product cost is a constraint, not a success score.',
  },
  {
    id: 'AKB15-C400', claim: 'カゴメ於2010-09-14公告第二輪「野菜シスターズ」活動將於10月1日至12月31日進行；公司稱5月至7月第一輪有超過400萬件応募（応募件數，並非400萬名獨立參與者）。第二輪指定兩款產品，以抽選送出2,500本個人化A4寫真集；PC路線可從150張以上照片自行排版，手機路線可選25名中的兩位作中心。符合応募者可得25款隨機手機待機Flash，種類不能自選；不支持部分手機。応募及重複購買不保證中獎，第二輪応募總數與中獎率未知。',
    source_ids: ['AKB15-S419'], event_date: '2010-10-01/2010-12-31', known_since: '2010-09-14',
    date_precision: 'September 14 announcement and scheduled October 1–December 31 window; actual award counts remain unverified.',
    verification_status: 'official_second_campaign_announcement; prior_application_metric_is_company_reported_entries_not_people',
    scope: 'A later player may know the first campaign’s reported application count only after September 14. PC/mobile options and work, school, age, household purchase and device compatibility shape access; no geography-wide access assumption.',
  },
  {
    id: 'AKB15-C401', claim: 'KING RECORDS現行官方商品目錄列「ヘビーローテーション」Type-A於2010-08-18發售，收錄「ヘビーローテーション」「涙のシーソーゲーム」「野菜シスターズ」，DVD列歌曲MV、第二屆總選舉紀錄片前篇及「いっしょにこれイチ！」影像。目錄原始上架／更新日未知，因此只支持商品資料，不能用作公告實際刊登日的證據。',
    source_ids: ['AKB15-S420'], event_date: '2010-08-18', known_since: null,
    date_precision: 'Product release date in a currently maintained official catalog; original catalog publication date is unknown.',
    verification_status: 'official_catalog_metadata; contemporaneous_notice_not_claimed',
    scope: 'Release-related background and disc contents; a player’s purchase, listening or DVD access is not inferred.',
  },
  {
    id: 'AKB15-C402', claim: 'AKB48官方於2010-08-18公告當晚NHK-BS2「AKB48ライブ＠YYG」預定20:00至21:29播出，內容包含7月代代木第一体育館演出及後台紀錄，並預告當日發售的「ヘビーローテーション」首次披露。公告另以70支麥克風及128名成員描述後台規模；這些是節目宣傳資料，不是獨立播出紀錄、完整出演名單或每戶可收看證據。',
    source_ids: ['AKB15-S421'], event_date: '2010-08-18', known_since: '2010-08-18',
    date_precision: 'Same-day official scheduled airtime; transmission completion and local access are not separately verified.',
    verification_status: 'official_same_day_broadcast_schedule; household_reception_and_completion_unknown',
    scope: 'The 89-minute evening window can fit one viewer but conflict with shifts, school, childcare or travel; permit recording only if the game’s era/media model supports it, otherwise later report or miss. Do not assume BS2 reception.',
  },
  {
    id: 'AKB15-C403', claim: 'ORICON於2010-08-24報道AKB48第17張單曲「ヘビーローテーション」8月18日發售、首週售出52.7萬枚，登上8月30日付週單曲榜首；報道稱連續兩張單曲初週超過50萬枚、女性團體史上首次，並稱大島優子首次擔任該曲Center及引述其公開感言。銷量是ORICON首週統計，不是出貨、累計銷量、獨立買家數或全體認知。',
    source_ids: ['AKB15-S422'], event_date: '2010-08-24', known_since: '2010-08-24',
    date_precision: 'Contemporaneous report published 2010-08-24 04:00; chart period and first-week metric are the report’s wording.',
    verification_status: 'contemporaneous_oricon_first_week_chart_report_and_attributed_public_comment',
    scope: 'The player can encounter a chart story, center discussion, music or CM independently; none is automatic. Quote only the brief sourced comment or paraphrase it, and do not turn the report into universal social consensus.',
  },
];

const events = [
  {
    id: 'akb-2010-kagome-yasai-sisters-tv-cf-launch', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-05-10', known_since: '2010-04-27', kind: 'kagome_yasai_sisters_tv_cf_advance_announcement',
    source_ids: ['AKB15-S417'], claim_ids: ['AKB15-C398'],
    verification_status: 'official_advance_announcement_for_25_members_and_nationwide_scheduled_cf; named_cast_and_local_airings_unknown',
    actual_attendance: 'not_applicable; no viewer, broadcast reception or member-specific appearance is inferred',
    playability: 'research_only; player may notice one of two advertised office-work CM settings if television or in-store media is accessible, or may not encounter it',
    scope_note: 'Official announcement describes 25 AKB48 members as 25 vegetables and planned nationwide airing from May 10. The source does not name the 25-member lineup or prove airing in every locality.',
  },
  {
    id: 'akb-2010-kagome-yasai-sisters-spring-mobile-campaign', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-05-11/2010-07-31', known_since: '2010-05-07', kind: 'kagome_product_serial_mobile_promotion_spring',
    source_ids: ['AKB15-S418'], claim_ids: ['AKB15-C399'],
    verification_status: 'official_advance_campaign_rules; completion_and_player_entry_unknown',
    actual_attendance: 'not_applicable; no purchase, application or prize win is inferred',
    playability: 'research_only; budget, eligible product, code, phone access and campaign dates gate entry; allow free ad exposure, one entry, repeat entry, later discovery or skip',
    scope_note: 'The campaign is a separate product promotion tied to the ad, not part of CD purchase or AKB ticket/voting rules; entrants and odds are unknown.',
  },
  {
    id: 'akb-2010-heavy-rotation-release', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-08-18', known_since: '2010-08-18', kind: '17th_single_release_and_disc_contents',
    source_ids: ['AKB15-S420', 'AKB15-S421'], claim_ids: ['AKB15-C401', 'AKB15-C402'],
    verification_status: 'official_release_catalog_plus_same_day_official_broadcast_announcement; original_catalog_publication_unknown',
    actual_attendance: 'not_applicable; no record purchase, television reception or viewing is inferred',
    playability: 'research_only; a player may encounter the new song via a record shop, scheduled broadcast where reception is verified, free discussion, later media, or not at all',
    scope_note: 'Official product metadata gives Aug 18 release. The same-day notice scheduled NHK-BS2 20:00–21:29 and said it would show the song’s first presentation; broadcast completion and household reception are not confirmed here.',
  },
  {
    id: 'akb-2010-heavy-rotation-oricon-first-week', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-08-24', known_since: '2010-08-24', kind: '17th_single_first_week_chart_report',
    source_ids: ['AKB15-S422'], claim_ids: ['AKB15-C403'],
    verification_status: 'contemporaneous_oricon_report; first_week_metric_not_shipments_or_unique_buyers',
    actual_attendance: 'not_applicable; no listener, buyer or chart-awareness is inferred',
    playability: 'research_only; the chart report may arrive through media or conversation if accessible; player can engage, ignore or learn later',
    scope_note: 'ORICON reports 527,000 first-week sales and weekly No.1. Keep its measurement and publication dates clear; do not generalize to all fans or all regions.',
  },
  {
    id: 'akb-2010-kagome-yasai-sisters-autumn-campaign', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-10-01/2010-12-31', known_since: '2010-09-14', kind: 'kagome_yasai_sisters_personalized_book_campaign_autumn',
    source_ids: ['AKB15-S419'], claim_ids: ['AKB15-C400'],
    verification_status: 'official_advance_campaign_rules; award_completion_and_player_entry_unknown',
    actual_attendance: 'not_applicable; no purchase, entry or winner status is inferred',
    playability: 'research_only; a phone-only/random waiting image, PC-layout photo book or skip become possible only after player verifies compatible device, product and local access',
    scope_note: 'The four-million figure is the company-reported number of first-campaign applications, not unique participants. Two photo-book layout options differ by device; no odds or actual winner result are available.',
  },
];

const memberEvents = [{
  id: 'akb15-member-heavy-rotation-first-center-chart-2010-08-24-1cf17106cc30',
  generation: 2, cohort: '2期', member_id: 'akb-person:1cf17106cc30', member_name_ja: '大島優子',
  event_date: '2010-08-24', announcement_date: '2010-08-24', known_since: '2010-08-24',
  kind: 'single_first_center_and_first_week_chart_report', participation_role: 'first_center_of_17th_single_reported_in_contemporaneous_chart_story',
  topic_group: 'akb_2010_17th_single_heavy_rotation_first_center_and_chart_report',
  related_event_id: 'akb-2010-heavy-rotation-oricon-first-week', related_event_ids: ['akb-2010-heavy-rotation-oricon-first-week'],
  source_ids: ['AKB15-S422'], claim_ids: ['AKB15-C403'],
  verification_status: 'contemporaneous_ORICON_report_names_first_center_and_attributes_public_comment; no attendance_or_private_reaction_inferred',
  content_sensitivity: 'public_member_role_and_attributed_public_comment', member_year_counted: true,
  research_target_tier: 'historical_kami8_8_topics',
  playability: 'research_only; player may know the report, hear the song through another route, encounter it later or miss it; no private relationship or purchase inferred',
  date_precision: 'The report is dated 2010-08-24; the single release date reported is 2010-08-18.',
  scope_note: 'One shared annual topic for 大島優子: ORICON names her as the song’s first center and quotes a short public comment. Do not count release, first-week figure and center status as separate member topics.',
}];

const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
const eventPath = `${base}/events.json`;
const memberEventPath = `${base}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
write(eventPath, upsert(read(eventPath), events));
write(memberEventPath, upsert(read(memberEventPath), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H59',
  subject: '2010年カゴメ「野菜シスターズ」廣告／手機活動與17th單曲「ヘビーローテーション」',
  year_range: '2010', claim_ids: claims.map((row) => row.id),
  research_status: 'Official sources cover the 25-member vegetable-themed CM announcement, two mobile product campaigns, announced entry mechanics, the 17th single catalog, same-day NHK-BS2 schedule, and ORICON first-week report. Named CM cast, local broadcast/reception and completed campaign outcomes remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把2010-05-10預定「野菜シスターズ」廣告、5–7月及10–12月カゴメ応募活動、8月18日單曲發售／NHK-BS2節目公告與8月24日ORICON首週榜單分開表示；不得把25名未具名成員補成全名單。手機応募限指定產品serial與手機網站，PC／明信片不可応募；產品價格是公告參考零售價；400萬是第一輪応募件數而非人數，中獎率unknown。8月18日NHK-BS2 20:00–21:29只記官方預定及公告所稱初披露，不推播出完成或玩家家庭可收訊。ORICON首週52.7萬和週榜首位標註來源口徑；大島優子全部中心／銷量資訊只合計一個人年topic。玩家可因電視／商店／同儕接觸、工作學業時段、地方可收媒體、零用錢與手機規格有免費接觸、応募、延後、略過與沒聽過等路線。稱號不按購買／中獎發放，真實人物無虛構私人回應。research-only，未接runtime。',
  evidence: [
    `${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`,
    'docs/research/akb-2010-heavy-rotation-kagome-campaign.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. KAGOME and AKB notices support announced terms; no local access, completed entry, broadcast reception or member-specific full CM cast is inferred. ORICON metric is first-week sales.',
}]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const report = `# 2010年「野菜シスターズ」廣告、応募活動與「ヘビーローテーション」（H59）

**狀態：來源研究與遭遇提案／research-only，未接入玩法。** 廣告和單曲令粉絲可能從電視、日常購物、手機活動、新聞、唱片店或朋友談話遇到AKB48；玩家是否接觸、購買、応募和收看仍是不同事件。

## 可核對的公開資料

- カゴメ於2010-04-27預告「野菜一日これ一本」新廣告將於5月10日起在日本全國播放；25名AKB48成員分演25種蔬菜，公告介紹「部長」及「殘業」兩種篇幅。這是公司安排，不是各地實播紀錄；公告沒有逐一列出25位成員。[カゴメ廣告公告](https://www.kagome.co.jp/company/news/2010/000081.html)
- 5月7日公布的第一輪活動日期為5月11日至7月31日。參加者須從指定產品封貼取serial，以手機網站応募；不能用PC或明信片。公告列2,000個聲音吊飾獎、25款隨機待機圖及每次購買可再応募。114円及168円是公告的參考零售價，不是保證店舖成交價；応募母數和中獎率未公開。[カゴメ第一輪規則](https://www.kagome.co.jp/company/news/2010/000083.html)
- 9月14日公布第二輪於10月1日至12月31日進行，2,500名中獎者可獲個人化寫真集，所有応募者可得25款隨機手機待機Flash。PC和手機路線的排版方式不同，部分手機不支援待機Flash。カゴメ稱第一輪有超過400萬件応募；「件」不能改寫為400萬名獨立參加者。[カゴメ第二輪規則](https://www.kagome.co.jp/company/news/2010/000175/)
- KING RECORDS官方商品目錄列Type-A於2010-08-18發售，收錄「ヘビーローテーション」及「野菜シスターズ」等歌曲；現行目錄頁的原始上架／更新日未知。[KING RECORDS商品目錄](https://store.kingrecords.co.jp/shop/g/gKIZM-57/)
- AKB48官方同日公告，NHK-BS2節目預定20:00–21:29播出7月代代木第一体育館演出及後台內容，並預告「ヘビーローテーション」首次披露。這是節目表及宣傳公告，沒有獨立播出紀錄，亦沒有證明每個玩家家庭能收BS2。[AKB48節目公告](https://www.akb48.co.jp/news/detailpage/5429)
- ORICON於8月24日報道該單曲首週52.7萬枚、8月30日付週榜第一，並稱大島優子首次擔任Center及引述其公開感言。這是ORICON首週數字與報道，不是出貨、累計銷量、獨立買家或人人皆知。[ORICON同期報道](https://www.oricon.co.jp/news/79340/)

## 遭遇設計

玩家可能只在午餐時看見蔬菜主題廣告，亦可能被同事問起圖樣；學生可能經家人買產品才看到応募碼，領薪者可能衡量一盒產品是否值得多一次手機抽選，沒有相容手機的人仍可看廣告但無法使用手機応募。玩法不得以購買作為粉絲投入的唯一指標；可以查規則、免費看電視、先記下歌名、延後了解或完全略過。

8月18日晚上20:00的NHK-BS2預定節目可與夜班、補習、照顧家人、家中是否可收BS2相交。不能確認接收條件時，事件只提供聽朋友／翌日報道／日後發現，或錯過的路線。8月24日報道中的首週榜單和大島優子首次Center可以作延遲回響；兩者對該成員仍只算一個年度topic。播放器可先因廣告認識團體、只記得旋律而忘記組合名，也可一直不接觸。

## 入庫範圍及未解項

- 新增6來源、6主張、5個團體事件和1筆具名成員事件。大島優子只以同期報道支持的首Center／榜單主題計一次；カゴメ廣告所稱25名成員未有完整可核姓名清單，沒有捏造25個成員候選。
- 第一輪応募總數、第二輪応募數、抽選率、實際得獎及地方電視廣告實播未知；NHK-BS2公告不是完成播出紀錄，玩家家中接收條件亦未查。
- 全部research-only；未修改runtime、存檔或0.11凍結檔，未執行build、遊戲流程或browser驗收。
`;
writeText('docs/research/akb-2010-heavy-rotation-kagome-campaign.md', report);

console.log(JSON.stringify({ source_ids: sources.map((row) => row.id), claim_ids: claims.map((row) => row.id), group_events_added: events.length, member_events_added: memberEvents.length, matrix_row: 'H59', runtime_changed: false }, null, 2));
