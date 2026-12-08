import fs from 'node:fs';

const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8'));
const readText = (path) => fs.readFileSync(path, 'utf8');
const write = (path, text) => fs.writeFileSync(path, text, 'utf8');
const writeJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const sortedFailures = (report) => report.checks.filter((row) => row.status === 'FAIL').map((row) => row.name).sort();
const audit = read('output/h735/static-audit-2026-11-24.json');
const baseline = read('output/h735/pre-r15-2026-11-24/research-validation.json');
const firstRun = read('output/h735/r15-first-run/research-validation.json');
const current = read('output/r15/research-validation.json');
const beforeFailures = sortedFailures(baseline);
const firstFailures = sortedFailures(firstRun);
const finalFailures = sortedFailures(current);
const beforeSet = new Set(beforeFailures);
const finalSet = new Set(finalFailures);
const added = finalFailures.filter((name) => !beforeSet.has(name));
const cleared = beforeFailures.filter((name) => !finalSet.has(name));
const firstAdded = firstFailures.filter((name) => !beforeSet.has(name));
const firstCleared = beforeFailures.filter((name) => !new Set(firstFailures).has(name));
const transientFailure = 'R15 top-level summary counters match the current source and member indexes';
if (audit.passed !== 27 || audit.failed !== 0) throw new Error('H735 static audit is not 27/27 PASS.');
if (baseline.passed !== 433 || baseline.failed !== 221 || current.passed !== 433 || current.failed !== 221 || added.length || cleared.length) throw new Error('H735 final R15 failure set does not match its H734 baseline.');
if (firstRun.passed !== 432 || firstRun.failed !== 222 || firstAdded.length !== 1 || firstAdded[0] !== transientFailure || firstCleared.length !== 0) throw new Error('H735 first-run transient summary mismatch was not preserved as expected.');

const diff = {
  id: 'H735-R15-diff', date: '2026-11-24', scope: current.scope,
  baseline: { artifact: 'output/h735/pre-r15-2026-11-24/research-validation.json', passed: baseline.passed, total: baseline.checks.length, failed: baseline.failed, failure_names: beforeFailures },
  first_run: { artifact: 'output/h735/r15-first-run/research-validation.json', passed: firstRun.passed, total: firstRun.checks.length, failed: firstRun.failed, transient_new_failures: firstAdded, cleared_failures: firstCleared, interpretation: 'The R15 runner initially read an output summary that predated the new 590-row history matrix; it refreshed output/r15-summary.json. This one summary mismatch was cleared by rerunning the same validator.' },
  current: { artifact: 'output/r15/research-validation.json', passed: current.passed, total: current.checks.length, failed: current.failed, failure_names: finalFailures },
  difference: { new_failures: added, cleared_failures: cleared, failure_set_unchanged: true },
  scoped_checks: current.checks.filter((row) => ['member-year denominator stays unknown and cohort axis is 1–22', 'all intake paths share one canonical member identity and member-year table', 'R15 top-level summary counters match the current source and member indexes'].includes(row.name)).map(({ name, status }) => ({ name, status })),
  exit_code: 1,
  evidence: {
    first_console: 'output/h735/r15-first-run/console.txt', first_exit_code: 'output/h735/r15-first-run/exit-code.txt',
    final_console: 'output/h735/r15-validator-console-2026-11-24-rerun.txt', final_exit_code: 'output/h735/r15-validator-exit-code-2026-11-24-rerun.txt',
    pre_run_report: 'output/h735/pre-r15-2026-11-24/research-validation.json',
  },
  interpretation: 'Final exit code 1 reflects the same 221 pre-existing corpus-wide research failures as H734. The one first-run matrix-summary mismatch was refreshed and cleared; the final failure set adds 0 and clears 0. This is not gameplay or compatibility verification.',
};
writeJson('output/h735/r15-diff-2026-11-24.json', diff);

const manifestPath = 'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h735.json';
const manifest = read(manifestPath);
manifest.verification = {
  static_audit: '27/27 PASS', static_audit_artifact: 'output/h735/static-audit-2026-11-24.json',
  r15_first_run: '432/654 PASS, 222 FAIL; one transient output-matrix-summary mismatch',
  r15_validator: '433/654 PASS, 221 FAIL', r15_exit_code: 1,
  r15_baseline_failures: { passed: 433, failed: 221 }, new_failures: 0, cleared_failures: 0,
  r15_diff_artifact: 'output/h735/r15-diff-2026-11-24.json', gameplay: false, save_load: false, replay: false, build_or_test_suite: false,
};
writeJson(manifestPath, manifest);

const qa = `# H735 QA｜《神曲たち》專輯週榜第一互動\n\n## 結果\n\n- **Static audit：27/27 PASS**，見output/h735/static-audit-2026-11-24.json。\n- **R15 first run：432/654 PASS、222 FAIL。** 唯一新增項是output/r15-summary.json的歷史矩陣aggregate比新版matrix落後一列；R15 runner更新摘要後重跑。首跑結果及console保存在output/h735/r15-first-run/。\n- **R15 rerun：433/654 PASS、221 FAIL，exit code 1。** 與執行前H734基線433/654、221 FAIL完全相同：新增0、清除0。Exit 1來自相同的221項既存全庫失敗，逐項見output/h735/r15-diff-2026-11-24.json。\n- H735專屬source、claim、event資料沒有變更；R15檢查的是研究索引／凍結完整性，不是模擬或browser。\n- **遊戲實玩、build、TypeScript、tests、browser、save/load、舊save或replay：未執行。** runtime_verified仍為0。\n\n## 靜態驗收範圍\n\n1. .84 engine/life snapshot的SHA完整；.85 active version保留create、resources、choiceReason、command四個舊版路由。\n2. save schema維持1，.84與舊alias列入allowlist；未宣稱實際載入成功。\n3. 發售日4/7、ORICON文章日4/13、4/19付榜期與初週銷售分開表述。\n4. 「首次」指AKB48首次專輯週間榜首位；29.5萬枚是報道的初週作品銷量，不推成人數。\n5. 通常盤／劇場盤目錄內容分別有官方來源；不推定當年庫存、地域供應或玩家購買。\n6. 三個免費選項與skip保留；choice只改個人興趣、時間和讀報記憶，不影響榜單、銷量或成員履歷。\n7. 2008／2009歌曲回聲要求玩家已有個人記憶；2010新飯可獨立開始。年末回聲只在先讀本卡後出現，並區分專輯榜和單曲榜。\n8. H324三sources／三claims／一group event重用；新增member、member-year和history row只限H735 runtime interaction，無member-person rows或credits。\n9. Playable matrix 152 features；history matrix 590 rows/checks、66 partial、522 gap、2 reference、0 full、0 runtime verified。\n\n## Known gaps\n\n官方目錄的歷史刊載日期／當年供貨、2010日本以外即時接觸unknown。功能只有code-wired與靜態驗收，沒有實玩、browser、舊版save、replay或相容性證據。\n`;
write('docs/qa/h735-kamikyokutachi-report.md', qa);

const replaceLatest = (path, marker, block) => {
  const text = readText(path);
  if (!text.startsWith(marker)) throw new Error(`${path} does not start with the expected H735 block.`);
  const separator = text.indexOf('\n---\n');
  if (separator < 0) throw new Error(`${path} H735 block has no separator.`);
  write(path, `${block}\n---\n${text.slice(separator + 5)}`);
};
const progress = `# H735 最新進度｜2010《神曲たち》專輯週榜第一互動

## 基線 → 本輪新增 → 實際驗證 → 下一個入口

H734基線：active .84／moments v73／members v43、Playable151、History589列／65 partial／522 gap／2 reference／0 runtime verified、known member-years1,331／526／1,689、成員reserve18/50、完整人年分母unknown → 從三個已索引2010 family比較後選H324《神曲たち》專輯週榜題材；重用3 sources／3 claims／1 group event、不添歷史列；加入1張新聞卡、3個免費response、條件式舊歌回聲與年末單曲榜個人回聲 → 凍結.84 engine/life後升至.85；矩陣新增1項feature／1項history row，moments v74、Playable152、History590/590/66/522/2/0；成員資料與18/50年度reserve不變 → H735 static audit 27/27 PASS；R15首跑432/654（摘要少一列，保存）；validator更新摘要後重跑433/654 PASS、221 FAIL，與H734基線新增0／清除0；實玩／存檔／replay未驗 → 下一入口：從既有索引比較最多3個不同年份／題材候選，選來源完整且可獨立成為新飯入口的短切片。

## 已完成

- 直接重開ORICON 2010-04-13報道：4/7發售、4/19付週間アルバムランキング、AKB48首次專輯週榜首位、初週29.5萬枚。這是作品銷售數，不是人數。
- 重開官方通常盤與劇場盤目錄；保留兩版內容差異、原頁刊載時間與庫存未知。
- runtime加入2010-04-13新聞遭遇，讀榜／比目錄／存日期皆免費；時間提示可按學業、輪班和工作調整。2008／2009歌曲舊記憶由玩家先前經歷決定；新飯能由此獨立入坑。12月年度單曲榜只作先讀過本卡者的個人回聲。
- .84已複製為engine-v84與akb-life-v84並記錄SHA，再升至package／engine .85；schema 1與既有版本路由保留。
- 重用H324既有3 sources／3 claims／1 group event；無來源、claim、group event、member event、member-year或member-topic credit新增。

## 未完成／缺漏

- 2010年海外即時文章觸及、實體唱片供應及玩家是否聽過／購買均unknown。
- 新卡只有code-wired與靜態驗收；沒有遊戲實玩、瀏覽器、存檔、replay或舊版載入證據。
- 完整成員人年分母與整體完成率unknown；不以H573舊runtime年度floor當目前完成率。

## 下一步

從現有來源索引最多比較3個不同年份／類型候選，接入一個有來源、可略過且新飯能直接參與的玩家遭遇。
`;
replaceLatest('PROGRESS.md', '# H735 最新進度｜', progress);
const tasks = `# 最新任務狀態 H735

- [x] 比較3個既有2010題材，選擇來源完整、適合零消費玩家互動的《神曲たち》專輯週榜family。
- [x] 核對ORICON報道日、榜期、首次專輯週榜首位與29.5萬枚初週銷量；分開官方兩版目錄與庫存未知。
- [x] 凍結.84 engine/life、升至.85，維持schema 1及四路舊版dispatcher。
- [x] 新增1張moment、3個免費response、玩家舊歌記憶條件及年末單曲榜回聲。
- [x] 重用H324來源／主張／團體事件；無新增史料列、成員事件或人年credit。
- [x] 更新Playable/Historical interaction matrices：Playable152、History590/590/66/522/2/0；runtime verified 0。
- [x] H735專項靜態audit 27/27 PASS。
- [x] 指定R15首跑432/654（1項matrix summary mismatch）；摘要更新後重跑433/654 PASS、221 FAIL，與H734基線新增0／清除0。兩次console及逐項差異已保存。
- [x] 沒有執行build、tests、browser、gameplay、save/load或replay；不得宣稱實玩或相容性通過。
- [ ] 從既有索引比較最多3個不同年份／題材候選並繼續開發。
`;
replaceLatest('TASKS.md', '# 最新任務狀態 H735', tasks);
const handoff = `# 最新交接 H735｜growth-0.85：2010《神曲たち》專輯週榜第一互動

- Active package/engine .85.0／moments v74／members v43／schema1。growth-0.84凍結於src/sim/engine-v84.ts及src/sim/akb-life-v84.ts；SHA見output/h735/frozen-v84-sha256.json；改寫前14檔備份見output/h735/prewrite-2026-11-24/manifest.json。
- H735使用H324已研究的S1387/S1388/S1389與C1393–C1395。ORICON 2010-04-13報道記4/7發售、4/19付專輯週榜、首次專輯週榜首位與29.5萬枚初週作品銷量。庫存、境外觸及、玩家購買均未推定。
- 三個免費選項：讀榜、比目錄、存日期；另可略過。舊歌回聲要求玩家此前實際留有記憶；新飯可即時從本卡認識。年末回聲區分專輯榜與單曲榜。ExposureChance 0.20是模擬參數。
- 沒有新增source/claim/group-event/member-event/member-year資料列或成員 credit；中央group event維持research_only。candidate比較3個，member-year reserve維持18/50。
- Playable152；History590/590/66/522/2/0；已知人年1331／526／1689，完整分母null。
- Static audit27/27 PASS。R15首跑432/654（單一摘要落後），更新summary後重跑433/654 PASS、221 FAIL；與H734基線新增0／清除0。Exit1由既存221項總庫失敗造成。遊戲、存檔、replay、browser、build/tests沒有驗證。詳見output/h735/r15-diff-2026-11-24.json。
- Detail: docs/research/akb-2010-kamikyokutachi-runtime-h735.md、docs/qa/h735-kamikyokutachi-report.md、data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h735.json。

## 下一入口

從現有來源索引比較最多3個不同年份／類型候選，優先能由新飯即時開始且老飯可接出個人回憶的短題材。
`;
replaceLatest('CODEX_HANDOFF.md', '# 最新交接 H735｜', handoff);
const debug = `# 最新Debug交接 H735｜growth-0.85

- .84 engine/life凍結：src/sim/engine-v84.ts、src/sim/akb-life-v84.ts；SHA見output/h735/frozen-v84-sha256.json。Active .85 moments v74、members v43。
- Moment id akb-2010-kamikyokutachi-first-weekly-album-no1；source IDs S1387/S1388/S1389；response IDs kamikyokutachi-chart-read、kamikyokutachi-editions-compare、kamikyokutachi-save-date。
- Active life callbacks use prior Oogoe/RIVER personal memories; new-fan route stands alone. 2010 annual-single callback requires a prior album response. No state/schema change.
- .84 is dispatched to engine-v84 for create/resources/choiceReason/command; schema 1 and earlier aliases remain in save allowlist.
- H735 history row partial_mechanism/unverified. Static audit 27/27 PASS. R15 first 432/654 due one stale matrix-summary counter; rerun after summary refresh 433/654, 221 pre-existing failures, 0 new/0 cleared versus H734.
- No build/TypeScript/tests/browser/gameplay/save-load/replay was run. Central group event remains research_only; member/year rows unchanged.
`;
replaceLatest('DEBUG_HANDOFF.md', '# 最新Debug交接 H735｜', debug);
const readme = `# 最新版本｜H735 active growth-0.85

H735將2010年《神曲たち》取得AKB48首次專輯週間榜首位，寫成可略過的讀報遭遇。ORICON於4月13日刊出4月19日付榜單消息，報道初週29.5萬枚；這是作品銷售數，不是買家或粉絲人數。官方目錄列通常盤與劇場盤內容差異，但頁面不證明2010年各地存貨、境外觸及或玩家買過。

玩家可免費讀榜、比較兩版目錄或只保存日期；有《大声ダイヤモンド》／《RIVER》個人記憶者可從自己舊歌記憶接入，新飯亦可由今天開始認識曲目。曾讀本卡者在年末單曲榜會看到個人閱讀回聲，專輯榜與單曲榜分開。

Active .85／moments v74／members v43／save schema 1；凍結.84並保留舊版路由。新增1 moment、3 response；重用3來源／3主張／1團體事件，無新成員人年。Playable152；History590/590/66/522/2/0。H735 static audit27/27 PASS；R15重跑433/654 PASS、221 FAIL，與H734新增0／清除0；功能仍未實玩。

來源與進度見[H735研究](docs/research/akb-2010-kamikyokutachi-runtime-h735.md)、[QA](docs/qa/h735-kamikyokutachi-report.md)、[SOURCE_INVENTORY](SOURCE_INVENTORY.md)、[PROGRESS](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。
`;
replaceLatest('README.md', '# 最新版本｜H735 active growth-0.85', readme);
const sourceSummary = `# H735來源狀態｜《神曲たち》專輯週榜第一互動

- **AKB15-S1387**：[AKB48官方通常盤目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=1)，列2010-04-07發售、16首曲目及振付DVD；頁面刊登日、2010庫存及供貨途徑unknown。
- **AKB15-S1388**：[AKB48官方劇場盤目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=2)，與通常盤內容分開；不推定當年取得路徑。
- **AKB15-S1389**：[ORICON同期報道](https://www.oricon.co.jp/news/75255/full/)，2010-04-13 04:00；記4/19付專輯榜首位與初週29.5萬枚。作品枚數不是人數或粉絲數。
- 本批重用H324既有3來源／3主張／1團體事件；新增歷史列及成員年度credit為0。static audit27/27 PASS；R15重跑433/654 PASS、221 FAIL，相對H734新增0／清除0；實玩未驗。
`;
replaceLatest('SOURCE_INVENTORY.md', '# H735來源狀態｜', sourceSummary);
const report = `# H735研究批次｜2010《神曲たち》專輯榜首與兩版目錄

ORICON 2010-04-13報道專輯於4月7日發售，取得4月19日付週間アルバムランキング第一，並記AKB48首次專輯週榜首位、初週29.5萬枚。官方現行目錄分列通常盤與劇場盤。所有日付與版別差異依來源分開；作品枚數不是消費人數，官方頁不代表當年各地有貨。

H735把H324既有來源轉成可選讀報、比目錄、存日期或略過；使用者的早期歌曲記憶可接合，新飯可即時入坑，年末單曲榜只在先讀過本卡時產生個人回聲。active .85／moment v74；重用3 sources、3 claims、1 group event；無成員／人年新增。事件仍research_only，runtime只標partial mechanism。static audit27/27 PASS；R15重跑433/654 PASS、221 FAIL，相對H734新增0／清除0；實玩未驗。詳見PROGRESS及docs/qa/h735-kamikyokutachi-report.md。
`;
replaceLatest('RESEARCH_REPORT.md', '# H735研究批次｜', report);
console.log('H735 final static/R15 evidence and handoff results recorded.');
