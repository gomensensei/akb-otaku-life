import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const upsertBlock = (text, id, body) => {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<!-- ${escaped}-BEGIN -->[\\s\\S]*?<!-- ${escaped}-END -->\\s*`, 'g');
  return `<!-- ${id}-BEGIN -->\n${body.trim()}\n<!-- ${id}-END -->\n\n${text.replace(pattern, '').replace(/^\r?\n+/, '')}`;
};

const baselinePath = 'output/h778/r15-current-after-h778.json';
const currentPath = 'output/r15/research-validation.json';
const archivePath = 'output/h779/r15-current-after-h779.json';
const diffPath = 'output/h779/r15-diff-2026-11-26.json';
if (fs.existsSync(path.join(root, archivePath)) || fs.existsSync(path.join(root, diffPath))) throw new Error('H779 validation archive already exists; inspect before replacing it.');
const baseline = read(baselinePath);
const current = read(currentPath);
if (baseline.passed !== 473 || baseline.failed !== 188 || baseline.checks.length !== 661 || current.passed !== 474 || current.failed !== 188 || current.checks.length !== 662) {
  throw new Error('H779 validation counts do not match the measured H778 -> H779 result.');
}
const baselineByName = new Map(baseline.checks.map((row) => [row.name, row]));
const currentByName = new Map(current.checks.map((row) => [row.name, row]));
const removed = [...baselineByName.keys()].filter((name) => !currentByName.has(name));
const added = [...currentByName.keys()].filter((name) => !baselineByName.has(name)).map((name) => currentByName.get(name));
const changed = [...baselineByName.keys()].filter((name) => currentByName.has(name) && JSON.stringify({ status: baselineByName.get(name).status, reason: baselineByName.get(name).reason ?? null }) !== JSON.stringify({ status: currentByName.get(name).status, reason: currentByName.get(name).reason ?? null })).map((name) => ({ name, before: baselineByName.get(name), after: currentByName.get(name) }));
if (removed.length || changed.length || added.length !== 1 || added[0].name !== 'H779 2013 election roster reconciles source-backed existing AKB member-years' || added[0].status !== 'PASS') {
  throw new Error('H779 introduced a changed/removed historical check or failed its single new check: ' + JSON.stringify({ removed, changed, added }));
}

const diff = {
  batch: 'H779',
  compared_to: 'H778',
  baseline: { path: baselinePath, passed: baseline.passed, failed: baseline.failed, checks: baseline.checks.length },
  current: { path: currentPath, passed: current.passed, failed: current.failed, checks: current.checks.length },
  added,
  removed,
  changed,
  inherited_failures_unchanged: baseline.failed === current.failed && changed.length === 0,
  research_integrity_only: true,
  runtime_verified: false,
};
const archiveBytes = Buffer.from(`${JSON.stringify(current, null, 2)}\n`, 'utf8');
fs.mkdirSync(path.dirname(path.join(root, archivePath)), { recursive: true });
fs.writeFileSync(path.join(root, archivePath), archiveBytes);
write(diffPath, diff);
write('output/h779/manifest.json', [
  { path: archivePath, sha256: sha256(archiveBytes), size: archiveBytes.length },
  { path: diffPath, sha256: sha256(fs.readFileSync(path.join(root, diffPath))), size: fs.statSync(path.join(root, diffPath)).size },
]);

const validation = `R15 research validator: 474/662 PASS, 188 inherited FAIL, exit code 1. Versus H778, all 661 prior check statuses and reasons are unchanged; H779 is the sole added PASS check. New/changed failures 0; no runtime or browser acceptance.`;
const reportValidation = `- **實際驗證：**${validation} 研究資料完整性檢查通過本輪新增條件；188項既有失敗狀態／原因不變，沒有新增或變更失敗。沒有驗證runtime、存檔、replay、browser或實玩。`;
const pendingValidation = '- **實際驗證：**研究validator待跑；research-only，沒有runtime、存檔、replay、browser或實玩驗收。';
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'docs/qa/h779-report.md', 'docs/research/akb-2013-final-election-roster-h779.md']) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  if (!text.includes(pendingValidation)) throw new Error('Expected pending validation line missing from ' + file);
  writeText(file, text.replace(pendingValidation, reportValidation));
}

const overlayPath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h779.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h779.json';
const gapPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h779-2013-gaps.json';
const auditPath = 'data/research/2026-10-25-member-chronology/member-year-h779-2013-election-roster-audit.json';
const overlay = read(overlayPath);
overlay.status = 'validated_research_only';
overlay.validation = { status: 'passed_with_188_inherited_failures', passed: 474, failed: 188, checks: 662, diff: diffPath, runtime_verified: false };
write(overlayPath, overlay);
const census = read(censusPath);
census.status = 'bounded_2013_final_election_roster_validated_research_only';
census.validation = { status: 'passed_with_188_inherited_failures', passed: 474, failed: 188, checks: 662, diff: diffPath, runtime_verified: false };
write(censusPath, census);
const gap = read(gapPath);
gap.status = 'exact_gap_ledger_rebased_through_h779_validated_research_only';
gap.validation = { status: 'reconciled_by_h779_research_validator', passed: 474, failed: 188, diff: diffPath, runtime_verified: false };
write(gapPath, gap);
const audit = read(auditPath);
audit.status = 'source_crosswalked_research_only_validated';
audit.validation = { status: 'passed_with_188_inherited_failures', passed: 474, failed: 188, checks: 662, diff: diffPath, runtime_verified: false };
write(auditPath, audit);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = matrix.rows.find((row) => row.id === 'H779');
if (!matrixRow || matrix.counts.rows !== 614 || matrix.counts.checks !== 613 || matrix.counts.reference_study_only !== 21) throw new Error('H779 matrix row or totals changed before finalization.');
matrixRow.validation_result = validation;
matrixRow.validation_status = 'research_integrity_pass_with_188_inherited_failures';
matrixRow.validation_diff = diffPath;
write(matrixPath, matrix);
const budgetPath = 'config/qa/content-budget-matrix.json';
const budget = read(budgetPath);
const budgetRow = budget.latest_2013_final_election_result_roster_h779;
if (!budgetRow) throw new Error('H779 budget row missing.');
budgetRow.status = 'research_validated_bounded_family_closed';
budgetRow.validation_result = validation;
budgetRow.validation_diff = diffPath;
budgetRow.runtime_verified = false;
write(budgetPath, budget);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
if (summary.latest_research_batch !== 'H779' || !summary.h779) throw new Error('H779 is not the current summary batch.');
summary.h779.validation = validation;
summary.h779.validation_status = 'passed_with_188_inherited_failures';
summary.h779.validation_passed = 474;
summary.h779.validation_failed = 188;
summary.h779.validation_checks = 662;
summary.h779.validation_diff = diffPath;
summary.h779.runtime_verified = false;
write(summaryPath, summary);

const resultLine = `- **實際驗證：**${validation} H778既有661項狀態與原因完全不變，沒有新增／變更失敗。此結果只驗研究資料完整性，沒有runtime、存檔、replay、browser或實玩驗收。`;
const reportBody = [
  '# H779｜2013年第5回選拔總選舉最終1–64名次對照',
  '',
  '- **基線：**H778已知人年1,332列；全庫最低／偏好參考欠1,350／2,707；2013年欠109／173。完整人年分母unknown。',
  '- **本輪來源與名單：**重用AKB48官方結果S696及概要S690，新增一筆可直接開啟的ORICON同期名單S2343及一項限定主張C2340；保留64個名次、四組各16人與來源列出的團體／Team。官方舊結果URL本輪重開為404，但專案保留2026-10-27直接開頁紀錄；ORICON全文於本輪重開作姓名／所屬欄交叉核對。',
  '- **成員交叉：**64名中44名可對到目前canonical AKB身份；36名有已知2013年列，其中35名於來源明列AKB48／AKB兼任。重用5條既有同topic連結，只新增27條既有2013 AKB人年owner link；3名AKB標籤無可核年份、4名其他團體人年及20名無唯一AKB canonical身份均不新增。',
  '- **實際缺口收益：**按H767逐列gap ledger依序折入H772與H776，重建並對上H778的2013最低／偏好109／173；本輪實減10／12格，2013變為99／161，全庫變為1340／2695。已知行數仍1,332；完整分母與總體完成率仍null。',
  '- **來源限制：**ORICON同期表部分票數與官方結果有差異（rank36、52、54、56、59、61）；本批不存票數，順位和姓名以官方S696控制，不用異常票數重新排序。參加／投票／到場不推定。',
  '- **預算停線：**選取一個已存在的mandatory總選結果topic後即封閉本批。109／173是人年assignment gap，不能當作獨立事件數；獨立事件需求及2×／3×候選分母unknown，所以不杜撰候選配額、不追加開放式搜尋。沒有新group event或runtime moment。',
  '- **玩法研究界線：**這份交叉表只為日後可按時代、所在地域、上課／工作安排選擇「即時追結果、遲些從新聞得知、略過或只記得某位成員」等虛構玩家入口提供身份索引；不是2013粉絲人口統計，也沒有個人到場／投票證據。',
  resultLine,
  `- [QA](docs/qa/h779-report.md) · [研究稿](docs/research/akb-2013-final-election-roster-h779.md) · [audit](${auditPath}) · [overlay](${overlayPath}) · [census](${censusPath}) · [gap ledger](${gapPath}) · [驗證封存](${archivePath}) · [逐項差異](${diffPath}) · [official result](https://www.akb48.co.jp/sousenkyo/32ndsingle/result.php) · [official overview](https://www.akb48.co.jp/news/detailpage/10874) · [same-day ORICON cross-check](https://contents.oricon.co.jp/news/2025436/full/)`,
].join('\n');
for (const [file, marker] of [['README.md', 'H779-STATUS'], ['RESEARCH_REPORT.md', 'H779-STATUS'], ['PROGRESS.md', 'H779-STATUS']]) {
  writeText(file, upsertBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, reportBody));
}
writeText('docs/qa/h779-report.md', reportBody + '\n');
const researchPath = 'docs/research/akb-2013-final-election-roster-h779.md';
const researchText = fs.readFileSync(path.join(root, researchPath), 'utf8');
const contentDesign = researchText.split('\n## Content design note')[1];
writeText(researchPath, `${reportBody}${contentDesign === undefined ? '' : `\n## Content design note${contentDesign}`}\n`);

const taskPath = 'TASKS.md';
let tasks = fs.readFileSync(path.join(root, taskPath), 'utf8');
tasks = tasks.replace('- [ ] 跑唯一允許的R15研究validator，與H778逐項對照並封存；若沒有狀態回歸，直接按既有排序進入2009的下一個獨立source-backed family。', `- [x] 跑唯一允許的R15研究validator，與H778逐項對照並封存：${validation} 唯一新增檢查H779 PASS；所有先前狀態／原因不變。下一入口為2009的下一個獨立source-backed family。`);
writeText(taskPath, upsertBlock(tasks, 'H779-TASKS', [
  '# 最新任務 H779｜2013年第5回總選舉最終名次對照',
  '',
  '- [x] 以H778 census下一順位，從既有來源選一個高確定性2013題材：官方第5回總選舉最終64名結果。',
  '- [x] 以官方S696/S690控制結果，直讀ORICON同期表作姓名及所屬欄核對；忽略已知不同的票數欄，不搬票數。',
  '- [x] 64名全數保存對照；重用5條既有同topic links，只新增27條canonical且有2013 AKB人年列的連結；缺身份／缺年份／其他團體清楚留缺。',
  '- [x] 以H767逐列gap、H772及H776 overlays重建目前基線；本輪實減最低／偏好10／12，不新增人年列。',
  '- [x] 更新來源、claim、名冊對照、gap ledger、census、驗收矩陣、budget、summary、進度及交接；維持runtime凍結。',
  `- [x] 執行唯一允許研究驗證器並與H778逐項比較：${validation} H779唯一新增檢查通過；沒有新／變更失敗。`,
  '- [x] 2013此bounded結果名冊family關帳；下一入口轉2009，按既有候選與實際缺口再選一個來源family。',
].join('\n')));

const handoff = [
  '# 最新交接 H779｜2013年第5回總選舉最終名次對照',
  '',
  '- Baseline H778: 1,332 known member-year rows; global minimum/preferred gaps 1,350/2,707; 2013 gaps 109/173; denominator null.',
  '- Reuses official S696/S690. Adds one directly opened same-day ORICON cross-check S2343 and scoped claim C2340. Official source controls ranks/spellings; known six vote-count discrepancies in ORICON are excluded.',
  '- Crosswalks all 64 ranks/four 16-person bands; 44 canonical identities, 36 known 2013 year rows, 35 published AKB48 affiliations. Reuses 5 prior result links and adds 27 eligible existing-year owner rows. Three AKB-affiliated names lack a verified year row; four other-group year rows and 20 unmatched identities stay excluded.',
  '- Exact gap ledger H767 -> H772 -> H776 reconciles to H778 109/173; H779 reduces 10/12, yielding 2013 99/161 and global 1,340/2,695. No new member-year rows or group event.',
  `- Validator: ${validation} All 661 H778 check statuses/reasons unchanged; sole added check H779 PASS; new/changed failures 0. Research integrity only, no runtime/game/browser acceptance.`,
  '- Runtime remains frozen: growth-0.90.0 / moments v79 / members v43 / schema1. Playable events and runtime moments added 0; save/replay/schema/engine/RNG/member roster unchanged.',
  '- Next: close this 2013 result-roster family and continue the already ranked bounded sweep at 2009. Do not infer independent missing-event demand from assignment gaps or reopen completed H778/H779 families without new core evidence.',
  '- Allowed validator: node scripts/validate-r15-research.mjs. Do not run build, gameplay, browser, unit, save/load or replay tests.',
  `- Artifacts: ${overlayPath}; ${censusPath}; ${gapPath}; ${auditPath}; docs/qa/h779-report.md; ${researchPath}; ${archivePath}; ${diffPath}; output/h779/manifest.json; output/h779/prewrite-2026-11-26/manifest.json.`,
].join('\n');
for (const [file, marker] of [['CODEX_HANDOFF.md', 'H779-CODEX'], ['DEBUG_HANDOFF.md', 'H779-DEBUG']]) {
  writeText(file, upsertBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));
}

console.log(JSON.stringify({ batch: 'H779', validator: [current.passed, current.failed, current.checks.length], priorChecksUnchanged: baseline.checks.length, added, removed, changed: changed.length, minimumPreferredReduction: [10, 12], gap2013: [99, 161], globalGaps: [1340, 2695], knownRows: 1332, denominator: null, runtimeVerified: false }, null, 2));
