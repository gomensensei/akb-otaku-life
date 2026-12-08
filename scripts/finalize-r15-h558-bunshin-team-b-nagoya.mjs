import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 565 || validation.counts.sources !== 2156 || validation.counts.claims !== 2262 || validation.counts.group_events !== 1605) {
  throw new Error('Expected H558 validation 565/565 and current research totals are not present.');
}
const h558 = validation.checks.find((row) => row.name.startsWith('H558 records one source-bounded Team B Nagoya'));
const h557 = validation.checks.find((row) => row.name.startsWith('H557 records SKE48'));
const h549 = validation.checks.find((row) => row.name.startsWith('H549 expands'));
if (h558?.status !== 'PASS' || h557?.status !== 'PASS' || h549?.status !== 'PASS') throw new Error('H558, H557 or cumulative compatibility validation failed.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H558' || summary.history_matrix_rows !== 543 || summary.history_matrix_checks !== 542 || summary.history_matrix_gaps !== 525) {
  throw new Error('H558 summary baseline changed.');
}
Object.assign(summary, {
  h558_validated: true,
  h558_validation_passed: validation.passed,
  h558_validation_failed: validation.failed,
  h558_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

const replaceOnce = (content, from, to, path) => {
  const count = content.split(from).length - 1;
  if (count !== 1) throw new Error(`${path}: expected one replacement target, found ${count}: ${from}`);
  return content.replace(from, to);
};

for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md']) {
  let content = read(path);
  if (path === 'PROGRESS.md') {
    content = replaceOnce(content, '## H558｜2009「分身の術ツアー」Team B名古屋站（指定研究驗收待跑）', '## H558｜2009「分身の術ツアー」Team B名古屋站（研究驗收565/565 PASS）', path);
    content = replaceOnce(content, '總庫預期2156來源／2262主張／1605群體事件／5586成員候選／3704日期facts；矩陣543／542 checks／525 gaps；完整member-year分母unknown。研究稿：docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md。runtime、存檔、replay、v0.11未改。', '總庫2156來源／2262主張／1605群體事件／5586成員候選／3704日期facts；421身份／1304已知member-years（完整分母unknown）；矩陣543／542 checks／525 gaps。研究稿：docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md。runtime、存檔、replay、v0.11未改。', path);
    content = replaceOnce(content, '研究稿：docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md。runtime、存檔、replay、v0.11未改。', '研究稿：docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md。runtime、存檔、replay、v0.11未改。\n- 指定 `node scripts/validate-r15-research.mjs`：565/565 PASS、0 FAIL；驗證研究索引與凍結v0.11完整性，不代表模擬或瀏覽器實玩。', path);
  } else if (path === 'TASKS.md') {
    content = replaceOnce(content, '- [ ] 執行指定研究驗收器：核對H538–H558累積斷言、16個member-year及日期索引；只跑研究validator。', '- [x] 執行指定研究驗收器：565/565 PASS、0 FAIL；核對H538–H558累積斷言、16個member-year及日期索引。', path);
  } else if (path === 'CODEX_HANDOFF.md') {
    content = replaceOnce(content, '## Latest research checkpoint — H558 (designated validator pending)', '## Latest research checkpoint — H558 (designated validator passed 565/565)', path);
    content = replaceOnce(content, 'Expected totals: 2156 sources / 2262 claims / 1605 group events / 5586 member candidates / 3704 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 543 rows / 542 checks / 525 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md. Pre-apply snapshot: output/r15/backups/H558-2026-11-19-preapply/. Apply script: scripts/apply-r15-h558-bunshin-team-b-nagoya.mjs. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', 'Final totals: 2156 sources / 2262 claims / 1605 group events / 5586 member candidates / 3704 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 543 rows / 542 checks / 525 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. `node scripts/validate-r15-research.mjs` passed 565/565 with 0 failures, including the 16 shared member-year/date paths and H538–H557 compatibility checks. Report: docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md. Pre-apply snapshot: output/r15/backups/H558-2026-11-19-preapply/; canonical staged-path repair backup: output/r15/backups/H558-staged-path-repair/. Apply script: scripts/apply-r15-h558-bunshin-team-b-nagoya.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged. Validation is not a gameplay/browser playthrough.', path);
  } else if (path === 'DEBUG_HANDOFF.md') {
    content = replaceOnce(content, '## H558 validation checkpoint — pending', '## H558 validation checkpoint — passed 565/565', path);
    content = replaceOnce(content, '- Expected totals: 2156 sources, 2262 claims, 1605 events, 5586 member candidates, 3704 date facts; matrix 543 / 542 / 525.\n- Run only `node scripts/validate-r15-research.mjs`. No build/game/browser tests. Verify the official planned roster remains separate from the one attendee’s 2009-08-12 as-run report; do not elevate the attendee’s estimate or sightline to general facts.', '- Final totals: 2156 sources, 2262 claims, 1605 events, 5586 member candidates, 3704 date facts; matrix 543 / 542 / 525.\n- Result: designated `node scripts/validate-r15-research.mjs` passed 565/565, 0 failures, including H558 and H538–H557 compatibility checks. No build/game/browser tests were run. Keep the official planned roster separate from the one attendee’s 2009-08-12 as-run report; crowd estimate and sightline remain personal. Research-only; runtime/save/replay/frozen v0.11 unchanged.', path);
  } else if (path === 'README.md') {
    content = replaceOnce(content, 'Designated validation pending; research-only, runtime/save/replay/frozen v0.11 unchanged.', 'The designated `node scripts/validate-r15-research.mjs` passed 565/565 with 0 failures. This validates research data and frozen-v0.11 integrity, not gameplay or browser behavior; runtime/save/replay/frozen v0.11 are unchanged.', path);
  } else if (path === 'RESEARCH_REPORT.md') {
    content = replaceOnce(content, '- 新增2來源／重用1來源／1主張／1群體事件／16共享成員題材與日期facts／1 matrix gap；0新身份／人年。research-only：[H558研究稿](docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md)。', '- 新增2來源／重用1來源／1主張／1群體事件／16共享成員題材與日期facts／1 matrix gap；0新身份／人年。`node scripts/validate-r15-research.mjs`：565/565 PASS、0 FAIL；只驗研究索引與凍結v0.11完整性，不代表遊戲實玩。research-only：[H558研究稿](docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md)。', path);
  } else {
    content = replaceOnce(content, '研究稿與玩法路徑仍屬research-only，尚未實玩。', '研究稿與玩法路徑仍屬research-only，尚未實玩。指定 `node scripts/validate-r15-research.mjs`：565/565 PASS、0 FAIL；僅驗研究索引與凍結v0.11完整性，不代表已實裝或實玩。', path);
  }
  write(path, content);
}

console.log(JSON.stringify({
  batch: 'H558', passed: validation.passed, failed: validation.failed,
  totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps },
  updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md'],
}));
