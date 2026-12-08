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
const check = validation.checks.find((row) => row.name.startsWith('H497 '));
must(summary.latest_research_batch === 'H497' && validation.passed === 504 && validation.failed === 0 && check?.status === 'PASS', 'H497 needs its 504/504 research validation pass before finalizing.');
must(summary.sources === 2055 && summary.claims === 2167 && summary.group_event_research_rows === 1543 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 484 && summary.history_matrix_gaps === 466, 'H497 summary counters do not match the validated batch.');

Object.assign(summary, {
  h497_validated: true,
  h497_validation_passed: validation.passed,
  h497_validation_failed: validation.failed,
  h497_validation_scope: validation.scope,
  h497_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '504/504 PASS after H497; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H497 adds one 2011 fan-photo retrospective visible only in search-index excerpts. The writer’s Jan 3, 2006 photo-log/weather memory is attached to the H496 official schedule, but does not establish as-run slots, cast, official photo policy or a general audience experience. No group event or member/year/date-presence row is added.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H497｜お台場攝影回顧中的2006年1月3日個人記憶（研究驗收504/504 PASS）

- 新增1份2011年粉絲攝影回顧搜尋索引摘錄及1項FAN_TESTIMONY主張，附加至H496既有團體排程事件；原文直連cache miss，因此保留低層級。作者把2006-01-03標為個人攝影記錄最後一天，並寫陰天、昏暗和強風，屬單一回憶，不是官方演出完成／拍攝規則或觀眾調查。
- 文章標題提及成田梨紗，但原文未能直讀，本批不新增個人成員題材。新增0群體事件／成員候選／身份／人年／日期presence；全索引2055來源／2167主張／1543群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣484列／483 checks／466 gap。
- [H497研究稿](docs/research/akb-2006-odaiba-photo-retrospective-h497.md)把相機興趣、天候記憶、旅程與多年後查舊相片作為研究草案；不同玩家可到場、拍攝、只看、改行程或多年後回看。沒有複製照片；預定活動仍未核成實演，runtime、存檔、replay及凍結v0.11未改，未實玩。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：504/504 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表可玩）；未跑build／game／browser tests。
- 下一步：繼續找2006年早期有明確題材差異的官方／同期媒體／粉絲記錄；維持「個人回憶、官方預告、as-run證據」分層，成員來源不足可只留團體層。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H496｜')) write(path, status + text);
  else must(text.startsWith('## H497｜') && text.includes('[H497研究稿]'), `${path} does not contain the H497 checkpoint.`);
}

const checkpoint = `## Latest checkpoint — H497 (research validator 504/504 PASS)

H497 adds a 2011 fan-photo retrospective visible only through a search-index excerpt; the original page returned a cache miss. The writer’s dated 2006-01-03 photo-log entry calls it the final day of their photo record and describes overcast, dim, windy conditions. This is one later fan’s memory, not an official as-run report, complete cast, official photo policy or representative audience experience. It attaches to H496’s announced Jan 3 Odaiba schedule without resolving completion. No member candidate/year/date-presence row is added. Totals: 2055 sources / 2167 claims / 1543 group events / 5399 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3612 date facts; history ledger 484 rows / 483 checks / 466 gaps.

- Report: docs/research/akb-2006-odaiba-photo-retrospective-h497.md
- Backup: output/r15/backups/H497-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 504/504 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: continue source-led 2006 research; keep planned schedule, later fan memory and verified as-run evidence distinct.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H496', '## Latest checkpoint — H497'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H496', '## Current checkpoint — H497'],
]) {
  const text = read(path);
  if (text.includes(replacement)) continue;
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H496 checkpoint not found.`);
  const headingReplacement = checkpoint.replace('## Latest checkpoint — H497', replacement);
  write(path, text.slice(0, index) + headingReplacement + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H497 (validator 504/504 PASS)

H497 attaches one search-index-only 2011 fan-photo retrospective to the H496 Jan 3 Odaiba schedule. The writer recalls their own final photo-log day as overcast, dim and windy; this does not confirm official as-run details, full cast, photography rules or a shared audience experience. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H497 report](docs/research/akb-2006-odaiba-photo-retrospective-h497.md).

`;
let readme = read('README.md');
if (!readme.includes('## Latest research checkpoint — H497')) {
  must(readme.includes('## Latest research checkpoint — H496'), 'README H496 checkpoint missing.');
  write('README.md', readme.replace('## Latest research checkpoint — H496', readmeTop + '## Latest research checkpoint — H496'));
}

const reportSummary = `# H497研究摘要｜お台場攝影回顧的單一粉絲記憶

新增1份2011年粉絲相片回顧的搜尋索引摘錄及1項FAN_TESTIMONY主張，附加H496既有元旦お台場事件；沒有新增群體事件、成員候選、身份、人年或日期presence。2055來源／2167主張／1543群體事件／5399成員候選；421身份／1298個已知人年（完整分母unknown）／3612日期事實；矩陣484列／483 checks／466 gap。文章標題提及成田梨紗，原文直連cache miss，故不新增成員出演題材。作者把2006-01-03記作自己的相片記錄最後一天，並描述其個人所見天候；不是官方as-run紀錄、拍攝政策或觀眾共識。指定研究驗收504/504 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H497](docs/research/akb-2006-odaiba-photo-retrospective-h497.md)。

`;
let research = read('RESEARCH_REPORT.md');
if (!research.startsWith('# H497')) {
  must(research.startsWith('# H496'), 'Research report does not start with H496 as expected.');
  write('RESEARCH_REPORT.md', reportSummary + research);
}

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.startsWith('## H497新增來源')) {
  must(inventory.startsWith('## H496新增來源'), 'Source inventory does not start with H496 as expected.');
  const inventoryTop = `## H497新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2057 | つぼくら，〈成田梨紗cの画像で振り返るAKB48 Part.1〉 | https://blog.livedoor.jp/tbkr_essential/archives/881878.html | C；2011-11-23粉絲攝影回顧搜尋摘錄含2006-01-03相片條目及個人天候／攝影記憶；原文cache miss，不作官方as-run、完整cast或拍攝規則。 |

`;
  write('SOURCE_INVENTORY.md', inventoryTop + inventory);
}

const qaPath = 'docs/qa/history-interactions.md';
let qa = read(qaPath)
  .replace('483列／482項檢查／465項研究缺口', '484列／483項檢查／466項研究缺口')
  .replace('H487–H496增補', 'H487–H497增補');
if (!qa.includes('[H497お台場粉絲攝影回顧]')) {
  qa = qa.replace(/\[H496元旦休館及お台場預定安排\]\([^)]*\)/, '$&、[H497お台場粉絲攝影回顧](../research/akb-2006-odaiba-photo-retrospective-h497.md)');
}
must(qa.includes('484列／483項檢查／466項研究缺口') && qa.includes('[H497お台場粉絲攝影回顧]'), 'QA ledger failed to record H497 or the current counts.');
write(qaPath, qa);

console.log(JSON.stringify({ batch: 'H497', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));
