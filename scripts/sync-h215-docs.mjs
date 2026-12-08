import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (name) => readFileSync(resolve(root, name), 'utf8').replace(/\r\n/g, '\n');
const write = (name, text) => {
  const path = resolve(root, name);
  const eol = readFileSync(path, 'utf8').includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(path, text.replace(/\n/g, eol), 'utf8');
};
const h215 = '- H215（2026-10-29）：核18期一週年粉絲見面會由2月27日預告、4月3日拍攝／螢光棒事前規則，到6月7日官方回看事後確認4月9日群體活動舉行。票務是星期二東京場，須「柱の会」會員及連結票務帳戶；席位5,500円，申請超額才抽選，沒有抽選率資料。拍攝與螢光棒是演前企劃，八名預定cast逐人最後出席未知。官方後續上架全場及短版預覽；1,078円是當時影像庫月費。新增S1198–S1200／C1189–C1191、1個群體事件／8筆共用成員topic、0新增獨特人年（944維持）；18期八人2024年topic各由3項升至4項。累積1200來源／1191主張／978團體事件／3675成員候選及944已核人年；矩陣216列（16局部／199缺口／1參考／0完整；計數欄215），研究validator 215/215 PASS。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H215研究稿](docs/research/akb-2024-18th-first-anniversary-fan-meeting-h215.md)。';
const currentTotals = '- [x] 最新總數：1200來源、1191主張、978團體事件、3675成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H215新增3來源／3主張／1群體事件／8共用成員topic、0新增獨特人年；矩陣216列、研究驗收215/215 PASS。';
const currentMatrix = '- [x] History matrix 216列（16局部／199缺口／1參考／0完整；計數欄215），研究validator 215/215 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。H173–H215均為research-only。';
const next = '下一步：H216沿不同年代入坑路徑，查2024年18期以外的官方節目／媒體／歌曲公開工作，逐項分開預告、實際播出、具名成員與延後回看；已有團體資料可共享，找不到獨立名場面不硬湊。';
const setLine = (lines, predicate, value, label) => {
  const indexes = lines.map((line, i) => predicate(line) ? i : -1).filter((i) => i >= 0);
  if (indexes.length !== 1) throw new Error(`${label}: expected one line, found ${indexes.length}`);
  lines[indexes[0]] = value;
};
const updateFile = (name, transform) => {
  const before = read(name);
  const after = transform(before);
  if (before !== after) write(name, after);
};

updateFile('PROGRESS.md', (text) => {
  const lines = text.split('\n');
  setLine(lines, (line) => line.startsWith('- [x] History matrix 216列'), currentMatrix, 'PROGRESS matrix');
  setLine(lines, (line) => line.startsWith('- R15當前可重跑資料整理：'), '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、944個已核人年、16個來源發現候選；431達非強制參考線／513低於參考線）、node scripts/validate-r15-research.mjs（215/215 PASS）。H215新增3來源／3主張／1群體事件／8共用成員topic，0新增獨特人年；runtime、build、遊戲與browser未測。', 'PROGRESS commands');
  setLine(lines, (line) => line.startsWith('- [ ] 下一步：H'), `- [ ] ${next}`, 'PROGRESS next step');
  return lines.join('\n');
});

updateFile('TASKS.md', (text) => {
  let lines = text.split('\n');
  if (!lines.some((line) => line.startsWith('- H215（2026-10-29）'))) {
    const heading = lines.indexOf('## R15實際執行子項');
    if (heading < 0) throw new Error('TASKS R15 heading missing');
    lines.splice(heading + 2, 0, h215, '');
  }
  setLine(lines, (line) => line.startsWith('- [x] 最新總數：'), currentTotals, 'TASKS totals');
  setLine(lines, (line) => line.startsWith('- [x] History matrix '), currentMatrix, 'TASKS matrix');
  setLine(lines, (line) => line.startsWith('- [ ] 下一步：H'), `- [ ] ${next}`, 'TASKS next step');
  return lines.join('\n');
});

updateFile('SOURCE_INVENTORY.md', (text) => {
  let lines = text.split('\n');
  const i = lines.findIndex((line) => line.startsWith('此索引為R15累積來源及AKB48史實研究。'));
  if (i < 0) throw new Error('SOURCE_INVENTORY summary missing');
  let summary = lines[i]
    .replace('1197來源、1188主張、977團體事件、3667成員事件候選', '1200來源、1191主張、978團體事件、3675成員事件候選')
    .replace('H34／H97及H56–H214涵蓋', 'H34／H97及H56–H215涵蓋')
    .replace('History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS', 'History matrix 216列（16局部／199缺口／1參考／0完整；計數欄215），研究validator 215/215 PASS');
  if (!summary.includes('H215以官方回看確認18期群體見面會舉行')) {
    summary = summary.replace('來源只存metadata', 'H215以官方回看確認18期群體見面會舉行，但預告名單不證明八人逐一出席；事前拍攝／螢光棒安排保留為計劃，當時影像庫月費及延後回看另列。來源只存metadata');
  }
  lines[i] = summary;
  if (!lines.some((line) => line.startsWith('### 2024年18期生一週年粉絲見面會（H215'))) {
    const before = lines.findIndex((line) => line.startsWith('### 2023年18期生：「100のコト」'));
    if (before < 0) throw new Error('SOURCE_INVENTORY H214 anchor missing');
    lines.splice(before, 0,
      '### 2024年18期生一週年粉絲見面會（H215；新增S1198–S1200／C1189–C1191）',
      '',
      '- 2月27日官方預告4月9日星期二東京晚間活動、列八人預定cast及「柱の会」會員申請、5,500円票價與超額抽選條件；抽選率及玩家資格未知。4月3日拍攝時段與八色螢光棒規則仍屬演前計劃，不能映射成員色或推定企劃已執行。',
      '- 官方6月7日影像庫上架通知回述這是18期一週年當日舉行的初次粉絲見面會。該證據確認18期層級活動，不確認八名預告成員逐人最後出席；完整影像與短版預覽及當時月費1,078円為後續路徑，個人可及性／觀看未知。',
      '- 新增3來源／3主張／1群體事件／8共用成員topic、0新增獨特人年（944維持）；八人2024年度題材由各3項增至各4項。全部research-only，詳見[H215研究稿](docs/research/akb-2024-18th-first-anniversary-fan-meeting-h215.md)。',
      '');
  }
  return lines.join('\n');
});

for (const [name, heading] of [['CODEX_HANDOFF.md', '## 現行狀態'], ['DEBUG_HANDOFF.md', '## 現行研究／建置狀態']]) {
  updateFile(name, (text) => {
    let lines = text.split('\n');
    const h = lines.indexOf(heading);
    if (h < 0) throw new Error(`${name} status heading missing`);
    if (!lines.some((line) => line.startsWith('- H215（2026-10-29）'))) lines.splice(h + 2, 0, h215, '');
    setLine(lines, (line) => line.startsWith('- History matrix 215列'), `${currentMatrix.slice(0, -1)} H173–H215均為research-only。`, `${name} matrix`);
    setLine(lines, (line) => line.startsWith('下一步：H215'), next, `${name} next step`);
    setLine(lines, (line) => line.startsWith('- 最近執行：'), '- 最近執行：H215 18期週年見面會票務／事前企劃／事後影像研究；build-member-year-coverage（944已核人年、分母unknown）、validate-r15-research（215/215 PASS）。Runtime未改；未跑遊戲build、browser或runtime測試。', `${name} latest execution`);
    return lines.join('\n');
  });
}

console.log('Synchronized H215 research status, totals, inventory, and handoffs.');
