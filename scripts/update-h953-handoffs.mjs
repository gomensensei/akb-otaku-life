import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h953', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h953-akb-create-save-static-trace.mjs',
  'docs/research/akb-h877-create-save-optional-field-trace-h953.md',
  'docs/qa/h953-akb-create-save-static-acceptance.md',
  'output/h953/akb-create-save-static-trace-h953.json',
  'output/h952/akb-state-shape-alignment-h952-r4.json',
  'output/h950/legacy-life-call-sites-h950.json',
  'output/h951/legacy-source-manifest-owners-h951.json',
];
const criterion = 'H953 statically traces active .124 and legacy v76/v77/v78/v113 AKB create defaults, active create routes, schema-1 save allowlist, and encode/decode replay/checkpoint comparisons. Missing AKB checkpoint fields are not migrated here; possible exact-comparison rejection is an inference, not a tested save result. runtime_verified remains false.';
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
  assert(matrix.features?.length === 187, 'feature count changed; refusing H953 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-AB'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-AC'), 'H877-AB missing or H877-AC already exists');
  assert(feature.acceptance.length === 28, `unexpected H877 acceptance count ${feature.acceptance.length}`);
  assert(!fs.existsSync(PREWRITE), 'H953 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H952'],
    ['PROGRESS.md', '# 最新進度｜H952'],
    ['TASKS.md', '# 最新任務｜H952｜active life／legacy engine state shape'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H952 active AKB life／legacy engine State shape'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H952 state shape 靜態對照'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-AC', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;
  const readme = [
    '# 最新進度｜H953（2026-12-01：AKB create／save replay 靜態路徑）', '',
    '- H953 8/8 `PASS_STATIC_AKB_CREATE_SAVE_ROUTE_TRACE`：active .124與v76/v77/v78/v113的create都初始化`akb:newAkbLife()`；四個舊版create route均列入schema-1 engine allowlist。',
    '- `save.ts` encode保存State checkpoint及canonical checksum；decode按engine重建並重播commands，再精確比checkpoint與checksum。checkpoint為`z.unknown()`，沒有此處AKB缺欄migration。缺欄可能使exact compare拒絕屬程式順序推論，未作舊存檔實測。',
    `- 新增研究／QA／JSON與H877-AC；matrix features187／acceptance${count}。H877仍runtime_code_wired_unverified、runtime_verified=false。`,
    '- 沒有改source、runtime、schema、RNG、player save或replay；未執行compiler/build/tests/browser/gameplay/save-load/replay/R15。',
    '- **下一入口H954：**對已覆蓋的關鍵engine versions核對save schema allowlist與dispatcher route覆蓋，找靜態缺項並標明無runtime證據。',
    '- 內容基線不變：2005–2025 inventory21/21；2026排程projection至12/31僅simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母／整體完成率unknown。',
    '', '## H952 已完成', '',
    '- 五份State各41欄、欄名差0；AKB Effect/Pending文字shape及18個詞法欄名候選符合靜態比對。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H953（2026-12-01：AKB create／save replay 靜態路徑）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H952確認五份State文字欄名一致；但尚未追蹤create時AKB初值與schema-1存檔decode流程。',
    '- **本輪新增：**靜態追蹤active .124、v76/v77/v78/v113五份create initializer、四條active legacy create route、save engine enum、encode checkpoint/checksum與decode replay比較。',
    '- **實際驗證：**`node --check scripts/audit-h953-akb-create-save-static-trace.mjs` exit 0；runner 8/8 `PASS_STATIC_AKB_CREATE_SAVE_ROUTE_TRACE`，5/5 create default、4/4 legacy save route allowlist。',
    '- **結果：**decode不是hydrate checkpoint，而是按initial/version create後重播commands，再要求canonical checkpoint及checksum相符。schema checkpoint使用`z.unknown()`，沒有AKB欄位缺省migration可見。',
    '- **限制：**缺少`akb`的checkpoint可能因精確比較而拒絕是靜態推論；未有舊存檔實測。沒有compile/build/test/browser/gameplay/save-load/replay/R15，沒有runtime改動。',
    `- **進度：**matrix187、H877 acceptance${count}、H877 runtime_verified=false；歷史內容完整母數unknown。`,
    '- **下一入口：**H954比對關鍵engine版本於save allowlist與dispatcher路由是否成對覆蓋，靜態盤點。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H953｜AKB create／save replay static trace', '',
    '- [x] 檢查active .124及v76/v77/v78/v113 create State均初始化AKB life。',
    '- [x] 核四條舊版active create route與schema-1 save engine allowlist。',
    '- [x] 追save encode checkpoint/checksum及decode create/replay/exact compare；H877-AC、matrix187／acceptance' + count + '。',
    '- [x] 更新研究／QA、matrix、handoff與postwrite hash manifest；明示無舊存檔實測。',
    '- [ ] 下一入口H954：對照關鍵版本allowlist及dispatcher routes，限靜態source evidence。',
    '', '---', '', '# 歷史任務｜H952｜active life／legacy State shape', '',
    '- [x] 五份State各41欄，欄位名及AKB相關型別文字shape一致；不宣稱typecheck。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H953 AKB create and save replay static trace', '',
    '- Artifacts: `scripts/audit-h953-akb-create-save-static-trace.mjs`, `output/h953/akb-create-save-static-trace-h953.json`, research/QA docs.',
    '- `PASS_STATIC_AKB_CREATE_SAVE_ROUTE_TRACE`: 8/8; 5/5 engine create initializers call `newAkbLife()`, 4/4 legacy create route/engine-enum mappings are present.',
    '- Schema-1 checkpoint is `z.unknown()`. Decode creates by saved engine, replays commands, then compares canonical replay state to checkpoint and checksum; source shows no checkpoint hydration or AKB default migration. Missing-key rejection is an inference only, no historical save was loaded.',
    `- H877-AC static-only; matrix187, acceptance${count}, runtime_code_wired_unverified, runtime_verified=false. No runtime/source/schema/RNG/save change or compiler/build/test/browser/gameplay/save-load/replay/R15 run.`,
    '- Next H954: statically reconcile targeted version enum allowlist with all relevant dispatcher route families; do not claim runtime replay.',
    '', '## Historical handoff｜H952 active AKB life／legacy engine State shape',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H953 AKB create／save路徑', '',
    '- H953 8/8 `PASS_STATIC_AKB_CREATE_SAVE_ROUTE_TRACE`；5/5 engine create初始化AKB；v76/v77/v78/v113 4/4 route及save allowlist對應。',
    '- save decode由initial與engine版本create並重播commands，再比較canonical checkpoint及checksum；checkpoint schema為unknown，source未見AKB缺欄遷移。可能拒絕只屬靜態推論。',
    '- 新增H877-AC；matrix187／acceptance' + count + '；H877 runtime_verified=false。未跑compiler/build/test/browser/gameplay/save-load/replay/R15。',
    '- 下一入口H954比對關鍵save engine versions與dispatcher route families；不以靜態結論冒充replay驗收。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H953 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H953 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
