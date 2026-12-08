import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const check = validation.checks.find((row) => row.name.startsWith('H487 '));
if (summary.latest_research_batch !== 'H487' || validation.passed !== 494 || validation.failed !== 0 || check?.status !== 'PASS') {
  throw new Error('H487 cannot be finalized without its 494/494 research validation pass.');
}

Object.assign(summary, {
  h487_validated: true,
  h487_validation_passed: validation.passed,
  h487_validation_failed: validation.failed,
  h487_validation_scope: validation.scope,
  h487_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '494/494 PASS after H487; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H487 adds one dated contemporary fan-archive excerpt with a Dec 17 CX22F 18:30 report and a personal Dec 18 Odaiba plan; one separate Dec 18 group report is recorded. The original linked posts could not be retrieved. No named member facts or runtime behavior are added.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const batchProgress = `## H487｜HOT☆FANTASY ODAIBA同期粉絲年檔與兩日路線（研究驗收494/494 PASS）

- 新增1份同期個人年檔摘錄來源、3項FAN_TESTIMONY主張；更新H250官方12月17日事件的單一18:30 CX22F見證，另新增一個12月18日單人計劃／14:00現場摘要事件。新增0成員候選、身份、人年及具名日期presence。全索引2045來源／2152主張／1534團體事件／5396成員候選；421身份／1298來源支持人年（完整分母unknown）／3610日期證據；矩陣474列／473 checks／456 gap。
- 把「個人計劃」「已完成現場摘錄」「官方年表回顧」分開。年檔頁直讀成功，單篇原文Cache miss；不把CX22F等同官方「電車男」展區，不補出演名單／完整歌單／票務或其他粉絲的可及性。
- [H487研究稿](docs/research/akb-2005-hot-fantasy-fan-route-h487.md)只作單一見證和匿名玩家路線靈感。H21維持runtime gap；runtime、存檔、replay、凍結v0.11未改，未實玩。
- 僅執行 node scripts/validate-r15-research.mjs：494/494 PASS、0 FAIL（研究資料／凍結v0.11完整性，不代表玩法已實裝）。未跑build/game/browser tests。
- 下一步：再檢查一個相鄰的早期成員／團體公開活動入口；若只有個人見證或安排，清楚保留層級，不把計劃當全員實演。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (!text.startsWith('## H486｜')) throw new Error(`${path} does not start with H486 as expected.`);
  write(path, batchProgress + text);
}

const h487Checkpoint = `## Latest checkpoint — H487 (research validator 494/494 PASS)

H487 adds one directly opened contemporary year-archive page with incomplete personal-post excerpts, three attributed claims, one bounded observation attached to H250, and a separate Dec 18 group-report event. The author’s planned three-stop route is not treated as the official schedule or proof every stop occurred. Linked full posts returned cache-miss errors; no member names, person-years or identity records were added. Totals: 2045 sources / 2152 claims / 1534 group events / 5396 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3610 date facts; history ledger 474 rows / 473 checks / 456 gaps.

- Report: docs/research/akb-2005-hot-fantasy-fan-route-h487.md
- Backup: output/r15/backups/H487-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 494/494 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: inspect an adjacent early group/member public-work route; use sourced shared topics only and keep individual access conditional.

`;
for (const [path, heading] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H486'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H486'],
]) {
  let text = read(path);
  const at = text.indexOf(heading);
  if (at < 0) throw new Error(`${path} H486 checkpoint not found.`);
  write(path, text.slice(0, at) + h487Checkpoint.replace('## Latest checkpoint — H487', path === 'DEBUG_HANDOFF.md' ? '## Current checkpoint — H487' : '## Latest checkpoint — H487') + text.slice(at));
}

const latestReadme = `## Latest research checkpoint — H487 (validator 494/494 PASS)

H487 records one fan’s Dec 17 live-report excerpt and planned Dec 18 Odaiba route, plus one separately attributed next-day stage report. The archive page is directly opened; its linked original posts were unavailable. The official Dec 17 Chronicle event stays distinct from the CX22F account, and no named members or individual access rules are inferred. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H487 report](docs/research/akb-2005-hot-fantasy-fan-route-h487.md).

`;
let readme = read('README.md');
const readmeAnchor = '## Latest research checkpoint — H486';
if (!readme.includes(readmeAnchor)) throw new Error('README H486 checkpoint missing.');
readme = readme.replace(readmeAnchor, latestReadme + readmeAnchor);
write('README.md', readme);

const researchSummary = `# H487研究摘要｜2005 HOT☆FANTASY個人行程與現場摘錄

新增1份同期個人年檔摘錄來源、3項歸因為FAN_TESTIMONY的主張、1個分開的2005-12-18粉絲報告事件，並為官方H250事件附加有限的12月17日CX22F 18:30見證。2045來源／2152主張／1534團體事件／5396成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3610日期事實；研究矩陣474列／473 checks／456 gap。年檔直接開啟但個別原文Cache miss；成員cast、完整場次及CX22F與官方展區對應不明。研究驗收494/494 PASS、0 FAIL，只驗研究索引及凍結v0.11完整性，不代表遊戲可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H487](docs/research/akb-2005-hot-fantasy-fan-route-h487.md)。

`;
const reportPath = 'RESEARCH_REPORT.md';
const oldReport = read(reportPath);
if (!oldReport.startsWith('# H486')) throw new Error('Research report does not start with H486 as expected.');
write(reportPath, researchSummary + oldReport);

const inventory = `## H487新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2047 | tubokura Hatena 2005年年檔：HOT FANTASY ODAIBA現場與翌日行程摘錄 | https://tubokura.hatenablog.com/archive/2005 | C；同期個人見證摘錄，年檔頁直接開啟；單篇連結Cache miss。只支持一人報告／計劃，不代表官方全表、成員名單或普遍可及。 |

## H487重用來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S01 | AKB48官方Chronicle | https://www.akb48.co.jp/about/chronicle/ | A；既有2005-12-17兩處group-only迷你Live回顧；本批未擴寫成員或入場規則。 |

`;
const inventoryPath = 'SOURCE_INVENTORY.md';
const oldInventory = read(inventoryPath);
if (!oldInventory.startsWith('## H486')) throw new Error('Source inventory does not start with H486 as expected.');
write(inventoryPath, inventory + oldInventory);

let h250 = read('docs/research/akb-2005-hot-fantasy-odaiba-mini-lives-h250.md');
h250 = h250.replace('全部research-only，runtime、存檔、replay及凍結0.11未改。', '全部research-only，runtime、存檔、replay及凍結0.11未改。H487新增個人年檔摘錄後，指定研究驗收器494/494 PASS；仍不是遊戲實玩。');
write('docs/research/akb-2005-hot-fantasy-odaiba-mini-lives-h250.md', h250);

let report = read('docs/research/akb-2005-hot-fantasy-fan-route-h487.md');
report = report.replace('- Research-only；未修改runtime、舊存檔、replay或凍結v0.11，未做遊戲實玩驗收。', '- `node scripts/validate-r15-research.mjs`：494/494 PASS、0 FAIL；僅驗研究資料及凍結v0.11完整性，不代表玩法已接入或實玩。未修改runtime、舊存檔、replay或凍結v0.11，未跑build／game／browser tests。');
write('docs/research/akb-2005-hot-fantasy-fan-route-h487.md', report);

console.log(JSON.stringify({ batch: 'H487', passed: validation.passed, failed: validation.failed, latest: summary.latest_research_batch }, null, 2));
