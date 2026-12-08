import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const updates = new Map([
  ['CODEX_HANDOFF.md', {
    startsWith: '# Latest handoff｜H932',
    body: `# Latest handoff｜H933 isolated shadow-source preview

- H933 artifacts: \`scripts/preview-h933-shadow-sources.mjs\`, \`scripts/verify-h933-shadow-sources.mjs\`, \`docs/research/akb-h877-shadow-source-preview-h933.md\`, \`docs/qa/h933-shadow-source-preview-static-acceptance.md\`, \`output/h933/shadow-source-preview-h933.json\`, plus three shadow copies under \`output/h933/shadow/src/sim/\`.
- The builder source-hash-pins frozen \`.119\`, \`.120\` and active \`.124\` life sources; \`--plan-only\` is read-only and \`--write\` refuses an existing \`output/h933\`. All three source hashes remained unchanged. Verifier matched source/output SHA-256, UTF-8 byte counts, status flags and zero residuals for the limited known signatures.
- Preview separates both election identifiers/helpers/choice owners and both Request Hour helpers/options, while preserving the distinct content routes. Six H932 syntax/string signatures were addressed in generated copies. This is a deterministic text rewrite, not a parser or compiler result.
- Updated H877 matrix with static-only H877-I: 187 features remain; H877 remains \`runtime_code_wired_unverified\`, \`runtime_verified=false\`. No router, source snapshot, schema, save, RNG, history facts or player data changed. No compiler/build/test/save-load/replay ran.
- Next entry H934: read-only consumer/owner audit across the three shadows against H930. Keep dispatcher disconnected. A parser-only feasibility gate would be separate from runtime, save and replay acceptance.
- Calendar tracking remains 2005–2025 closed-year current-index inventory 21/21; 2026 announced schedule is projected through Dec 31 in simulation, while factual as-run stays unverified. Full roster/event-family denominators and overall game completion remain unknown/null.`
  }],
  ['DEBUG_HANDOFF.md', {
    startsWith: '# 最新DEBUG／驗收交接｜H932',
    body: `# 最新DEBUG／驗收交接｜H933 isolated shadow-source preview

- 產物：\`scripts/preview-h933-shadow-sources.mjs\`、\`scripts/verify-h933-shadow-sources.mjs\`、H933研究／QA及 \`output/h933/shadow-source-preview-h933.json\`；3個shadow life copies在 \`output/h933/shadow/src/sim/\`。
- 固定hash輸入：\`.119\` efe618…391f7d、\`.120\` fec5de…7537da7、active \`.124\` a70839…e164225c。寫後source/output SHA與UTF-8 byte count逐檔相符；已知本輪簽名殘留均為0。這只驗明列簽名，不是完整parser成功。
- H877 matrix新增H877-I記錄靜態預覽；feature數187、feature runtime_verified=false。shadow未接router。凍結source、dispatcher、schema/save、RNG及玩家資料無改。
- 沒有跑compiler/build/Vitest/save-load/replay；不得以H933宣稱可解析、舊存檔相容或H877 runtime acceptance完成。
- 下一入口H934：核對重命名後的moment、response、choices連線；核對完成後另提parser-only feasibility gate，不接正式dispatcher。`
  }],
]);

for (const [name, update] of updates) {
  const target = path.join(ROOT, name);
  const original = fs.readFileSync(target, 'utf8');
  if (!original.startsWith(update.startsWith)) throw new Error(`${name}: unexpected current heading`);
  const separator = original.indexOf('\n---\n');
  if (separator < 0) throw new Error(`${name}: missing historical-section separator`);
  fs.writeFileSync(target, update.body + original.slice(separator), 'utf8');
  process.stdout.write(`${name}: latest section replaced; historical content retained\n`);
}
