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
const check = validation.checks.find((row) => row.name.startsWith('H492 '));
must(summary.latest_research_batch === 'H492' && validation.passed === 499 && validation.failed === 0 && check?.status === 'PASS', 'H492 needs its 499/499 research validation pass before finalizing.');
Object.assign(summary, {
  h492_validated: true,
  h492_validation_passed: validation.passed,
  h492_validation_failed: validation.failed,
  h492_validation_scope: validation.scope,
  h492_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '499/499 PASS after H492; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H492 records one directly opened official December 2005 blog notice proposing a photo-book fan-photo page, with print/CD-R-at-theater or postal submission. The exact publication date, relative photo dates and contest/publication outcome remain unknown. It adds one group-only creative-participation seed, with no member, year or date fact.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H492｜2005年お台場写真集粉絲投稿構想與創作路徑（研究驗收499/499 PASS）

- 新增1份AKB48 Official Blog同期公告、1項官方主張及1個群體層級粉絲創作事件。公告提出写真集中的お台場投稿頁，接受到劇場交紙本／CD-R或郵寄；要求投稿者提供姓名、地址和聯絡資料。未存郵寄地址、照片或個人作品。
- 公告在官方2005年12月文章檔，但頁面未顯示確切發文日；「明日」「3日」不能換算為絕對場次。公告是提案及投稿方法，不代表比賽舉行、照片被選或收錄。新增0成員候選／身份／人年／日期presence。
- [H492研究稿](docs/research/akb-2005-odaiba-fan-photo-contest-notice-h492.md)提供整理投稿、保留照片、先查時間、略過或因個資欄位而不投稿等研究情境；沒有真實投稿流程、玩家個資蒐集或成員回應。全索引2049來源／2161主張／1539團體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣479列／478 checks／461 gap。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：499/499 PASS、0 FAIL（研究資料及凍結v0.11完整性，不代表玩法接入或實玩）。未跑build／game／browser tests。runtime、存檔、replay及凍結v0.11未改。
- 待查：原文發文日、相對日期對應場次、投稿數及写真集刊載情況。下一步查核2005-12-16首次握手會的公開來源，先分開「官方回顧確認日期」與「二手資料所述公演取消原因」；未取得足夠來源時保留日期事件而不擴寫細節。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  must(text.startsWith('## H491｜'), `${path} no longer starts with H491.`);
  write(path, status + text);
}

const checkpoint = `## Latest checkpoint — H492 (research validator 499/499 PASS)

H492 adds one directly opened official blog notice from the December 2005 archive. It proposed an Odaiba fan-photo page for a photo book and listed print/CD-R hand-in at the theater or postal submission. The article does not display its exact publication timestamp; “tomorrow” and “the 3rd” therefore remain unresolved relative dates. Submissions, winners and publication are unknown. This is a group-only creative-participation seed, with zero member candidates, identities, person-years or date-presence facts. Totals: 2049 sources / 2161 claims / 1539 group events / 5399 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3612 date facts; history ledger 479 rows / 478 checks / 461 gaps.

- Report: docs/research/akb-2005-odaiba-fan-photo-contest-notice-h492.md
- Backup: output/r15/backups/H492-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 499/499 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: source-audit the 2005-12-16 first-handshake date and separately assess the secondary claim that a canceled performance led to the first event; keep unsupported mechanics unresolved.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H491', '## Latest checkpoint — H492'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H491', '## Current checkpoint — H492'],
]) {
  const text = read(path);
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H491 checkpoint not found.`);
  write(path, text.slice(0, index) + checkpoint.replace('## Latest checkpoint — H492', replacement) + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H492 (validator 499/499 PASS)

H492 records an official December 2005 blog proposal for an Odaiba fan-photo page in a photo book. The post offers theater hand-in of prints/CD-R or postal submission and asks for contact fields; exact posting day, relative photo dates, submissions and publication results are unknown. Research-only, group-level story seed. No real data collection, member rows or date facts; runtime/save/replay/frozen v0.11 unchanged. See [H492 report](docs/research/akb-2005-odaiba-fan-photo-contest-notice-h492.md).

`;
let readme = read('README.md');
must(readme.includes('## Latest research checkpoint — H491'), 'README H491 checkpoint missing.');
write('README.md', readme.replace('## Latest research checkpoint — H491', readmeTop + '## Latest research checkpoint — H491'));

const reportSummary = `# H492研究摘要｜2005年お台場写真集投稿構想與粉絲創作路徑

新增1份官方同期部落格公告、1項主張、1個group-only事件及1筆矩陣缺口；沒有成員候選、身份、人年、日期presence或個資增補。2049來源／2161主張／1539團體事件／5399成員候選；421身份／1298個已知人年（完整分母unknown）／3612日期事實；矩陣479列／478 checks／461 gap。公告提出写真集的粉絲攝影頁及紙本、CD-R劇場交件或郵寄辦法，並要求投稿欄位包含姓名、地址與聯絡資料；確切刊登日及「明日」「3日」所指日期、投稿、評選與刊載結果均unknown。研究驗收499/499 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H492](docs/research/akb-2005-odaiba-fan-photo-contest-notice-h492.md)。

`;
let research = read('RESEARCH_REPORT.md');
must(research.startsWith('# H491'), 'Research report does not start with H491 as expected.');
write('RESEARCH_REPORT.md', reportSummary + research);

let inventory = read('SOURCE_INVENTORY.md');
must(inventory.startsWith('## H491新增與重用來源'), 'Source inventory does not start with H491 as expected.');
const inventoryTop = `## H492新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2051 | AKB48 Official Blog「AKB48劇場からお知らせ。」：お台場写真コンテスト投稿案 | https://ameblo.jp/akihabara48/entry-10007555326.html | A；官方2005年12月同期公告提出写真集粉絲照片頁及紙本、CD-R劇場交件或郵寄。文章精確日期、相對拍攝日期、投稿與出版結果unknown。 |

`;
write('SOURCE_INVENTORY.md', inventoryTop + inventory);

const qaPath = 'docs/qa/history-interactions.md';
let qa = read(qaPath)
  .replace('478列／477項檢查／460項研究缺口', '479列／478項檢查／461項研究缺口')
  .replace('H487–H491增補單人現場、具名部分觀察、工作請假及同期觀眾MVP記憶材料', 'H487–H492增補單人現場、具名部分觀察、工作請假、同期觀眾MVP記憶及官方粉絲攝影投稿構想')
  .replace('[H490平嶋夏海排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)、[H491平嶋夏海劇場MC單日題材](../research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)；母數unknown', '[H490平嶋夏海排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)、[H491平嶋夏海劇場MC單日題材](../research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)；母數unknown')
  .replace('[H491劇場MC及MVP同期記憶](../research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)屬研究／創作草案', '[H491劇場MC及MVP同期記憶](../research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)、[H492お台場粉絲攝影投稿構想](../research/akb-2005-odaiba-fan-photo-contest-notice-h492.md)屬研究／創作草案');
must(qa.includes('479列／478項檢查／461項研究缺口') && qa.includes('[H492お台場粉絲攝影投稿構想]'), 'QA ledger failed to record H492 or the current counts.');
write(qaPath, qa);

console.log(JSON.stringify({ batch: 'H492', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));

