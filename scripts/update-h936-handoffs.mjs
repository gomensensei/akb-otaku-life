import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const updates = [
  ['CODEX_HANDOFF.md', '# Latest handoff｜H935', `# Latest handoff｜H936 isolated shadow syntax parse

- H936 artifacts: scripts/parse-h936-shadow-syntax-only.mjs, docs/research/akb-h877-isolated-shadow-parser-h936.md, docs/qa/h936-isolated-shadow-syntax-acceptance.md, output/h936/shadow-syntax-only-h936.json.
- TypeScript 7.0.2 sync API parsed H933 shadows for .119/.120/active .124 separately in virtual projects. Each project contains only its one target source; syntactic diagnostics are 0/0/0. H936 parser-only result passes 3/3.
- No binder/semantic/typecheck, module resolution, Vitest, build, runtime, save/load or replay ran. Only generated shadows were parsed; frozen source bytes and dispatcher are untouched.
- H877 matrix adds static/parser-only H877-L; feature count remains 187 and H877 is still runtime_code_wired_unverified, runtime_verified=false. This does not establish TypeScript compile or old-save compatibility.
- Next H937: inspect whether binder/semantic diagnostics can be requested per target without resolving/importing the full module graph; keep parser pass separate from runtime acceptance.
- Calendar tracking remains 2005–2025 current-index inventory 21/21; 2026 schedule projection is simulation-only; actual as-run, complete denominators and overall completion remain unknown/null.`],
  ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H935', `# 最新DEBUG／驗收交接｜H936 isolated syntax parse

- H936產物：scripts/parse-h936-shadow-syntax-only.mjs、研究／QA及output/h936/shadow-syntax-only-h936.json。
- .119/.120/.124 H933 shadows各自使用 virtual filesystem；virtual config含noResolve、noLib、noEmit，program source filenames每次僅有一個target。TypeScript syntactic diagnostics 0／0／0，3/3 parser PASS。
- 此 PASS不包括semantic/typecheck、module resolution、compiler/build、Vitest、dispatcher、runtime、save/load或replay；不能推論原frozen source可解析或舊save相容。
- H877 matrix新增H877-L，187 features；H877仍runtime_code_wired_unverified、runtime_verified=false。source／dependency／router未改。
- 下一入口H937：界定TS Go binder／semantic diagnostics是否會讀依賴檔；未證隔離前不作semantic分析或全repo compile。`],
];

for (const [name, heading, body] of updates) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  if (!original.startsWith(heading)) throw new Error(`${name}: unexpected current heading`);
  const separator = original.indexOf('\n---\n');
  if (separator < 0) throw new Error(`${name}: historical-section separator missing`);
  fs.writeFileSync(file, body + original.slice(separator), 'utf8');
  process.stdout.write(`${name}: H936 handoff written; prior sections retained\n`);
}
