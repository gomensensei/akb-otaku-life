import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const reportPath = 'docs/research/akb-2010-oricon-year-end-single-ranking-h349.md';
const paths = ['README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', reportPath];
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(path.resolve(root, file), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H349' || summary.sources !== 1450 || summary.claims !== 1457 || summary.group_event_research_rows !== 1105 || summary.member_event_candidates !== 4101 || summary.known_verified_member_year_records !== 992 || summary.member_date_evidence_facts !== 2646 || summary.history_matrix_rows !== 337 || summary.history_matrix_checks !== 336 || summary.history_matrix_gaps !== 320 || summary.research_validation_passed !== 353 || summary.research_validation_failed !== 0) throw new Error('H349 totals are not at the validated 353/353 baseline.');
const backup = path.resolve(root, 'output/r15/backups/h349-before-doc-sync');
mkdirSync(backup, { recursive: true });
for (const file of paths) if (existsSync(path.resolve(root, file))) copyFileSync(path.resolve(root, file), path.join(backup, path.basename(file)));

let report = read(reportPath).trimEnd();
if (!report.includes('本批後累計1,450來源')) report += '\n\n- 本批後累計1,450來源／1,457主張／1,105群體事件／4,101成員候選；421身份、992已核人年（完整分母unknown）、2,646日期證據；matrix 337列（336 checks／320 gap／16 partial／1 reference／0 full）；指定研究validator **353/353 PASS**。H349新增2來源／2主張／1團體事件，0成員題材／身份／人年／日期presence。research-only，runtime／存檔／replay／凍結0.11未改。';
write(reportPath, report + '\n');

let readme = read('README.md');
const status = '研究狀態（2026-11-16）：R15累積1,450來源／1,457主張／1,105團體事件／4,101成員事件候選；421身份、49條路徑、992個已核來源人年、2,646筆日期事實，完整名冊與人年分母仍unknown。matrix 337列（336檢查／320 gap／16 partial／1 reference／0 full）；指定研究validator 353/353 PASS。H349新增ORICON官方2010年度榜日期口徑與類別榜定義、MANTAN同期報道的《Beginner》及《ヘビーローテーション》枚數和作品金額排行；不把付日榜期改曆年、不把枚數視作買家或粉絲、不混同作品榜與歌手總銷售額。新增2來源／2主張／1團體事件；0成員題材／身份／人年／日期presence。玩家媒體路線research-only；runtime／存檔／replay與凍結0.11未改。';
const statusPattern = /研究狀態（2026-11-16）：R15累積[\s\S]*?未改。/;
if (!statusPattern.test(readme)) throw new Error('README current status block missing.');
readme = readme.replace(statusPattern, status);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const index = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H349新增ORICON官方2010年度榜新聞稿與MANTANWEB同期報道。官方列集計期為2009-12-28付至2010-12-20付，《Beginner》居作品枚數榜與作品金額榜第一，但歌手總銷售額第一為嵐；MANTAN報道該期《Beginner》約95.4萬枚第一、「ヘビーローテーション」約71.3萬枚第二，並稱Beginner作品金額約12.4億円、AKB四作進前十。ORICON對39,580調查合作店的描述不等於全市場普查；榜單枚數不代表買家或粉絲數。新增2來源／2主張／1團體事件，0成員題材／身份／人年／日期presence。累計1,450／1,457／1,105／4,101；421身份、992已核人年（完整分母unknown）、2,646日期證據；matrix 337／336／320 gap／16 partial／1 reference／0 full；validator 353/353 PASS。學生討論、輪班後讀榜、海外延遲接觸或完全錯過皆為research-only虛構路徑；runtime／存檔／replay／凍結0.11未改。詳見[H349研究稿](docs/research/akb-2010-oricon-year-end-single-ranking-h349.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 index block missing.');
readme = readme.replace(indexPattern, (_match, heading) => `${heading}${index}`);
write('README.md', readme);

const batch = [
  '### 年榜上的兩首歌：枚數、金額與歌手總銷售額（H349；S1450–S1451／C1456–C1457）', '',
  '- [x] ORICON官方2010-12-20公告直讀：年度榜期為2009-12-28付至2010-12-20付；《Beginner》列單曲作品枚數榜和作品金額榜第一，歌手總銷售額第一是嵐。39,580間調查合作店是公司描述日／週／月榜資料合作店的數，不作市場普查、獨立買家或粉絲數。',
  '- [x] MANTANWEB同期報道列《Beginner》約95.4萬枚第一、《ヘビーローテーション》約71.3萬枚第二，並稱Beginner作品金額約12.4億円、AKB四作進前十。保留報道歸因及四捨五入；不混同作品榜與歌手總銷售額。',
  '- [x] 新增2來源／2主張／1團體事件；連接既有Beginner發售、初週、RIAJ認證、日本唱片大賞及「ヘビーローテーション」發售記錄。0成員題材／身份／人年／日期presence。總數1,450／1,457／1,105／4,101；421身份、992已核人年（完整分母unknown）、2,646日期事實；matrix 337列（336 checks／320 gap／16 partial／1 reference／0 full）；指定validator **353/353 PASS**。玩家媒體接觸research-only；runtime／存檔／replay／凍結0.11未改。詳見[H349研究稿](' + reportPath + ').', ''
].join('\n');

let progress = read('PROGRESS.md');
if (!progress.startsWith('# R15')) throw new Error('PROGRESS heading changed; refusing unsafe insert.');
if (!progress.includes('（H349；S1450–S1451')) progress = progress.replace(/^# R15[^\n]*\n/, (heading) => `${heading}\n${batch}\n`);
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
const oldNext = '- [ ] 下一批進入H349：查重現有2010年單曲／年間排行題材後，核對ORICON官方年度榜的集計期間與作品榜／金額榜口徑；只建立能補足現有「初週、年末榜、獎項」區別的史實背景與玩家媒體遭遇，不把榜單枚數解讀成買家或粉絲數。';
const newNext = '- [ ] 下一批進入H350：查重後延伸2010年另一條有同期／官方來源的AKB文化或成員公開工作線；核清可接觸日期、作品／角色或活動規則及玩家地域媒體條件，先做群體事件，只有來源支持時才加具名成員題材。';
if (tasks.includes(oldNext)) tasks = tasks.replace(oldNext, newNext);
if (!tasks.startsWith('# TASKS.md')) throw new Error('TASKS heading changed; refusing unsafe insert.');
if (!tasks.includes('（H349；S1450–S1451')) tasks = tasks.replace(/^#.*\n/, (heading) => `${heading}\n\n${batch}\n`);
write('TASKS.md', tasks);

const inventoryEntry = [
  '### ORICON 2010年度單曲榜：作品枚數與作品金額排名（H349）', '',
  '- S1450 [オリコン株式会社2010-12-20官方新聞稿](https://www.oricon.jp/files/news/20101220.pdf)：直讀第43回年度榜公告、2009-12-28付至2010-12-20付的榜期、Beginner作品枚數／金額榜第一及嵐歌手總銷售額第一。39,580間調查合作店是公司介紹其一般排名資料來源的口徑，不等於全市場普查。',
  '- S1451 [MANTANWEB 2010-12-20同期報道](https://mantan-web.jp/article/20101219dog00m200034000c.html)：報道Beginner約95.4萬枚、ヘビーローテーション約71.3萬枚，排名一、二；另報Beginner作品金額約12.4億円、AKB四作入前十。最後署名為毎日新聞デジタル，保持二手報道歸因。',
  '- C1456–C1457記錄榜期及榜類差異、同期四捨五入數值。新增2來源／2主張／1團體事件，無成員工作或粉絲數推定。總數1,450／1,457／1,105／4,101；992已核人年（完整分母unknown）、2,646日期證據；matrix 337／336／320 gap／16 partial／1 reference／0 full；指定研究validator 353/353 PASS。[H349研究稿](' + reportPath + ')。', ''
].join('\n');
let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.startsWith('### ORICON 2010年度單曲榜：')) inventory = inventoryEntry + inventory;
write('SOURCE_INVENTORY.md', inventory);

const handoff = [
  '- **H349｜年榜上的兩首歌：ORICON作品排名與歌手總銷售額分開**（2026-11-16）：官方新聞稿及MANTAN同期報道直讀。新增2來源／2主張／1團體事件，連接已索引《Beginner》發售、初週、RIAJ認證、獎項與《ヘビーローテーション》發售；0成員題材／身份／人年／presence。榜期保留「付」日期2009-12-28至2010-12-20；官方兩個作品榜第一均為《Beginner》，歌手總銷售額第一是嵐；MANTAN報《Beginner》約95.4萬枚、《ヘビーローテーション》約71.3萬枚及四作入前十。39,580間合作店不等於全市場普查，枚數不作粉絲數。總數1,450／1,457／1,105／4,101；421身份、992已核人年（分母unknown）、2,646日期證據；matrix 337／336／320 gap／16 partial／1 reference／0 full；指定validator 353/353 PASS。所有玩家媒體路線research-only，runtime／存檔／replay／凍結0.11未改。詳見[H349稿](' + reportPath + ')。', '',
  '- **立即續做：**進入H350，查重後研究另一條2010年官方或同期來源可支撐的文化／成員公開工作事件；優先群體層可核史實，有充分公開來源才加成員，不為年數目標硬湊。只跑指定研究validator。'
].join('\n');
let codex = read('CODEX_HANDOFF.md');
const latestPattern = /- \*\*H348｜劇場5周年：[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!latestPattern.test(codex)) throw new Error('CODEX_HANDOFF H348 latest block missing.');
codex = codex.replace(latestPattern, handoff);
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
const oldDebug = /^- H348新增[^\n]*/m;
const newDebug = '- H349新增2來源／2主張／1團體年度榜事件；0成員topic／身份／人年／日期presence。總數1,450來源／1,457主張／1,105群體事件／4,101候選、421身份、992已核人年（分母unknown）、2,646日期事實；matrix 337／336／320 gap／16 partial／1 reference／0 full；指定研究validator 353/353 PASS。ORICON榜期2009-12-28付至2010-12-20付；Beginner同時為作品枚數榜與金額榜第一，歌手總銷售額第一為嵐。MANTAN數字是同期報道的四捨五入值；枚數不作買家或粉絲數。research-only，runtime／存檔／replay／凍結0.11未改。立即續做H350。詳見H349研究稿。';
if (!oldDebug.test(debug)) throw new Error('DEBUG_HANDOFF H348 line missing.');
debug = debug.replace(oldDebug, newDebug);
write('DEBUG_HANDOFF.md', debug);

console.log(`H349 docs synchronized at ${summary.research_validation_passed}/${summary.research_validation_passed} PASS; backup=${backup}`);
