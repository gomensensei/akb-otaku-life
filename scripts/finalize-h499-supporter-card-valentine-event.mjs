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
const h499 = validation.checks.find((row) => row.name.startsWith('H499 '));
must(summary.latest_research_batch === 'H499' && validation.passed === 506 && validation.failed === 0 && h499?.status === 'PASS', 'H499 needs the full 506/506 research validation pass before finalizing.');
must(summary.sources === 2060 && summary.claims === 2172 && summary.group_event_research_rows === 1547 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 486 && summary.history_matrix_gaps === 468, 'H499 summary counters do not match the validated batch.');

Object.assign(summary, {
  h499_validated: true,
  h499_validation_passed: validation.passed,
  h499_validation_failed: validation.failed,
  h499_validation_scope: validation.scope,
  h499_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '506/506 PASS after H499; research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, phone service or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H499 adds the official Supporters Card attendance-point/MVP rules and a Valentine theater surprise report with chocolate handoff. Feb. 15–16 repetitions are announced but not confirmed as-run. It updates the anonymous MVP milestone with the rule and keeps the next-month vote announcement unlinked to the April ballot.',
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
put('output/r15-summary.json', summary);

const status = `## H499｜Supporters Card點數累積與劇場情人節驚喜（研究驗收506/506 PASS）

- 新增2份直接開啟的AKB48 Official Blog來源、2項主張、2個group-only事件，並把2月卡片制度公告補至4月8日既有匿名100回MVP紀錄。卡片公告稱2月14日起來場回數換算點數、舊票根可與點數合計至100申請MVP、入場仍抽選；轉點率、卡費、點數有效期及獎勵細節unknown。公告中的「下月投票」沒有規則或結果，不能認定與4月8日投票箱為同一場。
- 情人節帖文事後回顧2月14日驚喜及成員手渡巧克力，並預告同一setlist於2月15–16重演；後兩天是否如期完成仍unknown。官方為Supporters Card導入造成前一日發券延長致歉；「超過250人可能欠番待ち」不視為硬容量。未列歌曲或成員名單，沒有新增成員候選／身份／人年／日期presence。
- 全索引2060來源／2172主張／1547群體事件／5399成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣486列／485 checks／468 gaps。
- [H499研究稿](docs/research/akb-2006-supporter-card-and-valentine-surprise-h499.md)整理長期劇場觀眾、剛入坑者、學生、輪班及遠方粉絲的不同故事入口；屬research-only，不是已實裝MVP、抽選或粉絲度機制。runtime、存檔、replay、凍結v0.11未改。
- 僅執行指定驗收器node scripts/validate-r15-research.mjs：506/506 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表實玩；未跑build／game／browser tests。
- 下一步：繼續擴展2006年劇場可達性與外部宣傳史料；新發現的專用座位／安全安排等題目需另行核對事件日期和實施情況。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H498｜')) write(path, status + text);
  else must(text.startsWith('## H499｜') && text.includes('[H499研究稿]'), `${path} is missing the H499 checkpoint.`);
}

const codexCheckpoint = `## Latest checkpoint — H499 (research validator 506/506 PASS)

H499 adds two directly opened official blog posts: the Feb. 14 Supporters Card change to visit-point recording and a 100 combined old-stub/point MVP threshold, plus a post-event report of a Valentine theater surprise and member chocolate handoff. The Feb. 15–16 repeats are announced, not confirmed complete. Lottery entry remained in place. The announcement that card voting would start next month is not equated with the separately recorded April 8 popularity ballot. The anonymous first-MVP event receives the February system rule as context, not proof of that person’s balance/card use. Two group-only events, no new member/year/date-presence rows. Totals: 2060 sources / 2172 claims / 1547 group events / 5399 member candidates; 421 identities / 1298 known source-backed member-years (complete denominator unknown) / 3612 date facts; history ledger 486 rows / 485 checks / 468 gaps.

- Report: docs/research/akb-2006-supporter-card-and-valentine-surprise-h499.md
- Backup: output/r15/backups/H499-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 506/506 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged; no gameplay verified.

`;
const debugCheckpoint = `## Current checkpoint — H499 (research validator 506/506 PASS)

H499 records the official Supporters Card start and attendance/MVP threshold, and reports the first day of a Valentine theater surprise with chocolate handoff. The repeated setlist/chocolate arrangement for Feb. 15–16 is a schedule notice only. Exact point conversion, fee, card access, ballot relationship, songlist, cast, capacity and later-day completion are unknown. Group-only research; no member/year/date-presence additions. Runtime/save/replay/frozen v0.11 unchanged. Research validator 506/506 PASS, not a game or browser test.

`;
for (const [path, checkpoint, latest] of [
  ['CODEX_HANDOFF.md', codexCheckpoint, '## Latest checkpoint — H499'],
  ['DEBUG_HANDOFF.md', debugCheckpoint, '## Current checkpoint — H499'],
  ['README.md', '## Latest research checkpoint — H499 (validator 506/506 PASS)\n\nH499 records the official 2006 Supporters Card attendance-point/MVP rules and a Valentine surprise with a reported chocolate handoff. It keeps Feb. 15–16 repeats as planned-only, and does not merge the next-month voting announcement with the April ballot. Two group-only events; no member/year/date-presence additions. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H499 report](docs/research/akb-2006-supporter-card-and-valentine-surprise-h499.md).\n\n', '## Latest research checkpoint — H499'],
]) {
  const text = read(path);
  if (text.startsWith(latest)) must(text.includes('H499') && text.includes('506/506'), `${path} H499 checkpoint is incomplete.`);
  else write(path, checkpoint + text);
}

const reportSummary = `# H499研究摘要｜Supporters Card與劇場情人節驚喜

新增2來源、2主張、2個group-only事件，並以2月公告補充4月8日既有匿名100回MVP規則前史。卡片自2月14日起記錄來場點數，舊票根與點數合計100可申請MVP；抽選入場照舊。點數換算率、費用、有效期與「下月投票」規則unknown，未推定與4月投票箱相同。官方情人節帖文回顧2月14日成員手遞巧克力，並預告2月15–16重演；後兩天未核as-run，不記歌曲／成員／硬容量。新增0成員候選／身份／人年／日期presence。全索引2060來源／2172主張／1547群體事件／5399成員候選；421身份／1298人年（完整分母unknown）／3612日期事實；矩陣486列／485 checks／468 gap。驗收506/506 PASS，只驗研究資料及凍結v0.11完整性。詳見[H499](docs/research/akb-2006-supporter-card-and-valentine-surprise-h499.md)。

`;
const reportText = read('RESEARCH_REPORT.md');
if (reportText.startsWith('# H498研究摘要')) write('RESEARCH_REPORT.md', reportSummary + reportText);
else must(reportText.startsWith('# H499研究摘要'), 'RESEARCH_REPORT.md H499 summary missing.');

const inventory = `## H499新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2061 | AKB48 Official Blog，〈サポーターズカード〉 | https://ameblo.jp/akihabara48/entry-10009059864.html | A；直接讀取官方制度公告，2月14日起來場點數卡、舊票根＋點數100達MVP門檻、抽選入場不變，並預告下月投票；精確發文時間、轉點率、卡費、投票規則與結果unknown。 |
| AKB15-S2062 | AKB48 Official Blog，〈バレンタイン！〉 | https://ameblo.jp/akihabara48/entry-10009116596.html | A；直接讀取官方事後回顧，報告2月14日驚喜與巧克力手渡，預告15–16日重演；未列setlist／cast，後兩日未核as-run，250人欠番待ち句不作容量。 |

`;
const inventoryText = read('SOURCE_INVENTORY.md');
if (inventoryText.startsWith('## H498新增來源')) write('SOURCE_INVENTORY.md', inventory + inventoryText);
else must(inventoryText.startsWith('## H499新增來源'), 'SOURCE_INVENTORY.md H499 source block missing.');

let qa = read('docs/qa/history-interactions.md');
must(qa.includes('485列／484項檢查／467項研究缺口') && qa.includes('H487–H498'), 'QA matrix H498 baseline wording changed.');
qa = qa.replace('485列／484項檢查／467項研究缺口', '486列／485項檢查／468項研究缺口');
qa = qa.replace('H487–H498', 'H487–H499');
const oldLink = '[H498新宿DoCoMo與FOMA視像電話](../research/akb-2006-shinjuku-docomo-videophone-h498.md)屬研究／創作草案';
must(qa.includes(oldLink), 'QA matrix H498 research link missing.');
qa = qa.replace(oldLink, `${oldLink}、[H499 Supporters Card與情人節驚喜](../research/akb-2006-supporter-card-and-valentine-surprise-h499.md)屬研究／創作草案`);
write('docs/qa/history-interactions.md', qa);

console.log(JSON.stringify({ batch: 'H499', validated: validation.passed, failed: validation.failed, scope: validation.scope, totals: { sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, historyMatrix: summary.current_history_matrix }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md', 'docs/qa/history-interactions.md'] }, null, 2));
