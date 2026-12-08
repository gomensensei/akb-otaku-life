import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h938', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h938-h877-action-save-trace.mjs',
  'docs/research/akb-h877-action-save-trace-h938.md',
  'docs/qa/h938-h877-action-save-trace-static-acceptance.md',
  'output/h938/h877-action-save-trace-h938.json',
];
const criterion = 'H938 statically traces H877 from moment IDs through the .120 and active choices, generic react handler, FanMemory, engine choose-command log and save encode/decode replay shape. The generic note path adds quickNoteInterest=2. This is source evidence only; UI reachability, save/load, deterministic replay, legacy compatibility and runtime remain unverified.';

const separatorPattern = /\r?\n---\r?\n/;
function replaceTop(name, expectedHeading, body) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  if (!original.startsWith(expectedHeading)) throw new Error(`${name}: unexpected current heading`);
  const separatorMatch = separatorPattern.exec(original);
  if (!separatorMatch) throw new Error(`${name}: historical-section separator missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const normalized = body.replace(/\r?\n/g, eol);
  const content = normalized.trimEnd() + eol + eol + original.slice(separatorMatch.index).replace(/^\r?\n/, '');
  fs.writeFileSync(file, content, 'utf8');
}

function updateMatrix() {
  const original = fs.readFileSync(MATRIX_PATH);
  fs.mkdirSync(path.dirname(PREWRITE_PATH), { recursive: true });
  fs.writeFileSync(PREWRITE_PATH, original, { flag: 'wx' });
  const text = original.toString('utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const matrix = JSON.parse(text);
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H938 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-M'));
  if (!target) throw new Error('H877-M acceptance row not found');
  if (target.acceptance.some((row) => row.id === 'H877-N')) throw new Error('H877-N already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-N', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const serialized = JSON.stringify(matrix, null, 2) + '\n';
  fs.writeFileSync(MATRIX_PATH, serialized.replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H937', `# 最新進度｜H938（2026-12-01：H877 action／save 靜態追蹤）

- H938 追完 2005 公開排練邀請／延期由 moment IDs、日程 choice、generic react handler、FanMemory、engine command log 到 save payload／decode replay 的 source path；7/7 static assertions PASS。
- 同一日程 choice 使用 response=note；通用處理器令 hidden fan interest 增加 2，並記錄 event ID／日期／回應。save source 將 commands 及完整 state checkpoint 序列化並於 decode 重播／比對；這不是成功存讀或 replay 證據。
- H877 matrix 新增 static-only H877-N；matrix 維持187 features，H877 acceptance14項。H877仍為 runtime_code_wired_unverified、runtime_verified=false。沒有改runtime/frozen source、schema、RNG或玩家存檔。
- 見[H938研究](docs/research/akb-h877-action-save-trace-h938.md)、[靜態QA](docs/qa/h938-h877-action-save-trace-static-acceptance.md)、[機器報告](output/h938/h877-action-save-trace-h938.json)。
- 下一入口H939：唯讀追蹤 akb_news pending choices 到 UI 呈現，確認靜態可見性邊界及仍未知的互動部分。
- 內容進度基線不變：2005–2025 inventory21/21；2026公告投影至12/31作simulation假設，as-run未核；H865已知row下限918/1,413（65.0%），完整分母及overall completion仍unknown/null。`);
replaceTop('PROGRESS.md', '# 最新進度｜H937', `# 最新進度｜H938（2026-12-01：H877 action／save 靜態追蹤）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H937 isolated binder diagnostics為0/0/0，單檔shadow各載入1個target；H877尚未runtime驗收。
- **本輪新增：**加入H938靜態追蹤runner、研究／QA及機器報告；矩陣加H877-N。沒有修改正式／凍結simulation source、save schema、RNG、router、依賴或玩家資料。
- **實際驗證：**node scripts/audit-h938-h877-action-save-trace.mjs --run：7/7 PASS_STATIC_TRACE。已連接moment→choice→engine handler→memory→command/save payload/replay code shape。一般 note response令熟悉度+2。
- **驗收界線：**只證明source形狀及key連線。未執行UI/gameplay、save encode/decode、replay；未證明實際事件觸發、同版決定性、舊存檔兼容。沒有跑semantic/typecheck、module resolution、Vitest、build。
- **狀態：**H877維持 runtime_code_wired_unverified、runtime_verified=false。matrix 187 features／H877 acceptance14。H865內容覆蓋分子分母不受本輪影響。
- **整體歷史基線：**2005–2025 inventory21/21；2026公告行程投影至12/31供simulation視作完成、as-run unknown；H865 known-row下限918/1,413（65.0%），完整分母unknown、overall completion null。
- **下一入口：**H939唯讀檢視 akb_news choices 從pending state到UI component的傳遞，確認H877選項靜態呈現路徑與未證實部分。`);
replaceTop('TASKS.md', '# 最新任務｜H937', `# 最新任務｜H938｜H877 action／memory／save trace

- [x] 靜態核對H877邀請／延期moment IDs與moment module chain。
- [x] 追兩個moment到相同日程choice、通用react handler、interest+2及event-keyed FanMemory。
- [x] 追 .120 與active .124 的pending choice dispatch／command log及save checkpoint/replay source shape。
- [x] 新增runner、研究／QA／JSON與H877-N；matrix 187 features、H877 acceptance14；H877 runtime仍未驗證。
- [x] 更新README、PROGRESS、TASKS及交接；建立prewrite matrix副本與H938 postwrite manifest。
- [ ] 下一入口H939：唯讀確認 akb_news pending choices至UI呈現的source boundary；不把靜態傳遞當browser驗收。

# 歷史任務｜H937｜isolated shadow binder diagnostics

- [x] 使用H936 virtual-FS配置對 .119/.120/active .124 三份shadow分別執行TypeScript binder diagnostics；每個project只載入1個target。
- [x] binder結果0／0／0、3/3 PASS；未呼叫semantic/typecheck/module resolution、Vitest、compiler、build、runtime、save/load或replay。
- [x] 新增H937 runner、研究／QA／machine JSON；沒有正式source、dependency、router或玩家資料變更。
- [x] 更新H877 matrix H877-M；feature數187、H877仍runtime_code_wired_unverified／runtime_verified=false。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H937', `# Latest handoff｜H938 H877 action and save trace

- H938 artifacts: scripts/audit-h938-h877-action-save-trace.mjs, docs/research/akb-h877-action-save-trace-h938.md, docs/qa/h938-h877-action-save-trace-static-acceptance.md, output/h938/h877-action-save-trace-h938.json.
- Static source trace passed 7/7 assertions. H877 invitation/postponement choices share a calendar choice ID and generic note action; handler stores the event ID/date/response and adds quickNoteInterest=2.
- Active engine and .120 engine statically pass choose actions to applyAkbAction, log the choice command, and the save module serializes commands plus the full state checkpoint then replays/checks on decode. This is not save/load or replay execution evidence.
- Updated H877 matrix with static-only H877-N; 187 features remain, H877 acceptance has 14 criteria, runtime_code_wired_unverified and runtime_verified=false.
- No formal source, frozen engine, dependency, RNG, router, save schema or player data changed. No tests/build/browser/gameplay/save/load/replay ran.
- Next entry H939: read-only trace of akb_news pending choices into the UI; distinguish static render code from actual browser reachability.
- Content baseline is unchanged: 2005–2025 inventory 21/21; 2026 notice projection through Dec 31 remains a simulation assumption with actual as-run unknown; H865 known-row floor is 918/1,413 (65.0%), full denominator unknown and overall completion null.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H937', `# 最新DEBUG／驗收交接｜H938 H877 action／memory／save 靜態追蹤

- H938 runner、研究／QA及JSON已完成；7/7 static assertions PASS。
- 日程choice以通用 react/note 處理；非ignore時增加fan awareness／encounters／interest(+2)，並新增 {id, observed, response, echoed} memory。兩個moment共用choice ID，由moment id區分。
- Save source保存commands與state checkpoint；decode按初始version重播命令並比對hash/checkpoint。只屬source path，沒有執行存讀／replay。
- H877 matrix H877-N為static-only；187 features，H877 acceptance14；runtime_code_wired_unverified／runtime_verified=false。未改正式或凍結source、schema、RNG或玩家存檔。
- 下一入口H939：追 akb_news pending choices到UI component之靜態傳遞及unknown；不跑browser/gameplay。`);
process.stdout.write(`H938 handoffs and matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
