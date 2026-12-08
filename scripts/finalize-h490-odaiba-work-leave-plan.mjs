import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const check = validation.checks.find((row) => row.name.startsWith('H490 '));
must(summary.latest_research_batch === 'H490' && validation.passed === 497 && validation.failed === 0 && check?.status === 'PASS', 'H490 needs its 497/497 research validation pass before finalizing.');
Object.assign(summary, {
  h490_validated: true,
  h490_validation_passed: validation.passed,
  h490_validation_failed: validation.failed,
  h490_validation_scope: validation.scope,
  h490_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '497/497 PASS after H490; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H490 stores one author’s Dec 28 report that 平嶋夏海 was returning to Odaiba events and the author’s early-leave request. Approval, attendance and exact member as-run presence are unknown. One non-counted member-event candidate is added; no identity, year or date-presence fact is added.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H490｜2005-12-28お台場工作早退申請與平嶋夏海復帰報告（研究驗收497/497 PASS）

- 重用うみのひの日記2005年年檔，新增1項FAN_TESTIMONY、1個schedule-context group event及平嶋夏海1列未計數成員事件候選。新增0身份／人年／日期presence；2005成員題材數不變。全索引2047來源／2158主張／1537團體事件／5398成員候選；421身份／1298來源支持人年（完整分母unknown）／3611日期事實；矩陣477列／476 checks／459 gap。
- 作者表示平嶋夏海由當日起回到お台場活動，並記錄自己無法用有給、提交早退申請及預期收入受影響。申請是否批准、作者有否到場、平嶋於13:30實際出演皆未知；未存作者帳號、雇主或具體工資數字。
- [H490研究稿](docs/research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)把「請假／收入取捨／照常工作／錯過後回看」寫成情境草稿；排程候選不計成員年度題材，不作已實演證據。runtime、存檔、replay、凍結v0.11未改，未實玩。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：497/497 PASS、0 FAIL（研究資料／凍結v0.11完整性，不代表可玩或實玩）。未跑build／game／browser tests。
- 待查：官方活動時刻表、正式出演者、早退批准、作者到場與入場規則。下一步繼續找具名公開工作或群體記憶，但只有排程的成員候選不會被計為實際工作。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  must(text.startsWith('## H489｜'), `${path} no longer starts with H489.`);
  write(path, status + text);
}

const checkpoint = `## Latest checkpoint — H490 (research validator 497/497 PASS)

H490 reuses one contemporary 2005 personal year archive. It records a fan’s statement that 平嶋夏海 was returning to Odaiba events and that the author could not use paid leave and filed an early-leave request with an anticipated income effect. Approval, attendance, the exact 13:30 cast and official terms are unknown; no fan name, employer or wage amount is stored. One non-counted member schedule candidate is added, with zero identity, person-year or date-presence additions. Totals: 2047 sources / 2158 claims / 1537 group events / 5398 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3611 date facts; history ledger 477 rows / 476 checks / 459 gaps.

- Report: docs/research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md
- Backup: output/r15/backups/H490-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 497/497 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: continue early public-history work; distinguish scheduled member context from an evidenced as-run appearance.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H489', '## Latest checkpoint — H490'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H489', '## Current checkpoint — H490'],
]) {
  let text = read(path);
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H489 checkpoint not found.`);
  write(path, text.slice(0, index) + checkpoint.replace('## Latest checkpoint — H490', replacement) + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H490 (validator 497/497 PASS)

H490 records a single fan archive’s Dec 28 schedule context for 平嶋夏海 and the author’s intended early departure from work. Neither the author’s attendance nor the member’s exact 13:30 appearance is confirmed. This is one uncounted member-event candidate, with no new year or date fact. We omit the author’s identity, employer and exact wage amount. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H490 report](docs/research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md).

`;
let readme = read('README.md');
must(readme.includes('## Latest research checkpoint — H489'), 'README H489 checkpoint missing.');
write('README.md', readme.replace('## Latest research checkpoint — H489', readmeTop + '## Latest research checkpoint — H489'));

const reportSummary = `# H490研究摘要｜2005-12-28お台場復帰報告與工作請假意向

重用一份同期年檔摘錄，新增1項FAN_TESTIMONY、1個排程／工作限制group event及平嶋夏海1列未計數成員候選。新增0身份／人年／日期presence；完整人年分母unknown。2047來源／2158主張／1537團體事件／5398成員候選；421身份／1298個已知人年（完整分母unknown）／3611日期事實；矩陣477列／476 checks／459 gap。作者稱平嶋由當日起回到お台場活動，並說自己提交早退工作申請；申請批准、本人到場、成員於標題的13:30時段實際出演均未證實。為減少個人資料，只保留匿名、定性工作限制，不存帳號、雇主或確切工資。研究驗收497/497 PASS、0 FAIL，只驗資料與凍結v0.11完整性，不代表實玩；runtime／存檔／replay／凍結v0.11未改。詳見[H490](docs/research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)。

`;
let research = read('RESEARCH_REPORT.md');
must(research.startsWith('# H489'), 'Research report does not start with H489 as expected.');
write('RESEARCH_REPORT.md', reportSummary + research);

let inventory = read('SOURCE_INVENTORY.md');
must(inventory.startsWith('## H489'), 'Source inventory does not start with H489 as expected.');
write('SOURCE_INVENTORY.md', inventory.replace('## H489重用來源', '## H490重用來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2049 | うみのひの日記 2005年年檔 | https://uminohi.hatenadiary.org/archive/2005 | C；同一頁在H488、H489已收錄，本批重用12月28日13:30活動標題下的作者早退申請與平嶋夏海「回到お台場活動」報告；不證明實際成行或出演。 |\n\n## H489重用來源'));

const qa = read('docs/qa/history-interactions.md');
write('docs/qa/history-interactions.md', qa
  .replace('H487–H489增補單人現場路徑與一筆具名部分觀察材料', 'H487–H490增補單人現場、具名部分觀察及工作請假情境材料')
  .replace('[H489渡邊志穂單日觀察](../research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)；母數unknown', '[H489渡邊志穂單日觀察](../research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)、[H490平嶋夏海排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)；母數unknown')
  .replace('[H489下班後趕場與具名部分觀察](../research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)屬研究／創作草案', '[H489下班後趕場與具名部分觀察](../research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md)、[H490早退申請及排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)屬研究／創作草案'));

console.log(JSON.stringify({ batch: 'H490', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));
