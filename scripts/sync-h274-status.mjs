import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupRoot = resolve(root, 'output/r15/backups/h274-before-sync');
const files = [
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  'docs/research/member-roster-denominator-audit-2026-11-06.md',
  'docs/research/akb-2005-first-generation-cross-snapshot-denominator-audit-h274.md',
];
for (const file of files) {
  const source = resolve(root, file);
  if (!existsSync(source)) throw new Error(`Required H274 sync file missing: ${file}`);
  const backup = resolve(backupRoot, file);
  if (!existsSync(backup)) {
    mkdirSync(resolve(backup, '..'), { recursive: true });
    copyFileSync(source, backup);
  }
}
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
function replaceUnique(file, predicate, replacement) {
  const lines = read(file).split(/\r?\n/);
  const indexes = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one line to update, found ${indexes.length}`);
  lines[indexes[0]] = typeof replacement === 'function' ? replacement(lines[indexes[0]]) : replacement;
  write(file, lines.join('\n'));
}
function insertBefore(file, predicate, marker, content) {
  const lines = read(file).split(/\r?\n/);
  if (lines.some((line) => line.includes(marker))) return;
  const indexes = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one insertion anchor, found ${indexes.length}`);
  lines.splice(indexes[0], 0, content, '');
  write(file, lines.join('\n'));
}

const progress = '- [x] H274（2026-11-06）：把2005年24名最終甄選合格數、12月7日未具名20人公開排練、12月8日含相關人士／粉絲的72人典禮總數，以及一份前成員開幕回憶和A1／A2／A3三份錄音credit名單放入可重建的交叉表。具名四快照聯集21身份，其中20個標為1期、篠田麻里子維持1.5期；交集19。24／20／72不是同一母數，不能相減推人名或離隊。新增衍生索引與H20證據，0來源／主張／事件／成員候選／身份／人年／日期事實／範圍快照。總數1,293／1,305／1,037／3,864／989人年／2,552日期事實；完整分母unknown。研究validator 276/276 PASS；H20仍runtime gap，0.11／存檔／replay未改。詳見[H274研究稿](docs/research/akb-2005-first-generation-cross-snapshot-denominator-audit-h274.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H273（2026-11-06）'), '- [x] H274（2026-11-06）', progress);

const task = '- [x] H274（2026-11-06）：完成一期早期資料的同表交叉核對；分開保留24名最終甄選合格者、12/7未具名20人、12/8典禮72名總出席及四份20人具名來源快照。推導20個1期具名身份下限、跨四快照21個canonical身份（含1.5期篠田），完整分母仍unknown；新增衍生索引，不增加來源事實、人年或事件。研究validator 276/276 PASS，H20 runtime仍gap。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H273（2026-11-06）'), '- [x] H274（2026-11-06）', task);

replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H273 Team A 2nd Stage') || line.startsWith('- **最新批次：H274 一期來源'), '- **最新批次：H274 一期來源快照母數交叉核對。**新增可重建JSON與研究稿；將24名最終甄選、12/7未具名排練20人、12/8典禮72人總數，與開幕回憶及A1／A2／A3四份20名快照分開對照。四份具名快照聯集21個canonical身份（20×1期、篠田麻里子1.5期），開幕名單與錄音名單交集19；全一期完整名冊及人年分母仍unknown。0新來源／主張／事件／候選／身份／人年／日期事實／範圍快照。H20仍runtime gap；研究validator 276/276 PASS。重建：`node scripts/build-generation1-cross-snapshot-audit.mjs`。詳見[H274稿](docs/research/akb-2005-first-generation-cross-snapshot-denominator-audit-h274.md)。');
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H272') || line.startsWith('- **H272批次：H272'), (line) => line.replace('**最新批次：H272', '**H272批次：H272'));
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H271') || line.startsWith('- **H271批次：H271'), (line) => line.replace('**最新批次：H271', '**H271批次：H271'));
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：H274累計276/276 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步（依使用者優先次序）**'), '- **下一步（依使用者優先次序）**：一期快照交叉表已完成；沿2005–2006來源佇列繼續核對具名公開活動、甄選／披露、升格與離隊日期。只在來源直接支持時補人名或日期；一般團體工作可共享同一topic，沒有個人代表事件不必強行補找。完整49條路徑名冊與人年分母維持unknown，research-only不可提升為runtime。');
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('下一步：繼續依H243線索') || line.startsWith('下一步：延續2005–2006一期及Team A來源核查'), '下一步：延續2005–2006一期及Team A來源核查；先用H274交叉表防止重複拼名單，再把可核的逐人日期／公開工作接回共用身份與年度索引。無姓名、無日期或只屬錄音credit的部分繼續標unknown，不推完整在籍年。');

const debug = '- **H274研究驗收276/276 PASS**：生成可重建的一期交叉索引，核對甄選24、公開排練20、開幕典禮72與開幕回憶／A1／A2／A3四份20名名單。具名聯集21身份（20×1期、篠田1.5期），交集19；無姓名計數不連到身份，完整分母unknown。新增0研究事實／候選／人年；H20仍runtime gap。';
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- **H273研究驗收'), '- **H274研究驗收276/276 PASS**', debug);
replaceUnique('DEBUG_HANDOFF.md', (line) => line.startsWith('- **H273研究驗收') || line.startsWith('- **H273歷史驗收'), (line) => line.replace('**H273研究驗收', '**H273歷史驗收'));

const sourceInventory = '### 一期早期快照與名冊分母交叉表（H274；沿用S01／S02／S06／S1293／S309／S534）\n\n- 24名甄選合格、12/7未具名20人排練、12/8典禮72人總出席各自保留；另列前成員開幕回憶及A1／A2／A3四份20人具名列表。\n- 四份具名列表聯集21個canonical身份：20個1期、篠田麻里子標為1.5期；開幕回憶與每份錄音credit名單交集19。所有完整分母仍unknown，差額不推人名、加入／離隊或出席。\n- 新增衍生索引與H20矩陣證據，0來源／主張／事件／候選／人年／日期事實；研究validator 276/276 PASS，runtime仍gap。詳見[H274研究稿](docs/research/akb-2005-first-generation-cross-snapshot-denominator-audit-h274.md)。\n\n';
const inventory = read('SOURCE_INVENTORY.md');
if (!inventory.includes('### 一期早期快照與名冊分母交叉表（H274')) {
  const anchor = '### 一期開幕舞台20人回憶與canonical身份交叉索引（H270';
  if (inventory.split(anchor).length !== 2) throw new Error('SOURCE_INVENTORY.md: H270 anchor missing or duplicated');
  write('SOURCE_INVENTORY.md', inventory.replace(anchor, `${sourceInventory}${anchor}`));
}

replaceUnique('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,293來源、1,305主張、1,037團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,552筆日期事實。完整名冊及人年分母仍unknown。H239–H274續查2005–2006早期活動與地域接觸；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274將甄選24、12/7排練20、開幕典禮72與四份具名快照分開，推導20個1期身份下限／21個跨名單身份。History matrix 263列（262檢查／246缺口／16局部／1參考／0完整）；指定研究validator 276/276 PASS。H244–H274均research-only，runtime／存檔／replay／0.11未改.');
replaceUnique('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H274續查2005–2006早期活動、成員範圍、生活地域與媒體入口。H274新增一期來源快照交叉表：24名甄選、12/7未具名20人排練、12/8典禮72人總數、開幕回憶及A1/A2/A3錄音credit分開；具名聯集21身份（20個1期、篠田1.5期），完整分母unknown。現有1,293來源、1,305主張、1,037團體事件、3,864成員候選、989已核人年、日期事實2,552；名冊範圍9筆。History matrix 263列（262檢查／246缺口／16局部／1參考／0完整）；指定研究validator 276/276 PASS。H244–H274仍research-only，runtime／存檔／replay／0.11未改。詳見[H274研究稿](docs/research/akb-2005-first-generation-cross-snapshot-denominator-audit-h274.md)、[當前交接](CODEX_HANDOFF.md)。');

const denominatorFile = 'docs/research/member-roster-denominator-audit-2026-11-06.md';
insertBefore(denominatorFile, (line) => line === '## 一口氣完成的四項整理', '## H274 一期早期來源快照交叉核對', '## H274 一期早期來源快照交叉核對\n\n已把24名最終甄選合格者、12月7日未具名20人公開排練、12月8日含相關人士與粉絲的72人典禮總數，與開幕回憶及A1／A2／A3四份具名錄音／舞台快照分開交叉索引。具名聯集為21個身份，其中20個標為1期、篠田麻里子仍標1.5期；20個是現有具名來源支持的1期身份下限，不是完整分母。此批新增0來源事實／人年／事件，研究驗收276/276 PASS。詳見[H274研究稿](akb-2005-first-generation-cross-snapshot-denominator-audit-h274.md)。\n');

replaceUnique('docs/research/akb-2005-first-generation-cross-snapshot-denominator-audit-h274.md', (line) => line.startsWith('驗收方式：'), '驗收方式：執行`node scripts/build-generation1-cross-snapshot-audit.mjs`重建衍生交叉表，再執行專案指定的`node scripts/validate-r15-research.mjs`。結果：276/276 PASS、0 FAIL，輸出存於`output/r15/research-validation.json`。');

console.log('H274 progress, task, inventory, denominator audit and handoff records synchronized to the 276/276 validation artifact.');
