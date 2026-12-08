import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h951', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h951-legacy-source-manifest-owners.mjs',
  'docs/research/akb-h877-legacy-source-manifest-owners-h951.md',
  'docs/qa/h951-legacy-source-manifest-ownership-static-acceptance.md',
  'output/h951/legacy-source-manifest-owners-h951.json',
  'output/h949/v124-backreference-owners-h949.json',
  'output/h950/legacy-life-call-sites-h950.json',
  'output/h946/freeze-pair-h946.json',
];
const criterion = 'H951 inventories hashes for all 85 H949 owner files across 332 scoped H-batch manifests, separates records predating H950 from H950 same-turn postwrite checksums, and marks 23 pre-H950 matching owners versus 62 without a scoped pre-H950 row. Manifest hashes are point-in-time evidence, not an immutability or compatibility guarantee.';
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
  assert(matrix.features?.length === 187, 'feature count changed; refusing H951 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-Z'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-AA'), 'H877-Z missing or H877-AA already exists');
  assert(!fs.existsSync(PREWRITE), 'H951 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H950'],
    ['PROGRESS.md', '# 最新進度｜H950'],
    ['TASKS.md', '# 最新任務｜H950｜legacy life callsite／route trace'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H950 legacy life callsites and version routes'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H950 legacy callsites'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-AA', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;

  const readme = [
    '# 最新進度｜H951（2026-12-01：legacy source manifest/hash ownership）', '',
    '- H951掃描限定範圍332份H-batch pre/postwrite manifests，覆蓋H949列出的85個owner source。H950之前已有23個owner hash與當前檔案相符；62個在此前掃描範圍找不到hash row。',
    '- 其中H950本輪postwrite才為6個owners記錄當前hash；v76/v77/v78三個engine沒有pre-H950 row，只有v113在H854已有記錄。life owner方面20/79有先前row且hash相符，59/79未找到。',
    '- `PASS_STATIC_MANIFEST_OWNER_SCAN` 6/6；過去hash只代表時間點checksum，不是不可變保證或舊存檔相容證明。新增H877-AA；matrix187／acceptance' + count + '，`runtime_verified=false`。',
    '- 見[研究](docs/research/akb-h877-legacy-source-manifest-owners-h951.md)、[QA](docs/qa/h951-legacy-source-manifest-ownership-static-acceptance.md)、[85-owner報告](output/h951/legacy-source-manifest-owners-h951.json)、[manifest](output/h951/postwrite-2026-12-01/manifest.json)。',
    '- **下一入口H952：**靜態比較四個舊engine的AKB state fields與active life API讀寫欄位，定位可見的shape差異；不推斷typecheck通過，也不改檔。',
    '- 年度／內容基線不變：2005–2025 inventory21/21；2026 projection至12/31是simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母unknown。',
    '', '## H950 已完成', '',
    '- 四個舊engine各有對應active wrapper route文字及active life API呼叫點；5個API合計25個lexical sites，沒有實玩舊存檔。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H951（2026-12-01：legacy source manifest/hash ownership）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H950已確認v76/v77/v78/v113四個舊engine的route與AKB life callsite；但未知道在先前batch manifests中是否有hash記錄。',
    '- **本輪新增：**掃描332份限定H-batch manifests；逐一比對H949 85個owner檔的當前bytes/SHA，並分開標示H950同批新增checksum及更早證據；新增H877-AA。',
    '- **實際驗證：**runner `node --check` exit 0；`node scripts/audit-h951-legacy-source-manifest-owners.mjs --run` 得6/6 `PASS_STATIC_MANIFEST_OWNER_SCAN`，332 manifests全部解析，SHA格式有效。',
    '- **結果：**H950之前23/85 owner有hash row並與當前hash相符；62/85無pre-H950 row。v76/v77/v78沒有先前記錄；v113有H854記錄。H950本批才增加6個owner的hash row。',
    '- **限制：**manifest checksum不等於強制freeze；62個缺列只代表指定路徑找不到，不能推成可改或未封存。未執行compiler/runtime/save/replay。',
    '- **進度：**matrix187、H877 acceptance' + count + '；H877 `runtime_code_wired_unverified`／`runtime_verified=false`；內容完整母數unknown。',
    '- **下一入口：**H952逐欄比較active life API需要及四個legacy engine AKB state shape，停留在source evidence。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H951｜legacy source manifest/hash ownership', '',
    '- [x] 掃描332份限定pre/postwrite manifests並解析不同hash欄位格式。',
    '- [x] 對照H949 85個owners；分出23個pre-H950 hash record及62個無先前row。',
    '- [x] 區分H950同批新增的6個current hashes，不稱為先前freeze證據；新增H877-AA、matrix187／acceptance' + count + '。',
    '- [x] 更新handoff、研究／QA與postwrite manifest。',
    '- [ ] 下一入口H952：比對四個legacy engines的AKB state fields與active life APIs；靜態only。',
    '', '---', '', '# 歷史任務｜H950｜legacy life callsite／route trace', '',
    '- [x] 四個engine版本、16個active route wrappers、25個life API lexical callsites。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H951 legacy source manifest/hash ownership', '',
    '- Artifacts: `scripts/audit-h951-legacy-source-manifest-owners.mjs`, `output/h951/legacy-source-manifest-owners-h951.json`, research/QA docs and postwrite manifest.',
    '- `PASS_STATIC_MANIFEST_OWNER_SCAN`: 6/6. Scanned 332 scoped H-batch manifests and inventoried 85 H949 source owners. Before H950, 23 owners had checksum rows matching their current bytes; 62 had no row in the scanned scope.',
    '- Breakdown before H950: 20/79 versioned AKB life files had matching rows; only engine-v113 had an earlier row among four legacy engines; both active roots had records. H950 itself added hashes for six owners, so it is not prior freeze evidence.',
    '- Manifests are point-in-time hashes, not enforcement or replay guarantees. No source/runtime changes; no compiler/tests/browser/gameplay/save/replay ran.',
    '- H877-AA static-only; matrix187, acceptance' + count + ', runtime_code_wired_unverified, runtime_verified=false.',
    '- Next H952: compare active life API field reads/writes with the four legacy engine AKB state shapes; do not infer type safety or mutate old files.',
    '', '## Historical handoff｜H950 legacy life callsites and version routes',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H951 manifest ownership', '',
    '- H951 6/6 `PASS_STATIC_MANIFEST_OWNER_SCAN`；332份限定H-batch manifests／85個owners。',
    '- Pre-H950：23 owners已有current-matching hash，62無前置row；其中v76/v77/v78舊engine缺前置hash，v113有H854記錄。H950同批hash不冒充舊freeze。',
    '- 只代表限定路徑內checksum coverage；hash row不是不可變／runtime/save相容證據。無source修改或runtime驗證。',
    '- 下一入口H952比對state shape與life API讀寫欄位；H877仍`runtime_verified=false`。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H951 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H951 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
