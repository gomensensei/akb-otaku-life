import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
function replaceOnce(text, before, after, file) {
  const n = text.split(before).length - 1;
  if (n !== 1) throw new Error(`${file}: expected one match; found ${n}`);
  return text.replace(before, after);
}
function updateBatchLine(file, before, after) {
  const text = read(file);
  if (text.includes(after)) return;
  write(file, replaceOnce(text, before, after, file));
}

const oldBatch = '- H211（2026-10-29）：整理2022年AKB48 17期生從4月公開亮相、5月福岡TGC teen、雜誌與付費冠名節目，到劇場初日公告、延期、改期、實際舉行及後來回看；另連結長谷川新奈公開活動辭退與佐藤綺星首次選拔。所有固定事實均連回既有S188–S200／C188–C199與事件索引，43筆成員候選是11人共享亮相、TGC、雜誌題材、8位首日cast及2個具名工作，不是43則個人名場面。新增1個研究矩陣列；新來源／主張／團體事件／成員候選／已核人年均0；完整人年分母仍unknown。矩陣212列（16局部／195缺口／1參考／0完整；計數欄211），研究驗收211/211 PASS。所有原創分支research-only；未改runtime／存檔／replay或0.11凍結。詳見[H211研究稿](docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md)。';
const newBatch = '- H211（2026-10-29）：整理2022年AKB48 17期生從4月公開亮相、5月福岡TGC teen、雜誌與付費冠名節目，到劇場初日公告、延期、改期、實際舉行及後來回看；另連結長谷川新奈公開活動辭退與佐藤綺星首次選拔。所有固定事實均連回S188–S200／C188–C199及新增的官方現場票務主張C1180；43筆成員候選是11人共享亮相、TGC、雜誌題材、8位首日cast及2個具名工作，不是43則個人名場面。新增1個研究矩陣列及1項票務主張，新增來源／團體事件／成員候選／已核人年均0；完整人年分母仍unknown。矩陣212列（16局部／195缺口／1參考／0完整；計數欄211），研究驗收211/211 PASS。所有原創分支research-only；未改runtime／存檔／replay或0.11凍結。詳見[H211研究稿](docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md)。';

for (const file of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) updateBatchLine(file, oldBatch, newBatch);

let tasks = read('TASKS.md');
if (!tasks.includes('新增C1180一項官方免費抽選票務主張')) tasks = replaceOnce(tasks,
  '沿用13個既有來源、12項主張和43筆既有共享／具名成員候選；新來源、主張、事件、候選與人年均0。',
  '沿用13個既有來源、12項既有主張和43筆既有共享／具名成員候選；新增C1180一項官方免費抽選票務主張，新來源／事件／候選／人年均0。', 'TASKS.md');
write('TASKS.md', tasks);

let readme = read('README.md');
const oldCount = '1187來源、1179主張、973團體事件';
if (readme.split(oldCount).length - 1 !== 2) throw new Error('README cumulative count occurrences changed');
readme = readme.replaceAll(oldCount, '1187來源、1180主張、973團體事件');
readme = replaceOnce(readme, '新增1個research-only矩陣列，使用既有S188–S200／C188–C199與43筆共享／具名候選；來源、主張、事件、候選及已核人年總數不變。', '新增1個research-only矩陣列與C1180一項現場票務主張，沿用S188–S200／C188–C199及43筆共享／具名候選。', 'README current research');
write('README.md', readme);

let inventory = read('SOURCE_INVENTORY.md');
inventory = replaceOnce(inventory, '1187來源、1179主張、973團體事件', '1187來源、1180主張、973團體事件', 'SOURCE_INVENTORY cumulative counts');
inventory = replaceOnce(inventory, '- H211只增加1個研究矩陣列；不新增來源、主張、事件、成員候選或人年。原創玩法分支仍research-only。', '- H211新增1個研究矩陣列及C1180票務主張，細化TGC teen福岡場免費但須事前抽選、年齡／性別及身份核驗的現場路徑；不新增來源、事件、成員候選或人年。原創玩法分支仍research-only。', 'SOURCE_INVENTORY H211 summary');
write('SOURCE_INVENTORY.md', inventory);

const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
const row = matrix.rows.find((item) => item.id === 'H211');
if (!row || !row.claim_ids.includes('AKB15-C1180')) throw new Error('H211 matrix must cite C1180');
row.acceptance_contract = row.acceptance_contract.replace('Preserve the TGC teen venue route as free but subject to the documented advance lottery, April application window, age/gender criteria, two-entry cap, and ID check;', 'Preserve the TGC teen venue route as free but subject to the documented official LINE/LivePocket advance lottery, April 7–17 application window, age/gender criteria, two-entry cap, and photo-ID check;');
write('config/qa/history-interaction-matrix.json', `${JSON.stringify(matrix, null, 2)}\n`);

const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.claims = 1180;
summary.implementation.claims = 1180;
summary.implementation.h211_claims_added = 1;
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

console.log(JSON.stringify({ h211_claims: row.claim_ids.length, sources: summary.sources, claims: summary.claims, matrix: summary.current_history_matrix }, null, 2));
