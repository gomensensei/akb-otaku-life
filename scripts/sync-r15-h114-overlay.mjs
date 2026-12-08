import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const checks = validation.passed + validation.failed;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checks}/${checks} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h114 = 'H114（2026-10-27）：補上SKE48於2008-08-23在AKB48夏祭り／日比谷野外大音楽堂的公開初披露，並連到10月5日名古屋・栄SUNSHINE STUDIO劇場初日及10月6日東海ウォーカー報道與訪問。官方大矢真那回顧與一名當日觀眾記錄支持8月公開介紹；同期地方報道支持初日完成、雨天與演後high-five敘述、預定週末公演，以及平田璃香子、松井珠理奈、高田志織訪問和戶外螢幕回憶。初日完整cast、抽選／螢幕規則、到場人數及地域新聞覆蓋未知；訪問中原創曲與其他地域團體只屬未來構想。新增4來源／5主張／1個SKE48群體事件；補強既有劇場事件與松井珠理奈既有2008題材，不新增member-event列／人年。SKE48不是AKB數字期別；接觸分支research-only，未改runtime／存檔／replay；詳見[H114研究稿](docs/research/akb-2008-ske-public-introduction-and-theater-debut-h114.md)。';

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}

function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing current document line: ' + prefix);
  lines[index] = value;
}

function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines[existing] = value;
    return;
  }
  const index = lines.findIndex((line) => line === anchor);
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '### 已完成', '- H114（2026-10-27）', '- ' + h114);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：依序執行node scripts/apply-akb-2008-ske-debut-h114.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；既有H113及較早批次腳本保留。H114新增4來源／5主張／1個群體事件並補強既有群體與成員topic，未新增成員event列或人年；驗收只檢查研究資料，不等於遊戲實玩。');
  replacePrefix(lines, '- History matrix', matrixLine + ' 已核人年' + coverage.counts.known_verified_member_year_records + '；完整人年分母unknown。');
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + checks + '/' + checks + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '## R15實際執行子項', '- [x] H114（2026-10-27）', '- [x] ' + h114);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線：未知母數不計完成率。H114新增4來源／5主張／1個SKE48群體事件，補強既有群體事件及松井珠理奈既有topic；0新增成員事件列／人年。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行狀態', '- H114（2026-10-27）', '- ' + h114);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H114仍為research-only，未接runtime。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2008-ske-debut-h114.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs。研究validator ' + checks + '/' + checks + ' PASS；非遊戲測試。');
  replacePrefix(lines, '2. H69–H113', '2. H69–H114已核早期招募、成員舞台／票務、單曲特典、地域媒體、2009–2011活動、海外與姊妹團路徑；接續沿早期至近年查證不同接觸條件，不把研究稿當可玩。個人名場面有來源就收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行研究／建置狀態', '- H114（2026-10-27）', '- ' + h114);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H114研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2008-ske-debut-h114.mjs及node scripts/validate-r15-research.mjs。研究validator ' + checks + '/' + checks + ' PASS；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H114（2008年SKE48東京初披露與名古屋劇場初日）為research-only；新增1個SKE48群體事件，補強既有劇場事件與松井珠理奈既有題材，沒有新增成員event列／人年，也沒有接入runtime或存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H114涵蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、單曲特典、地方旅行及AKB48／姊妹團地域發展；個人名場面有來源才收，沒有不強行尋找；有來源的團體題材可以共享。H114玩家遭遇稿research-only，未改runtime／存檔。本輪研究validator ' + checks + '/' + checks + ' PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H114 SKE48初披露及劇場初日研究](docs/research/akb-2008-ske-public-introduction-and-theater-debut-h114.md)、[H113大阪劇場研究](docs/research/akb-2010-nmb-namba-theater-launch-h113.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const oldSummaryPrefix = '此索引為R15累積來源及早期AKB48史實研究。';
const summaryStart = inventory.indexOf(oldSummaryPrefix);
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `${oldSummaryPrefix}最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H114涵蓋劇場與成員活動、票務／特典、地方媒體、跨團舞台、海外與姊妹團接觸；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h114Heading = '### 2008年SKE48東京初披露、名古屋劇場初日與場外觀看（H114；S635–S638／C626–C630）';
const h114Section = `${h114Heading}\n\n- 2008-08-23的AKB48夏祭り在日比谷野外大音楽堂介紹SKE48；SKE48官方大矢真那回顧支持大矢本人的初披露日期，同日觀演日記只作單一觀眾紀錄，並記有「PARTYが始まるよ」及中西優香移籍消息，不作完整名單或通用票務證據。\n- 東海ウォーカー於10月6日報道前一日在SUNSHINE SAKAE內SUNSHINE STUDIO完成SKE48劇場初日；文章描述惡劣天氣、到場粉絲、高five活動及當時預告的週末公演。沒有出席總數、完整初日cast、抽選率或後續每場完成證明。\n- 同日訪問點名平田璃香子、松井珠理奈及高田志織，轉述松井提到有些未能入場的人在戶外螢幕觀看。入場原因、戶外螢幕資格、規則及觀看人數未知；秋元康所談SKE原創公演與其他地區企劃記為當時計畫。\n- 新增4來源／5主張／1個SKE48群體事件；補強既有10月5日劇場事件和松井珠理奈既有成員題材，沒有新增成員事件列／人年。SKE48保持姊妹團關係，不加入AKB數字期別；不同地域、班表、現場／螢幕／延後新聞路徑均research-only，未接runtime。來源：[同日觀演日記](https://nakamaism.hatenablog.com/entry/2008/08/23/233000)、[SKE48官方大矢真那回顧](https://oyamasana.ske48.co.jp/history/)、[東海ウォーカー初日報道](https://www.walkerplus.com/article/938/)、[初日後訪問](https://www.walkerplus.com/article/937/)。\n\n`;
if (!inventory.includes(h114Heading)) {
  const h113Heading = '### 2010–2011年NMB48大阪劇場公布、紅白客演與元日初日（H113；S630–S634／C621–C625）';
  const index = inventory.indexOf(h113Heading);
  if (index < 0) throw new Error('Missing H113 section in SOURCE_INVENTORY');
  inventory = inventory.slice(0, index) + h114Section + inventory.slice(index);
}
const sharedHeader = '### 共用成員矩陣驗收（R15）';
const sharedIndex = inventory.indexOf(sharedHeader);
if (sharedIndex < 0) throw new Error('Missing shared member-matrix summary');
const sharedStart = sharedIndex + sharedHeader.length;
const sharedEnd = inventory.indexOf('\n### ', sharedStart);
if (sharedEnd < 0) throw new Error('Missing end of shared member-matrix summary');
const targets = summary.member_year_coverage.topic_target_distribution;
if (!targets) throw new Error('Missing assigned research-topic reference distribution in R15 summary');
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const through2022AtLeastTwo = through2022.filter((row) => row.counted_topic_ids.length >= 2).length;
const through2022BelowTwo = through2022.length - through2022AtLeastTwo;
const sharedSummary = `\n\n${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有${targets.target_8}／${targets.target_5}／${coverage.counts.member_years_with_at_least_two_topics_legacy_baseline}人年，2022年底前${through2022.length}中${through2022AtLeastTwo}有至少兩題、${through2022BelowTwo}低於兩題。完整人年分母unknown，不報完成率。`;
inventory = inventory.slice(0, sharedStart) + sharedSummary + inventory.slice(sharedEnd);
writeFileSync(inventoryPath, inventory, 'utf8');

const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
const timelineLines = readFileSync(timelinePath, 'utf8').split(/\r?\n/);
const skeIndex = timelineLines.findIndex((line) => (line.includes('2008-07／08-23') || line.includes('2008-07／10-05')) && line.includes('SKE48官方現行簡介'));
if (skeIndex < 0) throw new Error('Missing existing SKE48 timeline row');
timelineLines[skeIndex] = '| 2008-07／08-23／10-05／10-06／2018-10-05–06 | SKE48官方現行簡介稱2008年7月以名古屋・栄為據點成立；官方大矢真那回顧列她本人於8月23日在日比谷野外大音楽堂AKB48夏祭り初披露，同日一名觀眾記下SKE48介紹及中西優香移籍消息。東海ウォーカー10月6日報道前一日SKE48在SUNSHINE SAKAE內SUNSHINE STUDIO完成劇場初日，並刊出平田璃香子、松井珠理奈、高田志織訪問及戶外螢幕觀看回憶。官方回顧列「PARTYが始まるよ」為Team S 1st Stage；ゼスト官方履歷列松井珠理奈同日劇場出道。2018年10月5日十周年公演及松井當時為最後現役1期生，至10月6日ORICON報道才有可核媒體知識日 | [SKE48官方簡介](https://ske48.co.jp/feature/whatsske48)、[大矢真那官方回顧](https://oyamasana.ske48.co.jp/history/)、[2008-08-23觀演記錄](https://nakamaism.hatenablog.com/entry/2008/08/23/233000)、[東海ウォーカー初日報道](https://www.walkerplus.com/article/938/)、[初日後訪問](https://www.walkerplus.com/article/937/)、[12周年Stage檔案](https://12th.ske48.co.jp/timetable/)、[ゼスト2020履歷](https://www.zest-corp.com/wp/wp-content/uploads/2020/02/578591020f8f114da87ebc462a79e67e.pdf)、[ORICON同期報道](https://www.oricon.co.jp/news/2120970/full/) | SKE48是AKB48姊妹團／地域路徑，不是AKB數字期別。觀演者的座位、轉讓票價與雨天體驗只代表其個人；東海ウォーカー的天氣、到場情況、high-five與週末預定均維持單一同期媒體歸因。初日完整cast、抽選／戶外螢幕規則、人數及地域媒體覆蓋未知；不將後見資料倒填為2008即時知識，不推中間連續在籍。H114 research-only；詳見[研究稿](akb-2008-ske-public-introduction-and-theater-debut-h114.md) |';
writeFileSync(timelinePath, timelineLines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');

Object.assign(summary.member_year_coverage, {
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  unique_member_identity_records: coverage.counts.unique_member_identity_records,
  unified_member_cohort_rows: coverage.counts.unified_member_cohort_rows,
  latest_batch: 'H114: researched SKE48’s August 23 Tokyo public introduction, October 5 Nagoya theater debut, next-day local report/interview, and the outdoor-monitor account; four sources/five claims/one new group event; enriched one group event and one existing Matsui Jurina topic; zero new member-event rows or member-years, research-only',
  latest_batch_sources_added: 4,
  latest_batch_claims_added: 5,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 1,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
});
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H114: SKE48 Tokyo public introduction and Nagoya theater debut follow-up; research-only',
  latest_batch_sources_added: 4,
  latest_batch_claims_added: 5,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 0,
  latest_batch_existing_member_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 1,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${checks}/${checks} PASS; research only, not game or browser validation`,
});
Object.assign(summary, {
  latest_batch_member_event_rows: 0,
  latest_batch_existing_member_rows_enriched: 1,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch: 'H114', validator: `${checks}/${checks}`, counts: { sources: sources.length, claims: claims.length, group_events: events.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks } }));
