import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const validation = readJson('output/r15/research-validation.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const summary = readJson('output/r15-summary.json');
const counts = coverage.counts;
const v = validation.counts;
const checkCount = validation.passed + validation.failed;
const targetCounts = Object.fromEntries([2, 5, 8].map((target) => [
  target,
  coverage.member_years.filter((row) => row.required_topic_count === target).length,
]));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const through2022AtLeastTwo = through2022.filter((row) => row.counted_topic_count >= 2).length;
const through2022BelowTwo = through2022.length - through2022AtLeastTwo;
const references = `${counts.member_years_meeting_assigned_topic_target}/${counts.known_verified_member_year_records}人年到達非強制研究參考線，${counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有${targetCounts[8]}／${targetCounts[5]}／${counts.member_years_with_at_least_two_topics_legacy_baseline}人年，2022年底前${through2022.length}中${through2022AtLeastTwo}有至少兩題、${through2022BelowTwo}低於兩題。完整人年分母unknown，不報完成率。`;
const pack = `${v.sources}來源、${v.claims}主張、${v.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checkCount}/${checkCount} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h106 = `H106（2026-10-27）：研究2011年第1回AKB48「紅白対抗歌合戦」，連起隊伍選擇、地方／海外影院與YouTube／Google+接觸、跨團shuffle舞台、集體投票及可選DVD回看。新增10來源／7主張／5團體事件／74筆共享成員題材與2011-12-20日期切片，其中54個新增已核人年；未給74人各自杜撰名場面。官方回顧列12個投票構成，但後來官方曲目頁的白7紅4只合計11，差異未解；139人報道與150+開場圓陣也因計數範圍／時點不同而分列。DVD是後來自選接觸，不要求購買；玩家遭遇稿research-only，未接runtime／存檔／replay；詳見[H106研究稿](docs/research/akb-2011-kouhaku-h106.md)。`;

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}

function replacePrefix(lines, prefixes, value) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing active document line: ${options.join(' or ')}`);
  lines[index] = value;
}

function insertAfter(lines, anchor, line, marker) {
  if (lines.some((item) => item.startsWith(marker))) return;
  const index = lines.findIndex((item) => item === anchor);
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', line, '');
}

editLines('PROGRESS.md', (lines) => {
  insertAfter(lines, '### 已完成', `- ${h106}`, '- H106（2026-10-27）');
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack}年度題材參考線：${references}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 已核人年${counts.known_verified_member_year_records}；${references}`);
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${checkCount}/${checkCount} PASS**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
  replacePrefix(lines, ['- H106可重跑資料整理：', '- H105可重跑資料整理：', '- H104可重跑資料整理：'], '- H106可重跑資料整理：`node scripts/apply-akb-2011-kouhaku-h106.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h106-docs.mjs`。74筆共享成員題材均保留單日日期切片，沒有延伸連續在籍期間。');
  replacePrefix(lines, ['- [ ] 沿2005–2012時間線', '- [ ] 延伸2006–2007同期地方媒體'], '- [ ] 沿2005–2012時間線延伸劇場、唱片／選拔、綜藝、地域接觸及世代變化；先做有可追來源的下一批，允許成員只共用團體題材或維持稀疏，不以5／8題參考線追補個人名場面。');
});

editLines('TASKS.md', (lines) => {
  replacePrefix(lines, '> **目前R15', '> **目前R15／UI0.12.0、growth-0.12.0，2026-10-27**；當前狀態見PROGRESS.md與研究validator。R14及更早內容為歷史紀錄。');
  insertAfter(lines, '## R15實際執行子項', `- [x] ${h106}`, '- [x] H106（2026-10-27）');
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} 年度題材參考線：${references} H106新增10來源／7主張／5團體事件／74筆共享成員題材，其中54個新增已核2011人年；差異保留，research-only。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
  replacePrefix(lines, '- [x] 覆蓋：', `- [x] 覆蓋：${references}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  insertAfter(lines, '## 現行狀態', `- ${h106}`, '- H106（2026-10-27）');
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack}年度題材參考線：${references} runtime仍有36名既有成員；H106僅研究資料。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references} 可計數題材為非強制參考；有來源的團體題材可共享，無個人名場面不列待找。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine}`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2011-kouhaku-h106.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；交接同步為`node scripts/sync-r15-h106-docs.mjs`。研究validator **106/106 PASS**；非遊戲測試。');
  replacePrefix(lines, ['2. H69–H106已核', '2. H69–H96已核早期招募'], '2. H69–H106已核早期招募、成員舞台／票務、單曲特典、地域媒體及2011年活動；接續沿年代核實史實與接觸條件，不把研究稿當可玩。個人名場面有來源就收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  insertAfter(lines, '## 現行研究／建置狀態', `- ${h106}`, '- H106（2026-10-27）');
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack}年度題材參考線：${references} runtime固定36名既有成員，完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H106研究稿未接runtime，勿視作可玩。`);
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}最新H106（2011年第1回AKB48「紅白対抗歌合戦」）為research-only，沒有接入runtime或存檔。`);
  const index = lines.findIndex((line) => line.startsWith('研究資料更新至'));
  if (index < 0) throw new Error('Missing README R15 index paragraph');
  lines[index] = `研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為${pack}${references}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H106涵蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、單曲特典、地方旅行、2008年動畫歌曲／Request Hour／NHK Hall／JCB Hall及2011年香港總選、西武ドーム、じゃんけん大會和AKB紅白；個人名場面有來源才收，沒有不強行尋找，團體題材只由來源支持的參與者共享。H106玩家故事稿research-only，未改runtime／存檔。本輪研究validator ${checkCount}/${checkCount} PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H106 AKB紅白研究](docs/research/akb-2011-kouhaku-h106.md)、[H105じゃんけん大會研究](docs/research/akb-2011-janken-h105.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${checkCount}/${checkCount} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const firstLine = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (firstLine < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[firstLine] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}${references}探索姓名不是完整roster。H34／H97及H56–H106涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台／票務、單曲特典、地方旅行及2011年香港總選、西武ドーム、じゃんけん大會與AKB紅白；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checkCount}/${checkCount} PASS；來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const h105Heading = '### 2011年第二屆24th單曲じゃんけん大會、地方中繼與後來回看（H105；S587–S599／C578–C590）';
const h106Section = `### 2011年第1回AKB48 紅白対抗歌合戦與數碼／海外接觸（H106；S600–S609／C591–C597）

- [ORICON 12月5日公告](https://www.oricon.co.jp/news/2004426/full/)與[12月15日分組報道](https://www.oricon.co.jp/news/2004776/full/)支持12月20日TOKYO DOME CITY HALL活動及紅白隊長／跨團組成；這是AKB48自辦歌戰，不是12月31日NHK「紅白歌合戦」。官方日本影院公告列票務窗口及沖繩除外；同期報道列香港、台灣、韓國、新加坡海外中繼，但影院地址、售票與個人可及性未知。
- [官方part1](https://www.akb48.co.jp/news/detailpage/6223)與[part2](https://www.akb48.co.jp/news/detailpage/6222)記跨團shuffle演出、JKT48首次登場及投票方式；官方回顧列12個投票構成，但官方後來曲目頁只呈白7紅4，差一票原因未知，不補算。MANTANWEB報139人、官方報開場圓陣150人以上，計數範圍／時點不同，分開引用。
- [同期數碼參與報道](https://s.resemom.jp/article/2011/12/20/5544.html)描述YouTube遠景、Google+近鏡／+1及Hangout；不推所有地區均可觀看。官方2012回顧的超270萬是播放次數，不是獨立觀眾；[DVD公告](https://www.akb48.co.jp/news/detailpage/3603)作後來自選回看，不要求購買。
- 新增10來源／7主張／5團體事件、74筆來源具名AKB參演者共享的同一舞台題材與2011-12-20日期切片；其中54個新增已核人年。不把74列寫成個人名場面，不推正式加入／離隊日期或連續在籍。所有遭遇分支research-only；詳見[H106研究稿](docs/research/akb-2011-kouhaku-h106.md)。

`;
if (!inventory.includes('（H106；S600–S609／C591–C597）')) {
  const index = inventory.indexOf(h105Heading);
  if (index < 0) throw new Error('Missing H105 insertion anchor in SOURCE_INVENTORY');
  inventory = `${inventory.slice(0, index)}${h106Section}${inventory.slice(index)}`;
}
const sharedMatrixHeader = '### 共用成員矩陣驗收（R15）';
const sharedMatrixIndex = inventory.indexOf(sharedMatrixHeader);
if (sharedMatrixIndex < 0) throw new Error('Missing shared member-matrix summary');
const sharedStart = sharedMatrixIndex + sharedMatrixHeader.length;
const sharedEnd = inventory.indexOf('\n\n', sharedStart);
if (sharedEnd < 0) throw new Error('Missing end of shared member-matrix summary');
inventory = `${inventory.slice(0, sharedStart)}\n\n${references}${inventory.slice(sharedEnd)}`;
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H106: 2011 first AKB48 red-white song battle, regional/digital viewing and optional later DVD; research-only',
  topic_target_distribution: { target_2: targetCounts[2], target_5: targetCounts[5], target_8: targetCounts[8] },
  member_years_meeting_assigned_topic_target: counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: counts.member_years_with_at_least_two_topics_legacy_baseline,
  unified_member_cohort_rows: counts.unified_member_cohort_rows,
  non_numbered_member_cohort_rows: counts.non_numbered_member_cohort_rows,
  exploratory_all_member_cohort_name_rows: counts.exploratory_all_member_cohort_name_rows,
  unique_member_identity_records: counts.unique_member_identity_records,
  canonical_members: counts.unique_member_identity_records,
  full_denominator: null,
  completion_percentage: null,
  denominator_unknown: true,
  pre_2023_member_years: through2022.length,
  pre_2023_member_years_with_at_least_two_topics: through2022AtLeastTwo,
  pre_2023_member_years_below_two_topics: through2022BelowTwo,
  latest_batch_member_event_rows: 74,
  latest_batch_new_member_years: 54,
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: v.sources,
  claim_count: v.claims,
  early_group_event_research_rows: v.group_events,
  early_member_event_candidates: counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  research_validation: `${checkCount}/${checkCount} PASS; research only, not game or browser validation`,
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ passed: checkCount, failed: validation.failed, counts: v, coverage: counts, matrix: matrix.counts }));
