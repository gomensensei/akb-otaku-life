import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} exists but differs; review before changing it`);
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(`${dataRoot}/sources.json`);
const claims = read(`${dataRoot}/claims.json`);
const events = read(`${dataRoot}/events.json`);
const memberEvents = read(`${dataRoot}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const batchSources = [
  {
    id: 'AKB15-S624',
    title: 'AKB48公式：『柱の会』会員様 先行抽選申込のご案内',
    url: 'https://www.akb48.co.jp/news/detailpage/3809',
    published_at: '2010-05-18',
    publication_date_status: 'The directly accessed official notice is dated 2010-05-18.',
    retrieved_at: '2026-10-27',
    source_level: 'A_primary_official_ticket_notice_directly_accessed',
    observed_via: 'Directly opened the official notice. It identifies AKB48 with SKE48 and SDN48; lists three Yoyogi shows with times, 6,800-yen designated/family seats, preschool-child exclusion, a seated-only family section, the May 21–23 advance-entry window, and the delivered-membership-card/account requirements. Application caps and winning odds are deferred to the linked ticketing page and are not inferred here.',
    content_sensitivity: 'Official ticket and eligibility terms; schedule and application are not proof of a winning ticket or attendance',
    claims: ['AKB15-C615'],
  },
  {
    id: 'AKB15-S625',
    title: 'AKB48公式：コンサート「サプライズはありません」チケット一般発売のご案内',
    url: 'https://www.akb48.co.jp/news/detailpage/3804',
    published_at: '2010-06-26',
    publication_date_status: 'The official search-indexed page is dated 2010-06-26. The current direct URL returned HTTP 404 during this research pass.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_page_search_index_capture_direct_url_404',
    observed_via: 'The official AKB48 search result exposed the page heading and body text: general sales were scheduled for June 27 at 10:00; all listed seat classes were 6,800 yen; family seats required seated viewing; side seats could have obstructed views; sales would end when the planned quantity was exhausted. A direct page request returned 404 and the web open failed, so these details are retained as a qualified official indexed capture, not a directly opened page. No actual sale completion or inventory is established.',
    content_sensitivity: 'Official indexed ticket notice with an inaccessible current page; distinguish the published sale plan from actual availability',
    claims: ['AKB15-C616'],
  },
  {
    id: 'AKB15-S626',
    title: 'MANTANWEB：AKB48：SKE、SDNと120人で「ひこうき雲」 代々木体育館ライブをBS2で放送',
    url: 'https://mantan-web.jp/article/20100710dog00m200046000c.html',
    published_at: '2010-07-10T21:00:00+09:00',
    publication_date_status: 'The directly accessed article is timestamped 2010-07-10 21:00 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_major_media_report_directly_accessed',
    observed_via: 'Directly opened the article. It names AKB48, SKE48 and SDN48, describes a 120-person 「ひこうき雲」 stage including trainees and sister-group members, and reports the planned NHK-BS2 program. Its 21:00 timestamp precedes the July 11 shows although the copy uses past tense for both dates; use it for the cross-group report and announced program only, while the later ORICON retrospective supports the completed two-day/three-show sequence.',
    content_sensitivity: 'Contemporaneous report; do not treat its early timestamp as proof the July 11 performances had already happened',
    claims: ['AKB15-C617', 'AKB15-C619'],
  },
  {
    id: 'AKB15-S627',
    title: 'ORICON：AKB48サプライズだらけのあのライブ、NHK BS2でオンエア',
    url: 'https://www.oricon.co.jp/news/79141/full/',
    published_at: '2010-08-17T18:00:00+09:00',
    publication_date_status: 'The directly accessed ORICON article is timestamped 2010-08-17 18:00 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_major_entertainment_press_directly_accessed',
    observed_via: 'Directly opened the article. It retrospectively describes AKB48’s first Yoyogi First Gymnasium concert as two days and three performances, says the NHK-BS2 edit selects from those performances, identifies the July 11 night version as the first performance of 「ヘビーローテーション」, and names August 18 as the single and broadcast date. It also describes an introductory history/team/election guide. Its response and audience language remains editorial framing, not measured consensus.',
    content_sensitivity: 'Contemporaneous retrospective and broadcast preview; a scheduled airing is not proof of an individual player viewing it',
    claims: ['AKB15-C617', 'AKB15-C618', 'AKB15-C619'],
  },
  {
    id: 'AKB15-S628',
    title: 'AKB48公式：『AKB48ライブ＠YYG』',
    url: 'https://www.akb48.co.jp/news/detailpage/5429',
    published_at: '2010-08-18',
    publication_date_status: 'The directly accessed official notice is dated 2010-08-18 and promotes the broadcast for that evening.',
    retrieved_at: '2026-10-27',
    source_level: 'A_primary_official_same_day_broadcast_notice_directly_accessed',
    observed_via: 'Directly opened the official notice. It schedules an 89-minute NHK-BS2 program for 20:00–21:29 that evening, advertises backstage footage involving 70 microphones and a stated total of 128 members, and says the program will briefly explain group history, teams and the election for viewers unfamiliar with AKB48. The notice is not an independent transmission log and cannot prove any particular household received or watched it.',
    content_sensitivity: 'Official same-day program notice; preserve its schedule as an announcement and do not infer individual reception or viewing',
    claims: ['AKB15-C618', 'AKB15-C619'],
  },
  {
    id: 'AKB15-S629',
    title: 'AKB48公式ディスコグラフィー：コンサート「サプライズはありません」DVD単品 第2公演',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=78&po=8',
    published_at: null,
    publication_date_status: 'The official catalogue page gives the product release date as 2010-10-02; page publication/announcement date is not stated.',
    retrieved_at: '2026-10-27',
    source_level: 'A_primary_official_discography_directly_accessed',
    observed_via: 'Directly opened the official catalogue item. It lists an October 2, 2010 release of the standalone second-performance DVD, 138 minutes, at 4,753 yen before tax, with one photo and one trading card. It does not establish any player purchase, remaining stock, overseas shipment or access.',
    content_sensitivity: 'Official product metadata; do not infer availability, ownership, stock or random-card odds',
    claims: ['AKB15-C620'],
  },
];

const batchClaims = [
  {
    id: 'AKB15-C615',
    claim: 'AKB48於2010-05-18公布「サプライズはありません」代々木公演的柱の会會員先行抽選：7月10日18:00、7月11日13:00及18:00三場；指定席與ファミリー席均為6,800日圓，後者須全程就座，學齡前兒童不可入場。申請期為5月21日12:00至23日18:00，只有已收到會員證者可申請並須輸入會員編號與出生日期；同一會員編號重複申請會全數取消。公告未給中選率、售票上限或玩家能否赴日。',
    source_ids: ['AKB15-S624'],
    event_date: '2010-07-10/2010-07-11',
    known_since: '2010-05-18',
    date_precision: 'The official advance notice and all three scheduled times are directly accessible; lottery outcomes and the linked application-page limits are not in the notice.',
    verification_status: 'directly_accessed_official_member_presale_notice_with_eligibility_and_three_show_schedule',
    valid_from: '2010-05-18',
    valid_to: null,
    content_sensitivity: 'Public official ticket terms; application eligibility is distinct from ticket selection and actual attendance',
    scope: 'Do not invent a selection probability, infer that every eligible member applied, or imply a card could be obtained before the stated application. The event notice excludes preschool children only; it does not establish all minor-travel rules.',
  },
  {
    id: 'AKB15-C616',
    claim: 'AKB48公式の2010-06-26一般発売案内（現在の直接URLは404だが、公式検索索引に本文が残る）は、6月27日10:00開始の同公演一般售票を告知し、指定席、ファミリー席、サイドシートを各6,800日圓と記載する。ファミリー席は着席限定、サイドシートは機材等で舞台・出演者・映像が見づらい場合があり、予定枚数終了で販売終了とされる。これは発売案内であり、完売・在庫・実際の購入を証明しない。',
    source_ids: ['AKB15-S625', 'AKB15-S624'],
    event_date: '2010-06-27',
    known_since: '2010-06-26',
    date_precision: 'June 27 at 10:00 is stated by the official search-index capture; the current original URL returned HTTP 404, and no sale-result record was retrieved.',
    verification_status: 'official_ticket_notice_search_capture_direct_page_unavailable; price_and_family_terms_corroborated_by_accessible_official_presale',
    valid_from: '2010-06-26',
    valid_to: null,
    content_sensitivity: 'Qualified official indexed notice; separate scheduled sale from actual stock or sale outcome',
    scope: 'Only use the body visible in the official indexed result. Preserve the failed direct retrieval. Never claim a specific show sold out, a player bought a ticket, or a side-seat obstruction actually affected a person.',
  },
  {
    id: 'AKB15-C617',
    claim: '「サプライズはありません」は東京・国立代々木競技場第一体育館の二日間・三公演。公式先行公告列出三個開演時間；MANTANWEB報道AKB48與SKE48、SDN48共同出演，並稱研究生及兩個姊妹團合計120人演出「ひこうき雲」。MANTAN文章時間為7月10日21:00，對7月11日使用了早於該日的過去式，因此只以ORICON 8月17日回顧確認兩日三場已完成；120人是MANTAN所述該曲人數，不當作完整總出演名單。',
    source_ids: ['AKB15-S624', 'AKB15-S626', 'AKB15-S627'],
    event_date: '2010-07-10/2010-07-11',
    known_since: '2010-07-10',
    date_precision: 'The completed two-day/three-show scope is retrospectively confirmed by ORICON; MANTAN’s 120-person song figure is retained with its own attribution.',
    verification_status: 'official_scheduled_three_shows_plus_contemporaneous_cross_group_report_and_later_completion_retrospective',
    valid_from: '2010-07-10',
    valid_to: null,
    content_sensitivity: 'Group-level stage facts; the 120-person figure is a reported song lineup, not an audited full roster',
    scope: 'MANTAN’s 120 for 「ひこうき雲」 and the official same-day backstage notice’s 128 are different reported contexts; do not reconcile or substitute either for a verified whole-event cast. No named cast or individual attendance is inferred.',
  },
  {
    id: 'AKB15-C618',
    claim: 'ORICON於2010-08-17回顧，17th單曲「ヘビーローテーション」在7月11日夜場首次披露，並將大島優子記作初次擔任Center；官方同日公告確認歌曲於8月18日發售及其初披露畫面排在當晚NHK-BS2節目。故玩家可能先在演出／延後剪輯接觸歌曲，再於發售日聽到正式單曲，但兩次接觸均非必然。',
    source_ids: ['AKB15-S627', 'AKB15-S628'],
    event_date: '2010-07-11',
    known_since: '2010-08-17',
    date_precision: 'ORICON identifies the July 11 evening performance; both the single release and the scheduled TV edit are dated August 18.',
    verification_status: 'contemporaneous_press_retrospective_and_official_same_day_notice_confirm_song_first_performance_and_release_timing',
    valid_from: '2010-07-11',
    valid_to: null,
    content_sensitivity: 'Public song and stage metadata; do not reproduce lyrics or infer a player watched either performance',
    scope: 'The first-performance report is a later preview of the official program. It does not say every show or viewer saw the same performance; do not convert the eight-day advance interval into guaranteed player awareness.',
  },
  {
    id: 'AKB15-C619',
    claim: '官方2010-08-18同日公告把「AKB48ライブ＠YYG」排為當晚NHK-BS2 20:00–21:29的89分鐘節目，並宣傳70支麥克風交接、總數128人的後台，以及給不熟悉AKB48的觀眾看的團體歷史、Team組成與選抜総選挙簡介。ORICON前日亦介紹該初學者導覽；MANTAN報道的120人只針對「ひこうき雲」舞台。官網寫的是當晚放送公告，未取得獨立播出紀錄或任何玩家收看證據。',
    source_ids: ['AKB15-S626', 'AKB15-S627', 'AKB15-S628'],
    event_date: '2010-08-18',
    known_since: '2010-07-10',
    date_precision: 'The same-day official page schedules the broadcast for 20:00–21:29; the earlier MANTAN article already reports the plan. Individual reception is unknown.',
    verification_status: 'same_day_official_broadcast_notice_and_contemporaneous_preview; actual_transmission_and_individual_viewing_not_independently_verified',
    valid_from: '2010-08-18',
    valid_to: null,
    content_sensitivity: 'Broadcast schedule and promotional contents; access depended on local reception and household circumstances not researched here',
    scope: 'Do not assume NHK-BS2 was available in every region or home, that a young viewer controlled the television, or that the programme aired unchanged. The 128 backstage total and MANTAN’s 120-person stage count have different scopes and remain unreconciled.',
  },
  {
    id: 'AKB15-C620',
    claim: 'AKB48官方唱片目錄列出「サプライズはありません」DVD單品第2公演於2010-10-02發售，長138分鐘，標示本體4,753日圓另加稅，附一張生寫真及一張交易卡。目錄只能證明商品資料與發售日，不證明玩家購買、庫存、海外寄送或隨機卡命中。',
    source_ids: ['AKB15-S629'],
    event_date: '2010-10-02',
    known_since: '2010-10-02',
    date_precision: 'The official catalogue states the product release date; original announcement/publication date is not provided.',
    verification_status: 'directly_accessed_official_catalogue_product_metadata',
    valid_from: '2010-10-02',
    valid_to: null,
    content_sensitivity: 'Official product listing; personal access and purchase are not inferred',
    scope: 'This is the standalone second-show DVD, not the full three-show archive. Do not treat the catalogue price as total player cost or infer overseas delivery, current availability, ownership, or random-card odds.',
  },
];

const concertId = 'akb-2010-yoyogi-first-arena-concert-three-shows';
const broadcastId = 'akb-2010-yoyogi-nhk-bs2-scheduled-broadcast';
const heavyRotationId = 'akb-2010-heavy-rotation-yoyogi-first-live-performance';
const dvdId = 'akb-2010-yoyogi-second-show-dvd-release';
const batchEvents = [
  {
    id: concertId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-07-10/2010-07-11',
    known_since: '2010-05-18',
    kind: 'first_yoyogi_arena_concert_two_days_three_shows_with_sister_groups',
    source_ids: ['AKB15-S624', 'AKB15-S625', 'AKB15-S626', 'AKB15-S627'],
    claim_ids: ['AKB15-C615', 'AKB15-C616', 'AKB15-C617'],
    verification_status: 'official_advance_schedule_and_ticket_terms_plus_later_completion_retrospective; MANTAN cross-group count remains attributed',
    actual_attendance: 'The concert series is confirmed by contemporaneous retrospective reporting; no individual player attendance or complete final cast is inferred.',
    playability: 'research_only; ticket eligibility, time off, travel, budget, seat constraints, delayed media and opt-out are design research, not runtime triggers or tested gameplay.',
    related_event_ids: ['akb-2010-19th-single-janken-selection-announcement-and-ono-withdrawal'],
    scope_note: 'Keep the two-day/three-show concert separate from the public janken-selection/Ono announcement sequence already recorded under H69 and AKB15-C470. Sources do not establish a full per-show lineup. The official 120-person 「ひこうき雲」 report and 128-person backstage total have distinct contexts; do not merge them.',
  },
  {
    id: heavyRotationId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-07-11',
    known_since: '2010-08-17',
    kind: 'heavy_rotation_first_live_performance_before_single_release',
    source_ids: ['AKB15-S627', 'AKB15-S628'],
    claim_ids: ['AKB15-C618'],
    verification_status: 'ORICON identifies the July 11 night version; official same-day notice confirms August 18 release and scheduled broadcast of its first-performance footage.',
    actual_attendance: 'The source identifies a performance within the reported show; no individual player attendance is established.',
    playability: 'research_only; a viewer may encounter the song on the night, in the later edit, at release, later or not at all.',
    related_event_ids: [concertId],
    scope_note: 'This is a group song-performance timeline event. No lyrics, private reaction or individual audience response is reproduced.',
  },
  {
    id: broadcastId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-08-18',
    known_since: '2010-07-10',
    kind: 'officially_announced_nhk_bs2_live_edit_and_beginner_guide',
    source_ids: ['AKB15-S626', 'AKB15-S627', 'AKB15-S628'],
    claim_ids: ['AKB15-C619'],
    verification_status: 'The event and same-day official notice schedule an NHK-BS2 broadcast; no independent transmission log or individual viewing record was retrieved.',
    actual_attendance: 'Broadcast schedule and promotional contents are sourced; player reception, household access and viewing are unknown.',
    playability: 'research_only; domestic signal, TV access, household control, schedule, work/school and prior knowledge may shape a later encounter; these conditions are not tested runtime mechanics.',
    related_event_ids: [concertId, heavyRotationId],
    scope_note: 'The programme was promoted as an edited selection from three shows and a brief introduction for unfamiliar viewers. It was not the complete concert; do not infer universal coverage or reception.',
  },
  {
    id: dvdId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-10-02',
    known_since: '2010-10-02',
    kind: 'official_second_show_dvd_product_release',
    source_ids: ['AKB15-S629'],
    claim_ids: ['AKB15-C620'],
    verification_status: 'official_discography_directly lists the standalone second-performance DVD and its release date and product metadata.',
    actual_attendance: 'The product release is documented; no player purchase or possession is inferred.',
    playability: 'research_only; optional later viewing has a sourced listed price, with stock, shipping and personal affordability unknown.',
    related_event_ids: [concertId],
    scope_note: 'Only the second-show standalone DVD is covered here, not every show or a guarantee of distribution to every region.',
  },
];

const matrixRow = {
  id: 'H112',
  subject: '2010年代々木初公演：三場票務、跨團舞台、NHK-BS2入門剪輯與DVD後看',
  year_range: '2010',
  claim_ids: batchClaims.map((row) => row.id),
  claim_source: `${dataRoot}/claims.json`,
  research_status: 'The official member presale notice directly specifies three show times, prices, family-seat restrictions, preschool exclusion and member-card eligibility. A second official general-sale page is represented by a full search-index capture because its current direct URL returns 404; actual sale outcomes remain unknown. MANTAN reports cross-group participation and a 120-person 「ひこうき雲」 stage; its timestamp predates the July 11 shows, so ORICON’s later retrospective is used for completion and the two-day/three-show scope. The song’s July 11 night first performance, August 18 NHK-BS2 beginner-oriented edit, and October 2 second-show DVD are separately dated. No final lineup or individual fan viewing is inferred.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Represent presale eligibility, a later general-sale notice, three scheduled times, prices, seat constraints, travel/time/budget, cross-group interest, the 7/11 「ヘビーローテーション」 first live performance, the planned BS2 edit with a newcomer primer, and the optional 10/2 second-show DVD as separate evidence-bound paths. Keep selection odds, general-sale outcome, complete cast, BS2 reception, household control, player attendance/viewing/purchase and cross-border access unknown. The title’s janken/Ono public announcements remain in H69/AKB15-C470 and are not counted again. Research-only; no runtime/save/replay/browser claim.',
  evidence: [
    ...batchSources.map((source) => `${dataRoot}/sources.json#${source.id}`),
    ...batchClaims.map((claim) => `${dataRoot}/claims.json#${claim.id}`),
    ...batchEvents.map((event) => `${dataRoot}/events.json#${event.id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2010-19th-single-janken-selection-announcement-and-ono-withdrawal',
    `${dataRoot}/claims.json#AKB15-C470`,
    'docs/research/akb-2010-yoyogi-first-arena-h112.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds six source records (one official ticket page retained only as an explicitly qualified search-index capture), six claims and four group events; zero new member-event rows or member-years. H69’s janken/Ono topic is cross-linked, not duplicated. All content is research-only.',
};

const reportPath = 'docs/research/akb-2010-yoyogi-first-arena-h112.md';
const report = `# 2010年「サプライズはありません」代々木公演：三場票務、跨團舞台與延後入坑（H112）

更新：2026-10-27。研究資料與下列玩家遭遇草稿均為research-only；未接runtime、未改存檔／replay，也未做browser實玩。

## 史實與來源界線

- AKB48官方於2010-05-18列出「柱の会」會員先行抽選：東京・国立代々木競技場第一体育館三場分別為7月10日18:00、7月11日13:00及18:00；指定席和ファミリー席每張6,800日圓。ファミリー席須全程坐着，學齡前兒童不能入場；只有已收到會員證者可在5月21日12:00至23日18:00申請，須用會員編號及登記生日，重複申請會全數取消。官方未在該公告提供中選率或名額。
- 2010-06-26一般售票公告在AKB官方搜尋索引仍可見：計劃6月27日10:00開售，列指定席、ファミリー席及可能視線受阻的サイドシート，皆為6,800日圓，售至配額用完。今次直接請求官方舊網址回傳HTTP 404、web open亦失敗；因此只記錄索引可讀到的公告正文，不宣稱已直接讀取原頁或知道實際售票結果。家庭席／價格亦有可直接開啟的5月官方先行頁支持。
- MANTANWEB文章標示2010-07-10 21:00 JST，報道AKB48、SKE48、SDN48同場，並稱研究生及姊妹團共120人演出「ひこうき雲」。文章在7月11日公演尚未舉行時已把7月10、11日寫成過去式，故不用該文確認次日完成。ORICON 8月17日回顧才用作確認這是AKB48首次代々木第一体育館公演、兩日三場；MANTAN的120只作該文報道的「ひこうき雲」人數，不當成完整出演名冊。
- 7月11日夜場首次現場披露「ヘビーローテーション」由ORICON的8月17日回顧列明；AKB48官方8月18日公告稱該曲當日發售，並宣傳當晚NHK-BS2節目會播出初披露畫面。發售日與現場首演日分開保存。
- 官方同日公告排定「AKB48ライブ＠YYG」於20:00–21:29播出，並宣傳70支麥克風交接、總數128人的後台，以及給不熟悉AKB48的觀眾看的團體歷史、Team編成及選抜総選挙簡介。官方公告記的是當晚放送安排；本批沒有另找到NHK播出日誌，亦沒有任何玩家收看證據。MANTAN的120人曲目人數和官方宣傳的128人後台總數口徑不同，不能硬湊成同一母數。
- AKB48官方唱片目錄列出第2公演DVD於2010-10-02發售、138分鐘，4,753日圓另加稅；它是第二場單獨影像商品，不代表三場全收。商品頁不是玩家購買、庫存或海外寄送證明。
- 「沒有驚喜」公演的猜拳選拔及小野恵令奈在公開抽籤時退出、其後宣佈夏季畢業的報道，已在H69／AKB15-C470獨立記錄。本批只把它作同一週末的時間線連結，不重複加成員事件或個人topic。

## 玩家遭遇草稿（尚未實裝）

**2010年5月，你在課後、下班後或整理舊入會信時看到三場代々木公演的公告。** 同一個週末有星期六晚場、星期日下午場和星期日晚場，想看的場次會和你的班表、考試、照顧責任、交通住宿及可用預算碰在一起。

1. **已有收到「柱の会」會員證：** 可以在5月21日至23日的先行申請期考慮登記一場。系統應按官方當年規則呈現資格與截止時間，不應自創中選率或保證拿票。你可以申請、先查清規則、或不參加。
2. **沒有先行資格／錯過申請期：** 6月26日讀到翌日一般發售公告；你可以選一場和工作／學校較相容的時段，預留6,800日圓及交通費，或保留生活預算。成功買到與否需要可追溯的當年售票結果才可模擬；目前只知官方公告的售票安排。
3. **如果你在東京近郊且時間、交通和支出許可：** 可以為一場規劃出行。ファミリー席的全程就座規則、サイドシート的視線提示會影響選擇；不參加、沒抽中、只看免費報道都可自然合流，無須用花錢證明入坑。
4. **如果你不在現場：** 8月18日的NHK-BS2節目預告把演出剪輯和AKB入門介紹放在同一節目。若玩家住處能收看BS2、家中電視可用、當晚時間合適，可能從中第一次弄清Team與總選；也可能錯過、家人轉台、已經熟悉而只等某首歌，或完全不感興趣。這些是待實裝條件，不是已知的地域接收結果。
5. **再晚一點才有時間回看：** 10月2日官方目錄列出第2公演DVD。玩家可按當時預算選擇購買／借看（借閱途徑尚無來源）／只讀曲目報道／略過；不買不扣粉絲度。商品價不含其他花費，也不代表海外玩家能買到。

這條路線可讓同一史實分別成為：老飯比較三場剪輯、新飯靠節目導覽補團體知識、SKE／SDN觀眾被跨團舞台吸引、上班族把直播改成延後回看、遠地玩家只讀報道，或一名生活忙碌的人根本沒有追這次活動。選擇只改玩家記憶與接觸，不改史實，也不預設每人粉絲度必然上升。

## 驗收界線與缺口

- 新增6來源、6主張、4團體事件；0新成員事件列、0新成員人年。小野恵令奈既有公開公告topic沿用H69，不重複；其他成員沒有可靠逐場完整cast，故不建個人名場面。
- 先行抽選勝率、每人可申請的總場數、一般售票實際售罄時間／數量、三場完整出演名單、BS2各地接收狀況、節目實際播出紀錄及海外DVD取得途徑仍未知。
- 這批未驗任何runtime、存檔、replay或玩家路線；不把research-only材料標成已可玩。

## 直接來源

- [AKB48官方：柱の会先行抽選公告](https://www.akb48.co.jp/news/detailpage/3809)
- [AKB48官方：一般售票公告（目前直接網址回傳404；本文只使用官方搜尋索引正文）](https://www.akb48.co.jp/news/detailpage/3804)
- [MANTANWEB同期報道](https://mantan-web.jp/article/20100710dog00m200046000c.html)
- [ORICON：NHK-BS2節目預告及代々木公演回顧](https://www.oricon.co.jp/news/79141/full/)
- [AKB48官方：AKB48ライブ＠YYG](https://www.akb48.co.jp/news/detailpage/5429)
- [AKB48官方唱片目錄：DVD單品第2公演](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=78&po=8)
`;

for (const row of batchSources) addExact(sources, row, 'source');
for (const row of batchClaims) addExact(claims, row, 'claim');
for (const row of batchEvents) addExact(events, row, 'event');
addExact(matrix.rows, matrixRow, 'matrix row');

if (memberEvents.some((row) => String(row.id).startsWith('akb15-member-h112-'))) {
  throw new Error('H112 is intentionally group-level; unexpected H112 member-event row exists');
}
const reportFile = resolve(root, reportPath);
try {
  const existingReport = readFileSync(reportFile, 'utf8');
  if (existingReport !== report) throw new Error('H112 report exists but differs; review before changing it');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  writeFileSync(reportFile, report, 'utf8');
}

const oldCounts = matrix.counts;
oldCounts.rows = matrix.rows.length;
oldCounts.checks = matrix.rows.filter((row) => !['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
oldCounts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
oldCounts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
oldCounts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
oldCounts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;

write(`${dataRoot}/sources.json`, sources);
write(`${dataRoot}/claims.json`, claims);
write(`${dataRoot}/events.json`, events);
write('config/qa/history-interaction-matrix.json', matrix);

console.log(JSON.stringify({
  batch: 'H112',
  sources_added: batchSources.length,
  claims_added: batchClaims.length,
  group_events_added: batchEvents.length,
  member_event_rows_added: 0,
  member_years_added: 0,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_events: memberEvents.length },
  matrix: matrix.counts,
  report: reportFile,
}, null, 2));
