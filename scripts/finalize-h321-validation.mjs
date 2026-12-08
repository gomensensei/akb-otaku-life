import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const readJson = (name) => JSON.parse(readFileSync(path.resolve(root, name), 'utf8'));
const writeJson = (name, value) => writeFileSync(path.resolve(root, name), JSON.stringify(value, null, 2) + '\n', 'utf8');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
if (summary.latest_research_batch !== 'H321' || validation.passed !== 323 || validation.failed !== 0 ||
    validation.counts.sources !== 1376 || validation.counts.claims !== 1383 ||
    validation.counts.group_events !== 1073 || validation.counts.early_member_event_candidates !== 3992 ||
    validation.counts.known_verified_member_year_records !== 989 || validation.counts.verified_member_year_denominator !== null ||
    summary.history_matrix_rows !== 309 || summary.history_matrix_checks !== 308 || summary.history_matrix_gaps !== 292) {
  throw new Error('H321 validation result and current research summary do not reconcile.');
}
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '323/323 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
writeJson('output/r15-summary.json', summary);
const latest = '- **最新批次：H321；指定研究validator 323/323 PASS。**AKB48官方2009-12-26新聞索引摘錄給元旦公演初始17時及Ticket Center不受理／申請地址另行公布；官方直讀存檔列12/29改時公告、12/30出演成員公告，但詳細頁cache miss。J-Enta列15時，粉絲索引列「おやつ」，均不等於官方最終時間或實際開演證明。新增4來源／3主張，擴充H320既有事件，新增0團體事件／成員題材／身份／人年／履歷日期。總數1,376／1,383／1,073／3,992；989已核人年、完整分母unknown、2,586日期事實；matrix 309／308／292 gap／16 partial／1 reference／0 full。runtime／存檔／replay／凍結0.11未改。詳見[H321研究稿](docs/research/akb-2010-new-year-performance-time-change-h321.md)。下一步：查2010年1月Request Hour Best 100的實際結果、票務與玩家可知時間，分開公告、投票、公布及現場參與。\n';
const summaryLine = '> 研究狀態（2026-11-15）：R15累積1,376來源、1,383主張、1,073團體事件、3,992成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H321補齊元旦公演初始17時官方索引摘錄、官方改時／出演公告日期與次級15時排程；最終官方時間、實際開演及完整名單仍未知。matrix 309列（308檢查／292 gap／16 partial／1 reference／0 full）；指定研究validator 323/323 PASS。research-only，runtime／存檔／replay／凍結0.11未改。\n';
const indexLine = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H321以4來源／3主張擴充2010元旦公演時間線，沒有新增團體事件或具名成員題材；17時是官方初始索引摘錄、15時是J-Enta次級排程，官方改時正文未讀，故實際開演時間與完整名單仍未知。總數1,376來源、1,383主張、1,073團體事件、3,992成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 309列（308檢查／292 gap／16 partial／1 reference／0 full）；研究validator 323/323 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H321研究稿](docs/research/akb-2010-new-year-performance-time-change-h321.md)。\n';
const taskBlock = '### 2010年元旦公演時間公告與排程變動（H321；S1374–S1377／C1381–C1383）\n\n- 官方2009-12-26新聞詳細頁無法直讀，索引摘錄記初始17時、稍後公布成員、另行公告申請地址及通常Ticket Center不受理。官方新聞存檔直讀可見12/29「開演時間変更」及12/30「出演メンバー決定」標題；兩個詳細頁cache miss。\n- J-Enta指原莉乃出演頁列15時，粉絲劇場報告索引列「おやつ」；都不是官方改時正文或現場計時。最終官方時間、改時原因、名單、資格、票價、中選率及出席未知。\n- 新增4來源／3主張，擴充H320既有公演事件；0新增團體事件／成員候選／身份／人年／日期事實。總數1,376／1,383／1,073／3,992；matrix 309／308／292 gap／16 partial／1 reference／0 full；validator 323/323 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H321稿](docs/research/akb-2010-new-year-performance-time-change-h321.md)。\n\n';
const inventoryBlock = '### 2010-01-01元旦公演初始排程及改時公告（H321；S1374–S1377／C1381–C1383）\n\n- [AKB48官方新聞索引摘錄](https://www.akb48.co.jp/news/detailpage/5931)列初始17時、一般Ticket Center不受理及另行申請；官方詳細頁cache miss。[官方新聞存檔](https://www.akb48.co.jp/news/?date=2010-01-03)直讀可見12/29改時公告及12/30出演成員公告標題，正文不可讀。\n- [J-Enta](https://www.j-enta.com/ja/person/3066/%E6%8C%87%E5%8E%9F%E8%8E%89%E4%B9%83)列15:00，[粉絲劇場索引](https://akb48.tobiiro.jp/Special.html)列「おやつ」。兩者不證官方最終時間或實際開演；完整cast、申請資格及出席仍未知。\n- 新增4來源／3主張；只擴充H320既有事件，0新事件／成員題材／身份／人年／日期事實。總數1,376／1,383／1,073／3,992；matrix 309／308／292 gap／16 partial／1 reference／0 full；指定研究validator 323/323 PASS。research-only；[H321研究稿](docs/research/akb-2010-new-year-performance-time-change-h321.md)。\n\n';
const debugBlock = '- **H321 research-only；指定研究validator 323/323 PASS。**新增4來源／3主張，僅擴充既有元旦公演事件；初始17時來自官方索引摘錄，12/29改時與12/30成員公告只有官方存檔標題可直讀，J-Enta列15時而粉絲索引列「おやつ」。實際時間、完整名單、理由、票務和到場未知。0新增事件／成員候選／身份／人年／日期事實；總數1,376／1,383／1,073／3,992，matrix 309／308／292 gap／16 partial／1 reference／0 full；runtime／存檔／replay／凍結0.11未改。詳見[H321稿](docs/research/akb-2010-new-year-performance-time-change-h321.md)。\n';
function replaceLine(file, prefix, replacement) {
  const absolute = path.resolve(root, file);
  const source = readFileSync(absolute, 'utf8');
  const lines = source.split(/(?<=\n)/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) {
    if (source.includes(replacement.trim())) return;
    throw new Error(file + ': missing line ' + prefix);
  }
  lines[index] = replacement;
  writeFileSync(absolute, lines.join(''), 'utf8');
}
function insertOnce(file, marker, block, duplicateMarker) {
  const absolute = path.resolve(root, file);
  const text = readFileSync(absolute, 'utf8');
  if (text.includes(duplicateMarker)) return;
  const at = text.indexOf(marker);
  if (at < 0) throw new Error(file + ': insertion point missing ' + marker);
  writeFileSync(absolute, text.slice(0, at) + block + text.slice(at), 'utf8');
}
replaceLine('README.md', '> 研究狀態（2026-11-15）：', summaryLine);
replaceLine('README.md', '研究資料索引更新至2026-11-15，歷史事件資料截止', indexLine);
insertOnce('PROGRESS.md', '- [x] H320（', '- [x] H321（2026-11-15）：新增4來源／3主張，擴充既有元旦公演時間線。官方索引摘錄列初始17時、官方存檔列12/29改時及12/30出演名單公告；J-Enta列15時、粉絲索引列「おやつ」。官方改時正文不可讀，實際開演、完整名單與票務未知；0新增事件／成員題材／身份／人年／日期事實。總數1,376／1,383／1,073／3,992；989已核人年、完整分母unknown、2,586日期事實；matrix 309／308／292 gap／16 partial／1 reference／0 full；指定validator 323/323 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H321研究稿](docs/research/akb-2010-new-year-performance-time-change-h321.md)。\n', 'H321（2026-11-15）');
insertOnce('TASKS.md', '### 2010-01-01元旦公演後前田敦子的公開目標（H320', taskBlock, 'H321；S1374');
insertOnce('SOURCE_INVENTORY.md', '### 2010-01-01元旦公演後前田敦子的公開目標（H320', inventoryBlock, 'H321；S1374');
replaceLine('CODEX_HANDOFF.md', '- **最新批次：H320；', '- **上一批：H320；指定研究validator 322/322 PASS。**AKB48官方2010-01-04新聞回顧2009曝光並記前田敦子的元旦公演後公開目標；官方表述非轉化數據。新增1來源／1主張／1團體事件／1個人topic；總數1,372／1,380／1,073／3,992，matrix 308／307／291 gap／16 partial／1 reference／0 full。玩家接觸research-only，runtime／存檔／replay／凍結0.11未改。詳見[H320稿](docs/research/akb-2010-new-year-performance-public-goal-h320.md)。\n');
insertOnce('CODEX_HANDOFF.md', '## 最新續做位置（2026-11-15）\n', '## 最新續做位置（2026-11-15）\n\n' + latest, 'H321；指定研究validator');
replaceLine('DEBUG_HANDOFF.md', '- **H320 research-only；', '- **上一批H320 research-only；指定研究validator 322/322 PASS。**AKB官方回顧元旦公演後前田敦子的公開目標；新增1來源／主張／團體事件／個人題材，無新身份／人年／日期事實。總數1,372／1,380／1,073／3,992；matrix 308／307／291 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／凍結0.11未改。\n');
insertOnce('DEBUG_HANDOFF.md', '## 最新研究資料狀態\n', '## 最新研究資料狀態\n\n' + debugBlock, 'H321 research-only；');
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ batch: 'H321', passed: validation.passed, failed: validation.failed, totals: { sources: summary.sources, claims: summary.claims, group_events: summary.group_event_research_rows, member_candidates: summary.member_event_candidates, matrix_rows: summary.history_matrix_rows, matrix_checks: summary.history_matrix_checks, matrix_gaps: summary.history_matrix_gaps } }, null, 2));
