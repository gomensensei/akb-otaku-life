import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  people: 'data/research/2026-10-25-member-chronology/staged-members.json',
  discoveries: 'data/research/2026-10-25-akb-milestones/member-discoveries.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const people = read(paths.people);
const discoveries = read(paths.discoveries);
const matrix = read(paths.matrix);

if (sources.length !== 1163 || claims.length !== 1155 || events.length !== 961 || memberEvents.length !== 3502 || people.length !== 408 || discoveries.length !== 13 || matrix.counts.rows !== 208 || matrix.counts.checks !== 207) {
  throw new Error('H208 baseline changed; stop and reconcile current research data before applying.');
}
if (matrix.rows.some((row) => row.id === 'H208') || sources.some((row) => row.id === 'AKB15-S1164')) {
  throw new Error('H208 already exists; refusing to append twice.');
}

const sourceRows = [
  {
    id: 'AKB15-S1164', title: 'AKB48 Group Asia Festival 2021 ONLINE官方活動網站與分區票務頁',
    url: 'https://www.akb48asiafes.com/', published_at: null,
    publication_date_status: 'Official 2021 event website; page itself does not expose a stable publication date. Retrieved 2026-10-29.',
    retrieved_at: '2026-10-29', source_level: 'A_official_event_site_snapshot',
    observed_via: 'Directly opened official event site. Lists 2021-06-27 start, eight participating groups, Tokyo as main hub with Asian theaters/special venues, platform list, local currency tabs, tier prices, 7/14-day archive packages, overseas shipping restrictions for physical goods, ZAIKO-only Emoris, and XR viewability as the organizer’s own claim. Bilibili is explicitly marked China/planned. Ticket-provider links now return 403/404 or cannot be fetched; historical platform delivery and each viewer’s access are not established.',
    content_sensitivity: 'public_event_ticketing_and_platform_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1156', 'AKB15-C1157', 'AKB15-C1158', 'AKB15-C1167'],
  },
  {
    id: 'AKB15-S1165', title: 'AKB48官方：Asia Festival 2021 ONLINE舉辦公告',
    url: 'https://www.akb48.co.jp/news/detailpage/47960747', published_at: '2021-03-21',
    publication_date_status: 'Official news page is dated 2021-03-21.', retrieved_at: '2026-10-29',
    source_level: 'A_official_pre_event_announcement',
    observed_via: 'Directly opened official AKB48 announcement. Names AKB48 plus JKT48, BNK48, MNL48, Team SH, SGO48, Team TP and CGM48; announces 2021-06-27 at 16:30 JST, an XR online stage and user interaction; its platform list includes bilibili with “planned” status.',
    content_sensitivity: 'public_scheduled_event_and_platform_announcement', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1156', 'AKB15-C1158'],
  },
  {
    id: 'AKB15-S1166', title: 'AKB48官方：Asia Festival出演成員更改通知',
    url: 'https://www.akb48.co.jp/news/detailpage/52161108', published_at: '2021-06-20',
    publication_date_status: 'Official news page is dated 2021-06-20.', retrieved_at: '2026-10-29',
    source_level: 'A_official_final_cast_change_notice',
    observed_via: 'Directly opened official notice. It reports a change to the planned AKB48 roster, names 加藤玲奈 as replacement for 向井地美音, and lists 16 final scheduled AKB48 performers. The source publicly identifies a health-related reason for the withdrawal; this is retained only to keep the roster timeline accurate and is not turned into a playable illness event. The notice alone does not prove each listed member’s eventual on-stage appearance.',
    content_sensitivity: 'public_health_notice_restricted_to_neutral_cast_timeline_context', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1165'],
  },
  {
    id: 'AKB15-S1167', title: 'AKB48 Group Asia Festival官方：ONLINE文化祭TikTok活動與結算排名',
    url: 'https://www.akb48asiafes.com/promotion.html', published_at: null,
    publication_date_status: 'Official promotion page records its rankings as updated 2021-06-27; original page publication date is not shown.',
    retrieved_at: '2026-10-29', source_level: 'A_official_promotion_rules_and_results',
    observed_via: 'Directly opened official Japanese/English promotion page. It lists the 2021-04-14 to 06-20 culture-festival campaign, five categories, one point each for likes/comments/shares, group and individual rankings, BNK48 as group winner with hosting/song rights, award-event schedule, Douyin/TikTok accounts and afterparty summary. Organizer-reported engagement points are not deduplicated people or independent popularity measures.',
    content_sensitivity: 'public_social_campaign_rules_and_organizer_results', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1159', 'AKB15-C1160', 'AKB15-C1164'],
  },
  {
    id: 'AKB15-S1168', title: 'AKB48 Team TP官方：Asia Festival台灣現場活動取消與退票通知',
    url: 'https://www.tpe48.tw/blogs/events/65224', published_at: '2021-04-28',
    publication_date_status: 'Official Team TP event page is dated 2021-04-28 and contains 2021-06-08 and 2021-06-11 updates.',
    retrieved_at: '2026-10-29', source_level: 'A_official_local_venue_cancellation_and_refund_notice',
    observed_via: 'Directly opened official Team TP page. The planned 2021-06-26 Taipei in-person eve event was cancelled on 06-08 due to COVID-19 conditions; the notice says the 06-27 online stream was unaffected. A 06-11 update extended the physical-ticket refund deadline to 2021-07-09 and says the operator absorbs the refund fee. Detailed ticket processing varies by payment and collection method.',
    content_sensitivity: 'public_event_cancellation_and_consumer_refund_information', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1163'],
  },
  {
    id: 'AKB15-S1169', title: 'AKB48官方：Asia Festival ONLINE後夜祭抽選與AKB48出演名單',
    url: 'https://www.akb48.co.jp/news/detailpage/52067167', published_at: '2021-06-18',
    publication_date_status: 'Official news page is dated 2021-06-18.', retrieved_at: '2026-10-29',
    source_level: 'A_official_afterparty_ticket_and_roster_announcement',
    observed_via: 'Directly opened official AKB48 notice. Announces 2021-06-28 screen-based talk while reviewing the prior day’s live footage, four rooms of ten people each, ¥9,900 for AKB48, no archive, and a Ticket Pia lottery rather than first-come service. Lists 大盛真歩、久保怜音、行天優莉奈、谷口めぐ、千葉恵里、西川怜、武藤十夢、山内瑞葵, with a change caveat. The announcement does not prove any individual purchaser’s eligibility, result or member attendance.',
    content_sensitivity: 'public_scheduled_small_group_online_event', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1164'],
  },
  {
    id: 'AKB15-S1170', title: '日刊スポーツ：Asia Festival ONLINE當日報道與具名AKB48公開發言',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/202106270000765.html', published_at: '2021-06-27',
    publication_date_status: 'Article page states 2021-06-27 18:06.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_event_report_and_named_public_comments',
    observed_via: 'Directly opened same-day report. Says the event began at Tokyo Dome City Hall, connects the seven overseas sister groups, and reports 140 people in total. It attributes public comments at the event to 久保怜音、小栗有以、本田仁美 and 岡田奈々, and reports 岡田’s concluding address as substitute for 向井地美音. It does not publish a complete individual completed-performance cast; the total count is retained as this outlet’s number.',
    content_sensitivity: 'public_event_report_and_attributed_member_statements', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1161', 'AKB15-C1162'],
  },
  {
    id: 'AKB15-S1171', title: 'X-Bomber Thailand：Asia Festival ONLINE跨團演出完場回顧',
    url: 'https://x-bomberth.com/20210628akbasiafes2021/', published_at: '2021-06-29',
    publication_date_status: 'Article page is dated 2021-06-29.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_regional_post_event_report',
    observed_via: 'Directly opened Thai-focused contemporary report. It says the eve/main/afterparty sequence completed, names opening 「会いたかった」 and finale 「365日の紙飛行機」, describes selected CGM48/BNK48 performances and festival-culture segments, and says JKT48 and SGO48 contributions were prerecorded. It reports an approximate 150-person total, which differs from Nikkan Sports’ 140; the counts are preserved as source-specific rather than averaged. Its archive ticket-sale deadlines are not treated as archive-view expiration dates.',
    content_sensitivity: 'public_event_report_with_source_specific_counts', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1161', 'AKB15-C1162'],
  },
  {
    id: 'AKB15-S1172', title: 'AKB48官方：AKB48ドラフト3期生登場雜誌預告與成員名單',
    url: 'https://www.akb48.co.jp/news/detailpage/50954334', published_at: '2021-05-25',
    publication_date_status: 'Official news page is dated 2021-05-25 and states magazine release date 2021-05-31.', retrieved_at: '2026-10-29',
    source_level: 'A_official_prepublication_member_group_and_cast_notice',
    observed_via: 'Directly opened official AKB48 notice. Announces AKB48 ドラフト3期生 will appear in the 2021-05-31 issue of BIG ONE GIRLS and lists 12 names by team, including 大盛真歩 and 吉橋柚花. This documents a scheduled cohort-level public-work opportunity and name-to-cohort mapping; the issue itself and individual article content were not inspected.',
    content_sensitivity: 'public_member_cohort_and_scheduled_magazine_work_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1166'],
  },
  {
    id: 'AKB15-S1173', title: 'AKB48官方：Asia Festival東京會場觀覽票公告',
    url: 'https://www.akb48.co.jp/news/detailpage/52063375', published_at: '2021-06-18',
    publication_date_status: 'Official archive result and the directly opened page snapshot dated 2021-06-18; a later direct fetch returned 404.', retrieved_at: '2026-10-29',
    source_level: 'A_official_local_venue_ticket_notice_with_later_fetch_failure',
    observed_via: 'The official notice was directly opened in this research session: it identifies TOKYO DOME CITY HALL as the main venue, connects Asian theaters/special venues, lists 2021-06-27 15:30 open/16:30 start and a ¥9,900 reserved-seat price, and says general ticket sales begin 06-19 10:00. A subsequent line-specific fetch returned 404; the stored claim is limited to the successfully observed text and does not imply a player could obtain a seat.',
    content_sensitivity: 'public_venue_ticket_schedule_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1167'],
  },
];

const claimRows = [
  { id: 'AKB15-C1156', claim: '官方將第三屆Asia Festival定於2021-06-27 16:30 JST開演，以東京為主場並連接亞洲各地劇場／特設會場；AKB48與JKT48、BNK48、MNL48、Team SH、SGO48、Team TP、CGM48共八團列入活動。這是團體安排，不是玩家必然能收看或出席。', source_ids: ['AKB15-S1164', 'AKB15-S1165'], event_date: '2021-06-27', known_since: '2021-03-21', date_precision: 'official scheduled date and time', verification_status: 'verified_official_advance_schedule; group-level completion separately corroborated', scope: 'Do not infer the player’s awareness, account access, network quality, ticket purchase, attendance, or watch history.', sensitivity: 'public_scheduled_event', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1157', claim: '官方網站列出JPY、IDR、THB、PHP、CNY、VND、NTD及Others等貨幣選項，票種包括早鳥、只看直播、含7日或14日archive、數碼票圖、紙票及T恤。日本票價示例為¥2,000早鳥／¥3,000直播／¥3,600七日／¥4,000十四日；中國頁面示例為190／210／235元（直播／七日／十四日），台灣頁面為NTD780／910／1020。實體紙票及T恤不寄海外；各地列價不是購買資格、平台可用性或購買力等值證明。', source_ids: ['AKB15-S1164'], event_date: '2021-06-27', known_since: '2021-03-21', date_precision: 'official page package terms; early and live-only sale windows also shown', verification_status: 'verified_official_listed_options; provider checkout and regional eligibility not independently confirmed', scope: 'Retain each price in its listed currency; do not convert into equivalent income or claim universal availability.', sensitivity: 'public_historical_price_and_shipping_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1158', claim: '官方活動頁列ZAIKO、ニコニコ動画、e+及bilibili（中國、予定）等平台；並稱Emoris互動只有ZAIKO提供，而XR舞台表現可在各平台觀看。這是主辦方的公告，不等於每個國家／帳戶／裝置實際可用；bilibili的予定標記不能改寫成已確認播出。', source_ids: ['AKB15-S1164', 'AKB15-S1165'], event_date: '2021-06-27', known_since: '2021-03-21', date_precision: 'official platform announcement and event-page feature description', verification_status: 'verified_as_advertised; actual platform delivery and viewer access remain unknown', scope: 'Separate platform announcement, technical capability claimed by organizer, local availability, and a specific player’s viewing.', sensitivity: 'public_platform_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1159', claim: '官方線上文化祭宣傳於2021-04-14至06-20鼓勵參與團體成員發布dance、sing、cook、fashion、vlog類內容；規則把like、comment、share各計一點，並預告6月26日公布個人部門獎、6月27日公布團體總排名。這是一條不等同買票的社群內容路徑，但玩家的TikTok／Douyin帳戶與地區可用性未知。', source_ids: ['AKB15-S1167'], event_date: '2021-04-14/2021-06-27', known_since: '2021-04-14', date_precision: 'official campaign and award schedule', verification_status: 'verified_official_campaign_rules; not a player-specific participation record', scope: 'Engagement points are not unique people, fan counts, or proof every member’s video was seen.', sensitivity: 'public_social_campaign_rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1160', claim: '官方2021-06-27排名頁列BNK48第一（50,929,661點）、CGM48第二（25,233,432）、JKT48第三（4,183,768）；其總勝者獎勵包括主辦下一屆Asia Festival及製作下一屆官方歌曲／主唱權。這些是該活動的計分結果與權利，不代表去重支持者數、普遍民意或下一屆立即如期舉行。', source_ids: ['AKB15-S1167'], event_date: '2021-06-27', known_since: '2021-06-27', date_precision: 'official results page updated 2021-06-27', verification_status: 'verified_official_organizer_points_and_award_terms', scope: 'Keep platform points distinct from people, tickets, independent fan totals, and later event delivery.', sensitivity: 'public_organizer_ranking_and_award', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1161', claim: '日刊スポーツ於2021-06-27活動進行中報道，記載東京主場連接七個海外姊妹團並報總計140名參與者；報道具名轉述久保怜音、小栗有以、本田仁美及岡田奈々的公開發言，並指出岡田奈々代替向井地美音作收尾致辭。文章不是完整個人完場cast，因此只有這四人有明確具名媒體活動證據。', source_ids: ['AKB15-S1170'], event_date: '2021-06-27', known_since: '2021-06-27', date_precision: 'same-day report published 18:06', verification_status: 'verified_contemporaneous_event_report_and_four_named_public_statements; total is this outlet’s figure', scope: 'Do not infer other named roster members appeared individually; paraphrase public statements without invented member-to-player dialogue.', sensitivity: 'public_event_and_attributed_member_statements', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1162', claim: 'X-Bomber Thailand於2021-06-29回顧稱6月26日前夜祭、6月27日本篇和6月28日後夜祭均告完成，並記載本篇以「会いたかった」開場、以「365日の紙飛行機」作尾聲；報道另稱JKT48和SGO48部分演出使用預錄VTR。該報道總人數約150，與日刊スポーツ的140不同；兩數保留來源差異，不平均或推定精確母數。', source_ids: ['AKB15-S1171', 'AKB15-S1170'], event_date: '2021-06-26/2021-06-28', known_since: '2021-06-27', date_precision: 'contemporaneous retrospective published 2021-06-29', verification_status: 'reported_by_two_contemporaneous_outlets_with_unreconciled_total_counts; program details attributed to X-Bomber', scope: 'Keep the 140 and approximate 150 totals source-specific; no inferred viewer count, local feed access, or exact group-wide cast.', sensitivity: 'public_event_report_and_source_count_discrepancy', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1163', claim: 'AKB48 Team TP官方於2021-06-08取消原訂6月26日Team TP台灣現場前夜活動，理由是當時COVID-19疫情及健康安全考量；公告明言6月27日線上直播不受影響。6月11日再把實體票退票期限延至7月9日，並表示退票手續費由營運方吸收；各付款／取票方式仍有個別流程。', source_ids: ['AKB15-S1168'], event_date: '2021-06-26', known_since: '2021-06-08', date_precision: 'official cancellation update 2021-06-08 and refund update 2021-06-11', verification_status: 'verified_official_local_cancellation_and_refund_terms', scope: 'Taiwan local event and its customers only; do not assume a player held a ticket or received a refund on a specific date.', sensitivity: 'public_health_related_event_cancellation_and_consumer_refund', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1164', claim: 'AKB48官方宣布2021-06-28後夜祭：前一日演出成員在線與粉絲談話並回看演出；官方列64名48 Group成員、每房最多10人、AKB48價格¥9,900、無archive，且Ticket Pia以抽選而非先到先得，申請期為6月18日至20日。八名列出的AKB48成員為大盛真歩、久保怜音、行天優莉奈、谷口めぐ、千葉恵里、西川怜、武藤十夢、山内瑞葵；這是公布名單，不能當成玩家中選或每位成員實際出席的證明。', source_ids: ['AKB15-S1169', 'AKB15-S1167'], event_date: '2021-06-28', known_since: '2021-06-18', date_precision: 'official scheduled event and ticket lottery window', verification_status: 'verified_official_afterparty_offer_and_scheduled_roster; individual buyer and member outcomes unknown', scope: 'Do not infer overseas lottery eligibility, ticket success, viewing, or private member attention.', sensitivity: 'public_scheduled_small_room_paid_online_event', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1165', claim: 'AKB48官方2021-06-20通知把向井地美音從6月27日預定名單移除、由加藤玲奈補入，並列出更改後16名AKB48預定出演者。通知公開健康原因；研究只用來校對公開行程及名單版本，不把真實成員健康狀況變成玩家可觸發的病情戲劇。', source_ids: ['AKB15-S1166'], event_date: '2021-06-27', known_since: '2021-06-20', date_precision: 'official final scheduled cast notice', verification_status: 'verified_official_schedule_change; final individual stage presence not fully corroborated', scope: 'Respect the stated public scope and privacy; no speculation about infection source, severity, or personal feelings.', sensitivity: 'public_health_notice_restricted_to_neutral_cast_timeline_context', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1166', claim: 'AKB48官方2021-05-25雜誌預告稱AKB48ドラフト3期生將出現在5月31日發售的《BIG ONE GIRLS 7月号》，並按隊列出12人，其中包括大盛真歩及吉橋柚花。這足以保留兩人的官方期別候選身份與公開工作預告，但本研究未看到雜誌原刊，未把預告等同個人頁面或已讀內容。', source_ids: ['AKB15-S1172'], event_date: '2021-05-31', known_since: '2021-05-25', date_precision: 'official advance notice and scheduled issue date', verification_status: 'verified_official_cohort_and_scheduled_feature_notice; issue completion and individual article contents not inspected', scope: 'Preserve all twelve names as the official D3 list; do not infer exact article text, purchase, reading, or individual fan response.', sensitivity: 'public_member_cohort_and_scheduled_magazine_work_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1167', claim: 'AKB48官方2021-06-18通知稱東京ドームシティホール現場觀覽票一般售票由6月19日10時開始，公布6月27日15:30開場／16:30開演，指定席¥9,900；官方另稱該場作為東京主場連接亞洲劇場／特設會場。這條是日本場館票務公告，不證明座位中選、購票成功或玩家能入境到場。', source_ids: ['AKB15-S1173', 'AKB15-S1164'], event_date: '2021-06-27', known_since: '2021-06-18', date_precision: 'official general-sale notice; later direct fetch returned 404', verification_status: 'verified_official_notice_snapshot_for_date_price_and_sale_start; later URL availability degraded', scope: 'Do not infer player residence, eligibility, seat availability, travel permission, or attendance.', sensitivity: 'public_venue_ticketing_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
];

const eventRows = [
  { id: 'akb-2021-asia-festival-online-announced-2021-03-21', event_date: '2021-06-27', known_since: '2021-03-21', kind: 'asia_festival_2021_online_advance_announcement_and_access_packages', generation: null, member_ids: [], member_names_ja: [], date_precision: 'official event date and public announcement date', source_ids: ['AKB15-S1164', 'AKB15-S1165'], claim_ids: ['AKB15-C1156', 'AKB15-C1157', 'AKB15-C1158', 'AKB15-C1167'], verification_status: 'Official announced program and ticket menus; platform eligibility and player access unknown.', actual_attendance: 'The official event pages scheduled eight groups and an online/hybrid layout with Tokyo as main hub; the local-currency package page records the historical offer but not actual purchases.', playability: 'research_only; live, archive, physical Tokyo seat, and no-purchase routes remain conditional on character location, schedule, eligibility, budget, and access.', scope_note: 'Do not treat the 2021 announcement as proof of any character’s awareness, purchase, attendance, or viewing.' },
  { id: 'akb-2021-asia-festival-online-main-stage-2021-06-27', event_date: '2021-06-27', known_since: '2021-06-27', kind: 'asia_festival_2021_online_main_stage_reported_completed', generation: null, member_ids: ['akb-person:58acc539cf8e', 'akb-person:0e3a383ff464', 'akb-person:daf78d3cf03a', 'akb-person:3f9643b6390a'], member_names_ja: ['久保怜音', '小栗有以', '本田仁美', '岡田奈々'], date_precision: 'same-day and two-day contemporaneous reports', source_ids: ['AKB15-S1170', 'AKB15-S1171'], claim_ids: ['AKB15-C1161', 'AKB15-C1162'], verification_status: 'Two contemporaneous reports establish the main event took place; counts differ (140 versus approximate 150); individual AKB attendance is directly supported only for four named members.', actual_attendance: 'Tokyo was the main hub connected to seven overseas groups. Nikkan Sports names four AKB48 members’ public remarks and reports 140 total participants; X-Bomber reports approximately 150 and records its attributed program details.', playability: 'research_only; no claim that a character watched remotely, attended Tokyo, or could access a particular stream.', scope_note: 'Named member activity is limited to source-backed statements; no complete individual cast or viewer population inferred.' },
  { id: 'akb-2021-asia-festival-tiktok-online-school-festival-2021-04-14-06-27', event_date: '2021-04-14/2021-06-27', known_since: '2021-04-14', kind: 'asia_festival_tiktok_online_school_festival_and_group_results', generation: null, member_ids: [], member_names_ja: [], date_precision: 'official campaign period and final ranking date', source_ids: ['AKB15-S1167'], claim_ids: ['AKB15-C1159', 'AKB15-C1160'], verification_status: 'Official scoring rules and final ranking page; account availability and participant identities outside sourced named entries remain unknown.', actual_attendance: 'The organizer reports a multi-week social campaign and awards BNK48 the top group score and right to host the next Asia Festival and produce its official song.', playability: 'research_only; can inspire a separate online discovery path, but platform access and a character’s posts or points are not assumed.', scope_note: 'Score totals are not fan population figures or proof of distinct people.' },
  { id: 'akb-2021-asia-festival-teamtp-offline-eve-cancelled-2021-06-08', event_date: '2021-06-26', known_since: '2021-06-08', kind: 'teamtp_local_in_person_eve_cancellation_and_refund', generation: null, member_ids: [], member_names_ja: [], date_precision: 'official cancellation and refund updates', source_ids: ['AKB15-S1168'], claim_ids: ['AKB15-C1163'], verification_status: 'Official Team TP cancellation notice and refund instructions.', actual_attendance: 'The planned Taipei local in-person eve event was cancelled; the notice says the June 27 online event continued, and extends refunds through July 9.', playability: 'research_only; do not assign the player a ticket or automatic refund receipt; refund handling depends on the original payment/collection route.', scope_note: 'This cancellation is specific to the Team TP local venue, not the entire Asia Festival.' },
  { id: 'akb-2021-asia-festival-online-afterparty-2021-06-28', event_date: '2021-06-28', known_since: '2021-06-18', kind: 'asia_festival_online_afterparty_limited_room_lottery', generation: null, member_ids: [], member_names_ja: [], date_precision: 'official advance schedule and ticket lottery dates', source_ids: ['AKB15-S1169', 'AKB15-S1167', 'AKB15-S1171'], claim_ids: ['AKB15-C1164'], verification_status: 'Official 64-person/room format and AKB ticket price; regional eligibility and individual room outcomes unknown. A contemporaneous recap says the overall three-day schedule concluded.', actual_attendance: 'A screen-based talk/review event was announced for the day after the main festival; AKB official notice specifies four ten-person rooms and no archive.', playability: 'research_only; application, lottery result, schedule fit, price affordability, and actual viewing must be independently modeled.', scope_note: 'The small-room format is a capacity rule, not probability of selection or personal attention.' },
  { id: 'akb-2021-asia-festival-lineup-change-2021-06-20', event_date: '2021-06-27', known_since: '2021-06-20', kind: 'asia_festival_akb_cast_change_notice', generation: null, member_ids: [], member_names_ja: [], date_precision: 'official schedule correction six days before event', source_ids: ['AKB15-S1166', 'AKB15-S1170'], claim_ids: ['AKB15-C1165', 'AKB15-C1161'], verification_status: 'Official schedule update plus same-day report confirming a different closing speaker; other final-list presence is not individually enumerated.', actual_attendance: '加藤玲奈 replaced 向井地美音 on the official scheduled AKB roster. Same-day reporting later describes 岡田奈々 giving the closing address in Mukaichi’s place.', playability: 'research_only; use as a neutral correction to an event roster, not as a selectable health crisis.', scope_note: 'The public health reason is not expanded into speculation or a player-influenced outcome.' },
  { id: 'akb-2021-asia-festival-tokyo-hall-ticket-notice-2021-06-18', event_date: '2021-06-27', known_since: '2021-06-18', kind: 'asia_festival_tokyo_dome_city_hall_public_ticket_notice', generation: null, member_ids: [], member_names_ja: [], date_precision: 'official ticket notice snapshot; current direct fetch later returned 404', source_ids: ['AKB15-S1173', 'AKB15-S1164'], claim_ids: ['AKB15-C1167'], verification_status: 'Official archived page snapshot supports sale start and listed price; actual sale status and individual access unknown.', actual_attendance: 'The Japanese in-person option was listed at Tokyo Dome City Hall for ¥9,900 with general sale beginning June 19 at 10:00.', playability: 'research_only; requires character-specific location, eligibility, leave and seat availability; no attendance guaranteed.', scope_note: 'An in-person Tokyo event at the center of an online festival is a separate route, not a universal option.' },
  { id: 'akb-2021-akb-draft3-big-one-girls-magazine-notice-2021-05-25', event_date: '2021-05-31', known_since: '2021-05-25', kind: 'akb_draft3_cohort_magazine_feature_advance_notice', generation: null, member_ids: [], member_names_ja: ['古川夏凪', '本田そら', '岡田梨奈', '小林蘭', '永野恵', '大竹ひとみ', '大盛真歩', '齋藤陽菜', '石綿星南', '蔵本美結', '多田京加', '吉橋柚花'], date_precision: 'official announcement date and scheduled magazine issue date', source_ids: ['AKB15-S1172'], claim_ids: ['AKB15-C1166'], verification_status: 'Official announcement names the cohort and twelve members for a forthcoming issue; magazine copy itself not inspected.', actual_attendance: 'The official AKB notice schedules the full listed AKB48 Draft 3 cohort for a magazine appearance and a reciprocal introduction feature.', playability: 'research_only; the character may encounter an official magazine listing only if that local media route is available; purchase/readership is not inferred.', scope_note: 'Retain all twelve names under ドラフト 3期 in the shared cohort path; no full membership dates inferred from this announcement.' },
];

const addDiscoveries = [
  { id: 'akb-candidate:draft3-omori-maho', name_ja: '大盛真歩', cohort: 'ドラフト 3期', source_ids: ['AKB15-S1172', 'AKB15-S1166'], source_membership_status: 'official_draft3_group_and_named_2021_work_notice; canonical roster row not yet reconciled', visible_from: null, joined_at: null, last_enrolled_at: null, departure_type: 'unknown', content_sensitivity: 'public_member_metadata', eligible_for_runtime: false, valid_from: null, valid_to: null, verification_status: 'The official 2021-05-25 AKB48 notice identifies 大盛真歩 within ドラフト3期 and the 2021-06-20 final festival schedule names her; this establishes public cohort identity/scheduled work only, not a verified AKB activity date, accession date, departure date, or continuous interval.', membership_years_verified: [], membership_intervals_verified: [], next_action: 'Reconcile this discovery with the canonical roster and sourced joining/ending interval before runtime eligibility.' },
  { id: 'akb-candidate:draft3-yoshihashi-yuka', name_ja: '吉橋柚花', cohort: 'ドラフト 3期', source_ids: ['AKB15-S1172'], source_membership_status: 'official_draft3_group_named_in_2021_work_notice; canonical roster row not yet reconciled', visible_from: null, joined_at: null, last_enrolled_at: null, departure_type: 'unknown', content_sensitivity: 'public_member_metadata', eligible_for_runtime: false, valid_from: null, valid_to: null, verification_status: 'The official 2021-05-25 AKB48 notice lists 吉橋柚花 within ドラフト3期 and a scheduled magazine feature; this establishes the source-era cohort label only, not a verified activity presence, accession date, departure date, or continuous interval.', membership_years_verified: [], membership_intervals_verified: [], next_action: 'Reconcile this discovery with the canonical roster and sourced joining/ending interval before runtime eligibility.' },
];
if (addDiscoveries.some((row) => [...people, ...discoveries].some((person) => person.name_ja === row.name_ja || person.id === row.id))) {
  throw new Error('H208 discovery candidate already exists; reconcile before applying.');
}
discoveries.push(...addDiscoveries);

const allPeople = [...people, ...discoveries];
const byName = new Map(allPeople.map((person) => [person.name_ja, person]));
const draft3Names = ['古川夏凪', '本田そら', '岡田梨奈', '小林蘭', '永野恵', '大竹ひとみ', '大盛真歩', '齋藤陽菜', '石綿星南', '蔵本美結', '多田京加', '吉橋柚花'];
const finalCast = [
  ['大盛真歩', null, 'ドラフト 3期'], ['岡田奈々', 14, '14期'], ['岡部麟', null, 'チーム8'], ['小栗有以', null, 'チーム8'],
  ['加藤玲奈', 10, '10期'], ['行天優莉奈', null, 'チーム8'], ['久保怜音', null, 'ドラフト 2期'], ['倉野尾成美', null, 'チーム8'],
  ['下尾みう', null, 'チーム8'], ['谷口めぐ', 15, '15期'], ['千葉恵里', null, 'ドラフト 2期'], ['西川怜', null, 'ドラフト 2期'],
  ['本田仁美', null, 'チーム8'], ['武藤十夢', 12, '12期'], ['村山彩希', 13, '13期'], ['山内瑞葵', 16, '16期'],
];
const confirmedActual = new Set(['久保怜音', '小栗有以', '本田仁美', '岡田奈々']);
const afterpartyCast = [
  ['大盛真歩', null, 'ドラフト 3期'], ['久保怜音', null, 'ドラフト 2期'], ['行天優莉奈', null, 'チーム8'], ['谷口めぐ', 15, '15期'],
  ['千葉恵里', null, 'ドラフト 2期'], ['西川怜', null, 'ドラフト 2期'], ['武藤十夢', 12, '12期'], ['山内瑞葵', 16, '16期'],
];
const memberRows = [];
for (const [name] of draft3Names.map((name) => [name])) {
  const person = byName.get(name);
  if (!person) throw new Error(`H208 cannot resolve D3 source name: ${name}`);
  memberRows.push({
    id: `akb15-member-h208-draft3-magazine-${person.id.split(':')[1] ?? 'candidate'}-20210531`, generation: null, cohort: 'ドラフト 3期', member_id: person.id, member_name_ja: name,
    event_date: '2021-05-31', announcement_date: '2021-05-25', known_since: '2021-05-25', kind: 'official_draft3_magazine_feature_schedule_candidate', topic_group: 'akb48_2021_draft3_big_one_girls_shared_magazine_feature',
    related_event_id: 'akb-2021-akb-draft3-big-one-girls-magazine-notice-2021-05-25', related_event_ids: ['akb-2021-akb-draft3-big-one-girls-magazine-notice-2021-05-25'],
    source_ids: ['AKB15-S1172'], claim_ids: ['AKB15-C1166'], verification_status: 'Official notice lists this member in the ドラフト3期 magazine feature schedule; issue publication and individual article content were not inspected.',
    content_sensitivity: 'public_member_cohort_and_scheduled_work_metadata', member_year_counted: false,
    participation_role: 'Named within the cohort-level scheduled magazine feature; no individual page, quote, purchase, or reading is asserted.',
    playability: 'research_only; scheduled public work is a candidate, not a verified character encounter or completed member activity slice', research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Official announcement 2021-05-25 for an issue scheduled 2021-05-31; issue content not independently inspected.',
    scope_note: 'Keep the source-era identity in the shared ドラフト3期 path. Do not infer a formal join date, departure date, continuous service, or player readership.',
  });
}

for (const [name, generation, cohort] of finalCast) {
  const person = byName.get(name);
  if (!person) throw new Error(`H208 cannot resolve final cast name: ${name}`);
  const actual = confirmedActual.has(name);
  memberRows.push({
    id: `akb15-member-h208-main-cast-${person.id.split(':')[1]}-20210627`, generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: '2021-06-27', announcement_date: '2021-06-20', known_since: actual ? '2021-06-27' : '2021-06-20', kind: actual ? '2021_asia_festival_named_completed_public_activity' : '2021_asia_festival_final_scheduled_cast_candidate',
    topic_group: 'akb48_2021_asia_festival_online_shared_akb_cast_and_cross_group_show', related_event_id: 'akb-2021-asia-festival-online-main-stage-2021-06-27',
    related_event_ids: ['akb-2021-asia-festival-lineup-change-2021-06-20', 'akb-2021-asia-festival-online-main-stage-2021-06-27'],
    source_ids: actual ? ['AKB15-S1166', 'AKB15-S1170'] : ['AKB15-S1166'], claim_ids: actual ? ['AKB15-C1165', 'AKB15-C1161'] : ['AKB15-C1165'],
    verification_status: actual ? 'Final official roster plus contemporaneous named public remarks supports a 2021-06-27 AKB48 activity slice for this member only.' : 'Official final scheduled roster names this member, but available completion reports do not individually confirm this member’s stage presence; do not count a member-year yet.',
    content_sensitivity: 'public_group_performance_roster_metadata', member_year_counted: actual,
    participation_role: actual ? 'Contemporaneous article names a public statement at the event; no full-set personal role or player interaction is inferred.' : 'Listed in the official final schedule; individual completion remains unconfirmed.',
    playability: 'research_only; no character awareness, ticket, stream, attendance, or member preference is inferred', research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: actual ? '2021-06-27 completed-event public statement in same-day report.' : 'Final official cast notice for the scheduled 2021-06-27 event; no post-event individual attendance proof located.',
    scope_note: actual ? 'Date-specific activity only; no formal accession, departure, or continuous 2021 membership interval is inferred.' : 'Preserve as a scheduled candidate only; do not add a verified 2021 member-year slice without named completion evidence.',
  });
}

for (const [name, generation, cohort] of afterpartyCast) {
  const person = byName.get(name);
  if (!person) throw new Error(`H208 cannot resolve afterparty name: ${name}`);
  memberRows.push({
    id: `akb15-member-h208-afterparty-${person.id.split(':')[1]}-20210628`, generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: '2021-06-28', announcement_date: '2021-06-18', known_since: '2021-06-18', kind: '2021_asia_festival_afterparty_scheduled_member_candidate',
    topic_group: 'akb48_2021_asia_festival_afterparty_scheduled_small_room_talk', related_event_id: 'akb-2021-asia-festival-online-afterparty-2021-06-28',
    related_event_ids: ['akb-2021-asia-festival-online-afterparty-2021-06-28'], source_ids: ['AKB15-S1169'], claim_ids: ['AKB15-C1164'],
    verification_status: 'Official afterparty notice lists the member in a scheduled room; individual attendance and room outcome were not independently verified.',
    content_sensitivity: 'public_scheduled_small_group_online_event', member_year_counted: false,
    participation_role: 'Named for an announced online room; no fan selection, message, or private attention is inferred.',
    playability: 'research_only; no lottery win, regional eligibility, or participant slot is assumed', research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Official room schedule announced 2021-06-18 for 2021-06-28; individual completion not verified.',
    scope_note: 'Keep this separate from the main-stage roster; the 10-person room cap is not a member-to-player relationship guarantee.',
  });
}

const statements = [
  ['久保怜音', null, 'ドラフト 2期', 'akb48_2021_asia_festival_kubo_public_reflection_teamtp', 'public_reflection_previous_cross_group_acquaintanceship', 'Her contemporaneous remark recalled becoming friendly with Team TP members through an earlier festival and expressed happiness about performing together again.'],
  ['小栗有以', null, 'チーム8', 'akb48_2021_asia_festival_oguri_public_cultural_exchange_statement', 'public_statement_cultural_exchange_theme', 'Her public comment described the event as cultural exchange and expressed a wish for the groups to spend time together.'],
  ['本田仁美', null, 'チーム8', 'akb48_2021_asia_festival_honda_public_international_work_reflection', 'public_statement_overseas_work_and_group_performance', 'Her public comment connected her overseas work experience with the chance to perform alongside sister groups.'],
  ['岡田奈々', 14, '14期', 'akb48_2021_asia_festival_okada_public_closing_address', 'public_closing_address_after_roster_change', 'Same-day reporting says she gave the closing address in place of the absent group general manager; paraphrased as public stage work, not a personal message.'],
];
for (const [name, generation, cohort, topic, kind, role] of statements) {
  const person = byName.get(name);
  if (!person) throw new Error(`H208 cannot resolve public statement name: ${name}`);
  memberRows.push({
    id: `akb15-member-h208-public-statement-${person.id.split(':')[1]}-${name === '岡田奈々' ? 'closing' : 'remarks'}-20210627`, generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: '2021-06-27', announcement_date: null, known_since: '2021-06-27', kind, topic_group: topic,
    related_event_id: 'akb-2021-asia-festival-online-main-stage-2021-06-27', related_event_ids: ['akb-2021-asia-festival-online-main-stage-2021-06-27'],
    source_ids: ['AKB15-S1170'], claim_ids: ['AKB15-C1161'],
    verification_status: 'Same-day media report attributes this public statement to the named member; paraphrase only and no private/player-directed meaning is inferred.',
    content_sensitivity: 'public_member_statement_metadata', member_year_counted: true,
    participation_role: role, playability: 'research_only; no fictional member-to-player dialogue or personal affection is created', research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Public statement reported on 2021-06-27 at the completed main event.',
    scope_note: 'One dated public-work topic. The paraphrase is not presented as an exact quotation or universal member/fan sentiment.',
  });
}

if (memberRows.length !== 40 || new Set(memberRows.map((row) => row.id)).size !== memberRows.length) {
  throw new Error(`H208 expected 40 unique member candidate rows; found ${memberRows.length}`);
}
for (const name of confirmedActual) {
  const person = byName.get(name);
  if (!person) throw new Error(`H208 confirmed member missing from shared identity table: ${name}`);
  person.membership_years_verified ??= [];
  person.membership_intervals_verified ??= [];
  if (!person.membership_years_verified.includes(2021)) {
    person.membership_years_verified.push(2021);
    person.membership_years_verified.sort((a, b) => a - b);
    person.membership_intervals_verified.push({
      valid_from: null, valid_to: null, activity_presence_at: '2021-06-27',
      interval_type: 'date-specific public AKB48 Asia Festival activity supported by same-day named report; no continuous membership interval inferred',
      source_ids: ['AKB15-S1166', 'AKB15-S1170'],
      verification_status: 'Official final roster and same-day report naming this member’s public remarks support one event-date activity slice only.',
      scope: 'This event-date slice does not establish formal accession, departure, or activity on any other date in 2021.',
    });
  }
}

const matrixRow = {
  id: 'H208', subject: '2021 ONLINE Asia Festival：直播／回看、多地平台、Team TP取消與延後互動', year_range: '2021',
  claim_ids: claimRows.map((row) => row.id), claim_source: paths.claims,
  research_status: 'official event/ticket pages and Team TP cancellation notice; same-day event report plus a second regional recap with unresolved 140/approx.150 totals; final cast changes, online promotion results, and 12-person D3 magazine notice; ticket-provider access and player-specific use remain unknown',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep 2021-06-27 Tokyo time, the eight-group hybrid announcement, all local-currency package tiers, live-only versus 7/14-day archive windows, overseas physical-shipping restriction, ZAIKO-only Emoris, organizer-claimed XR availability, and bilibili “planned” label distinct. Record Team TP’s 06-26 local cancellation/refund separately from the unaffected 06-27 online event. Preserve BNK48’s official points result and next-host/song rights without converting points into fans. Distinguish Nikkan Sports 140 from X-Bomber approximate 150; only four AKB members have same-day named event statements, while the other 12 final cast names and eight afterparty names remain scheduled candidates. Add the 12 named ドラフト3期 magazine candidates to the shared cohort path, but do not count the issue or scheduled afterparty as individual completed attendance. The only new 2021 activity slices are the four members named in same-day report; their public remarks are paraphrased. No player platform access, purchase, lottery, viewing, travel, or refund is inferred. All content research-only; do not modify runtime, save/replay compatibility, or frozen v0.11.',
  evidence: [
    ...sourceRows.map((row) => `${paths.sources}#${row.id}`),
    ...claimRows.map((row) => `${paths.claims}#${row.id}`),
    ...eventRows.map((row) => `${paths.events}#${row.id}`),
    ...memberRows.map((row) => `${paths.memberEvents}#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Ten sources, twelve claims, eight event records, and forty member topic candidates; twelve D3 magazine names and the remaining scheduled AKB cast/afterparty names are not promoted to completed individual event years. Four newly sourced 2021 date-only member activity slices, full denominator unknown. Not playable or browser-tested.',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...eventRows);
memberEvents.push(...memberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.people, people);
write(paths.discoveries, discoveries);
write(paths.matrix, matrix);

console.log(JSON.stringify({ batch: 'H208', added: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, memberCandidates: memberRows.length, discoveryCandidates: addDiscoveries.length, verifiedNewMemberYears: [...confirmedActual] }, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, discoveries: discoveries.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap } }, null, 2));
