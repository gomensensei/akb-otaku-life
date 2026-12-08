import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h940', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h940-h877-trigger-window.mjs',
  'docs/research/akb-h877-trigger-window-h940.md',
  'docs/qa/h940-h877-trigger-window-static-acceptance.md',
  'output/h940/h877-trigger-window-h940.json',
];
const criterion = 'H940 statically traces frozen .120 and active .124 H877 invitation/postponement trigger gates, date window, one-shot 12% exposure order, selector priority, month cadence and separate world-log path (9/9 assertions). Calendar reachability claims are inferences only; no seed, demographic distribution or browser/runtime behavior was verified.';
const separatorPattern = /\r?\n---\r?\n/;

function replaceTop(name, expectedHeading, body) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  if (!original.startsWith(expectedHeading)) throw new Error(`${name}: unexpected current heading`);
  const separator = separatorPattern.exec(original);
  if (!separator) throw new Error(`${name}: historical section boundary missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const content = body.trimEnd().replace(/\r?\n/g, eol) + eol + eol + original.slice(separator.index).replace(/^\r?\n/, '');
  fs.writeFileSync(file, content, 'utf8');
}

function updateMatrix() {
  const original = fs.readFileSync(MATRIX_PATH);
  fs.mkdirSync(path.dirname(PREWRITE_PATH), { recursive: true });
  fs.writeFileSync(PREWRITE_PATH, original, { flag: 'wx' });
  const text = original.toString('utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const matrix = JSON.parse(text);
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H940 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-O'));
  if (!target) throw new Error('H877-O not found; H939 baseline mismatch');
  if (target.acceptance.some((row) => row.id === 'H877-P')) throw new Error('H877-P already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-P', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H939', `# 最新進度｜H940（2026-12-01：H877 event trigger window）

- H940 對凍結.120及active .124的H877選取路徑作9/9靜態斷言：11月邀請／延期日期、2005地域與接觸門檻、95日候選窗、第一個符合moment、seen先於12% exposure、工作高峰與pending優先次序、月tick日期、世界編年錄與玩家遭遇分流。
- 普通月tick推論只在每月15–25日出生日期落入11/15至11/25窗口；抽選中途callback另可查事件，不能把該範圍當完整觸發率。12%為遊戲設定，不是歷史觸及率。海外提示與2005地域gate有靜態條件落差，未核實當年海外網站覆蓋。
- 矩陣新增H877-P，feature187、H877 acceptance16。無runtime/frozen source、RNG、router、schema、存檔或依賴修改；沒有跑seed/browser/gameplay/build/tests/save-load/replay。H877仍runtime_code_wired_unverified、runtime_verified=false。見[H940研究](docs/research/akb-h877-trigger-window-h940.md)、[QA](docs/qa/h940-h877-trigger-window-static-acceptance.md)、[JSON](output/h940/h877-trigger-window-h940.json)。
- 下一入口H941：把可用日期、月tick及中途callback、pending遮擋、截止、選項與延期回聲排成角色可遭遇時間線；分清可真正作決定的延期／略過、只收起視窗及永久未觸發。
- 歷史內容基線不變：2005–2025 inventory21/21；2026公告投影至12/31作simulation假設、as-run未核；H865已知row下限918/1,413（65.0%），完整分母unknown、overall completion null.

## H939 已完成

- 8/8 UI source assertions；收起dialog只改presentation state，pending與時間鎖仍在，未證實遊戲內延期／略過。`);
replaceTop('PROGRESS.md', '# 最新進度｜H939', `# 最新進度｜H940（2026-12-01：H877 event trigger window）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H939以8/8靜態斷言接通pending至UI選項／command；對話框收起不是遊戲內延期。H877 runtime仍未驗收。
- **本輪新增：**H940追凍結.120及active .124的可遇見門檻、95日候選窗、期限、一次性曝光、候選排序、proposal優先序、月份日號與獨立world log；新增H877-P及研究／QA／JSON。沒有改frozen或active runtime、UI、schema、RNG、router、dependency或玩家資料。
- **實際驗證：**node scripts/audit-h940-h877-trigger-window.mjs --run：9/9 PASS_STATIC_TRIGGER_TRACE。證據來自source lines與固定字串；非parser或runtime結果。
- **日期推論：**普通月tick下生日月日15–25才會在邀請有效窗中檢查；ticket-result callback可能月中另查，故不報總機率。事件進seen後才抽12%，失敗不重抽；12%是模擬權重，不是史實曝光率。
- **條件差異：**H877提示文案有海外讀取分支，但2005 encounter gate要求日本居住；靜態不一致候選，不是當年海外可達性的歷史結論。
- **驗收界線：**未跑seed分布、遊戲、browser、typecheck、module resolution、Vitest、build、save/load或replay。世界timeline紀錄與玩家收到pending是兩條source路徑。
- **進度：**matrix 187 features、H877 acceptance16；H877仍runtime_code_wired_unverified、runtime_verified=false。內容基線仍2005–2025 inventory21/21、2026假設投影到12/31；H865已知row下限918/1,413（65.0%），完整分母unknown、overall completion null。
- **下一入口：**H941用source trace建立H877邀請／延期個人遭遇時間線，辨認玩家真正選項、dialog收起、截止失效、曝光落空與個人回憶回響；提出向前版本修正草案，不改凍結版及既有存檔。`);
replaceTop('TASKS.md', '# 最新任務｜H939', `# 最新任務｜H940｜H877可遇見與觸發窗口

- [x] 比對凍結.120及active .124的H877可遇見gate、新聞窗口及截止條件。
- [x] 追第一個可用moment、seen與12% exposure先後、pending／工作高峰優先序、生日月tick及獨立world log。
- [x] 將普通月tick日期窗口列為推論，保留中途ticket callback限制；不計整體觸發率。
- [x] 新增H940研究／QA／JSON與H877-P；matrix187 features、H877 acceptance16，runtime未驗證。
- [ ] 更新H940交接並封存postwrite manifest。
- [ ] 下一入口H941：按實際pending日期／選項／延期回響建立H877遭遇時間線，區分真實遊戲分支、UI收起與永久錯過。

---

# 歷史任務｜H939｜H877 pending-to-UI source route

- [x] 靜態追index mount、active UI、pending metadata、modal選項DOM與choose dispatch；8/8 PASS_STATIC_UI_TRACE。
- [x] 確認收起／cancel只隱藏UI，pending仍在且advance disabled；未視為遊戲內延期／略過。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H939', `# Latest handoff｜H940 H877 trigger-window static trace

- Artifacts: scripts/audit-h940-h877-trigger-window.mjs, docs/research/akb-h877-trigger-window-h940.md, docs/qa/h940-h877-trigger-window-static-acceptance.md, output/h940/h877-trigger-window-h940.json.
- Static trigger trace passed 9/9: H877 dates and close, frozen .120/active .124 reachability gates, 95-day window, sorted first-match search, seen-before-12% exposure, proposal/pending priority, month-day cadence, separate world-log path, overseas cue/gate mismatch.
- Ordinary monthly birthday-day 15–25 is a limited calendar inference; mid-month ticket callbacks can query selector. No overall trigger probability or seed behavior claimed. Exposure 12% is a game assumption, not a historical statistic.
- H877-P is static-only; feature count 187, H877 acceptance16, runtime_code_wired_unverified and runtime_verified=false.
- No runtime/frozen source, UI, schema, RNG, router, dependency, save or player data changed. No seed/game/browser/typecheck/build/test/save/load/replay ran.
- Next H941: trace the concrete invite/postponement decision timeline, genuine in-game choices, UI-only collapse, expiry/miss paths and memory echo; propose a forward-only repair that preserves old saves.
- Content baseline unchanged: 2005–2025 inventory21/21; 2026 announcement projection through Dec 31 is a simulation assumption, actual as-run unknown; H865 known-row floor 918/1,413 (65.0%), full denominator unknown and overall completion null.

## H939 archive

- UI source trace 8/8; closing the modal leaves pending state and disables time advance. No browser acceptance.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H939', `# 最新DEBUG／驗收交接｜H940 H877 trigger-window static trace

- H940 runner／研究／QA／JSON：9/9 PASS_STATIC_TRIGGER_TRACE。
- 凍結.120及active .124共用的關鍵行為：日本／年齡／接觸gate，95日窗口，按日期首個符合moment，先標seen再抽12%，抽失不重試；proposal受工作高峰與既有pending遮擋。
- 11/15至11/25普通月tick可遇窗口只限生日月日15–25之推論；ticket callback可月中再查。未模擬seed或人口分布。
- H877海外文字分支與2005地域gate靜態不一致；沒有證明當年網站實際海外可達。
- H877-P static-only；matrix187 features／H877 acceptance16；runtime_code_wired_unverified／runtime_verified=false。
- 下一入口H941：按來源整理邀請、延期、選項、截止、收起dialog與memory echo時序，再提舊存檔相容的forward-only方案。
- 未跑browser、gameplay、typecheck、module resolution、Vitest、build、save/load或replay；未改任何runtime/frozen source。`);
process.stdout.write(`H940 handoffs and matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
