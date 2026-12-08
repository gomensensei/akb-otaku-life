import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(path.resolve(root, file), value, 'utf8');
const replaceOnce = (text, oldText, newText, label) => {
  const at = text.indexOf(oldText);
  if (at < 0 || text.indexOf(oldText, at + oldText.length) >= 0) throw new Error(`${label}: expected one exact source block.`);
  return text.slice(0, at) + newText + text.slice(at + oldText.length);
};

const reportPath = 'docs/research/akb-2010-theater-5th-anniversary-and-9th-generation-promotions-h348.md';
const status = 'R15累積1,448來源／1,455主張／1,104團體事件／4,101成員事件候選；421身份、49條路徑、992個已核來源人年、2,646筆日期證據，完整名冊與人年分母仍unknown。matrix 336列（335檢查／319 gap／16 partial／1 reference／0 full）；指定研究validator 352/352 PASS。H348新增2010劇場5周年事前票務、82演者官方事後回顧及9期八人共享升格公告話題；無新增身份、連續在籍區間或實體到場推定。大場美奈@2010補一個有來源支持的公開生涯公告人年；另七人沿用既有年份；8筆日期事實記為lifecycle announcement，不是stage presence。玩家故事research-only；runtime／存檔／replay與凍結0.11未改。';
const batch = `### 劇場5周年：原點舞台與9期研究生升格公告（H348；S1447–S1449／C1453–C1455）

- [x] AKB48官方12/2公告直讀12/8活動預告、時間、票價、申請路徑、通行券限制及預定出演範圍；不把預告當最終名單或抽選結果。官方12/10回顧確認活動完成、82位演者、Team A/K/B早期舞台重演、「桜の花びらたち」及散場high-touch／紀念T恤；同晚報道列全曲及9期升格全名、當時Team未分配。
- [x] 新增3來源／3主張／1個團體事件／8個共享9期升格話題。大場美奈@2010新增一筆由公開生涯公告支持的人年；其他7人使用已有年份；不新增身份、正式加入日、連續在籍區間或個人到場presence。8筆日期事實均為source_linked_lifecycle_topic_date，不能當物理出席。
- [x] 總數1,448來源／1,455主張／1,104群體事件／4,101成員候選；421身份、992已核人年（完整分母unknown）、2,646日期證據；matrix 336列（335 checks／319 gap／16 partial／1 reference／0 full）；指定研究validator **352/352 PASS**。無runtime／存檔／replay變更，凍結0.11未改。詳見[H348研究稿](${reportPath})。
`;

let report = read(reportPath).trimEnd();
const reportStatus = '- 本批後累積1,448來源／1,455主張／1,104團體事件／4,101成員候選；421身份、992已核人年（完整分母unknown）、2,646日期證據；matrix 336列（335 checks／319 gap／16 partial／1 reference／0 full）；指定研究validator **352/352 PASS**。八筆日期事實是生涯公告日期，沒有新增個人舞台presence。runtime／存檔／replay／凍結0.11未改。';
if (!report.includes('本批後累積1,448來源')) report += `\n\n${reportStatus}`;
write(reportPath, report + '\n');

let summary = JSON.parse(read('output/r15-summary.json'));
if (summary.sources !== 1448 || summary.claims !== 1455 || summary.group_event_research_rows !== 1104 || summary.member_event_candidates !== 4101 || summary.known_verified_member_year_records !== 992 || summary.member_date_evidence_facts !== 2646 || summary.history_matrix_rows !== 336 || summary.history_matrix_checks !== 335 || summary.history_matrix_gaps !== 319 || summary.research_validation_passed !== 352 || summary.research_validation_failed !== 0) {
  throw new Error('H348 summary is not at the validated 352/352 baseline.');
}

let readme = read('README.md');
const statusPattern = /研究狀態（2026-11-16）：R15累積[\s\S]*?未改。/;
if (!statusPattern.test(readme)) throw new Error('README current R15 status block not found.');
readme = readme.replace(statusPattern, `研究狀態（2026-11-16）：${status}`);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const index = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H348收錄AKB48官方2010-12-02劇場5周年事前公告、12-10官方活動回顧及當晚AKB48＠メモリスト紀錄：官方預告票務時間、票價、pass規則和可能變更的出演名單；官方回顧稱82位演者參與並描寫Team A/K/B初期舞台重演；同晚紀錄列出9期八人升格全名及當時Team未定。新增3來源／3主張／1團體事件／8個共享成員生涯話題。大場美奈@2010新增一個日期限定公開生涯公告人年；新增8筆lifecycle announcement date facts，無個人實體出席、身份、加入日或連續在籍區間。累計1,448／1,455／1,104／4,101；421身份、992已核人年（完整分母unknown）、2,646日期證據；matrix 336／335／319 gap／16 partial／1 reference／0 full；validator 352/352 PASS。角色能否抽選、通勤到場或讀到回顧仍是research-only；runtime／存檔／replay／凍結0.11未改。詳見[H348研究稿](docs/research/akb-2010-theater-5th-anniversary-and-9th-generation-promotions-h348.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 research index block not found.');
readme = readme.replace(indexPattern, `$1${index}`);
write('README.md', readme);

let progress = read('PROGRESS.md');
if (!progress.startsWith('# R15')) throw new Error('PROGRESS heading changed; refusing unsafe insert.');
if (!progress.includes('（H348；S1447–S1449')) progress = progress.replace(/^# R15[^\n]*\n/, (heading) => `${heading}\n${batch}\n`);
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
const priorNext = '- [ ] 下一批進入H348：查重後另找一條可追溯的AKB史實事件線；優先尋找可由官方、同期媒體或具名個人來源支撐的不同題材與後續回響，缺口明示、不硬湊成員工作。';
const next = '- [ ] 下一批進入H349：查重現有2010年單曲／年間排行題材後，核對ORICON官方年度榜的集計期間與作品榜／金額榜口徑；只建立能補足現有「初週、年末榜、獎項」區別的史實背景與玩家媒體遭遇，不把榜單枚數解讀成買家或粉絲數。';
if (tasks.includes(priorNext)) tasks = replaceOnce(tasks, priorNext, next, 'TASKS next batch');
if (!tasks.startsWith('# TASKS.md')) throw new Error('TASKS heading changed; refusing unsafe insert.');
if (!tasks.includes('（H348；S1447–S1449')) tasks = tasks.replace(/^#.*\n/, (heading) => `${heading}\n\n${batch}\n`);
write('TASKS.md', tasks);

const inventory = `### AKB48劇場5周年：初期舞台重演與9期升格公告（H348）\n\n- S1447 [AKB48官方 2010-12-02事前公告](https://www.akb48.co.jp/news/detailpage/5212)：直讀確認12/8預定時段、票價、通常票務申請、通行證限制、16名研究生預告名單及臨時更改聲明；不是最終cast或抽選結果。\n- S1448 [AKB48 Official Blog 2010-12-10回顧](https://ameblo.jp/akihabara48/entry-10731686349.html)：直讀確認已完成的周年公演、82位演者、初代Team A／Team K／Team B重演曲、全體「桜の花びらたち」及散場high-touch／T恤派發；未證明玩家出席。\n- S1449 [AKB48＠メモリスト 2010-12-08同晚紀錄](https://akb48.blog.fc2.com/blog-entry-4054.html)：直讀當晚時段、節目和9期八位升格全名；當時team分配未定。只作一位當晚記錄者的報告，不推廣為普遍觀眾反應。\n- C1453–C1455記錄預告、完成公演與升格公告三層。新增3來源／3主張／1團體事件／8個共享成員話題；大場美奈@2010新增1個有日期來源的人年，8筆lifecycle-topic date facts，0身份／連續在籍區間／實體個人presence。總數1,448／1,455／1,104／4,101；992已核人年（完整分母unknown）、2,646日期證據；matrix 336／335／319 gap／16 partial／1 reference／0 full；指定研究validator 352/352 PASS。[H348研究稿](${reportPath})。\n\n`;
let inventoryText = read('SOURCE_INVENTORY.md');
if (!inventoryText.startsWith('### AKB48劇場5周年：')) inventoryText = inventory + inventoryText;
write('SOURCE_INVENTORY.md', inventoryText);

const handoff = `- **H348｜劇場5周年：原點舞台、82位演者與9期升格公告**（2026-11-16）：AKB官方12/2預告、12/10官方回顧、同晚AKB48＠メモリスト事件紀錄直讀。新增3來源／3主張／1團體事件／8個共享9期生涯話題。官方報告稱82位演者、初代Team A/K與Team B重演早期曲目，散場high-touch與T恤派發；同晚報道列9期八人升格全名，Team當時未定。公告出演名單不等最終cast；不推定八人全到場或有玩家中籤。大場美奈@2010新增1個日期限定的公開升格公告人年；8筆source_linked_lifecycle_topic_date不是stage presence。總數1,448／1,455／1,104／4,101；421身份、992已核人年（完整分母unknown）、2,646日期證據；matrix 336／335／319 gap／16 partial／1 reference／0 full；指定研究validator 352/352 PASS。玩家可申請、錯過、調班、日後讀報、因地域／工作／家庭不參加；research-only，runtime／存檔／replay／凍結0.11未改。詳見[H348稿](${reportPath})。\n\n- **立即續做：**進入H349，查重後核對ORICON官方2010年度榜的集計期間與作品榜／金額榜等口徑，和現有《Beginner》初週、RIAJ認證、獎項資料區分。只將官方已確認榜單與可行玩家媒體接觸寫成research-only遭遇；枚數不當買家／粉絲數，不跑build／game／browser測試。`;
let codex = read('CODEX_HANDOFF.md');
const oldLatest = /- \*\*H347｜《Beginner》優秀作品賞、與大賞擦身而過的年末\*\*[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!oldLatest.test(codex)) throw new Error('CODEX_HANDOFF H347 latest block missing.');
codex = codex.replace(oldLatest, handoff);
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
const oldDebug = /^- H347新增[^\n]*/m;
const newDebug = '- H348新增3來源／3主張／1團體事件／8個共享9期升格話題；大場美奈@2010新增1個公開生涯公告人年，另7人使用原有年份；新增8筆announcement-date facts，0個人stage presence／身份／連續在籍區間。總數1,448來源／1,455主張／1,104團體事件／4,101候選、421身份、992已核人年（分母unknown）、2,646日期證據；matrix 336／335／319 gap／16 partial／1 reference／0 full；指定研究validator 352/352 PASS。官方預告門票價格和通行規則；官方回顧確認82位演者和回到早期舞台；同晚來源核全名與Team未決。預告名單不作最終出席名單。玩家是否申請、抽中、到場、聽到消息均不確定；research-only，runtime／存檔／replay／凍結0.11未改。立即續做H349。詳見H348研究稿。';
if (!oldDebug.test(debug)) throw new Error('DEBUG_HANDOFF H347 line missing.');
debug = debug.replace(oldDebug, newDebug);
write('DEBUG_HANDOFF.md', debug);

console.log('H348 documentation synced; 352/352 PASS, current roster denominator remains unknown, research-only.');
