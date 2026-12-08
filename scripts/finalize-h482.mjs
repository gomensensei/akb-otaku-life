import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
const h482 = validation.checks.find((check) => check.name.startsWith('H482 '));

if (summary.latest_research_batch !== 'H482') throw new Error('Expected H482 to remain the latest batch.');
if (validation.passed !== 490 || validation.failed !== 0 || h482?.status !== 'PASS') {
  throw new Error('Cannot finalize H482 without its 490/490 research validation pass.');
}

Object.assign(summary, {
  h480_validated: true,
  h480_validation_passed: 488,
  h480_validation_failed: 0,
  h481_validated: true,
  h481_validation_passed: 489,
  h481_validation_failed: 0,
  h482_validated: true,
  h482_validation_passed: validation.passed,
  h482_validation_failed: validation.failed,
  h482_validation_scope: validation.scope,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '490/490 PASS after H482; R15 research data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: {
    command: 'node scripts/validate-r15-research.mjs',
    result: 'PASS',
    passed: validation.passed,
    failed: validation.failed,
    artifact: 'output/r15/research-validation.json',
  },
});
writeFileSync(resolve(root, 'output/r15-summary.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');

const replacements = {
  'PROGRESS.md': [
    ['## H482｜63rd首次選拔跨代名單（驗收待跑）', '## H482｜63rd首次選拔跨代名單（研究驗收490/490 PASS）'],
    ['- 下一步：只跑指定研究驗收器，通過後繼續未重複題材。', '- 驗收：`node scripts/validate-r15-research.mjs` 490/490 PASS、0 FAIL；只驗R15研究資料及凍結v0.11完整性，不代表玩法已接入或實玩。\n- 下一步：繼續拓展未重複、可追來源的AKB史實題材。'],
  ],
  'TASKS.md': [
    ['## H482｜63rd首次選拔跨代名單（驗收待跑）', '## H482｜63rd首次選拔跨代名單（研究驗收490/490 PASS）'],
    ['- [ ] 只跑 node scripts/validate-r15-research.mjs；不跑build/game/browser tests。', '- [x] `node scripts/validate-r15-research.mjs`：490/490 PASS、0 FAIL；研究資料與凍結v0.11完整性檢查，不代表遊戲可玩或已實玩。未跑build/game/browser tests。'],
  ],
  'README.md': [
    ['Latest research checkpoint — H482 (research applied; validator pending)', 'Latest research checkpoint — H482 (research validator 490/490 PASS)'],
    ['Research-only; runtime/save/replay/frozen v0.11 unchanged.', 'Research-only; validator 490/490 PASS, 0 FAIL (R15 research-data and frozen-v0.11 integrity only, not gameplay); runtime/save/replay/frozen v0.11 unchanged.'],
  ],
  'docs/research/akb-2023-63rd-single-first-selection-h482.md': [
    ['Research-only，驗收待跑；runtime、存檔、replay、凍結v0.11未改。', 'Research-only；`node scripts/validate-r15-research.mjs` 490/490 PASS、0 FAIL（只驗R15研究資料與凍結v0.11完整性，不驗玩法）。runtime、存檔、replay、凍結v0.11未改。'],
  ],
  'CODEX_HANDOFF.md': [
    ['Latest checkpoint — H482 (research applied; validator pending)', 'Latest checkpoint — H482 (research validator 490/490 PASS)'],
    ['- Only run node scripts/validate-r15-research.mjs; no build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 490/490 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Continue with a distinct sourced historical topic.'],
  ],
  'DEBUG_HANDOFF.md': [
    ['Current checkpoint — H482 (research applied; validator pending)', 'Current checkpoint — H482 (research validator 490/490 PASS)'],
    ['- Only run node scripts/validate-r15-research.mjs; no builds/game/browser tests.', '- Research validator: 490/490 PASS, 0 FAIL; no builds/game/browser tests. H482 acceptance covers source/index integrity and the frozen-v0.11 boundary only.'],
  ],
  'RESEARCH_REPORT.md': [
    ['Research-only; validator pending.', 'Research-only; validator 490/490 PASS, 0 FAIL (R15 research-data and frozen-v0.11 integrity only, not gameplay).'],
  ],
};

for (const [path, pairs] of Object.entries(replacements)) {
  let text = read(path);
  for (const [before, after] of pairs) {
    if (text.includes(before)) text = text.replace(before, after);
    else if (!text.includes(after)) throw new Error(`${path} is missing both old and finalized checkpoint text: ${before}`);
  }
  write(path, text);
}

console.log(JSON.stringify({ batch: 'H482', passed: validation.passed, failed: validation.failed, latest: summary.latest_research_batch }, null, 2));
