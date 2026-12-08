import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = ['README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'docs/research/akb-2010-anime-expo-los-angeles-akb48-h350.md'];
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(path.resolve(root, file), text, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H350' || summary.sources !== 1455 || summary.claims !== 1462 || summary.group_event_research_rows !== 1106 ||
    summary.member_event_candidates !== 4109 || summary.known_verified_member_year_records !== 992 || summary.member_date_evidence_facts !== 2654 ||
    summary.history_matrix_rows !== 338 || summary.history_matrix_checks !== 337 || summary.history_matrix_gaps !== 321 ||
    summary.research_validation_passed !== 354 || summary.research_validation_failed !== 0) {
  throw new Error('H350 totals are not at the validated 354/354 baseline.');
}

const backup = path.resolve(root, 'output/r15/backups/h350-before-doc-sync');
mkdirSync(backup, { recursive: true });
for (const file of files) if (existsSync(path.resolve(root, file))) copyFileSync(path.resolve(root, file), path.join(backup, path.basename(file)));

const reportPath = files.at(-1);
let report = read(reportPath).trimEnd();
if (!report.includes('指定研究validator **354/354 PASS**')) {
  report += '\n\n- H350後累計1,455來源／1,462主張／1,106團體事件／4,109成員候選；421身份、992已核人年（完整分母unknown）、2,654日期證據；matrix 338列（337 checks／321 gap／16 partial／1 reference／0 full）；指定研究validator **354/354 PASS**。新增5來源／5主張／1團體事件／8共享成員題材與8筆年級證據；0新身份／人年／精確到場日期。全為research-only；runtime、存檔、replay與凍結0.11未改。';
  write(reportPath, report + '\n');
}

const status = '研究狀態（2026-11-16）：R15累積1,455來源／1,462主張／1,106團體事件／4,109成員事件候選；421身份、49條路徑、992個已核來源人年、2,654筆日期事實，完整名冊與人年分母仍unknown。matrix 338列（337檢查／321 gap／16 partial／1 reference／0 full）；指定研究validator 354/354 PASS。H350記錄AKB48受邀參加洛杉磯Anime Expo 2010、官方16人預定演出名單、當地展會整體人流估值及一位參加者的M&G回憶；展會人數不作AKB觀眾數，預告不作最終cast，單人抽選不作規則。新增5來源／5主張／1團體事件／8個同源共享成員題材及8筆年級證據；0新身份／人年／精確到場日期。故事仍research-only；runtime／存檔／replay與凍結0.11未改。';
let readme = read('README.md');
const statusPattern = /研究狀態（2026-11-16）：R15累積[\s\S]*?未改。/;
if (!statusPattern.test(readme)) throw new Error('README current status block missing.');
readme = readme.replace(statusPattern, status);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const index = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H350記錄AKB48受邀參加洛杉磯Anime Expo 2010：官方4/30公告預告7/1–4展期及7/1演出，5/27列16名可臨時更改的預定演出者；Los Angeles Times的100,000人是會前展會預估與展會pass價格，LAist的近35,000人是開幕日全展會估值，均非AKB演唱會觀眾數。一位7/7參加者記錄排隊與Meet & Greet抽選並列八名成員；只按單一目擊、年份未能精確至日。LA Times所稱AKB「首次日本以外演出」與已索引2009巴黎演出衝突，排除作為已確認史實。新增5來源／5主張／1團體事件／8共享成員題材與8年級證據；0新身份／人年／精確日期presence。累計1,455／1,462／1,106／4,109；421身份、992已核人年（完整分母unknown）、2,654日期證據；matrix 338／337／321 gap／16 partial／1 reference／0 full；validator 354/354 PASS。當地學生、輪班者、海外遠征或多年後讀遊記都只屬虛構research-only路線；runtime／存檔／replay／凍結0.11未改。詳見[H350研究稿](docs/research/akb-2010-anime-expo-los-angeles-akb48-h350.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 index block missing.');
readme = readme.replace(indexPattern, (_match, heading) => `${heading}${index}`);
write('README.md', readme);

const progressBatch = [
  '### Anime Expo 2010：洛杉磯海外活動、預定演出與單人M&G回憶（H350；S1452–S1456／C1458–C1462）', '',
  '- [x] 直讀AKB48官方邀請及預定名單、Los Angeles Times會前指南、LAist／KPCC開幕日報道與一位參加者的第一身遊記。分清官方預告16名可改名單、展會整體人流估值、展會pass價格、單人排隊估計與M&G見聞；LA Times稱「首次日本以外演出」與已記錄2009巴黎場衝突，未當事實。',
  '- [x] 新增5來源／5主張／1團體事件／8名成員共享M&G題材；八人均沿用已核2010人年。日期證據只到2010年，無新身份／人年／精確日期presence／連續在籍區間。',
  '- [x] 總數1,455來源／1,462主張／1,106團體事件／4,109成員候選；421身份、992已核人年（完整分母unknown）、2,654日期證據；matrix 338列（337 checks／321 gap／16 partial／1 reference／0 full）；指定研究validator **354/354 PASS**。沒有runtime／存檔／replay變更，凍結0.11未改。詳見[H350研究稿](docs/research/akb-2010-anime-expo-los-angeles-akb48-h350.md)。',
  '', '- [ ] 下一批進入H351：查重並研究另一條2010年尚未整理的團體文化、區域媒體或成員公開工作路線；先追官方／同期來源，只有來源能支持時才加名字。'
].join('\n');
let progress = read('PROGRESS.md');
const progressPattern = /### 年榜上的兩首歌：枚數、金額與歌手總銷售額（H349；S1450–S1451／C1456–C1457）[\s\S]*?(?=\n\n### 劇場5周年：)/;
if (!progressPattern.test(progress)) throw new Error('PROGRESS H349 block missing.');
progress = progress.replace(progressPattern, progressBatch);
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
const taskPattern = /### 年榜上的兩首歌：枚數、金額與歌手總銷售額（H349；S1450–S1451／C1456–C1457）[\s\S]*?(?=\n\n### 劇場5周年：)/;
if (!taskPattern.test(tasks)) throw new Error('TASKS H349 block missing.');
tasks = tasks.replace(taskPattern, progressBatch).replaceAll('下一批進入H350', '下一批進入H351');
write('TASKS.md', tasks);

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.includes('### Anime Expo 2010：洛杉磯海外活動')) {
  const entry = [
    '### Anime Expo 2010：洛杉磯海外活動、預定演出與一位參加者的M&G回憶（H350）',
    '- S1452 [AKB48官方2010-04-30邀請公告](https://www.akb48.co.jp/news/detailpage/5646)：列7/1–4洛杉磯展期、Special Dream Ambassadors稱號及7/1預定演出；公告中的12,000人以上是2009巴黎資料。',
    '- S1453 [AKB48官方2010-05-27名單](https://www.akb48.co.jp/news/detailpage/5577)：列16名預定live成員，並註明可能臨時更改、其他典禮人員未定。',
    '- S1454 [Los Angeles Times 2010-06-29會前指南](https://www.latimes.com/archives/blogs/hero-complex-blog/story/2010-06-29/anime-expo-will-animate-downtown-l-a-this-weekend)：展會100,000是會前估值，45／85美元是展會通行證價格，不是AKB演唱會門票；該文「首次海外演出」與2009巴黎紀錄相衝突，排除。',
    '- S1455 [LAist／KPCC 2010-07-02報道](https://laist.com/shows/airtalk/anime-expo-2010)：近35,000為整個展會開幕首日媒體估計，不是AKB人流。',
    '- S1456 [參加者第一身遊記](https://morningberryz48.wordpress.com/2010/07/07/guest-feature-akb48-anime-expo-2010-mano-erina-club-nokia-my-la-experience/)：一人報告票券隊伍、約兩小時等待與M&G抽選，列八名M&G成員；不是官方規則，確切日期不明。',
    '- C1458–C1462分列官方邀請、預定名單、會前估算、首日展會人流估計及單人M&G見聞。新增5來源／5主張／1團體事件／8共享成員題材與8年級證據；無新身份／人年／精確日期presence。總數1,455／1,462／1,106／4,109；992已核人年（完整分母unknown）、2,654日期證據；matrix 338／337／321 gap／16 partial／1 reference／0 full；指定研究validator 354/354 PASS。[H350研究稿](docs/research/akb-2010-anime-expo-los-angeles-akb48-h350.md)。', ''
  ].join('\n');
  inventory = entry + inventory;
}
write('SOURCE_INVENTORY.md', inventory);

const handoffEntry = '- **H350｜Anime Expo 2010 洛杉磯：海外活動、預定名單與單人M&G回憶**（2026-11-16）：新增5來源／5主張／1團體事件／8個共享成員題材，0新身份／人年／精確日期presence；八人各有年級2010證據。官方16人是可能更改的預定名單；美國展會估值不是AKB觀眾；一位參加者列出的M&G名單不能視作演唱會cast或官方抽選規則。LA Times「首次海外」與2009巴黎演出衝突，排除。總數1,455／1,462／1,106／4,109；421身份、992已核人年（分母unknown）、2,654日期證據；matrix 338／337／321 gap／16 partial／1 reference／0 full；指定研究validator 354/354 PASS。研究-only，runtime／存檔／replay／凍結0.11未改。詳見[H350研究稿](docs/research/akb-2010-anime-expo-los-angeles-akb48-h350.md)。';
let codex = read('CODEX_HANDOFF.md');
const handoffPattern = /- \*\*H349｜年榜上的兩首歌：[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!handoffPattern.test(codex)) throw new Error('CODEX_HANDOFF H349 block missing.');
codex = codex.replace(handoffPattern, `${handoffEntry}\n\n- **立即續做：**進入H351，查重後研究另一條尚未整理的2010年團體文化、區域媒體或成員公開工作；先追官方／同期來源，不硬湊成員事件。只跑指定研究validator。`);
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
const debugPattern = /^- H349新增[^\n]*/m;
const debugLine = '- H350新增5來源／5主張／1團體事件／8共享M&G成員題材與8筆2010年級證據；0新身份／人年／精確presence。總數1,455／1,462／1,106／4,109；421身份、992已核人年（分母unknown）、2,654日期事實；matrix 338／337／321 gap／16 partial／1 reference／0 full；指定研究validator 354/354 PASS。官方預定演出名單可變更；展會預估不作AKB人數；單一參加者報告不作官方規則或最終cast。LA Times「首次海外」與2009巴黎紀錄衝突而排除。research-only，runtime／存檔／replay／凍結0.11未改。立即續做H351。詳見H350研究稿。';
if (!debugPattern.test(debug)) throw new Error('DEBUG_HANDOFF H349 line missing.');
debug = debug.replace(debugPattern, debugLine);
write('DEBUG_HANDOFF.md', debug);

console.log(`H350 docs synchronized at ${summary.research_validation_passed}/${summary.research_validation_passed} PASS; backup=${backup}`);
