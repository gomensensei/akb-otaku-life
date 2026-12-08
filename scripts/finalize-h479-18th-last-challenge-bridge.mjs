import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifact = JSON.parse(fs.readFileSync(path.join(root, 'output/r15/research-validation.json'), 'utf8'));
if (artifact.passed !== 487 || artifact.failed !== 0 || !artifact.checks?.some((row) => row.name.startsWith('H479 ') && row.status === 'PASS')) {
  throw new Error('Expected the saved H479 research validator artifact with 487 PASS and 0 FAIL.');
}

function replaceRequired(file, before, after) {
  const full = path.join(root, file);
  const text = fs.readFileSync(full, 'utf8');
  if (text.includes(after)) return;
  if (!text.includes(before)) throw new Error(`Missing pending H479 text in ${file}`);
  fs.writeFileSync(full, text.replace(before, after), 'utf8');
}

replaceRequired('PROGRESS.md', '## H479｜18期生徵選、最後追加挑戰與八人公開亮相（驗收待跑）', '## H479｜18期生徵選、最後追加挑戰與八人公開亮相（研究驗收487/487 PASS）');
replaceRequired('PROGRESS.md', '- 研究驗收待跑；凍結v0.11、runtime／存檔／replay未改。見[H479研究稿]', '- `node scripts/validate-r15-research.mjs`：487/487 PASS、0 FAIL；只驗來源資料、研究界線與凍結v0.11，不代表遊戲可玩或已實玩。runtime／存檔／replay未改。見[H479研究稿]');

replaceRequired('TASKS.md', '## H479｜18期生募集、截止後「THE LAST CHALLENGE」與公開亮相（研究驗收待跑）', '## H479｜18期生募集、截止後「THE LAST CHALLENGE」與公開亮相（研究驗收487/487 PASS）');
replaceRequired('TASKS.md', '- [ ] 只跑 node scripts/validate-r15-research.mjs；不得跑build/game/browser tests。', '- [x] `node scripts/validate-r15-research.mjs`：487/487 PASS、0 FAIL；研究資料與凍結v0.11完整性檢查，不代表遊戲可玩或已實玩。未跑build/game/browser tests。');

replaceRequired('README.md', '## Latest research checkpoint — H479 (research applied; validator pending)', '## Latest research checkpoint — H479 (research validator 487/487 PASS)');
replaceRequired('README.md', 'Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H479]', 'Research-only; validator 487/487 PASS for evidence/data/frozen-v0.11 integrity only, not gameplay. Runtime/save/replay/frozen v0.11 unchanged. See [H479]');

replaceRequired('RESEARCH_REPORT.md', 'Research-only; validator pending. See [H479]', 'Research-only; `node scripts/validate-r15-research.mjs` 487/487 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only, not gameplay). See [H479]');
replaceRequired('CODEX_HANDOFF.md', '## Latest checkpoint — H479 (research applied; validator pending)', '## Latest checkpoint — H479 (research validator 487/487 PASS)');
replaceRequired('CODEX_HANDOFF.md', '- Run only node scripts/validate-r15-research.mjs; then finalize docs from saved artifact. No build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 487/487 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests.');
replaceRequired('DEBUG_HANDOFF.md', '## Current checkpoint — H479 (research applied; validator pending)', '## Current checkpoint — H479 (research validator 487/487 PASS)');
replaceRequired('DEBUG_HANDOFF.md', '- Validator was extended by one acceptance check; expected H479 artifact is 487 PASS / 0 FAIL if every source, provenance link, roster boundary and frozen-v0.11 check resolves.', '- Validator includes one H479 acceptance check; saved artifact records 487 PASS / 0 FAIL across source provenance, roster boundaries and frozen-v0.11 integrity.');
replaceRequired('docs/research/akb-2022-2023-18th-audition-last-challenge-h479.md', 'Research-only；runtime／存檔／replay／凍結v0.11未改。驗收器只檢查', '`node scripts/validate-r15-research.mjs`：487/487 PASS、0 FAIL。Research-only；runtime／存檔／replay／凍結v0.11未改。驗收器只檢查');

const summaryPath = path.join(root, 'output/r15-summary.json');
const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
Object.assign(summary, {
  h479_validated: true,
  h479_validation_passed: 487,
  h479_validation_failed: 0,
  h479_validation_scope: 'R15 source/provenance, research-boundary, and frozen-v0.11 integrity only; not runtime, save/replay migration, or gameplay',
  research_validation_passed: 487,
  research_validation_failed: 0,
  research_validation_note: '487/487 PASS after H479; research-data and frozen-v0.11 integrity only, not runtime or gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 487, failed: 0, artifact: 'output/r15/research-validation.json' },
});
fs.writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('H479 documentation and summary finalized from the saved 487/487 PASS artifact.');
