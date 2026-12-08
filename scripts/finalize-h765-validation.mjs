import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => fs.writeFileSync(path.join(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const replaceBlock = (text, marker, block) => {
  const start = `<!-- ${marker}-BEGIN -->`, end = `<!-- ${marker}-END -->`, replacement = `${start}\n${block.trim()}\n${end}\n\n`;
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a < 0 || b < a) throw new Error(`Missing ${marker} block.`);
  return text.slice(0, a) + replacement + text.slice(b + end.length).replace(/^\r?\n+/, '');
};

const current = read('output/r15/research-validation.json');
const baseline = read('output/h764/r15-current-after-h764.json');
const byName = value => new Map(value.checks.map(row => [row.name, row]));
const old = byName(baseline), now = byName(current);
const added = [...now.keys()].filter(name => !old.has(name)).sort();
const removed = [...old.keys()].filter(name => !now.has(name)).sort();
const changed = [...now.keys()].filter(name => old.has(name) && (old.get(name).status !== now.get(name).status || (old.get(name).reason || '') !== (now.get(name).reason || ''))).map(name => ({ name, before: old.get(name), after: now.get(name) }));
const failureKey = row => `${row.name}\u0000${row.reason || ''}`;
const oldFailures = new Set(baseline.checks.filter(row => row.status === 'FAIL').map(failureKey));
const newFailures = new Set(current.checks.filter(row => row.status === 'FAIL').map(failureKey));
const newOrChangedFailures = current.checks.filter(row => row.status === 'FAIL' && !oldFailures.has(failureKey(row))).length;
const clearedFailures = baseline.checks.filter(row => row.status === 'FAIL' && !newFailures.has(failureKey(row))).length;
if (baseline.checks.length !== 654 || current.checks.length !== 654 || current.passed !== 466 || current.failed !== 188 || added.length || removed.length || changed.length || newOrChangedFailures || clearedFailures) {
  throw new Error(JSON.stringify({ baseline: [baseline.passed, baseline.failed], current: [current.passed, current.failed], added: added.length, removed: removed.length, changed: changed.length, newOrChangedFailures, clearedFailures }));
}
const diff = {
  baseline: 'output/h764/r15-current-after-h764.json', current: 'output/h765/r15-current-after-h765.json',
  added_checks: added, removed_checks: removed, changed_checks: changed,
  new_or_changed_failures: newOrChangedFailures, cleared_failures: clearedFailures,
  baseline_passed: baseline.passed, baseline_failed: baseline.failed, current_passed: current.passed, current_failed: current.failed,
  check_count_delta: current.checks.length - baseline.checks.length, validator_exit_code: current.failed === 0 ? 0 : 1,
  scope: 'R15 research-data integrity and frozen-version check only; not runtime, save/replay, compatibility, browser, or gameplay acceptance',
};
fs.mkdirSync(path.join(root, 'output/h765'), { recursive: true });
write('output/h765/r15-current-after-h765.json', current);
write('output/h765/r15-diff-2026-11-26.json', diff);
const resultText = 'R15 466/654 PASS, 188 FAIL, exit code 1; versus H764: new/changed failure details 0, cleared failures 0, check names added/removed 0/0. Research integrity only; not runtime or gameplay acceptance.';
const resultObject = { status: 'validated_research_only_no_regressions_vs_h764', command: 'node scripts/validate-r15-research.mjs', baseline: diff.baseline, current: diff.current, diff: 'output/h765/r15-diff-2026-11-26.json', passed: current.passed, failed: current.failed, exit_code: 1, new_or_changed_failures: 0, cleared_failures: 0, added_check_names: 0, removed_check_names: 0, runtime_verified: false };
const chronology = 'data/research/2026-10-25-member-chronology/';
for (const relative of [chronology + 'member-year-overlay-rebase-h765.json', chronology + 'member-year-priority-census-h765.json']) {
  const artifact = read(relative); artifact.status = relative.includes('rebase') ? 'validated_research_only_no_regressions_vs_h764' : artifact.status; artifact.validation = resultObject; write(relative, artifact);
}
const budget = read('config/qa/content-budget-matrix.json');
budget.latest_member_year_overlay_rebase_h765.validation_result = resultText;
budget.latest_member_year_overlay_rebase_h765.validation = resultObject;
write('config/qa/content-budget-matrix.json', budget);
const matrix = read('config/qa/history-interaction-matrix.json');
const row = matrix.rows.find(item => item.id === 'H765');
if (!row) throw new Error('H765 matrix row missing.');
row.evidence.push('output/h765/r15-current-after-h765.json', 'output/h765/r15-diff-2026-11-26.json');
row.evidence = [...new Set(row.evidence)];
row.validation_result = resultText;
row.validation_diff = resultObject.diff;
write('config/qa/history-interaction-matrix.json', matrix);
for (const relative of ['docs/qa/h765-report.md', 'docs/research/akb-2013-flash-result-owner-rebase-h765.md']) {
  let text = fs.readFileSync(path.join(root, relative), 'utf8');
  text = text.replace('- R15研究驗證待執行；runtime／UI／存檔／replay／實玩均未驗。', `- 唯一允許研究驗證器：${resultText} Current/diff：\`output/h765/r15-current-after-h765.json\`、\`output/h765/r15-diff-2026-11-26.json\`。runtime／UI／存檔／replay／實玩均未驗。`);
  fs.writeFileSync(path.join(root, relative), text, 'utf8');
}
const census = read(chronology + 'member-year-priority-census-h765.json');
const overlay = read(chronology + 'member-year-overlay-rebase-h765.json');
const y2013 = census.year_buckets_descending_by_minimum_assignment_slots.find(item => item.year === 2013);
const next = census.year_buckets_descending_by_minimum_assignment_slots[0];
const block = `# H765｜2013速報更正名單索引與共享事件去重\n\n- H764基線：1,332 known member-year rows；minimum 606/726/1484，preferred 316/1016/2899；完整分母unknown。\n- 官方第32張單曲總選速報修正版64名名單：初報與更正合併為一topic；新增${overlay.links.length}個canonical人年連結。5筆raw既有、1個candidate identity、30個無唯一2013人年不重加。\n- 東北十地60名與Team 4公告16名作交叉核對；可識別canonical題材58及14均已raw計數，新增0。剩餘identity／人年缺口保留。\n- H765 selected-overlay：minimum ${census.known_lower_bound.minimum.meet}/${census.known_lower_bound.minimum.below}/${census.known_lower_bound.minimum.slots}，preferred ${census.known_lower_bound.preferred.meet}/${census.known_lower_bound.preferred.below}/${census.known_lower_bound.preferred.slots}。2013 minimum欠槽${y2013.minimum.slots}、preferred欠槽${y2013.preferred.slots}；下一最高缺槽年份${next.year}（${next.minimum.slots}）。完整分母unknown，整體百分比null。\n- 證據：[H765 QA](docs/qa/h765-report.md)、[rebase](data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h765.json)、[census](data/research/2026-10-25-member-chronology/member-year-priority-census-h765.json)。\n- 驗證：${resultText} 無runtime／save／replay／gameplay驗收。\n\n---\n\n`;
for (const relative of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const text = fs.readFileSync(path.join(root, relative), 'utf8');
  fs.writeFileSync(path.join(root, relative), replaceBlock(text, 'H765-STATUS', block), 'utf8');
}
let tasks = fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
tasks = tasks.replace('- [ ] 執行唯一允許R15研究驗證器並保存current/diff，與H764比對。', `- [x] 執行唯一允許R15研究驗證器並保存current/diff，與H764比對；${resultText}`);
fs.writeFileSync(path.join(root, 'TASKS.md'), tasks, 'utf8');
const handoff = `# 最新交接 H765｜2013速報修正版人年索引\n\n- H764 baseline reproduced. H765 adds ${overlay.links.length} canonical member-year/topic assignments from the official corrected 64-person 2013 32nd single flash list. Initial and corrected snapshots count once.\n- Tohoku 2013-03-11 60-name visit and 2013 Team 4 16-name promotion rosters were checked; canonical rows already raw-counted: 58 and 14. Missing year rows and candidate identities remain withheld; no duplicate credit.\n- H765 known rows ${census.known_lower_bound.known_rows}; minimum ${census.known_lower_bound.minimum.meet}/${census.known_lower_bound.minimum.below}/${census.known_lower_bound.minimum.slots}; preferred ${census.known_lower_bound.preferred.meet}/${census.known_lower_bound.preferred.below}/${census.known_lower_bound.preferred.slots}; denominator null. 2013 minimum gap ${y2013.minimum.slots}; next ranked year ${next.year}.\n- R15 ${current.passed}/654 PASS, ${current.failed} FAIL, exit 1; versus H764 new/changed failures 0, cleared 0, check names +0/-0. Current/diff: output/h765/r15-current-after-h765.json, output/h765/r15-diff-2026-11-26.json. Research-only; not gameplay.\n- Artifacts: ${chronology}member-year-overlay-rebase-h765.json; ${chronology}member-year-priority-census-h765.json; docs/qa/h765-report.md. Prewrite ${'output/h765/prewrite-2026-11-26/manifest.json'}. Runtime freeze growth-0.90.0 / moments v79 / members v43 / schema1. Sole allowed validator remains \`node scripts/validate-r15-research.mjs\`; do not run build/tests/browser/gameplay/save/replay.\n`;
for (const [relative, marker] of [['CODEX_HANDOFF.md','H765-CODEX'], ['DEBUG_HANDOFF.md','H765-DEBUG']]) {
  const text = fs.readFileSync(path.join(root, relative), 'utf8');
  fs.writeFileSync(path.join(root, relative), replaceBlock(text, marker, handoff), 'utf8');
}
console.log(JSON.stringify({ ...resultObject, changed_checks: changed.length, H765: census.known_lower_bound, year2013: y2013, next_year: next.year }, null, 2));
