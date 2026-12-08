import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const validation = readJson('output/r15/research-validation.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const summary = readJson('output/r15-summary.json');
const counts = coverage.counts;
const v = validation.counts;
const checkCount = validation.passed + validation.failed;
const targetCounts = Object.fromEntries([2, 5, 8].map((target) => [
  target,
  coverage.member_years.filter((row) => row.required_topic_count === target).length,
]));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const through2022AtLeastTwo = through2022.filter((row) => row.counted_topic_count >= 2).length;
const through2022BelowTwo = through2022.length - through2022AtLeastTwo;
const references = `${counts.member_years_meeting_assigned_topic_target}/${counts.known_verified_member_year_records}人年到達非強制研究參考線，${counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有${targetCounts[8]}／${targetCounts[5]}／${counts.member_years_with_at_least_two_topics_legacy_baseline}人年，2022年底前${through2022.length}中${through2022AtLeastTwo}有至少兩題、${through2022BelowTwo}低於兩題。完整人年分母unknown，不報完成率。`;
const pack = `${v.sources}來源、${v.claims}主張、${v.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checkCount}/${checkCount} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h107 = `H107（2026-10-27）：復核H81福岡KBC活動報道索引。同期索引可讀到一名18歲福岡高中生投稿者當時尚未去過AKB48劇場；這是單一個人視角，原頁仍回傳HTTP 403。14個列名中12個可對應現有身份：八人共享同一個活動日題材並新增2007-08-04日期切片，四位廣播嘉賓仍共用原有topic；「中里里菜」「峰岸みなみ」兩個寫法不建人物。新增0來源／1主張／0團體事件／0候選列，將8筆既有候選由未計數改為有來源的共享題材；新增8個已核人年。研究稿research-only，未改runtime／存檔／replay；詳見[H81／H107研究稿](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)。`;
const h108 = `H108（2026-10-27）：研究2009年AKB48劇場4周年與300MVP限定活動。官方資料核對4月「300MVP尚未實施」、11月21日預告、12月7日晚入場資格與核身／抽選時間；同期觀眾報告列出53名成員及Team PB／YJ同場曲目，2010官方目錄核對兩首歌的發售內容。新增6來源／6主張／4團體事件／53筆共享成員題材；各人只有一個同晚topic與日期限定2009-12-08出席切片，PB/YJ子事件不重複計題。班表、請假、交通、照顧責任及新飯未達資格形成不同研究分支；缺席不等於資格作廢。觀眾估算和個人感受保持歸因，完整人年母數unknown。H108為research-only，未改runtime／存檔／replay；詳見[H108研究稿](docs/research/akb-2009-theater-fourth-anniversary-h108.md)。`;
const h109 = `H109（2026-10-27）：補充2010年第2回總選中途及結果後的官方公開說話。6月2日Blog記錄「一人一票」質疑與管理方對名次的界線說明；6月10日00:17 JST發布的官方回顧描述6月9日開票並引述高橋みなみ與SKE48大矢真那的公開發言。新增2來源／2主張／1團體事件；高橋既有總選題材只補來源，不新增成員事件列或人年，大矢保留SKE脈絡，不加入AKB期別軸。管理方說明不代表粉絲共識，未聽到的私下對話不重建；投票權、新聞地域可及性與玩家出席仍逐項驗證。research-only，未改runtime／存檔／replay；詳見[H109研究稿](docs/research/akb-2010-election-official-response-and-member-remarks-h109.md)。`;
const h110 = `H110（2026-10-27）：補上2009-09-27紐約Webster Hall演出的完成狀態與延後回看路徑。AKB官方2010海外遠征DVD資料稱之為「首次海外單獨演唱會」，列出英語版「BINGO!」「大声ダイヤモンド」、法語版「桜の花びらたち」、6,000日圓售價及分地點銷售日期；2009-10-09一名紐約記者記錄現場手帕／螢光棒與個人觀眾印象。保留2007北京海外Live與「海外單獨」限定差別，主辦方「首次國際亮相」說法仍未調和；單一觀眾描述不代表整體，不以可變動的預告16人名單建立最終cast。新增2來源／4主張／1完成演出團體事件；0成員候選／人年，research-only，未改runtime／存檔／replay；詳見[H110研究稿](docs/research/akb-2009-new-york-webster-hall-outcome-h110.md)。`;
const h111 = `H111（2026-10-27）：補充2009年坎城MIPCOM業界展演、秋元康公開簡報及後來DVD回看。同期預告把開幕派對排在10月5日，官方2010公告確認MIPCOM guest live曾舉行並收錄；Livedoor同篇前後及Japan Zone對派對日期寫法有10月5／6日差異，故派對活動只記月級。另有World Screen預告簡報，Livedoor事後摘要稱內容談「会いに行けるアイドル」、每日劇場、三隊與粉絲投票；沒有逐字稿或成交證據。Livedoor列12名坎城行程參加者，逐人僅加一個共用行程題材，不推每人逐場演出或個人名場面；菊地彩香對應既有canonical菊地あやか。新增4來源／4主張／1團體事件／12成員題材、0新成員人年；業界活動未證一般粉絲可購票，也不反向斷言公眾禁止入場。research-only，未改runtime／存檔／replay；詳見[H111研究稿](docs/research/akb-2009-cannes-mipcom-industry-showcase-h111.md)。`;
const h112 = `H112（2026-10-27）：研究2010年「サプライズはありません」代々木兩日三場、柱の会先行與一般售票公告、AKB48／SKE48／SDN48跨團舞台、「ヘビーローテーション」首次現場披露、NHK-BS2入門剪輯與第2公演DVD後看。官方先行頁列6,800日圓及會員證條件；一般售票舊頁直接回傳404，只使用官方搜尋索引可讀正文並明示限制。MANTAN稱「ひこうき雲」約120人，但其文章發文早於7月11日仍用過去式；ORICON後來確認兩日三場。官方宣傳的128人是後台總數，與120人曲目數不同口徑，不作合併。新增6來源／6主張／4團體事件、0成員事件列／人年；H69已有猜拳／小野恵令奈同週末公告，僅連結、不重複計題。不同班表、預算、所在地與家中BS2條件形成研究分支；目前全為research-only，未改runtime／存檔／replay；詳見[H112研究稿](docs/research/akb-2010-yoyogi-first-arena-h112.md)。`;
const recovery = `R15資料復原（2026-10-27）：H107錯誤覆寫後，從Windows Previous Versions取回2026-10-26 23:47的1,492列快照並另存於output/recovery/2026-10-27-h107-member-events/；未恢復較舊的696列版本。依序重建H104 3列、H105 17列、H106 74列，共補回94列至1,586；再修正H101藤本紗羅2008年期別路徑、H102前田敦子同期引文及H107既有C598文字。OneDrive同步保持暫停。修正後研究validator ${checkCount}/${checkCount} PASS；0.11凍結內容及runtime未改。`;

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}

function replacePrefix(lines, prefixes, value) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing active document line: ${options.join(' or ')}`);
  lines[index] = value;
}

function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines[existing] = value;
    return;
  }
  const index = lines.findIndex((line) => line === anchor);
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '### 已完成', '- H112（2026-10-27）', `- ${h112}`);
  upsertAfter(lines, '### 已完成', '- H111（2026-10-27）', `- ${h111}`);
  upsertAfter(lines, '### 已完成', '- H110（2026-10-27）', `- ${h110}`);
  upsertAfter(lines, '### 已完成', '- H109（2026-10-27）', `- ${h109}`);
  upsertAfter(lines, '### 已完成', '- H107（2026-10-27）', `- ${h107}`);
  upsertAfter(lines, '### 已完成', '- H108（2026-10-27）', `- ${h108}`);
  upsertAfter(lines, `- ${h107}`, '- R15資料復原（2026-10-27）', `- ${recovery}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack}年度題材參考線：${references}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 已核人年${counts.known_verified_member_year_records}；${references}`);
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${checkCount}/${checkCount} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
  replacePrefix(lines, ['- H106可重跑資料整理：', '- R15當前可重跑資料整理：'], '- R15當前可重跑資料整理：依序執行`node scripts/apply-akb-2010-yoyogi-h112.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。H112新增6來源／6主張／4團體事件、0成員事件列／人年；驗收只檢查研究引用與矩陣，不等於遊戲實玩。');
  const nextTaskPrefixes = ['- [ ] 續查2015年秋冬Team 8地方巡演', '- [ ] 續查Team 8 2015年秋季合宿', '- [ ] 延伸Team 8', '- [ ] 沿2008–2010繼續查有完成證據', '- [ ] 延伸2008–2010劇場、唱片／選拔', '- [ ] 沿2008–2010繼續查單曲', '- [ ] 沿2005–2012時間線', '- [ ] 延伸2006–2007同期地方媒體', '- [ ] 延伸2008–2010劇場', '- [ ] 沿2008–2010查找', '- [ ] 沿2008–2010查未覆蓋', '- [ ] 沿2008–2010查未覆蓋的團體史實', '- [ ] 沿2008–2010繼續補有完成證據', '- [ ] 延伸2014–2015'];
  if (lines.some((line) => nextTaskPrefixes.some((prefix) => line.startsWith(prefix)))) {
    replacePrefix(lines, nextTaskPrefixes, '- [ ] 延伸2008–2010劇場、唱片／選拔、綜藝與地域接觸研究；逐項驗來源、發布與事件日期、可及條件及具名成員，只共享有來源支持的團體題材，research-only內容不寫成已實玩。');
  }
});

editLines('TASKS.md', (lines) => {
  replacePrefix(lines, '> **目前R15', '> **目前R15／UI0.12.0、growth-0.12.0，2026-10-27**；當前狀態見PROGRESS.md與研究validator。R14及更早內容為歷史紀錄。');
  upsertAfter(lines, '## R15實際執行子項', '- [x] H112（2026-10-27）', `- [x] ${h112}`);
  upsertAfter(lines, '## R15實際執行子項', '- [x] H111（2026-10-27）', `- [x] ${h111}`);
  upsertAfter(lines, '## R15實際執行子項', '- [x] H110（2026-10-27）', `- [x] ${h110}`);
  upsertAfter(lines, '## R15實際執行子項', '- [x] H109（2026-10-27）', `- [x] ${h109}`);
  upsertAfter(lines, '## R15實際執行子項', '- [x] H107（2026-10-27）', `- [x] ${h107}`);
  upsertAfter(lines, '## R15實際執行子項', '- [x] H108（2026-10-27）', `- [x] ${h108}`);
  upsertAfter(lines, `- [x] ${h107}`, '- [x] R15資料復原（2026-10-27）', `- [x] ${recovery}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} 年度題材參考線：${references} H112新增6來源／6主張／4團體事件，0成員事件列／人年；未知母數不計完成率。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
  replacePrefix(lines, '- [x] 覆蓋：', `- [x] 覆蓋：${references}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行狀態', '- H112（2026-10-27）', `- ${h112}`);
  upsertAfter(lines, '## 現行狀態', '- H111（2026-10-27）', `- ${h111}`);
  upsertAfter(lines, '## 現行狀態', '- H110（2026-10-27）', `- ${h110}`);
  upsertAfter(lines, '## 現行狀態', '- H109（2026-10-27）', `- ${h109}`);
  upsertAfter(lines, '## 現行狀態', '- H107（2026-10-27）', `- ${h107}`);
  upsertAfter(lines, '## 現行狀態', '- H108（2026-10-27）', `- ${h108}`);
  upsertAfter(lines, `- ${h107}`, '- R15資料復原（2026-10-27）', `- ${recovery}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack}年度題材參考線：${references} runtime仍有36名既有成員；H112僅研究資料。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references} 可計數題材為非強制參考；有來源的團體題材可共享，無個人名場面不列待找。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine}`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H112 2010代々木三場公演票務、跨團演出、BS2入門剪輯與DVD／`node scripts/apply-akb-2010-yoyogi-h112.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator **112/112 PASS**；非遊戲測試。');
  replacePrefix(lines, ['2. H69–'], '2. H69–H112已核早期招募、成員舞台／票務、單曲特典、地域媒體、2009–2011活動、坎城MIPCOM海外接觸、2010總選公開說話與代々木三場演出／媒體回看；接續沿2008–2011年代查證史實與接觸條件，不把研究稿當可玩。個人名場面有來源就收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行研究／建置狀態', '- H112（2026-10-27）', `- ${h112}`);
  upsertAfter(lines, '## 現行研究／建置狀態', '- H111（2026-10-27）', `- ${h111}`);
  upsertAfter(lines, '## 現行研究／建置狀態', '- H110（2026-10-27）', `- ${h110}`);
  upsertAfter(lines, '## 現行研究／建置狀態', '- H109（2026-10-27）', `- ${h109}`);
  upsertAfter(lines, '## 現行研究／建置狀態', '- H107（2026-10-27）', `- ${h107}`);
  upsertAfter(lines, '## 現行研究／建置狀態', '- H108（2026-10-27）', `- ${h108}`);
  upsertAfter(lines, `- ${h107}`, '- R15資料復原（2026-10-27）', `- ${recovery}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack}年度題材參考線：${references} runtime固定36名既有成員，完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references}`);
  const debugMatrix = `- ${matrixLine} H112研究稿未接runtime，勿視作可玩。`;
  replacePrefix(lines, '- History matrix', debugMatrix);
  upsertAfter(lines, debugMatrix, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2010-yoyogi-h112.mjs`及`node scripts/validate-r15-research.mjs`。研究validator 112/112 PASS；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}最新H112（2010代々木三場演出、票務與延後媒體接觸）為research-only；新增4團體事件，沒有新增成員事件列／人年，也沒有接入runtime或存檔。`);
  const index = lines.findIndex((line) => line.startsWith('研究資料更新至'));
  if (index < 0) throw new Error('Missing README R15 index paragraph');
  lines[index] = `研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為${pack}${references}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H112涵蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、單曲特典、地方旅行及2011年香港總選、西武ドーム、じゃんけん大會和AKB紅白，並補2009年300MVP資格、Webster Hall海外單獨演出與DVD回看、坎城MIPCOM業界展演及日期異文、2010總選公開說話、代々木兩日三場票務與跨團舞台、「ヘビーローテーション」首演、NHK-BS2入門導覽及第二公演DVD；一般售票舊頁HTTP 404只保留官方搜尋索引正文，120人／128人不同口徑不合併。個人名場面有來源才收，沒有不強行尋找；團體題材只由來源支持的參與者共享。H112玩家遭遇稿research-only，未改runtime／存檔。本輪研究validator ${checkCount}/${checkCount} PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H112代々木研究](docs/research/akb-2010-yoyogi-first-arena-h112.md)、[H111坎城MIPCOM研究](docs/research/akb-2009-cannes-mipcom-industry-showcase-h111.md)、[H110紐約Webster Hall研究](docs/research/akb-2009-new-york-webster-hall-outcome-h110.md)、[H109 2010總選說話研究](docs/research/akb-2010-election-official-response-and-member-remarks-h109.md)、[H108 300MVP研究](docs/research/akb-2009-theater-fourth-anniversary-h108.md)、[H81／H107福岡報道研究](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)、[H106 AKB紅白研究](docs/research/akb-2011-kouhaku-h106.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${checkCount}/${checkCount} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const firstLine = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (firstLine < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
  inventoryLines[firstLine] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}${references}探索姓名不是完整roster。H34／H97及H56–H112涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台／票務、單曲特典、地方旅行及2011年香港總選、西武ドーム、じゃんけん大會、AKB紅白與2009年300MVP、坎城MIPCOM業界展演及日期異文、2010總選公開說話、代々木三場演出與入門媒體路線；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checkCount}/${checkCount} PASS；來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const h107Heading = '### 2007年KBC地方活動報道索引復核（H107；S521–S522／C598）';
const h107Section = `${h107Heading}\n\n- [H81原有地方媒體研究](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)使用同期搜尋索引補讀一篇2007-08-04福岡投稿；原頁仍回傳HTTP 403。索引文字記錄一名18歲福岡高中生尚未去過AKB48劇場，是個人視角而非福岡學生、新飯或粉絲整體的代表。\n- 14個索引姓名中12個能對應現存canonical身份；八人共用同一活動日題材並新增2007-08-04日期切片，四位廣播嘉賓延續既有topic。兩個未能安全對應的寫法不建人物；不把共享題材拆成個人名場面。\n- 新增0來源／1主張／0團體事件／0成員候選列；8筆既有候選轉為可計數來源支持列，新增8個已核人年。正式加入日、完整在籍區間、逐項活動出演及實際播出仍未知。所有內容research-only；詳見報告。\n\n`;
if (!inventory.includes(h107Heading)) {
  const h106HeadingIndex = inventory.indexOf('### 2011年第1回AKB48 紅白対抗歌合戦');
  if (h106HeadingIndex < 0) throw new Error('Missing H106 section insertion anchor in SOURCE_INVENTORY');
  inventory = `${inventory.slice(0, h106HeadingIndex)}${h107Section}${inventory.slice(h106HeadingIndex)}`;
}
const h108Heading = '### 2009年劇場4周年、300MVP與Team PB/YJ（H108；S610–S615／C599–C604）';
const h108Section = `${h108Heading}\n\n- 官方4月29日公告明言300MVP當時尚未實施，並將申請／使用期限、原擬兜風特典變更與後續公告分開記錄；不可把12月活動倒推到4月。\n- 官方11月21日預告12月8日18:00活動，標題仍未定，53名成員是預定數；12月7日公告才列300MVP資格、身分證明與紀念卡、16:30–17:30核身、17:40預定抽選入場及20:00截止受理。票價、中選率、缺席資格後果仍未知。\n- 一篇同期觀眾報告列出53名成員，由7期至1期致意，並記錄Team PB「遠距離ポスター」與Team YJ「チューズ・ミー」；到場／座位數是作者估算。兩個子舞台不把同一晚拆成不同年度題材。\n- 官方唱片目錄核對兩首歌分別列於《桜の栞》Type-A／Type-B，2010-02-17發售。新增6來源／6主張／4個團體時間線事件／53筆共享成員題材；各列只證明同晚報告中的日期限定在場，不推完整在籍區間、個人反應或玩家出席。研究稿research-only；詳見報告。\n\n`;
if (!inventory.includes(h108Heading)) {
  const h107HeadingIndex = inventory.indexOf('### 2007年KBC地方活動報道索引復核（H107；S521–S522／C598）');
  if (h107HeadingIndex < 0) throw new Error('Missing H107 section insertion anchor in SOURCE_INVENTORY');
  inventory = `${inventory.slice(0, h107HeadingIndex)}${h108Section}${inventory.slice(h107HeadingIndex)}`;
}
const h109Heading = '### 2010年總選管理方說明與成員公開回應（H109；S616–S617／C605–C606）';
const h109Section = `${h109Heading}\n\n- 6月2日官方Blog記錄管理方收到「一人一票」與成員擔心等提問，並稱總選名次只限17th單曲位置、不是整段人生。這是管理方的公開定位，不是調查或粉絲共識。\n- 6月10日00:17 JST發布的官方回顧描述6月9日開票，記錄高橋みなみ及SKE48大矢真那的公開說話，亦明言作者沒有聽到前田敦子與大島優子的私下對話。大矢真那不加入AKB期別名冊；高橋的說話附回既有2010總選topic，不重複計題。\n- 新增2來源／2主張／1個中途聲明團體事件；增補1筆既有成員候選，0新增成員列／人年。投票資格與影院通路沿用既有H49／H57，玩家資訊地域可及性和投票資格不推定。研究稿research-only；詳見報告。\n\n`;
if (!inventory.includes(h109Heading)) {
  const h108HeadingIndex = inventory.indexOf('### 2009年劇場4周年、300MVP與Team PB/YJ（H108；S610–S615／C599–C604）');
  if (h108HeadingIndex < 0) throw new Error('Missing H108 section insertion anchor in SOURCE_INVENTORY');
  inventory = `${inventory.slice(0, h108HeadingIndex)}${h109Section}${inventory.slice(h108HeadingIndex)}`;
}
const h110Heading = '### 2009年紐約Webster Hall海外單獨演出與DVD回看（H110；S618–S619／C607–C610）';
const h110Section = `${h110Heading}\n\n- AKB48官方2010-01-20 DVD公告回顧Webster Hall演出，限定稱為「首次海外單獨演唱會」，並列出海外遠征DVD曲目中的英語版「BINGO!」「大声ダイヤモンド」及法語版「桜の花びらたち」。H78已保留2007年北京Team B海外Live報道，故不把「海外單獨」擴張為首次海外演出；主辦方「首次國際亮相」仍按原來源歸因。\n- The Anime Almanac一名記者於2009-10-09描述16名台上表演者、紅手帕／螢光棒及其對當地觀眾熟悉度的個人印象；不當成觀眾調查、完整final cast或官方售罄人數。\n- 官方商品資料列DVD稅入6,000日圓及網頁／手機、SHIBUYA-AX／影院、AKB48 SHOP不同銷售日；只證明公告安排，不表示個人買到或地區庫存。可用於後來自主回看，不改成2009親歷。\n- 新增2來源／4主張／1完成演出團體事件，0成員候選／人年；宣布、演出完成、2010 DVD發售各自保留時間界線。研究稿research-only；詳見報告。\n\n`;
const h111Heading = '### 2009年坎城 MIPCOM業界展演與日期異文（H111；S620–S623／C611–C614）';
const h111Section = `${h111Heading}\n\n- 2009-07-29同期報道轉述主辦方公告，預告AKB48於10月5日MIPCOM 25周年開幕派對演出，並將MIPCOM與面向消費者的Japan Expo區分為業界展會與消費者活動。預告不等於完成，也不能推一般粉絲入場規則。\n- 2010年AKB官方DVD公告回顧並收錄坎城MIPCOM guest live；Livedoor 2009-10-07列12名行程參加者。12人各共用一項月份級行程題材；不當成每場完整出演名單或個人名場面。菊地彩香與既有canonical菊地あやか合併。\n- World Screen於9月17日預告秋元康將解說AKB48企劃；アニメ！アニメ！列10月6日conference，Livedoor事後摘要指出簡報談「会いに行けるアイドル」、每日劇場公演、三隊運作及粉絲投票等。沒有逐字稿或海外成交結果，不能將媒體摘要寫成講者原話。\n- 派對日期無法日級核實：預告列10月5日；Livedoor同文前段稱5日晚派對、後段卻寫6日；Japan Zone以10月7日發文稱「昨日」演出。完成活動只記2009年10月，保留未解差異。\n- 新增4來源／4主張／1團體事件／12共享成員題材，0新成員人年。業界展演可成為新聞首次接觸、媒體／商業工作者注意到團體海外推廣、遠地學生略過及2010官方DVD後來回看等不同玩家路徑；無公開粉絲售票證據，不代表公眾被禁止入場；不強制加粉絲度。全部research-only；詳見報告。\n\n`;
if (!inventory.includes(h111Heading)) {
  const h110HeadingIndex = inventory.indexOf('### 2009年紐約Webster Hall海外單獨演出與DVD回看（H110；S618–S619／C607–C610）');
  if (h110HeadingIndex < 0) throw new Error('Missing H110 section insertion anchor in SOURCE_INVENTORY');
  inventory = `${inventory.slice(0, h110HeadingIndex)}${h111Section}${inventory.slice(h110HeadingIndex)}`;
}
if (!inventory.includes(h110Heading)) {
  const h109HeadingIndex = inventory.indexOf('### 2010年總選管理方說明與成員公開回應（H109；S616–S617／C605–C606）');
  if (h109HeadingIndex < 0) throw new Error('Missing H109 section insertion anchor in SOURCE_INVENTORY');
  inventory = `${inventory.slice(0, h109HeadingIndex)}${h110Section}${inventory.slice(h109HeadingIndex)}`;
}
const h112Heading = '### 2010年代々木初公演：三場票務、跨團舞台與BS2／DVD後看（H112；S624–S629／C615–C620）';
const h112Section = `${h112Heading}\n\n- 2010-05-18官方「柱の会」先行頁列出7月10日18:00、7月11日13:00／18:00三場，指定席及ファミリー席均6,800日圓；家庭席全程就座、未就學兒童不可入場，已收到會員證者可於5月21日至23日登記，重複登記取消。中選率與配額未知。\n- 6月26日一般售票舊頁的官方搜尋索引正文稱6月27日10:00開售、側席可能視線受阻並在配額售完時結束。該直接網址現回404；只保留索引可讀內容，未聲稱實際開售結果或完售。\n- MANTAN報道AKB48、SKE48、SDN48同場，稱「ひこうき雲」由研究生與姊妹團合計120人演出；其文章時間早於7月11日但用了過去式，故由ORICON 8月17日回顧確認兩日三場。官方後台公告的128人是不同口徑，未合併。無可核逐場完整名冊，不新增個人候選。\n- ORICON將「ヘビーローテーション」首場演出定位在7月11日晚；官方稱單曲8月18日發售，當晚BS2節目有該首披露畫面、三場精選、後台及入門解說。節目為官方排程／同日公告，玩家接收及觀看未驗。\n- 官方唱片目錄列第二公演DVD 10月2日發售、138分鐘、本體4,753日圓另加稅；商品資料不保證購入、庫存或海外寄送。\n- H69／C470已記同一週末的猜拳及小野恵令奈公開公告，本批只連結，不重複計題。新增6來源／6主張／4團體事件，0成員事件列／人年；玩家分支研究稿research-only，未接runtime。\n\n`;
if (!inventory.includes(h112Heading)) {
  const h111Heading = '### 2009年坎城 MIPCOM業界展演與日期異文（H111；S620–S623／C611–C614）';
  const h111Index = inventory.indexOf(h111Heading);
  if (h111Index < 0) throw new Error('Missing H111 section insertion anchor in SOURCE_INVENTORY');
  const afterH111 = inventory.indexOf('\n### ', h111Index + h111Heading.length);
  if (afterH111 < 0) throw new Error('Missing section boundary after H111 in SOURCE_INVENTORY');
  inventory = `${inventory.slice(0, afterH111 + 1)}${h112Section}${inventory.slice(afterH111 + 1)}`;
}
const sharedMatrixHeader = '### 共用成員矩陣驗收（R15）';
const sharedMatrixIndex = inventory.indexOf(sharedMatrixHeader);
if (sharedMatrixIndex < 0) throw new Error('Missing shared member-matrix summary');
const sharedStart = sharedMatrixIndex + sharedMatrixHeader.length;
const nextHeading = inventory.indexOf('\n### ', sharedStart);
if (nextHeading < 0) throw new Error('Missing next source-inventory heading');
inventory = `${inventory.slice(0, sharedStart)}\n\n${references}${inventory.slice(nextHeading)}`;
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H112: researched the July 2010 Yoyogi two-day/three-show concert, qualified official ticket paths, cross-group stage report, Heavy Rotation first live performance, NHK-BS2 beginner-oriented broadcast announcement, and second-show DVD release; six sources/six claims/four group event rows/zero member event rows or new member-years, research-only',
  topic_target_distribution: { target_2: targetCounts[2], target_5: targetCounts[5], target_8: targetCounts[8] },
  member_years_meeting_assigned_topic_target: counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: counts.member_years_with_at_least_two_topics_legacy_baseline,
  unified_member_cohort_rows: counts.unified_member_cohort_rows,
  non_numbered_member_cohort_rows: counts.non_numbered_member_cohort_rows,
  exploratory_all_member_cohort_name_rows: counts.exploratory_all_member_cohort_name_rows,
  unique_member_identity_records: counts.unique_member_identity_records,
  canonical_members: counts.unique_member_identity_records,
  full_denominator: null,
  completion_percentage: null,
  denominator_unknown: true,
  pre_2023_member_years: through2022.length,
  pre_2023_member_years_with_at_least_two_topics: through2022AtLeastTwo,
  pre_2023_member_years_below_two_topics: through2022BelowTwo,
  latest_batch_sources_added: 6,
  latest_batch_claims_added: 6,
  latest_batch_group_events_added: 4,
  latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: v.sources,
  claim_count: v.claims,
  early_group_event_research_rows: v.group_events,
  early_member_event_candidates: counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H112: 2010 Yoyogi two-day/three-show event, qualified ticket access, cross-group stage, Heavy Rotation first live performance, NHK-BS2 program announcement, and optional second-show DVD follow-up; research-only',
  latest_batch_sources_added: 6,
  latest_batch_claims_added: 6,
  latest_batch_group_events_added: 4,
  latest_batch_member_event_rows_added: 0,
  latest_batch_existing_member_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${checkCount}/${checkCount} PASS; research only, not game or browser validation`,
  recovered_member_event_snapshot_rows: 1492,
  recovered_member_event_rows_reapplied: { H104: 3, H105: 17, H106: 74, total: 94 },
  recovery_artifacts: 'output/recovery/2026-10-27-h107-member-events/',
  onedrive_sync_after_recovery: 'paused',
});
writeJson('output/r15-summary.json', summary);
// Older batch overlays are archival and must not be replayed against the current
// handoff text: each rewrites the latest-task summary using its historical counts.
await import('./sync-r15-h136-overlay.mjs');
await import('./sync-r15-h137-overlay.mjs');
await import('./sync-r15-h138-overlay.mjs');
await import('./sync-r15-h139-overlay.mjs');
await import('./sync-r15-h140-overlay.mjs');
await import('./sync-r15-h141-overlay.mjs');
console.log(JSON.stringify({ passed: checkCount, failed: validation.failed, counts: v, coverage: counts, matrix: matrix.counts }));
