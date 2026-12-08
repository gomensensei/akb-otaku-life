import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const nextStep = '- [ ] 下一步：H214先追查18期生2023年其他有播後或完場證據的團體工作，優先嘗試補一個能讓六名兩題成員達到第三題的真實共享事件；沒有可靠個人事件時保留缺口，不以預定cast湊數。之後按玩家首次入坑年代，延伸2024年及其他期別。';
function changeLine(relative, predicate, replacement, label) {
  const path = resolve(root, relative);
  const text = readFileSync(path, 'utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  const indexes = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${relative}: expected one ${label} line, found ${indexes.length}`);
  lines[indexes[0]] = replacement;
  writeFileSync(path, lines.join(eol), 'utf8');
}

changeLine('TASKS.md', (line) => line.startsWith('- H213（2026-10-29）'), '- [x] H213（2026-10-29）：整理18期生2023年公開披露、兩種SHOWROOM形式、劇場初日、合作MV及首次單曲選拔。新增S1192–S1194／C1184–C1185、1個群體事件、10筆成員候選；8筆7月2日預定劇場cast改列scheduled-only，另8筆常規SHOWROOM第1回預定cast同樣不計完成；秋山由奈與八木愛月的首次選拔公告列為已核公開工作。8名成員各有2個已核共享題材，兩位首次選拔者各3個；新增已核人年0，分母仍unknown。累積1194來源／1185主張／976團體事件／3661成員候選及944已核人年；矩陣214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS。全部research-only，未改runtime／存檔／replay／0.11凍結。詳見[H213研究稿](docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md)。', 'H213 task');
changeLine('TASKS.md', (line) => line.startsWith('- [x] History matrix 213列'), '- [x] History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。', 'current task matrix status');
changeLine('CODEX_HANDOFF.md', (line) => line.startsWith('下一步：H213：'), nextStep.slice(5), 'Codex next step');
changeLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：H213研究'), `下一步：${nextStep.slice(nextStep.indexOf('H214'))}`, 'debug next step');
changeLine('README.md', (line) => line.startsWith('研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H212'), '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H212研究2023年17期多種接觸窗口，H213研究18期從公開披露、SHOWROOM、劇場初日到首次單曲選拔。H213新增3來源／2主張／1群體事件／10成員候選、0人年；兩個預定cast均保留scheduled-only，8名成員各有2個已核共享題材、兩名首次選拔者各3個。累積1194來源、1185主張、976團體事件、3661成員候選及944個已核人年；完整roster／人年分母unknown。History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（只驗研究資料與凍結版本，不代表runtime或遊戲實玩）。內容仍research-only，runtime／存檔／replay／0.11未改；詳見[H213研究稿](docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md)、[H212研究稿](docs/research/akb-2023-17th-generation-entry-paths-h212.md)、[當前交接](CODEX_HANDOFF.md)。', 'README current R15 summary');

console.log('Aligned the checklist state, current matrix count, handoff next steps and README R15 summary.');
