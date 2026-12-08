import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const reportPath = 'docs/research/akb-2015-41st-halloween-night-community-campaign-h202.md';
const summaryPath = 'output/r15-h202-apply-summary.json';

const sourceIds = Array.from({ length: 19 }, (_, i) => `AKB15-S${1083 + i}`);
const claimIds = Array.from({ length: 13 }, (_, i) => `AKB15-C${1083 + i}`);
const eventIds = [
  'akb-2015-41st-halloween-night-first-performance-the-music-day-2015-07-04',
  'akb-2015-41st-halloween-night-official-release-2015-08-26',
  'akb-2015-41st-halloween-night-staff-performance-makuhari-2015-08-09',
  'akb-2015-41st-halloween-night-samantha-staff-version-2015-08-26',
  'akb-2015-41st-halloween-night-cyberagent-staff-version-2015-08-28',
  'akb-2015-41st-halloween-night-tos-oita-staff-version-2015-09-27',
  'akb-2015-41st-halloween-night-kushiro-zoo-community-video-2015-10-25',
  'akb-2015-41st-halloween-night-puro-halloween-performance-2015-10-26',
  'akb-2015-41st-halloween-night-osaka-handshake-signing-schedule-2015-09-26',
  'akb-2015-41st-halloween-night-nippon-budokan-halloween-live-2015-10-31',
  'akb-2015-41st-halloween-night-al-plaza-ami-community-video-2015-11-03',
  'akb-2015-41st-halloween-night-sapporo-open-stage-scheduled-2015-11-07',
  'akb-2015-41st-halloween-night-oricon-opening-and-weekly-chart-2015-09-01',
  'akb-2015-41st-halloween-night-oricon-annual-chart-2015-12-23',
  'akb-2015-41st-halloween-night-riaj-august-certification-2015-10',
];
const baseline = { sources: 1082, claims: 1082, events: 893, memberEvents: 3372, matrixRows: 202, matrixChecks: 201 };
if (existsSync(resolve(root, summaryPath)) || sources.length !== baseline.sources || claims.length !== baseline.claims ||
    events.length !== baseline.events || memberEvents.length !== baseline.memberEvents || matrix.rows.length !== baseline.matrixRows ||
    matrix.counts.checks !== baseline.matrixChecks || matrix.rows.some((row) => row.id === 'H202') ||
    sourceIds.some((id) => sources.some((row) => row.id === id)) || claimIds.some((id) => claims.some((row) => row.id === id)) ||
    eventIds.some((id) => events.some((row) => row.id === id)) || !matrix.rows.some((row) => row.id === 'H201') ||
    validation.passed !== 201 || validation.failed !== 0 || coverage.counts.known_verified_member_year_records !== 912 ||
    coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H202 baseline guard failed; no data was changed. Re-audit current state before proceeding.');
}

const report = `# H202｜2015年41st《ハロウィン・ナイト》：選挙後の披露、地方の踊り、季節活動と玩家可及性

**研究日期：2026-10-29｜事件範圍：2015-07-04—2015-12-23｜狀態：研究資料候選，尚未接入遊戲。**

## 歷史骨架：選舉結果變成一首歌，未必變成每位玩家的年度盛事

2015年7月4日，AKB48在日本テレビ音樂特番《THE MUSIC DAY 音楽は太陽だ。》首次公開演出《ハロウィン・ナイト》。ORICON將它稱為第41張單曲，報道指第7回選抜総選挙第一名指原莉乃擔任Center；此前的選舉結果與票數已在既有H201之前研究收錄，本批只連接作品線，不重做結果。指原勝選不表示玩家曾投票、認出她、看過節目或自動成為她的推し。

AKB48官方唱片目錄列發售日為2015年8月26日。這是一張以萬聖節為主題的舞曲／服裝視覺企劃，但「全國都在跳」或「每個人都因為選舉認識Center」沒有可靠調查支持，不能當作世界規則。

## 從握手會場到工作場所與地方社區

8月9日幕張握手活動中，工作人員版已先公開演出；AKB官方影片於8月18日上架，介紹16名工作人員與2名Under Girls加入表演。其後官方頻道陸續上載サマンサタバサ、CyberAgent、テレビ大分（TOS）工作人員版本。這些是不同機構的公開影音，不能推出每位員工是粉絲、每個職場均辦舞蹈活動或玩家同事必然參加。

地方版令歌曲離開主舞台：北海道釧路市動物園迎來40週年，有志者組成製作委員會製作支持釧路市及動物園的影片；福井縣アル・プラザ アミ的版本則由店員穿服裝與地方顧客共舞，影片中也有平和堂角色「はとっぴー」。這些各自有地點與合作脈絡，不能合併成一場全國活動。

日期保留一處官方資料差異：Sanrio Entertainment 10月20日公告預告10月26日活動；《ザテレビジョン》10月26日現場報道也寫10月26日，並列出8位成員、報稱約1,600名到場及舞蹈教學；AKB官方影片10月27日上載，說明欄卻寫「10/25に行われた」。本批依同期現場報道記錄10月26日舉行，同時把官方影片一天差異留在來源註記；1,600是報道數字，並非售票或人頭核算。Sanrio公告列明一般遊客可憑樂園護照入場、混雜時未必看得見活動，非傳媒不得拍攝／錄音，故「到樂園」不等於「看清舞台」或「拍到成員」。

## 幾種不同的秋日參與門檻

- **9月26–27日大阪劇場盤握手／大簽名會**：官方列明參加券所屬日期與成員部次；入場有手提行李檢查及金屬探測，使用簽名抽選券要在指定時段抽選。中籤才簽名；未中籤仍可按規則握手。公告沒有證明玩家買到券、獲批假期、到場或當日每位成員均出席。
- **10月31日日本武道館「日テレ HALLOWEEN LIVE 2015」昼ハロウィン**：官方售票公告列指定席與仮装親子席，普通入場抽選不保證中選，仮裝不是強制。ORICON賽後報道記錄AKB48與HKT48聯合演出；高橋みなみ以「きゃりーみなみな」造型演出「ファッションモンスター」，屬她當日的公開舞台工作，不是對玩家的私人互動。
- **11月7日札幌全國握手會**：官方預告稱「ライブ」及ステージイベント可免費觀賞，握手仍需初回限定盤的活動券。11月5日再公告團體攝影與囲み取材場次，每組上限100人；當天照相、錄影和錄音許可只限該指定環節。這是活動公告與規則；本批未找到完場記錄，故只標為scheduled，不說它必定按表舉行或玩家到場。

## 數字只是媒體窗口，不是人氣或唯一粉絲數

ORICON同期報道《ハロウィン・ナイト》發售首日店着估算1,187,633枚；MANTAN轉述ORICON週榜約127.8萬枚。ORICON年榜另列2015年推定累積1,328,411枚；RIAJ的2015年8月認證表則把歌曲列為「ミリオン」。店着估算、週榜／年榜推定銷量和RIAJ淨出貨門檻是不同統計，不能加總，也不代表獨立買家、投票人、活動觀眾或全球播放。

## 可做成不同人生分岔的原創遭遇（均非史實玩家案例／非已實玩）

1. **電視先披露**：2015年7月4日，學生可能在家看《THE MUSIC DAY》，服務業輪班者可能錯過直播，海外玩家則要看當時的播出渠道是否存在；可以記住舞衣、留意Center、聽朋友轉述、稍後搜尋正式影像，或完全無感。地區收視和個人收看仍須由遊戲世界的年代資料另行支撐。
2. **公司群組忽然要排舞**：玩家在網上遇到Staff Ver.後，可自己練習、問朋友要不要在萬聖節聚會跳、只轉發影片或婉拒。故事只在玩家自行投入時間、社交場合真的成立時留下記憶；不假設公司派工、人人喜歡仮裝或參與就增加成員好感。
3. **釧路的動物園影片**：生活圈在道東的角色可能因地方新聞／朋友轉貼看到動物園週年作品；外地角色可能多年後在回顧時才發現它。玩家可以關心地方動物園、多留意AKB、兩者皆否，或略過影片。官方來源沒有說影片參與者全部是AKB粉絲。
4. **親子遊樂園行程**：家長帶孩子去ピューロランド，可能在混雜人群中聽到舞曲但看不到表演；是否專程搭車、是否入園、是否只看旁邊的Sanrio活動都按家庭預算和時間決定。非傳媒不可拍攝；不讓玩家上傳禁拍影像。
5. **簽名抽選的現實感**：大阪有券、能請假且交通可行的角色，仍要在現場抽籤才知道能否簽名。可以把券用於握手、接受未中籤、因班表選另一天，或不買CD。沒有實證中選率時，遊戲不寫百分比。
6. **平日夜武道館**：角色考慮票價、東京交通、仮装準備和翌日上班，亦可選非仮装指定席；申請後可能中或不中，另有在家看後續報道的路線。高橋みなみ當天造型可以成為玩家回憶，但不把造型變成成員真實私人性格。
7. **札幌免費舞台／付費握手分開**：附近居民可以考慮只看免費舞台；遠方粉絲即使不用活動券，交通仍要時間與費用。免費觀賞不等於握手、攝影場名額或抽到某個成員；這批只把免費安排記為公告。
8. **地方回聲與延期記憶**：若玩家曾在本地店舖、家庭聚會或地方影片接觸這首歌，後來的萬聖節季節可喚起自己的舞步或錯過經驗；沒有建立該記憶者不會被強行彈出懷舊事件。可用幽默稱號記錄「把工作排班表當演出時間表」等玩家選擇，但不拿購買量或通宵作唯一成就。

玩家的推し變化可以受新接觸、既有興趣、朋友同行和年代可及性影響；任何「成員私人好感」均不由購買、投票、留言或到場推導。故事允許免費接觸、只聽歌、延期、錯過、無感與再回坑。以上均為設計樣例，未接runtime、存檔或replay。

## 本批範圍與缺漏

- 新增19來源、13主張、15團體事件與9筆成員公開工作候選。9列來自來源具名的ピューロランド8人及高橋みなみ武道館舞台；只對 coverage builder 已有2015核實人年計數，沒有推斷完整在籍期。地方版本的普通工作人員／顧客不建立AKB成員資料。
- History matrix新增H202為research-only，runtime狀態仍為gap；沒有修改0.11凍結、runtime、存檔或replay。
- AKB官方《ハロウィン・ナイト》特設頁目前直連404，搜尋索引仍保留部分日期與描述；已用官方影片及同期報道交叉支持可核事項，索引頁只標作目前不可直讀的定位來源。
- 札幌活動的演後完場證據、各Staff影片製作名單、不同地方電視台播出及官方影片的地域播放歷史尚未核清；維持unknown，不補造名單或參與率。

## 來源

- [AKB48官方唱片目錄：41st《ハロウィン・ナイト》各版本](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=287&po=8)
- [ORICON：2015年7月4日《THE MUSIC DAY》首次披露](https://www.oricon.co.jp/news/2055359/)
- [AKB48官方：幕張Staff Ver.](https://www.youtube.com/watch?v=r90Ur6teoRA)、[サマンサタバサ版](https://www.youtube.com/watch?v=k_NT86giFLc)、[CyberAgent版](https://www.youtube.com/watch?v=nCNI3JUEP3Y)、[テレビ大分版](https://www.youtube.com/watch?v=oEhuLA5Hz0Q)
- [AKB48官方：釧路市版](https://www.youtube.com/watch?v=rX-xerIkGBw)、[アル・プラザ アミ版](https://www.youtube.com/watch?v=HM6H4n_o1no)；[官方特設頁（目前直連404，搜尋索引可見）](https://www.akb48.co.jp/page/halloween/)
- [Sanrio Entertainment：AKB48 in Puro Halloween預告](https://prtimes.jp/main/html/rd/p/000000058.000007643.html)、[《ザテレビジョン》現場報道](https://thetv.jp/news/detail/66936/)、[AKB48官方影片](https://www.youtube.com/watch?v=wiRmzS3yNHc)
- [AKB48官方：大阪握手／大簽名會詳細規則](https://www.akb48.co.jp/news/detailpage/1011853)
- [AKB48官方：日テレ HALLOWEEN LIVE門票公告（特設頁直連不可，保留搜尋索引）](https://www.akb48.co.jp/news/detailpage/1103310)、[ORICON賽後報道](https://www.oricon.co.jp/news/2061559/full/)
- [AKB48官方：札幌活動公告](https://www.akb48.co.jp/news/detailpage/1138288)、[11月5日攝影／囲み取材規則](https://www.akb48.co.jp/news/detailpage/1197703)
- [MANTANWEB：首日及週榜報道](https://mantan-web.jp/article/20150831dog00m200051000c.html)、[ORICON：2015年年榜](https://bigiphealthcheck.oricon.co.jp/special/48546/2/)、[RIAJ《THE RECORD》2015年10月號](https://www.riaj.or.jp/riaj/open/open-record!file?fid=573)

資料僅保存metadata和自寫摘要；不鏡像歌曲、MV、照片、完整報道或演出片段。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const makeSource = (id, title, url, published_at, publication_date_status, source_level, observed_via, content_sensitivity, related_claims) => ({
  id, title, url, published_at, publication_date_status, retrieved_at: '2026-10-29', source_level,
  observed_via, content_sensitivity, rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: related_claims,
});
const newSources = [
  makeSource('AKB15-S1083', 'AKB48官方唱片目錄：41st《ハロウィン・ナイト》', 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=287&po=8', '2015-08-26', 'Current official discography identifies the historical release date; the page itself is not dated.', 'A_official_discography_catalogue', 'Lists 2015-08-26 and Type D editions, tracks, video metadata and historical listed price. The page supplies release metadata; it does not prove a particular buyer, viewing or event attendance.', 'public_release_and_product_metadata', ['AKB15-C1084']),
  makeSource('AKB15-S1084', 'ORICON同期報道：7月4日《THE MUSIC DAY》首次披露', 'https://www.oricon.co.jp/news/2055359/', '2015-07-04', 'Contemporaneous report dated 2015-07-04.', 'B_contemporaneous_report_of_first_public_performance', 'Reports the first public performance on NTV’s THE MUSIC DAY, names 指原莉乃 as center after the 7th election, and describes the Halloween costumes/disco arrangement. This proves the broadcast event, not a player’s region or reception.', 'public_song_debut_and_broadcast_exposure', ['AKB15-C1083']),
  makeSource('AKB15-S1085', 'AKB48官方YouTube：8月9日幕張Staff Ver.初披露影片', 'https://www.youtube.com/watch?v=r90Ur6teoRA', '2015-08-18', 'Official AKB48 channel metadata gives 2015-08-18 upload; description says the performance occurred at the 2015-08-09 handshake event.', 'A_official_group_video_metadata', 'The official description identifies the 8/9 Makuhari handshake stage and 16 selected AKB Group staff plus two Undergirls. It records a public group performance, not fan participation or staff private views.', 'public_group_and_staff_performance', ['AKB15-C1085']),
  makeSource('AKB15-S1086', 'AKB48官方YouTube：サマンサタバサグループStaff Ver.', 'https://www.youtube.com/watch?v=k_NT86giFLc', '2015-08-26', 'Official AKB48 channel metadata gives 2015-08-26 upload date.', 'A_official_group_video_metadata', 'Official video is a Samantha Thavasa Group staff version and describes costume/dance promotion. No employee names, employment roles, or individual fan identity is inferred.', 'public_staff_video', ['AKB15-C1085']),
  makeSource('AKB15-S1087', 'AKB48官方YouTube：サイバーエージェントグループStaff Ver.', 'https://www.youtube.com/watch?v=nCNI3JUEP3Y', '2015-08-28', 'Official AKB48 channel metadata gives 2015-08-28 upload date.', 'A_official_group_video_metadata', 'Official video features a CyberAgent Group staff version, with a 755-related special guest as described in the upload. No private fan status or audience denominator is inferred.', 'public_staff_video', ['AKB15-C1085']),
  makeSource('AKB15-S1088', 'AKB48官方YouTube：テレビ大分Staff Ver.', 'https://www.youtube.com/watch?v=oEhuLA5Hz0Q', '2015-09-27', 'Official AKB48 channel metadata gives 2015-09-27 upload date.', 'A_official_group_video_metadata', 'The official title identifies TOS (テレビ大分); the archived AKB special-page index describes the station’s 45th-anniversary public-relations tie-in. This supports one local broadcaster version, not full regional carriage.', 'public_local_broadcaster_staff_video', ['AKB15-C1085']),
  makeSource('AKB15-S1089', 'AKB48官方YouTube：北海道釧路市Ver.', 'https://www.youtube.com/watch?v=rX-xerIkGBw', '2015-10-25', 'Official YouTube metadata gives 2015-10-25; the AKB48 archive page index dates the item 2015-10-26. Preserve the one-day difference.', 'A_official_group_video_and_local_committee_description', 'The official video description says volunteers formed a production committee around Kushiro Zoo’s 40th anniversary to support Kushiro City and the zoo; this is a local civic project, not proof every participant was an AKB fan.', 'public_local_civic_video', ['AKB15-C1086']),
  makeSource('AKB15-S1090', 'AKB48官方《ハロウィン・ナイト》特設頁索引（目前直連404）', 'https://www.akb48.co.jp/page/halloween/', null, 'Search-indexed official page sections retain dates/titles; direct retrieval returned 404 on 2026-10-29. Used as a locator and checked against official videos or contemporaneous reports where possible.', 'A_official_archived_page_search_index_only', 'The current page is inaccessible directly. Index text lists the Staff, TOS, Kushiro, Puro Halloween and Al Plaza items with descriptions. No claim relies on an inaccessible detail not cross-supported by an official video or dated report.', 'archival_page_locator_not_directly_retrievable', ['AKB15-C1085','AKB15-C1086','AKB15-C1087']),
  makeSource('AKB15-S1091', 'AKB48官方YouTube：アル・プラザ アミVer.', 'https://www.youtube.com/watch?v=HM6H4n_o1no', '2015-11-03', 'Official AKB48 channel metadata gives 2015-11-03 upload date.', 'A_official_group_video_and_retail_partner_description', 'Official description identifies Al Plaza Ami shop staff, local customers and Heiwado mascot はとっぴー in a costumed dance; no total participant count or local-fan identity is inferred.', 'public_retail_and_community_video', ['AKB15-C1086']),
  makeSource('AKB15-S1092', 'Sanrio Entertainment官方：AKB48 in Puro Halloween活動公告', 'https://prtimes.jp/main/html/rd/p/000000058.000007643.html', '2015-10-20', 'Dated company press release published 2015-10-20; planned event time is 2015-10-26 11:20–11:35.', 'A_partner_organization_contemporaneous_event_notice', 'Announces an 8-member planned appearance, Hello Kitty characters, song performance, limited goods and passport access. It warns that congestion may prevent viewing and non-media photography/recording is prohibited; this is an advance plan, not attendee evidence.', 'public_partner_event_access_notice', ['AKB15-C1087']),
  makeSource('AKB15-S1093', '《ザテレビジョン》同期報道：ピューロランド實際活動與8人名單', 'https://thetv.jp/news/detail/66936/', '2015-10-26', 'Contemporaneous event report dated 2015-10-26, 17:12.', 'B_contemporaneous_named_event_report', 'Reports the event held on 10/26, lists 指原莉乃、横山由依、小嶋真子、岡田奈々、大森美優、大和田南那、川本紗矢、西野未姫, and estimates about 1,600 visitors. Describes dance teaching and a short performance; the crowd figure is attributed to the report, not a ticket count.', 'public_member_performance_and_media_report', ['AKB15-C1087']),
  makeSource('AKB15-S1094', 'AKB48官方：大阪9月26–27日大握手會／大簽名會規則', 'https://www.akb48.co.jp/news/detailpage/1011853', '2015-09-25', 'Dated official event details published 2015-09-25 for 2015-09-26 and 2015-09-27.', 'A_official_contemporaneous_event_access_rules', 'Specifies Intex Osaka hours, date-valid ticket entry, member time slots, security screening, no re-entry after leaving, and a same-day signing lottery; a signature was not guaranteed. Announcement and rules do not prove an individual attended or received a sign.', 'public_ticket_security_and_lottery_rules', ['AKB15-C1090']),
  makeSource('AKB15-S1095', 'AKB48官方：日テレ HALLOWEEN LIVE昼場門票與仮装親子席公告', 'https://www.akb48.co.jp/news/detailpage/1103310', '2015-10-15', 'Search-indexed official notice dated 2015-10-15; direct page retrieval returned 404 on 2026-10-29.', 'A_official_event_notice_search_index_only', 'Indexed notice names the 10/31 Nippon Budokan daytime show and AKB48/HKT48 cast; reports indicate general and parent-child costume ticket categories, lottery timing, and that costume was not mandatory. Treated as an advance sale notice; ticket access is not inferred.', 'public_live_ticket_and_costume_notice', ['AKB15-C1088']),
  makeSource('AKB15-S1096', 'ORICON現場報道：武道館HALLOWEEN LIVE与高橋みなみ舞台', 'https://www.oricon.co.jp/news/2061559/full/', '2015-10-31', 'Contemporaneous report dated 2015-10-31 21:15.', 'B_contemporaneous_named_live_event_report', 'Reports the AKB48/HKT48 daytime joint live at Nippon Budokan. Describes 高橋みなみ’s Kyary Pamyu Pamyu costume and performance of「ファッションモンスター」; the story does not imply any private interaction with fans.', 'public_live_performance_and_attributed_stage_identity', ['AKB15-C1089']),
  makeSource('AKB15-S1097', 'AKB48官方：札幌11月7日全國握手會預告', 'https://www.akb48.co.jp/news/detailpage/1138288', '2015-10-23', 'Dated official advance notice published 2015-10-23 for 2015-11-07; current direct page availability was not stable.', 'A_official_regional_event_notice_search_index', 'States that the Sapporo live and stage events could be viewed free without an event ticket while handshake access required a ticket from qualifying first-press discs. This is an access announcement, not evidence of completion or player travel.', 'public_regional_event_access_rules', ['AKB15-C1091']),
  makeSource('AKB15-S1098', 'AKB48官方：札幌團體攝影／圍訪場次規則', 'https://www.akb48.co.jp/news/detailpage/1197703', '2015-11-05', 'Dated official detailed notice published 2015-11-05 for event scheduled 2015-11-07; page reviewed directly.', 'A_official_contemporaneous_event_schedule_and_rules', 'Lists scheduled Sapporo event members/lanes and a group photo-and-press session format (1 minute photo, 5 minute questions, roughly 15 minute Nem Television section; up to 100 persons). Photography/recording is allowed only inside that named session. Schedule changes and attendance remain unknown.', 'public_regional_event_schedule_and_limited_capture_rules', ['AKB15-C1092']),
  makeSource('AKB15-S1099', 'MANTANWEB：首日及首週ORICON報道', 'https://mantan-web.jp/article/20150831dog00m200051000c.html', '2015-09-01', 'Contemporaneous chart report published 2015-09-01; refers to the weekly chart dated 2015-09-07.', 'B_contemporaneous_report_attributing_chart_figures_to_ORICON', 'Reports approximately 1.188 million first-day copies and approximately 1.278 million first-week copies, placing the single first on the weekly chart. Figures are copies in distinct chart windows, not unique buyers or fans.', 'public_chart_measurements', ['AKB15-C1093']),
  makeSource('AKB15-S1100', 'ORICON：2015年度單曲年榜', 'https://bigiphealthcheck.oricon.co.jp/special/48546/2/', '2015-12-23', 'ORICON annual ranking published 2015-12-23 and updated 2015-12-28.', 'B_primary_annual_chart_report', 'Lists「ハロウィン・ナイト」with estimated cumulative annual chart sales of 1,328,411 and release date 2015-08-26. Annual chart copies are not RIAJ shipments, unique customers, or attendees.', 'public_annual_chart_measurement', ['AKB15-C1094']),
  makeSource('AKB15-S1101', 'RIAJ《THE RECORD》2015年10月號：8月度Gold Disc認證', 'https://www.riaj.or.jp/riaj/open/open-record!file?fid=573', '2015-10', 'RIAJ issue dated 2015-10; its certification table is explicitly for 2015-08.', 'A_industry_association_certification_bulletin', 'Lists「ハロウィン・ナイト」as Million in the 2015 August certification table. This is a certification category, not exact ORICON sales or a count of people.', 'industry_certification_metadata', ['AKB15-C1095']),
];

const makeClaim = (id, claim, source_ids, event_date, known_since, verification_status, claim_type, module) => ({
  id, claim, source_ids: [...new Set(source_ids)], event_date, known_since,
  date_precision: 'As stated by the cited source; source disagreement, publication date and player exposure are kept separate.',
  verification_status, claim_type, module, sensitivity: 'public song, event access, local participation, member stage work or chart history',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
});
const newClaims = [
  makeClaim('AKB15-C1083', 'ORICON報道指2015-07-04《THE MUSIC DAY 音楽は太陽だ。》首次公開演出《ハロウィン・ナイト》，並稱AKB48第7回選抜総選挙第一名指原莉乃擔任Center。第7回選舉完整結果沿用既有事件，本批只建立作品接續關係；不推定角色看過節目或曾投票。', ['AKB15-S1084','AKB15-S80'], '2015-07-04', '2015-07-04', 'contemporaneous_report_linked_to_existing_official_election_result', '2015_41ST_FIRST_PUBLIC_PERFORMANCE_AND_ELECTION_LINK', 'Scheduled broadcast is not universal reception; the election record remains an earlier source-backed event.'),
  makeClaim('AKB15-C1084', 'AKB48官方唱片目錄列《ハロウィン・ナイト》於2015-08-26發售，標作41st single，並列Type D曲目與Music Video metadata。商品目錄不證明購買、抽票或觀看。', ['AKB15-S1083'], '2015-08-26', '2015-08-26', 'verified_official_discography', '2015_41ST_OFFICIAL_RELEASE', 'Release facts and product metadata only.'),
  makeClaim('AKB15-C1085', 'AKB48官方頻道記錄8月9日幕張握手活動中的「ハロウィン・ナイト STAFF Ver.」表演，8月18日上載；說明列16名AKB48 Group工作人員和2名Under Girls。其後官方頻道於8月26、28日上載サマンサタバサ及CyberAgent工作人員版本，9月27日上載テレビ大分版本。這是公開影片序列，不代表每名員工是粉絲或每間職場都有參加。', ['AKB15-S1085','AKB15-S1086','AKB15-S1087','AKB15-S1088','AKB15-S1090'], '2015-08-09/2015-09-27', '2015-08-18', 'official_channel_video_metadata_and_indexed_archive_cross_checked', '2015_41ST_STAFF_VERSION_VIDEO_SERIES', 'Separate the actual August 9 stage from later uploads and fictional workplace participation.'),
  makeClaim('AKB15-C1086', 'AKB官方上載的釧路市版影片說明，釧路市動物園40週年時由有志者成立製作委員會，製作支持釧路市與動物園的影片；上載metadata為10月25日、AKB特設頁索引標為10月26日。アル・プラザ アミ版於11月3日上載，描述店員與地方顧客穿仮装共舞，並有「はとっぴー」出場。這是兩個分開的地域合作，不是全國同一場活動。', ['AKB15-S1089','AKB15-S1090','AKB15-S1091'], '2015-10-25/2015-11-03', '2015-10-25', 'official_local_video_metadata_with_one_day_archive_date_difference', '2015_41ST_LOCAL_CIVIC_AND_RETAIL_VERSIONS', 'No participant total, fan status or other local campaigns are inferred.'),
  makeClaim('AKB15-C1087', 'Sanrio Entertainment於10月20日公告，10月26日11:20–11:35安排AKB48八人於サンリオピューロランド演出；《ザテレビジョン》10月26日現場報道列出指原莉乃、横山由依、小嶋真子、岡田奈々、大森美優、大和田南那、川本紗矢、西野未姫及約1,600名來場者。AKB官方10月27日影片說明卻寫10月25日舉行，保留一天日期異文；本批依同期現場報道採10月26日。Sanrio公告說混雜時可能看不到表演，且一般觀眾不得拍攝／錄音；入園或在場不保證視野、拍攝或玩家出席。', ['AKB15-S1092','AKB15-S1093','AKB15-S1090'], '2015-10-26', '2015-10-20', 'partner_advance_notice_and_contemporaneous_event_report; official_video_text_has_date_conflict', '2015_41ST_PURO_HALLOWEEN_PERFORMANCE', 'Actual event supported by same-day report; no individual fan attendance inferred.'),
  makeClaim('AKB15-C1088', 'AKB48官方索引列10月31日日本武道館「日テレ HALLOWEEN LIVE 2015」昼ハロウィン及AKB48/HKT48聯演，售票公告列一般指定席與仮装親子席及抽選申請；仮装非強制。公告不證明玩家申請、中選、交通或出席。', ['AKB15-S1095'], '2015-10-31', '2015-10-15', 'official_advance_event_notice_indexed; direct archive page currently unavailable', '2015_41ST_HALLOWEEN_LIVE_TICKET_ACCESS', 'Ticket categories and scheduled cast are not proof of a successful application or completed performance.'),
  makeClaim('AKB15-C1089', 'ORICON 2015-10-31報道確認AKB48與HKT48於日本武道館舉行昼公演；高橋みなみ穿着きゃりーぱみゅぱみゅ造型演出「ファッションモンスター」。這是來源報道的公共舞台內容，不是她對任何玩家的私人對話。', ['AKB15-S1096'], '2015-10-31', '2015-10-31', 'contemporaneous_report_of_completed_live_and_named_stage_work', '2015_41ST_NTV_HALLOWEEN_LIVE_COMPLETED', 'No player attendance or personal response is inferred.'),
  makeClaim('AKB15-C1090', 'AKB48官方9月25日大阪活動詳情列9月26–27日インテックス大阪劇場盤大握手會／大簽名會、開場與部次時間、指定日參加券、手荷物／金屬探測及離場後不可重入；簽名需在當日先抽選，中籤才簽。細則與預定部次不證明每位成員如期出席或玩家獲券、請假、到場、中籤。', ['AKB15-S1094'], '2015-09-26/2015-09-27', '2015-09-25', 'verified_official_detailed_access_rules; completion_and_individual_attendance_not_inferred', '2015_41ST_OSAKA_HANDSHAKE_AND_SIGNING_RULES', 'A signature lottery is not a guaranteed purchase reward; no odds are invented.'),
  makeClaim('AKB15-C1091', 'AKB48官方2015-10-23札幌公告稱11月7日真駒內全國握手會的ライブ與ステージイベント可免費觀看，不需事件參加券；握手則需合資格初回限定盤附帶活動券。這是地區活動的入口差異，不代表玩家出席或已核實完場。', ['AKB15-S1097'], '2015-11-07', '2015-10-23', 'official_regional_access_announcement_only', '2015_41ST_SAPPORO_FREE_STAGE_AND_TICKETED_HANDSHAKE', 'Free stage is distinct from handshake eligibility, travel and participation.'),
  makeClaim('AKB15-C1092', 'AKB48官方11月5日公告列札幌活動的團體攝影／囲み取材安排：一次約1分鐘拍攝、5分鐘提問及約15分鐘「ネ申テレビ」環節，每組最多100人；攝影錄音只限指定環節。這是演前時刻與規則，日期當天的實際場次及個人參加未知。', ['AKB15-S1098'], '2015-11-07', '2015-11-05', 'official_advance_schedule_and_limited_recording_rules', '2015_41ST_SAPPORO_GROUP_PHOTO_AND_PRESS_SESSION', 'Do not generalize special-session permission to the handshake venue.'),
  makeClaim('AKB15-C1093', 'MANTAN轉述ORICON報道《ハロウィン・ナイト》首日約118.8萬枚，首週約127.8萬枚並列週榜第一；兩者是不同期間的榜單枚數估算，不是獨立買家或粉絲數。', ['AKB15-S1099'], '2015-08-25/2015-09-01', '2015-09-01', 'contemporaneous_report_attributing_rounded_chart_metrics_to_ORICON', '2015_41ST_ORICON_DAILY_AND_WEEKLY_CHART', 'Use rounded figures only; distinguish chart windows and people.'),
  makeClaim('AKB15-C1094', 'ORICON 2015年12月年榜列《ハロウィン・ナイト》推定累積銷量1,328,411枚；此年榜估算不等於出貨認證、唯一消費者或演出觀眾。', ['AKB15-S1100'], '2015-12-23', '2015-12-23', 'ORICON_annual_chart_primary_report', '2015_41ST_ORICON_ANNUAL_CHART', 'Do not add annual chart estimates to first-day or RIAJ figures.'),
  makeClaim('AKB15-C1095', 'RIAJ《THE RECORD》2015年10月號的2015年8月認證表將《ハロウィン・ナイト》列為「ミリオン」。這是RIAJ認證類別，沒有提供此歌唯一買家數，也不可與ORICON估算相加。', ['AKB15-S1101','AKB15-S1082'], '2015-08', '2015-10', 'official_RIAJ_monthly_certification_with_existing_method_reference', '2015_41ST_RIAJ_AUGUST_MILLION_CERTIFICATION', 'Certification threshold differs from charted sales.'),
];
for (const source of newSources) source.claims = newClaims.filter((claim) => claim.source_ids.includes(source.id)).map((claim) => claim.id);

const makeEvent = (id, event_date, known_since, kind, source_ids, claim_ids, actual_attendance, scope_note, related_event_ids = [], member_names_ja = []) => ({
  id, generation: null, member_ids: [], member_names_ja, event_date, known_since, kind, source_ids, claim_ids,
  actual_attendance, playability: 'research_only; awareness, travel, ticket outcomes and personal response are conditional and not implemented',
  group_relation: 'A sourced public group event is optional background; member work and an individual player story are separate records.',
  related_event_ids, verification_status: 'source-backed public event, dated media item or official schedule; limitations are recorded in scope_note', scope_note,
});
const puroNames = ['指原莉乃','横山由依','小嶋真子','岡田奈々','大森美優','大和田南那','川本紗矢','西野未姫'];
const newEvents = [
  makeEvent(eventIds[0], '2015-07-04', '2015-07-04', '41st_single_first_performance_on_the_music_day', ['AKB15-S1084','AKB15-S80'], ['AKB15-C1083'], 'ORICON reports the first public performance on the television special; the previously stored June 6 official election result is linked but not duplicated.', 'Broadcast event and election result are fixed world facts; local broadcast access and the player’s attention are not known.', ['akb-2015-41st-election-final-results-2015-06-06']),
  makeEvent(eventIds[1], '2015-08-26', '2015-08-26', '41st_single_official_release', ['AKB15-S1083'], ['AKB15-C1084'], 'Official catalogue lists the release date and product metadata.', 'Do not infer a player purchase, identity as a fan, or viewing of the music video.', ['akb-2015-41st-election-final-results-2015-06-06']),
  makeEvent(eventIds[2], '2015-08-09', '2015-08-18', 'staff_version_first_performed_at_makuhari_and_video_uploaded', ['AKB15-S1085','AKB15-S1090'], ['AKB15-C1085'], 'Official upload says the staff performance occurred at the August 9 Makuhari handshake event; the video was published August 18.', 'The 16 staff and two Under Girls are a stage roster description; individual names, fan status, and the player’s attendance are not established.', ['akb-2015-40th-theater-disc-makuhari-handshake-days-scheduled-2015-08-07']),
  makeEvent(eventIds[3], '2015-08-26', '2015-08-26', 'samantha_thavasa_staff_video_published', ['AKB15-S1086','AKB15-S1090'], ['AKB15-C1085'], 'Official AKB48 channel released a Samantha Thavasa Group staff video.', 'Video release is not proof that a particular employee or fictional player danced.', []),
  makeEvent(eventIds[4], '2015-08-28', '2015-08-28', 'cyberagent_group_staff_video_published', ['AKB15-S1087','AKB15-S1090'], ['AKB15-C1085'], 'Official AKB48 channel released the CyberAgent Group staff version.', 'Keep the special video guest role separate from staff membership and player contact.', []),
  makeEvent(eventIds[5], '2015-09-27', '2015-09-27', 'oita_local_broadcaster_staff_video_published', ['AKB15-S1088','AKB15-S1090'], ['AKB15-C1085'], 'Official video is labelled TOS (テレビ大分) staff version.', 'One broadcaster’s creative video does not establish Oita-wide broadcast carriage or all employees’ views.', []),
  makeEvent(eventIds[6], '2015-10-25/2015-10-26', '2015-10-25', 'kushiro_zoo_anniversary_local_support_video_published', ['AKB15-S1089','AKB15-S1090'], ['AKB15-C1086'], 'Official YouTube metadata and the official archive index differ by one day; the video description identifies a volunteer committee supporting Kushiro City and Kushiro Zoo.', 'Keep the two publication-date records; do not infer local participant count, AKB fandom or the exact filming date.', []),
  makeEvent(eventIds[7], '2015-10-26', '2015-10-20', 'puro_halloween_live_song_and_dance', ['AKB15-S1092','AKB15-S1093','AKB15-S1090'], ['AKB15-C1087'], 'Same-day report confirms the event and names eight performers; Sanrio advance notice notes passport access and crowd-dependent viewing. Official video description conflicts on the date by one day.', 'Record 2015-10-26 from the contemporaneous event report; retain the official video text “10/25” as an unresolved source discrepancy. The about-1,600 crowd figure is attributed to the report.', [], puroNames),
  makeEvent(eventIds[8], '2015-09-26/2015-09-27', '2015-09-25', 'osaka_theater_disc_handshake_and_signing_schedule', ['AKB15-S1094'], ['AKB15-C1090'], 'Official details set the schedule and rules at Intex Osaka; these notices alone do not prove every lane operated or that the player attended.', 'A same-day draw determined signing eligibility; no odds are available. Ticket-valid dates, part times, screening and no-re-entry are relevant to work and travel constraints.', []),
  makeEvent(eventIds[9], '2015-10-31', '2015-10-31', 'nippon_budokan_halloween_daytime_joint_live_completed', ['AKB15-S1095','AKB15-S1096'], ['AKB15-C1088','AKB15-C1089'], 'ORICON reports the completed AKB48/HKT48 daytime joint live and names Takahashi Minami’s costume performance.', 'Advance lottery/ticket terms and completed stage report are distinct. Costume is optional; no player ticket or attendance is implied.', [], ['高橋みなみ']),
  makeEvent(eventIds[10], '2015-11-03', '2015-11-03', 'al_plaza_ami_retail_staff_and_customer_video_published', ['AKB15-S1091','AKB15-S1090'], ['AKB15-C1086'], 'Official video description presents a costumed dance with store staff, local customers and はとっぴー.', 'Do not merge this Fukui store video with the separate Kushiro civic project or infer the player joined.', []),
  makeEvent(eventIds[11], '2015-11-07', '2015-10-23', 'sapporo_free_stage_and_ticketed_handshake_advance_schedule', ['AKB15-S1097','AKB15-S1098'], ['AKB15-C1091','AKB15-C1092'], 'Official notices describe a planned Sapporo live/stage and handshake event; no post-event completion report was collected in this batch.', 'Free live/stage viewing and ticketed handshake are separate. The photo/press capture exception is limited to its named session.', []),
  makeEvent(eventIds[12], '2015-08-25/2015-09-01', '2015-08-26/2015-09-01', 'oricon_first_day_and_first_week_chart_reports', ['AKB15-S1099'], ['AKB15-C1093'], 'MANTAN attributes rounded first-day and first-week sales to ORICON.', 'Charted copies are not people; keep first-day and first-week windows distinct.', []),
  makeEvent(eventIds[13], '2015', '2015-12-23', 'oricon_2015_annual_single_chart', ['AKB15-S1100'], ['AKB15-C1094'], 'ORICON reports its 2015 annual ranking and estimated cumulative figure.', 'Annual ranking figures remain a chart measure and are not added to the weekly measure.', []),
  makeEvent(eventIds[14], '2015-08', '2015-10', 'riaj_august_million_certification', ['AKB15-S1101','AKB15-S1082'], ['AKB15-C1095'], 'RIAJ’s October issue lists the August 2015 Million certification category.', 'Certification category and ORICON chart estimate are separate measures.', []),
];

const membersByName = new Map(coverage.members.map((member) => [member.name_ja?.replace(/\s/g, ''), member]));
const verified2015Years = new Set(coverage.member_years.filter((row) => row.year === 2015).map((row) => row.member_id));
const memberRows = puroNames.map((name) => ({
  name, eventDate: '2015-10-26', topic: '2015_41st_puro_halloween_live_shared_public_work', event: eventIds[7],
  sources: ['AKB15-S1093'], claims: ['AKB15-C1087'], kind: '2015_41st_named_puro_halloween_live_performance_candidate',
  role: 'Named by a contemporaneous event report as one of eight performers at the Sanrio Puroland public stage; shared live event only.',
}));
memberRows.push({
  name: '高橋みなみ', eventDate: '2015-10-31', topic: '2015_41st_takahashi_minami_nippon_budokan_halloween_stage_work', event: eventIds[9],
  sources: ['AKB15-S1096'], claims: ['AKB15-C1089'], kind: '2015_41st_named_halloween_live_costume_stage_work_candidate',
  role: 'Named by a contemporaneous ORICON report for a public Halloween costume performance of「ファッションモンスター」; no private fan interaction inferred.',
});
const memberEventCandidates = memberRows.map((row) => {
  const name = row.name.replace(/\s/g, '');
  const member = membersByName.get(name) ?? null;
  const memberId = member?.id ?? null;
  const counted = typeof memberId === 'string' && memberId.startsWith('akb-person:') && verified2015Years.has(memberId);
  const cohort = member?.cohort_labels?.[0] ?? null;
  const gen = cohort?.match(/^(\d+)期$/);
  const candGen = memberId?.match(/^akb-candidate:g(\d+)-/);
  const suffix = memberId ? memberId.replace(/[^a-z0-9]+/gi, '-') : `name-${createHash('sha1').update(name, 'utf8').digest('hex').slice(0, 10)}`;
  return {
    id: `akb15-member-h202-${row.name === '高橋みなみ' ? 'takahashi-live' : 'puro-' + suffix}`,
    generation: gen ? Number(gen[1]) : candGen ? Number(candGen[1]) : null,
    cohort, member_id: memberId, member_name_ja: name, event_date: row.eventDate, announcement_date: null,
    known_since: row.eventDate, kind: row.kind, topic_group: row.topic,
    related_event_id: row.event, related_event_ids: [row.event, 'akb-2015-41st-election-final-results-2015-06-06'],
    source_ids: row.sources, claim_ids: row.claims,
    verification_status: 'source-named public performance; shared event only; no continuous membership interval inferred',
    content_sensitivity: 'public group stage performance or named individual public stage work',
    member_year_counted: counted,
    ...(counted ? {} : { member_year_count_reason: member ? 'This candidate does not have an existing verified canonical AKB48 2015 member-year; the dated appearance does not establish an interval.' : 'Name is preserved from a source only; no canonical identity mapping was found.' }),
    participation_role: row.role,
    playability: 'research_only; no player viewing, attendance, contact, member response or private relationship is implemented',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Dated public stage report; not a membership start/end date.',
    scope_note: 'One shared topic for this sourced public appearance. Never infer continuous membership, private disposition or member affection from the record.',
  };
});
if (memberEventCandidates.length !== 9 || new Set(memberEventCandidates.map((row) => row.id)).size !== 9 ||
    memberEventCandidates.some((row) => row.member_year_counted && !verified2015Years.has(row.member_id))) {
  throw new Error('H202 member candidate rows failed count or conservative member-year guard.');
}

const newMatrixRow = {
  id: 'H202', subject: '2015年41st《ハロウィン・ナイト》：選舉後披露、工作人員／地方版本、季節活動與地區參與條件', year_range: '2015',
  claim_ids: claimIds, claim_source: `${pack}/claims.json`, research_status: 'verified_official_and_contemporaneous_sources; several archived official pages are currently index-only', runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Link the July 4 first performance to the already recorded June 6 election result without duplicating results. Distinguish the August 26 single release; actual August 9 staff performance from later uploads; separate staff, Kushiro and Al Plaza videos; planned and actual Puro Halloween date sources; the optional-costume Budokan show; Osaka date/time/lottery rules; and scheduled-only Sapporo free stage versus ticketed handshake. Keep source/index availability and one-day Puro/Kushiro date conflicts explicit. Separate ORICON day/week/year estimates from RIAJ certification. Member rows require named public appearances only; no inferred fan status, private response, continuous membership, player exposure, ticket success, attendance or runtime/save/replay behavior.',
  evidence: [
    ...sourceIds.map((id) => `${pack}/sources.json#${id}`),
    ...claimIds.map((id) => `${pack}/claims.json#${id}`),
    ...eventIds.map((id) => `${pack}/events.json#${id}`),
    ...memberEventCandidates.map((row) => `${pack}/member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Nineteen sources, thirteen claims, fifteen group event rows and nine named member-work candidates. The coverage builder may count topics only within pre-existing verified 2015 member-years; no complete membership interval or playable interaction is claimed.',
};

const h201Index = matrix.rows.findIndex((row) => row.id === 'H201');
if (h201Index < 0) throw new Error('H201 matrix anchor missing.');
for (const row of [sources, claims, events, memberEvents]) {
  const expected = row === sources ? sourceIds : row === claims ? claimIds : row === events ? eventIds : memberEventCandidates.map((candidate) => candidate.id);
  const key = row === sources || row === claims || row === events ? 'id' : 'id';
  const seen = new Set(row.map((entry) => entry[key]));
  const ids = row === sources ? sourceIds : row === claims ? claimIds : row === events ? eventIds : memberEventCandidates.map((candidate) => candidate.id);
  if (ids.some((id) => seen.has(id))) throw new Error('H202 ID collision detected before insertion.');
}
sources.push(...newSources);
claims.push(...newClaims);
events.push(...newEvents);
memberEvents.push(...memberEventCandidates);
matrix.rows.splice(h201Index, 0, newMatrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
matrix.date = '2026-10-29';

writeJson(`${pack}/sources.json`, sources);
writeJson(`${pack}/claims.json`, claims);
writeJson(`${pack}/events.json`, events);
writeJson(`${pack}/member-events.json`, memberEvents);
writeJson('config/qa/history-interaction-matrix.json', matrix);
writeJson(summaryPath, {
  batch: 'H202', date: '2026-10-29', baseline,
  added: { sources: newSources.length, claims: newClaims.length, group_events: newEvents.length, member_event_candidates: memberEventCandidates.length, matrix_rows: 1, new_member_years_before_coverage_build: 0 },
  ids: { source_ids: sourceIds, claim_ids: claimIds, event_ids: eventIds, member_event_ids: memberEventCandidates.map((row) => row.id) },
  indexed_only_sources: ['AKB15-S1090','AKB15-S1095','AKB15-S1097'],
  unresolved_date_disagreements: ['AKB15-S1089 vs AKB15-S1090: Kushiro official video metadata 2015-10-25, special-page index 2015-10-26','AKB15-S1090 vs AKB15-S1092/AKB15-S1093: official Puro video text says 2015-10-25; advance notice and same-day report say 2015-10-26'],
  note: 'Research-only application. Run build-member-year-coverage and validate-r15-research before syncing documents. Runtime, save/replay and frozen 0.11 files remain untouched.',
});
console.log(JSON.stringify({ batch: 'H202', added: { sources: newSources.length, claims: newClaims.length, events: newEvents.length, member_event_candidates: memberEventCandidates.length }, totals: { sources: sources.length, claims: claims.length, events: events.length, member_event_candidates: memberEvents.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks } }, null, 2));
