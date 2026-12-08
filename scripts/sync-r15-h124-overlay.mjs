import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const batch = readJson('output/r15-h124-apply-summary.json');
const summary = readJson('output/r15-summary.json');
const checkCount = validation.passed + validation.failed;
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = '- History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : 'with failures') + '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h124 = 'H124（2026-10-27）：研究2013年「真夏のドームツアー」宣布、五城十一場、會員先行抽選與票務故障延長、三場畢業典禮、前田敦子畢業後札幌回場、8月東京第三輪售票、Team 4十六人昇格及年末影像回看。官方六月的45萬以上是事前預測；日刊スポーツ完場報道約40萬，口徑未調和。新增12來源／9主張／9團體事件／19筆成員題材，其中Team 4為16人共享題材、篠田麻里子與秋元才加各一筆、前田敦子為不計現役年校友、板野友美沿用既有告別題材只補來源。覆蓋產生器新增17個來源支持的人年，完整母數unknown；所有玩家故事、票務、假期與稱號仍research-only。詳見[H124巡演研究稿](docs/research/akb-2013-summer-dome-tour-h124.md)。';

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((candidate) => line.startsWith(candidate)));
  if (index < 0) throw new Error('Missing active document line: ' + prefixes.join(' or '));
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) { lines[existing] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H123（2026-10-27）', '- H124（2026-10-27）', '- ' + h124);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H124新增' + batch.sources_added + '來源／' + batch.claims_added + '主張／' + batch.group_events_added + '團體事件／' + batch.member_topic_rows_added + '成員題材，去重後新增17個來源支持人年。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H124為research-only。已核人年' + coverage.counts.known_verified_member_year_records + '；完整人年分母unknown。');
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2013-summer-dome-tour-h124.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H124新增12來源／9主張／9團體事件／19成員題材，去重新增17人年。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H123（2026-10-27）', '- [x] H124（2026-10-27）', '- [x] ' + h124);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線仍非強制，未知母數不計完成率。H124的個別成員稀疏處以官方Team 4共同公告共享，不把校友回場計入在籍人年。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H123（2026-10-27）', '- H124（2026-10-27）', '- ' + h124);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H124為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H124 node scripts/apply-akb-2013-summer-dome-tour-h124.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs。研究validator ' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；非遊戲測試。');
  replacePrefix(lines, ['2. H69–H123已核', '2. H69–H122已核', '2. H69–H121已核'], '2. H69–H124已核劇場／歌曲／活動／媒體及成員題材；H124延伸2013五大巨蛋巡演的票務條件、跨城市畢業日、校友回場、Team 4公開昇格及影像後看。個人名場面只在有可靠來源時補充，研究稿不得標為已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H123（2026-10-27）', '- H124（2026-10-27）', '- ' + h124);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H124研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2013-summer-dome-tour-h124.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs。研究validator ' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H124「真夏のドームツアー」研究稿新增9個團體事件與19筆成員題材，全部research-only；未接runtime或存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H124涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演、團隊變動與後看路線；H122核對2013年第五回總選，H123補參與式影片，H124補五大巨蛋巡演、票務、三場畢業儀式、前田敦子校友回場與Team 4昇格。45萬以上是事前預測，約40萬是同期媒體報道，口徑不調和；個人申請、抽選、出席及收看未知。沒有可靠個人名場面時可共享來源支持的團體題材。故事未接runtime。研究validator ' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H124巡演研究](docs/research/akb-2013-summer-dome-tour-h124.md)、[H123參與式影片研究](docs/research/akb-2013-koi-fortune-cookie-participatory-h123.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
  replacePrefix(lines, '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收' + validation.passed + '/' + checkCount + ' PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventorySummary = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H124涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演與團隊變動；沒有個人名場面來源時不強行補造。' + matrixLine.slice(2) + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
const summaryStart = inventory.indexOf('此索引為R15累積來源及早期AKB48史實研究。');
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h124Heading = '### 2013年「真夏のドームツアー」巡演公告、票務、畢業回場與Team 4（H124；S710–S721／C700–C708）';
const h124Section = [
  h124Heading,
  '',
  '- ORICON於4月28日報道首次五大巨蛋、五城十一場的宣布；AKB官方6月14日售票公告列8,500日圓先行席與會員抽選條件，六月事前預測45萬以上保留為預測。',
  '- 官方6月15日公告票務系統過載及延後兩小時截止；官方同日公布三場畢業典禮與前田敦子札幌嘉賓預定，ORICON當晚確認校友實際登台。札幌場是平日18:00開演。',
  '- 官方8月9日第三輪只記錄東京巨蛋各日當時售票狀態；日刊スポーツ8月25日報道五城十一場結束、約40萬人。預測與同期媒體估算未調和。',
  '- 官方8月24日公布15名研究生昇格與峯岸みなみ任新Team 4隊長，正式活動起始日仍未知；十六人共享一項團體題材。官方AKB48／HKT48唱片目錄列12月18日影像商品，證明可後看選項但不證玩家購買或收看。',
  '- 新增12來源／9主張／9團體事件／19筆成員題材，板野友美使用既有告別題材並補來源；去重後增加17個日期支持人年，完整人年母數unknown。玩家班表、地域、假期、交通、抽選和家庭安排均research-only。詳見[H124研究稿](docs/research/akb-2013-summer-dome-tour-h124.md)。',
  ''
].join('\n');
const oldH124Start = inventory.indexOf(h124Heading);
if (oldH124Start >= 0) {
  const oldH124End = inventory.indexOf('\n### ', oldH124Start + h124Heading.length);
  if (oldH124End < 0) throw new Error('Missing next section after existing H124 inventory block');
  inventory = inventory.slice(0, oldH124Start) + inventory.slice(oldH124End + 1);
}
const h123Heading = '### 2013年「恋するフォーチュンクッキー」STAFF／FAN／地域作品與社群參與（H123；S702–S709／C695–C699）';
const h123Start = inventory.indexOf(h123Heading);
if (h123Start < 0) throw new Error('Missing H123 source inventory section');
const h123End = inventory.indexOf('\n### ', h123Start + h123Heading.length);
if (h123End < 0) inventory += '\n' + h124Section;
else inventory = inventory.slice(0, h123End + 1) + h124Section + inventory.slice(h123End + 1);
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.implementation, {
  source_count:sources.length,
  claim_count:claims.length,
  early_group_event_research_rows:events.length,
  early_member_event_candidates:coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records:coverage.counts.unique_member_identity_records,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  history_matrix_checks:matrix.counts.checks,
  history_matrix_rows:matrix.rows.length,
  history_matrix_partial:matrix.counts.partial_mechanism,
  history_matrix_gaps:matrix.counts.gap,
  latest_batch:'H124: 2013 five-dome tour, ticket access and outage, three graduation ceremonies, Maeda alumna return, Team 4 formation and home-video follow-up; research-only',
  latest_batch_sources_added:batch.sources_added,
  latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added,
  latest_batch_member_topics_added:batch.member_topic_rows_added,
  latest_batch_new_member_years:17,
  latest_batch_existing_member_rows_enriched:batch.existing_member_rows_enriched,
  research_validation_passed:validation.passed,
  research_validation_failed:validation.failed,
  research_validation_scope:'research data and frozen-file integrity; not runtime or browser playability',
});
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h124-sync-summary.json', {
  batch:'H124',
  documents_updated:['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  matrix_rows:matrix.rows.length,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  validation_passed:validation.passed,
  validation_failed:validation.failed,
  research_only:true,
});
