import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h952', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h952-akb-state-shape-alignment.mjs',
  'docs/research/akb-h877-legacy-engine-state-shape-h952.md',
  'docs/qa/h952-akb-state-shape-static-acceptance.md',
  'output/h952/akb-state-shape-alignment-h952-r4.json',
  'output/h950/legacy-life-call-sites-h950.json',
  'output/h951/legacy-source-manifest-owners-h951.json',
  'output/h944/v124-import-closure-h944.json',
];
const criterion = 'H952 statically compares all 41 State property names across active growth-0.124 and engine-v76/v77/v78/v113, plus identical AKB Effect/Pending text signatures, the active-life type import, 18 lexical field-name candidates and source ownership. This does not prove TypeScript assignability or old-save/replay compatibility; runtime_verified remains false.';
const sep = /\r?\n---\r?\n/;
function assert(ok, message) { if (!ok) throw new Error(message); }
function replaceTop(name, heading, body) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  assert(original.startsWith(heading), `${name}: unexpected current heading`);
  const boundary = sep.exec(original);
  assert(boundary, `${name}: historical boundary missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(file, body.trimEnd().replace(/\r?\n/g, eol) + eol + eol + original.slice(boundary.index).replace(/^\r?\n/, ''), 'utf8');
}

try {
  const raw = fs.readFileSync(MATRIX);
  const matrix = JSON.parse(raw.toString('utf8'));
  assert(matrix.features?.length === 187, 'feature count changed; refusing H952 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-AA'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-AB'), 'H877-AA missing or H877-AB already exists');
  assert(feature.acceptance.length === 27, `unexpected H877 acceptance count ${feature.acceptance.length}`);
  assert(!fs.existsSync(PREWRITE), 'H952 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H951'],
    ['PROGRESS.md', '# 最新進度｜H951'],
    ['TASKS.md', '# 最新任務｜H951｜legacy source manifest/hash ownership'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H951 legacy source manifest/hash ownership'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H951 manifest ownership'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-AB', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;
  const summary = '`PASS_STATIC_AKB_STATE_SHAPE_ALIGNMENT` 7/7；active .124 與 v76/v77/v78/v113 的 State 各41欄、名稱差異0；AKB Effect/Pending 文字shape相同；18個詞法欄名候選在五份State內均存在。這不證明型別檢查、舊檔載入或回放成功。';
  const readme = [
    '# 最新進度｜H952（2026-12-01：active life／legacy engine state shape）', '',
    `- H952：${summary}`,
    `- 新增 [研究](docs/research/akb-h877-legacy-engine-state-shape-h952.md)、[靜態QA](docs/qa/h952-akb-state-shape-static-acceptance.md)、[正式r4報告](output/h952/akb-state-shape-alignment-h952-r4.json)；H877-AB 加入驗收矩陣。`,
    `- Matrix features187、H877 acceptance${count}；H877仍runtime_code_wired_unverified／runtime_verified=false。未執行compiler/build/tests/browser/gameplay/save-load/replay/R15。`,
    '- 結果只屬有限詞法／文字shape比對；沒有改source、runtime、schema、RNG、canonical資料、player save或replay。較早H952校準JSON保留追溯，只有r4是正式證據。',
    '- **下一入口H953：**靜態追蹤active及v76/v77/v78/v113的create初始化，以及save decode／migration如何處理缺省AKB欄位；不宣稱舊存檔實際成功載入。',
    '- 內容基線不變：2005–2025 inventory21/21；2026排程projection至12/31只是simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母及整體完成率仍unknown。',
    '', '## H951 已完成', '',
    '- 掃描332份限定manifests並盤點85 owners；H950之前23有matching hash row，62在限定掃描範圍未找到前置row。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H952（2026-12-01：active life／legacy engine state shape）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H951指出active AKB life被多個legacy engine以runtime import共用；尚未比較舊版State欄位是否具備相同名稱。',
    '- **本輪新增：**以括號／字串／註解aware的有限詞法掃描讀取五份State欄位，並比對AKB欄、Effect、Pending、active life type import、詞法s.field候選與H951 source hashes。早期H952解析器校準產物保留；正式版本為r4。',
    `- **實際驗證：**` + '`node --check scripts/audit-h952-akb-state-shape-alignment.mjs`' + ` exit 0；H952 audit ${summary}`,
    '- **結果：**五份State各41個top-level欄位、欄名差異0；AKB欄一致；Effect/Pending的正規化文字hash相同；active life詞法掃描18個欄位候選，對五份State均缺欄0。',
    '- **限制：**非AST；文字shape不能證明TypeScript assignability、module linking、runtime行為或舊存檔相容。沒有執行compiler/build/tests/browser/gameplay/save-load/replay/R15，無runtime修改。',
    `- **進度：**matrix187、H877 acceptance${count}；H877 runtime_verified=false；歷史整體／完整member-year分母仍unknown。`,
    '- **下一入口：**H953沿create與save decode／migration靜態追蹤AKB可選欄位的初始化、缺省與保留規則。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H952｜active life／legacy engine state shape', '',
    '- [x] 比對active .124及engine-v76/v77/v78/v113 State頂層欄位；五份各41欄、差異0。',
    '- [x] 靜態核對AKB字段、Effect/Pending文字shape、active life type import、18個詞法欄名候選及source hash ownership。',
    `- [x] 建立研究／QA／正式r4機器報告；H877-AB加入matrix，features187／acceptance${count}；更新handoff及postwrite hash清單。`,
    '- [ ] 下一入口H953：create初始化與save decode／migration中的AKB optional field靜態追蹤；不執行舊檔replay。',
    '', '---', '', '# 歷史任務｜H951｜legacy source manifest/hash ownership', '',
    '- [x] 掃描332份manifests及85 owners，區分pre-H950記錄與同批postwrite hashes。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H952 active AKB life／legacy engine State shape', '',
    '- Artifacts: `scripts/audit-h952-akb-state-shape-alignment.mjs`, authoritative `output/h952/akb-state-shape-alignment-h952-r4.json`, `docs/research/akb-h877-legacy-engine-state-shape-h952.md`, `docs/qa/h952-akb-state-shape-static-acceptance.md`.',
    '- `PASS_STATIC_AKB_STATE_SHAPE_ALIGNMENT`: 7/7. Five State declarations each expose 41 identical top-level names, including optional `akb?:AkbLife`; normalized Effect/Pending text signatures match; 18 lexical life `s.field` candidates are covered by every State key set.',
    '- The first three audit JSON outputs are retained calibration runs; only r4 is acceptance evidence. Scanner is bounded lexical parsing, not TypeScript AST/compiler or semantic type proof.',
    `- H877-AB recorded as static-only; matrix187, acceptance${count}; H877 runtime_code_wired_unverified, runtime_verified=false. No source/schema/RNG/save/replay changes and no build/test/browser/gameplay/save-load/replay/R15 run.`,
    '- Next H953: statically trace create-time AKB initialization and save decode/migration treatment of missing optional AKB state for active and v76/v77/v78/v113. Do not claim legacy load success.',
    '', '## Historical handoff｜H951 legacy source manifest/hash ownership',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H952 state shape 靜態對照', '',
    '- H952 r4：7/7 `PASS_STATIC_AKB_STATE_SHAPE_ALIGNMENT`；active .124與v76/v77/v78/v113 State各41欄、名稱差0；Effect/Pending字面shape相同；active life 18個詞法欄位候選均存在於五份State。',
    '- `output/h952/`較早calibration JSON只作追溯，正式接受證據為r4；scanner非AST，不證明typecheck／module linking／save/replay。',
    '- 新增H877-AB；matrix187／acceptance' + count + '；runtime_verified=false。無production source、schema、RNG、player save或replay修改；未跑compiler/build/tests/browser/gameplay/save-load/replay/R15。',
    '- 下一入口H953只讀create及save decode/migration中AKB optional欄位初始化／缺省保留路徑。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H952 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H952 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
