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
const h504 = validation.checks.find((row) => row.name.startsWith('H504 '));
must(summary.latest_research_batch === 'H504' && validation.passed === 511 && validation.failed === 0 && h504?.status === 'PASS', 'H504 needs the full 511/511 research validation pass before finalizing.');
must(summary.sources === 2065 && summary.claims === 2178 && summary.group_event_research_rows === 1552 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 491 && summary.history_matrix_gaps === 473, 'H504 summary counters do not match the validated batch.');

Object.assign(summary, {
  h504_validated: true, h504_validation_passed: validation.passed, h504_validation_failed: validation.failed,
  h504_validation_scope: validation.scope, h504_runtime_changed: false,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation_note: '511/511 PASS after H504; research-data and frozen-v0.11 integrity only, not access, seat assignment, actual occupancy, runtime, simulation, save/replay migration or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H504 adds the official May 2006 notice for one theater performance: stated capacity 275, 88 chair seats, a tighter fourth-row arrangement and ongoing layout experimentation. Exact day, allocation, standing layout and actual seat use are unknown. Group-only research; no runtime changes.',
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
put('output/r15-summary.json', summary);

const status = `## H504｜劇場單場275人容量、88張椅子與座位配置試行（研究驗收511/511 PASS）

- 新增1份直接開啟的AKB48 Official Blog公告、1項主張、1個group-only單場座位事件及1筆矩陣缺口。官方5月檔案中的公告寫當日演出容量275人、88張椅子，第四排間距較常時窄；營運方就不便致歉並稱會繼續嘗試不同容納方式與椅子形狀。
- 原文只寫「本日」，日期保留月份精度。未交代座位分配、實際入場／使用數、站席數或長期配置；不以275減88推算站席，也不假設有預留或無障礙資格。新增0成員候選／身份／人年／日期presence。
- 索引合計2065來源／2178主張／1552群體事件／5399成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣491列／490 checks／473 gaps。
- [H504研究稿](docs/research/akb-2006-theater-seating-layout-h504.md)把坐席需求、空間舒適度、改日與略過作為玩家可能考量，不保證任何人拿到椅子或成功入場；H500及H503只作相鄰政策主題，不連成因果。research-only，runtime／存檔／replay／凍結v0.11未改。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：511/511 PASS、0 FAIL，只驗研究資料及凍結v0.11完整性，不代表座位分配或可玩；未跑build／game／browser tests。
- 下一步：繼續從同期資料補地域與生活條件各異的團體經歷；同一篇公告中的不同段落只在存在獨立可玩的史實機制時拆題，不重複建立泛化事件。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H503｜')) write(path, status + text);
  else must(text.startsWith('## H504｜') && text.includes('[H504研究稿]'), `${path} is missing the H504 checkpoint.`);
}

const codexCheckpoint = `## Latest checkpoint — H504 (research validator 511/511 PASS)

H504 adds one directly opened official May 2006 notice for a single theater performance: stated capacity 275, 88 chair seats, a tighter-than-usual fourth-row gap and ongoing layout experimentation. The article body says 本日 and has no exact timestamp, so it remains month-level. Seat allocation, accessibility/reserved status, standing count, attendance and later configuration are unknown; do not subtract chairs from capacity. One group-only event and one matrix gap; no member/year/date-presence additions. Totals: 2065 sources / 2178 claims / 1552 group events / 5399 member candidates; 421 identities / 1298 known source-backed member-years (complete denominator unknown) / 3612 date facts; history ledger 491 rows / 490 checks / 473 gaps.

- Report: docs/research/akb-2006-theater-seating-layout-h504.md
- Backup: output/r15/backups/H504-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 511/511 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged; no gameplay verified.

`;
const debugCheckpoint = `## Current checkpoint — H504 (research validator 511/511 PASS)

H504 records one May 2006 show’s stated 275-person capacity, 88 chair seats and tighter fourth-row spacing. It is not a permanent floor plan or proof of 187 standing places, and the notice gives no seat allocation or attendance. Group-only, month-level research; runtime/save/replay/frozen v0.11 unchanged. Research validator 511/511 PASS, not an access or game test.

`;
for (const [path, checkpoint, latest] of [
  ['CODEX_HANDOFF.md', codexCheckpoint, '## Latest checkpoint — H504'],
  ['DEBUG_HANDOFF.md', debugCheckpoint, '## Current checkpoint — H504'],
  ['README.md', '## Latest research checkpoint — H504 (validator 511/511 PASS)\n\nH504 records one May 2006 theater show’s announced 275-person capacity and 88 chair seats, plus a tighter fourth-row layout trial. Exact date, allocation, accessible/reserved status, standing count and actual use are unknown; month-level, group-only research. Runtime/save/replay/frozen v0.11 unchanged. See [H504 report](docs/research/akb-2006-theater-seating-layout-h504.md).\n\n', '## Latest research checkpoint — H504'],
]) {
  const text = read(path);
  if (!text.startsWith(latest)) write(path, checkpoint + text);
  else must(text.includes('H504') && text.includes('511/511'), `${path} H504 checkpoint is incomplete.`);
}

const reportSummary = `# H504研究摘要｜劇場單場座位配置

新增1份官方公告、1項主張、1個group-only單場座位事件及1筆矩陣研究缺口。官方公告記錄2006年5月某場容量275人、88張椅子，第四排較密並表示會繼續試配置；沒有席位分配、站席數、實際使用、出席人數或長期座位圖。新增0成員候選／身份／人年／日期presence。索引2065來源／2178主張／1552群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣491列／490 checks／473 gap。驗收511/511 PASS，只驗研究資料及凍結v0.11完整性。詳見[H504](docs/research/akb-2006-theater-seating-layout-h504.md)。

`;
const reportText = read('RESEARCH_REPORT.md');
if (reportText.startsWith('# H503研究摘要')) write('RESEARCH_REPORT.md', reportSummary + reportText);
else must(reportText.startsWith('# H504研究摘要'), 'RESEARCH_REPORT.md H504 summary missing.');

const inventory = `## H504新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2067 | AKB48 Official Blog，〈椅子席〉 | https://ameblo.jp/akihabara48/entry-10012309078.html | A；直接開啟單場劇場配置公告與2006年5月官方檔案，記錄容量275、88張椅子及第四排較窄間距／配置試驗。分配、出席／使用、站席數、確切日與後續配置unknown。 |

`;
const inventoryText = read('SOURCE_INVENTORY.md');
if (inventoryText.startsWith('## H503新增來源')) write('SOURCE_INVENTORY.md', inventory + inventoryText);
else must(inventoryText.startsWith('## H504新增來源'), 'SOURCE_INVENTORY.md H504 source block missing.');

let qa = read('docs/qa/history-interactions.md');
const oldBaseline = qa.includes('490列／489項檢查／472項研究缺口') && qa.includes('H487–H503');
const newBaseline = qa.includes('491列／490項檢查／473項研究缺口') && qa.includes('H487–H504');
must(oldBaseline || newBaseline, 'QA matrix H503 baseline changed.');
if (oldBaseline) {
  qa = qa.replace('490列／489項檢查／472項研究缺口', '491列／490項檢查／473項研究缺口');
  qa = qa.replace('H487–H503', 'H487–H504');
}
const h503Tail = '、[H503劇場應援秩序提醒](../research/akb-2006-theater-cheering-manners-h503.md)均屬研究／創作草案';
const h504Tail = '、[H503劇場應援秩序提醒](../research/akb-2006-theater-cheering-manners-h503.md)、[H504單場劇場椅席配置](../research/akb-2006-theater-seating-layout-h504.md)均屬研究／創作草案';
must(qa.includes(h503Tail) || qa.includes('[H504單場劇場椅席配置](../research/akb-2006-theater-seating-layout-h504.md)'), 'QA matrix H503/H504 research links missing.');
if (qa.includes(h503Tail)) qa = qa.replace(h503Tail, h504Tail);
write('docs/qa/history-interactions.md', qa);

console.log(JSON.stringify({ finalized: 'H504', validation: `${validation.passed}/${validation.passed + validation.failed}`, sourceCount: summary.sources, claimCount: summary.claims, groupEventCount: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, matrix: summary.current_history_matrix, backup: 'output/r15/backups/H504-2026-11-18-preapply' }, null, 2));
