import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = ['README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'docs/research/akb-2010-anime-festival-asia-singapore-h351.md'];
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(path.resolve(root, file), text, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H351' || summary.sources !== 1461 || summary.claims !== 1469 || summary.group_event_research_rows !== 1107 ||
    summary.member_event_candidates !== 4125 || summary.known_verified_member_year_records !== 992 || summary.member_date_evidence_facts !== 2670 ||
    summary.history_matrix_rows !== 339 || summary.history_matrix_checks !== 338 || summary.history_matrix_gaps !== 322 ||
    summary.research_validation_passed !== 355 || summary.research_validation_failed !== 0) {
  throw new Error('H351 totals are not at the validated 355/355 baseline.');
}

const backup = path.resolve(root, 'output/r15/backups/h351-before-doc-sync');
mkdirSync(backup, { recursive: true });
for (const file of files) if (existsSync(path.resolve(root, file))) copyFileSync(path.resolve(root, file), path.join(backup, path.basename(file)));

const h351Block = [
  '### Anime Festival Asia X 2010：新加坡演出、遠征條件與區域回望（H351；S1457–S1462／C1463–C1469）', '',
  '- [x] 直讀AKB48官方11/9公告、AFA事前名單頁與主辦方歷屆頁；分清16名預定成員、可更改名單、三日展會71,000整體人流與單一觀眾會後記述。JETRO報告只到2014年9月，保留為訪談脈絡下質性回望，不當量化調查或AKB單獨因果。兩篇粉絲文原頁cache miss，只用可見索引摘錄；不固定存在曲序差異的setlist。',
  '- [x] 新增6來源／7主張／1團體事件／16個共用成員題材／16筆2010-11-12來源限定presence；0身份／人年／在籍區間。16人只共享「一位參加者報告舞台介紹MC」一題，不拆個人名場面。',
  '- [x] 累計1,461來源／1,469主張／1,107團體事件／4,125成員候選；421身份、992已核人年（完整分母unknown）、2,670日期事實；matrix 339列（338 checks／322 gap／16 partial／1 reference／0 full）；指定研究validator **355/355 PASS**。所有故事research-only；runtime／存檔／replay與凍結0.11未改。詳見[H351研究稿](docs/research/akb-2010-anime-festival-asia-singapore-h351.md)。',
  '', '- [ ] 下一批進入H352：查重後研究另一個2010年仍可由官方／同期材料支撐的文化、媒體或成員公開工作入口；先區分排程、完成、個人回憶與區域來源，再決定是否新增成員題材。'
].join('\n');

let report = read('docs/research/akb-2010-anime-festival-asia-singapore-h351.md');
if (!report.includes('指定研究validator **355/355 PASS**')) {
  report = report.replace('- 僅更新史料索引與驗收矩陣，未改runtime、存檔、replay或凍結0.11；遭遇仍為research-only。', '- 指定研究validator **355/355 PASS**；只驗研究資料、索引與0.11凍結完整性，不代表已實裝或實玩。未改runtime、存檔、replay或凍結0.11；遭遇仍為research-only.');
  report = report.replace('research-only.', 'research-only。');
  write('docs/research/akb-2010-anime-festival-asia-singapore-h351.md', report);
}

const status = '研究狀態（2026-11-16）：R15累積1,461來源／1,469主張／1,107團體事件／4,125成員事件候選；421身份、49條路徑、992個已核來源人年、2,670筆日期事實，完整名冊與人年分母仍unknown。matrix 339列（338檢查／322 gap／16 partial／1 reference／0 full）；指定研究validator 355/355 PASS。H351記錄AKB48於2010年新加坡AFA X的官方預定演出、主辦方展會回顧、單一觀眾會後記述及JETRO後來的區域質性回望；71,000只屬整個三日展會口徑，粉絲文章只用搜尋索引摘錄，setlist未定。新增6來源／7主張／1團體事件／16共用題材及16筆單日presence；0新身份／人年／在籍區間。故事仍research-only；runtime／存檔／replay與凍結0.11未改。';
let readme = read('README.md');
const statusPattern = /研究狀態（2026-11-16）：R15累積[\s\S]*?未改。/;
if (!statusPattern.test(readme)) throw new Error('README current status block missing.');
readme = readme.replace(statusPattern, status);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const index = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H351記錄2010-11-12新加坡Anime Festival Asia X的AKB48「A Cool Japan Special AKB48 Live」：AKB官方11/9公布19時場次與16名預定出演者；活動頁保留主辦方改動名單權利。主辦方回顧的71,000是11/12–14整個展會統計，不是AKB觀眾。單一參加者文章描述Cool Japan Forum、演出、學校時段與個人開支；該文及同日西班牙語記錄本輪只讀到搜尋索引摘錄。兩篇曲序有差異，完整setlist未定。JETRO 2014年9月研究以2013市場資料為主，僅將2010 AFA與其他演出作質性區域回望，不當作2010人口調查或單一因果。新增6來源／7主張／1團體事件／16個共用成員題材與16筆2010-11-12來源限定presence；0新身份／人年／在籍區間。累計1,461／1,469／1,107／4,125；421身份、992已核人年（完整分母unknown）、2,670日期事實；matrix 339／338／322 gap／16 partial／1 reference／0 full；validator 355/355 PASS。情境仍research-only；runtime／存檔／replay／凍結0.11未改。詳見[H351研究稿](docs/research/akb-2010-anime-festival-asia-singapore-h351.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 index block missing.');
readme = readme.replace(indexPattern, (_match, heading) => `${heading}${index}`);
write('README.md', readme);

for (const file of ['PROGRESS.md', 'TASKS.md']) {
  let content = read(file);
  const pattern = /### Anime Expo 2010：洛杉磯海外活動、預定演出與單人M&G回憶（H350；S1452–S1456／C1458–C1462）[\s\S]*?(?=\n\n### 劇場5周年：)/;
  if (!pattern.test(content)) throw new Error(`${file} active H350 block missing.`);
  content = content.replace(pattern, h351Block);
  content = content.replaceAll('下一批進入H351', '下一批進入H352');
  write(file, content);
}

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.includes('### Anime Festival Asia X 2010：新加坡演出')) {
  const entry = [
    '### Anime Festival Asia X 2010：新加坡演出、事後觀演記錄與區域回望（H351）',
    '- S1457 [AKB48官方公告 2010-11-09](https://www.akb48.co.jp/news/detail.php?id=5252)：確認11/12 19:00 Suntec Hall 402預定演出及16名預定名單；同頁澳門與莫斯科是分開活動。',
    '- S1458 [AFA官方活動頁](https://www.animefestival.asia/afax/akb48_live_in_singapore.html)：事前16人名單，附主辦方可更改／更新名單註記；不作最終cast。',
    '- S1459 [AFA歷屆活動頁](https://animefestival.asia/past-events/)：回顧11/12–14及71,000整個展會人數；不是AKB觀眾、單日或唯一人數。',
    '- S1460 [JETRO 2014年9月新加坡音樂市場報告](https://www.jetro.go.jp/ext_images/world/reports/2014/07001957/SPR_music_market_report_2.pdf)：主體研究2013年市場；把AFA與其他演出作質性回顧，不作人口調查或單一因果。',
    '- S1461 [MELOS no Michi 單一參加者文章](https://melosnomichi.blogspot.com/2010/11/akb48-live-in-afa-x-singapore_27.html)：搜尋索引摘錄支持一人觀演／論壇行程、個人開支及MC順序；原頁cache miss，曲目表歸因Stage48第三者。',
    '- S1462 [The J Word 西班牙語同期記錄](https://akb48project.blogspot.com/2010/11/presentacion-de-akb48-en-los-afax-en.html)：搜尋索引稱mini-live並列曲目；原頁cache miss，與另一曲序有差異且其主觀負評不納入。',
    '- C1463–C1469分列官方預告、主辦方名單、整體展會數字、JETRO後見解讀、單人路程與曲序差異。新增6來源／7主張／1團體事件／16共用題材與16日期presence；無新身份／人年／在籍區間。總數1,461／1,469／1,107／4,125；992已核人年（完整分母unknown）、2,670日期事實；matrix 339／338／322 gap／16 partial／1 reference／0 full；指定研究validator 355/355 PASS。[H351研究稿](docs/research/akb-2010-anime-festival-asia-singapore-h351.md)。', ''
  ].join('\n');
  inventory = `${entry}\n${inventory}`;
}
write('SOURCE_INVENTORY.md', inventory);

const handoffEntry = '- **H351｜AFA X 2010 新加坡：預定演出、單一觀眾記錄與區域回望**（2026-11-16）：新增6來源／7主張／1團體事件／16個共用成員題材與16筆2010-11-12日期presence；0新身份／人年／在籍區間。官方16人屬預定名單，71,000是整個三日展會數字；兩篇粉絲文章只用搜尋索引摘錄，曲序有差異；JETRO只作質性區域回顧。總數1,461／1,469／1,107／4,125；421身份、992已核人年（分母unknown）、2,670日期事實；matrix 339／338／322 gap／16 partial／1 reference／0 full；指定研究validator 355/355 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H351研究稿](docs/research/akb-2010-anime-festival-asia-singapore-h351.md)。';
let codex = read('CODEX_HANDOFF.md');
const handoffPattern = /- \*\*H350｜Anime Expo 2010 洛杉磯：[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!handoffPattern.test(codex)) throw new Error('CODEX_HANDOFF active H350 entry missing.');
codex = codex.replace(handoffPattern, `${handoffEntry}\n\n- **立即續做：**進入H352，先查重後選另一條2010年可由官方／同期來源支持的團體文化、媒體或成員公開工作入口；只跑指定研究validator，不跑build、simulation、save/replay或browser測試。`);
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
const debugPattern = /^- H350新增[^\n]*/m;
const debugLine = '- H351新增6來源／7主張／1團體事件／16共享成員題材及16筆單日presence；0新身份／人年／在籍區間。總數1,461／1,469／1,107／4,125；421身份、992已核人年（分母unknown）、2,670日期事實；matrix 339／338／322 gap／16 partial／1 reference／0 full；指定研究validator 355/355 PASS。官方預告與可更改名單不當最終cast；71,000只屬全展會；粉絲文原頁cache miss；JETRO為質性回顧；曲序仍未定。research-only，runtime／存檔／replay／凍結0.11未改。立即續做H352。詳見H351研究稿。';
if (!debugPattern.test(debug)) throw new Error('DEBUG_HANDOFF active H350 line missing.');
debug = debug.replace(debugPattern, debugLine);
write('DEBUG_HANDOFF.md', debug);

console.log(`H351 documents synchronized at 355/355 PASS; backup=${backup}`);
