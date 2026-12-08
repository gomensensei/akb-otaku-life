import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => fs.writeFileSync(path.join(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex').toUpperCase();
const replaceBlock = (source, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`, i = source.indexOf(start), j = source.indexOf(end);
  if (i < 0 || j < i) throw new Error(`Missing block ${id}`);
  return `${source.slice(0, i)}${start}\n${body.trim()}\n${end}\n\n${source.slice(j + end.length).replace(/^\r?\n+/, '')}`;
};

const current = read('output/r15/research-validation.json');
const baseline = read('output/h767/r15-current-after-h767.json');
const before = new Map(baseline.checks.map((x) => [x.name, x]));
const after = new Map(current.checks.map((x) => [x.name, x]));
const added = [...after.keys()].filter((k) => !before.has(k));
const removed = [...before.keys()].filter((k) => !after.has(k));
const changed = [...after.keys()].filter((k) => before.has(k) &&
  (before.get(k).status !== after.get(k).status || (before.get(k).reason || '') !== (after.get(k).reason || '')));
const key = (x) => `${x.name}\0${x.reason || ''}`;
const oldFails = new Set(baseline.checks.filter((x) => x.status === 'FAIL').map(key));
const newFails = new Set(current.checks.filter((x) => x.status === 'FAIL').map(key));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && !oldFails.has(key(x))).length;
const clearedFailures = baseline.checks.filter((x) => x.status === 'FAIL' && !newFails.has(key(x))).length;
if (current.checks.length !== 654 || current.passed !== 466 || current.failed !== 188 || added.length || removed.length || changed.length || newFailures || clearedFailures) {
  throw new Error(JSON.stringify({ passed: current.passed, failed: current.failed, added: added.length, removed: removed.length, changed: changed.length, newFailures, clearedFailures }));
}

const chronology = 'data/research/2026-10-25-member-chronology/';
const sourceBase = 'data/research/2026-10-25-akb-milestones/';
const sources = read(sourceBase + 'sources.json'), claims = read(sourceBase + 'claims.json'), events = read(sourceBase + 'events.json');
if (sources.length !== 2193 || claims.length !== 2318 || events.length !== 1650) throw new Error('Unexpected R15 corpus counts after H768');
const source = sources.find((x) => x.id === 'AKB15-S2329'), claim = claims.find((x) => x.id === 'AKB15-C2326');
if (!source || !claim || !source.claims.includes(claim.id) || claim.source_ids.some((id) => !sources.some((x) => x.id === id))) throw new Error('H768 source/claim provenance mismatch');
const backup = 'output/h768/prewrite-2026-11-26/data__research__2026-10-25-akb-milestones__events.json';
if (sha(sourceBase + 'events.json') !== sha(backup)) throw new Error('H768 unexpectedly changed group event rows; compare the prewrite manifest before continuing');

const out = 'output/h768/';
fs.mkdirSync(path.join(root, out), { recursive: true });
write(out + 'r15-current-after-h768.json', current);
const diff = {
  baseline: 'output/h767/r15-current-after-h767.json', current: out + 'r15-current-after-h768.json',
  added_checks: added, removed_checks: removed, changed_checks: changed,
  new_or_changed_failures: newFailures, cleared_failures: clearedFailures,
  baseline_passed: baseline.passed, baseline_failed: baseline.failed, current_passed: current.passed, current_failed: current.failed,
  check_count_delta: current.checks.length - baseline.checks.length, validator_exit_code: 1,
  scope: 'R15 research-data integrity and frozen-version check only; not runtime, save/replay, compatibility, browser, or gameplay acceptance'
};
write(out + 'r15-diff-2026-11-26.json', diff);
const result = 'R15 466/654 PASS, 188 FAIL, exit code 1; versus H767: new/changed failure details 0, cleared failures 0, check names added/removed 0/0. Research integrity only; not runtime or gameplay acceptance.';
const validation = { status: 'validated_research_only_no_regressions_vs_h767', command: 'node scripts/validate-r15-research.mjs', baseline: diff.baseline, current: diff.current, diff: out + 'r15-diff-2026-11-26.json', passed: 466, failed: 188, exit_code: 1, new_or_changed_failures: 0, cleared_failures: 0, added_check_names: 0, removed_check_names: 0, runtime_verified: false };
for (const p of [chronology + 'member-year-overlay-rebase-h768.json', chronology + 'member-year-priority-census-h768.json']) {
  const data = read(p); data.validation = validation;
  if (p.includes('overlay-rebase')) data.status = validation.status;
  write(p, data);
}

const budget = read('config/qa/content-budget-matrix.json');
budget.latest_member_year_overlay_rebase_h768.validation_result = result;
budget.latest_member_year_overlay_rebase_h768.validation = validation;
write('config/qa/content-budget-matrix.json', budget);
const matrix = read('config/qa/history-interaction-matrix.json');
const row = matrix.rows.find((x) => x.id === 'H768');
if (!row) throw new Error('H768 matrix row missing');
row.evidence.push(out + 'r15-current-after-h768.json', out + 'r15-diff-2026-11-26.json');
row.evidence = [...new Set(row.evidence)]; row.validation_result = result; row.validation_diff = validation.diff;
write('config/qa/history-interaction-matrix.json', matrix);
const summary = read('output/r15-summary.json');
summary.research_validation = { command: validation.command, result: 'FAIL', passed: 466, failed: 188, artifact: out + 'r15-current-after-h768.json' };
summary.research_validation_passed = 466; summary.research_validation_failed = 188;
summary.research_validation_note = result;
write('output/r15-summary.json', summary);

const census = read(chronology + 'member-year-priority-census-h768.json');
const year2009 = census.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2009), nextYear = census.year_buckets_descending_by_minimum_assignment_slots[0];
const status = `# H768｜首屆總選完整1–30名索引與2009人年補鏈\n\n- H767 baseline known 1,332；minimum 633/699/1,421，preferred 340/992/2,793；完整member-year分母unknown。\n- 既有2009團體軸已有10題，本輪只比較3個已收錄題材家族，為首屆總選結果補完整名單索引。30名中17個canonical AKB 2009人年新增topic連結，10個canonical topic已有raw credit；另外2個候補身份與1名無AKB人年列者不升格。總選30名仍是一個共享事件。\n- H768 selected overlay minimum ${census.known_lower_bound.minimum.meet}/${census.known_lower_bound.minimum.below}/${census.known_lower_bound.minimum.slots}，preferred ${census.known_lower_bound.preferred.meet}/${census.known_lower_bound.preferred.below}/${census.known_lower_bound.preferred.slots}。2009最低欠槽${year2009.minimum.slots}、偏好欠槽${year2009.preferred.slots}；下一優先年${nextYear.year}（${nextYear.minimum.slots}）。完整分母及整體百分比null。\n- 驗證：${result} current/diff：\`${out}r15-current-after-h768.json\`、\`${out}r15-diff-2026-11-26.json\`。H592既有事件列未變；runtime、UI、save/replay/playthrough未驗。\n- [H768報告](docs/qa/h768-report.md)、[rebase](data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h768.json)、[census](data/research/2026-10-25-member-chronology/member-year-priority-census-h768.json)。\n\n---\n`;
for (const p of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const text = fs.readFileSync(path.join(root, p), 'utf8'); fs.writeFileSync(path.join(root, p), replaceBlock(text, 'H768-STATUS', status), 'utf8');
}
const qaPath = 'docs/qa/h768-report.md';
let qa = fs.readFileSync(path.join(root, qaPath), 'utf8');
qa = qa.replace('## 驗收範圍', `## 實際驗證\n\n${result} Current/diff: \`${out}r15-current-after-h768.json\`、\`${out}r15-diff-2026-11-26.json\`。相對H767，新增／改變failure 0、清除0、check名稱增減0。\n\n## 驗收範圍`);
fs.writeFileSync(path.join(root, qaPath), qa, 'utf8');
const tasks = `# 最新任務 H768｜2009首屆總選來源名單與owner crosswalk\n\n- [x] 將候選控制在3個既有事件family；選首屆總選完整名單以補現有必納卡的participant index，不擴2009團體軸。\n- [x] 核對日刊スポーツ歷代表rank/name 1–30、同期前9名報道與官方索引存取限制；rank-only，不抄票數。\n- [x] 新增來源／claim 1/1、不改既有event row、17 canonical links；保留11個raw既有topic link、2候補身份與1個無AKB人年姓名。\n- [x] 更新2009/全庫selected-overlay census、驗收矩陣、來源清冊、進度與交接；runtime及raw member-year未改。\n- [x] 唯一允許R15研究驗證：${result}\n- [ ] 依新排序進入下一個可量化缺口；不因門檻缺格數推估獨立新聞量。\n\n---\n`;
fs.writeFileSync(path.join(root, 'TASKS.md'), replaceBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H768-TASKS', tasks), 'utf8');
const inventory = `# H768 source review｜2009年第1回選拔總選結果名單\n\nAKB15-S2329 is the directly reopened Nikkansports retrospective result table. It names ranks 1–30 for the 2009 first election; the page’s original publication date is not stated. AKB15-S387 is the 2009 contemporaneous report and directly supports event context and top nine. AKB15-S386 is the official result-history search index, but its current archive URL failed direct fetch with 404; it supports only the previously recorded indexed date/venue note. All 30 rank/name strings and source-normalized identity crosswalk are in ${chronology}member-year-overlay-rebase-h768.json; vote totals were not copied. R15 validation shows no new or changed failures versus H767.\n`;
fs.writeFileSync(path.join(root, 'SOURCE_INVENTORY.md'), replaceBlock(fs.readFileSync(path.join(root, 'SOURCE_INVENTORY.md'), 'utf8'), 'H768-SOURCE', inventory), 'utf8');
const handoff = `# 最新交接 H768｜2009第1回選拔總選完整名單crosswalk\n\n- H767 baseline reproduced exactly. Nikkansports retrospective result table directly lists rank/name 1–30; contemporaneous S387 supports event date/context and top nine. Official S386 index is search-index-only in this batch; current URL 404. No vote totals copied.\n- Existing H592 group-event row and runtime card remain unchanged. One source + one claim and the H768 sidecar add a 30-name roster with 29 source-backed identity matches (two remain candidate IDs); 松井玲奈 has no known AKB member-year row. H768 adds 17 canonical 2009 links; 10 canonical raw credits and one raw candidate credit are deduplicated. No new group event/card/playable path/raw member-year row.\n- H768 known 1,332; min 636/696/1,412; preferred 343/989/2,784; denominator null. 2009 gap ${year2009.minimum.slots}; next year ${nextYear.year} (${nextYear.minimum.slots}).\n- ${result} Current/diff: ${out}r15-current-after-h768.json, ${out}r15-diff-2026-11-26.json. Research-only, not gameplay.\n- Artifacts: ${chronology}member-year-overlay-rebase-h768.json; ${chronology}member-year-priority-census-h768.json; docs/qa/h768-report.md; source prewrite output/h768/prewrite-2026-11-26/manifest.json.\n- Runtime freeze growth-0.90.0 / moments v79 / members v43 / schema1. Sole validator remains node scripts/validate-r15-research.mjs; do not run build/tests/browser/gameplay/save/load/replay.\n`;
for (const [p, marker] of [['CODEX_HANDOFF.md', 'H768-CODEX'], ['DEBUG_HANDOFF.md', 'H768-DEBUG']]) {
  const text = fs.readFileSync(path.join(root, p), 'utf8'); fs.writeFileSync(path.join(root, p), replaceBlock(text, marker, handoff), 'utf8');
}
console.log(JSON.stringify({ ...validation, changed_checks: changed.length, source_count: sources.length, claim_count: claims.length, event_count: events.length, member_year_lower_bound: census.known_lower_bound, year2009, next_year: nextYear.year }, null, 2));
