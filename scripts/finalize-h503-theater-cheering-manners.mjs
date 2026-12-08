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
const h503 = validation.checks.find((row) => row.name.startsWith('H503 '));
must(summary.latest_research_batch === 'H503' && validation.passed === 510 && validation.failed === 0 && h503?.status === 'PASS', 'H503 needs the full 510/510 research validation pass before finalizing.');
must(summary.sources === 2064 && summary.claims === 2177 && summary.group_event_research_rows === 1551 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 490 && summary.history_matrix_gaps === 472, 'H503 summary counters do not match the validated batch.');

Object.assign(summary, {
  h503_validated: true, h503_validation_passed: validation.passed, h503_validation_failed: validation.failed,
  h503_validation_scope: validation.scope, h503_runtime_changed: false,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation_note: '510/510 PASS after H503; research-data and frozen-v0.11 integrity only, not theater access, conduct enforcement, audience opinion, runtime, simulation, save/replay migration or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H503 adds the official May 2006 theater cheering/manners notice: moshing/pushing, diving onto other audience members and abusive heckling were prohibited; ordinary cheering/movement were not. Complaint prevalence and enforcement remain unmeasured. Group-only research; no runtime changes.',
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
put('output/r15-summary.json', summary);

const status = `## H503｜劇場應援界線、三類禁行行為與觀眾秩序提醒（研究驗收510/510 PASS）

- 新增1份直接開啟的AKB48 Official Blog公告、1項主張、1個group-only劇場秩序事件及1筆矩陣缺口。官方點名禁止mosh／推擠、跳到其他觀眾身上的dive及誹謗／中傷式野次；同文澄清不是要求觀眾全程靜音或完全不動。
- 官方作者稱近期收到多封投訴並轉述一位可能不再入場者，屬管理方所見與個別轉述，沒有調查、比例、事件統計或執法紀錄；不把它寫成全體粉絲文化。事件日期維持2006年5月月份精度，新增0成員候選／身份／人年／日期presence。
- 索引合計2064來源／2177主張／1551群體事件／5399成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣490列／489 checks／472 gaps。
- [H503研究稿](docs/research/akb-2006-theater-cheering-manners-h503.md)提出高聲但不傷人的應援、留出安全空間、求助、離場或略過等原創玩家情境；這些不是個別史實，也未接入runtime。H500專用席只作相鄰主題，不建立因果。存檔、replay及凍結v0.11未改。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：510/510 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表現場行為／處分或遊戲實測；未跑build／game／browser tests。
- 下一步：持續從同期官方資料擴展活動、媒體與粉絲環境題材；保留個別來源的範圍與樣本限制，不把管理方收到的意見當作粉絲普遍行為。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H502｜')) write(path, status + text);
  else must(text.startsWith('## H503｜') && text.includes('[H503研究稿]'), `${path} is missing the H503 checkpoint.`);
}

const codexCheckpoint = `## Latest checkpoint — H503 (research validator 510/510 PASS)

H503 adds one directly opened official May 2006 theater conduct notice. It explicitly prohibits moshing/pushing, diving onto other audience members, and abusive heckling, while clarifying that ordinary cheering and movement are not banned. Complaints and a possible non-return are management-reported impressions, not a survey; prevalence, incident counts and enforcement outcomes remain unknown. One group-only event and one matrix gap; no member/year/date-presence additions. Totals: 2064 sources / 2177 claims / 1551 group events / 5399 member candidates; 421 identities / 1298 known source-backed member-years (complete denominator unknown) / 3612 date facts; history ledger 490 rows / 489 checks / 472 gaps.

- Report: docs/research/akb-2006-theater-cheering-manners-h503.md
- Backup: output/r15/backups/H503-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 510/510 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged; no gameplay verified.

`;
const debugCheckpoint = `## Current checkpoint — H503 (research validator 510/510 PASS)

H503 records the official May 2006 list of three prohibited theater behaviors and the distinction that ordinary cheers/movement remained allowed. The reported complaints are not survey data; no incident, named fan or actual removal is documented. Group-only, month-level research; runtime/save/replay/frozen v0.11 unchanged. Research validator 510/510 PASS, not an enforcement or game test.

`;
for (const [path, checkpoint, latest] of [
  ['CODEX_HANDOFF.md', codexCheckpoint, '## Latest checkpoint — H503'],
  ['DEBUG_HANDOFF.md', debugCheckpoint, '## Current checkpoint — H503'],
  ['README.md', '## Latest research checkpoint — H503 (validator 510/510 PASS)\n\nH503 records the official May 2006 theater conduct reminder: moshing/pushing, diving onto other viewers and abusive heckling were prohibited, while ordinary cheering and movement were not. Complaints are management-reported, without a survey or enforcement log. Group-only, month-level, research-only; runtime/save/replay/frozen v0.11 unchanged. See [H503 report](docs/research/akb-2006-theater-cheering-manners-h503.md).\n\n', '## Latest research checkpoint — H503'],
]) {
  const text = read(path);
  if (!text.startsWith(latest)) write(path, checkpoint + text);
  else must(text.includes('H503') && text.includes('510/510'), `${path} H503 checkpoint is incomplete.`);
}

const reportSummary = `# H503研究摘要｜劇場應援規則與觀眾秩序

新增1份官方公告、1項主張、1個group-only劇場秩序事件及1筆矩陣研究缺口。公告列明mosh／推擠、dive至其他觀眾身上及誹謗／中傷式野次為禁行行為，同時說明不要求禁聲或完全不動。官方投訴描述沒有比例或調查，不代表全體粉絲；沒有執法紀錄。新增0成員候選／身份／人年／日期presence。索引2064來源／2177主張／1551群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣490列／489 checks／472 gap。驗收510/510 PASS，只驗研究資料及凍結v0.11完整性。詳見[H503](docs/research/akb-2006-theater-cheering-manners-h503.md)。

`;
const reportText = read('RESEARCH_REPORT.md');
if (reportText.startsWith('# H502研究摘要')) write('RESEARCH_REPORT.md', reportSummary + reportText);
else must(reportText.startsWith('# H503研究摘要'), 'RESEARCH_REPORT.md H503 summary missing.');

const inventory = `## H503新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2066 | AKB48 Official Blog，〈応援方法〉 | https://ameblo.jp/akihabara48/entry-10012234309.html | A；直接開啟2006年5月劇場應援公告，列mosh／push、dive及惡意野次禁令，並說普通應援／移動非禁令。投訴頻率、代表性、事件數與實際處分unknown。 |

`;
const inventoryText = read('SOURCE_INVENTORY.md');
if (inventoryText.startsWith('## H502重用來源')) write('SOURCE_INVENTORY.md', inventory + inventoryText);
else must(inventoryText.startsWith('## H503新增來源'), 'SOURCE_INVENTORY.md H503 source block missing.');

let qa = read('docs/qa/history-interactions.md');
const oldBaseline = qa.includes('489列／488項檢查／471項研究缺口') && qa.includes('H487–H502');
const newBaseline = qa.includes('490列／489項檢查／472項研究缺口') && qa.includes('H487–H503');
must(oldBaseline || newBaseline, 'QA matrix H502 baseline changed.');
if (oldBaseline) {
  qa = qa.replace('489列／488項檢查／471項研究缺口', '490列／489項檢查／472項研究缺口');
  qa = qa.replace('H487–H502', 'H487–H503');
}
const h502Tail = '、[H502Team A排練與信件轉交](../research/akb-2006-team-a-letter-delivery-delay-h502.md)均屬研究／創作草案';
const h503Tail = '、[H502Team A排練與信件轉交](../research/akb-2006-team-a-letter-delivery-delay-h502.md)、[H503劇場應援秩序提醒](../research/akb-2006-theater-cheering-manners-h503.md)均屬研究／創作草案';
must(qa.includes(h502Tail) || qa.includes('[H503劇場應援秩序提醒](../research/akb-2006-theater-cheering-manners-h503.md)'), 'QA matrix H502/H503 research links missing.');
if (qa.includes(h502Tail)) qa = qa.replace(h502Tail, h503Tail);
write('docs/qa/history-interactions.md', qa);

console.log(JSON.stringify({ finalized: 'H503', validation: `${validation.passed}/${validation.passed + validation.failed}`, sourceCount: summary.sources, claimCount: summary.claims, groupEventCount: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, matrix: summary.current_history_matrix, backup: 'output/r15/backups/H503-2026-11-18-preapply' }, null, 2));
