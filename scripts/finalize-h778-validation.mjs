import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const upsertBlock = (text, id, body) => {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = new RegExp(`<!-- ${escaped}-BEGIN -->[\\s\\S]*?<!-- ${escaped}-END -->\\s*`, 'g');
  const clean = text.replace(block, '').replace(/^\r?\n+/, '');
  return `<!-- ${id}-BEGIN -->\n${body.trim()}\n<!-- ${id}-END -->\n\n${clean}`;
};
const exact = (actual, expected, label) => {
  if (actual !== expected) throw new Error(`${label}: expected ${expected}, got ${actual}`);
};

const baselinePath = 'output/h777/r15-current-after-h777.json';
const currentPath = 'output/r15/research-validation.json';
const archivePath = 'output/h778/r15-current-after-h778.json';
const diffPath = 'output/h778/r15-diff-2026-11-26.json';
if (fs.existsSync(path.join(root, archivePath)) || fs.existsSync(path.join(root, diffPath))) {
  throw new Error('H778 validation archive already exists; inspect it before finalizing again.');
}

const baseline = read(baselinePath);
const current = read(currentPath);
const previous = new Map(baseline.checks.map((check) => [check.name, check]));
const latest = new Map(current.checks.map((check) => [check.name, check]));
const added = [...latest.keys()].filter((name) => !previous.has(name));
const removed = [...previous.keys()].filter((name) => !latest.has(name));
const changed = [...latest.keys()].filter((name) => previous.has(name) && (
  previous.get(name).status !== latest.get(name).status || (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? '')
));
const statusChanged = changed.filter((name) => previous.get(name).status !== latest.get(name).status);
const reasonChanged = changed.filter((name) => previous.get(name).status === latest.get(name).status && (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? ''));
const h778Check = 'H778 2016 election roster reuses prior links and preserves exact source identity';

if (baseline.checks.length !== 660 || baseline.passed !== 472 || baseline.failed !== 188 ||
    current.checks.length !== 661 || current.passed !== 473 || current.failed !== 188 ||
    added.length !== 1 || added[0] !== h778Check || removed.length !== 0 || changed.length !== 0 ||
    latest.get(h778Check)?.status !== 'PASS') {
  throw new Error(JSON.stringify({ baseline: [baseline.passed, baseline.failed, baseline.checks.length], current: [current.passed, current.failed, current.checks.length], added, removed, changed, h778: latest.get(h778Check)?.status }));
}
exact(current.counts.sources, 2206, 'source count');
exact(current.counts.claims, 2331, 'claim count');
exact(current.counts.group_events, 1657, 'group event count');
exact(current.counts.known_verified_member_year_records, 1332, 'known member-year rows');
if (current.counts.verified_member_year_denominator !== null) throw new Error('Full member-year denominator must remain unknown.');

const overlayPath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h778.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h778.json';
const auditPath = 'data/research/2026-10-25-member-chronology/member-year-h778-2016-election-roster-audit.json';
const overlay = read(overlayPath);
const census = read(censusPath);
const audit = read(auditPath);
if (overlay.totals.h778.known_rows !== 1332 || overlay.totals.h778.minimum_slots !== 1350 || overlay.totals.h778.preferred_slots !== 2707 ||
    overlay.totals.h778.year_2016_minimum_slots !== 111 || overlay.totals.h778.year_2016_preferred_slots !== 240 ||
    overlay.totals.delta.minimum_slots !== 0 || overlay.totals.delta.preferred_slots !== 0 ||
    census.known_lower_bound.known_rows !== 1332 || census.known_lower_bound.minimum.slots !== 1350 || census.known_lower_bound.preferred.slots !== 2707 ||
    census.full_member_year_denominator !== null || census.overall_completion_percent !== null ||
    audit.source_roster_names !== 80 || audit.owner_counts.prior_H766_final_result_links_reused !== 24 ||
    audit.owner_counts.new_member_event_rows !== 1 || audit.owner_counts.reused_and_rekeyed_existing_rows !== 1 ||
    audit.minimum_gap_reduction !== 0 || audit.preferred_gap_reduction !== 0) {
  throw new Error('H778 roster, owner reuse, or measured gap totals drifted.');
}
const year2016 = census.year_buckets_descending_by_minimum_assignment_slots.find((item) => item.year === 2016);
if (year2016?.minimum?.slots !== 111 || year2016?.preferred?.slots !== 240 || census.next_research_entry?.priority_year !== 2016) {
  throw new Error('H778 2016 census or next research entry drifted.');
}

const result = 'R15 research validator: 473/661 PASS, 188 inherited FAIL, exit code 1. Versus H777, all 660 prior check statuses and reasons are unchanged; H778 is the sole added PASS check. New/changed failures 0; no runtime or browser acceptance.';
const validation = {
  status: 'validated_research_only_zero_status_regressions_vs_h777',
  command: 'node scripts/validate-r15-research.mjs',
  baseline: baselinePath,
  current: archivePath,
  diff: diffPath,
  passed: current.passed,
  failed: current.failed,
  exit_code: 1,
  new_or_changed_failures: 0,
  cleared_failures: 0,
  added_check_names: added,
  removed_check_names: removed,
  changed_check_names: statusChanged,
  changed_check_reasons: reasonChanged,
  runtime_verified: false,
};

write(archivePath, current);
write(diffPath, {
  baseline: baselinePath,
  current: archivePath,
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
});

overlay.status = validation.status;
overlay.validation = validation;
write(overlayPath, overlay);
census.status = 'bounded_2016_election_roster_crosswalk_research_only_validated';
census.validation = validation;
write(censusPath, census);
audit.status = 'official_roster_crosswalked_research_only_validated';
audit.validation = validation;
write(auditPath, audit);

const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = matrix.rows.find((row) => row.id === 'H778');
if (!matrixRow) throw new Error('H778 history-interaction matrix row is missing.');
matrixRow.evidence = [...new Set([...matrixRow.evidence, archivePath, diffPath])];
matrixRow.validation_result = result;
matrixRow.validation_diff = diffPath;
matrixRow.validation_status = validation.status;
write('config/qa/history-interaction-matrix.json', matrix);

const budget = read('config/qa/content-budget-matrix.json');
const budgetRow = budget.latest_2016_election_final_roster_h778;
if (!budgetRow) throw new Error('H778 content-budget row is missing.');
budgetRow.status = validation.status;
budgetRow.validation_result = result;
budgetRow.validation_diff = diffPath;
write('config/qa/content-budget-matrix.json', budget);

const summary = read('output/r15-summary.json');
summary.h778.validation = validation.status;
summary.h778.validation_result = result;
summary.h778.validation_diff = diffPath;
summary.h778.runtime_verified = false;
summary.h778.full_member_year_denominator = null;
summary.h778.overall_completion_percent = null;
write('output/r15-summary.json', summary);

const status = [
  '# H778｜2016年第8回選拔總選舉1–80位名單與現場報道',
  '',
  '- **基線 → 本輪新增：**H777已知人年1,332列；全庫minimum／preferred欠1,350／2,707，2016年欠111／240；完整分母unknown。H766逐列gap ledger總和與H777的2016桶精確一致。',
  '- **封頂來源比較：**比較最終選舉名單、16期生首次公開亮相、Team 8沖繩兩周年；後兩組各已有18及47條既存topic記錄，新增owner缺口收益均為0。',
  '- **本輪新增：**保留官方80順位、五組各16名及來源原名；新增2筆同期日刊スポーツ來源、3項主張。重用H766的24條結果owner連結及峯岸みなみ既有列；只新增小嶋陽菜一條rank16 owner列。新增人年列0。',
  '- **實際缺口收益：**小嶋陽菜已達最低／偏好目標，本批minimum／preferred實減0／0；2016仍111／240，全庫仍1,350／2,707，known rows仍1,332。完整人年分母及完成率均unknown/null。',
  '- **史實界線：**官方頁列日期2016-06-18，原頁初次發布日未知；rank16保留「にゃんにゃん仮面（小嶋陽菜）」，次日日刊報道記錄揭示身份。指原莉乃首次連霸及引句限於單一同期報道，不擴寫成全場粉絲共識；不推論玩家曾購買、投票或到場。',
  '- **實際驗證：**' + result + ' H777既有660項狀態與原因完全不變，沒有新／變更失敗。只屬研究資料及凍結版本檢查，沒有runtime、存檔、replay、browser或實玩驗收。',
  '- **下一入口：**2016仍是最高已量化minimum gap年份，欠111格；H778三個候選family已封頂比較，下一批不得重做總選、16期亮相或沖繩周年名單。先由2016既有單曲／個人作品索引計算真正未計入的人年owner topic，再決定最多三個來源family。',
  `- [H778 QA](docs/qa/h778-report.md) · [研究稿](docs/research/akb-2016-election-rank-roster-h778.md) · [audit](${auditPath}) · [overlay](${overlayPath}) · [census](${censusPath}) · [驗證封存](${archivePath}) · [逐項差異](${diffPath})`,
].join('\n');

for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  writeText(file, upsertBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H778-STATUS', status));
}
writeText('docs/qa/h778-report.md', `${status}\n`);
const researchPath = 'docs/research/akb-2016-election-rank-roster-h778.md';
const researchText = fs.readFileSync(path.join(root, researchPath), 'utf8');
const contentDesign = researchText.split('\n## Content design note')[1];
writeText(researchPath, `${status}${contentDesign === undefined ? '' : `\n## Content design note${contentDesign}`}\n`);

const taskBlock = [
  '# 最新任務 H778｜2016年第8回總選舉最終名單',
  '',
  '- [x] 以priority census封頂比較最多三個高確定性題材family；16期首次亮相及Team 8沖繩周年因已有完整topic owner links而停止重複擴寫。',
  '- [x] 核實官方80名最終名次、五組各16人、同期報道中的首次連霸／引句及「にゃんにゃん仮面」身份揭示；保留官方原名、團體及Team欄。',
  '- [x] 重用H766的24條既有連結，重歸峯岸みなみ既有列，只新增小嶋陽菜rank16的一條member-event；沒有新增人年列。',
  '- [x] 使用H766逐列gap ledger核對2016精確基線；本批minimum／preferred實減0／0，缺口及分母沒有假性改善。',
  '- [x] 更新來源、名單對照、研究報告、budget／驗收矩陣、驗證封存及進度交接；保持研究only及runtime凍結。',
  '- [x] 指定validator與H777基線逐項比較：' + result,
  '- [ ] 以2016既有單曲／solo／寫真作品owner索引去重，計算仍未計入的實際人年topic差額；下一批最多比較三個高確定性來源family，按新增gap收益封頂。',
].join('\n');
writeText('TASKS.md', upsertBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H778-TASKS', taskBlock));

const handoff = [
  '# 最新交接 H778｜2016年第8回選拔總選舉最終名單',
  '',
  '- Baseline H777: 1,332 known member-year rows; global minimum/preferred gaps 1,350/2,707; 2016 gaps 111/240; full denominator unknown.',
  '- Source-backed official result: all 80 ranks across five bands (16 each), source groups/teams retained. Two contemporary Nikkansports sources add first-consecutive-win/public-quote and identity-reveal context. Do not copy vote totals or generalize one report into universal fan reaction.',
  '- Reuse 24 H766 final-result owner links and re-key the pre-existing Minegishi row. Add only one owner member-event for 小嶋陽菜 (rank16); zero new year rows. Minimum/preferred reductions 0/0; global and 2016 census unchanged.',
  '- Validator: ' + result + ' All prior 660 H777 statuses and reasons unchanged; sole added check H778 PASS; no new/changed failures. This is research integrity only, not runtime/game/browser acceptance.',
  '- Runtime remains frozen: growth-0.90.0 / moments v79 / members v43 / schema1. Playable events and runtime moments added 0; save/replay/schema/engine/RNG/member roster unchanged.',
  '- Next: deduplicate existing 2016 single/solo/photo-book owner-topic inventory, then compare at most three high-certainty source families against the actual uncovered gap. Do not repeat election / 16期 introduction / Team 8 Okinawa anniversary topics.',
  '- Allowed validation command: node scripts/validate-r15-research.mjs. Do not run build, gameplay, browser, unit, save/load or replay tests.',
  `- Artifacts: ${overlayPath}; ${censusPath}; ${auditPath}; docs/qa/h778-report.md; ${researchPath}; ${archivePath}; ${diffPath}; output/h778/prewrite-2026-11-26/manifest.json.`,
].join('\n');
for (const [file, marker] of [['CODEX_HANDOFF.md', 'H778-CODEX'], ['DEBUG_HANDOFF.md', 'H778-DEBUG']]) {
  writeText(file, upsertBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));
}

console.log(JSON.stringify({ status: validation.status, validator: [current.passed, current.failed, current.checks.length], priorChecksUnchanged: baseline.checks.length, added, removed, changed: changed.length, globalGaps: [1350, 2707], year2016Gaps: [111, 240], knownRows: 1332, denominator: null, runtimeVerified: false }, null, 2));
