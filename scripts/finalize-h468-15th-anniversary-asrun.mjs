import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, contents) => writeFileSync(resolve(root, path), contents, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H468' || validation.passed !== 476 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H468 without 476/476 research validation: ${validation.passed}/${validation.failed}.`);
}

let progress = read('PROGRESS.md');
progress = progress.replace('（研究已寫入，驗收待跑）', '（已驗收 476/476）');
progress = progress.replace('- 研究資料research-only；指定驗收器待跑。', '- `node scripts/validate-r15-research.mjs`：476/476 PASS、0 FAIL（研究資料／凍結v0.11完整性，不代表runtime或實玩）。\n- 本批research-only；runtime／存檔／replay未改，未實玩。');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('## H468｜劇場15周年延期方案與遠端配信實演（驗收待跑）', '## H468完成／已驗收（476/476）｜劇場15周年延期方案與遠端配信實演');
tasks = tasks.replace('- [ ] 跑唯一指定研究驗收器，核對累積索引及凍結版本邊界，再更新交接。', '- [x] `node scripts/validate-r15-research.mjs`：476/476 PASS、0 FAIL；僅研究資料與凍結版本完整性。');
write('TASKS.md', tasks);

let report = read('docs/research/akb-2020-theater-15th-anniversary-stream-asrun-h468.md');
report = report.replace('- 本批為research-only。`node scripts/validate-r15-research.mjs`只檢查研究庫及凍結版本；runtime、存檔、replay未改，也未做遊戲實玩。', '- `node scripts/validate-r15-research.mjs`：476/476 PASS、0 FAIL（研究庫與凍結版本完整性，不代表runtime或實玩）。本批research-only；runtime、存檔、replay未改，也未做遊戲實玩。');
write('docs/research/akb-2020-theater-15th-anniversary-stream-asrun-h468.md', report);

let index = read('RESEARCH_REPORT.md');
index = index.replace('Research-only; validator pending. See [H468 report]', 'Research-only; `node scripts/validate-r15-research.mjs`: 476/476 PASS, 0 FAIL (not gameplay). See [H468 report]');
write('RESEARCH_REPORT.md', index);

let readme = read('README.md');
readme = readme.replace('Latest research checkpoint — H468 (validator pending)', 'Latest research checkpoint — H468 (validated 476/476)');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest checkpoint — H468 (research applied; validator pending)', '## Latest checkpoint — H468 (validated 476/476)');
handoff = handoff.replace('## Latest checkpoint — H467 (validated 475/475)', '## Previous checkpoint — H467 (validated 475/475)');
handoff = handoff.replace('- Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 476/476 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). Research-only; runtime/save/replay unchanged.');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — H468 (research applied; validator pending)', '## Current checkpoint — H468 (validated 476/476)');
debug = debug.replace('## Current checkpoint — H467 (validated 475/475)', '## Previous checkpoint — H467 (validated 475/475)');
debug = debug.replace('- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 476/476 PASS, 0 FAIL. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('DEBUG_HANDOFF.md', debug);

Object.assign(summary, {
  research_validation_passed: 476, research_validation_failed: 0,
  research_validation_note: 'H468 validated; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 476, failed: 0, artifact: 'output/r15/research-validation.json' },
});
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ batch: 'H468', passed: validation.passed, failed: validation.failed, researchOnly: true, runtimeChanged: false }, null, 2));
