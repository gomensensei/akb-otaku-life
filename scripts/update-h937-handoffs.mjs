import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const updates = [
  ['CODEX_HANDOFF.md', '# Latest handoff｜H936', `# Latest handoff｜H937 isolated shadow binder diagnostics

- H937 artifacts: scripts/audit-h937-shadow-bind-diagnostics.mjs, docs/research/akb-h877-isolated-shadow-binder-h937.md, docs/qa/h937-isolated-shadow-binder-acceptance.md, and output/h937/shadow-bind-diagnostics-h937.json.
- TypeScript 7.0.2 binder diagnostics on isolated H933 shadows for growth .119/.120/active .124 are 0/0/0. Each virtual project has exactly one target source; H936 syntax parsing also passed 3/3.
- No semantic/typecheck/module resolution, Vitest/build/runtime/save/replay ran. No source, dependency, router, schema, save or player data changed.
- Updated H877 matrix with static-only H877-M; 187 features remain, H877 is runtime_code_wired_unverified and runtime_verified=false.
- Next entry H938: statically trace H877 invitation/postponement response keys from choices through handlers into memory/save; classify evidence and unknowns without treating string matches as runtime proof.
- Calendar tracking remains 2005–2025 current-index inventory 21/21; 2026 schedule projection is simulation-only; actual as-run, full denominators and overall completion remain unknown/null.`],
  ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H936', `# 最新DEBUG／驗收交接｜H937 isolated shadow binder

- H937產物：scripts/audit-h937-shadow-bind-diagnostics.mjs、研究／QA及output/h937/shadow-bind-diagnostics-h937.json。
- 三份shadow各自以virtual FS單檔project執行binder diagnostics：0／0／0，program source filenames各1。H936 syntax diagnostics亦為0／0／0。
- 未跑semantic/typecheck/import resolution、Vitest、compiler/build/runtime/save/load/replay。H877 matrix新增H877-M，187 features；H877仍runtime_code_wired_unverified、runtime_verified=false。
- 下一入口H938：追H877 invitation／postponement action-response keys經choice、handler至memory/save的靜態消費路徑；明示unknown，不推定runtime。`],
];

for (const [name, heading, body] of updates) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  if (!original.startsWith(heading)) throw new Error(`${name}: unexpected current heading`);
  const separator = original.indexOf('\n---\n');
  if (separator < 0) throw new Error(`${name}: historical-section separator missing`);
  fs.writeFileSync(file, body + original.slice(separator), 'utf8');
  process.stdout.write(`${name}: H937 handoff written; prior sections retained\n`);
}
