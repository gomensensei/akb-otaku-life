import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifact = JSON.parse(fs.readFileSync(path.join(root, 'output/r15/research-validation.json'), 'utf8'));
if (artifact.passed !== 486 || artifact.failed !== 0 || !artifact.checks?.some((x) => x.name.startsWith('H478 ') && x.status === 'PASS')) {
  throw new Error('Expected the saved H478 research validator artifact with 486 PASS and 0 FAIL.');
}

function replaceRequired(file, before, after) {
  const full = path.join(root, file);
  let text = fs.readFileSync(full, 'utf8');
  if (!text.includes(before)) {
    if (text.includes(after)) return;
    throw new Error(`Missing expected H478 pending text in ${file}`);
  }
  fs.writeFileSync(full, text.replace(before, after), 'utf8');
}

replaceRequired('PROGRESS.md', '## H478｜初日改期：八位主要出演、兩位安可驚喜與限定抽選（驗收待跑）', '## H478｜初日改期：八位主要出演、兩位安可驚喜與限定抽選（研究驗收486/486 PASS）');
replaceRequired('PROGRESS.md', '- 指定驗收器待跑；Research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H478研究稿]', '- `node scripts/validate-r15-research.mjs`：486/486 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，不代表玩法已接入或實玩。Research-only；runtime／存檔／replay／凍結v0.11未改。詳見[H478研究稿]');

replaceRequired('TASKS.md', '## H478｜17期劇場初日延期、限定抽選與驚喜安可（研究驗收待跑）', '## H478｜17期劇場初日延期、限定抽選與驚喜安可（研究驗收486/486 PASS）');
replaceRequired('TASKS.md', '- [ ] 只跑 node scripts/validate-r15-research.mjs；不跑build/game/browser tests。', '- [x] `node scripts/validate-r15-research.mjs`：486/486 PASS、0 FAIL；研究資料／凍結v0.11完整性檢查，不代表玩法已接入。未跑build/game/browser tests。');

replaceRequired('README.md', '## Latest research checkpoint — H478 (research applied; validator pending)', '## Latest research checkpoint — H478 (research validator 486/486 PASS)');
replaceRequired('README.md', 'Research-only; runtime/save/replay/frozen v0.11 unchanged.', 'Research-only; validator 486/486 PASS for research-data/frozen-v0.11 integrity only, not gameplay. Runtime/save/replay/frozen v0.11 unchanged.');

replaceRequired('RESEARCH_REPORT.md', 'Research-only; validator pending. See [H478]', 'Research-only; `node scripts/validate-r15-research.mjs` 486/486 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only, not gameplay). See [H478]');
replaceRequired('CODEX_HANDOFF.md', '## Latest checkpoint — H478 (research applied; validator pending)', '## Latest checkpoint — H478 (research validator 486/486 PASS)');
replaceRequired('CODEX_HANDOFF.md', '- Run only node scripts/validate-r15-research.mjs; no runtime/save/replay changes or game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 486/486 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No runtime/save/replay changes or game/browser tests.');
replaceRequired('DEBUG_HANDOFF.md', '## Current checkpoint — H478 (research applied; validator pending)', '## Current checkpoint — H478 (research validator 486/486 PASS)');
replaceRequired('DEBUG_HANDOFF.md', '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 486/486 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests.');
replaceRequired('docs/research/akb-2022-17th-theater-delay-access-and-first-stage-h478.md', '驗收待跑；本批research-only，沒有runtime、存檔或replay改動。', '`node scripts/validate-r15-research.mjs`：486/486 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，未接runtime或實玩。');

const summaryPath = path.join(root, 'output/r15-summary.json');
const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
Object.assign(summary, {
  h478_validated: true,
  h478_validation_passed: 486,
  h478_validation_failed: 0,
  h478_validation_scope: 'R15 research-data and frozen-v0.11 integrity only; not runtime, save/replay migration, or gameplay',
  research_validation_passed: 486,
  research_validation_failed: 0,
  research_validation_note: '486/486 PASS after H478; research-data and frozen-v0.11 integrity only, not runtime or gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 486, failed: 0, artifact: 'output/r15/research-validation.json' },
});
fs.writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('H478 documentation and summary finalized from the saved 486/486 PASS artifact.');
