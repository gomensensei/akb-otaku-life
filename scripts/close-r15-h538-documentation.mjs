import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H538' || summary.h538_validated !== true || summary.h538_validation_passed !== 545 || summary.h538_validation_failed !== 0) throw new Error('H538 close requires the actual 545/545 PASS.');

const checkpoint = [
  '## Latest research checkpoint — H538 (designated validator 545/545 PASS)',
  '',
  'H538 records RBB TODAY’s July 17, 2007 advance notice for a planned 36-hour Sony Music Online Japan BINGO! promotion from midnight July 18: a full video-clip stream and member wallpapers. The official AKB48 catalogue confirms the July 18 single release date. The notice also lists 18 single-selected members, but does not prove individual website appearances. No as-run capture, fee/access rule, regional availability, viewer count or player exposure was found. Adds 2 sources / 1 claim / 1 group event / 0 member rows, identities, member-years or date-presence facts. Totals: 2124 sources / 2233 claims / 1589 group events / 5491 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3655 date facts; matrix 523 rows / 522 checks / 505 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.',
  '',
  'Report: [H538](docs/research/akb-2007-bingo-site-jack-online-promotion-h538.md). Pre-apply backup: output/r15/backups/H538-2026-11-19-preapply/. The designated validator node scripts/validate-r15-research.mjs passed 545/545 with 0 failures after the legacy cumulative assertions were made H538-compatible. This validates research-data indexing and frozen-v0.11 integrity only; it does not prove runtime or gameplay. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: continue source-led 2007 material and member work without double-counting the online promo or promoting the 18-name selected lineup into website appearances.',
].join('\n');

const reportPath = 'docs/research/akb-2007-bingo-site-jack-online-promotion-h538.md';
let report = read(reportPath);
report = report.replace('指定研究驗收器待執行；research-only。', '指定 node scripts/validate-r15-research.mjs：545/545 PASS、0 FAIL；驗收只核研究索引與凍結版本完整性，並非遊戲實玩。research-only。');
write(reportPath, report);

const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
if (!progress.startsWith('# H537')) throw new Error('Unexpected PROGRESS.md top checkpoint; inspect before closing H538.');
progress = '# H538｜「BINGO!」發售日的網站限時企劃（研究驗收545/545 PASS）\n\n- 2124 sources / 2233 claims / 1589 group events / 5491 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3655 date facts; matrix 523 rows / 522 checks / 505 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.\n- 新增2來源／1主張／1線上預告事件／0成員候選、人年、身份及日期presence；18名被報道為單曲選拔的人員未被推作網站企劃出演名單。\n- 研究稿：[H538](docs/research/akb-2007-bingo-site-jack-online-promotion-h538.md)；備份：output/r15/backups/H538-2026-11-19-preapply/。指定驗收器：545/545 PASS、0 FAIL；只驗研究資料與凍結v0.11，不代表runtime或實玩。\n- 未核：宣傳是否如期上線、費用／登入、各地可及性、設備條件、觀看人數及重播。runtime／存檔／replay／凍結v0.11不變。\n\n### 未完成／下一步\n\n- 繼續查重後的2007公開工作及粉絲接觸；如整理18人單曲選拔，只作來源明確的共享團體工作，不混入網站出鏡或重覆消費活動。\n\n' + progress;
write(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = read(taskPath);
if (!tasks.startsWith('## H537')) throw new Error('Unexpected TASKS.md top checkpoint; inspect before closing H538.');
tasks = '## H538｜「BINGO!」發售日的網站限時企劃\n\n- [x] 核對RBB TODAY 2007-07-17同期預告及AKB官方單曲目錄，區分預定活動與實際執行。\n- [x] 保存36小時網站企劃、完整MV串流及桌布贈送的公告內容；不推定播放／地區／玩家接觸。\n- [x] 保留RBB所列18名單曲選拔者，但不視為網站出鏡名單；本批0個成員列／身份／人年／date-presence。\n- [x] 更新來源、事件、claim、驗收矩陣與交接；research-only、runtime／存檔／replay／v0.11不變。\n- [x] 指定 node scripts/validate-r15-research.mjs：545/545 PASS、0 FAIL。\n\n' + tasks;
write(taskPath, tasks);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
if (!inventory.startsWith('## H537')) throw new Error('Unexpected SOURCE_INVENTORY.md top checkpoint; inspect before closing H538.');
inventory = '## H538新增來源｜「BINGO!」網站限時預告\n\n- **AKB15-S2127**：[RBB TODAY：今夜AKB48がサイトジャックであなたに“BINGO!”](https://www.rbbtoday.com/article/2007/07/17/43485.html)；同期報道直接列7月18日午夜起36小時的預定線上MV／壁紙企劃及18名單曲選拔者。只證明報道中的預告，未證實實際上線或個人接觸。\n- **AKB15-S2128**：[AKB48官方Discography 2007作品](https://www.akb48.co.jp/about/discography/?category=2)；官方目錄直接確認第4張單曲「BINGO!」於2007-07-18發售。\n- H538新增2來源／1主張／1群體事件／0成員候選、人年、身份及日期presence；1矩陣gap；指定驗收545/545 PASS、research-only。研究稿：[H538](docs/research/akb-2007-bingo-site-jack-online-promotion-h538.md)\n\n' + inventory;
write(inventoryPath, inventory);

for (const path of ['RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md']) {
  let content = read(path);
  if (!content.startsWith('## Latest research checkpoint — H537')) throw new Error('Unexpected checkpoint order in ' + path + '; inspect before closing H538.');
  content = checkpoint + '\n\n' + content;
  write(path, content);
}

const coveragePath = 'docs/research/akb-member-generation-coverage.md';
const coverage = read(coveragePath);
write(coveragePath, 'H538（2026-11-19）僅新增線上宣傳群體事件，沒有新增或重覆計算任何成員題材、人年、身份或日期presence。\n\n' + coverage);

console.log(JSON.stringify({ batch: 'H538', validation: '545/545 PASS', docs_updated: [progressPath, taskPath, inventoryPath, 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', reportPath, coveragePath] }, null, 2));
