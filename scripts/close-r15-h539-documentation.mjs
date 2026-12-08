import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H539' || summary.h539_validated !== true || summary.h539_validation_passed !== 546 || summary.h539_validation_failed !== 0) {
  throw new Error('H539 close requires the actual 546/546 PASS.');
}

const checkpoint = [
  '## Latest research checkpoint — H539 (designated validator 546/546 PASS)',
  '',
  'H539 turns RBB TODAY’s July 17, 2007 contemporaneous “BINGO!” selection list into one shared public-work topic for the 18 people named in that article. The official AKB48 catalogue corroborates the July 18 single release date only; it is not used as roster evidence. This selection list is distinct from the H538 website-promotion notice and does not prove any person appeared on the website, attended a live event or recorded on a particular date. Adds 0 sources / 1 claim / 1 group event / 18 shared member-work rows / 18 roster-role date facts; 0 identities or member-years. Totals: 2124 sources / 2234 claims / 1590 group events / 5509 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3673 date facts; matrix 524 rows / 523 checks / 506 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.',
  '',
  'Report: [H539](docs/research/akb-2007-bingo-single-selection-roster-h539.md). Both pre-apply backups are preserved under output/r15/backups/H539-2026-11-19-preapply/ and output/r15/backups/H539-2026-11-19-preapply-retry1/. The designated validator node scripts/validate-r15-research.mjs passed 546/546 with 0 failures after cumulative historical assertions were reconciled with H539’s 18 valid shared-topic additions. This checks research indexing and frozen-v0.11 integrity only; it does not establish runtime or gameplay. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: continue a deduplicated source-led 2007 public-work or fan-access topic, keeping group evidence shared and unverified access limits explicit.',
].join('\n');

const reportPath = 'docs/research/akb-2007-bingo-single-selection-roster-h539.md';
let report = read(reportPath);
if (!report.includes('指定驗收器待執行。')) throw new Error('Unexpected H539 report status; inspect before closing.');
report = report.replace('指定驗收器待執行。runtime／存檔／replay／凍結v0.11不變。', '指定 `node scripts/validate-r15-research.mjs`：546/546 PASS、0 FAIL；驗收只核研究資料與凍結v0.11完整性，不代表runtime／存檔／replay／實玩。runtime／存檔／replay／凍結v0.11不變。');
write(reportPath, report);

const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
if (!progress.startsWith('# H538')) throw new Error('Unexpected PROGRESS.md top checkpoint; inspect before closing H539.');
progress = '# H539｜4th Single「BINGO!」選拔名單的同期報道（研究驗收546/546 PASS）\n\n- 2124 sources / 2234 claims / 1590 group events / 5509 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3673 date facts; matrix 524 rows / 523 checks / 506 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified。\n- 新增0來源／1主張／1選拔名冊群體事件／18名既有成員共用工作題材／18筆報道名冊role date facts；0新身份、人年。RBB TODAY是18人名單直接來源；AKB官方目錄只交叉確認2007-07-18發售日，不證明網頁出鏡、錄音日或個別現場出席。\n- 研究稿：[H539](docs/research/akb-2007-bingo-single-selection-roster-h539.md)；保留原始及retry1兩份套用前備份。指定驗收器 `node scripts/validate-r15-research.mjs`：546/546 PASS、0 FAIL。此前驗證器把歷史累計斷言當成固定名冊數；現已修正為保留批次基線、承認H539新增題材。\n- H539仍為research-only；runtime／存檔／replay／凍結v0.11不變。成員完整人年分母仍unknown。\n\n### 未完成／下一步\n\n- 去重後續查2007年不同媒介、地域公開工作或粉絲接觸；不把單曲選拔名冊重覆算作網站出鏡／握手／現場活動。\n\n' + progress;
write(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = read(taskPath);
if (!tasks.startsWith('## H538')) throw new Error('Unexpected TASKS.md top checkpoint; inspect before closing H539.');
tasks = '## H539｜「BINGO!」單曲選拔名冊共享成員題材\n\n- [x] 核對RBB TODAY 2007-07-17同期報道中的18名單曲選拔者；以AKB官方目錄只確認2007-07-18發售日。\n- [x] 與H538網站企劃、7月20日抽選活動及7月22日握手安排分開；不推定網站出鏡、錄音日或個別實體出席。\n- [x] 為18名既有成員新增同一共享公開工作題材及來源限定名冊日期事實；不新增身份、人年或來源。\n- [x] 更新歷史累積驗收條件，保留H538基線及H539增量；指定 `node scripts/validate-r15-research.mjs`：546/546 PASS、0 FAIL。\n- [x] 更新研究稿、來源清單、驗收矩陣、進度與交接；research-only，runtime／存檔／replay／v0.11不變。\n\n' + tasks;
write(taskPath, tasks);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
if (!inventory.startsWith('## H538')) throw new Error('Unexpected SOURCE_INVENTORY.md top checkpoint; inspect before closing H539.');
inventory = '## H539來源使用｜「BINGO!」單曲選拔名冊\n\n- 重用 **AKB15-S2127**：[RBB TODAY：今夜AKB48がサイトジャックであなたに“BINGO!”](https://www.rbbtoday.com/article/2007/07/17/43485.html)。同期文章直接列出18名「今回の選抜メンバー」；此來源已在H538入庫，本批不重複新增來源。\n- 重用 **AKB15-S2128**：[AKB48官方Discography 2007作品](https://www.akb48.co.jp/about/discography/?category=2)。直接確認「BINGO!」於2007-07-18發售，不作選拔名單來源。\n- H539新增0來源／1主張／1群體事件／18個共享成員題材及18筆名冊日期事實；0身份／人年；1個matrix gap；指定驗收546/546 PASS、research-only。研究稿：[H539](docs/research/akb-2007-bingo-single-selection-roster-h539.md)\n\n' + inventory;
write(inventoryPath, inventory);

for (const path of ['RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md']) {
  let content = read(path);
  if (!content.startsWith('## Latest research checkpoint — H538')) throw new Error('Unexpected checkpoint order in ' + path + '; inspect before closing H539.');
  write(path, checkpoint + '\n\n' + content);
}

const coveragePath = 'docs/research/akb-member-generation-coverage.md';
let coverage = read(coveragePath);
if (!coverage.startsWith('H538')) throw new Error('Unexpected member-generation coverage note; inspect before closing H539.');
coverage = 'H539（2026-11-19）從RBB TODAY的同期報道為18名被列作「BINGO!」單曲選拔者加入同一共享工作題材及來源限定名冊日期事實；不代表網站出鏡或個別錄音／現場出席。既有人年有新增題材，沒有新增身份或人年，完整分母仍unknown。\n\n' + coverage;
write(coveragePath, coverage);

console.log(JSON.stringify({
  batch: 'H539',
  validation: '546/546 PASS',
  totals: '2124 sources / 2234 claims / 1590 events / 5509 member candidates / 3673 date facts / matrix 524 rows, 523 checks, 506 gaps',
  docs_updated: [progressPath, taskPath, inventoryPath, 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', reportPath, coveragePath],
}, null, 2));
