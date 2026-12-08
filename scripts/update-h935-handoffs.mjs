import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const updates = [
  ['CODEX_HANDOFF.md', '# Latest handoff｜H934', `# Latest handoff｜H935 parser-only gate feasibility

- H935 artifacts: scripts/audit-h935-parser-gate-feasibility.mjs, docs/research/akb-h877-parser-only-gate-feasibility-h935.md, docs/qa/h935-parser-only-gate-feasibility.md, and output/h935/parser-gate-feasibility-h935.json.
- H933 shadows for .119/.120/active .124 have 23/23/25 direct relative imports. All resolve from their original src/sim base; 0/71 resolve from output/h933/shadow/src/sim because dependencies were not copied.
- Installed TypeScript 7.0.2 package root has no createSourceFile; its unstable sync API declaration provides per-file syntactic diagnostics and a virtual filesystem option. The API was not started, and no parser was invoked. This is feasibility evidence only.
- No parser/compiler/Vitest/build/runtime/save/replay ran; no source, dependency or dispatcher changed. H877 matrix adds static-only H877-K; feature count remains 187, runtime_code_wired_unverified.
- Next H936: design a minimal virtual-FS/tsconfig adapter for one shadow and determine whether the TS sync API can avoid opening the full dispatcher graph. Do not invoke it until isolation is demonstrable.
- Calendar tracking remains 2005–2025 current-index inventory 21/21; 2026 schedule projection is simulation-only; actual as-run, full denominators and overall completion remain unknown/null.`],
  ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H934', `# 最新DEBUG／驗收交接｜H935 parser-only feasibility

- H935產物：scripts/audit-h935-parser-gate-feasibility.mjs、研究／QA及output/h935/parser-gate-feasibility-h935.json。
- .119/.120/.124影子檔有23／23／25個direct imports，從原始source base全部解析，但由shadow output base解析為0／0／0；目前shadow不可按一般module方式載入。
- TypeScript 7.0.2 package root無createSourceFile；unstable/sync型別宣告含getSyntacticDiagnostics(file)及virtual FS option，但沒有啟動API或呼叫parser。所列parser candidates不含已安裝的直接package入口，非transitive依賴完整盤點。
- H877 matrix新增H877-K；187 features、H877 runtime_code_wired_unverified及runtime_verified=false維持。沒有source／dependency／router變更，也沒有parser/compiler/test/build/runtime/save/replay。
- 下一入口H936：設計只提供單一shadow及minimal noResolve config的virtual-FS adapter，證明不讀整個dispatcher graph後才決定parser-only invocation。`],
];

for (const [name, heading, body] of updates) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  if (!original.startsWith(heading)) throw new Error(`${name}: unexpected current heading`);
  const separator = original.indexOf('\n---\n');
  if (separator < 0) throw new Error(`${name}: historical-section separator missing`);
  fs.writeFileSync(file, body + original.slice(separator), 'utf8');
  process.stdout.write(`${name}: H935 handoff written; prior sections retained\n`);
}
