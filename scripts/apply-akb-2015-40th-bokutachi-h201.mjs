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
const reportPath = 'docs/research/akb-2015-40th-bokutachi-h201.md';
const syncSummaryPath = 'output/r15-h201-sync-summary.json';

const sourceIds = Array.from({ length: 17 }, (_, i) => `AKB15-S${1066 + i}`);
const claimIds = Array.from({ length: 14 }, (_, i) => `AKB15-C${1069 + i}`);
const eventIds = [
  'akb-2015-40th-theater-disc-vote-and-handshake-rules-announced-2015-03-25',
  'akb-2015-40th-bokutachi-title-selection-and-first-performance-2015-03-26',
  'akb-2015-40th-bokutachi-mv-cinema-premiere-2015-04-22',
  'akb-2015-40th-team8-kegareteiru-shinjitsu-tv-first-scheduled-2015-04-28',
  'akb-2015-40th-bokutachi-mv-tv-scheduled-2015-05-05',
  'akb-2015-40th-summer-side-mv-tv-scheduled-2015-05-12',
  'akb-2015-40th-title-studio-performance-tv-scheduled-2015-05-19',
  'akb-2015-40th-bokutachi-release-2015-05-20',
  'akb-2015-40th-saitama-release-event-and-first-day-count-2015-05-23',
  'akb-2015-40th-bokutachi-oricon-first-week-result-2015-05-26',
  'akb-2015-40th-bokutachi-oricon-second-week-result-2015-06-02',
  'akb-2015-40th-bokutachi-riaj-may-certification-published-2015-07',
  'akb-2015-40th-theater-disc-makuhari-handshake-days-scheduled-2015-08-07',
];
const baseline = { sources: 1065, claims: 1068, events: 880, memberEvents: 3280, matrixRows: 201, matrixChecks: 200 };
if (existsSync(resolve(root, syncSummaryPath)) || sources.length !== baseline.sources || claims.length !== baseline.claims ||
    events.length !== baseline.events || memberEvents.length !== baseline.memberEvents ||
    matrix.rows.length !== baseline.matrixRows || matrix.counts.checks !== baseline.matrixChecks ||
    matrix.rows.some((row) => row.id === 'H201') || sourceIds.some((id) => sources.some((row) => row.id === id)) ||
    claimIds.some((id) => claims.some((row) => row.id === id)) || eventIds.some((id) => events.some((row) => row.id === id)) ||
    !matrix.rows.some((row) => row.id === 'H200') || validation.passed !== 200 || validation.failed !== 0 ||
    coverage.counts.known_verified_member_year_records !== 912 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H201 baseline guard failed; no data was changed. Re-audit current state before proceeding.');
}

const report = `# H201｜2015年40th《僕たちは戦わない》：一次披露、電影式MV、產品分流與可參與條件

**研究日期：2026-10-29｜事件範圍：2015-03-25—2015-08-09｜狀態：研究資料候選；尚未接入遊戲。**

## 固定史實與媒體口徑

2015年3月26日，さいたまスーパーアリーナ的平日單獨演唱會首次披露新曲、選拔與島崎遥香單獨Center。官方唱片目錄和ORICON均將作品列為**第40張單曲**；同日一篇日刊スポーツ報道正文誤寫「第41張」，而「41st」其實是附在部分CD中的選拔總選舉投票目標。此批保留這個同期編號錯誤為來源分歧，不把它當成另一個單曲事實。

4月22日，新宿バルト9舉行MV完成披露試映。ORICON報道這支約12分鐘、由大友啓史執導的動作電影式MV，描述百人以上《るろうに剣心》工作團隊參與，並轉述導演以「被擊倒後再站起來」作創作方向。這是導演與當日試映報道的表述；不推成所有玩家看過、全體粉絲有相同解讀，亦不把戲劇打鬥直接說成歌詞訊息。

官方產品目錄列出Type A–D、劇場盤與各自曲目。可追到的共同名單與獨立作品合共92筆候選列：32名主打歌唱者、16名「Summer side」、7名「“ダンシ”は研究対象」、7名「カフカとでんでんむChu !」、10名Team 8「汚れている真実」、5名WONDA選拔「バレバレ節」、13名「君の第二章」名單，以及2名劇場盤限定「ゲンソー＆ジキソー」。這些是被官方產品資料點名的共同作品，不是92位不同成員、92次現場演出或個人粉絲故事。川栄李奈的「君の第二章」在目錄標為卒業歌曲；同期演唱名單不等於她與玩家有私人互動。無法安全對應 canonical 身份的名字保持 name-only，既有暫定身份亦不升格。

AKBINGO!官方節目表列出4月28日Team 8歌曲電視初披露、5月5日主打曲MV、5月12日「Summer side」MV、5月19日主打曲studio live。這是節目內容／播出線索，不能證明每個地區都有收訊、角色或玩家實際收看。地域播出表和海外播放權沒有在本批核清。

## CD、握手與總選之間的真實分岔

3月25日官方公告描述三種劇場盤選項：預先指名成員的握手券、只在第八次受付才提供且受當日可用名單限制的當日指名券，或不附握手券而附兩張隨機生寫真；劇場盤每張有一個41st總選舉序號。序號可投給任何立候補者，**不會自動投給握手券所指的成員**。公告另列8月7–9日幕張メッセ、部次、本人確認及未成年規則。小學生以下需由家長申請並陪同；未成年人申購需監護人同意。排程與名額不等於玩家取得券、假期獲批或到場。

官方預告說活動計劃約300名、每人每日六部、約300條lane，這些數字屬公告規模描述；不把「可參與」誤寫為必然有貨、中選、出席或能見到指定成員。8月8日Team 8「エイトの日」活動已有H138獨立回顧紀錄，本批只用連結，不重複造一個「握手券保證入場」事件。

## 銷量與認證必須分開

- 日刊スポーツ5月23日轉述ORICON：5月19日店頭首日估算約147.2萬枚；同篇另引唱片公司代表的公稱出貨突破300萬枚。兩者不是同一口徑，亦不是獨立購買者或粉絲數。
- Daily Sports 5月26日報道ORICON週榜首週約167.3萬枚，6月1日付初登場第一；ORICON 6月2日記錄第二週約6.1萬枚、累計約173.4萬枚，並稱AKB48出道第十年首次連續兩週週榜第一。
- 日本唱片協會《THE RECORD》2015年7月號把作品列入2015年5月「2ミリオン」認證。RIAJ說明此為累計正味出貨達200萬枚門檻；它不是ORICON週榜累積值，也不揭示唯一買家。

## 可改寫成不同人生遭遇的內容（以下為原創虛構，不是史實或實玩結果）

1. **平日午後的首次披露**：學生剛好放學、輪班者正在上工、照顧家人的角色不能赴さいたま。可現場、錯過、只從同學／新聞聽到Center消息，或暫時沒有興趣；不把缺席寫成不夠喜歡。
2. **電影式MV和觀看時間**：東京角色可能考慮試映，但票務與一般觀眾入場規則仍需另外查證；遠方角色可以等待節目表或稍後合法影像入口，海外角色的播出可及性保持未知。看過、聽人轉述、略過和事後回看是不同記憶。
3. **一張CD不會替你選好推**：角色可以買、只聽店頭試聽、接受朋友分享、選兩張隨機生寫真但不握手、使用序號投票，或完全不買不投。握手券的成員與總選投票對象由玩家分開決定；付費不產生被成員記住的保證。
4. **成年與家庭時間**：八月三日間的握手會排程列清楚部次，卻仍牽涉交通、假期、身份核對、家長陪同及券失效時限。有人只安排一天，有人不能請假，有人因買錯日／趕不到部次而失效，也有人選擇留在家看節目。這些都不改變作品或成員歷史。
5. **榜單新聞可以成為談資，也可只是一行字**：玩家可跟同學比較「店頭首日、首週、出貨、RIAJ認證」的差異，也可以不在意數字。任何情緒、朋友談話、錯過與稱號都屬角色個人經歷，不能推論當年全民反應。

稱號候選只應依實際故事生成，例如角色確有跨越輪班與交通安排赴場，才可有自嘲式「休假表排得比歌單仔細」回憶；單純購買多張CD不解鎖關係或愛意。無參與、延後、沒有記憶、回坑後看回顧等均是有效路線。

## 本批收錄與未完成

- 新增17來源、14主張、13群體事件及92筆來源具名作品候選列；coverage builder確認其中22筆成員×題材連結可計入既有核實2015人年，新增0個已核人年，總人年分母仍unknown。
- H201均標為research-only。本文故事原型是虛構設計示例，不是已實作事件、個人經歷、當年地方收訊清單或可玩驗收。
- 待補：每個地區的《AKBINGO!》可收看渠道；8月握手實際完成的全日安排／最終名單；本批沒有重建全體在籍區間；海外購買、投票與出入境資格；MV一般放映／發行時點及不同版本；作品取得方式的地區化。沒有來源就保持未知。
- 本次不改runtime、存檔/replay、0.11凍結或成員主檔；不跑build、遊戲及browser測試。

## 來源

- [HKT48官方：40th劇場盤握手／總選投票公告（AKB官方內容轉載）](https://www.hkt48.jp/news/2015/03/2351)
- [HKT48官方唱片目錄：各Type、劇場盤與成員曲目名單](https://www.hkt48.jp/discography/group/95)
- [AKB48官方唱片目錄](https://www.akb48.co.jp/about/discography)
- [ORICON：3月26日首次披露、32名選拔與島崎遥香單Center](https://www.oricon.co.jp/news/2050620/)
- [日刊スポーツ：同期首次披露報道（正文單曲序號誤寫為41st）](https://www.nikkansports.com/entertainment/akb48/news/1452236.html)
- [ORICON：MV完成披露試映與製作報道](https://www.oricon.co.jp/news/2051924/full/)
- [日本テレビ《AKBINGO!》官方節目表](https://www.ntv.co.jp/AKBINGO/oa/index_17.html)
- [King Records官方Type A](https://store.kingrecords.co.jp/shop/g/gKIZM-337/)、[Type B](https://store.kingrecords.co.jp/shop/g/gKIZM-339/)、[Type C](https://store.kingrecords.co.jp/shop/g/gKIZM-341/)、[Type D](https://store.kingrecords.co.jp/shop/g/gKIZM-343/)
- [AKB48官方：發售前商品／投票券公告](https://www.akb48.co.jp/news/detailpage/428761)
- [日刊スポーツ：首日估算、公稱出貨及5月23日現場活動](https://www.nikkansports.com/entertainment/akb48/news/1481084.html)
- [Daily Sports：ORICON首週167.3萬枚](https://www.daily.co.jp/gossip/2015/05/26/0008060715.shtml)
- [ORICON：第二週及累計數字](https://www.oricon.co.jp/news/2053661/full/)
- [日本唱片協會《THE RECORD》2015年7月號](https://adm.riaj.or.jp/sites/default/files/2025-05/dba0e929e20f4aceb1db2f90889e5a8a8567662416998255887.pdf)；[RIAJ認證方法與累計正味出貨基準](https://www.riaj.or.jp/data/gd/)

資料只保存來源metadata與自寫摘要，不鏡像影音、歌詞、照片或文章全文。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const makeSource = (id, title, url, published_at, publication_date_status, source_level, observed_via, content_sensitivity, claims) => ({
  id, title, url, published_at, publication_date_status, retrieved_at: '2026-10-29', source_level,
  observed_via, content_sensitivity, rights_status: 'metadata_and_limited_factual_paraphrase_only', claims,
});
const newSources = [
  makeSource('AKB15-S1066', 'HKT48官方轉載：AKB48 40th劇場盤握手券、41st總選序號與日期規則', 'https://www.hkt48.jp/news/2015/03/2351', '2015-03-25', 'Dated official notice; the HKT48 official site republishes the AKB48 40th single event terms.', 'A_official_contemporaneous_event_and_ballot_notice', 'Lists three theater-disc options, one election serial per disc, voting independent of handshake choice, Makuhari dates and time blocks, planned scale, ID verification, age/guardian and schedule constraints. The notice is a plan and eligibility rule, not evidence that a buyer received a ticket or attended.', 'public_product_terms_ticket_eligibility_and_age_rules', ['theater-disc options and independent ballot choice', 'Makuhari schedule and identity/guardian rules']),
  makeSource('AKB15-S1067', 'HKT48官方唱片目錄：40th單曲各版本、曲目與具名演唱名單', 'https://www.hkt48.jp/discography/group/95', '2015-05-20', 'Current official catalogue page identifies the release date and editions; original page publication date is not shown.', 'A_official_discography_and_track_credits', 'Lists Type A-D and theater edition with product codes, track names and singer rosters for the 32-member title, Summer side, てんとうむChu!, でんでんむChu!, Team 8 selection, WONDA selection, 川栄李奈 graduation song and the theater-only ゲンソー＆ジキソー unit. A credit list does not prove every member attended a particular stage event.', 'public_track_credit_and_product_metadata', ['official editions and track rosters']),
  makeSource('AKB15-S1068', 'AKB48官方唱片目錄：2015年5月20日40th單曲', 'https://www.akb48.co.jp/about/discography', '2015-05-20', 'Current official discography lists 40th single and release date; page publication date is not shown.', 'A_official_discography_catalogue', 'The official discography catalog lists 2015-05-20 as 40th single「僕たちは戦わない」. This independently resolves contemporary ordinal confusion with the separately named 41st election.', 'public_release_and_ordinal_metadata', ['40th single release date and ordinal']),
  makeSource('AKB15-S1069', 'ORICON同期報道：40th選拔及首次現場披露', 'https://www.oricon.co.jp/news/2050620/', '2015-03-26', 'Contemporaneous dated report; article labels the record as the 40th single.', 'B_contemporaneous_report_of_public_group_performance', 'Reports the 32-person selection and Shimazaki Haruka as solo center, first performance during the Saitama Super Arena concert; notes the energetic dance and Shimazaki performing it. Does not establish individual readers or all-region exposure.', 'public_selection_and_live_performance', ['32 selected, solo center and first performance']),
  makeSource('AKB15-S1070', '日刊スポーツ同期報道：40th首次披露，但正文誤標41st', 'https://www.nikkansports.com/entertainment/akb48/news/1452236.html', '2015-03-26', 'Contemporaneous report dated 2015-03-26; the article body calls the single 41st, conflicting with the official catalog and ORICON.', 'B_contemporaneous_report_with_ordinal_conflict', 'Records the same first performance, title, center and selection announcement but its body calls the title track the 41st single. Preserve as a source wording conflict; do not repeat the error as fact.', 'source_disagreement_on_release_number', ['contemporaneous ordinal error preserved for audit']),
  makeSource('AKB15-S1071', 'ORICON同期報道：電影式MV完成披露試映', 'https://www.oricon.co.jp/news/2051924/full/', '2015-04-22', 'Contemporaneous report dated 2015-04-22; later page update date is separate.', 'B_contemporaneous_report_and_public_statements', 'Reports a Shinjuku Wald 9 preview, an approximately 12-minute action-film-style MV directed by 大友啓史, a crew of more than 100, and attributed public remarks by the director, Shimazaki and Kashiwagi. Their remarks are not generalized to all members or fans.', 'public_creative_work_and_attributed_statements', ['MV length, premiere and director context']),
  makeSource('AKB15-S1072', '日本テレビ官方《AKBINGO!》節目表：40th歌曲與Type C Team 8曲目', 'https://www.ntv.co.jp/AKBINGO/oa/index_17.html', '2015-04-28', 'Official program guide contains dated entries from 2015-04-28 to 2015-05-19; exact archive capture date is not displayed.', 'A_official_broadcast_program_guide', 'The guide lists a planned 4/28 first television studio performance of Team 8「汚れている真実」, 5/5 MV, 5/12 Summer side MV and 5/19 title-song studio live. These are dated program guide entries, not player reception or proof of regional carriage.', 'public_broadcast_schedule_and_media_access', ['April-May AKBINGO guide entries']),
  makeSource('AKB15-S1073', 'King Records官方：僕たちは戦わない Type A曲目名單', 'https://store.kingrecords.co.jp/shop/g/gKIZM-337/', '2015-05-20', 'Official product record identifies the release date; initial page publication date is not displayed.', 'A_label_product_catalogue', 'Lists release code and 32 title-track names, 16 Summer side names and seven てんとうむChu! singers. Current store price/stock are not used as 2015 historical purchase terms.', 'public_product_track_credit', ['Type A song rosters']),
  makeSource('AKB15-S1074', 'King Records官方：僕たちは戦わない Type B曲目名單', 'https://store.kingrecords.co.jp/shop/g/gKIZM-339/', '2015-05-20', 'Official product record identifies the release date; initial page publication date is not displayed.', 'A_label_product_catalogue', 'Lists release code and 32 title-track names, 16 Summer side names and seven「カフカとでんでんむChu !」singers. Current store price/stock are not used as 2015 historical purchase terms.', 'public_product_track_credit', ['Type B song rosters']),
  makeSource('AKB15-S1075', 'King Records官方：僕たちは戦わない Type C曲目名單', 'https://store.kingrecords.co.jp/shop/g/gKIZM-341/', '2015-05-20', 'Official product record identifies the release date; initial page publication date is not displayed.', 'A_label_product_catalogue', 'Lists release code, 32 title-track names, 16 Summer side names and ten Team 8 selection singers for「汚れている真実」. Current store price/stock are not used as 2015 historical purchase terms.', 'public_product_track_credit', ['Type C Team 8 roster']),
  makeSource('AKB15-S1076', 'King Records官方：僕たちは戦わない Type D與川栄李奈作品', 'https://store.kingrecords.co.jp/shop/g/gKIZM-343/', '2015-05-20', 'Official product record identifies the release date; initial page publication date is not displayed.', 'A_label_product_catalogue', 'Lists Type D title track, five-member WONDA selection「バレバレ節」and 13 names on「君の第二章」, identified as 川栄李奈 graduation song. A roster credit is not an audience reaction or personal farewell.', 'public_product_track_credit_and_graduation_work', ['Type D coupling and graduation-song roster']),
  makeSource('AKB15-S1077', 'AKB48官方發售前商品通知：投票序號及發售日', 'https://www.akb48.co.jp/news/detailpage/428761', '2015-05-19', 'Dated official notice 2015-05-19.', 'A_official_pre_release_product_notice', 'States release on May 20, solo center Shimazaki, and 41st election voting serial enclosed. The page gives a contemporaneous Type A listing price of ¥1,646; no all-version totals, shipping or overseas access are inferred.', 'public_product_and_ballot_notice', ['release notice and election serial']),
  makeSource('AKB15-S1078', '日刊スポーツ：首日ORICON估算、公稱出貨及發售記念活動', 'https://www.nikkansports.com/entertainment/akb48/news/1481084.html', '2015-05-23', 'Dated contemporaneous report, 2015-05-23.', 'B_contemporaneous_report_of_chart_and_label_statement', 'Reports approximately 1.472 million first-day copies attributed to ORICON, a label representative statement of publicly announced 3 million shipments, and a Saitama release handshake event with 22 songs in its live set. Shipment and chart estimates are different measures; no attendee count is inferred.', 'reported_sales_metrics_and_public_event', ['separate first-day estimate, shipments and event']),
  makeSource('AKB15-S1079', 'Daily Sports同期報道：40th首週週榜', 'https://www.daily.co.jp/gossip/2015/05/26/0008060715.shtml', '2015-05-26', 'Dated contemporaneous report; cites ORICON weekly ranking.', 'B_contemporaneous_chart_report', 'Reports 1.673 million first-week copies and June 1 chart number-one debut, plus twenty consecutive first-week million sellers. Copies are not unique buyers or fan counts.', 'reported_chart_measure', ['first-week ORICON report']),
  makeSource('AKB15-S1080', 'ORICON同期報道：首次連續兩週週榜第一及第二週累計', 'https://www.oricon.co.jp/news/2053661/full/', '2015-06-02', 'Dated contemporaneous ORICON report.', 'B_primary_chart_report', 'Reports 61,000 in week two, 1.734 million cumulative ORICON chart copies and AKB48 first achieving two consecutive weekly number-one singles in its tenth year. The story is chart context, not unique listeners.', 'reported_chart_measure', ['second-week chart report']),
  makeSource('AKB15-S1081', '日本唱片協會《THE RECORD》2015年7月號：五月度2ミリオン', 'https://adm.riaj.or.jp/sites/default/files/2025-05/dba0e929e20f4aceb1db2f90889e5a8a8567662416998255887.pdf', '2015-07', 'RIAJ issue dated 2015-07; certification table is explicitly for 2015-05. Exact publication day is unknown.', 'A_industry_association_certification_bulletin', 'The May 2015 Gold Disc table lists「僕たちは戦わない」as 2ミリオン. The report certifies a threshold, not exact sales, unique buyers, or ORICON chart copies.', 'industry_certification_metadata', ['May 2015 2-million certification']),
  makeSource('AKB15-S1082', '日本唱片協會Gold Disc現行口徑', 'https://www.riaj.or.jp/data/gd/', null, 'Current explanatory reference retrieved 2026-10-29; publication date not displayed.', 'A_official_certification_method_reference', 'RIAJ states gold-disc recognition uses cumulative net shipment thresholds and lists 2 million as 2,000,000; it generally publishes each month’s certified titles the following month. Current method is cited only to clarify the certification measure, not as a standalone historical event.', 'official_measurement_method', ['RIAJ cumulative net-shipment definition']),
];

const makeClaim = (id, claim, source_ids, event_date, known_since, verification_status, claim_type, module) => ({
  id, claim, source_ids, event_date, known_since, date_precision: 'As stated by the cited official or contemporaneous source; player exposure is not inferred.',
  verification_status, claim_type, module, sensitivity: 'public event, member work, ticket or chart history', rights_status: 'metadata_and_limited_factual_paraphrase_only',
});
const newClaims = [
  makeClaim('AKB15-C1069', '官方唱片目錄與ORICON確認《僕たちは戦わない》為AKB48第40張單曲；2015-03-26在さいたまスーパーアリーナ宣布32名選拔並首次披露，島崎遥香單獨Center。日刊スポーツ同期正文誤寫41st，保留為來源序號分歧；41st是投票選拔總選舉，不是此單曲。', ['AKB15-S1068', 'AKB15-S1069', 'AKB15-S1070'], '2015-03-26', '2015-03-26', 'official_discography_cross_checked_with_contemporaneous_ORICON; conflicting contemporaneous ordinal retained', '2015_40TH_SELECTION_AND_FIRST_PERFORMANCE', 'Release numbering, selection announcement and first performance.'),
  makeClaim('AKB15-C1070', 'ORICON報道4月22日新宿バルト9舉行MV完成試映；作品約12分鐘，由大友啓史執導，超過100名《るろうに剣心》團隊參與。導演及出席成員的評語僅歸因於該報道。', ['AKB15-S1071'], '2015-04-22', '2015-04-22', 'contemporaneous_named_report_and_attributed_public_comments', '2015_40TH_ACTION_FILM_MV_PREVIEW', 'Cinema screening, creative production and attributed statements.'),
  makeClaim('AKB15-C1071', '2015-03-25官方劇場盤公告列三種附加選項：預選成員握手券、僅第八次受付且依當日可用名單的當日指名券、或不附握手券而附兩張隨機生寫真；每張劇場盤附一個41st總選舉序號，可投給任何立候補者，不會自動投給握手券成員。', ['AKB15-S1066'], '2015-03-25', '2015-03-25', 'official_contemporaneous_terms_directly_reviewed', '2015_40TH_THEATER_DISC_BALLOT_AND_HANDSHAKE_OPTIONS', 'Purchase choices and election ballot separation.'),
  makeClaim('AKB15-C1072', '官方預告幕張メッセ8月7–9日三日握手會，公告規模約300名、每人每日六部、約300條lane；列明券的日期／部次限制、本人確認，以及小學生以下須由家長申請並陪同、未成年人登記需監護人同意。公告是計劃及規則，並非中選或到場證明。', ['AKB15-S1066'], '2015-03-25/2015-08-09', '2015-03-25', 'official_advance_schedule_and_access_rules; execution and individual attendance not inferred', '2015_40TH_MAKUHARI_EVENT_ACCESS_RULES', 'Scheduled event, timed ticket validity, identity and guardian conditions.'),
  makeClaim('AKB15-C1073', 'HKT48官方唱片目錄列出40th Type A–D與劇場盤，劇場盤單獨收錄「ゲンソー＆ジキソー」；AKB官方5月19日發售通知確認5月20日發售與41st總選舉序號。唱片各版本的差異不代表玩家必須購齊。', ['AKB15-S1067', 'AKB15-S1068', 'AKB15-S1077'], '2015-05-20', '2015-05-19', 'official_discography_and_pre_release_notice_cross_checked', '2015_40TH_RELEASE_FORMATS', 'Release date and edition metadata.'),
  makeClaim('AKB15-C1074', 'Type A列出32名主打歌名單、16名「Summer side」及7名てんとうむChu!「“ダンシ”は研究対象」；Type B以7名でんでんむChu!「カフカとでんでんむChu !」作其第三首歌曲。', ['AKB15-S1067', 'AKB15-S1073', 'AKB15-S1074'], '2015-05-20', '2015-05-20', 'official_product_catalogue_name_lists', '2015_40TH_TYPE_A_B_TRACK_CREDITS', 'Shared work credits; no extra personal interaction inferred.'),
  makeClaim('AKB15-C1075', 'Type C將「汚れている真実」列作Team 8選拔歌曲並點名10人；日本テレビ《AKBINGO!》4月28日節目表稱安排該曲電視初披露。', ['AKB15-S1067', 'AKB15-S1072', 'AKB15-S1075'], '2015-04-28/2015-05-20', '2015-04-28', 'official_product_roster_and_official_program_guide', '2015_40TH_TEAM8_SELECTION_AND_TV_GUIDE', 'Track credit and scheduled broadcast are separate evidence.'),
  makeClaim('AKB15-C1076', 'Type D列出WONDA選拔「バレバレ節」5人及「君の第二章」13人，並明確把後者標作川栄李奈卒業歌曲；這是公開作品名單，不推作粉絲必然失落或私人告別。', ['AKB15-S1067', 'AKB15-S1076'], '2015-05-20', '2015-05-20', 'official_product_catalogue_named_track_and_graduation_song', '2015_40TH_TYPE_D_AND_KAWAEI_GRADUATION_TRACK', 'Published song credit and explicit product label.'),
  makeClaim('AKB15-C1077', '日本テレビ《AKBINGO!》節目表記錄4月28日Team 8歌曲電視首披露項目、5月5日主打MV、5月12日「Summer side」MV、5月19日主打曲studio live。節目表不證明玩家所在地有播出或本人觀看。', ['AKB15-S1072'], '2015-04-28/2015-05-19', '2015-04-28', 'official_broadcast_guide_schedule; regional_carriage_and_player_reception_unknown', '2015_40TH_NTV_PROGRAM_WINDOW', 'Scheduled broadcast access, not confirmed household exposure.'),
  makeClaim('AKB15-C1078', 'AKB48官方5月19日發售前頁面公告40th單曲於翌日發售，島崎遥香擔任Center並含41st總選序號。頁面列Type A當時價格¥1,646；King Records目前店頁顯示的是後來頁面價格，不可反填成2015價格。', ['AKB15-S1077', 'AKB15-S1068'], '2015-05-19/2015-05-20', '2015-05-19', 'dated_official_pre_release_notice_cross_checked_to_catalogue', '2015_40TH_PRE_RELEASE_SHOP_NOTICE', 'Official notice, edition and historical price caveat.'),
  makeClaim('AKB15-C1079', '日刊スポーツ5月23日報道引述ORICON：5月19日首日店頭估算約147.2萬枚；另引唱片公司代表稱公稱出貨突破300萬枚。該日さいたまスーパーアリーナ發售記念握手活動的現場演出共22曲。店頭榜估算、出貨及活動出席人數是不同口徑。', ['AKB15-S1078'], '2015-05-19/2015-05-23', '2015-05-23', 'contemporaneous_report_with_distinct_chart_and_label_metrics', '2015_40TH_FIRST_DAY_AND_RELEASE_EVENT', 'Do not equate copies, shipment or attendees.'),
  makeClaim('AKB15-C1080', 'Daily Sports 5月26日報道ORICON週榜：首週約167.3萬枚，6月1日付初登場第一；並稱自2011年「Everyday、カチューシャ」起連續20作初週百萬。屬榜單枚數，不是購買者或粉絲人口。', ['AKB15-S1079'], '2015-05-20/2015-05-26', '2015-05-26', 'contemporaneous_media_report_attributing_figures_to_ORICON', '2015_40TH_ORICON_FIRST_WEEK', 'Weekly chart copies are not people.'),
  makeClaim('AKB15-C1081', 'ORICON 6月2日報道第二週約6.1萬枚、累計約173.4萬枚，並稱AKB48出道第十年首次連續兩週週榜第一。數字屬ORICON榜單期間統計，不是RIAJ淨出貨認證。', ['AKB15-S1080'], '2015-05-25/2015-06-02', '2015-06-02', 'ORICON_primary_chart_report', '2015_40TH_ORICON_SECOND_WEEK', 'Chart periods and certification methods remain separate.'),
  makeClaim('AKB15-C1082', 'RIAJ《THE RECORD》2015年7月號將《僕たちは戦わない》列入2015年5月「2ミリオン」認證；RIAJ說明此級別代表累計正味出貨至少200萬枚。認證只給門檻，不表示精確總數或唯一買家。', ['AKB15-S1081', 'AKB15-S1082'], '2015-05', '2015-07', 'RIAJ_certification_table_cross_checked_to_official_net_shipment_threshold', '2015_40TH_RIAJ_CERTIFICATION', 'Certification date and measure differ from ORICON weekly sales.'),
].map((row) => ({ ...row, source_ids: [...new Set(row.source_ids)] }));
for (const source of newSources) {
  source.claims = newClaims.filter((claim) => claim.source_ids.includes(source.id)).map((claim) => claim.id);
}

const titleNames = ['生駒里奈','大島涼花','大和田南那','岡田奈々','柏木由紀','加藤玲奈','川栄李奈','川本紗矢','木﨑ゆりあ','北川綾巴','小嶋陽菜','小嶋真子','兒玉遥','坂口渚沙','指原莉乃','島崎遥香','須田亜香里','高橋朱里','高橋みなみ','田野優花','中野郁海','松井珠理奈','松井玲奈','峯岸みなみ','宮澤佐江','宮脇咲良','向井地美音','武藤十夢','山本彩','横山由依','渡辺麻友','渡辺美優紀'];
const summerNames = ['大島涼花','大和田南那','岡田奈々','川本紗矢','北川綾巴','小嶋真子','兒玉遥','坂口渚沙','須田亜香里','高橋朱里','田野優花','中野郁海','峯岸みなみ','宮澤佐江','武藤十夢','渡辺美優紀'];
const tentoumchuNames = ['岡田奈々','北川綾巴','小嶋真子','渋谷凪咲','田島芽瑠','朝長美桜','西野未姫'];
const dendendNames = ['大和田南那','川本紗矢','田中美久','谷口めぐ','向井地美音','村山彩希','矢吹奈子'];
const team8Names = ['倉野尾成美','坂口渚沙','佐藤七海','谷川聖','中野郁海','永野芹佳','本田仁美','山田菜々美','横道侑里','横山結衣'];
const wandaNames = ['柏木由紀','島崎遥香','高橋みなみ','横山由依','渡辺麻友'];
const kawaeiSongNames = ['川栄李奈','入山杏奈','柏木由紀','木﨑ゆりあ','小嶋陽菜','指原莉乃','島崎遥香','高橋朱里','高橋みなみ','松井珠理奈','山本彩','横山由依','渡辺麻友'];
const theaterUnitNames = ['高橋みなみ','横山由依'];
const works = [
  { topic: 'title', topicGroup: '2015_40th_title_track_group_work', title: '僕たちは戦わない', names: titleNames, sources: ['AKB15-S1067','AKB15-S1069','AKB15-S1073'], claims: ['AKB15-C1069','AKB15-C1074'], event: eventIds[7], role: 'Named in the official 32-member title-track singer list; shared recording/release work only. No particular live stage presence inferred.' },
  { topic: 'summer', topicGroup: '2015_40th_summer_side_group_work', title: 'Summer side', names: summerNames, sources: ['AKB15-S1067','AKB15-S1073','AKB15-S1074','AKB15-S1075'], claims: ['AKB15-C1074'], event: eventIds[7], role: 'Named in the official 16-member singer list for the coupling track; shared work only.' },
  { topic: 'tentoumchu', topicGroup: '2015_40th_tentoumchu_group_work', title: '“ダンシ”は研究対象', names: tentoumchuNames, sources: ['AKB15-S1067','AKB15-S1073'], claims: ['AKB15-C1074'], event: eventIds[7], role: 'Named in the official てんとうむChu! singer list; shared work only.' },
  { topic: 'dendend', topicGroup: '2015_40th_dendend_mchu_group_work', title: 'カフカとでんでんむChu !', names: dendendNames, sources: ['AKB15-S1067','AKB15-S1074'], claims: ['AKB15-C1074'], event: eventIds[7], role: 'Named in the official でんでんむChu! singer list; shared work only.' },
  { topic: 'team8', topicGroup: '2015_40th_team8_kegareteiru_shinjitsu_group_work', title: '汚れている真実', names: team8Names, sources: ['AKB15-S1067','AKB15-S1072','AKB15-S1075'], claims: ['AKB15-C1075','AKB15-C1077'], event: eventIds[7], role: 'Named in the official ten-member Team 8 song list; the TV guide separately schedules a first studio performance. No individual player viewing is inferred.' },
  { topic: 'wanda', topicGroup: '2015_40th_wonda_barebarebushi_group_work', title: 'バレバレ節', names: wandaNames, sources: ['AKB15-S1067','AKB15-S1076'], claims: ['AKB15-C1076'], event: eventIds[7], role: 'Named in the official five-member WONDA selection list; shared work only.' },
  { topic: 'kawaei-grad', topicGroup: '2015_40th_kawaei_graduation_song_group_work', title: '君の第二章', names: kawaeiSongNames, sources: ['AKB15-S1067','AKB15-S1076'], claims: ['AKB15-C1076'], event: eventIds[7], role: 'Named on the official 13-name list for the track identified as 川栄李奈 graduation song; source gives shared song credit, not a player farewell interaction.' },
  { topic: 'theater-unit', topicGroup: '2015_40th_theater_only_genso_jikiso_group_work', title: 'ゲンソー＆ジキソー', names: theaterUnitNames, sources: ['AKB15-S1067'], claims: ['AKB15-C1073'], event: eventIds[7], role: 'Named by the official catalogue as a theater-edition-only unit track featuring 高橋みなみ and 横山由依.' },
];

const membersByName = new Map(coverage.members.map((member) => [member.name_ja?.replace(/\s/g, ''), member]));
const memberYears = new Set(coverage.member_years.filter((row) => row.year === 2015).map((row) => row.member_id));
const unmappedId = (name) => createHash('sha1').update(name, 'utf8').digest('hex').slice(0, 10);
const memberRows = works.flatMap((work) => work.names.map((rawName) => {
  const name = rawName.replace(/\s/g, '');
  const member = membersByName.get(name) ?? null;
  const memberId = member?.id ?? null;
  const isCanonical = typeof memberId === 'string' && memberId.startsWith('akb-person:');
  const yearVerified = isCanonical && memberYears.has(memberId);
  const cohort = member?.cohort_labels?.[0] ?? null;
  const generationMatch = cohort?.match(/^(\d+)期$/);
  const candidateGeneration = memberId?.match(/^akb-candidate:g(\d+)-/);
  const suffix = memberId ? memberId.replace(/[^a-z0-9]+/gi, '-') : `name-${unmappedId(name)}`;
  const id = `akb15-member-h201-${work.topic}-${suffix}`;
  return {
    id, generation: generationMatch ? Number(generationMatch[1]) : candidateGeneration ? Number(candidateGeneration[1]) : null,
    cohort, member_id: memberId, member_name_ja: name, event_date: '2015-05-20', announcement_date: null, known_since: '2015-05-20',
    kind: `2015_40th_${work.topic}_official_track_credit_candidate`, topic_group: work.topicGroup,
    related_event_id: work.event, related_event_ids: [work.event, eventIds[0], eventIds[1]],
    source_ids: work.sources, claim_ids: work.claims, verification_status: 'named in official product singer/track list; shared work only',
    content_sensitivity: 'public group selection or credited song work', member_year_counted: yearVerified,
    ...(yearVerified ? {} : { member_year_count_reason: memberId ? 'No verified canonical AKB48 2015 member-year exists in the current coverage file; do not infer continuous membership from a cross-group product credit.' : 'Name is preserved from an official track list only; identity is not safely mapped to a canonical member record.' }),
    participation_role: work.role, playability: 'research_only; no player purchase, broadcast exposure, attendance, ballot, member contact or private response is implemented',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Official product release date; track roster confirms credited singer list, not a live event date.',
    scope_note: 'Shared product credit is one topic for the member/year at most; do not infer an individual persona, unique fan, live attendance or continuous membership from this row.',
  };
}));
if (memberRows.length !== 92 || new Set(memberRows.map((row) => row.id)).size !== memberRows.length) throw new Error('H201 member candidate rows must be 92 distinct track/member rows.');
if (memberRows.some((row) => row.member_id === null && row.member_year_counted !== false)) throw new Error('Name-only rows cannot count a member-year.');

const makeEvent = (id, event_date, known_since, kind, source_ids, claim_ids, actual_attendance, scope_note, related_event_ids = []) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date, known_since, kind, source_ids, claim_ids,
  actual_attendance, playability: 'research_only; access, awareness and personal response depend on time, place and life conditions and are not implemented',
  group_relation: 'A sourced public group event is optional background; member work and an individual player story are separate records.',
  related_event_ids, verification_status: 'source-backed public event or dated official schedule; limitations are recorded in scope_note', scope_note,
});
const newEvents = [
  makeEvent(eventIds[0], '2015-03-25', '2015-03-25', '40th_theater_disc_handshake_and_41st_election_ballot_options_announced', ['AKB15-S1066'], ['AKB15-C1071','AKB15-C1072','AKB15-C1073'], 'Official notice announces three product benefit options and an August Makuhari event plan. It does not establish any player order, ticket, ballot, travel or attendance.', 'A purchase choice, handshake member and election vote are separate. Keep day-of choice availability, ID, timed ticket and guardian conditions.', ['akb-2015-41st-election-announced-2015-03-20']),
  makeEvent(eventIds[1], '2015-03-26', '2015-03-26', '40th_single_selection_center_and_first_public_performance', ['AKB15-S1068','AKB15-S1069','AKB15-S1070'], ['AKB15-C1069'], 'ORICON reports the 32-person selection and first song performance at the Saitama Super Arena concert; a separate same-day article mislabels the single ordinal as 41st.', 'Official catalogue and ORICON call it 40th. Preserve the contemporaneous wording conflict; do not infer individual attendance from the article.', []),
  makeEvent(eventIds[2], '2015-04-22', '2015-04-22', '40th_mv_preview_screening_at_shinjuku_wald9', ['AKB15-S1071'], ['AKB15-C1070'], 'ORICON reports a completed preview screening at Shinjuku Wald 9 and attributed comments from the named guests.', 'This was one reported preview venue. General release, local access, and a player seeing the work are not established by this event row.', []),
  makeEvent(eventIds[3], '2015-04-28', '2015-04-28', 'team8_coupling_song_first_tv_performance_scheduled', ['AKB15-S1072'], ['AKB15-C1075','AKB15-C1077'], 'NTV program guide lists a studio first-performance feature for Team 8「汚れている真実」.', 'The guide is not a viewer log and does not establish regional carriage.', []),
  makeEvent(eventIds[4], '2015-05-05', '2015-05-05', 'title_mv_broadcast_feature_scheduled_on_akbingo', ['AKB15-S1072'], ['AKB15-C1077'], 'NTV guide lists the title MV as a program feature.', 'A scheduled program does not prove the player had access or watched.', []),
  makeEvent(eventIds[5], '2015-05-12', '2015-05-12', 'summer_side_mv_broadcast_feature_scheduled_on_akbingo', ['AKB15-S1072'], ['AKB15-C1074','AKB15-C1077'], 'NTV guide lists the Type A/B/C「Summer side」MV as a program feature.', 'Keep the recording/media path distinct from the track credit and the player viewing branch.', []),
  makeEvent(eventIds[6], '2015-05-19', '2015-05-19', 'title_song_studio_live_scheduled_on_akbingo', ['AKB15-S1072','AKB15-S1077'], ['AKB15-C1077','AKB15-C1078'], 'The guide schedules a studio live on the eve of the official May 20 release; the pre-release notice names Shimazaki as center.', 'This is a dated TV route, not universal reception or proof of viewing.', []),
  makeEvent(eventIds[7], '2015-05-20', '2015-05-19', '40th_single_official_release', ['AKB15-S1067','AKB15-S1068','AKB15-S1073','AKB15-S1074','AKB15-S1075','AKB15-S1076','AKB15-S1077'], ['AKB15-C1073','AKB15-C1074','AKB15-C1075','AKB15-C1076','AKB15-C1078'], 'Official catalog and label product pages identify the May 20 release and distinct edition contents.', 'The product catalog supplies group-work credits. Neither product purchase, ballot use nor fan identity is implied.', ['akb-2015-41st-election-announced-2015-03-20']),
  makeEvent(eventIds[8], '2015-05-23', '2015-05-23', 'release_handshake_event_and_live_set_with_sales_reports', ['AKB15-S1078'], ['AKB15-C1079'], 'Nikkansports reports the Saitama Super Arena handshake/release event and a 22-song live set on the day; it separately reports first-day ORICON estimate and label-stated shipment.', 'No attendee denominator or player participation is given. Keep ORICON first-day copies separate from label shipment.', []),
  makeEvent(eventIds[9], '2015-05-20/2015-05-26', '2015-05-26', 'oricon_first_week_result_reported', ['AKB15-S1079'], ['AKB15-C1080'], 'Daily Sports reports ORICON first-week copies and June 1 weekly chart placement.', 'Copies, chart rank and unique listeners are distinct.', []),
  makeEvent(eventIds[10], '2015-05-25/2015-06-02', '2015-06-02', 'oricon_second_week_and_cumulative_result_reported', ['AKB15-S1080'], ['AKB15-C1081'], 'ORICON reports week-two copies, cumulative chart copies and first two consecutive weekly number-one singles for the group.', 'Do not combine with shipment or RIAJ certification counts.', []),
  makeEvent(eventIds[11], '2015-05', '2015-07', 'riaj_may_2015_two_million_certification', ['AKB15-S1081','AKB15-S1082'], ['AKB15-C1082'], 'RIAJ July issue lists a May 2015 2-million certification; RIAJ defines it by cumulative net shipments.', 'The certification states a threshold, not exact copies or unique buyers.', []),
  makeEvent(eventIds[12], '2015-08-07/2015-08-09', '2015-03-25', 'makuhari_three_day_theater_disc_handshake_schedule', ['AKB15-S1066'], ['AKB15-C1072'], 'The March notice schedules three days at Makuhari. H138 separately documents an August 8 Team 8 venue event; the handshake notice alone does not prove each named member or player attended.', 'Keep scheduled availability, actual completion and the separate Team 8 event distinct.', ['akb-2015-team8-eito-no-hi-makuhari-special-event-2015-08-08']),
];

const newMatrixRow = {
  id: 'H201', subject: '2015年40th《僕たちは戦わない》：初披露、MV、CD投票與生活條件', year_range: '2015',
  claim_ids: claimIds, claim_source: `${pack}/claims.json`, research_status: 'verified_official_and_contemporaneous_sources; player channels remain conditional', runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep 40th single distinct from 41st election; retain ordinal conflict as attributed source error. Separate 32-person and version-specific track credits, 3 purchase choices, eligible ballot target, TV schedule, screening, actual attendance, player exposure and personal fan response. Preserve work/age/identity/time constraints. Distinguish first-day estimate, label shipment, first-week ORICON, second-week cumulative ORICON and RIAJ net-shipment certification. No runtime, save or replay change is claimed.',
  evidence: [
    ...sourceIds.map((id) => `${pack}/sources.json#${id}`),
    ...claimIds.map((id) => `${pack}/claims.json#${id}`),
    ...eventIds.map((id) => `${pack}/events.json#${id}`),
    ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Seventeen sources, fourteen claims, thirteen group events and ninety-two source-named shared-work candidates. No complete 2015 membership intervals are inferred; existing verified member-years only receive topics if coverage builder confirms them. This row does not mean a playable story or browser-tested feature.',
};

const matrixIndex = matrix.rows.findIndex((row) => row.id === 'H200');
if (matrixIndex < 0) throw new Error('H200 matrix anchor missing.');
sources.push(...newSources);
claims.push(...newClaims);
events.push(...newEvents);
if (memberRows.some((row) => memberEvents.some((old) => old.id === row.id))) throw new Error('H201 candidate identity collision detected before insertion.');
memberEvents.push(...memberRows);
matrix.rows.splice(matrixIndex, 0, newMatrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
matrix.date = '2026-10-29';

writeJson(`${pack}/sources.json`, sources);
writeJson(`${pack}/claims.json`, claims);
writeJson(`${pack}/events.json`, events);
writeJson(`${pack}/member-events.json`, memberEvents);
writeJson('config/qa/history-interaction-matrix.json', matrix);
writeJson(syncSummaryPath, {
  batch: 'H201', date: '2026-10-29', baseline, added: { sources: newSources.length, claims: newClaims.length, group_events: newEvents.length, member_event_candidates: memberRows.length, matrix_rows: 1, new_member_years_before_coverage_build: 0 },
  ids: { source_ids: sourceIds, claim_ids: claimIds, event_ids: eventIds },
  roster_rows_by_topic: Object.fromEntries(works.map((work) => [work.topic, work.names.length])),
  unresolved_names: [...new Set(memberRows.filter((row) => row.member_id === null).map((row) => row.member_name_ja))],
  note: 'Research-only data application. Run build-member-year-coverage and validate-r15-research before syncing documentation. Runtime, save/replay and 0.11 frozen files remain untouched.',
});
console.log(JSON.stringify({ batch: 'H201', added: { sources: newSources.length, claims: newClaims.length, events: newEvents.length, member_event_candidates: memberRows.length }, totals: { sources: sources.length, claims: claims.length, events: events.length, member_event_candidates: memberEvents.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks } }, null, 2));
