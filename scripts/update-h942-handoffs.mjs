import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h942', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h942-save-forward-compat.mjs',
  'docs/research/akb-h877-save-forward-compat-h942.md',
  'docs/qa/h942-h877-save-forward-compat-static-acceptance.md',
  'output/h942/save-forward-compat-h942.json',
  'docs/research/akb-h877-choice-timeline-h941.md',
];
const criterion = 'H942 statically traces schema-1 save envelope, bounded command grammar, engine-pinned deterministic replay and checkpoint comparison. It identifies active .124 with no immutable engine-v124/life-v124 pair and records a forward-only defer-state compatibility contract. Design and source evidence only; no save roundtrip, migration, runtime or replay was executed.';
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
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H942 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-Q'));
  if (!target) throw new Error('H877-Q not found; H941 baseline mismatch');
  if (target.acceptance.some((row) => row.id === 'H877-R')) throw new Error('H877-R already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-R', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H941', `# 最新進度｜H942（2026-12-01：H877 save／replay forward contract）

- H942 以8/8靜態斷言核對schema 1 strict envelope、2,000 commands上限、engine-pinned command replay、checkpoint checksum與舊版dispatch。
- 發現active engine為growth-0.124.0，但缺少engine-v124.ts與akb-life-v124.ts immutable pair。動下一版前需先凍結active位元並核parser／replay基線；現時不宣稱跨版相容。
- H877-R加入forward-only契約：舊存檔照記錄engine重播；延期記錄只在新版deterministic state初始化；沿用choose command ID可避免改command grammar；外層不變時schema 1可能沿用，仍需新增engine enum及實際roundtrip驗收。未改runtime／存檔。H877 acceptance18、features187、runtime仍未驗證。見[H942研究](docs/research/akb-h877-save-forward-compat-h942.md)、[QA](docs/qa/h942-h877-save-forward-compat-static-acceptance.md)、[JSON](output/h942/save-forward-compat-h942.json)。
- 下一入口H943：列出凍結順序、精確檔案與forward-only defer/reminder案例／不變量；目前只做設計，不複製/修改runtime。
- 內容基線不變：2005–2025 inventory21/21；2026公告投影至12/31為simulation假設；H865 known-row floor 918/1,413（65.0%），完整分母unknown、overall completion null。

## H941 已完成

- 9/9選項／記憶靜態追蹤；沒有H877-specific defer command；一般note/12個月echo與改期卡即時callback分開。`);
replaceTop('PROGRESS.md', '# 最新進度｜H941', `# 最新進度｜H942（2026-12-01：H877 save／replay forward contract）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H941 9/9確認日程比較是generic note而非延期命令；H877尚未runtime驗收。
- **本輪新增：**H942唯讀核對save schema、command union、checksum/checkpoint、按存檔engine重播，以及.120舊版create/command dispatch；新增H877-R與相容契約研究／QA／JSON。沒有改runtime、schema、command、UI、RNG、router、依賴或玩家存檔。
- **實際驗證：**node scripts/audit-h942-save-forward-compat.mjs --run：8/8 PASS_STATIC_SAVE_COMPAT_TRACE。這是source assertion，不是存檔往返。
- **主要缺口：**active engine是growth-0.124.0，但未有engine-v124.ts、akb-life-v124.ts frozen pair；新版本無法僅憑dispatch宣稱保留.124 replay。應先固定位元、hash及核parser/replay前置條件。
- **相容契約：**decode依存檔engine建立session並逐command replay，再比對checkpoint checksum及canonical state。新增state欄位必須在新版create/replay確定重建；舊engine snapshot不變。只有外層/command grammar不變時，schema 1才可能沿用；新engine須加入嚴格enum。實際舊save roundtrip尚未跑。
- **進度：**matrix 187 features、H877 acceptance18；H877 runtime_code_wired_unverified／runtime_verified=false。內容基線仍2005–2025 inventory21/21；2026假設投影12/31；H865 known-row floor 918/1,413（65.0%），full denominator unknown，overall completion null。
- **驗收界線：**未跑encode/decode、seed、browser、gameplay、typecheck、module resolution、Vitest、build或replay；沒有改原始檔或存檔。
- **下一入口：**H943把forward-only設計列成實作前凍結次序、檔案清單與可驗收案例，不動runtime。`);
replaceTop('TASKS.md', '# 最新任務｜H941', `# 最新任務｜H942｜H877 save/replay相容契約

- [x] 靜態核strict schema-1 envelope、command grammar／上限、checkpoint、checksum及decode replay流程。
- [x] 核對active .124與舊.120 engine dispatch；確認目前沒有immutable .124 pair。
- [x] 寫明新defer state、舊engine replay、enum/schema及明確遷移不變量；不宣稱已相容。
- [x] 新增H942 runner、研究／QA／JSON與H877-R；matrix187 features、H877 acceptance18。
- [ ] 更新handoffs並封存postwrite manifest。
- [ ] 下一入口H943：具體列出freeze順序、.124 pair／version dispatch／deferred state／期限／echo／legacy save cases；維持design-only。

---

# 歷史任務｜H941｜H877選項與記憶時序

- [x] 9/9靜態追日程比較、note/read/ignore、興趣、FanMemory、改期callback及UI collapse；H877沒有遊戲內later action。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H941', `# Latest handoff｜H942 H877 save/replay forward contract

- Artifacts: scripts/audit-h942-save-forward-compat.mjs, docs/research/akb-h877-save-forward-compat-h942.md, docs/qa/h942-h877-save-forward-compat-static-acceptance.md, output/h942/save-forward-compat-h942.json.
- Static save contract passed 8/8: strict schema-1 envelope, bounded command union, checkpoint/checksum, replay using stored engine, growth-0.120.0 create/command dispatch.
- Active engine is growth-0.124.0, but engine-v124.ts and akb-life-v124.ts do not exist. Freeze exact active bytes and establish parser/replay baseline before any .125 runtime change; do not claim .124 preservation yet.
- Future H877 defer should be an explicit choice ID + deterministic, bounded optional state record; old saves stay on recorded engine; checkpoint unknown does not waive deterministic replay comparison. Schema 1 is only a candidate if outer envelope and command grammar remain unchanged; still add new engine to enum and actually validate roundtrips.
- H877-R is design/static only; 187 features, 18 H877 criteria, runtime_code_wired_unverified, runtime_verified=false. No runtime or save changed; no encode/decode/replay/browser/build/tests ran.
- Next H943: write file-by-file freeze/migration/acceptance checklist only, no runtime edits.
- Content baseline unchanged: 2005–2025 inventory21/21; 2026 projection through Dec 31 remains a simulation assumption; H865 known-row floor 918/1,413 (65.0%), full denominator unknown, overall completion null.

## H941 archive

- H877 calendar action uses generic note; no in-game later action. Static choice/memory trace passed 9/9.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H941', `# 最新DEBUG／驗收交接｜H942 save/replay靜態相容契約

- H942 runner／研究／QA／JSON：8/8 PASS_STATIC_SAVE_COMPAT_TRACE。
- save schema 1是strict envelope；decode依saved engine create並replay commands，比checksum及canonical checkpoint。未做roundtrip。
- active .124 pair未封存為engine-v124.ts／akb-life-v124.ts；下一runtime版本前先凍結位元與確認可用基線。
- H877-R design-only；matrix 187 features／H877 acceptance18；runtime_code_wired_unverified／runtime_verified=false。
- 下一入口H943：建立檔案級凍結及相容驗收清單；不改runtime、schema或存檔。
- 未跑browser、gameplay、typecheck、module resolution、Vitest、build、save/load/replay；未改玩家資料。`);
process.stdout.write(`H942 handoffs and matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
