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
const check = validation.checks.find((row) => row.name.startsWith('H495 '));
must(summary.latest_research_batch === 'H495' && validation.passed === 502 && validation.failed === 0 && check?.status === 'PASS', 'H495 needs its 502/502 research validation pass before finalizing.');
must(summary.sources === 2053 && summary.claims === 2165 && summary.group_event_research_rows === 1542 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 482 && summary.history_matrix_gaps === 464, 'H495 summary counters do not match the validated batch.');

Object.assign(summary, {
  h495_validated: true,
  h495_validation_passed: validation.passed,
  h495_validation_failed: validation.failed,
  h495_validation_scope: validation.scope,
  h495_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '502/502 PASS after H495; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H495 adds a 2026 Nikkan Gendai anniversary feature to the existing month-level first-handshake origin event. It says Dec 16 and approximately 50 visitors without showing the basis for date or count; the 2020 interview-based Dec 15 account remains. No second event, member/year/date facts or runtime behavior added.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H495｜20周年媒體回顧中的首次握手會日期與約50人到場說法（研究驗收502/502 PASS）

- 新增1份《日刊ゲンダイDIGITAL》20周年回顧來源及1項「該篇報導如此記載」的主張，並更新H494既有group-only事件：該文記為2005-12-16、約50人已到場。沒有展示日期來源、人數底冊或完整名單；匿名製作公司幹部談的是12月8日首演，不能當成12月16日目擊證詞。
- 日期仍有2005-12-15與12-16兩種後出說法；索引事件維持月份精度。新增0群體事件、成員候選／身份／人年／日期presence；全索引2053來源／2165主張／1542群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣482列／481 checks／464 gap。
- [H495補記](docs/research/akb-2005-first-handshake-anniversary-account-h495.md)把「約50人」保留為單一媒體估算，不推為核實人數或遊戲入場率。仍為research-only，runtime、存檔、replay及凍結v0.11未改，未實玩。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：502/502 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表可玩）；未跑build／game／browser tests。
- 待查：同期公告、可辨識的參加者記錄及約50人估算的依據；兩種日期說法的底層來源關係unknown。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H494｜')) write(path, status + text);
  else must(text.startsWith('## H495｜') && text.includes('[H495補記]'), `${path} does not contain the H495 checkpoint.`);
}

const checkpoint = `## Latest checkpoint — H495 (research validator 502/502 PASS)

H495 attaches a Sept 26, 2026 Nikkan Gendai anniversary feature to the existing month-level first-handshake origin event. It reports Dec 16, 2005 and approximately 50 visitors, but gives no visible basis for the date or estimate. A 2020 interview-based account says Dec 15; the event stays at month precision. The feature’s anonymous executive quote refers to the Dec 8 debut and is not treated as a Dec 16 witness statement. No second event, named cast, attendance list, member/year/date fact or runtime mechanic was added. Totals: 2053 sources / 2165 claims / 1542 group events / 5399 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3612 date facts; history ledger 482 rows / 481 checks / 464 gaps.

- Report: docs/research/akb-2005-first-handshake-anniversary-account-h495.md
- Backup: output/r15/backups/H495-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 502/502 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: continue searching for contemporaneous evidence and identify the basis for retrospective date/count claims before using an exact day or access rule.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H494', '## Latest checkpoint — H495'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H494', '## Current checkpoint — H495'],
]) {
  const text = read(path);
  if (text.includes(replacement)) continue;
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H494 checkpoint not found.`);
  write(path, text.slice(0, index) + checkpoint.replace('## Latest checkpoint — H495', replacement) + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H495 (validator 502/502 PASS)

H495 adds a 2026 anniversary feature reporting that the early theater handshake event took place on Dec 16, 2005, with about 50 people present. The visible article does not show the source of the date or count; a 2020 interview-based article says Dec 15. The event remains at month precision, and the Dec 8 anonymous quote is not treated as a Dec 16 eyewitness account. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H495 report](docs/research/akb-2005-first-handshake-anniversary-account-h495.md).

`;
let readme = read('README.md');
if (!readme.includes('## Latest research checkpoint — H495')) {
  must(readme.includes('## Latest research checkpoint — H494'), 'README H494 checkpoint missing.');
  write('README.md', readme.replace('## Latest research checkpoint — H494', readmeTop + '## Latest research checkpoint — H494'));
}

const reportSummary = `# H495研究摘要｜20周年回顧中的首次握手會日期與約50人說法

新增1份後出媒體來源、1項主張並更新H494既有group-only起源事件；未新增第二個群體事件、成員候選、身份、人年或日期presence。2053來源／2165主張／1542群體事件／5399成員候選；421身份／1298個已知人年（完整分母unknown）／3612日期事實；矩陣482列／481 checks／464 gap。日刊ゲンダイ2026-09-26回顧記12月16日及約50人；2020年訪談整理記12月15日；2015年研究文章亦記12月16日。日期和約50人的依據未由同期原始紀錄核實，事件保留月份精度。研究驗收502/502 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H495](docs/research/akb-2005-first-handshake-anniversary-account-h495.md)。

`;
let research = read('RESEARCH_REPORT.md');
if (!research.startsWith('# H495')) {
  must(research.startsWith('# H494'), 'Research report does not start with H494 as expected.');
  write('RESEARCH_REPORT.md', reportSummary + research);
}

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.startsWith('## H495新增來源')) {
  must(inventory.startsWith('## H494新增來源'), 'Source inventory does not start with H494 as expected.');
  const inventoryTop = `## H495新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2055 | 日刊ゲンダイDIGITAL，〈「会えるアイドル」から「触れ合えるアイドルへ」…偶発的に始まった握手会が広げた可能性〉 | https://www.nikkan-gendai.com/articles/view/geino/393394 | B；2026-09-26周年回顧記2005-12-16及約50人到場；未顯示日期／人數原始依據。匿名幹部引言談12月8日首演，不作12月16日目擊證詞。 |

`;
  write('SOURCE_INVENTORY.md', inventoryTop + inventory);
}

const qaPath = 'docs/qa/history-interactions.md';
let qa = read(qaPath).replace('481列／480項檢查／463項研究缺口', '482列／481項檢查／464項研究缺口');
if (!qa.includes('H487–H495增補')) qa = qa.replace(/H487–H494增補[^。]*/, 'H487–H495增補單人現場、工作限制、劇場記憶、粉絲投稿與首次握手會日期／人數來源差異');
if (!qa.includes('[H495首次握手會20周年回顧補記]')) qa = qa.replace(/\[H494首次握手會起源說法及日期差異\]\([^)]*\)/, '$&、[H495首次握手會20周年回顧補記](../research/akb-2005-first-handshake-anniversary-account-h495.md)');
must(qa.includes('482列／481項檢查／464項研究缺口') && qa.includes('[H495首次握手會20周年回顧補記]'), 'QA ledger failed to record H495 or the current counts.');
write(qaPath, qa);

console.log(JSON.stringify({ batch: 'H495', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));
