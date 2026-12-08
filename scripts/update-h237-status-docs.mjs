import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const replacements = [
  {
    path: 'CODEX_HANDOFF.md',
    prefix: '- **最新批次：H237',
    value: '- **最新批次：H237 長岡まつり2014與 Team 8 具名回顧。**新增兩個直讀官方來源、三項主張、一個雙日團體事件；16名預定名單標成未確認個別出席且不計完成工作，事後報告只給無名的16人總數，另有六筆具名回顧。公告時段、完成演出和官方原文「計4000人」的兩日合計到場數分開記錄；是否去重unknown。研究稿：docs/research/akb-2014-team8-nagaoka-festival-h237.md。',
  },
  {
    path: 'CODEX_HANDOFF.md',
    prefix: '- **目前索引總數：**',
    value: '- **目前索引總數：**1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；420身份、49條路徑、972個已核日期／年度存在人年。完整分母仍unknown。',
  },
  {
    path: 'CODEX_HANDOFF.md',
    prefix: '- 研究驗證器 ',
    value: '- 研究驗證器 node scripts/validate-r15-research.mjs：239/239 PASS、0 FAIL；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。',
  },
  {
    path: 'CODEX_HANDOFF.md',
    prefix: '- **下一步**：',
    value: '- **下一步**：按使用者「1–4一口氣完成」要求，優先推進索引、分類、共用名冊和人年分母核對。以49條共用路徑逐一查官方資料，核canonical身份、完整名單、公開披露／實際活動／有效離隊日期；逐期報告仍待查者和來源不足者，不以部分名單計完整分母。活動研究可沿已確認Team 8資料支援團體共享題材，不強行找每人名場面。',
  },
  {
    path: 'DEBUG_HANDOFF.md',
    prefix: '- H237新增AKB15-S1262',
    value: '- H237新增AKB15-S1262–S1263／C1251–C1253及長岡まつり雙日Team 8活動。公告為免費入場及16人預定cast；事後報告只確認無名的16人總數，不能將預告cast當成最終具名出席表。16名預定者保留為未計數線索，六位具名回顧另存，新增0人年。',
  },
  {
    path: 'DEBUG_HANDOFF.md',
    prefix: '- 最新總數為',
    value: '- 最新總數為1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；420身份、49路徑、972個日期／年度存在人年。名冊／人年分母仍unknown；H20仍為runtime gap。',
  },
  {
    path: 'DEBUG_HANDOFF.md',
    prefix: '- 本輪',
    value: '- 本輪指定研究驗證器 node scripts/validate-r15-research.mjs 為239/239 PASS、0 FAIL。只驗研究資料與凍結檔，未跑遊戲、build或瀏覽器測試；runtime／存檔／replay／0.11凍結不變。',
  },
  {
    path: 'TASKS.md',
    prefix: '- [x] 最新總數：',
    value: '- [x] 最新總數：1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；49列cohort索引、972個已核人年，完整人年分母unknown。H234–H237 Team 8初期名冊、兩段代表交接、TBC及長岡活動均連到官方來源或明示來源級別；H237預定cast不冒充完成名單；矩陣234列（217缺口／16局部／1參考），research validator 239/239 PASS。',
  },
];

function replaceLine(path, prefix, value) {
  const fullPath = resolve(root, path);
  const text = readFileSync(fullPath, 'utf8');
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  const indices = lines.map((line, index) => line.startsWith(prefix) ? index : -1).filter((index) => index >= 0);
  if (indices.length === 0 && lines.includes(value)) return;
  if (indices.length !== 1) throw new Error(path + ': expected one line starting ' + prefix + ', found ' + indices.length);
  lines[indices[0]] = value;
  writeFileSync(fullPath, lines.join(newline), 'utf8');
}
for (const entry of replacements.slice(0, 4)) replaceLine(entry.path, entry.prefix, entry.value);

function insertBefore(path, prefix, value) {
  const fullPath = resolve(root, path);
  const text = readFileSync(fullPath, 'utf8');
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  if (lines.includes(value)) return;
  const existingH237 = lines.findIndex((line) => line.startsWith('- [x] H237（'));
  if (existingH237 >= 0) {
    lines[existingH237] = value;
    writeFileSync(fullPath, lines.join(newline), 'utf8');
    return;
  }
  const indices = lines.map((line, index) => line.startsWith(prefix) ? index : -1).filter((index) => index >= 0);
  if (indices.length !== 1) throw new Error(path + ': expected one insertion point, found ' + indices.length);
  lines.splice(indices[0], 0, value);
  writeFileSync(fullPath, lines.join(newline), 'utf8');
}
insertBefore('CODEX_HANDOFF.md', '- [x] H236（', '- [x] H237（2026-11-06）：長岡まつり公告與事後日記直接來源；16名預定cast未能逐名核實最終出席，官方只報無名的16人總數；六位具名回顧者另列。八首歌曲、公告時間與實際舞台、官方原文「計4000人」為兩日合計到場數（是否去重unknown）分開記錄。新增0人年。最新累計1,262／1,253／1,010／3,797、972人年；矩陣234列／233檢查／217缺口，research validator 239/239 PASS。H20仍是research gap，runtime／存檔／replay／0.11未改。');
for (const entry of replacements.slice(4, 7)) replaceLine(entry.path, entry.prefix, entry.value);
insertBefore('TASKS.md', '- [x] H236（', '- [x] H237（2026-11-06）：直讀AKB48官方活動預告及Team 8事後日記，新增S1262–S1263／C1251–C1253及1筆雙日團體活動。16名預定cast不當成最終出席名單；事後報告只確認無名16人總數，六筆具名回顧獨立記錄，官方原文「計4000人」為兩日舞台合計到場數且是否去重unknown。新增0人年，總數1,262／1,253／1,010／3,797／972；研究驗證239/239 PASS，H20仍research gap。研究稿：docs/research/akb-2014-team8-nagaoka-festival-h237.md。');
replaceLine(replacements[7].path, replacements[7].prefix, replacements[7].value);
console.log(JSON.stringify({ updated: ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md'], batch: 'H237' }, null, 2));
