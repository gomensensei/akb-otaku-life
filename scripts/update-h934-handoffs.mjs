import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const updates = [
  ['CODEX_HANDOFF.md', '# Latest handoff｜H933', `# Latest handoff｜H934 shadow owner-link audit

- H934 artifacts: \`scripts/audit-h934-shadow-owner-links.mjs\`, \`docs/research/akb-h877-shadow-owner-link-audit-h934.md\`, \`docs/qa/h934-shadow-owner-link-static-acceptance.md\`, and \`output/h934/shadow-owner-links-h934.json\`.
- Read-only comparison across H933 shadows growth .119/.120/.124: choice-ID multisets 478/479/492; response-literal multisets 469/470/483 after normalizing only the known malformed quote in a comparison copy; moment-ID constant values 97 each. Election/Request Hour owner declarations and choice spreads stay distinct; all three rows pass.
- Updated H877 matrix with H877-J; the matrix remains 187 features and H877 is still runtime_code_wired_unverified, runtime_verified=false. No source/router/save/schema/RNG/player-data changes. No parser/compiler/build/test/runtime/save/replay ran.
- This is static string evidence only; it cannot establish execution semantics. Next entry H935: map single-shadow parser dependencies and determine whether an isolated parser-only gate is possible without importing the full dispatcher.
- Calendar tracking remains 2005–2025 current-index inventory 21/21; 2026 projected schedule extends through Dec 31 only in simulation. Actual as-run, complete roster/event-family denominators and overall game completion remain unknown/null.`],
  ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H933', `# 最新DEBUG／驗收交接｜H934 shadow owner-link audit

- H934產物：` + '`' + `scripts/audit-h934-shadow-owner-links.mjs` + '`' + `、研究／QA及 ` + '`' + `output/h934/shadow-owner-links-h934.json` + '`' + `。
- 三份shadow字串層檢查全部通過：choices ID多重集478／479／492；response literals 469／470／483；moment ID constants各97。僅為比對將一處已知malformed quote正規化；沒有改原始union。
- 2014／2009 Election與2019／legacy Request Hour owner宣告及options spread各自獨立，舊重名為0；見machine JSON詳細consumer count。
- H877 matrix新增H877-J，feature數187；H877仍runtime_code_wired_unverified、runtime_verified=false。沒有執行parser/compiler/build/test/save/load/replay，不能宣稱行為等價或runtime有效。
- 下一入口H935：唯讀盤點單一life shadow的imports與依賴閉包，評估是否能隔離parser-only gate，不接正式dispatcher。`],
];

for (const [name, heading, body] of updates) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  if (!original.startsWith(heading)) throw new Error(`${name}: unexpected current heading`);
  const separator = original.indexOf('\n---\n');
  if (separator < 0) throw new Error(`${name}: historical-section separator missing`);
  fs.writeFileSync(file, body + original.slice(separator), 'utf8');
  process.stdout.write(`${name}: H934 handoff written; prior sections retained\n`);
}
