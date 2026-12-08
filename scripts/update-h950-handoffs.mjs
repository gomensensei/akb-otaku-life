import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h950', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h950-legacy-life-call-sites.mjs',
  'docs/research/akb-h877-v124-legacy-life-call-sites-h950.md',
  'docs/qa/h950-v124-legacy-life-callsite-static-acceptance.md',
  'output/h950/legacy-life-call-sites-h950.json',
  'output/h949/v124-backreference-owners-h949.json',
  'output/h948/v124-projected-closure-h948.json',
  'output/h946/freeze-pair-h946.json',
];
const criterion = 'H950 statically maps current active create/resources/choiceReason/command version guards to legacy engines v76/v77/v78/v113 and lists lexical call sites for all five active AKB-life value imports in each module. No parser, compiler, runtime, save or replay verification.';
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
  assert(matrix.features?.length === 187, 'feature count changed; refusing H950 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-Y'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-Z'), 'H877-Y baseline missing or H877-Z already exists');
  assert(!fs.existsSync(PREWRITE), 'H950 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H949'],
    ['PROGRESS.md', '# 最新進度｜H949'],
    ['TASKS.md', '# 最新任務｜H949｜.124 active-root back-reference owners'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H949 .124 active-root back-reference owners'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H949 back-reference owners'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-Z', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;
  const readme = [
    '# 最新進度｜H950（2026-12-01：legacy life callsite／route trace）', '',
    '- H950定位v76/v77/v78/v113四個legacy engines：active `engine.ts` 的create/resources/choiceReason/command文字路由各4/4吻合相應版本guard。',
    '- 四檔均在create/choiceReason/propose/month/choose函式群落呼叫五個active AKB-life API；共25個lexical callsites（每個API每檔至少一處，v113額外一次nextAkbPending）。',
    '- `PASS_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE`：5/5 checks、8/8 importer/callsite assertions、16/16 routes。純source trace；舊save與實際執行未驗。新增H877-Z；matrix187／acceptance' + count + '、`runtime_verified=false`。',
    '- 見[研究](docs/research/akb-h877-v124-legacy-life-call-sites-h950.md)、[QA](docs/qa/h950-v124-legacy-life-callsite-static-acceptance.md)、[callsite清單](output/h950/legacy-life-call-sites-h950.json)、[manifest](output/h950/postwrite-2026-12-01/manifest.json)。',
    '- **下一入口H951：**盤點這四個legacy engine及79個life importer是否被舊freeze manifest固定SHA，列清可修改／不可修改source界線；不更改其內容。',
    '- 年度／內容基線不變：2005–2025 inventory21/21；2026 projection至12/31為simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母unknown。',
    '', '## H949 已完成', '',
    '- 清點85條回指：80條type-only到active engine、5條value/runtime到active life，含每個owner及原始import行。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H950（2026-12-01：legacy life callsite／route trace）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H949分清85個active-root back-references；四個legacy engines v76/v77/v78/v113仍有value imports指向active life。',
    '- **本輪新增：**檢出五個API的lexical callsites及每個版本create/resources/choiceReason/command dispatch guard，新增H877-Z。',
    '- **實際驗證：**`node --check scripts/audit-h950-legacy-life-call-sites.mjs` exit 0；runner `--run` 得5/5 `PASS_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE`、8/8 caller assertions、16/16 wrapper routes。',
    '- **發現：**四個legacy versions的life API會在create、proposal/月結、choiceReason與choose來源函式中被呼叫；目前active wrapper文字仍為相應版本提供engine module route。這沒有驗證實際舊save或source成功編譯。',
    '- **未完成：**legacy engine/life parser、compiler、runtime、save/load/replay相容性仍未驗；沒有修改source／schema。',
    '- **進度：**matrix187、H877 acceptance' + count + '；H877 `runtime_code_wired_unverified`／`runtime_verified=false`；年度完整母數unknown。',
    '- **下一入口：**H951查核四個legacy engine與type-backref life owners的existing freeze manifest/hash覆蓋，避免對凍結source提出會破壞replay的修改。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H950｜legacy life callsite／route trace', '',
    '- [x] 核對v76/v77/v78/v113各自ENGINE_VERSION與active四個wrapper guard/route。',
    '- [x] 定位五個active life API在各legacy engine中的lexical callsites及函式名，記錄25個site。',
    '- [x] 新增H950 runner、研究／QA／JSON與H877-Z；matrix187／acceptance' + count + '。',
    '- [x] 更新handoff與write-once manifest。',
    '- [ ] 下一入口H951：盤點現有freeze manifests對這些old source owners的hash約束；保持唯讀。',
    '', '---', '', '# 歷史任務｜H949｜.124 active-root back-reference owners', '',
    '- [x] 85 edges／owners分為80條type-only engine及5條value/runtime life references。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H950 legacy life callsites and version routes', '',
    '- Artifacts: `scripts/audit-h950-legacy-life-call-sites.mjs`, `output/h950/legacy-life-call-sites-h950.json`, research/QA docs and postwrite manifest.',
    '- PASS_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE: 5/5 checks; importer/callsite assertions 8/8; active wrapper route assertions 16/16.',
    '- Current active engine text maps growth-0.76/.77/.78/.113 to v76/v77/v78/v113 in create/resources/choiceReason/command. Each old engine contains callsites for all five value-imported active-life functions (25 lexical sites total). No claim every callsite executes for a given save.',
    '- No parser/compiler/module-resolution/build/tests/browser/gameplay/save/load/replay ran; no source/schema/runtime change. H877-Z static-only; features187, acceptance' + count + ', runtime_verified=false.',
    '- Next H951: map existing freeze manifests and hash ownership for legacy engine/life source owners before considering any change.',
    '', '## Historical handoff｜H949 active-root back-reference owners',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H950 legacy callsites', '',
    '- H950 5/5 checks；8/8 importer/callsite assertions；16/16 active dispatch route assertions。',
    '- v76/v77/v78/v113各有active AKB-life五個value API的lexical呼叫點，總25處；source files不改。',
    '- 未作parser/compiler/runtime或save replay。不能把source route稱為可執行或舊存檔相容。',
    '- 下一入口H951查freeze manifest／hash owner，避免踩壞歷史source；H877 `runtime_verified=false`。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H950 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H950 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
