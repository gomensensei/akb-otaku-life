import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, x) => fs.writeFileSync(path.join(root, p), JSON.stringify(x, null, 2) + '\n', 'utf8');
const replaceBlock = (source, id, body) => {
  const start = '<!-- ' + id + '-BEGIN -->', end = '<!-- ' + id + '-END -->';
  const i = source.indexOf(start), j = source.indexOf(end);
  if (i < 0 || j < i) throw new Error('Missing block ' + id);
  return source.slice(0, i) + start + '\n' + body.trim() + '\n' + end + '\n\n' + source.slice(j + end.length).replace(/^\r?\n+/, '');
};

const current = read('output/r15/research-validation.json');
const baseline = read('output/h768/r15-current-after-h768.json');
const before = new Map(baseline.checks.map((x) => [x.name, x]));
const after = new Map(current.checks.map((x) => [x.name, x]));
const added = [...after.keys()].filter((k) => !before.has(k));
const removed = [...before.keys()].filter((k) => !after.has(k));
const changed = [...after.keys()].filter((k) => before.has(k) && (before.get(k).status !== after.get(k).status || (before.get(k).reason || '') !== (after.get(k).reason || '')));
const key = (x) => x.name + '\0' + (x.reason || '');
const oldFails = new Set(baseline.checks.filter((x) => x.status === 'FAIL').map(key));
const newFails = new Set(current.checks.filter((x) => x.status === 'FAIL').map(key));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && !oldFails.has(key(x))).length;
const clearedFailures = baseline.checks.filter((x) => x.status === 'FAIL' && !newFails.has(key(x))).length;
if (current.checks.length !== 654 || current.passed !== 466 || current.failed !== 188 || added.length || removed.length || changed.length || newFailures || clearedFailures) {
  throw new Error(JSON.stringify({ passed: current.passed, failed: current.failed, added: added.length, removed: removed.length, changed: changed.length, newFailures, clearedFailures }));
}
const milestones = 'data/research/2026-10-25-akb-milestones/';
const sources = read(milestones + 'sources.json'), claims = read(milestones + 'claims.json'), events = read(milestones + 'events.json');
if (sources.length !== 2193 || claims.length !== 2318 || events.length !== 1650) throw new Error('Unexpected H769 corpus counts');
const rebasePath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h769.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h769.json';
const rebase = read(rebasePath), census = read(censusPath);
if (rebase.links.length !== 0 || rebase.roster.status_counts.already_counted !== 14 || rebase.roster.status_counts.candidate_identity_withheld !== 2 || rebase.totals.h769.known_rows !== 1332) throw new Error('H769 corrected dedup contract drift');
const backupEvent = 'output/h768/prewrite-2026-11-26/data__research__2026-10-25-akb-milestones__events.json';
const sha = (file) => import('node:crypto').then(({ createHash }) => createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').toUpperCase());
if (await sha(milestones + 'events.json') !== await sha(backupEvent)) throw new Error('H769 changed the event catalogue');

const out = 'output/h769/'; fs.mkdirSync(path.join(root, out), { recursive: true });
write(out + 'r15-current-after-h769.json', current);
const diff = { baseline: 'output/h768/r15-current-after-h768.json', current: out + 'r15-current-after-h769.json', added_checks: added, removed_checks: removed, changed_checks: changed, new_or_changed_failures: newFailures, cleared_failures: clearedFailures, baseline_passed: baseline.passed, baseline_failed: baseline.failed, current_passed: current.passed, current_failed: current.failed, check_count_delta: current.checks.length - baseline.checks.length, validator_exit_code: 1, scope: 'R15 research-data integrity and frozen-version check only; not runtime, save/replay, compatibility, browser, or gameplay acceptance' };
write(out + 'r15-diff-2026-11-26.json', diff);
const result = 'R15 466/654 PASS, 188 FAIL, exit code 1; versus H768: new/changed failure details 0, cleared failures 0, check names added/removed 0/0. Research integrity only; not runtime or gameplay acceptance.';
const validation = { status: 'validated_research_only_no_regressions_vs_h768', command: 'node scripts/validate-r15-research.mjs', baseline: diff.baseline, current: diff.current, diff: out + 'r15-diff-2026-11-26.json', passed: 466, failed: 188, exit_code: 1, new_or_changed_failures: 0, cleared_failures: 0, added_check_names: 0, removed_check_names: 0, runtime_verified: false };
rebase.status = validation.status; rebase.validation = validation; write(rebasePath, rebase);
census.status = 'selected_overlay_lower_bound_research_only_validated'; census.validation = validation; write(censusPath, census);

const budget = read('config/qa/content-budget-matrix.json');
const item = budget.latest_member_year_overlay_rebase_h769;
if (!item) throw new Error('H769 budget row missing');
item.status = 'validated_research_only_no_regressions_vs_h768'; item.validation_result = result; item.validation = validation;
item.validation_archive = out + 'r15-current-after-h769.json'; item.validation_diff = out + 'r15-diff-2026-11-26.json'; write('config/qa/content-budget-matrix.json', budget);
const matrix = read('config/qa/history-interaction-matrix.json');
const row = matrix.rows.find((x) => x.id === 'H769'); if (!row) throw new Error('H769 QA matrix row missing');
row.evidence.push(out + 'r15-current-after-h769.json', out + 'r15-diff-2026-11-26.json'); row.evidence = [...new Set(row.evidence)]; row.validation_result = result; row.validation_diff = validation.diff; write('config/qa/history-interaction-matrix.json', matrix);
const summary = read('output/r15-summary.json');
summary.research_validation = { command: validation.command, result: 'FAIL', passed: 466, failed: 188, artifact: out + 'r15-current-after-h769.json' };
summary.research_validation_passed = 466; summary.research_validation_failed = 188; summary.research_validation_note = result; write('output/r15-summary.json', summary);

const year2007 = census.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2007);
const nextYear = census.year_buckets_descending_by_minimum_assignment_slots[0];
const status = '# H769｜2007 Team B首演成員年索引\n\n- **基線：**H768已知1,332列；minimum 636/696/1,412，preferred 343/989/2,784；完整分母unknown。\n- **本輪新增：**三個已收錄2007題材比較後，選Team B「青春ガールズ」同期舞台報告。16名中新增14條canonical member-year owner links，2個候補ID保留；沒有新增事件／source／claim，也沒有改event、runtime或存檔。\n- **重算：**全庫minimum ' + census.known_lower_bound.minimum.meet + '/' + census.known_lower_bound.minimum.below + '/' + census.known_lower_bound.minimum.slots + '，preferred ' + census.known_lower_bound.preferred.meet + '/' + census.known_lower_bound.preferred.below + '/' + census.known_lower_bound.preferred.slots + '；2007 minimum ' + year2007.minimum.meet + '/' + year2007.minimum.below + '/' + year2007.minimum.slots + '。完整分母未知，不報整體百分比。\n- **實際驗證：**' + result + ' Current/diff: ' + out + 'r15-current-after-h769.json；' + out + 'r15-diff-2026-11-26.json。\n- **下一入口：**重排後priority year ' + nextYear.year + '，minimum欠' + nextYear.minimum.slots + '格；有限比較已收錄family再選一份來源名單。\n- [H769驗收報告](docs/qa/h769-report.md) · [研究筆記](docs/research/akb-2007-team-b-first-stage-member-year-rebase-h769.md) · [' + rebasePath + '](' + rebasePath + ') · [' + censusPath + '](' + censusPath + ')\n\n---\n';
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  fs.writeFileSync(path.join(root, file), replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H769-STATUS', status), 'utf8');
}
const reportPath = 'docs/qa/h769-report.md'; let report = fs.readFileSync(path.join(root, reportPath), 'utf8');
report = report.replace('Pending the sole allowed R15 research validator; runtime/gameplay and save/replay acceptance not claimed.', result + ' Current/diff: ' + out + 'r15-current-after-h769.json; ' + out + 'r15-diff-2026-11-26.json. Versus H768, changed checks 0, new/changed failures 0, cleared failures 0.');
fs.writeFileSync(path.join(root, reportPath), report, 'utf8');
const tasksPath = 'TASKS.md'; let tasks = fs.readFileSync(path.join(root, tasksPath), 'utf8');
tasks = tasks.replace('- [ ] 執行唯一允許研究驗證器，與H768快照比較並更新current/diff。', '- [x] 唯一允許研究驗證器：' + result);
fs.writeFileSync(path.join(root, tasksPath), replaceBlock(tasks, 'H769-TASKS', tasks.slice(tasks.indexOf('<!-- H769-TASKS-BEGIN -->') + '<!-- H769-TASKS-BEGIN -->'.length, tasks.indexOf('<!-- H769-TASKS-END -->'))), 'utf8');
for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let handoff = fs.readFileSync(path.join(root, file), 'utf8');
  handoff = handoff.replace('R15 validator still pending.', result + ' Current/diff: ' + out + 'r15-current-after-h769.json, ' + out + 'r15-diff-2026-11-26.json.');
  fs.writeFileSync(path.join(root, file), handoff, 'utf8');
}
console.log(JSON.stringify({ ...validation, changed_checks: changed.length, source_count: sources.length, claim_count: claims.length, event_count: events.length, lower_bound: census.known_lower_bound, year_2007: year2007, next_priority_year: nextYear.year }, null, 2));
