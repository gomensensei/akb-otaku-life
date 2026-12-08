import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const readLines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const writeLines = (path, rows) => writeFileSync(resolve(root, path), rows.join('\n'), 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(pack + '/sources.json');
const claims = readJson(pack + '/claims.json');
const events = readJson(pack + '/events.json');
const memberEvents = readJson(pack + '/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const reportPath = 'docs/research/akb-2015-39th-green-flash-h200.md';
const syncSummaryPath = 'output/r15-h200-sync-summary.json';
const sourceIds = Array.from({ length: 11 }, (_, i) => 'AKB15-S' + (1055 + i));
const claimIds = Array.from({ length: 11 }, (_, i) => 'AKB15-C' + (1058 + i));
const eventIds = [
  'akb-2015-39th-green-flash-first-performance-dual-center-2015-01-25',
  'akb-2015-39th-green-flash-theater-disc-event-schedule-2015-01-26',
  'akb-2015-akbingo-green-flash-promo-scheduled-2015-02-03',
  'akb-2015-green-flash-koreeda-mv-public-release-2015-02-11',
  'akb-2015-minna-no-uta-hakimono-kasa-window-2015-02-03',
  'akb-2015-hakimono-akb-official-short-video-2015-02-14',
  'akb-2015-green-flash-release-type-and-member-work-2015-03-04',
  'akb-2015-green-flash-cafe-collab-random-coaster-2015-03-04',
  'akb-2015-green-flash-niconico-release-special-scheduled-2015-03-08',
  'akb-2015-green-flash-oricon-first-week-result-2015-03-10',
];
const h200Rows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h200-'));
const report = readFileSync(resolve(root, reportPath), 'utf8');
if (existsSync(resolve(root, syncSummaryPath)) ||
    sources.length !== 1065 || claims.length !== 1068 || events.length !== 880 || memberEvents.length !== 3280 ||
    sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) ||
    eventIds.some((id) => !events.some((row) => row.id === id)) || h200Rows.length !== 40 ||
    !matrix.rows.some((row) => row.id === 'H200') || validation.passed !== 200 || validation.failed !== 0 ||
    coverage.counts.known_verified_member_year_records !== 912 || coverage.counts.verified_member_year_denominator !== null ||
    !report.includes('新增11來源／11主張／10團體事件／40筆成員題材候選') || !report.includes('松井玲奈保留name-only')) {
  throw new Error('H200 sync guard failed: source rows, report, matrix, validation or identity boundary is invalid.');
}

const countText = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + memberEvents.length + '成員事件候選；' + coverage.counts.unified_member_cohort_rows + '列cohort索引、' + coverage.counts.known_verified_member_year_records + '個已核人年，完整名冊與人年分母unknown。';
const matrixText = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const coverageText = coverage.counts.known_verified_member_year_records + '個已核人年中，' + coverage.counts.member_years_meeting_assigned_topic_target + '達所屬非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。';
const entry = '- H200（2026-10-29）：研究2015年39th《Green Flash》的首次披露、劇場盤握手公告、是枝裕和MV、《みんなのうた》、咖啡合作、網路預告與首週榜單。新增11來源／11主張／10團體事件／40筆成員題材列：16人單曲名單、海邊與屋頂兩組各8人的MV角色、8名《みんなのうた》歌唱者；渡辺麻友保留既有暫定3期candidate、不計人年，松井玲奈name-only、不建canonical身份。新增0已核人年（912不變、分母unknown）；高橋みなみ與小嶋陽菜的2015不同題材各由2增至5，峯岸みなみ維持2。資料將公告／預告／公開作品名單與玩家實際收看、購買、出席分開；首週約100.1萬枚不等於個人數。驗收200/200 PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H200研究稿](' + reportPath + ')。';
const nextTask = '- [ ] 下一步：沿2015年40th《僕たちは戦わない》追查總選舉結果、選拔與Center、MV／電視／商品及不同投票或觀賞入口；先核官方與同期來源，再分開固定史實、玩家可及性與延後記憶。';
function replaceStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error('Missing document anchor: ' + prefix);
  rows[i] = replacement;
}
function replaceOrInsert(rows, prefix, beforePrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const before = rows.findIndex((line) => line.startsWith(beforePrefix));
    if (before < 0) throw new Error('Missing insertion anchor: ' + beforePrefix);
    rows.splice(before, 0, replacement);
  }
}

const progress = readLines('PROGRESS.md');
replaceOrInsert(progress, '- H200（2026-10-29）：', '- H199（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', '- R15累積pack：' + countText + ' H200新增11來源／11主張／40成員候選、10團體事件，新增0已核人年；兩個既有年度各新增3個來源支持topic。');
replaceStart(progress, '- History matrix ', '- ' + matrixText + ' H173–H200均為research-only。');
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（912個已核人年）、node scripts/validate-r15-research.mjs（200/200 PASS）、node scripts/sync-r15-h200-docs.mjs。H190–H200已套用；不要重跑其apply／repair腳本；只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', '- 研究資料驗收 **200/200 PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
writeLines('PROGRESS.md', progress);

const tasks = readLines('TASKS.md');
replaceOrInsert(tasks, '- [x] H200（2026-10-29）：', '- [x] H199（2026-10-29）：', '- [x] ' + entry.slice(2));
replaceStart(tasks, '- [x] 最新總數', '- [x] 最新總數：' + countText + ' H200新增11來源／11主張／40成員候選、10群體事件，新增0已核人年。');
replaceStart(tasks, '- [x] History matrix ', '- [x] ' + matrixText);
replaceStart(tasks, '- [x] 覆蓋：', '- [x] 覆蓋：' + coverageText);
replaceStart(tasks, '- [ ] 下一步：', nextTask);
writeLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = readLines(file);
  replaceOrInsert(handoff, '- H200（2026-10-29）：', '- H199（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, totalPrefix + countText + ' H200新增11來源／11主張／40成員候選、10群體事件；新增0已核人年。');
  replaceStart(handoff, '- Coverage：', '- Coverage：' + coverageText);
  replaceStart(handoff, '- History matrix ', '- ' + matrixText + ' H173–H200均為research-only。');
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? '- 最近重跑的命令：build-member-year-coverage（912個已核人年）、validate-r15-research（200/200 PASS）及sync-r15-h200-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H200 apply／repair腳本。'
    : '- 最近重跑的命令：build-member-year-coverage 912個已核人年、validate-r15-research 200/200 PASS、sync-r15-h200-docs；未跑build、遊戲、browser或runtime測試。');
  replaceStart(handoff, '下一步：', nextTask.replace('- [ ] ', ''));
  writeLines(file, handoff);
}

const readme = readLines('README.md');
replaceStart(readme, '> 研究狀態：', '> 研究狀態：R15累積' + countText + ' H200新增11來源／11主張／40成員候選及10團體事件，新增0已核人年；研究驗收200/200 PASS；未接runtime／存檔。');
replaceStart(readme, '研究資料更新至', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H200追查2015年39th《Green Flash》從首次披露、官方握手公告、MV兩組成員、NHK《みんなのうた》、咖啡合作到榜單／媒體入口。完整保存三組作品名單，渡辺麻友維持暫定身份、松井玲奈name-only，不新增canonical身份或人年；40筆成員工作列均為research-only。' + matrixText + '詳見[H200研究稿](' + reportPath + ')、[H199研究稿](docs/research/akb-2014-38th-kibouteki-refrain-release-and-kouhaku-h199.md)及[當前交接](CODEX_HANDOFF.md)。');
writeLines('README.md', readme);

const inventory = readLines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = '此索引為R15累積來源及AKB48史實研究。最新資料：' + countText + ' 探索姓名不是完整roster。H34／H97及H56–H200涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響，以及38th《希望的リフレイン》和39th《Green Flash》活動／作品／媒體路徑。來源不足時共享團體題材或保留缺口。' + matrixText + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。';
const h200Section = [
  '### 2015年39th《Green Flash》雙Center、MV及《みんなのうた》（H200；S1055–S1065／C1058–C1068）',
  '- [ORICON首次披露報道](https://www.oricon.co.jp/news/2047716/full/)記1月25日Request Hour最終場發表、柏木由紀／小嶋陽菜雙Center、柏木入團第九年首次Center、高橋みなみ／山本彩rap及現場綠色penlight反應，並列16名選拔。現場反應歸於報道，不推作全體粉絲看法。',
  '- [AKB48官方握手公告](https://www.akb48.co.jp/news/detailpage/19711)列劇場盤商品選項、3至7月場次及公告當時的受付狀態；活動排程不代表購買、中選、出席或最後成員名單。[官方發售通知](https://www.akb48.co.jp/news/detailpage/89552)確認3月4日發售及雙Center／rap角色。',
  '- [ORICON MV報道](https://www.oricon.co.jp/news/2048436/full/)分列8人海邊故事與8人綠衣屋頂演唱cast，並轉述是枝裕和導演對作品的「浄化」解讀。[King Records目錄](https://www.kingrecords.co.jp/cs/g/gNMAX-1186/)列16名主打歌、8名《履物と傘の物語》歌唱者、商品曲目及版本差異；[BARKS同期報道](https://barks.jp/?p=733984)列《みんなのうた》2015年2–3月播出窗口及八人名單。',
  '- [日本テレビ《AKBINGO!》官方節目表](https://www.ntv.co.jp/AKBINGO/oa/2015/02/201523.html)僅證明排程，不代表已核實收看；[AKB48官方短版MV](https://www.youtube.com/watch?v=AtBhwmuVROw)明示該影像不是NHK節目版。[官方咖啡公告](https://www.akb48.co.jp/news/detailpage/91353)列650円合作商品及16款隨機杯墊。[Billboard Japan預告](https://www.billboard-japan.com/d_news/detail/26381)只證明ニコニコ直播計劃，不證全員出鏡或可回看；[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/1444595.html)報首週約100.1萬枚，屬榜單枚數，不是獨立人數。',
  '- H200新增11來源／11主張／10群體事件／40筆成員工作列（16單曲選拔、16位MV兩組cast、8位《みんなのうた》歌唱者），0新增已核人年；高橋みなみ、小嶋陽菜2015年各有5個不同題材、峯岸みなみ2個。渡辺麻友沿用暫定candidate，松井玲奈name-only；不造canonical identity。詳見[H200研究稿](' + reportPath + ')。',
].join('\n');
if (inventory.some((line) => line.startsWith('### 2015年39th《Green Flash》雙Center'))) throw new Error('H200 source inventory section already exists');
const h199 = inventory.findIndex((line) => line.startsWith('### 2014年38th《希望的リフレイン》發售、MV與紅白回響'));
if (h199 < 0) throw new Error('Missing H199 source inventory anchor');
inventory.splice(h199, 0, ...h200Section.split('\n'), '');
writeLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  date: '2026-10-29',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  latest_batch_member_event_rows: 40, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 11, latest_batch_claims_added: 11, latest_batch_group_events_added: 10,
  latest_batch_group_events_updated: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.research_batch_h200_member_candidates_added = 40;
summary.implementation.research_batch_h200_title_roster_rows = 16;
summary.implementation.research_batch_h200_mv_cast_rows = 16;
summary.implementation.research_batch_h200_minna_no_uta_rows = 8;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};
summary.latest_research_batch = {
  id: 'H200', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 11, claims_added: 11, group_events_added: 10, group_events_updated: 0,
  member_event_rows_added: 40, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 6, existing_annual_topic_records_enriched: 2, member_years_added: 0, verified_member_year_denominator: null,
  artifact: reportPath,
};
summary.latest_research_batch_note = 'H200 follows the 39th single from its Request Hour reveal through official handshake notice, Kore-eda’s two eight-member MV groups, the Minna no Uta broadcast window and distinct video version, type/cafe products, stream preview and weekly chart report. It preserves all 16 title-track names and all source-named members across three work groups; Watanabe remains a provisional candidate and Matsui Rena remains name-only. Three new topic groups add evidence to Takahashi and Kojima’s existing 2015 years, while the known member-year count and unknown denominator remain unchanged.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
writeJson(syncSummaryPath, {
  batch: 'H200', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation: validation.passed + '/' + (validation.passed + validation.failed) + ' PASS',
  latest_batch: { sources_added: 11, claims_added: 11, group_events_added: 10, existing_group_events_updated: 0, member_rows_added: 40, counted_activity_topic_slots_added: 6, existing_annual_topic_records_enriched: 2, member_years_added: 0, candidate_groups: { title_track: 16, mv_cast: 16, minna_no_uta: 8 } },
  artifacts: [reportPath, 'scripts/apply-akb-2015-green-flash-h200.mjs', 'scripts/validate-r15-research.mjs', 'scripts/sync-r15-h200-docs.mjs'],
  note: 'Validation covers research-data integrity and frozen 0.11 only; no gameplay, browser, build, save or replay test was run.',
});
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_rows: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validation: validation.passed + '/' + (validation.passed + validation.failed) + ' PASS', synced: syncSummaryPath }, null, 2));
