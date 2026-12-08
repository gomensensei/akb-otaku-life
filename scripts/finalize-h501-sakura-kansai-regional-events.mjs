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
const h501 = validation.checks.find((row) => row.name.startsWith('H501 '));
must(summary.latest_research_batch === 'H501' && validation.passed === 508 && validation.failed === 0 && h501?.status === 'PASS', 'H501 needs the full 508/508 research validation pass before finalizing.');
must(summary.sources === 2063 && summary.claims === 2175 && summary.group_event_research_rows === 1549 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 488 && summary.history_matrix_gaps === 470, 'H501 summary counters do not match the validated batch.');

Object.assign(summary, {
  h501_validated: true,
  h501_validation_passed: validation.passed,
  h501_validation_failed: validation.failed,
  h501_validation_scope: validation.scope,
  h501_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '508/508 PASS after H501; research-data and frozen-v0.11 integrity only, not Osaka/Joshin access, later event completion, runtime, simulation, save/replay migration or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H501 adds two official March 2006 posts about the Sakura no Hanabiratachi regional campaign: Osaka BIG STEP is reported as-run, while Joshin mini-live/games and the later Kanazawa/Takamatsu stops remain announced-only. Exact Osaka date, complete cast and access rules are unknown. Group-only; no runtime changes.',
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
put('output/r15-summary.json', summary);

const status = `## H501｜《桜の花びらたち》關西發行活動與地方巡迴預告（研究驗收508/508 PASS）

- 新增2份直接開啟的AKB48 Official Blog文章、2項主張、1個group-only地域活動事件及1筆矩陣缺口。官方預告大阪《桜の花びらたち》發行活動包含兩地mini-live，Joshin日本橋店另有mini-live與遊戲安排；後續官方帖文回報BIG STEP場次已舉行，並預告3月18日金沢、3月19日高松。大阪日子、Joshin安排完成與否及後兩地是否如期舉行均unknown。
- 所有帖文正文沒有精確刊登時間，官方3月檔案只支持月份；大阪場只存2006年3月。未列完整cast、票價、售票／入場規則、觀眾數或粉絲赴場資料；新增0成員候選／身份／人年／日期presence。
- 索引合計2063來源／2175主張／1549群體事件／5399成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣488列／487 checks／470 gaps。
- [H501研究稿](docs/research/akb-2006-sakura-kansai-regional-events-h501.md)提出關西本地、北陸／四國地方及工作／學校受限玩家的原創故事入口，並保留略過、延後得知及非入場路線；屬research-only，尚未實玩。runtime、存檔、replay、凍結v0.11未改。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：508/508 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表活動流程、門票或遊戲實測；未跑build／game／browser tests。
- 下一步：繼續由2006年官方檔案找具地域和生活條件差異的新題材；若同一campaign已有發售／宣傳主事件，僅補充有獨立日期或存取路線的區域分支，不重複計個人名場面。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H500｜')) write(path, status + text);
  else must(text.startsWith('## H501｜') && text.includes('[H501研究稿]'), `${path} is missing the H501 checkpoint.`);
}

const codexCheckpoint = `## Latest checkpoint — H501 (research validator 508/508 PASS)

H501 adds two directly opened official March 2006 posts about the 桜の花びらたち regional campaign. A contemporaneous notice describes a planned Osaka two-location mini-live, including a Joshin Nihonbashi mini-live/game; a later official post reports that an Osaka BIG STEP event ended and announces Kanazawa (Mar. 18) and Takamatsu (Mar. 19). Keep Osaka at month precision because article timestamps are not visible. Joshin completion and the future stops’ as-run status are unknown. One group-only event and one matrix gap; no member/year/date-presence additions. Totals: 2063 sources / 2175 claims / 1549 group events / 5399 member candidates; 421 identities / 1298 known source-backed member-years (complete denominator unknown) / 3612 date facts; history ledger 488 rows / 487 checks / 470 gaps.

- Report: docs/research/akb-2006-sakura-kansai-regional-events-h501.md
- Backup: output/r15/backups/H501-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 508/508 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged; no gameplay verified.

`;
const debugCheckpoint = `## Current checkpoint — H501 (research validator 508/508 PASS)

H501 records Osaka BIG STEP as an official retrospective, keeps Joshin mini-live/games and the Kanazawa/Takamatsu stops as plans where applicable, and stores the campaign at March precision. Exact Osaka date, full schedule/cast, entry terms and later stops’ completion remain unknown. Group-only research; runtime/save/replay/frozen v0.11 unchanged. Research validator 508/508 PASS, not a ticket or game test.

`;
for (const [path, checkpoint, latest] of [
  ['CODEX_HANDOFF.md', codexCheckpoint, '## Latest checkpoint — H501'],
  ['DEBUG_HANDOFF.md', debugCheckpoint, '## Current checkpoint — H501'],
  ['README.md', '## Latest research checkpoint — H501 (validator 508/508 PASS)\n\nH501 records the official March 2006 Sakura no Hanabiratachi regional campaign: Osaka BIG STEP is reported as-run; Joshin Nihonbashi mini-live/games and the later Kanazawa/Takamatsu stops remain schedule-only where appropriate. Exact Osaka date, full cast and ticket/access terms are unknown. Group-only research; runtime/save/replay/frozen v0.11 unchanged. See [H501 report](docs/research/akb-2006-sakura-kansai-regional-events-h501.md).\n\n', '## Latest research checkpoint — H501'],
]) {
  const text = read(path);
  if (!text.startsWith(latest)) write(path, checkpoint + text);
  else must(text.includes('H501') && text.includes('508/508'), `${path} H501 checkpoint is incomplete.`);
}

const reportSummary = `# H501研究摘要｜《桜の花びらたち》關西與地方活動

新增2份官方3月網誌、2項主張、1個group-only大阪地域活動及1筆矩陣缺口。官方預告大阪雙地點mini-live及Joshin日本橋店遊戲，後續帖文回報BIG STEP活動已結束，並預告3月18日金沢、3月19日高松。大阪精確日期、Joshin項目完成、後續兩站舉行與否、完整cast及售票規則unknown。新增0成員候選／身份／人年／日期presence。索引2063來源／2175主張／1549群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣488列／487 checks／470 gap。驗收508/508 PASS，只驗研究資料與凍結v0.11完整性。詳見[H501](docs/research/akb-2006-sakura-kansai-regional-events-h501.md)。

`;
const reportText = read('RESEARCH_REPORT.md');
if (reportText.startsWith('# H500研究摘要')) write('RESEARCH_REPORT.md', reportSummary + reportText);
else must(reportText.startsWith('# H501研究摘要'), 'RESEARCH_REPORT.md H501 summary missing.');

const inventory = `## H501新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2064 | AKB48 Official Blog，〈イベント〉 | https://ameblo.jp/akihabara48/entry-10010000416.html | A；官方預告《桜の花びらたち》大阪兩地mini-live及Joshin日本橋店遊戲，前篇與相對日期無精確timestamp；票務、成員和as-run細節unknown。 |
| AKB15-S2065 | AKB48 Official Blog，〈名古屋・大阪イベントpart2〉 | https://ameblo.jp/akihabara48/entry-10010121106.html | A；後續帖文回報大阪BIG STEP活動已辦、團體搭新幹線返程，預告3月18日金沢及19日高松；大阪日子和後兩站完成情況unknown。 |

`;
const inventoryText = read('SOURCE_INVENTORY.md');
if (inventoryText.startsWith('## H500新增來源')) write('SOURCE_INVENTORY.md', inventory + inventoryText);
else must(inventoryText.startsWith('## H501新增來源'), 'SOURCE_INVENTORY.md H501 source block missing.');

let qa = read('docs/qa/history-interactions.md');
const oldBaseline = qa.includes('487列／486項檢查／469項研究缺口') && qa.includes('H487–H500');
const newBaseline = qa.includes('488列／487項檢查／470項研究缺口') && qa.includes('H487–H501');
must(oldBaseline || newBaseline, 'QA matrix H500 baseline changed.');
if (oldBaseline) {
  qa = qa.replace('487列／486項檢查／469項研究缺口', '488列／487項檢查／470項研究缺口');
  qa = qa.replace('H487–H500', 'H487–H501');
}
const h500Tail = '、[H500女性・兒童專用席試行](../research/akb-2006-theater-women-children-seats-h500.md)均屬研究／創作草案';
const h501Tail = '、[H500女性・兒童專用席試行](../research/akb-2006-theater-women-children-seats-h500.md)、[H501《桜の花びらたち》關西地方活動](../research/akb-2006-sakura-kansai-regional-events-h501.md)均屬研究／創作草案';
must(qa.includes(h500Tail) || qa.includes('[H501《桜の花びらたち》關西地方活動](../research/akb-2006-sakura-kansai-regional-events-h501.md)'), 'QA matrix H500/H501 research links missing.');
if (qa.includes(h500Tail)) qa = qa.replace(h500Tail, h501Tail);
write('docs/qa/history-interactions.md', qa);

console.log(JSON.stringify({ finalized: 'H501', validation: `${validation.passed}/${validation.passed + validation.failed}`, sourceCount: summary.sources, claimCount: summary.claims, groupEventCount: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, matrix: summary.current_history_matrix, backup: 'output/r15/backups/H501-2026-11-18-preapply' }, null, 2));
