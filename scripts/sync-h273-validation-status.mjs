import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const validation = JSON.parse(readFileSync(resolve(root, 'output/r15/research-validation.json'), 'utf8'));
const scopeData = JSON.parse(readFileSync(resolve(root, 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json'), 'utf8'));
if (validation.passed !== 275 || validation.failed !== 0 || validation.counts.sources !== 1293 || validation.counts.claims !== 1305 || validation.counts.group_events !== 1037 || validation.counts.early_member_event_candidates !== 3864 || validation.counts.known_verified_member_year_records !== 989 || validation.counts.verified_member_year_denominator !== null || scopeData.scopes.length !== 9) {
  throw new Error('Unexpected H273 validation or scope-count artifact; review before syncing status.');
}
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
function updateLine(file, predicate, transform) {
  const lines = read(file).split(/\r?\n/);
  const matches = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (matches.length !== 1) throw new Error(`${file}: expected one status line, found ${matches.length}`);
  lines[matches[0]] = transform(lines[matches[0]]);
  write(file, lines.join('\n'));
}

const markDone = (line) => line.replace('- [ ] H273（', '- [x] H273（').replace('指定驗收待執行。', '研究驗收275/275 PASS。').replace('驗收待跑。', '研究驗收275/275 PASS。');
updateLine('PROGRESS.md', (line) => line.startsWith('- [') && line.includes('H273（2026-11-06）'), (line) => markDone(line));
updateLine('TASKS.md', (line) => line.startsWith('- [') && line.includes('H273（2026-11-06）'), (line) => markDone(line));
updateLine('CODEX_HANDOFF.md', (line) => line.includes('最新批次：H273 Team A 2nd Stage'), (line) => markDone(line));
updateLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), (line) => line.replace('H272累計274/274 PASS；H273驗收待跑', 'H273累計275/275 PASS'));
updateLine('CODEX_HANDOFF.md', (line) => line.includes('H271 Team A 3rd Stage名單範圍交叉索引'), (line) => line.replace('名冊範圍9筆', '名冊範圍8筆'));
updateLine('DEBUG_HANDOFF.md', (line) => line.includes('A2的官方20名錄音credit與A1／A3名單相同'), (line) => line.replace('H273資料已套入、驗收待跑', 'H273研究驗收275/275 PASS'));
updateLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), () => '- 目前來源累計1,293、主張1,305；群體事件1,037、成員候選3,864、已核人年989；日期事實2,552。49條路徑完整名冊及人年分母unknown。名冊範圍證據9筆，其中4份是本次可直接取得的有界具名名單。H20驗收矩陣仍是research gap，runtime仍未實作；指定研究驗收275/275 PASS。');
updateLine('PROGRESS.md', (line) => line.includes('目前來源累計') && line.includes('名冊範圍證據'), (line) => line.replace('名冊範圍證據8筆', '名冊範圍證據9筆').replace('H271研究驗收273/273 PASS', 'H273研究驗收275/275 PASS'));
updateLine('CODEX_HANDOFF.md', (line) => line.includes('member-roster-register.json`含49條路徑'), (line) => line.replace('範圍計數證據7筆', '範圍計數證據9筆'));
updateLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), () => '最新總數：1,293來源、1,305主張、1,037團體事件、3,864成員事件候選；49列cohort索引、989個已核人年、日期事實2,552，人年完整分母unknown。名冊範圍證據9筆／3個cohort標籤／4份活動限定具名名單。History matrix 263列（262檢查／16局部／246缺口／1參考／0完整）；指定研究validator 275/275 PASS；research-only不等於遊戲可玩。');
updateLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), () => '> 研究狀態（2026-11-06）：R15累積1,293來源、1,305主張、1,037團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,552筆日期事實。完整名冊及人年分母仍unknown。H239–H273續查2005–2006早期活動與地域接觸；H271的Team A 3rd Stage 20名錄音credits保留為search-index-only；H272補入官方畢業DVD公告；H273完成A2名單的1期／1.5期交叉索引。History matrix 263列（262檢查／246缺口／16局部／1參考／0完整）；指定研究validator 275/275 PASS。H244–H273均research-only，runtime／存檔／replay／0.11未改.');
updateLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，'), () => '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H273續查早期活動、成員範圍、生活地域、媒體入口及參加成本。H270補入一期開幕舞台20人快照，H271交叉索引A3錄音名單，H272補強宇佐美友紀離隊日期與畢業DVD回看入口，H273交叉核對A2名單並量出A1/A2/A3同組20人、與開幕回憶合併21人。現有1,293來源、1,305主張、1,037團體事件、3,864成員候選、989已核人年、日期事實2,552；名冊範圍9筆。完整分母unknown。History matrix 263列（262檢查／246缺口／16局部／1參考／0完整）；指定研究validator 275/275 PASS。H244–H273仍research-only，runtime／存檔／replay／0.11未改。詳見[H273研究稿](docs/research/akb-2006-team-a-second-stage-roster-crosswalk-h273.md)、[當前交接](CODEX_HANDOFF.md)。');
updateLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), () => '最新總數：1,293來源、1,305主張、1,037團體事件、3,864成員事件候選；49列cohort索引、989個已核人年、日期事實2,552，人年完整分母unknown。名冊範圍證據9筆／3個cohort標籤／4份活動限定具名名單。History matrix 263列（262檢查／16局部／246缺口／1參考／0完整）；指定研究validator 275/275 PASS；research-only不等於遊戲可玩。');
updateLine('docs/research/akb-2006-team-a-second-stage-roster-crosswalk-h273.md', (line) => line.startsWith('- 指定研究驗收：'), () => '- 指定研究驗收：`node scripts/validate-r15-research.mjs`，275/275 PASS、0 FAIL；結果存於`output/r15/research-validation.json`。');

console.log('H273 status and current archive totals synchronized to the 275/275 research-validation artifact.');
