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
const check = validation.checks.find((row) => row.name.startsWith('H493 '));
must(summary.latest_research_batch === 'H493' && validation.passed === 500 && validation.failed === 0 && check?.status === 'PASS', 'H493 needs its 500/500 research validation pass before finalizing.');
must(summary.sources === 2050 && summary.claims === 2162 && summary.group_event_research_rows === 1541 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 480 && summary.history_matrix_gaps === 462, 'H493 summary counters do not match the validated batch.');

Object.assign(summary, {
  h493_validated: true,
  h493_validation_passed: validation.passed,
  h493_validation_failed: validation.failed,
  h493_validation_scope: validation.scope,
  h493_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '500/500 PASS after H493; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H493 records one official contemporary blog report of an earlier producer/customer conversation and a separate explicit Dec 25, 2005 start date for purchase-order numbered tickets with 18:30 ordered entry. Conversation date, participants and effects remain unknown; ticket inventory, sales start and other routes remain unknown. Group-only, with no member, year or date-presence additions.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H493｜2005年劇場觀眾對談記錄與12月25日起整理券入場（研究驗收500/500 PASS）

- 新增1份直接開啟的AKB48 Official Blog同期公告、1項官方主張及2個群體事件：一是未標明日期、參與者或邀請方式的公演後顧客對談報告；二是公告明載自2005-12-25起按購票先後發放整理券、18:30按號碼入場。公告沒有交代售票開始時間、票數、座位保證、供應情況或其他入場途徑，不推作抽選或完整票務制度。
- 對談作者的感受只歸因於作者本人；不推成公開意見箱、粉絲共識、決策影響或玩家可接觸製作人。新增0成員候選／身份／人年／日期presence；總計2050來源／2162主張／1541群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣480列／479 checks／462 gap。
- [H493研究稿](docs/research/akb-2005-theater-fan-dialogue-and-numbered-entry-h493.md)提供按工作、課業及交通衡量赴場、略過或日後回看等情境，仍為research-only，未接入runtime、未實玩。runtime、存檔、replay及凍結v0.11未改。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：500/500 PASS、0 FAIL（只驗研究資料與凍結v0.11完整性，不代表玩法接入或實玩）；未跑build／game／browser tests。
- 待查：官方網誌原頁刊登時間及2005-12-16首次握手會的可追溯來源；取消公演與首場握手會之因果說法未核實，不補入遊戲史實。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H492｜')) write(path, status + text);
  else must(text.startsWith('## H493｜') && text.includes('[H493研究稿]'), `${path} does not contain the H493 checkpoint.`);
}

const checkpoint = `## Latest checkpoint — H493 (research validator 500/500 PASS)

H493 adds one directly opened contemporary AKB48 Official Blog post and two separate group-only records: a limited report of an earlier post-performance conversation between producer 秋元康 and several unnamed customers, and a ticket notice explicitly effective Dec 25, 2005, numbering tickets in purchase order with 18:30 ordered entry. The conversation date, participants, invitation path and consequences are unknown. Ticket sale start, count, seating, availability and other routes are unknown; this is not labeled a lottery or complete ticket policy. Totals: 2050 sources / 2162 claims / 1541 group events / 5399 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3612 date facts; history ledger 480 rows / 479 checks / 462 gaps.

- Report: docs/research/akb-2005-theater-fan-dialogue-and-numbered-entry-h493.md
- Backup: output/r15/backups/H493-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 500/500 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: continue early-history source work; audit the claimed first handshake date separately from the unverified story that a cancelled performance caused it.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H492', '## Latest checkpoint — H493'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H492', '## Current checkpoint — H493'],
]) {
  const text = read(path);
  if (text.includes(replacement)) continue;
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H492 checkpoint not found.`);
  write(path, text.slice(0, index) + checkpoint.replace('## Latest checkpoint — H493', replacement) + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H493 (validator 500/500 PASS)

H493 records one official 2005 blog report of a limited producer/customer conversation and the separate notice that, from Dec 25, tickets were numbered in purchase order for 18:30 ordered entry. The conversation date and participants are unknown; the ticket notice does not give sale start, inventory, seating or other routes. Research-only group history; no player access, staff response, lottery or complete policy is inferred. Runtime/save/replay/frozen v0.11 unchanged. See [H493 report](docs/research/akb-2005-theater-fan-dialogue-and-numbered-entry-h493.md).

`;
let readme = read('README.md');
if (!readme.includes('## Latest research checkpoint — H493')) {
  must(readme.includes('## Latest research checkpoint — H492'), 'README H492 checkpoint missing.');
  write('README.md', readme.replace('## Latest research checkpoint — H492', readmeTop + '## Latest research checkpoint — H492'));
}

const reportSummary = `# H493研究摘要｜2005年劇場顧客對談與整理券入場

新增1份官方同期網誌來源、1項主張、2個group-only事件及1筆矩陣缺口；沒有成員候選、身份、人年或日期presence增補。2050來源／2162主張／1541群體事件／5399成員候選；421身份／1298個已知人年（完整分母unknown）／3612日期事實；矩陣480列／479 checks／462 gap。來源分別記錄日期不明的製作人與數位顧客對談，以及明載自2005-12-25起按購票先後取得整理券、18:30按號碼入場。對談日期、參與者、邀請方式及後續影響unknown；售票時間、票數、座位、供應及其他入場方式unknown。研究驗收500/500 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H493](docs/research/akb-2005-theater-fan-dialogue-and-numbered-entry-h493.md)。

`;
let research = read('RESEARCH_REPORT.md');
if (!research.startsWith('# H493')) {
  must(research.startsWith('# H492'), 'Research report does not start with H492 as expected.');
  write('RESEARCH_REPORT.md', reportSummary + research);
}

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.startsWith('## H493新增來源')) {
must(inventory.startsWith('## H492新增來源'), 'Source inventory does not start with H492 as expected.');
const inventoryTop = `## H493新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2052 | AKB48 Official Blog「お知らせ」：製作人與顧客對談報告、整理券入場通知 | https://ameblo.jp/akihabara48/entry-10007381564.html | A；直接開啟的官方同期網誌。對談僅稱先前公演後有幾位顧客，日期／對象／邀請方式／後續unknown；另載2005-12-25起按購票先後發整理券、18:30依號碼入場，完整票務條件unknown。 |

`;
write('SOURCE_INVENTORY.md', inventoryTop + inventory);
}

const qaPath = 'docs/qa/history-interactions.md';
let qa = read(qaPath).replace('479列／478項檢查／461項研究缺口', '480列／479項檢查／462項研究缺口');
if (!qa.includes('H487–H493增補')) qa = qa.replace(/H487–H492增補[^。]*/, 'H487–H493增補單人現場、具名部分觀察、工作請假、同期觀眾MVP記憶、官方粉絲攝影投稿構想與整理券公告');
if (!qa.includes('[H493對談報告及整理券公告]')) qa = qa.replace(/\[H492お台場粉絲攝影投稿構想\]\([^)]*\)/, '$&、[H493對談報告及整理券公告](../research/akb-2005-theater-fan-dialogue-and-numbered-entry-h493.md)');
must(qa.includes('480列／479項檢查／462項研究缺口') && qa.includes('[H493對談報告及整理券公告]'), 'QA ledger failed to record H493 or the current counts.');
write(qaPath, qa);

console.log(JSON.stringify({ batch: 'H493', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));
