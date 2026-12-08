import fs from 'node:fs';
import path from 'node:path';

const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s, 'utf8');
const json = (p) => JSON.parse(read(p));
const staticReport = json('output/h736/static-audit-2026-11-24.json');
const r15 = json('output/h736/research-validation-final.json');
const r15Base = json('output/h735/pre-r15-2026-11-24/research-validation.json');
const diff = json('output/h736/r15-diff-2026-11-24.json');
const firstRun = json('output/h736/r15-first-run/research-validation.json');
if (staticReport.passed !== 28 || staticReport.failed !== 0) throw new Error('H736 static audit is not 28/28 PASS.');
if (r15.passed !== 433 || r15.failed !== 221 || diff.new_failures.length !== 0 || diff.cleared_failures.length !== 0) throw new Error('H736 R15 final counts or baseline failure set differ from expectation.');
if (firstRun.passed !== 432 || firstRun.failed !== 222) throw new Error('H736 first-run evidence is missing or unexpected.');

const manifestPath = 'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h736.json';
const manifest = json(manifestPath);
manifest.verification = {
  static_audit: { path: 'output/h736/static-audit-2026-11-24.json', passed: 28, failed: 0, runtime_verified: false },
  research_validator_first_run: { path: 'output/h736/r15-first-run/research-validation.json', passed: firstRun.passed, failed: firstRun.failed, only_new_failure: 'R15 top-level summary counters were stale by one history row before summary refresh' },
  research_validator_rerun: { path: 'output/h736/research-validation-final.json', passed: r15.passed, failed: r15.failed, baseline: 'H735 pre-R15', new_failures: diff.new_failures.length, cleared_failures: diff.cleared_failures.length, unchanged_failures: diff.unchanged_failure_count, exit_code: 1 },
  no_gameplay_or_compatibility_runtime_checks: true,
};
write(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const firstRunSummary = {
  baseline: { passed: r15Base.passed, failed: r15Base.failed },
  first_run: { passed: firstRun.passed, failed: firstRun.failed },
  only_new_check: 'R15 top-level summary counters match the current source and member indexes',
  cause: 'The R15 output summary still described 590 history rows while the H736 matrix contained 591; the validator refreshed the summary before the rerun.',
  note: 'The first-run JSON was preserved. Its original stdout was not redirected to a file.',
};
fs.mkdirSync('output/h736/r15-first-run', { recursive: true });
write('output/h736/r15-first-run/summary.json', `${JSON.stringify(firstRunSummary, null, 2)}\n`);

write('docs/qa/h736-report.md', `# H736 QA｜2010アピールコメント公告遭遇\n\n## 結果\n\n- **Static audit：${staticReport.passed}/${staticReport.passed + staticReport.failed} PASS**，見output/h736/static-audit-2026-11-24.json。\n- **R15首跑：${firstRun.passed}/${firstRun.passed + firstRun.failed} PASS、${firstRun.failed} FAIL。** 唯一新增檢查為摘要仍記591列前的590列；首跑JSON見output/h736/r15-first-run/research-validation.json。首跑原始stdout未另存。\n- **R15重跑：${r15.passed}/${r15.passed + r15.failed} PASS、${r15.failed} FAIL、exit code 1。** 與H735跑前基線完全相同：新增${diff.new_failures.length}、清除${diff.cleared_failures.length}；221項仍為既有全庫失敗。最終逐項比較見output/h736/r15-diff-2026-11-24.json。\n- R15只檢查研究索引／凍結完整性，不是遊戲或browser驗收。\n- **TypeScript、build、tests、browser、gameplay、save/load、舊save及replay：未執行。** runtime_verified仍為0。\n\n## 靜態驗收涵蓋\n\n1. .85 engine/life SHA凍結；.86 active version保留.85 dispatcher和舊版aliases。\n2. Schema仍為1；靜態核對save allowlist，沒有載入存檔。\n3. 四位姓名、2010-05-19日期、1MB串流、無3MB／下載均對照官方頁。\n4. 「SKE48チームK 米沢 瑠美」照原頁保留，未解且未正規化。\n5. 免費觀看描述和月額會員路徑分開；不推定總成本、境外播放或投票資格。\n6. 三個玩家回應只記讀取、條件整理或保存；沒有影片逐字稿、播放成功或實名成員回應。\n7. Playable153；History591/591/67/522/2/0。Central group event remains research_only。\n`);

function replaceLatestTop(file, heading, body) {
  const old = read(file);
  const marker = old.indexOf('\n---\n');
  const history = marker >= 0 ? old.slice(marker) : '\n';
  write(file, `${heading}\n\n${body.trim()}\n${history}`);
}
replaceLatestTop('README.md', '# 最新版本｜H736 active growth-0.86', `H736新增2010年5月19日官方「アピールコメント」四人名單與1MB串流條件的可略過讀報遭遇。公告原文的米沢瑠美隊伍標記仍未解；未補寫影片台詞，也不記錄玩家已觀看。\n\n玩家可以讀名單、查看登記與串流限制，或只保存日期；學生、輪班者、工作者、家庭與海外地域只改變虛構玩家提示。頁面稱列示方式可免費觀看，但其中有月額會員路徑，不能推成所有方式完全零成本或境外一定可用。\n\nActive .86／moments v75／members v43／schema 1；凍結.85並保留舊版路由。H736新增1 moment、3 responses；Playable153；History591/591/67/522/2/0。靜態audit 28/28 PASS；R15重跑433/654 PASS、221 FAIL，對照H735新增0／清除0；runtime verified 0，遊戲及存檔未驗。\n\n來源與驗收見[H736研究](docs/research/akb-2010-election-appeal-runtime-h736.md)、[QA](docs/qa/h736-report.md)、[來源索引](SOURCE_INVENTORY.md)、[PROGRESS](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。`);
replaceLatestTop('PROGRESS.md', '# H736 最新進度｜2010「アピールコメント」配信名單互動', `## 基線 → 本輪新增 → 實際驗證 → 下一個入口\n\nH735基線：active .85／moments v74／members v43、Playable152、History590/590/66/522/2/0、已知人年1,331、參考下界526、剩餘slot1,689、member-year reserve18/50、完整分母unknown → 比較官方每日名單、H735近期專輯榜及Anime Expo三個既有題材；選一則只有四人名單與串流條件、沒有可引述個人台詞的題材 → 重用S1393/C1400及一個group event，新增1 runtime moment、3個免費response，不新增中央史料或人年 → 凍結.85後升至.86、moments v75、Playable153、History591/591/67/522/2/0 → H736 static audit 28/28 PASS；R15首跑432/654（唯一新增項為summary落後一列，首跑JSON保存），更新summary後重跑433/654 PASS、221 FAIL，與H735基線新增0／清除0 → runtime未實玩；下一入口用既有來源索引挑不同年段／題型的可玩候選。\n\n## 已完成\n\n- 直接重開[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5599)，核對2010-05-19日期、四名列名、三種觀看登記路徑及1MB串流／無3MB／無下載。\n- 原頁「SKE48チームK 米沢 瑠美」保留原字，不視為已核實隊伍或身份；不補寫影片內容。\n- 加入讀名單、核對條件、存日期和略過；只記虛構玩家興趣、時間與記憶。境外接觸、帳號、裝置、總成本和播放仍unknown。\n- 凍結.85引擎與life並保存SHA；schema1，舊版路由保留。Central event仍research_only；成員及人年數不變。\n\n## 未完成／缺漏\n\n- 本功能只有靜態接線；TypeScript/build/tests/browser/gameplay/save/load/replay均未驗，runtime verified 0。\n- R15仍有221項既有全庫失敗；本輪新增0、清除0。\n- 完整成員人年分母unknown；reserve18 families／50 assignment leads不變。\n\n## 下一步\n\n繼續按既有來源索引挑一個不同年份或題型的短遭遇；優先補個人工作／公開作品或新飯接觸路線，不因追數量捏造人年內容。`);
replaceLatestTop('TASKS.md', '# 最新任務狀態 H736', `- [x] 重開官方2010-05-19每日名單；四人名字、登記方式、1MB串流及無下載限制已核。\n- [x] 比較三個已索引候選，選擇與專輯榜／海外遠征不同型態的配信名單事件。\n- [x] 凍結.85 engine/life，升級.86，schema維持1並增加.85舊版dispatcher。\n- [x] 建立v75 moment及3個免費response；不捏造影片台詞／觀看結果，不更正未解的隊伍標記。\n- [x] Playable153、History591/591/67/522/2/0；成員、人年、central source/claim/event rows及credits新增0。\n- [x] H736靜態audit 28/28 PASS。\n- [x] 指定R15首跑432/654、summary更新後重跑433/654 PASS、221 FAIL；對照H735新增0／清除0，首跑及重跑JSON保存。\n- [x] 沒有執行編譯、build、tests、browser、gameplay、save/load或replay；runtime verified 0。\n- [ ] 比較既有索引最多3個不同年份／題型候選並續做下一切片。`);
replaceLatestTop('CODEX_HANDOFF.md', '# 最新交接 H736｜growth-0.86：每日配信名單與串流條件', `- Active .86／moments v75／members v43／schema1；凍結.85於src/sim/engine-v85.ts、src/sim/akb-life-v85.ts，SHA見output/h736/frozen-v85-sha256.json；寫前備份見output/h736/prewrite-2026-11-24/manifest.json。\n- Moment akb-2010-election-appeal-roster-and-streaming-conditions重用S1393/C1400與central group event。四名列名、1MB streaming／no download、列示登記路徑直接核對；米沢隊伍標籤照原頁保留未解。無逐字稿、播放證據或投票資格。\n- 新增1 moment／3 response；Playable153、History591/591/67/522/2/0；member-year 1,331／526／1,689及reserve18/50不變；完整分母unknown。\n- Static audit28/28 PASS。R15首跑432/654（只有summary落後矩陣一列），更新summary後重跑433/654 PASS、221 FAIL，與H735 baseline新增0／清除0。\n- 沒有編譯、測試、browser、gameplay、save/load、舊save或replay證據；central event仍research_only。\n- Detail: docs/research/akb-2010-election-appeal-runtime-h736.md、docs/qa/h736-report.md、data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h736.json。\n\n## 下一入口\n\n按既有索引挑不同年段／題型，繼續增加可免費選擇、可略過的新飯入口和有條件的個人記憶。`);
replaceLatestTop('DEBUG_HANDOFF.md', '# 最新Debug交接 H736｜growth-0.86', `- .85凍結於src/sim/engine-v85.ts、src/sim/akb-life-v85.ts；SHA見output/h736/frozen-v85-sha256.json。Active .86／moments v75／members v43／schema1。\n- Moment id akb-2010-election-appeal-roster-and-streaming-conditions; response IDs election-appeal-roster-read, election-appeal-access-check, election-appeal-save-date; source/claim/event S1393/C1400/akb-2010-election-appeal-comment-distribution-2010-05-19。\n- .85 dispatcher in create/resources/choiceReason/command; schema1 allowlist and aliases statically checked.\n- Static audit28/28 PASS. R15 final433/654 PASS,221 preexisting FAIL,new0/cleared0 vs H735. First run summary-only stale failure recorded.\n- No compile/build/tests/browser/gameplay/save-load/replay. Runtime and compatibility remain unverified.\n`);

console.log('H736 final validation evidence and handoff updated.');
