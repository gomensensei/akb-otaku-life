import { readFileSync, writeFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const replace = (path, replacements) => {
  let content = readFileSync(path, 'utf8');
  for (const [from, to] of replacements) content = content.replaceAll(from, to);
  writeFileSync(path, content, 'utf8');
};

const staticAudit = read('output/h734/static-audit-2026-11-24.json');
const before = read('output/h734/pre-r15-2026-11-24/research-validation.json');
const after = read('output/r15/research-validation.json');
const failures = (report) => report.checks.filter((row) => row.status === 'FAIL').map((row) => row.name).sort();
const beforeFailures = failures(before);
const afterFailures = failures(after);
const beforeSet = new Set(beforeFailures);
const afterSet = new Set(afterFailures);
const addedFailures = afterFailures.filter((name) => !beforeSet.has(name));
const clearedFailures = beforeFailures.filter((name) => !afterSet.has(name));
if (staticAudit.failed !== 0 || staticAudit.passed !== 32) throw new Error('H734 static audit is not 32/32 PASS.');
if (before.passed !== 433 || before.failed !== 221 || after.passed !== 433 || after.failed !== 221 || addedFailures.length || clearedFailures.length) throw new Error('H734 R15 failure set differs from the saved H733 baseline.');

const namedChecks = (tokens) => after.checks.filter((row) => tokens.some((token) => row.name.includes(token))).map((row) => ({ name: row.name, status: row.status }));
const diff = {
  id: 'H734-R15-diff',
  date: '2026-11-24',
  scope: after.scope,
  baseline: { artifact: 'output/h734/pre-r15-2026-11-24/research-validation.json', passed: before.passed, total: before.checks.length, failed: before.failed, failure_names: beforeFailures },
  current: { artifact: 'output/r15/research-validation.json', passed: after.passed, total: after.checks.length, failed: after.failed, failure_names: afterFailures },
  difference: { new_failures: addedFailures, cleared_failures: clearedFailures, failure_set_unchanged: true },
  scoped_checks: namedChecks(['H119', 'H624', 'H347', 'member-year denominator stays unknown and cohort axis is 1–22', 'all intake paths share one canonical member identity and member-year table', 'R15 top-level summary counters match the current source and member indexes']),
  exit_code: 1,
  interpretation: 'The R15 command exits 1 because 221 pre-existing corpus-wide checks fail. H734 adds no new failed check and clears none against the H733 baseline; this is a research-data validation result, not gameplay/runtime/save verification.',
  evidence: { console: 'output/h734/r15-validator-console-2026-11-24-rerun.txt', exit_code_file: 'output/h734/r15-validator-exit-code-2026-11-24-rerun.txt', pre_run_backup: 'output/h734/pre-r15-2026-11-24/manifest.json', first_run_backup: 'output/h734/pre-r15-rerun-2026-11-24/manifest.json' },
};
write('output/h734/r15-diff-2026-11-24.json', diff);

const verticalPath = 'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h734.json';
const vertical = read(verticalPath);
vertical.verification = {
  static_audit: '32/32 PASS',
  static_audit_artifact: 'output/h734/static-audit-2026-11-24.json',
  r15_research_validator: '433/654 PASS, 221 FAIL',
  r15_exit_code: 1,
  r15_baseline_failures: { passed: 433, failed: 221 },
  new_failures: 0,
  cleared_failures: 0,
  r15_diff_artifact: 'output/h734/r15-diff-2026-11-24.json',
  gameplay: false,
  save_load: false,
  replay: false,
  build_or_test_suite: false,
};
write(verticalPath, vertical);

const qa = `# H734 QA｜2015 松井珠理奈 SKE専任報道互動

## 結果

- **Static audit：32/32 PASS**，輸出見 output/h734/static-audit-2026-11-24.json。
- **R15 research validator：433/654 PASS、221 FAIL，exit code 1。** 與H733寫前基線433/654、221失敗完全相同：新增0、清除0。R15按資料庫既有規則處理，不能將這個總庫失敗數歸因於H734；逐項差異見 output/h734/r15-diff-2026-11-24.json。H119、H624、H347 checks均PASS。
- **runtime/gameplay/save/replay/build/tests：未執行。** 本文件不是實玩或相容性驗收；runtime_verified仍為0。

## 靜態驗收範圍

1. 0.83 engine/life snapshot與SHA manifest完整；0.84 package／engine、moments v73、members v43為active，save schema仍1。
2. 0.83舊版本仍可由四個dispatcher靜態路由；舊save allowlist保留，沒有實際載入。
3. moment公開日不早於2015-10-22，並保留2015-10-21深夜事件日；來源短引句、官方日期未定及2008回顧有依據。
4. 三種新response均接到interest／memory處理；2008回憶分支有條件，2015新飯可獨立讀報，並保留skip。
5. 松井珠理奈只加SKE48 1期的一日event scope；無AKB generation重分類、離隊日或持續在籍假設。
6. 成員摘要、2015 member-year、日期名冊、SKE cohort及global counters互相一致；reserve18/50、完整分母null。
7. Playable／history matrix各新增H734一列；central event仍research_only，runtime_verified=0。
8. H733歷史matrix的gap aggregate原為521，但其588列實際狀態是64 partial、522 gap、2 reference-only；H734把aggregate校正為522，沒有重分類任何舊row。

## Known gaps

2015人年1/2 topics；成員全體年度分母unknown；R15總庫仍有221個既存失敗項。沒有端到端事件、遊戲流程、存檔或replay證據。
`;
writeFileSync('docs/qa/h734-ske-exclusive-report.md', qa, 'utf8');

const statusLine = 'Static audit 32/32 PASS；R15 433/654 PASS、221 FAIL，與H733 baseline failure set相同，新增0／清除0；H119/H624/H347 PASS。R15 exit code 1只反映總庫既存221項fail。';
replace('PROGRESS.md', [
  ['History588/588/64/521/2/0', 'History588/588/64/522/2/0'],
  ['History589 rows／589 checks／65 partial mechanism／521 gap／2 reference-study-only／0 runtime-verified', 'History589 rows／589 checks／65 partial mechanism／522 gap／2 reference-study-only／0 runtime-verified'],
  ['**H734 static audit與R15 validator仍待本輪執行**', `**${statusLine}**`],
  ['History589 rows／589 checks／65 partial mechanism／521 gap', 'History589 rows／589 checks／65 partial mechanism／522 gap'],
  ['本輪audit／R15尚待執行，不報PASS；其後也不得宣稱實玩、build、舊save載入或replay驗證。', 'H734 static audit 32/32 PASS；R15 433/654 PASS、221 FAIL，新增0／清除0。沒有執行實玩、build、tests、browser、save/load或replay。'],
  ['執行專項靜態audit和指定R15 research validator；逐項比較H733 failure identity。然後依現有索引優先接一個有充分來源、能加快可玩核心的不同事件family；繼續把研究草稿與runtime完成分開。', '下一步：從已索引題材比較最多3個來源完整family，優先必然作品紀錄與能按不同入坑時點形成選項／回響的團體或成員公開工作；候選不足便停，不硬湊。'],
]);
replace('TASKS.md', [
  ['History589/589/65/521/2/0', 'History589/589/65/522/2/0'],
  ['- [ ] 執行H734 static audit並存檔。', '- [x] H734 static audit 32/32 PASS；output/h734/static-audit-2026-11-24.json。'],
  ['- [ ] 執行node scripts/validate-r15-research.mjs；對比H733的433/654 PASS、221 FAIL失敗集合，更新差異檔與report。', '- [x] 指定R15 validator 433/654 PASS、221 FAIL、exit1；對H733 failure set新增0／清除0；差異與原始log已保存。'],
]);
replace('CODEX_HANDOFF.md', [
  ['History589/589/65/521/2/0', 'History589/589/65/522/2/0'],
  ['Playability151；History589/589/65/521/2/0', 'Playability151；History589/589/65/522/2/0'],
  ['本輪H734 static audit與R15 validator待跑。H733 baseline為433/654 PASS、221 FAIL，H119/H624/H347 PASS；R15報告需逐項ID對比，不可只看總數。output/h734/\' + 。', 'H734 static audit32/32 PASS。指定R15 433/654 PASS、221 FAIL、exit1；相對寫前H733失敗集合新增0／清除0，H119/H624/H347 PASS。詳見output/h734/。'],
]);
replace('DEBUG_HANDOFF.md', [
  ['History589/589/65/521/2/0', 'History589/589/65/522/2/0'],
  ['Static audit/R15 validator not yet run as of handoff authoring. After running, compare report identities with H733; expected baseline 433 PASS/221 FAIL is historical, not H734 result.', 'H734 static audit32/32 PASS。R15 433/654 PASS、221 FAIL；與H733 failure identities相同，新增0／清除0；R15 exit1由既存總庫錯誤造成。詳見output/h734/r15-diff-2026-11-24.json。'],
]);
replace('README.md', [
  ['History589/589/65/521/2/0', 'History589/589/65/522/2/0'],
  ['H734 audit及R15驗證結果稍後更新；目前不宣稱實玩或存檔驗證。', 'H734 static audit 32/32 PASS；R15 433/654 PASS、221 FAIL、對H733新增0／清除0（exit1為總庫既存失敗）；沒有實玩或存檔驗證。'],
]);
replace('SOURCE_INVENTORY.md', [
  ['central event仍research_only。\n- 詳細見', 'central event仍research_only。H734 static audit32/32 PASS；R15 433/654 PASS、221 FAIL，相對H733新增0／清除0。\n- 詳細見'],
]);
replace('RESEARCH_REPORT.md', [
  ['研究、靜態接線、實玩分開：H734具體驗證結果見PROGRESS.md及docs/qa/h734-ske-exclusive-report.md。', '研究、靜態接線、實玩分開：static audit32/32 PASS；R15研究驗證433/654 PASS、221 FAIL，相對H733新增0／清除0；runtime未實玩。詳見PROGRESS.md及docs/qa/h734-ske-exclusive-report.md。'],
]);

console.log('H734 final validation and handoff results recorded.');
