import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const readText = (p) => readFileSync(path.resolve(root, p), 'utf8');
const writeText = (p, s) => writeFileSync(path.resolve(root, p), s, 'utf8');
const validation = JSON.parse(readText('output/r15/research-validation.json'));
if (validation.passed !== 327 || validation.failed !== 0) throw new Error('H325 finalizer requires current validator result 327/327 PASS.');

for (const file of ['README.md', 'PROGRESS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = readText(file);
  text = text.replaceAll('研究validator待執行', '指定研究validator 327/327 PASS');
  if (file === 'CODEX_HANDOFF.md' || file === 'DEBUG_HANDOFF.md') {
    text = text.replace('**最新批次：H324；指定研究validator 326/326 PASS。', '**前批H324；當批指定研究validator 326/326 PASS。');
    text = text.replaceAll('下一步：查重後轉查2010另一個地域、劇場、電視或成員公開工作入口。', '下一步：由H325後續批次轉查已索引且未重複的2010事件／成員公開工作入口。');
  }
  if (file === 'README.md') {
    text = text.replace(/^研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H324.*$/m,
      '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H325查證AKB48官方總選指南書發售公告、108名profile／TOP10預測設計及兩名成員profile勘誤；兩項成員topic沿用既有2010人年。講談社書目搜尋索引顯示5月10日／1,047円，但直頁HTTP 403；與AKB官方公告的5月12日／1,000円含稅差異未解。新增3來源／4主張／1團體事件／2共享topic，沒有新身份／人年／日期事實。累計1,391來源、1,399主張、1,077團體事件、4,010成員候選；990已核人年、2,587日期事實，完整分母unknown。History matrix 313列（312檢查／296 gap／16 partial／1 reference／0 full）；指定研究validator 327/327 PASS。新飯認識profile、老飯私下預測、延後或略過都只作條件式原創故事，未假設玩家正式投稿、購買、地方供貨或持有哪一版。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H325研究稿](docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md)。');
  }
  writeText(file, text);
}

const summary = JSON.parse(readText('output/r15-summary.json'));
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '指定研究validator 327/327 PASS；只驗證R15研究資料引用、矩陣與0.11 frozen hashes，不等於模擬器實玩。';
writeText('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ batch: 'H325', validation: `${validation.passed}/${validation.passed}`, updated: ['README.md', 'PROGRESS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'output/r15-summary.json'] }, null, 2));
