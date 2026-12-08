import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const lines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const saveLines = (path, value) => writeFileSync(resolve(root, path), value.join('\n'), 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const reportPath = 'docs/research/akb-2014-fifth-janken-tournament-and-solo-debut-h198.md';
const syncSummaryPath = 'output/r15-h198-sync-summary.json';
const sourceIds = Array.from({ length: 13 }, (_, index) => `AKB15-S${1034 + index}`);
const claimIds = Array.from({ length: 11 }, (_, index) => `AKB15-C${1039 + index}`);
const eventIds = [
  'akb-2014-fifth-janken-prelim-rules-and-allocation-announced-2014-08-06',
  'akb-2014-fifth-janken-preliminaries-summer-festival-2014-08-08',
  'akb-2014-fifth-janken-main-bracket-draw-2014-08-09',
  'akb-2014-fifth-janken-ticketless-merchandise-route-2014-09-15',
  'akb-2014-fifth-janken-budokan-event-and-tv-program-2014-09-17',
  'akb-2014-fifth-janken-final-results-and-solo-right-2014-09-17',
  'akb-2014-38th-single-double-center-and-selection-announced-2014-09-17',
  'akb-2014-miyuki-solo-debut-and-coupling-plan-announced-2014-11-03',
  'akb-2014-miyuki-solo-song-first-music-station-performance-2014-11-28',
  'akb-2014-miyuki-solo-mv-short-version-published-2014-12-22',
  'akb-2014-miyuki-solo-debut-single-release-2014-12-24',
];
const memberRowIds = memberEvents.filter((row) => row.id.startsWith('akb15-member-h198-')).map((row) => row.id);
const matrixRow = matrix.rows.find((row) => row.id === 'H198');
const report = readFileSync(resolve(root, reportPath), 'utf8');
if (existsSync(resolve(root, syncSummaryPath)) || sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) || eventIds.some((id) => !events.some((row) => row.id === id)) ||
    memberRowIds.length !== 21 || !matrixRow || validation.passed !== 198 || validation.failed !== 0 ||
    !report.includes('新增0個已核人年') || !report.includes('112／113')) {
  throw new Error('H198 sync guard failed: applied records, report, matrix, successful validator output, or one-time sync state is invalid.');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H198（2026-10-29）：追查2014年第5回じゃんけん大会從夏祭り預選／ニコニコ生放送預告、抽籤、人數口徑、武道館票務與無票周邊，到渡辺美優紀個人出道、2至16位共用c/w歌及38th單曲另行選拔。新增13來源／11主張／11團體事件與21筆有來源成員topic；新增0已核人年（912不變、分母unknown）。官方與賽後報道列112人，日刊スポーツ抽籤時報113，未解故保留分歧；「1/300」標題不作真實勝率。預選直播只屬公告，票價／抽選不證明角色參與；無票可買周邊但存貨未知。小嶋陽菜2014年共用topic由1增至2；13名canonical對應前16位共用一題，東由樹／荒井優希未造ID；渡辺美優紀及NMB-only白間美瑠不計AKB人年。37th／38th活動、勝者個人獎項與另行雙Center選拔分開。累計${sources.length}來源／${claims.length}主張／${events.length}群體事件／${memberEvents.length}成員候選，${coverage.counts.known_verified_member_year_records}已核人年、分母unknown。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H198研究稿](${reportPath})。`;
const nextTask = '- [ ] 下一步：追查2014年38th單曲「希望的リフレイン」由9月17日公布、11月26日發售、MV／節目披露到年末回響；核對32人選拔、W Center與Team 8／ドラフト1期首次選拔的差異，避免和じゃんけん排名混為同一選拔機制。';

function replaceStart(rows, prefix, replacement) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing document anchor: ${prefix}`);
  rows[index] = replacement;
}
function replaceOrInsert(rows, prefix, beforePrefix, replacement) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index >= 0) rows[index] = replacement;
  else {
    const before = rows.findIndex((line) => line.startsWith(beforePrefix));
    if (before < 0) throw new Error(`Missing insertion anchor: ${beforePrefix}`);
    rows.splice(before, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
replaceOrInsert(progress, '- H198（2026-10-29）：', '- H197（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H198新增13來源／11主張／21成員候選及11團體事件，新增0已核人年；小嶋陽菜2014共用題材數1→2。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H198均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', `- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（${coverage.counts.known_verified_member_year_records}個已核人年）、node scripts/validate-r15-research.mjs（${validation.passed}/${validation.passed + validation.failed} PASS）、node scripts/sync-r15-h198-docs.mjs。H190–H198已套用；不要重跑其apply／repair／sync腳本；只改研究資料，沒有runtime改動。`);
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H198（2026-10-29）：', '- [x] H197（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H198新增13來源／11主張／21成員候選、11群體事件，新增0已核人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', nextTask);
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H198（2026-10-29）：', '- H197（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H198新增13來源／11主張／21成員候選、11群體事件；0已核人年，Kojima 2014 topic count 1→2。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H198均為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? `- 最近重跑的命令：build-member-year-coverage（${coverage.counts.known_verified_member_year_records}個已核人年）、validate-r15-research（${validation.passed}/${validation.passed + validation.failed} PASS）及sync-r15-h198-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H198 apply／repair／sync腳本。`
    : `- 最近重跑的命令：build-member-year-coverage ${coverage.counts.known_verified_member_year_records}個已核人年、validate-r15-research ${validation.passed}/${validation.passed + validation.failed} PASS、sync-r15-h198-docs；未跑build、遊戲、browser或runtime測試。`);
  replaceStart(handoff, '下一步：', nextTask.replace('- [ ] ', ''));
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H198新增13來源／11主張／21成員候選及11團體事件，新增0已核人年；研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H198追查2014年第5回じゃんけん大会、預選及網路預告、本戰票務／無票周邊、渡辺美優紀勝出與個人出道延後回響，以及同晚另行公布的38th雙Center和選拔。112／113人數差異與接收／出席未知都保留；top16／新選拔只按共用團體題材記錄，未映射成員不造ID。仍research-only，未改runtime、存檔、replay或凍結0.11。${matrixText}詳見[H198研究稿](${reportPath})、[H197研究稿](docs/research/akb-2014-kokoro-no-placard-release-and-fan-video-h197.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H198涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈及じゃんけん大会／個人出道延後回響。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h198Section = [
  '### 2014年第5回じゃんけん大会、預選路徑與個人出道後續（H198；S1034–S1046／C1039–C1049）',
  '- [HKT48官方預選公告](https://www.hkt48.jp/news/2014/08/22)列AKB研究生／SKE／NMB／HKT／Team 8名額；[RBB](https://www.rbbtoday.com/article/2014/08/06/122269.html)只確認ニコニコ直播預告。[AKB48官方票務公告](https://www.akb48.co.jp/news/detailpage/17615)列本戰112人、會員先行抽選與三種票價；[日刊スポーツ抽籤報道](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20140810-1348564.html)稱113人，差異未解。官方周邊公告記無票也可到會場買商品，但存貨不保證。',
  '- [日刊スポーツ賽果](https://www.nikkansports.com/entertainment/akb48/janken/result/result2014.html)及[Billboard Japan](https://www.billboard-japan.com/d_news/detail/22561/2)記渡辺美優紀勝出；[ORICON](https://www.oricon.co.jp/news/2042253/full/)另記同晚公布38th單曲32人名單與渡辺麻友／宮脇咲良雙Center，不是猜拳結果。',
  '- [ORICON 11月3日](https://www.oricon.co.jp/news/2044064/full/)列勝者個人單曲計劃及第2–16位歌曲；[11月28日](https://www.oricon.co.jp/news/2045142/full/)記《ミュージックステーション》披露和前16名；[12月27日訪問](https://www.oricon.co.jp/news/2046561/full/)回顧12月24日發售及渡辺美優紀公開說法。13名canonical對應決賽者共用一個題材，2個姓名未造身份；新增21候選／0人年，小嶋陽菜2014年度共用題材1→2。',
  `- H198新增13來源／11主張／11團體事件與21成員候選，驗收${validation.passed}/${validation.passed + validation.failed} PASS；全部research-only。詳見[H198研究稿](${reportPath})。`,
].join('\n');
if (inventory.some((line) => line.startsWith('### 2014年第5回じゃんけん大会、預選路徑與個人出道後續'))) throw new Error('H198 source inventory section already exists');
const h197Index = inventory.findIndex((line) => line.startsWith('### 2014年「心のプラカード」的電視／投稿／銷售路徑'));
if (h197Index < 0) throw new Error('Missing H197 source inventory anchor');
inventory.splice(h197Index, 0, ...h198Section.split('\n'), '');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  date: '2026-10-29', sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  latest_batch_member_event_rows: 21, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 13, latest_batch_claims_added: 11, latest_batch_group_events_added: 11,
  latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};
summary.latest_research_batch = {
  id: 'H198', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 13, claims_added: 11, group_events_added: 11, group_events_updated: 0,
  member_event_rows_added: 21, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 1, member_years_added: 0, verified_member_year_denominator: null,
  artifact: reportPath,
};
summary.latest_research_batch_note = 'H198 follows the fifth 2014 janken tournament through preliminary access, an unresolved 112/113 entrant report discrepancy, ticketed and ticketless routes, Watanabe Miyuki’s fixed win and solo-release echo, and a separate 38th single selection. Twenty-one sourced member topics are added; Kojima Haruna gains one shared 2014 topic but no new verified year, and sister-group-only/unmapped names are not folded into the AKB member roster.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
writeJson(syncSummaryPath, {
  batch: 'H198', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, research_validation: `${validation.passed}/${validation.passed + validation.failed} PASS`,
  latest_batch: { sources_added: 13, claims_added: 11, group_events_added: 11, existing_group_events_updated: 0, member_rows_added: 21, member_years_added: 0, distinct_annual_topics_added: 1 },
  artifacts: [reportPath, 'scripts/apply-akb-2014-fifth-janken-h198.mjs', 'scripts/repair-akb-2014-fifth-janken-h198-selection-link.mjs', 'scripts/validate-r15-research.mjs', 'scripts/sync-r15-h198-docs.mjs'],
  note: 'Validation covers research-data integrity and frozen 0.11 only; no gameplay, browser, build, save or replay test was run.',
});
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_rows: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validation: `${validation.passed}/${validation.passed + validation.failed} PASS`, synced: syncSummaryPath }, null, 2));
