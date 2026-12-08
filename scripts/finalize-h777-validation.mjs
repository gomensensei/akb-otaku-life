import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const target = path.join(root, p);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (p, value) => fs.writeFileSync(path.join(root, p), value, 'utf8');
const replaceBlock = (text, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a < 0 || b < a) return `${start}\n${body.trim()}\n${end}\n\n${text.replace(/^\r?\n+/, '')}`;
  return `${text.slice(0, a)}${start}\n${body.trim()}\n${end}\n\n${text.slice(b + end.length).replace(/^\r?\n+/, '')}`;
};

const baselinePath = 'output/h776/r15-current-after-h776.json';
const out = 'output/h777/';
if (fs.existsSync(path.join(root, out + 'r15-current-after-h777.json'))) throw new Error('H777 validation archive already exists; inspect it before finalizing again.');
const baseline = read(baselinePath);
const current = read('output/r15/research-validation.json');
const previous = new Map(baseline.checks.map((x) => [x.name, x]));
const latest = new Map(current.checks.map((x) => [x.name, x]));
const added = [...latest.keys()].filter((name) => !previous.has(name));
const removed = [...previous.keys()].filter((name) => !latest.has(name));
const changed = [...latest.keys()].filter((name) => previous.has(name) && (previous.get(name).status !== latest.get(name).status || (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? '')));
const statusChanged = changed.filter((name) => previous.get(name).status !== latest.get(name).status);
const reasonChanged = changed.filter((name) => previous.get(name).status === latest.get(name).status && (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? ''));
const h777Check = 'H777 2018 single rosters preserve source names and reconcile only existing member-year rows';
if (baseline.checks.length !== 659 || baseline.passed !== 471 || baseline.failed !== 188 || current.checks.length !== 660 || current.passed !== 472 || current.failed !== 188 || added.length !== 1 || added[0] !== h777Check || removed.length || changed.length || latest.get(h777Check)?.status !== 'PASS') {
  throw new Error(JSON.stringify({ baseline: [baseline.passed, baseline.failed, baseline.checks.length], current: [current.passed, current.failed, current.checks.length], added, removed, changed, h777: latest.get(h777Check)?.status }));
}
if (current.counts.sources !== 2204 || current.counts.claims !== 2328 || current.counts.group_events !== 1657 || current.counts.known_verified_member_year_records !== 1332 || current.counts.verified_member_year_denominator !== null) throw new Error('H777 corpus totals or unknown denominator changed.');

const overlayPath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h777.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h777.json';
const auditPath = 'data/research/2026-10-25-member-chronology/member-year-h777-2018-single-roster-audit.json';
const overlay = read(overlayPath), census = read(censusPath), audit = read(auditPath);
if (overlay.links.length !== 31 || overlay.totals.delta.minimum_slots !== -17 || overlay.totals.delta.preferred_slots !== -26 || census.known_lower_bound.known_rows !== 1332 || census.known_lower_bound.minimum.slots !== 1350 || census.known_lower_bound.preferred.slots !== 2707 || census.full_member_year_denominator !== null || census.overall_completion_percent !== null) throw new Error('H777 aggregate overlay/census drifted.');
const year2018 = census.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2018);
if (year2018?.minimum?.slots !== 94 || year2018?.preferred?.slots !== 221 || census.next_research_entry?.priority_year !== 2016 || census.next_research_entry?.minimum_slots !== 111) throw new Error('H777 year census or next priority drifted.');

fs.mkdirSync(path.join(root, out), { recursive: true });
write(out + 'r15-current-after-h777.json', current);
const diff = {
  baseline: baselinePath,
  current: out + 'r15-current-after-h777.json',
  added_checks: added,
  removed_checks: removed,
  changed_checks: statusChanged,
  changed_check_reasons: reasonChanged.map((name) => ({ name, before: previous.get(name).reason ?? '', after: latest.get(name).reason ?? '' })),
  new_or_changed_failures: 0,
  cleared_failures: 0,
  baseline_passed: baseline.passed,
  baseline_failed: baseline.failed,
  current_passed: current.passed,
  current_failed: current.failed,
  check_count_delta: current.checks.length - baseline.checks.length,
  validator_exit_code: 1,
  scope: 'R15 research-data integrity and frozen-0.11 checks only; not game or browser acceptance',
};
write(out + 'r15-diff-2026-11-26.json', diff);
const result = 'R15 research validator: 472/660 PASS, 188 inherited FAIL, exit code 1. Versus H776, all 659 prior check statuses and reasons are unchanged; H777 is the sole added PASS check. New/changed failures 0; no runtime or browser acceptance.';
const validation = {
  status: 'validated_research_only_zero_status_regressions_vs_h776',
  command: 'node scripts/validate-r15-research.mjs',
  baseline: baselinePath,
  current: out + 'r15-current-after-h777.json',
  diff: out + 'r15-diff-2026-11-26.json',
  passed: current.passed,
  failed: current.failed,
  exit_code: 1,
  new_or_changed_failures: 0,
  cleared_failures: 0,
  existing_failure_reason_text_changes: reasonChanged.length,
  added_check_names: added.length,
  reason_changed_check_names: reasonChanged,
  removed_check_names: removed.length,
  runtime_verified: false,
};
overlay.status = validation.status;
overlay.validation = validation;
write(overlayPath, overlay);
census.status = 'bounded_2018_single_roster_crosswalk_research_only_validated';
census.validation = validation;
write(censusPath, census);
audit.status = 'source_names_crosswalked_research_only_validated';
audit.validation = validation;
write(auditPath, audit);

const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = matrix.rows.find((x) => x.id === 'H777');
if (!matrixRow) throw new Error('H777 history interaction matrix row missing.');
matrixRow.evidence = [...new Set([...matrixRow.evidence, validation.current, validation.diff])];
matrixRow.validation_result = result;
matrixRow.validation_diff = validation.diff;
matrixRow.validation_status = validation.status;
write('config/qa/history-interaction-matrix.json', matrix);
const budget = read('config/qa/content-budget-matrix.json');
budget.latest_2018_three_single_rosters_h777.status = validation.status;
budget.latest_2018_three_single_rosters_h777.validation_result = result;
budget.latest_2018_three_single_rosters_h777.validation_diff = validation.diff;
write('config/qa/content-budget-matrix.json', budget);
const summary = read('output/r15-summary.json');
summary.h777.validation = validation.status;
summary.h777.validation_result = result;
summary.h777.validation_diff = validation.diff;
summary.h777.runtime_verified = false;
write('output/r15-summary.json', summary);

const status = [
  '# H777｜2018年52nd–54th三張單曲作品名單',
  '',
  '- **基線 → 本輪新增：**H776已知人年1,332列；全庫minimum／preferred欠1,367／2,733，2018年欠111／247；完整分母unknown。',
  '- **本輪新增：**6筆來源、4項主張、3個共享作品題材、67個來源姓名及31條已知canonical AKB人年topic連結；沒有新增人年列。2018世界選拔總選舉rank仍獨立於後續歌曲credit。',
  '- **實際缺口收益：**minimum實減17、preferred實減26；2018降至94／221，全庫降至1,350／2,707；known rows仍1,332，完整分母與整體完成率仍null。',
  '- **史實界線：**「センチメンタルトレイン」官方公告商品段落的2017年份誤植不採用，發售日以官方目錄核為2018-09-19；「NO WAY MAN」ORICON文字擷取兩個名字有編碼損壞，以官方MV署名核日文姓名，未確認上傳日期不入帳。三位IZ*ONE專任安排保留為當時公告的活動暫停計畫，不稱畢業。',
  '- **實際驗證：**' + result + ' H777專屬檢查PASS；H776舊659項狀態與原因全部不變。只驗研究資料和凍結版本，沒有runtime、存檔、replay或實玩驗收。',
  '- **下一入口：**priority census改排2016年，minimum欠111格；最多比較三個高確定性來源family，以實際新增的人年topic差額封頂。',
  '- [H777 QA](docs/qa/h777-report.md) · [研究稿](docs/research/akb-2018-three-single-rosters-h777.md) · [audit](' + auditPath + ') · [overlay](' + overlayPath + ') · [census](' + censusPath + ') · [驗證封存](' + validation.current + ') · [逐項差異](' + validation.diff + ')',
].join('\n');
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H777-STATUS', status));
writeText('docs/qa/h777-report.md', status + '\n');
const researchPath = 'docs/research/akb-2018-three-single-rosters-h777.md';
writeText(researchPath, fs.readFileSync(path.join(root, researchPath), 'utf8') + `\n\n## H777驗證紀錄\n\n${result} H777 custom check PASS. Research-data integrity only; no runtime, browser, gameplay, save/load or replay acceptance. Full member-year denominator remains unknown.\n`);

const taskBlock = [
  '# 最新任務 H777｜2018年三張主線單曲作品名單',
  '',
  '- [x] 以2018 priority census為入口，封頂比較三個必納主線單曲family。',
  '- [x] 核對Teacher Teacher官方28名名單與SHOWROOM公布報道、53rd官方16人名單與發售年份筆誤、NO WAY MAN同期23人名單及Team 8官方縣代表／IZ*ONE公告。',
  '- [x] 保留67個來源姓名，僅連結現有canonical AKB 2018人年列31條；沒有新增人年列。',
  '- [x] 逐人重算缺口：minimum/preferred實減17/26；選舉rank與歌曲credit分開，活動暫停不寫成畢業。',
  '- [x] 更新來源、研究稿、census、驗收矩陣、內容budget、進度及交接；runtime/save/replay維持凍結。',
  '- [x] 執行唯一允許的R15研究驗證器並逐項與H776比較：' + result,
  '- [ ] 直接按priority census進入2016年，最多比較三個高確定性團體／作品來源family，依實際人年缺口收益封頂。',
].join('\n');
writeText('TASKS.md', replaceBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H777-TASKS', taskBlock));
const handoff = [
  '# 最新交接 H777｜2018年三張單曲作品名單',
  '',
  '- Baseline H776: 1,332 known member-year rows; global minimum 1,367 / preferred 2,733; full denominator null. 2018 minimum 111 / preferred 247.',
  '- Added six source records, four claims, three research-only shared single-work topics, all 67 source-name roster entries, and 31 links only to existing verified AKB 2018 member-year rows; zero new year rows.',
  '- H777 totals: global minimum 1,350 / preferred 2,707; 2018 minimum 94 / preferred 221. Measured reduction is 17 / 26. Full denominator and overall percentage remain null.',
  '- The 53rd official notice has a 2017 release-year typo; use the official 2018-09-19 catalogue date. ORICON extraction garbles two NO WAY MAN names; cross-check with the official MV credits. Upload date unused. Announced IZ*ONE dedicated periods are activity pauses, not graduations.',
  '- ' + result + ' H776 prior 659 check statuses/reasons unchanged; no new/changed failures. Research only; runtime moments 0; playable events 0; save/replay/schema/engine/RNG/member roster unchanged.',
  '- Allowed validation command: node scripts/validate-r15-research.mjs. Do not run build, gameplay, browser, unit, save/load or replay tests.',
  '- Next measured priority: 2016, minimum gap 111. Artifacts: ' + overlayPath + '; ' + censusPath + '; ' + auditPath + '; docs/qa/h777-report.md; docs/research/akb-2018-three-single-rosters-h777.md; output/h777/r15-current-after-h777.json; output/h777/r15-diff-2026-11-26.json; output/h777/prewrite-2026-11-26/manifest.json.',
].join('\n');
for (const [file, marker] of [['CODEX_HANDOFF.md', 'H777-CODEX'], ['DEBUG_HANDOFF.md', 'H777-DEBUG']]) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));
console.log(JSON.stringify({ status: validation.status, result, changed_prior_checks: changed.length, added, removed, global_minimum: 1350, global_preferred: 2707, year2018_minimum: 94, year2018_preferred: 221, next_year: 2016, next_year_minimum: 111 }, null, 2));
