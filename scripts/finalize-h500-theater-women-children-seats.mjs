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
const h500 = validation.checks.find((row) => row.name.startsWith('H500 '));
must(summary.latest_research_batch === 'H500' && validation.passed === 507 && validation.failed === 0 && h500?.status === 'PASS', 'H500 needs the full 507/507 research validation pass before finalizing.');
must(summary.sources === 2061 && summary.claims === 2173 && summary.group_event_research_rows === 1548 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 487 && summary.history_matrix_gaps === 469, 'H500 summary counters do not match the validated batch.');

Object.assign(summary, {
  h500_validated: true,
  h500_validation_passed: validation.passed,
  h500_validation_failed: validation.failed,
  h500_validation_scope: validation.scope,
  h500_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '507/507 PASS after H500; research-data and frozen-v0.11 integrity only, not theater seat availability, runtime, simulation, save/replay migration or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H500 adds the official February 2006 trial of 10 women/children theater seats for crowd-safety reasons; men could use only seats still empty at 19:00. The exact day, allocation, actual use, total capacity and continuation are unknown. Group-only research; no runtime changes.',
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
put('output/r15-summary.json', summary);

const status = `## H500｜劇場女性・兒童專用席10席試行（研究驗收507/507 PASS）

- 新增1份直接開啟的AKB48 Official Blog公告、1項主張、1個group-only劇場政策事件及1筆矩陣研究缺口。公告因近期擁擠及站立區安全疑慮，當日試行10個女性／兒童專用席；19時開演時如仍有空位，男性才可使用。官方月檔確認文章屬2006年2月，但原文只寫「本日」而未顯示精確日期，資料維持月份精度。
- 座位如何分配、如何與一般票務／抽選配合、實際使用數、男性是否取得空位、劇場總容量及政策有否延續均unknown。無具名出演者、成員候選／身份／人年／日期presence新增。
- 索引合計2061來源／2173主張／1548群體事件／5399成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣487列／486 checks／469 gaps。
- [H500研究稿](docs/research/akb-2006-theater-women-children-seats-h500.md)提出同行照顧者、偏好座位的女性觀眾、只能在開演時確認空位的男性觀眾及略過／延後得知等路線；均為research-only，不代表當年人口或保證玩家入場。runtime、存檔、replay、凍結v0.11未改。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：507/507 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表座位、玩法或瀏覽器實測；未跑build／game／browser tests。
- 下一步：繼續沿2006年同期官方及可直接回溯材料擴展劇場入場、地方宣傳與粉絲互動；保留未知母數與未具名團體工作，不為個人覆蓋參考線硬湊事件。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H499｜')) write(path, status + text);
  else must(text.startsWith('## H500｜') && text.includes('[H500研究稿]'), `${path} is missing the H500 checkpoint.`);
}

const codexCheckpoint = `## Latest checkpoint — H500 (research validator 507/507 PASS)

H500 adds one directly opened official February 2006 blog notice for a same-day trial of 10 women/children seats due to crowding and standing-area safety. At 19:00, men could use only seats left vacant; the article body says 本日 and has no visible exact timestamp, so the event remains at month precision. Ticket allocation, actual seat use, theater capacity and later policy are unknown. One group-only event and one matrix gap; no member/year/date-presence additions. Totals: 2061 sources / 2173 claims / 1548 group events / 5399 member candidates; 421 identities / 1298 known source-backed member-years (complete denominator unknown) / 3612 date facts; history ledger 487 rows / 486 checks / 469 gaps.

- Report: docs/research/akb-2006-theater-women-children-seats-h500.md
- Backup: output/r15/backups/H500-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 507/507 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged; no gameplay verified.

`;
const debugCheckpoint = `## Current checkpoint — H500 (research validator 507/507 PASS)

H500 records the official February 2006 one-day trial of 10 women/children seats and the conditional male fallback at 19:00. The exact day, how these seats interacted with the general ticket process, actual use, total theater capacity and whether the policy continued are unknown. Group-only, month-level research; runtime/save/replay/frozen v0.11 unchanged. Research validator 507/507 PASS, not an access or game test.

`;
for (const [path, checkpoint, latest] of [
  ['CODEX_HANDOFF.md', codexCheckpoint, '## Latest checkpoint — H500'],
  ['DEBUG_HANDOFF.md', debugCheckpoint, '## Current checkpoint — H500'],
  ['README.md', '## Latest research checkpoint — H500 (validator 507/507 PASS)\n\nH500 records the official 2006 February trial of 10 women/children seats for crowd-safety reasons and the conditional 19:00 fallback for men if seats remain. Exact day, allocation, use, capacity and continuation are unknown; month-level, group-only research. Runtime/save/replay/frozen v0.11 unchanged. See [H500 report](docs/research/akb-2006-theater-women-children-seats-h500.md).\n\n', '## Latest research checkpoint — H500'],
]) {
  const text = read(path);
  if (!text.startsWith(latest)) write(path, checkpoint + text);
  else must(text.includes('H500') && text.includes('507/507'), `${path} H500 checkpoint is incomplete.`);
}

const reportSummary = `# H500研究摘要｜2006年劇場女性・兒童專用席

新增1份官方公告、1項主張、1個group-only政策事件及1項矩陣研究缺口。公告因站立區擁擠及安全疑慮，當日試行10個女性／兒童專用席，19時開演時如尚有空位男性才可使用；官方文章正文沒有精確日期，僅以2006年2月官方檔案確認月份。席位分配、實際使用、一般票務關係、總容量及政策延續unknown。新增0成員候選／身份／人年／日期presence。索引2061來源／2173主張／1548群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣487列／486 checks／469 gap。驗收507/507 PASS，只驗研究資料與凍結v0.11完整性。詳見[H500](docs/research/akb-2006-theater-women-children-seats-h500.md)。

`;
const reportText = read('RESEARCH_REPORT.md');
if (reportText.startsWith('# H499研究摘要')) write('RESEARCH_REPORT.md', reportSummary + reportText);
else must(reportText.startsWith('# H500研究摘要'), 'RESEARCH_REPORT.md H500 summary missing.');

const inventory = `## H500新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2063 | AKB48 Official Blog，〈女性・児童専用席〉 | https://ameblo.jp/akihabara48/entry-10009015757.html | A；直接開啟官方試行公告及2006年2月官方檔案，記錄10席、安全理由及19時空位才供男性使用。正文只寫「本日」，採月份精度；分配、使用數、總容量、一般票務關係及政策延續unknown。 |

`;
const inventoryText = read('SOURCE_INVENTORY.md');
if (inventoryText.startsWith('## H499新增來源')) write('SOURCE_INVENTORY.md', inventory + inventoryText);
else must(inventoryText.startsWith('## H500新增來源'), 'SOURCE_INVENTORY.md H500 source block missing.');

let qa = read('docs/qa/history-interactions.md');
const oldBaseline = qa.includes('486列／485項檢查／468項研究缺口') && qa.includes('H487–H499');
const newBaseline = qa.includes('487列／486項檢查／469項研究缺口') && qa.includes('H487–H500');
must(oldBaseline || newBaseline, 'QA matrix H499 baseline changed.');
if (oldBaseline) {
  qa = qa.replace('486列／485項檢查／468項研究缺口', '487列／486項檢查／469項研究缺口');
  qa = qa.replace('H487–H499', 'H487–H500');
}
const h499Link = '、[H499 Supporters Card與情人節驚喜](../research/akb-2006-supporter-card-and-valentine-surprise-h499.md)屬研究／創作草案';
const h500Link = '、[H499 Supporters Card與情人節驚喜](../research/akb-2006-supporter-card-and-valentine-surprise-h499.md)、[H500女性・兒童專用席試行](../research/akb-2006-theater-women-children-seats-h500.md)均屬研究／創作草案';
must(qa.includes(h499Link) || qa.includes('[H500女性・兒童專用席試行](../research/akb-2006-theater-women-children-seats-h500.md)'), 'QA matrix H499/H500 research links missing.');
if (qa.includes(h499Link)) qa = qa.replace(h499Link, h500Link);
write('docs/qa/history-interactions.md', qa);

console.log(JSON.stringify({ finalized: 'H500', validation: `${validation.passed}/${validation.passed + validation.failed}`, sourceCount: summary.sources, claimCount: summary.claims, groupEventCount: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, matrix: summary.current_history_matrix, backup: 'output/r15/backups/H500-2026-11-18-preapply' }, null, 2));
