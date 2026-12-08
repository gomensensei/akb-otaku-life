import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H540' || summary.h540_validated !== true || summary.h540_validation_passed !== 547 || summary.h540_validation_failed !== 0) {
  throw new Error('H540 close requires the actual 547/547 PASS.');
}

const checkpoint = [
  '## Latest research checkpoint — H540 (designated validator 547/547 PASS)',
  '',
  'H540 records AKB48 Official Blog’s July 17–22, 2007 planned「BINGO!」release-handshake schedule: 19 slots across 石丸ソフト１、石丸ソフト２ and ヤマギワソフト, with 41 unique named schedule candidates. The official month archive lists the article under July 2007, but neither page shows its exact publication day. The notice states CD-purchase ticket eligibility, limited tickets/stock, time limits, one selected member per handshake, and that planned lineups could change. No as-run roster, slot completion, individual attendance, price, odds or player travel/access is inferred. Adds 2 sources / 1 claim / 1 group schedule event / 41 uncounted member candidates; 0 identities, counted topics, member-years or date-presence facts. Totals: 2126 sources / 2235 claims / 1591 group events / 5550 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3673 date facts; matrix 525 rows / 524 checks / 507 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.',
  '',
  'Report: [H540](docs/research/akb-2007-bingo-release-handshake-schedule-h540.md). Pre-apply backup: output/r15/backups/H540-2026-11-19-preapply/. The designated validator node scripts/validate-r15-research.mjs passed 547/547 with 0 failures. A follow-up schema repair added the explicit 2007 event-year field to the 41 uncounted schedule candidates; no presence or member-year count was added. This checks research indexing and frozen-v0.11 integrity only, not runtime or gameplay. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: continue source-led 2007 research with deduplication, maintaining the boundary between announced, completed and personally attended events.',
].join('\n');

const reportPath = 'docs/research/akb-2007-bingo-release-handshake-schedule-h540.md';
let report = read(reportPath);
if (!report.includes('指定研究驗收器待執行。')) throw new Error('Unexpected H540 report status; inspect before closing.');
report = report.replace('指定研究驗收器待執行。runtime／存檔／replay／凍結v0.11不變。', '指定 `node scripts/validate-r15-research.mjs`：547/547 PASS、0 FAIL；僅驗研究資料與凍結v0.11完整性，不代表runtime／存檔／replay／實玩。runtime／存檔／replay／凍結v0.11不變。');
write(reportPath, report);

const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
if (!progress.startsWith('# H539')) throw new Error('Unexpected PROGRESS.md top checkpoint; inspect before closing H540.');
progress = '# H540｜「BINGO!」發售週跨店握手會官方排程（研究驗收547/547 PASS）\n\n- 2126 sources / 2235 claims / 1591 group events / 5550 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3673 date facts; matrix 525 rows / 524 checks / 507 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified。\n- 新增2來源（官方文章＋官方月索引）／1主張／1跨日群體排程事件／41個未計數具名排程候選；19個預定時段，分布於石丸ソフト１、石丸ソフト２、ヤマギワソフト。0新增身份、人年、date-presence或已計數人年題材。\n- 官方公告列CD購買券、數量限制、可能售罄、時限、每次選一位及預定名單可更改；確切發布日、場次實況、個別到場、價格與抽選機率未核。研究稿：[H540](docs/research/akb-2007-bingo-release-handshake-schedule-h540.md)；備份：output/r15/backups/H540-2026-11-19-preapply/。\n- 指定 `node scripts/validate-r15-research.mjs`：547/547 PASS、0 FAIL。H540仍為research-only；runtime／存檔／replay／凍結v0.11不變。完整人年分母unknown。\n\n### 未完成／下一步\n\n- 去重後繼續查2007年其他媒介、地域公開工作、官方公告及粉絲接觸；分開記錄排程、實際舉行及個人出席，選擇故事保留工作／學校／金錢／路程分支。\n\n' + progress;
write(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = read(taskPath);
if (!tasks.startsWith('## H539')) throw new Error('Unexpected TASKS.md top checkpoint; inspect before closing H540.');
tasks = '## H540｜「BINGO!」發售週握手會官方預定排程與選擇限制\n\n- [x] 直讀AKB48官方博客正文及官方2007年7月月索引；把確切發布日保留unknown。\n- [x] 抽取17–22日共19個預定場次、41個唯一具名排程候選及多店／時限／購買券規則。\n- [x] 所有姓名按現有成員canonical identity連結（菊地彩香保留來源字形並使用既有別名identity）；候選不計成員題材，不建presence日期或新身份、人年。\n- [x] 新增來源、claim、群體排程事件、41候選、驗收矩陣與 research-only 故事草稿；修復候選event_year欄位並重跑指定驗證器：547/547 PASS、0 FAIL。\n- [x] 更新進度、來源清單、交接、成員覆蓋說明；runtime／存檔／replay／v0.11不變。\n\n' + tasks;
write(taskPath, tasks);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
if (!inventory.startsWith('## H539')) throw new Error('Unexpected SOURCE_INVENTORY.md top checkpoint; inspect before closing H540.');
inventory = '## H540新增來源｜「BINGO!」發售週跨店握手會排程\n\n- **AKB15-S2129**：[AKB48 Official Blog：握手会参加メンバー決定](https://ameblo.jp/akihabara48/entry-10039921936.html)。官方正文列2007-07-17至22共19個預定場次、41個唯一姓名，並交代購買券、數量、時限、成員選擇及名單可能更改。頁面沒有可見發布日，不能證明每場如期舉行或個別出席。\n- **AKB15-S2130**：[AKB48 Official Blog：2007年7月月別アーカイブ 第3頁](https://ameblo.jp/akihabara48/archive3-200707.html)。確認標題列於官方7月索引；只證明月份，不給日級時間。\n- H540新增2來源／1主張／1群體排程事件／41個未計數排程候選；0身份、人年、date-presence；1 matrix gap。指定驗收547/547 PASS；research-only。研究稿：[H540](docs/research/akb-2007-bingo-release-handshake-schedule-h540.md)\n\n' + inventory;
write(inventoryPath, inventory);

for (const path of ['RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md']) {
  let content = read(path);
  if (!content.startsWith('## Latest research checkpoint — H539')) throw new Error('Unexpected checkpoint order in ' + path + '; inspect before closing H540.');
  write(path, checkpoint + '\n\n' + content);
}

const coveragePath = 'docs/research/akb-member-generation-coverage.md';
let coverage = read(coveragePath);
if (!coverage.startsWith('H539')) throw new Error('Unexpected member-generation coverage note; inspect before closing H540.');
coverage = 'H540（2026-11-19）為官方握手會預定排程新增41筆具名候選，涵蓋多個既有期別／team路徑；菊地彩香以來源姓名連回既有菊地あやか別名identity。這些是預定名單，不計成員年度題材、不新增日期presence或會員人年。完整分母仍unknown。\n\n' + coverage;
write(coveragePath, coverage);

console.log(JSON.stringify({
  batch: 'H540',
  validation: '547/547 PASS',
  totals: '2126 sources / 2235 claims / 1591 events / 5550 member candidates / 3673 date facts / matrix 525 rows, 524 checks, 507 gaps',
  docs_updated: [progressPath, taskPath, inventoryPath, 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', reportPath, coveragePath],
}, null, 2));
