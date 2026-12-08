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
const check = validation.checks.find((row) => row.name.startsWith('H494 '));
must(summary.latest_research_batch === 'H494' && validation.passed === 501 && validation.failed === 0 && check?.status === 'PASS', 'H494 needs its 501/501 research validation pass before finalizing.');
must(summary.sources === 2052 && summary.claims === 2164 && summary.group_event_research_rows === 1542 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 481 && summary.history_matrix_gaps === 463, 'H494 summary counters do not match the validated batch.');

Object.assign(summary, {
  h494_validated: true,
  h494_validation_passed: validation.passed,
  h494_validation_failed: validation.failed,
  h494_validation_scope: validation.scope,
  h494_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '501/501 PASS after H494; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H494 audits the first-handshake origin story using a 2015 scholarly secondary article (Dec 16) and a 2020 interview-based report (Dec 15). The group event remains at month precision; exact date, equipment cause, named lineup, attendance and access remain unverified. No member, year or date-presence facts were added.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H494｜2005年首次握手會起源說法與日期差異（研究驗收501/501 PASS）

- 新增2份後出來源、2項主張及1個群體事件。2015年學術文章記為12月16日及音響故障；2020年訪談整理文章記為12月15日及劇場電力故障。兩者日期相差一天，且都不是同期官方公告；兩來源是否相互獨立unknown。主事件只存2005年12月，不選定單日或故障說法。
- [H494研究稿](docs/research/akb-2005-first-handshake-origin-date-conflict-h494.md)未推觀眾人數、具名成員、參加資格、合照規則或玩家親歷；新增0成員候選／身份／人年／日期presence。全索引2052來源／2164主張／1542群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣481列／480 checks／463 gap。
- 情境提案只保留「預定觀劇遇上突發變動」和不同工作／交通行程如何改變玩家選擇；仍為research-only，未接runtime、未實玩。runtime、存檔、replay及凍結v0.11未改。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：501/501 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表可玩）；未跑build／game／browser tests。
- 待查：當日原始公告、參加者同期記錄及可追溯的2013年對談書原文；日期、技術原因、成員名單和現場規則仍未核。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H493｜')) write(path, status + text);
  else must(text.startsWith('## H494｜') && text.includes('[H494研究稿]'), `${path} does not contain the H494 checkpoint.`);
}

const checkpoint = `## Latest checkpoint — H494 (research validator 501/501 PASS)

H494 records a later scholarly account placing the first-handshake origin story on Dec 16, 2005 and a 2020 interview-based article dating the failure to Dec 15. Both are secondary sources; the second does not identify which interviewee supports the date, and source independence is unknown. The group event stays at month precision; failure cause, named cast, audience, access and exact as-run format remain unverified. Totals: 2052 sources / 2164 claims / 1542 group events / 5399 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3612 date facts; history ledger 481 rows / 480 checks / 463 gaps.

- Report: docs/research/akb-2005-first-handshake-origin-date-conflict-h494.md
- Backup: output/r15/backups/H494-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 501/501 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: keep looking for contemporary records or inspect the 2013 interview-book source trail before adding a precise day or player-access rules.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H493', '## Latest checkpoint — H494'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H493', '## Current checkpoint — H494'],
]) {
  const text = read(path);
  if (text.includes(replacement)) continue;
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H493 checkpoint not found.`);
  write(path, text.slice(0, index) + checkpoint.replace('## Latest checkpoint — H494', replacement) + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H494 (validator 501/501 PASS)

H494 keeps the first-handshake origin story at December 2005 month precision: a 2015 research paper says Dec 16, while a 2020 interview-based report says Dec 15. Both are retrospective secondary sources, and the exact date, equipment failure, cast and access rules remain unverified. Research-only group history; no player attendance or later CD-ticket rules inferred. Runtime/save/replay/frozen v0.11 unchanged. See [H494 report](docs/research/akb-2005-first-handshake-origin-date-conflict-h494.md).

`;
let readme = read('README.md');
if (!readme.includes('## Latest research checkpoint — H494')) {
  must(readme.includes('## Latest research checkpoint — H493'), 'README H493 checkpoint missing.');
  write('README.md', readme.replace('## Latest research checkpoint — H493', readmeTop + '## Latest research checkpoint — H493'));
}

const reportSummary = `# H494研究摘要｜2005年首次握手會起源說法與日期差異

新增2份後出次級來源、2項主張、1個group-only事件及1筆矩陣缺口；沒有成員候選、身份、人年或日期presence增補。2052來源／2164主張／1542群體事件／5399成員候選；421身份／1298個已知人年（完整分母unknown）／3612日期事實；矩陣481列／480 checks／463 gap。2015年學術文章記2005-12-16及音響故障；2020年訪談整理記2005-12-15及電源故障。兩者均非同期官方記錄，來源獨立性unknown，因此事件只到月份，成員、觀眾、資格與現場形式均不推。研究驗收501/501 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H494](docs/research/akb-2005-first-handshake-origin-date-conflict-h494.md)。

`;
let research = read('RESEARCH_REPORT.md');
if (!research.startsWith('# H494')) {
  must(research.startsWith('# H493'), 'Research report does not start with H493 as expected.');
  write('RESEARCH_REPORT.md', reportSummary + research);
}

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.startsWith('## H494新增來源')) {
  must(inventory.startsWith('## H493新增來源'), 'Source inventory does not start with H493 as expected.');
  const inventoryTop = `## H494新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2053 | 李世暉，〈AKB48風潮與日本音樂市場的創新模式〉，《全球化與多元文化學報》 | https://ah.lib.nccu.edu.tw/bitstream/140.119/98772/1/11-31.pdf | B；2015年研究文章後出轉述12月16日音響故障、取消公演及最初握手活動，註腳引用秋元康、田原總一朗2013年對談書；非同期公告。 |
| AKB15-S2054 | 久保内信行，〈AKB48が初めて握手をしたとき〉 | https://note.com/tabloid/n/n56c1f2a91f5c | B；2020年訪談整理型文章把電力故障及取消公演記為12月15日；受訪者對日期的直接歸因與同期原始資料未見，與12月16日次級來源衝突。 |

`;
  write('SOURCE_INVENTORY.md', inventoryTop + inventory);
}

const qaPath = 'docs/qa/history-interactions.md';
let qa = read(qaPath).replace('480列／479項檢查／462項研究缺口', '481列／480項檢查／463項研究缺口');
if (!qa.includes('H487–H494增補')) qa = qa.replace(/H487–H493增補[^。]*/, 'H487–H494增補單人現場、工作限制、劇場觀眾記憶、官方公告及首次握手會日期差異資料');
if (!qa.includes('[H494首次握手會起源說法及日期差異]')) qa = qa.replace(/\[H493對談報告及整理券公告\]\([^)]*\)/, '$&、[H494首次握手會起源說法及日期差異](../research/akb-2005-first-handshake-origin-date-conflict-h494.md)');
must(qa.includes('481列／480項檢查／463項研究缺口') && qa.includes('[H494首次握手會起源說法及日期差異]'), 'QA ledger failed to record H494 or the current counts.');
write(qaPath, qa);

console.log(JSON.stringify({ batch: 'H494', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));
