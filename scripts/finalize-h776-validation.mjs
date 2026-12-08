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

const baselinePath = 'output/h775/r15-current-after-h775.json';
const out = 'output/h776/';
if (fs.existsSync(path.join(root, out + 'r15-current-after-h776.json'))) throw new Error('H776 validation archive already exists; inspect it before finalizing again.');
const baseline = read(baselinePath);
const current = read('output/r15/research-validation.json');
const previous = new Map(baseline.checks.map((x) => [x.name, x]));
const latest = new Map(current.checks.map((x) => [x.name, x]));
const added = [...latest.keys()].filter((name) => !previous.has(name));
const removed = [...previous.keys()].filter((name) => !latest.has(name));
const changed = [...latest.keys()].filter((name) => previous.has(name) && (previous.get(name).status !== latest.get(name).status || (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? '')));
const statusChanged = changed.filter((name) => previous.get(name).status !== latest.get(name).status);
const reasonChanged = changed.filter((name) => previous.get(name).status === latest.get(name).status && (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? ''));
const h776Check = 'H776 2013 single-work rosters add only source-backed existing member-year topics';
if (baseline.checks.length !== 658 || baseline.passed !== 470 || baseline.failed !== 188 || current.checks.length !== 659 || current.passed !== 471 || current.failed !== 188 || added.length !== 1 || added[0] !== h776Check || removed.length || changed.length || latest.get(h776Check)?.status !== 'PASS') {
  throw new Error(JSON.stringify({ baseline: [baseline.passed, baseline.failed, baseline.checks.length], current: [current.passed, current.failed, current.checks.length], added, removed, changed, h776: latest.get(h776Check)?.status }));
}
if (current.counts.sources !== 2198 || current.counts.claims !== 2324 || current.counts.group_events !== 1654 || current.counts.known_verified_member_year_records !== 1332 || current.counts.verified_member_year_denominator !== null) throw new Error('H776 corpus totals or unknown denominator changed.');

const overlayPath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h776.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h776.json';
const auditPath = 'data/research/2026-10-25-member-chronology/member-year-h776-single-work-crosswalk-audit.json';
const overlay = read(overlayPath), census = read(censusPath), audit = read(auditPath);
if (overlay.links.length !== 50 || overlay.totals.delta.minimum_slots !== -12 || overlay.totals.delta.preferred_slots !== -18 || census.known_lower_bound.known_rows !== 1332 || census.known_lower_bound.minimum.slots !== 1367 || census.known_lower_bound.preferred.slots !== 2733 || census.full_member_year_denominator !== null || census.overall_completion_percent !== null) throw new Error('H776 aggregate overlay/census drifted.');
const year2013 = census.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2013);
if (year2013?.minimum?.slots !== 109 || year2013?.preferred?.slots !== 173 || census.next_research_entry?.priority_year !== 2018 || census.next_research_entry?.minimum_slots !== 111) throw new Error('H776 year census or next priority drifted.');

fs.mkdirSync(path.join(root, out), { recursive: true });
write(out + 'r15-current-after-h776.json', current);
const diff = {
  baseline: baselinePath,
  current: out + 'r15-current-after-h776.json',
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
const result = 'R15 research validator: 471/659 PASS, 188 inherited FAIL, exit code 1. Versus H775, all 658 prior check statuses and reasons are unchanged; H776 is the sole added PASS check. New/changed failures 0; no runtime or browser acceptance.';
const validation = {
  status: 'validated_research_only_zero_status_regressions_vs_h775',
  command: 'node scripts/validate-r15-research.mjs',
  baseline: baselinePath,
  current: out + 'r15-current-after-h776.json',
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
census.status = 'bounded_2013_single_work_crosswalk_research_only_validated';
census.validation = validation;
write(censusPath, census);
audit.status = 'source_names_crosswalked_research_only_validated';
audit.validation = validation;
write(auditPath, audit);

const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = matrix.rows.find((x) => x.id === 'H776');
if (!matrixRow) throw new Error('H776 history interaction matrix row missing.');
matrixRow.evidence = [...new Set([...matrixRow.evidence, validation.current, validation.diff])];
matrixRow.validation_result = result;
matrixRow.validation_diff = validation.diff;
matrixRow.validation_status = validation.status;
write('config/qa/history-interaction-matrix.json', matrix);
const budget = read('config/qa/content-budget-matrix.json');
budget.latest_2013_single_rosters_h776.status = validation.status;
budget.latest_2013_single_rosters_h776.validation_result = result;
budget.latest_2013_single_rosters_h776.validation_diff = validation.diff;
write('config/qa/content-budget-matrix.json', budget);
const summary = read('output/r15-summary.json');
summary.h776.validation = validation.status;
summary.h776.validation_result = result;
summary.h776.validation_diff = validation.diff;
summary.h776.runtime_verified = false;
write('output/r15-summary.json', summary);

const status = [
  '# H776｜2013年三張主線單曲的選拔與作品陣容',
  '',
  '- **基線 → 本輪新增：**H775 已知人年 1,332 列；全庫 minimum／preferred 欠 1,379／2,751，2013 年欠 121／191；完整分母 unknown。',
  '- **本輪新增：**比較並封頂三個必納作品 family：31st「さよならクロール」32 人選拔公布、32nd「恋するフォーチュンクッキー」發行陣容、33rd「ハート・エレキ」初披露及小嶋陽菜首次單曲 Center。新增 2 個同期來源、3 項主張、3 個群體作品事件、50 個既有 canonical 人年 topic links；沒有新增人年列。總選 rank 沿用 H767，不重複計算。',
  '- **實際缺口收益：**三組中有可靠 2013 人年列者才獲連結。minimum 實減 12 格、preferred 實減 18 格；2013 降至 109／173，全庫降至 1,367／2,733。已知列數仍 1,332；完整分母與整體完成率仍 null。',
  '- **史實及身份界線：**日刊スポーツ與 ORICON 同期報道、官方選舉概要及官方唱片目錄分別支持名單、作品 credit 與發售日。未解身份、候補及缺少 2013 人年列的名字保留於 crosswalk，不新增 owner link。',
  '- **實際驗證：**' + result + ' H776 專屬檢查 PASS；H775 舊 658 項狀態與原因全部不變。僅代表研究資料／凍結版本完整性；沒有接入 runtime、存檔、replay 或實玩。',
  '- **下一入口：**priority census 改排 2018 年，minimum 欠 111 格；只比較最多三個高確定性來源 family，預期必納單曲、選舉／大型團體工作先去重，再用實際差額收益封頂。',
  '- [H776 QA](docs/qa/h776-report.md) · [研究稿](docs/research/akb-2013-single-work-rosters-h776.md) · [audit](' + auditPath + ') · [overlay](' + overlayPath + ') · [census](' + censusPath + ') · [驗證封存](' + validation.current + ') · [逐項差異](' + validation.diff + ')',
].join('\n');
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H776-STATUS', status));
writeText('docs/qa/h776-report.md', status + '\n');
const researchPath = 'docs/research/akb-2013-single-work-rosters-h776.md';
writeText(researchPath, fs.readFileSync(path.join(root, researchPath), 'utf8') + `\n\n## H776驗證紀錄\n\n${result} H776 custom check PASS. Research-data integrity only; no runtime, browser, gameplay, save/load or replay acceptance. Full member-year denominator remains unknown.\n`);

let tasks = fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
tasks = tasks.replace('- [ ] 執行唯一允許研究驗收器，逐項與H775比較，封存實際結果。', `- [x] 執行唯一允許研究驗收器，逐項與H775比較：${result}`);
tasks = tasks.replace('- [ ] 驗證後按priority census直接進入下一個最高yield年份／必納來源family。', '- [ ] 直接進入priority census首位2018年，最多比較三個高確定性作品／大型團體來源family；沿既有topic去重，按實際差額收益封頂。');
writeText('TASKS.md', tasks);
const handoff = [
  '# 最新交接 H776｜2013年三張主線單曲作品陣容',
  '',
  '- Baseline H775: 1,332 known member-year rows; global minimum 1,379, preferred 2,751; full denominator null. 2013 minimum 121, preferred 191.',
  '- Added 2 source records, 3 claims, 3 research-only group events and 50 member-event owner links across 31st「さよならクロール」(32 names), 32nd「恋するフォーチュンクッキー」(top 16), and 33rd「ハート・エレキ」(16 names). No member-year row was added.',
  '- H767 already crosswalked the 2013 election ranks 1–64. The 32nd release reuses its top 16 as later single-work credit without duplicating the vote-rank topic.',
  '- H776 totals: global minimum 1,367 / preferred 2,733; 2013 minimum 109 / preferred 173; known rows 1,332; denominator null. Minimum gap fell by 12 and preferred by 18. Next measured priority: 2018, minimum gap 111.',
  '- ' + result + ' All prior 658 H775 check statuses/reasons unchanged; no new/changed failures. Research only; runtime moments 0; playable events 0; save/replay/schema/engine/RNG/member roster unchanged.',
  '- Allowed validation command: node scripts/validate-r15-research.mjs. No build, gameplay, browser, unit, save/load or replay tests.',
  '- Artifacts: ' + overlayPath + '; ' + censusPath + '; ' + auditPath + '; docs/qa/h776-report.md; docs/research/akb-2013-single-work-rosters-h776.md; output/h776/r15-current-after-h776.json; output/h776/r15-diff-2026-11-26.json; output/h776/prewrite-2026-11-26/manifest.json.',
].join('\n');
for (const [file, marker] of [['CODEX_HANDOFF.md', 'H776-CODEX'], ['DEBUG_HANDOFF.md', 'H776-DEBUG']]) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));
console.log(JSON.stringify({ status: validation.status, result, changed_prior_checks: changed.length, added, removed, global_minimum: 1367, global_preferred: 2733, year2013_minimum: 109, year2013_preferred: 173, next_year: 2018, next_year_minimum: 111 }, null, 2));
