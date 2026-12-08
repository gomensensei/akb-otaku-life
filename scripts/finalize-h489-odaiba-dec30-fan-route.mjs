import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const h489 = validation.checks.find((row) => row.name.startsWith('H489 '));
must(summary.latest_research_batch === 'H489' && validation.passed === 496 && validation.failed === 0 && h489?.status === 'PASS', 'H489 needs its 496/496 research validation pass before finalizing.');

Object.assign(summary, {
  h489_validated: true,
  h489_validation_passed: validation.passed,
  h489_validation_failed: validation.failed,
  h489_validation_scope: validation.scope,
  h489_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '496/496 PASS after H489; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H489 adds two Dec 30, 2005 Odaiba personal archive excerpts: one planned three-stop route and another author’s reported 14:30/16:00 visits, with a partial named 渡邊志穂 stage observation. The 14:00/14:30 difference and publication instant remain unknown; one existing member-year and one date-presence fact are updated, with no new identity or continuous interval.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const progress = `## H489｜2005-12-30お台場粉絲趕場與渡邊志穂具名現場觀察（研究驗收496/496 PASS）

- 重用2份既有同期年檔來源，新增3項FAN_TESTIMONY主張、1個個人行程／部分具名成員團體事件、1筆渡邊志穂成員事件列。新增0身份／人年；更新她的2005點狀人年一筆，新增1項12月30日日期presence。2005題材由1項增至2項，仍低於非強制5項參考線。全索引2047來源／2157主張／1536團體事件／5397成員候選；421身份／1298來源支持人年（完整分母unknown）／3611日期事實；矩陣476列／475 checks／458 gap。
- tubokura作者寫的是14:00→16:00→19:00預定路線；另一位作者記錄提早下班、14:30第一場及16:00 CX22F。14:00／14:30差異和文章確切發布時間保留未知。單一摘錄只點名渡邊志穂；非官方完整出演名單、入場條件或連續在籍證明。
- [H489研究稿](docs/research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)有單場／多場／照常上班／略過／後來回看分支草稿，仍為research-only。runtime、存檔、replay、凍結v0.11未改；未實玩。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：496/496 PASS、0 FAIL（研究資料／凍結v0.11完整性，不代表可玩或實玩）。未跑build／game／browser tests。
- 未決資料：官方開演表、票務與入場方式、作者是否完成三站、完整cast、精確交通、原文發布時間、成員主觀反應皆unknown。下一步沿早期年檔找可區分於已錄題材的團體工作；不為達成員題材數而硬湊名場面。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  must(text.startsWith('## H488｜'), `${path} no longer starts with H488.`);
  write(path, progress + text);
}

const checkpoint = `## Latest checkpoint — H489 (research validator 496/496 PASS)

H489 reuses two directly opened 2005 year-archive sources and adds three attributed claims: one author’s planned 14:00→16:00→19:00 route, another author’s reported 14:30/16:00 visits after leaving work early, and one named 渡邊志穂 16:00-stage observation. The 14:00/14:30 difference and exact publication instant remain unknown. The named observation is one partial fan report, not an official cast or continuous membership interval. One existing 2005 member-year and one date fact are updated; no identity or year is added. Totals: 2047 sources / 2157 claims / 1536 group events / 5397 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3611 date facts; history ledger 476 rows / 475 checks / 458 gaps.

- Report: docs/research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md
- Backup: output/r15/backups/H489-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 496/496 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: check adjacent early-year archive material for a distinct sourced group/member topic; keep sparse member years open instead of forcing the 5-topic reference.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H488', '## Latest checkpoint — H489'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H488', '## Current checkpoint — H489'],
]) {
  let text = read(path);
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H488 checkpoint not found.`);
  write(path, text.slice(0, index) + checkpoint.replace('## Latest checkpoint — H489', replacement) + text.slice(index));
}

const latestReadme = `## Latest research checkpoint — H489 (validator 496/496 PASS)

H489 adds a reported Dec 30 Odaiba route and one partial named 渡邊志穂 stage observation, based on two opened personal year archives. The plan says 14:00; another author reports 14:30. Neither is an official timetable, and the full cast, access rules, completed route and exact publication times remain unknown. One member-year and one date fact are updated; no new identity or continuous interval. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H489 report](docs/research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md).

`;
let readme = read('README.md');
must(readme.includes('## Latest research checkpoint — H488'), 'README H488 checkpoint missing.');
write('README.md', readme.replace('## Latest research checkpoint — H488', latestReadme + '## Latest research checkpoint — H488'));

const reportSummary = `# H489研究摘要｜2005-12-30お台場路線與具名舞台觀察

重用2份同期個人年檔摘錄，新增3項FAN_TESTIMONY主張、1個行程／部分具名成員團體事件及渡邊志穂1列成員事件。新增0身份／人年；更新2005既有人年1筆、日期presence 1筆，題材數由1增至2，仍低於非強制5項參考線。2047來源／2157主張／1536團體事件／5397成員候選；421身份／1298個已知人年（完整分母unknown）／3611日期事實；研究矩陣476列／475 checks／458 gap。兩作者一人列14:00行程計劃，另一人記錄14:30及16:00現場；時間差異保留未知。16:00年檔提到渡邊志穂，但不構成完整cast、正式入團日或連續在籍證明。指定研究驗收器496/496 PASS、0 FAIL，只驗研究資料及凍結v0.11完整性，不代表實玩；runtime／存檔／replay／凍結v0.11未改。詳見[H489](docs/research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)。

`;
let researchReport = read('RESEARCH_REPORT.md');
must(researchReport.startsWith('# H488'), 'Research report does not start with H488 as expected.');
write('RESEARCH_REPORT.md', reportSummary + researchReport);

const inventory = `## H489重用來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2047 | tubokura Hatena 2005年年檔 | https://tubokura.hatenablog.com/archive/2005 | C；同頁已有H487資料，本批重用12月30日「本日の予定」個人行程。只支持預定，不是實際到場證明。 |
| AKB15-S2049 | うみのひの日記 2005年年檔 | https://uminohi.hatenadiary.org/archive/2005 | C；同頁已有H488資料，本批重用12月30日14:30第一場及16:00 CX22F個人摘要，後者具名渡邊志穂。單篇原文未取用。 |

`;
let sourceInventory = read('SOURCE_INVENTORY.md');
must(sourceInventory.startsWith('## H488'), 'Source inventory does not start with H488 as expected.');
write('SOURCE_INVENTORY.md', inventory + sourceInventory);

const qa = read('docs/qa/history-interactions.md');
write('docs/qa/history-interactions.md', qa
  .replace('H487、H488增補兩種單人現場路徑材料', 'H487–H489增補單人現場路徑與一筆具名部分觀察材料')
  .replace('[成員年度矩陣](../research/akb-member-generation-coverage.md)；母數unknown，暫存／來源發現姓名不等於完整官方名冊。', '[成員年度矩陣](../research/akb-member-generation-coverage.md)、[H489渡邊志穂單日觀察](../research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)；母數unknown，單一粉絲年檔不是官方完整cast或完整名冊。')
  .replace('[H488下班後趕赴拍攝集合](../research/akb-2005-hot-fantasy-pv-filming-route-h488.md)屬研究／創作草案', '[H488下班後趕赴拍攝集合](../research/akb-2005-hot-fantasy-pv-filming-route-h488.md)、[H489下班後趕場與具名部分觀察](../research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)屬研究／創作草案'));

console.log(JSON.stringify({ batch: 'H489', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));
