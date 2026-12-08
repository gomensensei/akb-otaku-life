import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const check = validation.checks.find((row) => row.name.startsWith('H484 '));
if (summary.latest_research_batch !== 'H484') throw new Error('Expected H484 latest batch.');
if (validation.passed !== 492 || validation.failed !== 0 || check?.status !== 'PASS') throw new Error('H484 cannot be finalized without 492/492 PASS.');

Object.assign(summary, {
  h484_validated: true,
  h484_validation_passed: validation.passed,
  h484_validation_failed: validation.failed,
  h484_validation_scope: validation.scope,
  h484_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '492/492 PASS after H484; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H484 repairs 22期 debut event links and date evidence, resolves legacy numeric provenance references, and preserves 長谷川百々花’s 2019 Team 8 / 2026 22期 path on one identity; research-only.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const reportPath = 'docs/research/akb-2026-22nd-public-debut-identity-reconciliation-h484.md';
let report = read(reportPath).replace('Research-only，驗收待跑；runtime、存檔、replay、凍結v0.11未改。', 'Research-only；`node scripts/validate-r15-research.mjs` 492/492 PASS、0 FAIL（只驗研究資料與凍結v0.11完整性，不代表玩法已接入或實玩）。runtime、存檔、replay、凍結v0.11未改。');
write(reportPath, report);

const status = `\n- 研究驗收：\`node scripts/validate-r15-research.mjs\` 492/492 PASS、0 FAIL；範圍為來源／研究資料／凍結v0.11完整性，不是runtime、存檔遷移或實玩驗收。未跑build/game/browser tests。\n`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  let text = read(path);
  const end = text.indexOf('\n## H483');
  if (end < 0) throw new Error(`${path} missing the H483 continuation header.`);
  let block = text.slice(0, end);
  block = block.replace('（驗收待跑）', '（研究驗收492/492 PASS）').replace('驗收待跑；只跑`node scripts/validate-r15-research.mjs`，不跑build/game/browser tests。', '只跑`node scripts/validate-r15-research.mjs`；本批研究驗收492/492 PASS、0 FAIL，未跑build/game/browser tests。');
  if (!block.includes('492/492 PASS')) block += status;
  text = block + text.slice(end);
  write(path, text);
}

let readme = read('README.md');
readme = readme.replace('## Latest research checkpoint — H484 (research applied; validator pending)', '## Latest research checkpoint — H484 (research validator 492/492 PASS)');
readme = readme.replace('Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n## Latest research checkpoint — H483', 'Research-only; validator 492/492 PASS, 0 FAIL (R15 research-data/frozen-v0.11 integrity only, not gameplay); runtime/save/replay/frozen v0.11 unchanged. See [H484 report](docs/research/akb-2026-22nd-public-debut-identity-reconciliation-h484.md).\n\n## Latest research checkpoint — H483');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest checkpoint — H484 (research applied; validator pending)', '## Latest checkpoint — H484 (research validator 492/492 PASS)');
handoff = handoff.replace('- Pending: run only `node scripts/validate-r15-research.mjs`, inspect every failure, then finalize H484 documentation. Do not run build/game/browser tests. Research-only.', '- `node scripts/validate-r15-research.mjs`: 492/492 PASS, 0 FAIL (research data/source links/frozen v0.11 only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.\n- Next: continue with another sourced AKB history slice; preserve unified 1–22/1.5期/Team 8/選秀 identities, real entry timing, attributed fan/media wording, and no forced member quotas.');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — H484 (research applied; validator pending)', '## Current checkpoint — H484 (research validator 492/492 PASS)');
debug = debug.replace('- Run only `node scripts/validate-r15-research.mjs`; then inspect output before finalizing.', '- `node scripts/validate-r15-research.mjs`: 492/492 PASS, 0 FAIL. No build/game/browser tests. H484 remains research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('DEBUG_HANDOFF.md', debug);

let inventory = read('SOURCE_INVENTORY.md');
inventory = inventory.replace('| AKB15-S2004 | AKB48官方：Team 8長谷川百々花公開活動（2019） | 既有來源列 |', '| AKB15-S2004 | AKB48 Team 8官方：東北新代表三人於ABA番組祭初披露 | https://www.akb48team8.jp/news/hokkaido_tohoku/20191013-768957761203956.php |');
inventory = inventory.replace('| AKB15-S2007 | AKB48官方：長谷川百々花Team 8活動結束公告（2021） | 既有來源列 |', '| AKB15-S2007 | AKB48 Team 8官方：長谷川百々花活動終了公告 | https://www.akb48team8.jp/news/hokkaido_tohoku/20210326-107803016160181.php |');
write('SOURCE_INVENTORY.md', inventory);

let researchReport = read('RESEARCH_REPORT.md');
researchReport = researchReport.replace('Research-only; runtime/save/replay/frozen v0.11 unchanged. The official Sep 26 debut notice was directly opened;', 'Research-only; validator 492/492 PASS, 0 FAIL (R15 research-data/frozen-v0.11 integrity only; not gameplay); runtime/save/replay/frozen v0.11 unchanged. The official Sep 26 debut notice was directly opened;');
write('RESEARCH_REPORT.md', researchReport);

console.log(JSON.stringify({ batch: 'H484', passed: validation.passed, failed: validation.failed, latest: summary.latest_research_batch }, null, 2));
