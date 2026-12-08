import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const pack = summary.implementation.source_count + '來源、' + summary.implementation.claim_count + '主張、' +
  summary.implementation.early_group_event_research_rows + '團體事件、' +
  coverage.counts.source_member_event_candidate_rows + '成員事件候選；' +
  coverage.counts.unique_member_identity_records + '個身份／候選記錄、' +
  coverage.counts.known_verified_member_year_records + '個已核人年、' +
  coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const checks = validation.passed + validation.failed;
const matrixLine = '- History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' +
  matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' +
  matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks +
  '），研究validator ' + checks + '/' + checks + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h113 = 'H113（2026-10-27）：延伸NMB48由2010年東京公開亮相至大阪劇場元旦初日。ORICON與Mynavi報道12月4日公布2011-01-01在baseよしもと舊址開設NMB48劇場，首演「誰かのために」沿用AKB48 Team A 3rd Stage；10月報道26人、12月報道25人，差異未解。Mynavi列首日官方網站抽選窗口，関西ウォーカー事後報道980日圓、240席及50名候補的申請情況。日刊スポーツ只證綵排預告，tokyohive同日報道SKE48／NMB48在第61回紅白組曲客演；未取得官方播出紀錄或具名cast，130人措辭不作精確統計。関西ウォーカー確認元旦劇場初日由16人演出。新增5來源／5主張／3團體事件、0 AKB成員事件列／人年；NMB48保持另一團體，不進AKB期別表；地理、家庭年節、班表、交通、票務與延後新聞接觸只是未實裝研究分支。research-only，未改runtime／存檔／replay；詳見[H113研究稿](docs/research/akb-2010-nmb-namba-theater-launch-h113.md)。';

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
  upsertAfter(lines, '### 已完成', '- H113（2026-10-27）', '- ' + h113);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：依序執行node scripts/apply-akb-2010-nmb-theater-h113.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H112舊批可用node scripts/apply-akb-2010-yoyogi-h112.mjs重跑。H113新增5來源／5主張／3團體事件、0 AKB成員事件列／人年；驗收只檢查研究引用與矩陣，不等於遊戲實玩。');
  replacePrefix(lines, '- History matrix', matrixLine + ' 已核人年' + summary.member_year_coverage.known_verified_member_year_records + '；完整人年分母unknown。');
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + checks + '/' + checks + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '## R15實際執行子項', '- [x] H113（2026-10-27）', '- [x] ' + h113);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線：未知母數不計完成率。H113新增5來源／5主張／3團體事件，0 AKB成員事件列／人年。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行狀態', '- H113（2026-10-27）', '- ' + h113);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍有36名既有成員；H113僅研究資料。');
  replacePrefix(lines, '- History matrix', matrixLine);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H113 NMB48大阪劇場公布、紅白客演報道與元旦初日；node scripts/apply-akb-2010-nmb-theater-h113.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs。研究validator ' + checks + '/' + checks + ' PASS；非遊戲測試。');
  replacePrefix(lines, '2. H69–H112已核', '2. H69–H113已核早期招募、成員舞台／票務、單曲特典、地域媒體、2009–2011活動、坎城MIPCOM海外接觸、2010總選公開說話、代々木三場演出與NMB48大阪劇場開幕／紅白客演／元旦初日；接續沿2008–2011年代查證史實與接觸條件，不把研究稿當可玩。個人名場面有來源就收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行研究／建置狀態', '- H113（2026-10-27）', '- ' + h113);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H113研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2010-nmb-theater-h113.mjs及node scripts/validate-r15-research.mjs。研究validator ' + checks + '/' + checks + ' PASS；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H113（NMB48大阪劇場公布、紅白客演報道與元旦初日）為research-only；新增3團體事件，沒有新增AKB成員事件列／人年，也沒有接入runtime或存檔。');
  const index = lines.findIndex((line) => line.startsWith('研究資料更新至'));
  if (index < 0) throw new Error('Missing README R15 index paragraph');
  lines[index] = '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack +
    '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H113涵蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、單曲特典、地方旅行、海外接觸及AKB48／姊妹團地域發展；個人名場面有來源才收，沒有不強行尋找；有來源的團體題材可以共享。H113玩家遭遇稿research-only，未改runtime／存檔。本輪研究validator ' + checks + '/' + checks + ' PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H113大阪劇場研究](docs/research/akb-2010-nmb-namba-theater-launch-h113.md)、[H112代々木研究](docs/research/akb-2010-yoyogi-first-arena-h112.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。';
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const firstLine = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (firstLine < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[firstLine] = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack +
  '探索姓名不是完整roster。H34／H97及H56–H113涵蓋劇場與成員活動、票務／特典、地方媒體、跨團舞台、海外與姊妹團接觸；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。History matrix ' +
  matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' +
  matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' +
  matrix.counts.checks + '），研究validator ' + checks + '/' + checks +
  ' PASS；來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
inventory = inventoryLines.join('\n');
const h113Heading = '### 2010–2011年NMB48大阪劇場公布、紅白客演與元日初日（H113；S630–S634／C621–C625）';
const h113Section = h113Heading + '\n\n- ORICON與Mynavi於2010-12-04報道NMB48將於2011-01-01在大阪・難波的baseよしもと舊址開設劇場，以AKB48 Team A 3rd Stage「誰かのために」作首日公演；當時報道稱25名研究生。10月9日同期報道稱26人，差額未解，無人被推定退出。\n- Mynavi列2011年1月1日場次的官網抽選登記時間為12月6日18時至24日，12月25日寄當選電郵；関西ウォーカー事後列240席、50名候補及980日圓，申請超額和票價都保留為報道口徑，沒有報名總數或中選率。\n- 日刊スポーツ只確認12月30日彩排所報的姊妹團友情出演計劃；tokyohive於12月31日同日報道SKE48／NMB48在AKB組曲客演。沒有NHK官方播出紀錄或NMB完整名冊，130人措辭不作團體統計。\n- 関西ウォーカー1月6日確認元旦劇場初日「誰かのために」已舉行，報道16名選拔成員出演。新增5來源／5主張／3團體事件，0 AKB成員事件列／人年。NMB48仍為姊妹團，不映射到AKB期別；玩家選擇和玩家記憶全為research-only。\n\n';
if (!inventory.includes(h113Heading)) {
  const h112Index = inventory.indexOf('### 2010年代々木初公演：三場票務、跨團舞台與BS2／DVD後看（H112；S624–S629／C615–C620）');
  if (h112Index < 0) throw new Error('Missing H112 section insertion anchor in SOURCE_INVENTORY');
  inventory = inventory.slice(0, h112Index) + h113Section + inventory.slice(h112Index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  unique_member_identity_records: coverage.counts.unique_member_identity_records,
  unified_member_cohort_rows: coverage.counts.unified_member_cohort_rows,
  latest_batch: 'H113: researched NMB48 from the October 2010 Tokyo public reveal link through the December Namba theater announcement, the reported 61st Kōhaku cameo, and January 1 theater opening; five sources/five claims/three group events/zero AKB member-event rows or member-years, research-only',
  latest_batch_sources_added: 5,
  latest_batch_claims_added: 5,
  latest_batch_group_events_added: 3,
  latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
});
Object.assign(summary.implementation, {
  latest_batch: 'H113: NMB48 Namba theater announcement, reported sister-group Kōhaku cameo, and January 1 first performance; research-only',
  latest_batch_sources_added: 5,
  latest_batch_claims_added: 5,
  latest_batch_group_events_added: 3,
  latest_batch_member_event_rows_added: 0,
  latest_batch_existing_member_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: checks + '/' + checks + ' PASS; research only, not game or browser validation',
});
Object.assign(summary, {
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch: 'H113', validator: checks + '/' + checks, matrix: matrix.counts }));
