import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const load = (path) => JSON.parse(read(path));
const save = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
function replaceOnce(path, from, to) {
  const text = read(path);
  if (!text.includes(from)) throw new Error(`${path}: expected text not found: ${from}`);
  write(path, text.replace(from, to));
}

const validation = load('output/r15/research-validation.json');
const summary = load('output/r15-summary.json');
if (summary.latest_research_batch !== 'H480' || validation.passed !== 487 || validation.failed !== 0) {
  throw new Error('H480 validation evidence is not the expected 487 PASS / 0 FAIL result.');
}
Object.assign(summary, {
  h480_validated: true,
  h480_validation_passed: validation.passed,
  h480_validation_failed: validation.failed,
  h480_validation_scope: validation.scope,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '487/487 PASS after H480; research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.',
  research_validation: {
    command: 'node scripts/validate-r15-research.mjs', result: 'PASS',
    passed: validation.passed, failed: validation.failed,
    artifact: 'output/r15/research-validation.json',
  },
});
save('output/r15-summary.json', summary);

replaceOnce('PROGRESS.md', '## H480｜《OUT OF 48》決賽、UNLAME與TGC首次舞台（驗收待跑）', '## H480｜《OUT OF 48》決賽、UNLAME與TGC首次舞台（研究驗收487/487 PASS）');
replaceOnce('PROGRESS.md', '- 下一步：只跑指定研究驗收器，通過後續查未重複題材。', '- 驗收：`node scripts/validate-r15-research.mjs` 487/487 PASS、0 FAIL；僅驗研究資料、來源關係與凍結v0.11完整性，不代表玩法已接入或實玩。\n- 下一步：繼續拓展下一個有來源、尚未重複的AKB年代題材。');

replaceOnce('TASKS.md', '## H480｜《OUT OF 48》與UNLAME首次舞台（驗收待跑）', '## H480｜《OUT OF 48》與UNLAME首次舞台（研究驗收487/487 PASS）');
replaceOnce('TASKS.md', '- [ ] 只跑 node scripts/validate-r15-research.mjs；不跑build/game/browser tests。', '- [x] `node scripts/validate-r15-research.mjs`：487/487 PASS、0 FAIL；研究資料與凍結v0.11完整性檢查，不代表遊戲可玩或已實玩。未跑build/game/browser tests。');

replaceOnce('README.md', '## Latest research checkpoint — H480 (research applied; validator pending)', '## Latest research checkpoint — H480 (research validator 487/487 PASS)');
replaceOnce('RESEARCH_REPORT.md', 'Research-only; validator pending.', 'Research-only; validator 487/487 PASS, 0 FAIL (evidence/data/frozen-v0.11 integrity only, not gameplay).');
replaceOnce('CODEX_HANDOFF.md', '## Latest checkpoint — H480 (research applied; validator pending)', '## Latest checkpoint — H480 (research validator 487/487 PASS)');
replaceOnce('CODEX_HANDOFF.md', '- Only run node scripts/validate-r15-research.mjs. No build/game/browser tests. No Git metadata in checkout.', '- `node scripts/validate-r15-research.mjs`: 487/487 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. No Git metadata in checkout.');
replaceOnce('DEBUG_HANDOFF.md', '## Current checkpoint — H480 (research applied; validator pending)', '## Current checkpoint — H480 (research validator 487/487 PASS)');
replaceOnce('DEBUG_HANDOFF.md', '- Expected one new acceptance check. Only run node scripts/validate-r15-research.mjs; no builds/game/browser tests.', '- One H480 acceptance check passed; validator 487/487 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No builds/game/browser tests.');
replaceOnce('docs/research/akb-2023-out-of-48-unlame-tgc-h480.md', '驗收待跑；', '`node scripts/validate-r15-research.mjs`：487/487 PASS、0 FAIL；');

console.log(JSON.stringify({ batch: 'H480', passed: validation.passed, failed: validation.failed, latest_research_batch: summary.latest_research_batch }, null, 2));
