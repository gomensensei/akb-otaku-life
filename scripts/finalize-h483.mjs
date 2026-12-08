import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
const h483 = validation.checks.find((row) => row.name.startsWith('H483 '));
if (summary.latest_research_batch !== 'H483') throw new Error('Expected H483 to remain the latest batch.');
if (validation.passed !== 491 || validation.failed !== 0 || h483?.status !== 'PASS') throw new Error('Cannot finalize H483 without its 491/491 research validation pass.');

Object.assign(summary, {
  h480_validated: true, h480_validation_passed: 488, h480_validation_failed: 0,
  h481_validated: true, h481_validation_passed: 489, h481_validation_failed: 0,
  h482_validated: true, h482_validation_passed: 490, h482_validation_failed: 0,
  h483_validated: true, h483_validation_passed: validation.passed, h483_validation_failed: validation.failed,
  h483_validation_scope: validation.scope, research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation_note: '491/491 PASS after H483; R15 research data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
});
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');

const updates = {
  'PROGRESS.md': [
    ['## H483｜どっぼーん！3周年：粉絲排名、成員自玩、現場及播出（驗收待跑）', '## H483｜どっぼーん！3周年：粉絲排名、成員自玩、現場及播出（研究驗收491/491 PASS）'],
    ['- 本批只允許執行 `node scripts/validate-r15-research.mjs`；不跑build/game/browser tests。', '- 驗收：`node scripts/validate-r15-research.mjs` 491/491 PASS、0 FAIL；只驗來源索引、研究資料、日期證據與凍結v0.11完整性，不代表玩法已接入或實玩。未跑build/game/browser tests。'],
  ],
  'TASKS.md': [
    ['## H483｜どっぼーん！3周年（驗收待跑）', '## H483｜どっぼーん！3周年（研究驗收491/491 PASS）'],
    ['- [ ] 只執行 `node scripts/validate-r15-research.mjs`，不可跑build/game/browser tests。', '- [x] `node scripts/validate-r15-research.mjs`：491/491 PASS、0 FAIL；研究資料及凍結v0.11完整性檢查，不代表遊戲可玩或已實玩。未跑build/game/browser tests。'],
  ],
  'README.md': [
    ['Latest research checkpoint — H483 (research applied; validator pending)', 'Latest research checkpoint — H483 (research validator 491/491 PASS)'],
    ['Research-only; runtime/save/replay/frozen v0.11 unchanged.', 'Research-only; validator 491/491 PASS, 0 FAIL (R15 research-data/frozen-v0.11 integrity only, not gameplay); runtime/save/replay/frozen v0.11 unchanged.'],
  ],
  'CODEX_HANDOFF.md': [
    ['Latest checkpoint — H483 (research applied; validator pending)', 'Latest checkpoint — H483 (research validator 491/491 PASS)'],
    ['- Next: only run `node scripts/validate-r15-research.mjs`; no build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 491/491 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Continue with another distinct sourced historical topic.'],
  ],
  'DEBUG_HANDOFF.md': [
    ['Current checkpoint — H483 (research applied; validator pending)', 'Current checkpoint — H483 (research validator 491/491 PASS)'],
    ['- H483 source, event, named cast, day-presence, point-year, matrix, summary, and report rows have been added; H483 final validation status remains pending.', '- H483 sources, event rows, named cast, day-presence facts, point-years, matrix, summary, and report are finalized; 491/491 PASS. Runtime/save/replay/frozen v0.11 remain unchanged.'],
    ['- Only run `node scripts/validate-r15-research.mjs`; no builds/game/browser tests.', '- Research validator: 491/491 PASS, 0 FAIL. No builds/game/browser tests; continue with the next distinct historical topic.'],
  ],
  'docs/research/akb-2023-2024-dobbon-3rd-anniversary-h483.md': [
    ['Research-only，驗收待跑；runtime、存檔、replay、凍結v0.11未改。', 'Research-only；`node scripts/validate-r15-research.mjs` 491/491 PASS、0 FAIL（只驗研究資料與凍結v0.11完整性，不代表玩法可玩或已實玩）。runtime、存檔、replay、凍結v0.11未改。'],
  ],
  'RESEARCH_REPORT.md': [
    ['Research-only; official 2023 rules page is indexed text because direct fetch returned HTTP 503; the other four sources were directly opened.', 'Research-only; validator 491/491 PASS, 0 FAIL (R15 evidence/index integrity only, not gameplay). Official 2023 rules page is indexed text because direct fetch returned HTTP 503; the other four sources were directly opened.'],
  ],
};
for (const [path, replacements] of Object.entries(updates)) {
  let text = read(path);
  for (const [before, after] of replacements) {
    if (text.includes(before)) text = text.replace(before, after);
    else if (!text.includes(after)) throw new Error(`${path} is missing checkpoint text: ${before}`);
  }
  write(path, text);
}
console.log(JSON.stringify({ batch: 'H483', passed: validation.passed, failed: validation.failed, latest: summary.latest_research_batch }, null, 2));
