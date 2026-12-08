import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h941', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h941-h877-choice-timeline.mjs',
  'docs/research/akb-h877-choice-timeline-h941.md',
  'docs/qa/h941-h877-choice-timeline-static-acceptance.md',
  'output/h941/h877-choice-timeline-h941.json',
  'docs/research/akb-h877-ui-source-route-h939.md',
  'docs/research/akb-h877-trigger-window-h940.md',
];
const criterion = 'H941 statically traces frozen .120 and active .124 H877 calendar/note/read/ignore choices, generic interest and FanMemory effects, the conditional Nov 28 callback, pending resolution and the separate UI-only collapse. It finds no H877-specific in-game defer/reminder action. Static source only; no simulation or UI state was executed.';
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
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H941 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-P'));
  if (!target) throw new Error('H877-P not found; H940 baseline mismatch');
  if (target.acceptance.some((row) => row.id === 'H877-Q')) throw new Error('H877-Q already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-Q', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H940', `# 最新進度｜H941（2026-12-01：H877 真正選項與記憶時序）

- H941 對凍結.120及active .124完成9/9靜態選項／記憶追蹤：一小時日程比較實際走通用note，會加2點通用興趣；免費標題筆記、閱讀與略過仍在；H877沒有遊戲內稍後提醒action。
- 11月28日改期卡可獨立遇到；只有先前有非ignore邀請FanMemory才出現即時閱讀次序callback。略過不存memory。另有一般12個月後記憶echo，但其排隊受pending與新消息影響，無精確周年日保證。
- UI收起仍只隱藏對話框，不是「稍後」決定。矩陣新增H877-Q，feature187、H877 acceptance17。沒有改runtime/frozen source或存檔；未跑遊戲、browser、build、tests、save/load/replay。H877仍runtime_code_wired_unverified、runtime_verified=false。見[H941研究](docs/research/akb-h877-choice-timeline-h941.md)、[QA](docs/qa/h941-h877-choice-timeline-static-acceptance.md)、[JSON](output/h941/h877-choice-timeline-h941.json)。
- 下一入口H942：唯讀核對schema 1、engine version dispatch、commands/replay與optional state migration，草擬「稍後提醒」的最小相容契約，不改runtime。
- 歷史內容基線不變：2005–2025 inventory21/21；2026公告投影至12/31作simulation假設、as-run未核；H865已知row下限918/1,413（65.0%），完整分母unknown、overall completion null。

## H940 已完成

- 9/9 trigger-window靜態斷言；12%是遊戲假設，普通月tick生日15–25日範圍只屬推論，中途callback另計。`);
replaceTop('PROGRESS.md', '# 最新進度｜H940', `# 最新進度｜H941（2026-12-01：H877 真正選項與記憶時序）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H940以9/9靜態證據確認觸發gate與一次性12%窗口，但尚未查明玩家按下不同卡片選項後的實際記憶／延期路徑。
- **本輪新增：**H941追蹤凍結.120及active .124的專用calendar option、通用note/read/ignore、generic interest/FanMemory、11/28條件callback、engine pending與H939 dialog collapse；新增H877-Q及研究／QA／JSON。沒有改runtime、UI、凍結版、schema、RNG、router、依賴或玩家資料。
- **實際驗證：**node scripts/audit-h941-h877-choice-timeline.mjs --run：9/9 PASS_STATIC_CHOICE_TIMELINE。H877日程比較回傳response=note、0生活費、1小時；一般quickNoteInterest=2，並非獨立defer reminder。
- **選項界線：**忽略不保存memory，故不產生邀請個人callback；11/28延期卡仍可獨立觸發。之前非ignore邀請記憶只在延期卡文案中即時回接；通用12個月akb_echo是另外一條可能被pending／news queue延後的路徑。
- **UI界線：**關閉決策窗不送遊戲command、不清pending；和選note完成事件、選ignore略過是三種不同狀態。
- **驗收界線：**無seed/狀態模擬、browser、gameplay、typecheck、module resolution、Vitest、build、save/load/replay。靜態程式路徑不證明玩家一定遇見卡片或收到歷史邀請。
- **進度：**matrix 187 features、H877 acceptance17；H877仍runtime_code_wired_unverified、runtime_verified=false。年度內容基線仍2005–2025 inventory21/21；2026是假設投影至12/31；H865 known-row floor 918/1,413（65.0%），full denominator unknown，overall completion null。
- **向前建議：**真正稍後決定需用版本化的optional deferred-record和截止前再顯示／到期收束；保留舊engine dispatch、舊command history及save schema default。H941僅提出方向，未實作或證明相容。
- **下一入口：**H942唯讀檢視save schema 1、engine版本分派、command紀錄/replay與可選新增欄位的舊檔預設不變量；不改runtime。`);
replaceTop('TASKS.md', '# 最新任務｜H940', `# 最新任務｜H941｜H877 選項、略過與記憶時序

- [x] 比較凍結.120及active .124的日程比較、generic note/read/ignore payload與成本。
- [x] 核generic quickNoteInterest、非略過FanMemory、忽略不留記憶及改期卡條件callback。
- [x] 區分選擇後pending清除、UI收起、通用12月記憶echo與改期卡即時文案回接。
- [x] 新增H941 runner、研究／QA／JSON與H877-Q；matrix187 features、H877 acceptance17，runtime未驗證。
- [ ] 更新H941交接並封存postwrite manifest。
- [ ] 下一入口H942：唯讀查存檔schema／版本分派／command replay相容接點，起草稍後提醒的forward-only契約。

---

# 歷史任務｜H940｜H877可遇見與觸發窗口

- [x] 凍結.120及active .124觸發路徑9/9 PASS_STATIC_TRIGGER_TRACE；普通月份日號範圍列為推論，不報整體機率。
- [x] 新增H877-P，matrix187 features、H877 acceptance16；未改runtime或舊存檔。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H940', `# Latest handoff｜H941 H877 choice and memory timeline

- Artifacts: scripts/audit-h941-h877-choice-timeline.mjs, docs/research/akb-h877-choice-timeline-h941.md, docs/qa/h941-h877-choice-timeline-static-acceptance.md, output/h941/h877-choice-timeline-h941.json.
- Static trace passed 9/9 across frozen .120 and active .124. H877's one-hour calendar action is a generic react/note; it creates no reminder/deferred state and uses generic quickNoteInterest=2. Generic note/read/ignore choices remain available.
- Ignore does not create FanMemory, so it suppresses the Nov 28 personal callback. The postponement moment may still be independently selected. Any non-ignore invitation memory may add an inline reading-order callback to the postponement card; the general 12-month akb_echo is a separate, queue-prioritized route.
- Closing/canceling the dialog remains UI-only and preserves pending state per H939; it is not a “later” command. H877-Q static-only; 187 features, H877 acceptance17, runtime_code_wired_unverified and runtime_verified=false.
- No runtime/frozen source, UI, schema, RNG, router, dependency, save or player data changed. No seed/game/browser/typecheck/build/test/save/load/replay ran.
- Next H942: inspect save schema 1, engine-version dispatch, command log/replay and optional-field migration invariants; draft a forward-only defer contract without changing runtime.
- Content baseline unchanged: 2005–2025 inventory21/21; 2026 projection through Dec 31 remains simulation assumption; H865 known-row floor 918/1,413 (65.0%), full denominator unknown, overall completion null.

## H940 archive

- Trigger-window source trace passed 9/9; 12% remains a game assumption and birth-day 15–25 is only a restricted ordinary-month inference.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H940', `# 最新DEBUG／驗收交接｜H941 H877 選項與記憶靜態核對

- H941 runner／研究／QA／JSON：9/9 PASS_STATIC_CHOICE_TIMELINE。
- 特別日程選項走response=note的通用handler，沒有H877 defer/reminder state；通用note在目前規則加quickNoteInterest 2。ignore不存FanMemory。
- 11/28卡可獨立出現；其個人回接文案需要先前非ignore邀請記憶。通用12個月akb_echo另受pending/news順序影響。
- UI dialog collapse只改decisionOpen；選擇note/ignore才會提交遊戲command並解除本次pending。
- H877-Q static-only；matrix187 features／H877 acceptance17；runtime_code_wired_unverified／runtime_verified=false。
- 下一入口H942：唯讀核save schema、engine dispatch與command log/replay，為新版本optional defer record寫相容契約。
- 未跑browser、gameplay、typecheck、module resolution、Vitest、build、save/load或replay；未改runtime/frozen source。`);
process.stdout.write(`H941 handoffs and matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
