import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifact = JSON.parse(fs.readFileSync(path.join(root, 'output/r15/research-validation.json'), 'utf8'));
if (artifact.passed !== 484 || artifact.failed !== 0 || !artifact.checks?.some((x) => x.name.startsWith('H476 ') && x.status === 'PASS')) {
  throw new Error('Expected the saved H476 research validator artifact with 484 PASS and 0 FAIL.');
}

function replaceRequired(file, before, after) {
  const full = path.join(root, file);
  let text = fs.readFileSync(full, 'utf8');
  if (!text.includes(before)) {
    if (text.includes(after)) return;
    throw new Error(`Missing expected H476 pending text in ${file}`);
  }
  text = text.replace(before, after);
  fs.writeFileSync(full, text, 'utf8');
}

replaceRequired('PROGRESS.md', '## H476｜同一首歌、兩個舞台：FNS歌謡祭與野呂佳代回歸（研究驗收待跑）', '## H476｜同一首歌、兩個舞台：FNS歌謡祭與野呂佳代回歸（研究驗收484/484 PASS）');
replaceRequired('PROGRESS.md', '- Research-only；runtime／存檔／replay／凍結v0.11未改。只跑指定研究驗收器。詳見[H476研究稿]', '- node scripts/validate-r15-research.mjs：484/484 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，不代表已接runtime或實玩。Research-only；runtime／存檔／replay／凍結v0.11未改。詳見[H476研究稿]');

replaceRequired('TASKS.md', '## H476｜FNS歌謡祭校友合演與同日劇場雙舞台（研究驗收待跑）', '## H476｜FNS歌謡祭校友合演與同日劇場雙舞台（研究驗收484/484 PASS）');
replaceRequired('TASKS.md', '- [ ] 只跑 node scripts/validate-r15-research.mjs；runtime／存檔／replay／實玩未改。', '- [x] node scripts/validate-r15-research.mjs：484/484 PASS、0 FAIL；僅驗研究資料與凍結v0.11，不代表遊戲實玩；runtime／存檔／replay未改。');

replaceRequired('README.md', '## Latest research checkpoint — H476 (research applied; validator pending)', '## Latest research checkpoint — H476 (research validator 484/484 PASS)');
replaceRequired('README.md', 'Research-only; runtime/save/replay/frozen v0.11 unchanged.', 'Research-only; validator 484/484 PASS for research-data and frozen-v0.11 integrity only, not gameplay. Runtime/save/replay/frozen v0.11 unchanged.');

replaceRequired('RESEARCH_REPORT.md', 'Research-only; validator pending. See [H476]', 'Research-only; node scripts/validate-r15-research.mjs 484/484 PASS, 0 FAIL (research-data and frozen-v0.11 integrity only, not gameplay). See [H476]');

replaceRequired('CODEX_HANDOFF.md', '## Latest checkpoint — H476 (research applied; validator pending)', '## Latest checkpoint — H476 (research validator 484/484 PASS)');
replaceRequired('CODEX_HANDOFF.md', '- Run only node scripts/validate-r15-research.mjs; no runtime/save/replay changes or game/browser tests.', '- node scripts/validate-r15-research.mjs: 484/484 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No runtime/save/replay changes or game/browser tests.');

replaceRequired('DEBUG_HANDOFF.md', '## Current checkpoint — H476 (research applied; validator pending)', '## Current checkpoint — H476 (research validator 484/484 PASS)');
replaceRequired('DEBUG_HANDOFF.md', '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests.', '- node scripts/validate-r15-research.mjs: 484/484 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests.');

replaceRequired('docs/research/akb-2021-fns-noro-root-rumor-cross-generation-h476.md', '指定研究驗收器：待跑；本批research-only，未接runtime或完成實玩。', 'node scripts/validate-r15-research.mjs：484/484 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，未接runtime，未驗遊戲實玩。');

const summaryPath = path.join(root, 'output/r15-summary.json');
const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
Object.assign(summary, {
  h476_validated: true,
  h476_validation_passed: 484,
  h476_validation_failed: 0,
  h476_validation_scope: 'R15 research-data and frozen-v0.11 integrity only; not runtime, save/replay migration, or gameplay',
  research_validation_passed: 484,
  research_validation_failed: 0,
  research_validation_note: '484/484 PASS after H476; research-data and frozen-v0.11 integrity only, not runtime or gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 484, failed: 0, artifact: 'output/r15/research-validation.json' },
});
fs.writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('H476 documentation and summary finalized from the saved 484/484 PASS artifact.');
