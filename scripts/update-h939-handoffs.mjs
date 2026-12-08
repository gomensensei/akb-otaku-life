import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h939', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h939-h877-ui-source-route.mjs',
  'docs/research/akb-h877-ui-source-route-h939.md',
  'docs/qa/h939-h877-ui-source-static-acceptance.md',
  'output/h939/h877-ui-source-route-h939.json',
];
const criterion = 'H939 statically traces active H877 akb_news pending metadata through the modal, choice button ID, click-to-choose dispatch, and close/reopen controls. Closing the dialog leaves pending state and disables time advance. This is source evidence only; browser, runtime, compile, save/load and replay remain unverified.';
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
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H939 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-N'));
  if (!target) throw new Error('H877-N not found; H938 baseline mismatch');
  if (target.acceptance.some((row) => row.id === 'H877-O')) throw new Error('H877-O already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-O', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H938', `# 最新進度｜H939（2026-12-01：H877 UI source route）

- H939 靜態追蹤 active H877 pending metadata 經 game decision dialog、來源／資源 details、選項 DOM、data-choice click到 engine command；8/8 assertions PASS。
- 「先看看生活」／dialog cancel 只收起對話框；pending仍存在，月／下一步按鈕停用，不能當成遊戲內延期或略過。H877仍 runtime_code_wired_unverified、runtime_verified=false。
- 矩陣新增H877-O，feature187、H877 acceptance15。沒有改source/CSS/存檔／schema/RNG或依賴，沒有跑browser或gameplay。見[H939研究](docs/research/akb-h877-ui-source-route-h939.md)、[QA](docs/qa/h939-h877-ui-source-static-acceptance.md)、[JSON](output/h939/h877-ui-source-route-h939.json)。
- 下一入口H940：唯讀追蹤 active/.120 nextAkbPending如何選出事件、套用可遇見條件及exposureChance；分清靜態可能性與指定seed實際觸發。
- 歷史內容基線不變：2005–2025 inventory21/21；2026公告投影至12/31作simulation假設、as-run未核；H865已知row下限918/1,413（65.0%），完整分母unknown、overall completion null。

## H938 已完成

- 7/7 action／FanMemory／save source assertions；H877 generic note會加hidden interest 2。存檔與replay只確認code shape，未實際往返。`);
replaceTop('PROGRESS.md', '# 最新進度｜H938', `# 最新進度｜H939（2026-12-01：H877 UI source route）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H938 7/7靜態追蹤已接起moment→choice→handler→memory→save/replay source shape，未執行save/load。H877 runtime未驗收。
- **本輪新增：**加入H939 UI source scanner、研究／QA／JSON及H877-O；沒有改active/frozen runtime source、UI/CSS、schema、RNG、router、dependency或玩家資料。
- **實際驗證：**node scripts/audit-h939-h877-ui-source-route.mjs --run：8/8 PASS_STATIC_UI_TRACE；靜態證據涵蓋HTML入口、active UI import、AKB pending metadata、dialog與source/resource disclosure、choice click dispatch及收起／重開。
- **重要界線：**收起dialog只改presentation state，pending未解除，advance controls仍disabled；不是遊戲內延期／略過選項。這只由source code判斷，未在browser點擊確認。
- **驗收界線：**沒有跑browser、DOM/a11y、responsive、gameplay、semantic/typecheck、module resolution、Vitest、build、save/load或replay。UI visible source path不等於H877 runtime reachable。
- **進度：**matrix 187 features、H877 acceptance15。H877仍runtime_code_wired_unverified、runtime_verified=false。年度題材覆蓋分母與既有H865比例不受本輪影響。
- **整體歷史基線：**2005–2025 inventory21/21；2026公告行程投影到12/31供simulation視作完成、as-run unknown；H865 known-row下限918/1,413（65.0%），完整分母unknown，overall completion null。
- **下一入口：**H940唯讀追蹤active及凍結.120 nextAkbPending對moment選取、eligibility及exposureChance的程式路徑；不宣稱指定seed必遇到H877。`);
replaceTop('TASKS.md', '# 最新任務｜H938', `# 最新任務｜H939｜H877 pending-to-UI source route

- [x] 靜態追index.html mount與active simulation UI import。
- [x] 追AKB pending metadata、dialog內容／來源／資源說明、choice IDs及點擊後choose dispatch。
- [x] 核對dialog收起／重開只改UI狀態；pending仍存在且time-advance按鈕disabled。
- [x] 新增H939 runner、研究／QA／JSON與H877-O；matrix187 features、H877 acceptance15，runtime未驗證。
- [x] 更新進度／handoff；建立prewrite matrix及H939 postwrite manifest。
- [ ] 下一入口H940：唯讀檢查active與.120 nextAkbPending選取條件、期限、地域與exposureChance如何作用於H877 moment。

---

# 歷史任務｜H938｜H877 action／memory／save trace

- [x] 靜態追moment、choice、react handler、FanMemory、command log與save checkpoint/replay code shape；7/7 PASS_STATIC_TRACE。
- [x] H877 matrix新增static-only H877-N，matrix187 features、acceptance14；H877 runtime仍未驗證。
- [x] 沒有改runtime、frozen source、schema、RNG、router、dependency或玩家資料；沒有跑save/load/replay。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H938', `# Latest handoff｜H939 H877 pending-to-UI source route

- H939 artifacts: scripts/audit-h939-h877-ui-source-route.mjs, docs/research/akb-h877-ui-source-route-h939.md, docs/qa/h939-h877-ui-source-static-acceptance.md, output/h939/h877-ui-source-route-h939.json.
- Static UI source trace passed 8/8 assertions: index mount -> active UI/engine -> AKB pending metadata -> dialog -> escaped choice ID -> choose command.
- Closing/canceling the dialog changes only decisionOpen; pending remains and time advance controls stay disabled. This is not an in-world postpone/skip action.
- H877 acceptance H877-O is static-only; 187 features, 15 H877 criteria, runtime_code_wired_unverified and runtime_verified=false.
- No source/CSS/runtime/schema/RNG/router/dependency/player save changed; no browser, gameplay, save/load, replay, build or tests ran.
- Next entry H940: trace the .120 and active nextAkbPending event-selection path, eligibility and exposure gates without claiming a particular seed will encounter H877.
- Historical content baseline unchanged: 2005–2025 inventory21/21; 2026 announcement projection through Dec 31 is a simulation assumption, actual as-run unknown; H865 known-row floor 918/1,413 (65.0%), full denominator unknown and overall completion null.

## H938 archive

- H938 traced choice action to event-keyed FanMemory, command log and save/replay source shape; 7/7 static assertions. No encode/decode or replay was executed.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H938', `# 最新DEBUG／驗收交接｜H939 H877 pending-to-UI static trace

- H939 runner、研究／QA／JSON：8/8 PASS_STATIC_UI_TRACE。
- H877 pending由game()放入decision dialog；active dialog由decisionOpen控制。選項按鈕帶escaped data-choice，點擊提交choose command。
- 收起／cancel只隱藏dialog；pending保留、月份與下一事件按鈕disabled。它不是事件內延期/略過response。
- H877-O static-only；matrix187 features、H877 acceptance15；runtime_code_wired_unverified／runtime_verified=false。
- 未跑browser、DOM/a11y、gameplay、Vitest/build/save/load/replay；沒有改source/CSS或凍結快照。
- 下一入口H940：唯讀追active與.120事件選取、期限、eligibility及exposureChance；指定seed觸發未知。

## H938 archive

- 7/7靜態追蹤確認action到FanMemory、command log、save checkpoint/replay source shape；沒有實際存讀或重播。`);
process.stdout.write(`H939 handoffs and matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
