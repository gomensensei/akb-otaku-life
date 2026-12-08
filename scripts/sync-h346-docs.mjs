import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(path.resolve(root, file), text, 'utf8');
const replaceOnce = (text, oldText, newText, label) => {
  const at = text.indexOf(oldText);
  if (at < 0 || text.indexOf(oldText, at + oldText.length) >= 0) throw new Error(`${label}: expected one exact source block.`);
  return text.slice(0, at) + newText + text.slice(at + oldText.length);
};

const reportPath = 'docs/research/akb-2010-asia-song-festival-seoul-akb-overseas-exposure-h346.md';
const summary = JSON.parse(read('output/r15-summary.json'));
summary.research_validation_passed = 350;
summary.research_validation_failed = 0;
summary.research_validation_run_at = '2026-11-16';
summary.research_validation_note = 'Specified R15 research validator: 350/350 PASS. This validates archival indexes and freeze checks, not implementation, save/replay, probability calibration, or a playable route.';
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');

let report = read(reportPath).trimEnd();
if (!report.includes('指定研究validator')) report += '\n\n- 指定研究validator `node scripts/validate-r15-research.mjs`：**350/350 PASS**。只核研究索引與凍結資料，不代表已實裝、機率已校準或已實玩；runtime／存檔／replay／凍結0.11未改。';
write(reportPath, report + '\n');

const status = 'R15累積1,442來源／1,450主張／1,102團體事件／4,093成員事件候選；421身份、49條路徑、991個已核來源人年、2,638筆日期事實，完整名冊與人年分母仍unknown。matrix 334列（333檢查／317 gap／16 partial／1 reference／0 full）；指定研究validator 350/350 PASS。H346新增2010首爾亞洲歌謠祭的會前票券／媒體資訊與會後報道；只建1個團體事件，沒有具名成員、人年或presence新增。會前逾5萬預測與會後約4萬／1.5萬估算分開，韓語問候反應只作單一媒體描述。玩家路線research-only；runtime／存檔／replay與凍結0.11未改。';
const readmeStatusOld = /研究狀態（2026-11-16）：R15累積1,440來源[\s\S]*?未改。/;
let readme = read('README.md');
if (!readmeStatusOld.test(readme)) throw new Error('README latest status block not found.');
readme = readme.replace(readmeStatusOld, `研究狀態（2026-11-16）：${status}`);
const readmeIndexOld = /研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H345新增[\s\S]*?詳見\[H345研究稿\]\(docs\/research\/akb-2010-akb1-48-psp-game-and-home-fan-route-h345\.md\)\./;
const readmeIndexNew = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H346新增韓國文化體育觀光部2010-10-14會前新聞稿及연합뉴스翌日現場報道：預定6國12組主要演出、AKB48列日本代表；外國人門票下載輪次曾在30分鐘內售罄，配額／機率／個人結果unknown。官方逾5萬是會前預測；연합뉴스所述約4萬總觀眾／1.5萬外國觀眾是基金會估算，均非AKB粉絲數。報道的韓語問候與有人呼喊團名只屬一段記者描述。新增2來源／3主張／1團體事件，無成員題材／身份／人年／日期presence。現累計1,442／1,450／1,102／4,093；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 334／333／317 gap／16 partial／1 reference／0 full；validator 350/350 PASS。故事research-only，runtime／存檔／replay／凍結0.11未改。詳見[H346研究稿](docs/research/akb-2010-asia-song-festival-seoul-akb-overseas-exposure-h346.md)。';
if (readmeIndexOld.test(readme)) readme = readme.replace(readmeIndexOld, readmeIndexNew);
else readme = replaceOnce(readme, '共用矩陣執行規則：', `${readmeIndexNew}\n\n共用矩陣執行規則：`, 'README research index');
write('README.md', readme);

const batch = `### 首爾亞洲歌謠祭：AKB48首次韓國演出與跨境粉絲路線（H346；S1442–S1443／C1448–C1450）\n\n- [x] 韓國文化體育觀光部10月14日會前稿直讀：10月23日蠶室、17時預定、6國12組主秀、AKB48日本代表；新人showcase另列。5萬以上是預測。同稿報告外國人票券下載在10月7日、12日輪次30分鐘內售罄，以及多地媒體表示關注；不等同實際轉播。\n- [x] 연합뉴스 10月24日會後報道確認前一日演出，列6國12組；約4萬觀眾／1.5萬外國觀眾是引述韓國文化產業交流財團的估算。AKB首次韓國演出及「韓語問候後有人喊團名」只保留報道層級，不具名成員、不泛化所有粉絲反應。新增2來源／3主張／1團體事件，0成員題材／身份／人年／presence。\n- [x] 總數1,442來源／1,450主張／1,102群體事件／4,093成員候選；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 334列（333 checks／317 gap／16 partial／1 reference／0 full）；指定研究validator **350/350 PASS**。旅費、請假、可否到場或看到實際轉播都不是已證實玩家路線；故事research-only，runtime／存檔／replay／凍結0.11未改。詳見[H346研究稿](docs/research/akb-2010-asia-song-festival-seoul-akb-overseas-exposure-h346.md)。\n`;
let progress = read('PROGRESS.md');
if (!progress.startsWith('# R15')) throw new Error('PROGRESS heading changed; refusing an unsafe insert.');
progress = progress.replace(/^# R15[^\n]*\n/, (heading) => `${heading}\n${batch}\n`);
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = replaceOnce(tasks, '- [ ] 下一批進入H346：查重後找2010另一條來源可追的生活／媒體／成員公開工作入口；來源不足保留unknown，不硬湊。', '- [ ] 下一批進入H347：查重後找另一條2010有獨立史料支撐的地域／歌曲／節目／日常生活入口；保留群體層事件，無具名資料就不增加成員題材。', 'TASKS next batch');
tasks = tasks.replace(/^#.*\n/, (heading) => `${heading}\n\n${batch}\n`);
write('TASKS.md', tasks);

const inventory = `### 2010首爾亞洲歌謠祭：海外票券與會後現場報道（H346）\n\n- S1442 [韓國文化體育觀光部，2010-10-14會前新聞稿](https://www.mcst.go.kr/site/s_notice/press/pressView.jsp?pSeq=10908)：直讀列10/23 17:00蠶室、6國12組主要演出者及AKB48日本代表；逾5萬是預估。官方報稱10/7與10/12外國人票券下載輪次30分鐘售罄，沒有數量／機率／個人結果；廣播媒體是表示關注，未核實實播。\n- S1443 [연합뉴스，2010-10-24會後報道](https://www.yna.co.kr/view/AKR20101024018700005)：直讀確認活動完成；約4萬總觀眾／1.5萬外國觀眾是其引用基金會估算。AKB首次韓國演出及韓語問候後有人呼喊團名為記者描述，沒有具名成員或完整觀眾反應。\n- 新增C1448–C1450及1個group-only事件，0成員題材／身份／人年／日期presence；預測、基金會估算、單一媒體觀察各自保存。研究validator 350/350 PASS；[H346研究稿](${reportPath})。\n`;
let sourceInventory = read('SOURCE_INVENTORY.md');
sourceInventory = sourceInventory.replace(/^# SOURCE_INVENTORY[^\n]*\n/, (heading) => `${heading}\n${inventory}\n`);
write('SOURCE_INVENTORY.md', sourceInventory);

const handoffLatest = `- **H346｜首爾亞洲歌謠祭：海外票券與媒體回響**（2026-11-16）：韓國文化體育觀光部會前稿及연합뉴스翌日報道直接開啟。新增2來源／3主張／1團體事件；沒有具名成員、人年或日期presence。官方預測逾5萬人；翌日報道轉述基金會約4萬總觀眾／1.5萬外國觀眾估算。外國人票券下載輪次30分鐘售罄，但配額、機率、售價、一般售票和個人入場仍unknown；多地媒體「表示關注」不是確認轉播。韓語問候後有觀眾呼喊團名是報道中的單一群體場景，不具名也不代表人人反應。總數1,442／1,450／1,102／4,093；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 334／333／317 gap／16 partial／1 reference／0 full；指定研究validator 350/350 PASS。全部故事research-only；runtime／存檔／replay／凍結0.11未改。詳見[H346稿](${reportPath})。\n\n- **立即續做：**進入H347，查重後另找2010年獨立史料支持的歌曲／節目／地域／日常生活入口；以來源證據決定做群體事件或成員題材，不為達數量硬湊。只跑指定R15研究validator，不跑build／game／browser測試；runtime／存檔／replay／凍結0.11保持不變。`;
let codex = read('CODEX_HANDOFF.md');
const oldLatest = /- \*\*H345｜AKB1\/48 PSP家用遊戲與在家入坑路線\*\*[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!oldLatest.test(codex)) throw new Error('CODEX_HANDOFF H345 block missing.');
codex = codex.replace(oldLatest, handoffLatest);
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
const debugOld = /^- H345新增[^\n]*/m;
const debugNew = '- H346新增2來源／3主張／1群體事件，無成員題材／身份／人年／date presence；總數1,442來源／1,450主張／1,102團體事件／4,093成員候選、421身份、991已核人年（分母unknown）、2,638日期presence；matrix 334／333／317 gap／16 partial／1 reference／0 full。指定validator 350/350 PASS。韓國官方會前預估逾5萬；연합뉴스事後引述基金會估算約4萬／1.5萬外國觀眾，兩種數字不是AKB粉絲數。外國人票券下載30分鐘售罄但無配額／機率；媒體關注非確認轉播。韓語問候後有人呼喊團名只作記者描述，不具名、不泛化。research-only，runtime／存檔／replay／凍結0.11未改；不跑build、simulation、save/replay或browser測試。立即續做H347。詳見H346研究稿。';
if (!debugOld.test(debug)) throw new Error('DEBUG_HANDOFF H345 line missing.');
debug = debug.replace(debugOld, debugNew);
write('DEBUG_HANDOFF.md', debug);

console.log('H346 documentation and status synchronized; 350/350 PASS, research-only.');
