import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const validation = JSON.parse(readFileSync(resolve(root, 'output/r15/research-validation.json'), 'utf8'));
if (validation.passed < 274 || validation.failed !== 0 || validation.counts.sources !== 1293 || validation.counts.claims !== 1305 || validation.counts.group_events !== 1037 || validation.counts.early_member_event_candidates !== 3864 || validation.counts.known_verified_member_year_records !== 989 || validation.counts.verified_member_year_denominator !== null) {
  throw new Error('Unexpected H272 validation artifact; review before syncing status.');
}

const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const updateLine = (file, predicate, transform) => {
  const text = read(file);
  const lines = text.split(/\r?\n/);
  const hits = [];
  for (let i = 0; i < lines.length; i += 1) if (predicate(lines[i])) hits.push(i);
  if (hits.length !== 1) throw new Error(`${file}: expected one status line, found ${hits.length}`);
  lines[hits[0]] = transform(lines[hits[0]]);
  write(file, lines.join('\n'));
};

const h272Status = (line) => line
  .replace('驗收結果待跑。', '研究驗收274/274 PASS。')
  .replace('指定驗收待執行。', '研究驗收274/274 PASS。')
  .replace('研究驗收H272項待執行。', '研究驗收274/274 PASS。');
updateLine('PROGRESS.md', (line) => line.startsWith('- [x] H272（'), h272Status);
updateLine('TASKS.md', (line) => line.startsWith('- [x] H272（'), h272Status);
updateLine('CODEX_HANDOFF.md', (line) => line.includes('最新批次：H272 宇佐美友紀'), (line) => h272Status(line));
updateLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), (line) => line.replace('H271累計273/273 PASS；H272驗收待跑', 'H272累計274/274 PASS'));
updateLine('CODEX_HANDOFF.md', (line) => line.includes('H270完成並通過驗收'), (line) => line
  .replace('最新批次：H270完成並通過驗收。', 'H270完成並通過驗收。')
  .replace('更新後總數1,293來源／1,305主張／1,037團體事件／3,864成員候選／989人年／2,552日期事實', 'H270當時總數1,292來源／1,304主張／1,036團體事件／3,864成員候選／989人年／2,552日期事實'));
updateLine('DEBUG_HANDOFF.md', (line) => line.includes('H272完成'), (line) => line.replace('指定研究validator 274/274 PASS。', '指定研究validator 274/274 PASS。'));

console.log('H272 completion status synchronized to the 274/274 research-validation artifact.');
