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
const h502 = validation.checks.find((row) => row.name.startsWith('H502 '));
must(summary.latest_research_batch === 'H502' && validation.passed === 509 && validation.failed === 0 && h502?.status === 'PASS', 'H502 needs the full 509/509 research validation pass before finalizing.');
must(summary.sources === 2063 && summary.claims === 2176 && summary.group_event_research_rows === 1550 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 489 && summary.history_matrix_gaps === 471, 'H502 summary counters do not match the validated batch.');

Object.assign(summary, {
  h502_validated: true, h502_validation_passed: validation.passed, h502_validation_failed: validation.failed,
  h502_validation_scope: validation.scope, h502_runtime_changed: false,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation_note: '509/509 PASS after H502; research-data and frozen-v0.11 integrity only, not letter delivery, reading, replies, runtime, simulation, save/replay migration or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H502 reuses the directly reopened official spring radio-schedule post to capture a separate Team A rehearsal/fan-letter notice: theater letters were accepted, but same-day handoff during Apr. 1–14 preparations for the Apr. 15 stage was not guaranteed. Individual delivery, reading and reply are unknown. One group-only event; no runtime changes.',
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
put('output/r15-summary.json', summary);

const status = `## H502｜Team A排練期間劇場代收信件與轉交時間不保證（研究驗收509/509 PASS）

- 重用1份已直接開啟的AKB48 Official Blog公告，新增1項主張、1個group-only劇場信件處理事件及1筆矩陣缺口。官方表示Team A須於2006年4月1–14日準備4月15日新公演；劇場會代收粉絲信，但不能保證當日交到成員手上。
- 告示只證明「當日轉交不保證」，不表示拒收或所有信件都延遲。實際轉交、閱讀、回覆及成員是否認得寄件者均unknown；未新增成員候選／身份／人年／日期presence。
- 索引合計2063來源／2176主張／1550群體事件／5399成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣489列／488 checks／471 gaps。
- [H502研究稿](docs/research/akb-2006-team-a-letter-delivery-delay-h502.md)把寄信、暫存、略過及不期待回信分成玩家可能選擇，不虛構成員私人回應；仍為research-only，未接入runtime。存檔、replay及凍結v0.11未改。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：509/509 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不驗實際投遞或遊戲；未跑build／game／browser tests。
- 下一步：沿2006年官方月檔找新題材；對同一篇來源先補足獨立史實，不把節目與信件等同一日期的不同機制重複包裝成成員名場面。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H501｜')) write(path, status + text);
  else must(text.startsWith('## H502｜') && text.includes('[H502研究稿]'), `${path} is missing the H502 checkpoint.`);
}

const codexCheckpoint = `## Latest checkpoint — H502 (research validator 509/509 PASS)

H502 reuses one directly reopened official AKB48 blog post to record a separate Team A rehearsal/fan-letter handling notice. The post says Team A prepared its Apr. 15 new stage during Apr. 1–14; theater letters were accepted, but same-day handoff was not guaranteed. It does not establish refusal, actual delivery date, reading, reply or member recognition. One group-only event and one matrix gap; no new source, member/year/date-presence rows. Totals: 2063 sources / 2176 claims / 1550 group events / 5399 member candidates; 421 identities / 1298 known source-backed member-years (complete denominator unknown) / 3612 date facts; history ledger 489 rows / 488 checks / 471 gaps.

- Report: docs/research/akb-2006-team-a-letter-delivery-delay-h502.md
- Backup: output/r15/backups/H502-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 509/509 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged; no gameplay verified.

`;
const debugCheckpoint = `## Current checkpoint — H502 (research validator 509/509 PASS)

H502 adds a claim and group-only event to reused official source AKB15-S1493. The theater accepted letters during Team A’s Apr. 1–14 preparation for the Apr. 15 stage, but delivery that day was not guaranteed. Individual receipt/read/reply remains unknown. Research-only, no member rows or runtime changes; validator 509/509 PASS, not a mail or game test.

`;
for (const [path, checkpoint, latest] of [
  ['CODEX_HANDOFF.md', codexCheckpoint, '## Latest checkpoint — H502'],
  ['DEBUG_HANDOFF.md', debugCheckpoint, '## Current checkpoint — H502'],
  ['README.md', '## Latest research checkpoint — H502 (validator 509/509 PASS)\n\nH502 reuses an official spring 2006 blog notice for the Team A Apr. 1–14 rehearsal period before the Apr. 15 stage. The theater accepted letters but could not guarantee same-day handoff; individual delivery, reading and replies are unknown. One group-only event, no new source/member rows. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H502 report](docs/research/akb-2006-team-a-letter-delivery-delay-h502.md).\n\n', '## Latest research checkpoint — H502'],
]) {
  const text = read(path);
  if (!text.startsWith(latest)) write(path, checkpoint + text);
  else must(text.includes('H502') && text.includes('509/509'), `${path} H502 checkpoint is incomplete.`);
}

const reportSummary = `# H502研究摘要｜Team A新公演排練與信件處理

重用1個官方來源，新增1項主張、1個group-only事件及1筆矩陣研究缺口。2006年4月1–14日Team A為4月15日新公演排練，劇場仍代收粉絲信，但不保證當日轉交。實際投遞、閱讀、回覆和成員認出寄件者unknown。新增0來源／成員候選／身份／人年／日期presence；總索引2063來源／2176主張／1550群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣489列／488 checks／471 gap。驗收509/509 PASS，只驗研究資料與凍結v0.11完整性。詳見[H502](docs/research/akb-2006-team-a-letter-delivery-delay-h502.md)。

`;
const reportText = read('RESEARCH_REPORT.md');
if (reportText.startsWith('# H501研究摘要')) write('RESEARCH_REPORT.md', reportSummary + reportText);
else must(reportText.startsWith('# H502研究摘要'), 'RESEARCH_REPORT.md H502 summary missing.');

const inventory = `## H502重用來源與新增題材

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S1493（重用） | AKB48 Official Blog，〈AKBラジオレギュラー決定！！〉 | https://ameblo.jp/akihabara48/entry-10010784912.html | A；同篇來源原用於三個電台安排，本次補記4月1–14日Team A新公演排練、劇場代收信件但不保證當日轉交。個別信件送達、閱讀或回覆unknown。 |

`;
const inventoryText = read('SOURCE_INVENTORY.md');
if (inventoryText.startsWith('## H501新增來源')) write('SOURCE_INVENTORY.md', inventory + inventoryText);
else must(inventoryText.startsWith('## H502重用來源'), 'SOURCE_INVENTORY.md H502 reused-source block missing.');

let qa = read('docs/qa/history-interactions.md');
const oldBaseline = qa.includes('488列／487項檢查／470項研究缺口') && qa.includes('H487–H501');
const newBaseline = qa.includes('489列／488項檢查／471項研究缺口') && qa.includes('H487–H502');
must(oldBaseline || newBaseline, 'QA matrix H501 baseline changed.');
if (oldBaseline) {
  qa = qa.replace('488列／487項檢查／470項研究缺口', '489列／488項檢查／471項研究缺口');
  qa = qa.replace('H487–H501', 'H487–H502');
}
const h501Tail = '、[H501《桜の花びらたち》關西地方活動](../research/akb-2006-sakura-kansai-regional-events-h501.md)均屬研究／創作草案';
const h502Tail = '、[H501《桜の花びらたち》關西地方活動](../research/akb-2006-sakura-kansai-regional-events-h501.md)、[H502Team A排練與信件轉交](../research/akb-2006-team-a-letter-delivery-delay-h502.md)均屬研究／創作草案';
must(qa.includes(h501Tail) || qa.includes('[H502Team A排練與信件轉交](../research/akb-2006-team-a-letter-delivery-delay-h502.md)'), 'QA matrix H501/H502 research links missing.');
if (qa.includes(h501Tail)) qa = qa.replace(h501Tail, h502Tail);
write('docs/qa/history-interactions.md', qa);

console.log(JSON.stringify({ finalized: 'H502', validation: `${validation.passed}/${validation.passed + validation.failed}`, sourceCount: summary.sources, claimCount: summary.claims, groupEventCount: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, matrix: summary.current_history_matrix, backup: 'output/r15/backups/H502-2026-11-18-preapply' }, null, 2));
