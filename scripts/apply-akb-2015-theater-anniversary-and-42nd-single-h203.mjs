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
const previous = readJson('output/r15-h202-apply-summary.json');
const reportPath = 'docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md';
const summaryPath = 'output/r15-h203-apply-summary.json';

const sourceIds = Array.from({ length: 19 }, (_, i) => `AKB15-S${1102 + i}`);
const claimIds = Array.from({ length: 17 }, (_, i) => `AKB15-C${1096 + i}`);
const eventIds = [
  'akb-takahashi-graduation-target-announcement-2014-12-08',
  'akb-2015-asadora-theme-365-paper-airplane-announcement-2015-08-18',
  'akb-2015-42nd-single-title-reveal-sapporo-2015-11-07',
  'akb-2015-42nd-photo-session-theme-removal-2015-11-10',
  'akb-2015-42nd-photo-session-refund-option-2015-11-11',
  'akb-2015-takahashi-graduation-date-set-2015-11-23',
  'akb-2015-takahashi-produced-eight-shows-announced-2015-11-23',
  'akb-2015-42nd-store-arrival-and-total-sales-record-2015-12-08',
  'akb-2015-42nd-single-release-and-product-versions-2015-12-09',
  'akb-2015-42nd-first-week-chart-2015-12-21',
  'akb-2015-42nd-oricon-annual-chart-2015-12-23',
  'akb-2015-42nd-third-week-million-2015-12-29',
  'akb-2016-42nd-riaj-december-million-certification-2016-02',
  'akb-2016-oricon-first-week-million-streak-retrospective-2016-01-09',
  'akb-2015-43rd-dream-team-announcement-2015-12-15',
  'akb-2016-43rd-kimi-wa-melody-release-2016-03-09',
];
const baseline = { sources: 1101, claims: 1095, events: 908, memberEvents: 3381, matrixRows: 203, matrixChecks: 202 };
if (existsSync(resolve(root, summaryPath)) || sources.length !== baseline.sources || claims.length !== baseline.claims ||
    events.length !== baseline.events || memberEvents.length !== baseline.memberEvents || matrix.rows.length !== baseline.matrixRows ||
    matrix.counts.checks !== baseline.matrixChecks || matrix.rows.some((row) => row.id === 'H203') ||
    sourceIds.some((id) => sources.some((row) => row.id === id)) || claimIds.some((id) => claims.some((row) => row.id === id)) ||
    eventIds.some((id) => events.some((row) => row.id === id)) || !matrix.rows.some((row) => row.id === 'H202') ||
    validation.passed !== 202 || validation.failed !== 0 || coverage.counts.known_verified_member_year_records !== 912 ||
    coverage.counts.verified_member_year_denominator !== null || previous.batch !== 'H202') {
  throw new Error('H203 baseline guard failed; no data was changed. Re-audit the current state before proceeding.');
}

const report = `# H203｜2015年劇場10周年、42nd《唇にBe My Baby》與高橋みなみ畢業時間線

**研究日期：2026-10-29｜事件範圍：2014-12-08—2016-03-09｜狀態：研究資料候選，尚未接入遊戲。**

## 兩個「十周年」與一個先後改變的畢業日期

2014年12月8日，AKB48劇場9周年特別公演上，高橋みなみ公開表示，以2015年12月8日劇場10周年為畢業目標。這是當時的目標日期，不是已落實的最終離隊日。她在2015年11月23日福岡握手活動才公布：2016年3月26、27日舉行畢業演唱會，3月28日在AKB48劇場作最後公演；同場消息指，她的AKB48主要活動在2015年內結束，年末仍有團體電視工作。把「宣布目標」與「最後日期確認」拆開，才會有近一年等待、追問與延後回響，而不是把公告當成已經離隊。

2015年12月8日是劇場開業10周年；AKB48的CD出道10周年則是2016年2月1日。42nd《唇にBe My Baby》於12月9日發售，店舖到貨日與ORICON日榜日期提前到12月8日。劇場生日、商品上架與正式發售是互相靠近的時間點，但不能寫成一件事，也不能用唱片數字證明每位玩家曾買、聽或出席。

## 由《365日の紙飛行機》進入日常，再接回單曲

2015年8月18日公布，AKB48演唱NHK晨間劇《あさが来た》主題歌《365日の紙飛行機》，山本彩首次為AKB48歌曲擔任Center；劇集當時預定於9月28日開始播出。這提供一條與劇場、握手會不同的接觸路徑：同住家人看晨間劇、早餐時聽見片頭、輪班者錯過上午播出、海外玩家沒有當地播出渠道，或直到後來才由歌單認出歌曲。公告只證明企劃及預定日期，不能推定角色家中有電視、當地可收訊或一定看過。

單曲資料也不是單一版本。KING RECORDS Type A頁列出《唇にBe My Baby》、《365日の紙飛行機》、《君を君を君を…》及Team A曲目，並列兩種Request Hour投票券和高橋みなみProducer公演抽選券；AKB官方發售日貼文另列Type A至D的不同Team／選拔曲、隨機生寫真與初回限定盤活動券。這些是各版本的商品與応募規則，不等於必須購買，更不保證中選、到場、握手或抽到任何成員。玩家可以選一個版本、借聽、在電視或電台遇見主題曲、等之後串流，或完全不接觸。

## 由札幌標題揭曉到抽選規則變更

11月7日，42nd單曲標題《唇にBe My Baby》在北海道札幌的全國握手活動公布，預定12月9日發售，並被介紹為高橋的最後一張單曲及她首度為AKB48主流單曲單獨擔任Center。這與H202已記錄的札幌活動是同一日、同一地點，但新增的是單曲標題揭曉；不把它併成握手、免費舞台、玩家到場或握手券的證明。

11月10日，AKB48官方公告把劇場盤照片會原先按日期統一的主題取消，理由是收到粉絲希望各成員可自行選擇造型的意見。官方頁今日直連404，這項細節保留為搜尋索引來源；11月11日退款公告也只由官方新聞索引保存，故將其記為官方索引可見的退款安排，並不推測提出意見的人數、申請退款人數或誰改了預約。玩家故事可以是已登記者查看新規則後繼續或詢問退款，也可以只是讀到新聞、無感或完全不知情；沒有購買者不會收到假造的退款事件。

## 12月8日到12月29日：到貨、首週、年榜和第三週分開

ORICON在12月9日報道，12月8日店舖到貨日的推定銷量為81.3萬枚，當日日榜第一；加上該數字後，AKB48單曲總銷量超越B’z。該報道把42nd正式發售日列為12月9日。首週報道則記約90.5萬枚並列週榜第一，未達當時連續初週百萬的記錄；ORICON翌年1月回顧稱，連續初週百萬紀錄在這張單曲前維持21作。這只代表「初週門檻」告一段落，不能簡化成歌曲整體賣不到百萬：12月29日ORICON報道第三週回升週榜第一，累積推定100.2萬枚。RIAJ於2016年2月號把它列為2015年12月「Million」認證，認證月份與ORICON榜單是不同統計口徑。

ORICON的2015年度榜另把本作列第4、推定累積905,490枚。年度截算、週榜、第三週累積、店着日估算與RIAJ認證不可相加。作品數字不代表粉絲數、獨立買家或實際支持者，也不應把「初週未破百萬」寫成角色必然失望、團體必然衰退或媒體一致批評。

## 「最後一張」之後：43rd的驚喜與延後回看

12月15日第5回AKB48紅白対抗歌合戦公布次年3月的43rd單曲計劃。ORICON翌日報道列出16名選拔成員、另外加入仍在籍的高橋，以及前田敦子、大島優子、板野友美、篠田麻里子四位畢業成員。高橋在台上公開表示，前一日仍被告知42nd是最後一張而接受Center安排；ORICON記錄現場反應與她的困惑。這是有來源的公開片段，不替她補寫未公開心情，也不代表所有觀眾或玩家感受一致。

2016年3月9日正式發售的43rd單曲題為《君はメロディー》；KING RECORDS列出與公告相符的21人主打曲編制，包含五位過往成員。它可以成為玩家錯過2015年公告後才認出的回聲，也可以令舊飯回想、令新飯首次查找過往成員，或只把它當成當期作品。前田、大島、板野、篠田的資料是曾任AKB成員後參與本作，不可標成2016年仍在籍；現役、畢業與商品列名要分清。

## 可轉成多種人生的互動草稿（未實玩）

1. **劇場十周年目標先出現**：玩家是學生、家中已有AKB話題的人，可能把2015年12月8日記成倒數；另一個剛接觸者可能只讀到報紙標題，或到畢業日確認後才重新拼起時間線。角色不會自動到劇場。
2. **晨間劇與輪班表**：同住家人固定開《あさが来た》、學生早餐時聽到副歌、醫護或夜班者因輪班錯過播出、海外角色稍後由朋友分享歌名，各自形成不同的認知節點；未看過的人不會被補寫成「全國都聽過」。
3. **札幌當日的標題揭曉**：札幌生活圈、旅客、在別縣工作的家人與海外網路讀者可能經由現場公告或後續報道遇到消息。交通、放假、活動券與免費舞台分開判斷，任何一種都不證明玩家握手成功。
4. **照片會規則改變**：已申請的人可以重新選擇等待、按公告條件詢問退款或不再追蹤；沒有申請的人可在論壇讀到爭論，也可完全略過。遊戲不能替玩家虛構曾提交意見或退到款。
5. **福岡公布實際日期**：輪班者可因工作表先確認能否請假，學生需考慮校曆與家庭交通，遠方玩家可能只收藏報道；仍可選擇祝福、沉默、延後關注或轉看次世代，不用強迫悲傷或消費。
6. **八場Producer公演的取捨**：不同主題和cast是一組有限時段的公開計劃，並附抽選応募路徑。玩家可以只選一場、抽不中、因休假不申請、待事後報道，或只關注15期生如何決定一場setlist；沒有來源的抽選率不會用固定百分比代替。
7. **四種盤與預算**：有可支配收入者可按曲目選一個版本；家庭共用播放器的人可能只聽主打或《365日の紙飛行機》；無錢或不願買的人仍可走電視、店內試聽、借碟、朋友交流及後來回聽路線。任何投票、隨機生寫真或活動応募都不換算私人好感。
8. **初週數字的短暫落差**：玩家可看到「首週未達百萬」標題而有短暫落差，也可留意它仍是週榜第一、之後第三週達百萬，或不追數字只聽歌。無感與退出話題都是有效選項。
9. **舊人回來與新飯認識**：43rd的OG合作對不同年代入坑者有不同資訊量。老飯可把曾見過的成員與新選拔連起來；新飯可只認識現役成員；回坑者可能事後查證畢業年份。稱號由玩家是否閱讀、分享、看回顧或錯過形成，不以花費和熬夜作成就門檻。

以上均是依公開時間線設計的情境草稿；沒有角色實際收看、購買、投票、退貨、到場或情緒反應資料，尚未接入runtime、存檔或replay。

## 成員題材與本批界線

本批新增96筆來源具名成員工作候選：42nd主打曲16人、劇集主題曲16人、Type A的「次世代選抜」16人、43rd公布計劃21人、2016年《君はメロディー》實際作品名單21人，以及高橋みなみ五個不同公開時間點和山本彩的首度AKB Center公告題材。這些是共享公開作品／公告題材，不是96位不同成員、獨立名場面或96位現場觀眾。期別與特殊路徑沿用既有唯一身份；1.5期篠田麻里子保留在同一成員身份表。只對已有相應來源與已核年份支撐者標記可計數，不補造完整在籍期；已核人年分母仍unknown。

H203新增19來源、17主張、16群體事件列與96筆成員題材候選。沿用H202已有的札幌握手活動、500円劇場公演安排、12月6日ホテルフェスティバル、12月8日周年cast預告及周年公演資料，不複製既有事件。官方11月10／11月11新聞直連今日404，僅保留可見索引並明示；ORICON週榜第一週新聞本文今日timeout，首週報道以同期報道作支持，905,490的年度數字另由ORICON年榜直接支持。所有榜單及認證口徑分開。這是research-only批次，不改runtime、v0.11凍結或存檔格式。

## 來源

- [ORICON：高橋みなみ於2014年劇場9周年公布畢業目標](https://www.oricon.co.jp/news/2045607/full/)
- [日刊スポーツ：山本彩與《あさが来た》主題歌《365日の紙飛行機》](https://www.nikkansports.com/entertainment/akb48/news/1525080.html)
- [ORICON：札幌公告42nd《唇にBe My Baby》標題](https://www.oricon.co.jp/news/2061979/full/)
- [AKB48官方11月10日照片會主題變更（現為索引來源）](https://www.akb48.co.jp/news/detailpage/1219755)、[11月11日退款安排（現為索引來源）](https://www.akb48.co.jp/news/detailpage/1224289)
- [日刊スポーツ：2015年11月23日公布實際畢業日期](https://www.nikkansports.com/entertainment/akb48/news/1570226.html)、[ORICON：8場高橋みなみProducer公演公告](https://www.oricon.co.jp/news/2062748/full/)
- [KING RECORDS：42nd Type A曲目、成員與応募券](https://www.kingrecords.co.jp/cs/g/gKIZM-401/)、[AKB48官方：發售日與Type A–D資料](https://www.akb48.co.jp/news/detailpage/1593957)、[MANTANWEB：版本與初回／通常盤差異](https://mantan-web.jp/article/20151210dog00m200031000c.html)
- [ORICON：12月8日店着日81.3萬枚與累計總銷量紀錄](https://www.oricon.co.jp/news/2063584/)、[Livedoor轉載同期初週榜報道](https://news.livedoor.com/article/detail/10956999/)、[ORICON 2015年年榜](https://bigiphealthcheck.oricon.co.jp/special/48546/2/)
- [ORICON：第三週突破百萬及回到週榜第一](https://www.oricon.co.jp/news/2064584/)、[RIAJ《THE RECORD》2016年2月號](https://adm.riaj.or.jp/sites/default/files/2025-05/c7e1ac7b76184e30961fcd7b454d152f7490588775744497106.pdf)、[ORICON 2016年1月回顧初週百萬連續紀錄](https://www.oricon.co.jp/news/2064999/full/)
- [ORICON：43rd計劃、OG回歸及高橋みなみ公開反應](https://www.oricon.co.jp/news/2063929/full/)、[AKB48官方discography：43rd《君はメロディー》2016年3月9日](https://www.akb48.co.jp/about/discography)、[KING RECORDS：實際發售與21人歌曲名單](https://www.kingrecords.co.jp/cs/g/gKIZM-413/)

僅保存來源metadata與有限事實摘要，不鏡像MV、歌曲、照片、完整新聞或演出片段。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const makeSource = (id, title, url, published_at, publication_date_status, source_level, observed_via, content_sensitivity, related_claims) => ({
  id, title, url, published_at, publication_date_status, retrieved_at: '2026-10-29', source_level,
  observed_via, content_sensitivity, rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: related_claims,
});
const newSources = [
  makeSource('AKB15-S1102', 'ORICON同期報道：高橋みなみ於劇場9周年公布2015-12-08為畢業目標', 'https://www.oricon.co.jp/news/2045607/full/', '2014-12-08', 'Contemporaneous report dated 2014-12-08; this is an approximate target one year ahead, not the final departure date.', 'B_contemporaneous_full_speech_report', 'Reports the 9th-anniversary theater speech and the target of leaving around the 10th theater anniversary on 2015-12-08. Distinguish target from the actual date announced on 2015-11-23.', 'public_graduation_intention_and_anniversary_speech', ['AKB15-C1096']),
  makeSource('AKB15-S1103', '日刊スポーツ同期報道：AKB48演唱《あさが来た》主題歌與山本彩Center', 'https://www.nikkansports.com/entertainment/akb48/news/1525080.html', '2015-08-19', 'Contemporaneous report dated 2015-08-19 about the 2015-08-18 announcement and planned 2015-09-28 drama start.', 'B_contemporaneous_entertainment_report', 'Reports the theme song announcement, Yamamoto Sayaka’s first AKB48-song center, and the planned morning-drama start date. It does not establish household access or any player’s viewing.', 'public_theme_song_and_member_work_announcement', ['AKB15-C1097']),
  makeSource('AKB15-S1104', 'ORICON同期報道：札幌握手活動公布42nd《唇にBe My Baby》', 'https://www.oricon.co.jp/news/2061979/full/', '2015-11-07', 'Contemporaneous report dated 2015-11-07 for the Sapporo handshake event and planned 2015-12-09 release.', 'B_contemporaneous_event_and_single_announcement_report', 'Reports the title announcement, release plan, and the description of the single as Takahashi Minami’s final single and first solo center for a major-label A-side; exact graduation date was not yet fixed.', 'public_single_announcement_and_center_work', ['AKB15-C1098']),
  makeSource('AKB15-S1105', 'AKB48官方新聞索引：42nd照片會取消按日主題', 'https://www.akb48.co.jp/news/detailpage/1219755', '2015-11-10', 'Official search-index text preserves the dated notice and its main text; direct page returned 404 on 2026-10-29.', 'A_official_notice_search_index_only', 'The indexed official notice says the themed dress/hair rules were removed after receiving many opinions preferring member-specific appearance choices. Direct content is not currently retrievable; no respondent count or outcome is inferred.', 'public_event_rule_change_and_reported_feedback', ['AKB15-C1099']),
  makeSource('AKB15-S1106', 'AKB48官方新聞索引：照片會規則變更後退款安排', 'https://www.akb48.co.jp/news/detailpage/1224289', '2015-11-11', 'Official news index dated 2015-11-11 names the refund notice; direct page returned 404 on 2026-10-29.', 'A_official_notice_search_index_only', 'The official index lists a refund-response notice for the 42nd theater-disc photo-session event. Available indexed content is treated as an access option only; refunds requested or issued are not counted.', 'public_purchase_refund_access_notice', ['AKB15-C1100']),
  makeSource('AKB15-S1107', '日刊スポーツ同期報道：高橋みなみ公布2016-03-28畢業日', 'https://www.nikkansports.com/entertainment/akb48/news/1570226.html', '2015-11-23', 'Contemporaneous report dated 2015-11-23 about an announcement at the Fukuoka handshake event.', 'B_contemporaneous_event_announcement_report', 'Reports the 2016-03-26/27 graduation concerts, 2016-03-28 theater graduation performance, and the last national handshake context. This updates the prior approximate target; it does not establish player attendance.', 'public_graduation_schedule_and_handshake_event', ['AKB15-C1101']),
  makeSource('AKB15-S1108', 'ORICON同期報道：高橋みなみProducer 8場公演與各場演目安排', 'https://www.oricon.co.jp/news/2062748/full/', '2015-11-23', 'Contemporaneous report dated 2015-11-23 for shows planned in February 2016.', 'B_contemporaneous_production_show_announcement', 'Reports eight planned theater shows with distinct theme, cast and song lists, sister-group participation, and a 15th-generation setlist-selection instruction. This is a schedule announcement, not proof that an individual bought or won entry.', 'public_theater_show_plan_and_lottery_route', ['AKB15-C1102']),
  makeSource('AKB15-S1109', 'KING RECORDS官方：42nd Type A商品與成員曲目', 'https://www.kingrecords.co.jp/cs/g/gKIZM-401/', '2015-12-09', 'Official product page lists the historical 2015-12-09 release date and Type A contents.', 'A_official_label_product_catalogue', 'Lists Type A release, tracks and singer credits; both first-press and standard versions include Request Hour ballots and a lottery application for Takahashi Minami-produced shows, with date then unspecified. Product information is not a purchase or entry record.', 'official_product_tracks_and_bonus_rules', ['AKB15-C1103']),
  makeSource('AKB15-S1110', 'AKB48官方：42nd發售日貼文與Type A–D、応募券、活動券說明', 'https://www.akb48.co.jp/news/detailpage/1593957', '2015-12-09', 'Official release-day cafe/shop post dated 2015-12-09; directly readable during this research turn.', 'A_official_release_day_product_post', 'Lists Type A-D tracks and videos, random photo and event-ticket differences, ballots, and the producer-show lottery entry. Not every product option is equivalent; lottery entry does not guarantee a place.', 'official_product_variants_and_optional_access', ['AKB15-C1103']),
  makeSource('AKB15-S1111', 'MANTANWEB同期商品報道：42nd四種Type與初回／通常盤差異', 'https://mantan-web.jp/article/20151210dog00m200031000c.html', '2015-12-11', 'Contemporaneous product report dated 2015-12-11 after release.', 'B_contemporaneous_product_and_track_report', 'Reports the 2015-12-09 release, four product types, listed before-tax price and Type A-D graduation-themed video features; first-press and standard editions have distinct inserts. It does not imply any player bought them.', 'public_product_variant_and_price_context', ['AKB15-C1104']),
  makeSource('AKB15-S1112', 'ORICON同期報道：12月8日店着81.3萬枚與總銷量紀錄', 'https://www.oricon.co.jp/news/2063584/', '2015-12-09', 'Contemporaneous ORICON report dated 2015-12-09; reports store-arrival day 2015-12-08 and formal release 2015-12-09.', 'B_primary_chart_and_cumulative_sales_report', 'Reports an estimated 813,000 copies on the store-arrival date and a daily chart first place, then compares group catalog totals with B’z. Copies are not people; store-arrival day is not the official release date.', 'public_chart_and_catalog_sales_measurement', ['AKB15-C1105']),
  makeSource('AKB15-S1113', 'Livedoor轉載同期報道：首週約90.5萬枚並列週榜第一', 'https://news.livedoor.com/article/detail/10956999/', '2015-12-15', 'Contemporaneous syndicated report dated 2015-12-15; direct ORICON weekly article currently times out, while ORICON annual chart separately confirms 905,490 copies for 2015.', 'B_contemporaneous_syndicated_weekly_chart_report', 'The syndicated story attributes the 905,000 rounded first-week figure and first place to ORICON’s weekly singles chart. Retain its secondary-report status and do not call it an exact independent-buyer count.', 'public_weekly_chart_measurement_secondary_report', ['AKB15-C1106']),
  makeSource('AKB15-S1114', 'ORICON：2015年年間單曲榜《唇にBe My Baby》', 'https://bigiphealthcheck.oricon.co.jp/special/48546/2/', '2015-12-23', 'ORICON annual ranking published 2015-12-23 and updated 2015-12-28.', 'B_primary_annual_chart_report', 'Ranks the single fourth in the 2015 annual chart with estimated cumulative 905,490 copies. This is the annual chart window and is not added to the first-week figure.', 'public_annual_chart_measurement', ['AKB15-C1107']),
  makeSource('AKB15-S1115', 'ORICON同期報道：第三週回榜首並累積達100.2萬枚', 'https://www.oricon.co.jp/news/2064584/', '2015-12-29', 'Contemporaneous chart report dated 2015-12-29 for the chart issued 2016-01-04.', 'B_primary_weekly_chart_report', 'Reports 71,000 copies in week three, cumulative 1.002 million, a return to first place, and 24th/23rd million-copy work streak records. Do not infer unique purchasers or universal response.', 'public_third_week_chart_and_cumulative_measure', ['AKB15-C1108']),
  makeSource('AKB15-S1116', 'RIAJ《THE RECORD》2016年2月號：2015年12月度Million認證', 'https://adm.riaj.or.jp/sites/default/files/2025-05/c7e1ac7b76184e30961fcd7b454d152f7490588775744497106.pdf', '2016-02', 'RIAJ issue is titled February 2016 and lists the December 2015 certification table; the precise first-online date is not inferred.', 'A_industry_association_certification_bulletin', 'Lists「唇にBe My Baby」as Million in the December 2015 certification table. This later publication is not a result available from the December 2015 announcement and is not an ORICON sales count.', 'industry_certification_published_after_chart_window', ['AKB15-C1109']),
  makeSource('AKB15-S1117', 'ORICON 2016年回顧：初週百萬連續紀錄止於21作', 'https://www.oricon.co.jp/news/2064999/full/', '2016-01-09', 'Retrospective report dated 2016-01-09; later knowledge, not a December 2015 contemporaneous game trigger.', 'B_primary_later_chart_history_retrospective', 'States that the 21-work consecutive first-week million record ended with「唇にBe My Baby」at an initial 905,000 copies. The article also frames its own industry analysis; do not turn that opinion into universal public sentiment.', 'later_chart_record_context_and_editorial', ['AKB15-C1110']),
  makeSource('AKB15-S1118', 'ORICON同期報道：43rd 10周年企劃與四位畢業成員回歸公告', 'https://www.oricon.co.jp/news/2063929/full/', '2015-12-16', 'Report dated 2015-12-16 about the 2015-12-15 announcement at the 5th AKB48 Kouhaku.', 'B_contemporaneous_announcement_and_public_stage_report', 'Lists sixteen selected active members, Takahashi Minami, and former members 前田敦子、大島優子、板野友美、篠田麻里子 for the planned 43rd single; records public remarks and the audience response. This is an announcement, not proof of the future release or any player’s attendance.', 'public_future_single_roster_and_reported_stage_response', ['AKB15-C1111']),
  makeSource('AKB15-S1119', 'AKB48官方discography：43rd《君はメロディー》發售日期', 'https://www.akb48.co.jp/about/discography', null, 'Current official discography index lists 2016-03-09 for 43rd「君はメロディー」; page publication date is unknown.', 'A_official_discography_index', 'Official catalog lists the 43rd title and 2016-03-09 release date. It confirms the eventual outcome but not a player’s awareness or attendance.', 'official_future_announcement_outcome', ['AKB15-C1112']),
  makeSource('AKB15-S1120', 'KING RECORDS官方：43rd《君はメロディー》Type A實際歌手名單', 'https://www.kingrecords.co.jp/cs/g/gKIZM-413/', '2016-03-09', 'Official product page lists the 2016-03-09 release and the recorded All Stars and coupling-track members.', 'A_official_label_product_catalogue', 'Lists 21 title-track singers including the four alumni and Takahashi announced in December, plus next-generation and sister-group tracks. This is a credited work record, not proof all members stayed active through the release date.', 'official_product_release_and_credited_work', ['AKB15-C1112']),
];

const makeClaim = (id, claim, source_ids, event_date, known_since, verification_status, claim_type, module) => ({
  id, claim, source_ids: [...new Set(source_ids)], event_date, known_since,
  date_precision: 'Dates and later knowledge are separate; only the cited public release, announcement or later record is claimed.',
  verification_status, claim_type, module,
  sensitivity: 'public group work, event access, member public work, chart history or attributed public remarks',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
});
const newClaims = [
  makeClaim('AKB15-C1096', 'ORICON 2014-12-08報道記錄高橋みなみ在劇場9周年公演宣布，以2015-12-08劇場10周年為畢業目標；這是約定目標，不是最終離隊日期。', ['AKB15-S1102'], '2014-12-08', '2014-12-08', 'contemporaneous_report_of_approximate_graduation_target', '2014_TAKAHASHI_GRADUATION_TARGET', 'Keep public intention distinct from the exact date announced nearly a year later.'),
  makeClaim('AKB15-C1097', '日刊スポーツ2015-08-19報道指AKB48將演唱NHK晨間劇「あさが来た」主題曲「365日の紙飛行機」，山本彩首次為AKB48歌曲擔任Center；劇集當時預定9月28日開始。報道證明公告，不證明所有地區播出、角色家庭設備或個人收看。', ['AKB15-S1103'], '2015-08-18', '2015-08-19', 'contemporaneous_report_of_theme_announcement_and_scheduled_drama_start', '2015_ASADORA_THEME_AND_YAMAMOTO_CENTER', 'Model everyday media access conditionally; no universal exposure or reception.'),
  makeClaim('AKB15-C1098', 'ORICON報道指2015-11-07札幌握手活動公布42nd標題「唇にBe My Baby」及12月9日發售計劃，並介紹為高橋みなみ最後一張單曲、她首次擔任AKB48主流單曲A面單獨Center；當時仍沿用2014年「以2015年12月為目標」的說法，正式畢業日期尚未公布。', ['AKB15-S1104'], '2015-11-07', '2015-11-07', 'contemporaneous_single_title_reveal_before_exact_graduation_date', '2015_42ND_TITLE_REVEAL_AND_LAST_SINGLE_FRAMING', 'Related to the already-stored Sapporo event; this does not prove the player attended.'),
  makeClaim('AKB15-C1099', 'AKB48官方2015-11-10索引文字記錄：42nd劇場盤照片會取消按日統一衣裝／髮型主題，公告把改動連繫至粉絲希望各成員可自行決定出場造型的意見。直連頁目前404；意見人數、退款數量與玩家是否曾提交意見未知。', ['AKB15-S1105'], '2015-11-10', '2015-11-10', 'official_search_index_only_rule_change_notice', '2015_42ND_PHOTO_SESSION_THEME_CHANGE', 'Index-only source; no feedback count or individual complaint is asserted.'),
  makeClaim('AKB15-C1100', 'AKB48官方2015-11-11新聞索引列出42nd劇場盤照片會規則變更後的退款處理公告。頁面直連目前404，因此只記作官方索引可見的可選售後路徑，不推定任何人申請或獲退款。', ['AKB15-S1106'], '2015-11-11', '2015-11-11', 'official_search_index_only_refund_notice', '2015_42ND_PHOTO_SESSION_REFUND_OPTION', 'A refund option is not proof of a specific purchase or refund.'),
  makeClaim('AKB15-C1101', '日刊スポーツ報道指高橋みなみ於2015-11-23福岡握手活動公布2016-03-26、27畢業演唱會及3月28日AKB48劇場畢業公演；報道亦稱她把該場視作最後一次全國握手活動，並指出團體主要活動於2015年底結束。這是日期與公開活動安排，不是玩家請假、購票或到場證明。', ['AKB15-S1107'], '2015-11-23', '2015-11-23', 'contemporaneous_report_of_exact_date_and_final_national_handshake_context', '2015_TAKAHASHI_EXACT_GRADUATION_DATE', 'Replace the old target with the newly announced date without backdating player knowledge.'),
  makeClaim('AKB15-C1102', 'ORICON 2015-11-23報道公布2016年2月的高橋みなみProducer公演共8場，場場更換主題、曲目與出演者並包含姊妹團成員；其中「いちごちゃんず公演」由15期生決定setlist的安排亦在公告中。這是計劃公告，不證明每場按表演出或玩家中選。', ['AKB15-S1108'], '2015-11-23', '2015-11-23', 'contemporaneous_announcement_of_eight_planned_producer_shows', '2015_TAKAHASHI_EIGHT_PRODUCED_SHOWS_PLAN', 'Schedules, casts and lottery access remain distinct from attendance.'),
  makeClaim('AKB15-C1103', 'KING RECORDS官方Type A商品頁列2015-12-09發售、AKB48歌曲成員名單與Type A曲目，包含「唇にBe My Baby」「365日の紙飛行機」「君を君を君を…」及Team A曲。頁面列兩種Request Hour投票券及高橋みなみProducer公演応募抽選券；抽選券不等於中選或入場。', ['AKB15-S1109','AKB15-S1110'], '2015-12-09', '2015-12-09', 'official_label_product_listing_cross_checked_with_official_release_day_post', '2015_42ND_TYPE_A_TRACKS_AND_OPTIONAL_APPLICATIONS', 'Keep product variants and any lottery/application distinct; purchase is never mandatory.'),
  makeClaim('AKB15-C1104', 'MANTANWEB 2015-12-11報道確認42nd於12月9日發售，含Type A–D、初回限定盤與通常盤及各Type不同的畢業主題DVD內容，並列當時未稅標價。這是同期商品資訊，不證明角色買了哪個版本。', ['AKB15-S1111'], '2015-12-09', '2015-12-11', 'contemporaneous_product_review_of_four_types_and_edition_features', '2015_42ND_PRODUCT_VERSION_CHOICES', 'Price has historical tax context and must not be treated as an immutable current price.'),
  makeClaim('AKB15-C1105', 'ORICON 2015-12-09報道稱「唇にBe My Baby」正式發售日為12月9日、12月8日店着日推定售出81.3萬枚並列當日日榜第一；此數字也使報道所述AKB48單曲總銷量超越B’z。店着日、發售日和總曲庫銷量分開，枚數不是人數。', ['AKB15-S1112'], '2015-12-08/2015-12-09', '2015-12-09', 'contemporaneous_primary_report_of_store_arrival_and_daily_chart', '2015_42ND_STORE_ARRIVAL_AND_CATALOG_RECORD', 'Do not treat the sales milestone as individual purchases or 12/8 product release.'),
  makeClaim('AKB15-C1106', '同期轉載報道把2015-12-21付ORICON週榜列為AKB48首位，首週約90.5萬枚。ORICON週榜原文本輪無法直接讀取；年度榜另直接列905,490枚。使用約數及明確標示轉載層級，不將其說成獨立買家數。', ['AKB15-S1113'], '2015-12-21', '2015-12-15', 'contemporaneous_syndicated_report_attributing_rounded_weekly_result_to_oricon', '2015_42ND_FIRST_WEEK_CHART_RESULT', 'Distinguish first-week million streak from later cumulative million status.'),
  makeClaim('AKB15-C1107', 'ORICON 2015年年榜把「唇にBe My Baby」列第4，推定累積905,490枚，發售日列2015-12-09。年度榜窗口與週榜報道分開保存；不將這個數字與店着、週榜或RIAJ相加。', ['AKB15-S1114'], '2015', '2015-12-23', 'ORICON_primary_annual_chart', '2015_42ND_ANNUAL_CHART_RESULT', 'Annual chart window is a separate measure and not a unique-person count.'),
  makeClaim('AKB15-C1108', 'ORICON 2015-12-29報道指「唇にBe My Baby」第三週售出7.1萬枚、在2016-01-04付週榜回升第一，累積推定100.2萬枚；AKB48作品數百萬記錄為24作、連續23作。這糾正只看首週的片面結論，不代表每個玩家都追蹤銷量。', ['AKB15-S1115'], '2015-12-29', '2015-12-29', 'ORICON_primary_weekly_report_of_third_week_cumulative_million', '2015_42ND_THIRD_WEEK_CUMULATIVE_MILLION', 'Charted copies are not attendees, households, votes or fans.'),
  makeClaim('AKB15-C1109', 'RIAJ《THE RECORD》2016年2月號於2015年12月認證表把「唇にBe My Baby」列為「ミリオン」。這是後來公布的產業認證；認證月份、公開時間和ORICON榜單各自保留，不能回填成玩家在2015年12月已知的資訊。', ['AKB15-S1116'], '2015-12', '2016-02', 'official_RIAJ_monthly_certification_published_in_later_issue', '2015_42ND_RIAJ_DECEMBER_MILLION_CERTIFICATION', 'RIAJ certification category differs from charted sales and is revealed later.'),
  makeClaim('AKB15-C1110', 'ORICON 2016-01-09回顧稱連續初週百萬紀錄在「唇にBe My Baby」停止於21作。這是2016年回顧才可使用的歷史整理，且該文對業界形勢的分析屬編輯觀點，不能改寫成全體粉絲共識。', ['AKB15-S1117'], '2015-12-15', '2016-01-09', 'later_ORICON_retrospective_of_first_week_streak', '2016_ORICON_FIRST_WEEK_MILLION_STREAK_RETROSPECTIVE', 'Later knowledge and editorial framing are not 2015 universal sentiment.'),
  makeClaim('AKB15-C1111', 'ORICON 2015-12-16報道回顧，12月15日第5回AKB48紅白対抗歌合戦公布次年43rd單曲：16位選拔者之外，仍在籍的高橋みなみ及四位畢業成員前田敦子、大島優子、板野友美、篠田麻里子也將參與。報道記載高橋公開表示她前一日仍以42nd為最後單曲接受Center安排；這是有來源的公開場面與媒體描述，不是代言所有人的感受。', ['AKB15-S1118'], '2015-12-15', '2015-12-16', 'contemporaneous_report_of_announced_43rd_roster_and_attributed_public_remarks', '2015_43RD_DREAM_TEAM_ANNOUNCEMENT_AND_TAKAHASHI_TWIST', 'The announcement is prospective; departed members are not marked active in 2015.'),
  makeClaim('AKB15-C1112', 'AKB48官方discography及KING RECORDS商品頁確認43rd單曲「君はメロディー」於2016-03-09發售；Type A主打歌列出與2015年12月公告相符的21位歌唱者，其中包括四位畢業成員及高橋みなみ。商品列名只證明該次作品工作，不延長畢業成員的AKB在籍期。', ['AKB15-S1119','AKB15-S1120'], '2016-03-09', '2016-03-09', 'official_discography_and_label_credit_for_later_43rd_release', '2016_43RD_KIMI_WA_MELODY_RELEASE_OUTCOME', 'Use as a delayed callback; distinguish credited alumni from active membership.'),
];
for (const source of newSources) source.claims = newClaims.filter((claim) => claim.source_ids.includes(source.id)).map((claim) => claim.id);

const makeEvent = (id, event_date, known_since, kind, source_ids, claim_ids, actual_attendance, scope_note, related_event_ids = [], member_names_ja = []) => ({
  id, generation: null, member_ids: [], member_names_ja, event_date, known_since, kind, source_ids, claim_ids,
  actual_attendance, playability: 'research_only; exposure, work and family schedule, purchase, travel, lottery outcome and personal response are conditional and not implemented',
  group_relation: 'Shared public group work is a source-backed topic; member records and player biography remain separate.',
  related_event_ids, verification_status: 'source-backed public event, announcement, product, chart report or later record; limitations are recorded in scope_note', scope_note,
});
const titleNames = ['入山杏奈','柏木由紀','加藤玲奈','木﨑ゆりあ','北原里英','小嶋陽菜','指原莉乃','島崎遥香','高橋みなみ','松井珠理奈','峯岸みなみ','宮澤佐江','宮脇咲良','山本彩','横山由依','渡辺麻友'];
const paperNames = ['入山杏奈','柏木由紀','加藤玲奈','木﨑ゆりあ','北原里英','小嶋陽菜','兒玉遥','指原莉乃','島崎遥香','高橋みなみ','松井珠理奈','宮脇咲良','山本彩','横山由依','渡辺麻友','渡辺美優紀'];
const nextGenNames = ['大島涼花','大和田南那','岡田奈々','川本紗矢','小嶋真子','兒玉遥','込山榛香','坂口渚沙','高橋朱里','谷口めぐ','田野優花','西野未姫','向井地美音','武藤十夢','村山彩希','渡辺美優紀'];
const dreamNames = ['入山杏奈','柏木由紀','加藤玲奈','木﨑ゆりあ','北原里英','小嶋陽菜','指原莉乃','島崎遥香','松井珠理奈','峯岸みなみ','宮澤佐江','宮脇咲良','向井地美音','山本彩','横山由依','渡辺麻友','高橋みなみ','前田敦子','大島優子','板野友美','篠田麻里子'];
const newEvents = [
  makeEvent(eventIds[0], '2014-12-08', '2014-12-08', 'theater_ninth_anniversary_graduation_target_announcement', ['AKB15-S1102'], ['AKB15-C1096'], 'ORICON reports a public target announcement at the 9th-anniversary theater performance; the target was not an exact departure date.', 'Do not treat the 2015-12-08 target as the eventual graduation date. The player could learn it then, through later coverage, or never.', [], ['高橋みなみ']),
  makeEvent(eventIds[1], '2015-08-18', '2015-08-19', 'asadora_365_paper_airplane_theme_announcement', ['AKB15-S1103'], ['AKB15-C1097'], 'A contemporaneous report says the theme was announced and the drama was scheduled to start on 2015-09-28.', 'The song can enter a routine through the drama, a household member or later music discovery; reception, local availability and listening remain unknown.', [], ['山本彩']),
  makeEvent(eventIds[2], '2015-11-07', '2015-11-07', '42nd_single_title_revealed_at_sapporo_handshake_event', ['AKB15-S1104'], ['AKB15-C1098'], 'ORICON reports the title reveal at the same Sapporo handshake event already represented in H202.', 'This adds the title announcement to the existing event; do not duplicate the event attendance, free stage, travel or ticket facts.', ['akb-2015-41st-halloween-night-sapporo-open-stage-scheduled-2015-11-07'], ['高橋みなみ']),
  makeEvent(eventIds[3], '2015-11-10', '2015-11-10', '42nd_theater_photo_session_daily_theme_removed', ['AKB15-S1105'], ['AKB15-C1099'], 'The official search index preserves the notice that daily photo-session appearance themes were removed.', 'Direct page unavailable. Keep index-only status and do not invent who submitted feedback, count applicants or infer an actual refund.', [], []),
  makeEvent(eventIds[4], '2015-11-11', '2015-11-11', '42nd_theater_photo_session_refund_notice_indexed', ['AKB15-S1106'], ['AKB15-C1100'], 'The official news index lists a refund-response notice after the photo-session rule update.', 'The page is index-only today; notice visibility is not evidence of any individual purchase or refund.', [], []),
  makeEvent(eventIds[5], '2015-11-23', '2015-11-23', 'takahashi_exact_graduation_date_announced_at_fukuoka_event', ['AKB15-S1107'], ['AKB15-C1101'], 'Contemporaneous report places the announcement at the Fukuoka handshake event and gives concert dates 2016-03-26/27 and theater date 2016-03-28.', 'Separate this confirmed date from the 2014 approximate target. The report calls it her last national handshake event; individual attendance is not inferred.', [], ['高橋みなみ']),
  makeEvent(eventIds[6], '2015-11-23', '2015-11-23', 'eight_takahashi_produced_shows_announced_for_february_2016', ['AKB15-S1108'], ['AKB15-C1102'], 'ORICON reports an eight-show plan with changing theme, cast and song selections, plus a 15th-generation setlist decision instruction.', 'This was a future schedule announcement; eligibility, lottery odds, actual performance and player time off are separate unknowns.', [], ['高橋みなみ']),
  makeEvent(eventIds[7], '2015-12-08', '2015-12-09', '42nd_store_arrival_day_and_daily_sales_record_report', ['AKB15-S1112'], ['AKB15-C1105'], 'ORICON reports 813,000 estimated copies on the store-arrival date and daily chart first place; formal release was the following day.', 'Theater anniversary, store delivery and formal release are three related but distinct facts. Copy counts are not individual buyers.', [], []),
  makeEvent(eventIds[8], '2015-12-09', '2015-12-09', '42nd_single_release_product_versions_and_track_credits', ['AKB15-S1109','AKB15-S1110','AKB15-S1111'], ['AKB15-C1103','AKB15-C1104'], 'Official product pages and a contemporaneous report identify release date, tracks, singer credits, version differences and optional ballot/lottery inserts.', 'No product purchase is needed for awareness or playability. An insert, random photo or lottery application is not guaranteed access or private member affection.', [], [...titleNames, ...paperNames, ...nextGenNames]),
  makeEvent(eventIds[9], '2015-12-21', '2015-12-15', '42nd_first_week_weekly_chart_result', ['AKB15-S1113'], ['AKB15-C1106'], 'A contemporaneous syndicated report attributes rounded 905,000 copies and first place to the ORICON 2015-12-21 chart.', 'The source is a syndicated secondary report; the direct ORICON article timed out. The annual chart and third-week report are separate measures.', [], []),
  makeEvent(eventIds[10], '2015', '2015-12-23', '42nd_oricon_annual_chart_result', ['AKB15-S1114'], ['AKB15-C1107'], 'ORICON lists the title at #4 for 2015 with estimated cumulative 905,490 copies.', 'Annual ranking is not added to first-week or store-arrival figures.', [], []),
  makeEvent(eventIds[11], '2015-12-29', '2015-12-29', '42nd_third_week_cumulative_million_and_return_to_first', ['AKB15-S1115'], ['AKB15-C1108'], 'ORICON reports 71,000 copies for week three, cumulative 1.002 million and a return to weekly first place.', 'This corrects the narrow first-week headline without claiming every player noticed the chart.', [], []),
  makeEvent(eventIds[12], '2015-12', '2016-02', '42nd_riaj_million_certification_published_in_february_issue', ['AKB15-S1116'], ['AKB15-C1109'], 'RIAJ’s February 2016 issue lists the December 2015 Million category.', 'The certification was published later than the sales period. Keep RIAJ certification distinct from ORICON chart estimates.', [], []),
  makeEvent(eventIds[13], '2015-12-15', '2016-01-09', 'oricon_later_first_week_million_streak_retrospective', ['AKB15-S1117'], ['AKB15-C1110'], 'ORICON’s 2016-01-09 retrospective says the 21-work first-week-million sequence ended with this release.', 'This is later history knowledge and an editorial report, not an event every player knew in December 2015.', [], []),
  makeEvent(eventIds[14], '2015-12-15', '2015-12-16', '43rd_10th_anniversary_single_dream_team_announced', ['AKB15-S1118'], ['AKB15-C1111'], 'ORICON reports the 2015-12-15 announcement of 16 selections, Takahashi Minami and four graduated members for a planned 43rd single.', 'Public remarks and reported audience response are attributed to the article; alumni are not shown as 2015 active members.', [], dreamNames),
  makeEvent(eventIds[15], '2016-03-09', '2016-03-09', '43rd_kimi_wa_melody_official_release_and_credited_lineup', ['AKB15-S1119','AKB15-S1120'], ['AKB15-C1112'], 'AKB48 discography and King Records product catalogue confirm the 43rd title, release date and 21 credited singers.', 'This is the later outcome of a 2015 announcement. A former member’s song credit does not extend her AKB48 membership.', [], dreamNames),
];

const normalizeName = (name) => name.normalize('NFKC').replace(/\s/g, '');
const membersByName = new Map(coverage.members.map((member) => [normalizeName(member.name_ja ?? ''), member]));
const verifiedYears = new Set(coverage.member_years.map((row) => `${row.member_id}:${row.year}`));
const memberRows = [];
const addSharedRows = (names, config) => {
  for (const name of names) memberRows.push({ name, ...config });
};
addSharedRows(titleNames, { eventDate: '2015-12-09', knownSince: '2015-12-09', topic: '2015_42nd_title_track_shared_credit', event: eventIds[8], sources: ['AKB15-S1109'], claims: ['AKB15-C1103'], kind: '2015_42nd_title_track_official_credit_candidate', role: 'Named in the official 42nd title-track singer list; shared song credit only, with no player listening or fan relationship inferred.' });
addSharedRows(paperNames, { eventDate: '2015-12-09', knownSince: '2015-12-09', topic: '2015_42nd_365_paper_airplane_theme_track_shared_credit', event: eventIds[8], sources: ['AKB15-S1103','AKB15-S1109'], claims: ['AKB15-C1097','AKB15-C1103'], kind: '2015_42nd_365_paper_airplane_official_credit_candidate', role: 'Named in the official「365日の紙飛行機」track credit, linked to the sourced asadora-theme announcement; shared work only.' });
addSharedRows(nextGenNames, { eventDate: '2015-12-09', knownSince: '2015-12-09', topic: '2015_42nd_kimi_wo_kimi_wo_kimi_wo_next_generation_track_shared_credit', event: eventIds[8], sources: ['AKB15-S1109'], claims: ['AKB15-C1103'], kind: '2015_42nd_next_generation_track_official_credit_candidate', role: 'Named in the official「君を君を君を…」次世代選抜 track credit; a shared release credit, not an individual scene.' });
addSharedRows(dreamNames, { eventDate: '2015-12-15', knownSince: '2015-12-16', topic: '2015_43rd_dream_team_future_roster_announcement', event: eventIds[14], sources: ['AKB15-S1118'], claims: ['AKB15-C1111'], kind: '2015_43rd_future_single_roster_announcement_candidate', role: 'Named in the reported future 43rd-single participation announcement. For alumni this is a planned later work, not active AKB48 membership in 2015.' });
addSharedRows(dreamNames, { eventDate: '2016-03-09', knownSince: '2016-03-09', topic: '2016_43rd_kimi_wa_melody_title_track_shared_credit', event: eventIds[15], sources: ['AKB15-S1120'], claims: ['AKB15-C1112'], kind: '2016_43rd_kimi_wa_melody_official_credit_candidate', role: 'Named in the official KING RECORDS title-track singer list; former members remain former members despite this later credited work.' });
memberRows.push(
  { name: '高橋みなみ', eventDate: '2014-12-08', knownSince: '2014-12-08', topic: '2014_takahashi_graduation_target_public_announcement', event: eventIds[0], sources: ['AKB15-S1102'], claims: ['AKB15-C1096'], kind: '2014_takahashi_graduation_target_announcement_candidate', role: 'Named in a contemporaneous public report as announcing an approximate graduation target, not an exact departure date.' },
  { name: '山本彩', eventDate: '2015-08-18', knownSince: '2015-08-19', topic: '2015_yamamoto_asadora_theme_and_first_akb_song_center', event: eventIds[1], sources: ['AKB15-S1103'], claims: ['AKB15-C1097'], kind: '2015_yamamoto_365_theme_and_center_announcement_candidate', role: 'Named in a contemporaneous report as the first center for an AKB48 song and performer of the asadora theme; no individual player viewing is inferred.' },
  { name: '高橋みなみ', eventDate: '2015-11-07', knownSince: '2015-11-07', topic: '2015_takahashi_last_single_solo_center_announcement', event: eventIds[2], sources: ['AKB15-S1104'], claims: ['AKB15-C1098'], kind: '2015_takahashi_42nd_last_single_center_announcement_candidate', role: 'Named by ORICON as the announced final-single center; exact graduation date was still pending at this announcement.' },
  { name: '高橋みなみ', eventDate: '2015-11-23', knownSince: '2015-11-23', topic: '2015_takahashi_exact_graduation_date_and_final_national_handshake', event: eventIds[5], sources: ['AKB15-S1107'], claims: ['AKB15-C1101'], kind: '2015_takahashi_exact_graduation_date_announcement_candidate', role: 'Named in the contemporaneous report announcing the exact graduation schedule and last national handshake context; no player attendance inferred.' },
  { name: '高橋みなみ', eventDate: '2015-11-23', knownSince: '2015-11-23', topic: '2015_takahashi_eight_produced_shows_announcement', event: eventIds[6], sources: ['AKB15-S1108'], claims: ['AKB15-C1102'], kind: '2015_takahashi_producer_show_plan_candidate', role: 'Named as producer and performer in an eight-show plan; future schedule and lottery access are not proof of any person’s attendance.' },
  { name: '高橋みなみ', eventDate: '2015-12-15', knownSince: '2015-12-16', topic: '2015_takahashi_last_single_framing_reversed_by_43rd_announcement', event: eventIds[14], sources: ['AKB15-S1118'], claims: ['AKB15-C1111'], kind: '2015_takahashi_43rd_announcement_public_stage_candidate', role: 'ORICON reports the public 43rd announcement after the 42nd had been described as her last single; only the reported public scene is recorded.' },
);

const memberEventCandidates = memberRows.map((row) => {
  const name = normalizeName(row.name);
  const member = membersByName.get(name) ?? null;
  const memberId = member?.id ?? null;
  const year = Number(String(row.eventDate).slice(0, 4));
  const counted = typeof memberId === 'string' && memberId.startsWith('akb-person:') && verifiedYears.has(`${memberId}:${year}`);
  const cohort = member?.cohort_labels?.[0] ?? null;
  const generationMatch = cohort?.match(/^(\d+(?:\.5)?)期$/);
  const candidateGeneration = memberId?.match(/^akb-candidate:g(\d+)-/);
  const identityTail = memberId ?? `unresolved-${createHash('sha1').update(name, 'utf8').digest('hex').slice(0, 12)}`;
  const suffix = createHash('sha1').update(`${name}|${row.topic}`, 'utf8').digest('hex').slice(0, 12);
  return {
    id: `akb15-member-h203-${suffix}`,
    generation: generationMatch ? Number(generationMatch[1]) : candidateGeneration ? Number(candidateGeneration[1]) : null,
    cohort, member_id: memberId, member_name_ja: name,
    event_date: row.eventDate, announcement_date: row.knownSince !== row.eventDate ? row.knownSince : null,
    known_since: row.knownSince, kind: row.kind, topic_group: row.topic,
    related_event_id: row.event, related_event_ids: row.event === eventIds[2] ? [row.event, 'akb-2015-41st-halloween-night-sapporo-open-stage-scheduled-2015-11-07'] : [row.event],
    source_ids: row.sources, claim_ids: row.claims,
    verification_status: 'source-named public announcement or official product credit; shared work topic only; no continuous membership interval inferred',
    content_sensitivity: 'public member work, public roster announcement or publicly reported career milestone',
    member_year_counted: counted,
    ...(!counted ? { member_year_count_reason: memberId ? `No verified AKB48 membership-year record exists for this candidate's event year ${year}; a product credit, prior graduation or scheduled appearance does not establish continuous membership.` : 'Source name retained without a canonical identity match; no identity is fabricated.' } : {}),
    participation_role: row.role,
    playability: 'research_only; no player listening, viewing, purchase, travel, voting, entry, contact, member response or private relationship is implemented',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Source-dated announcement, credited release work or scheduled work; not an inferred membership interval.',
    scope_note: `Shared source-backed topic group ${row.topic}; source naming does not prove player exposure, audience response, member private disposition or an active AKB48 interval.`,
  };
});
if (memberEventCandidates.length !== 96 || new Set(memberEventCandidates.map((row) => row.id)).size !== 96 ||
    memberEventCandidates.some((row) => row.member_year_counted && !verifiedYears.has(`${row.member_id}:${Number(String(row.event_date).slice(0, 4))}`)) ||
    !memberEventCandidates.some((row) => row.cohort === '1.5期' && row.member_name_ja === '篠田麻里子')) {
  throw new Error(`H203 member candidate guard failed: ${memberEventCandidates.length} rows. No data was changed.`);
}

const newMatrixRow = {
  id: 'H203', subject: '2014–2016年劇場10周年、42nd《唇にBe My Baby》、高橋みなみ畢業日期與43rd回聲', year_range: '2014-2016',
  claim_ids: claimIds, claim_source: `${pack}/claims.json`, research_status: 'verified_official_and_contemporaneous_sources; two official event-notice pages remain index-only; first-week article direct fetch timed out; later 2016 records are marked as subsequent knowledge', runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate the 2014 approximate graduation target from the exact date announced in 2015; distinguish theater opening anniversary, CD debut anniversary, the Sapporo 42nd title reveal, 12/8 store arrival, 12/9 release, weekly and annual chart measures, third-week cumulative million, RIAJ certification and later retrospective. Retain the 11/10 rule-change and 11/11 refund pages as official-index-only. Link the planned 43rd announcement to the 2016 official release and credits without extending alumni membership. Member records are shared source-named work topics; no player attendance, purchase, viewing, vote, ticket result, private response, complete membership interval or runtime/save/replay behavior is implied.',
  evidence: [
    ...sourceIds.map((id) => `${pack}/sources.json#${id}`),
    ...claimIds.map((id) => `${pack}/claims.json#${id}`),
    ...eventIds.map((id) => `${pack}/events.json#${id}`),
    ...memberEventCandidates.map((row) => `${pack}/member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only: 19 sources, 17 claims, 16 group event rows and 96 shared/source-named member-work candidates. The candidate count includes repeated people across distinct public topics and is not a count of unique members. No membership interval is inferred; existing verified member-years are the only count basis.',
};

const h202Index = matrix.rows.findIndex((row) => row.id === 'H202');
if (h202Index < 0) throw new Error('H202 matrix anchor missing.');
for (const [rows, ids] of [[sources, sourceIds], [claims, claimIds], [events, eventIds], [memberEvents, memberEventCandidates.map((row) => row.id)]]) {
  const seen = new Set(rows.map((entry) => entry.id));
  if (ids.some((id) => seen.has(id))) throw new Error('H203 ID collision detected before insertion.');
}
sources.push(...newSources);
claims.push(...newClaims);
events.push(...newEvents);
memberEvents.push(...memberEventCandidates);
matrix.rows.splice(h202Index, 0, newMatrixRow);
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
  batch: 'H203', date: '2026-10-29', baseline,
  added: { sources: newSources.length, claims: newClaims.length, group_events: newEvents.length, member_event_candidates: memberEventCandidates.length, matrix_rows: 1 },
  ids: { source_ids: sourceIds, claim_ids: claimIds, event_ids: eventIds, member_event_ids: memberEventCandidates.map((row) => row.id) },
  index_only_sources: ['AKB15-S1105','AKB15-S1106'],
  timed_out_source_urls: ['https://www.oricon.co.jp/news/2063850/full/'],
  later_knowledge_sources: ['AKB15-S1116','AKB15-S1117','AKB15-S1119','AKB15-S1120'],
  notes: [
    'The 2014 graduation statement is a target around 2015-12-08; the exact 2016-03-28 theater date is announced on 2015-11-23.',
    'The 42nd title is announced 2015-11-07; store arrival and daily chart occur 2015-12-08; official release is 2015-12-09.',
    'First-week estimate and annual chart, third-week cumulative million, RIAJ certification and retrospective record are distinct measures/knowledge dates.',
    'The 43rd announcement on 2015-12-15 is connected to the official 2016-03-09「君はメロディー」release; alumni remain departed members.',
    'Research-only. Runtime, saves, replay and frozen v0.11 files were not modified.',
  ],
  final_totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, verified_member_years_before_rebuild: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gap: matrix.counts.gap },
});
console.log(JSON.stringify({ batch: 'H203', added: { sources: newSources.length, claims: newClaims.length, events: newEvents.length, member_event_candidates: memberEventCandidates.length }, totals: { sources: sources.length, claims: claims.length, events: events.length, member_event_candidates: memberEvents.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, unresolved_member_names: memberEventCandidates.filter((row) => row.member_id === null).map((row) => row.member_name_ja) }, null, 2));
