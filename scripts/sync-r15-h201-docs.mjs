import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const readLines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const writeLines = (path, rows) => writeFileSync(resolve(root, path), rows.join('\n'), 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const reportPath = 'docs/research/akb-2015-40th-bokutachi-h201.md';
const syncSummaryPath = 'output/r15-h201-sync-summary.json';
const applicationSummary = readJson(syncSummaryPath);
const applicationCountsValid = applicationSummary.added?.sources === 17 && applicationSummary.added?.claims === 14 &&
  applicationSummary.added?.group_events === 13 && applicationSummary.added?.member_event_candidates === 92;
const syncedCountsValid = applicationSummary.latest_batch?.sources_added === 17 && applicationSummary.latest_batch?.claims_added === 14 &&
  applicationSummary.latest_batch?.group_events_added === 13 && applicationSummary.latest_batch?.member_rows_added === 92;
const sourceIds = Array.from({ length: 17 }, (_, i) => `AKB15-S${1066 + i}`);
const claimIds = Array.from({ length: 14 }, (_, i) => `AKB15-C${1069 + i}`);
const eventIds = [
  'akb-2015-40th-theater-disc-vote-and-handshake-rules-announced-2015-03-25',
  'akb-2015-40th-bokutachi-title-selection-and-first-performance-2015-03-26',
  'akb-2015-40th-bokutachi-mv-cinema-premiere-2015-04-22',
  'akb-2015-40th-team8-kegareteiru-shinjitsu-tv-first-scheduled-2015-04-28',
  'akb-2015-40th-bokutachi-mv-tv-scheduled-2015-05-05',
  'akb-2015-40th-summer-side-mv-tv-scheduled-2015-05-12',
  'akb-2015-40th-title-studio-performance-tv-scheduled-2015-05-19',
  'akb-2015-40th-bokutachi-release-2015-05-20',
  'akb-2015-40th-saitama-release-event-and-first-day-count-2015-05-23',
  'akb-2015-40th-bokutachi-oricon-first-week-result-2015-05-26',
  'akb-2015-40th-bokutachi-oricon-second-week-result-2015-06-02',
  'akb-2015-40th-bokutachi-riaj-may-certification-published-2015-07',
  'akb-2015-40th-theater-disc-makuhari-handshake-days-scheduled-2015-08-07',
];
const rows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h201-'));
const countedRows = rows.filter((row) => row.member_year_counted === true);
const unresolvedRows = rows.filter((row) => row.member_id === null || row.member_id.startsWith('akb-candidate:'));
const report = readFileSync(resolve(root, reportPath), 'utf8');

if (!existsSync(resolve(root, syncSummaryPath)) || applicationSummary.batch !== 'H201' ||
    (!applicationCountsValid && !syncedCountsValid) ||
    sources.length !== 1082 || claims.length !== 1082 || events.length !== 893 || memberEvents.length !== 3372 ||
    sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) ||
    eventIds.some((id) => !events.some((row) => row.id === id)) || rows.length !== 92 || countedRows.length !== 22 ||
    unresolvedRows.some((row) => row.member_year_counted) ||
    !matrix.rows.some((row) => row.id === 'H201' && row.runtime_status === 'gap' && row.runtime_verified === false) ||
    matrix.counts.rows !== 202 || matrix.counts.checks !== 201 || matrix.counts.gap !== 185 ||
    validation.passed !== 201 || validation.failed !== 0 || coverage.counts.known_verified_member_year_records !== 912 ||
    coverage.counts.verified_member_year_denominator !== null || !report.includes('92筆候選列') ||
    !report.includes('22筆成員×題材連結') || !report.includes('research-only')) {
  throw new Error('H201 documentation sync guard failed; no summary or handoff was changed.');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = '- H201（2026-10-29）：研究2015年40th《僕たちは戦わない》由首次披露、電影式MV、Type A–D／劇場盤曲目，到握手券、41st總選舉序號、節目表、榜單與RIAJ認證。新增17來源／14主張／13群體事件／92筆來源具名作品候選（32主打、16「Summer side」、7+7個小分隊、10 Team 8、5 WONDA、13「君の第二章」、2劇場盤unit）；作品名單不是92名不同成員或個人名場面。Coverage僅把22筆有既存核實2015人年支撐的成員×題材連結計入；新增0個已核人年（912不變、分母unknown）。把40th與41st總選分開，保留同期報道誤標41st的來源異文；握手選擇與投票目標分離，首日估算／唱片公司出貨／ORICON週榜／RIAJ淨出貨認證分口徑。驗收201/201 PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H201研究稿](' + reportPath + ')。';
const nextTask = '- [ ] 下一步：研究2015年第41張單曲《ハロウィン・ナイト》及第7回選抜総選挙的候選／投票入口、速報與最終結果、地方媒體和握手後續；先沿H201的劇場盤總選序號確認時間線與規則，再分清玩家可及性、實際參與與後見回憶。';

function replaceStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error(`Missing document anchor: ${prefix}`);
  rows[i] = replacement;
}
function replaceOrInsert(rows, prefix, beforePrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const before = rows.findIndex((line) => line.startsWith(beforePrefix));
    if (before < 0) throw new Error(`Missing insertion anchor: ${beforePrefix}`);
    rows.splice(before, 0, replacement);
  }
}

const progress = readLines('PROGRESS.md');
replaceOrInsert(progress, '- H201（2026-10-29）：', '- H200（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', '- R15累積pack：' + countText + ' H201新增17來源／14主張／92作品候選、13群體事件，其中22筆成員×題材連結支撐既有核實2015人年；新增0人年。');
replaceStart(progress, '- History matrix ', '- ' + matrixText + ' H173–H201均為research-only。');
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（912個已核人年）、node scripts/validate-r15-research.mjs（201/201 PASS）、node scripts/sync-r15-h201-docs.mjs。H190–H201已套用；不要重跑其apply／repair腳本；只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', '- 研究資料驗收 **201/201 PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
replaceStart(progress, '- [ ] 下一步：', nextTask);

const tasks = readLines('TASKS.md');
replaceOrInsert(tasks, '- [x] H201（2026-10-29）：', '- [x] H200（2026-10-29）：', '- [x] ' + entry.slice(2));
replaceStart(tasks, '- [x] 最新總數', '- [x] 最新總數：' + countText + ' H201新增17來源／14主張／92作品候選、13群體事件；22筆有核實年度支持的成員×題材連結，新增0人年。');
replaceStart(tasks, '- [x] History matrix ', '- [x] ' + matrixText);
replaceStart(tasks, '- [x] 覆蓋：', '- [x] 覆蓋：' + coverageText);
replaceStart(tasks, '- [ ] 下一步：', nextTask);

const handoffDocuments = [];
for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = readLines(file);
  replaceOrInsert(handoff, '- H201（2026-10-29）：', '- H200（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, totalPrefix + countText + ' H201新增17來源／14主張／92作品候選、13群體事件；22筆計數連結均使用既存2015核實年度，新增0人年。');
  replaceStart(handoff, '- Coverage：', '- Coverage：' + coverageText);
  replaceStart(handoff, '- History matrix ', '- ' + matrixText + ' H173–H201均為research-only。');
  replaceStart(handoff, '下一步：', nextTask.replace('- [ ] ', ''));
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? '- 最近重跑的命令：build-member-year-coverage（912個已核人年）、validate-r15-research（201/201 PASS）及sync-r15-h201-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H201 apply／repair腳本。'
    : '- 最近重跑的命令：build-member-year-coverage 912個已核人年、validate-r15-research 201/201 PASS、sync-r15-h201-docs；未跑build、遊戲、browser或runtime測試。');
}

const readme = readLines('README.md');
replaceStart(readme, '> 研究狀態：', '> 研究狀態：R15累積' + countText + ' H201新增17來源／14主張／92作品候選及13群體事件；22筆成員×題材資料依既存年度紀錄計數，新增0已核人年；研究驗收201/201 PASS；未接runtime／存檔。');
replaceStart(readme, '研究資料更新至', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H201研究2015年40th《僕たちは戦わない》的選拔與首次披露、電影式MV、各版本作品名單、握手與總選序號分流、電視節目表及不同銷量口徑。92筆是來源具名作品候選列，不是92位不同成員；22筆既有核實年度成員×題材連結可計數，新增0個在籍年。' + matrixText + '詳見[H201研究稿](' + reportPath + ')、[H200研究稿](docs/research/akb-2015-39th-green-flash-h200.md)及[當前交接](CODEX_HANDOFF.md)。');

const inventory = readLines('SOURCE_INVENTORY.md');
const introIndex = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (introIndex < 0) throw new Error('Missing source inventory introduction');
inventory[introIndex] = '此索引為R15累積來源及AKB48史實研究。最新資料：' + countText + ' 探索姓名不是完整roster。H34／H97及H56–H201涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響，以及38th《希望的リフレイン》、39th《Green Flash》和40th《僕たちは戦わない》之活動／作品／媒體路徑。來源不足時共享團體題材或保留缺口。' + matrixText + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。';
const h201Section = [
  '### 2015年40th《僕たちは戦わない》首次披露、電影式MV及產品分流（H201；S1066–S1082／C1069–C1082）',
  '- [HKT48官方轉載的劇場盤公告](https://www.hkt48.jp/news/2015/03/2351)列三種商品附加選項、41st總選舉序號、投票目標與握手券成員分開，以及8月幕張排程、本人確認和未成年規則。它是公告及資格，不證明購買、中選、出席或玩家可及。',
  '- [ORICON同期報道](https://www.oricon.co.jp/news/2050620/)與[AKB官方唱片目錄](https://www.akb48.co.jp/about/discography)確認這是40th單曲，3月26日披露32人選拔及島崎遥香Center；[日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/akb48/news/1452236.html)正文誤稱41st，保留為來源異文。4月22日MV試映由[ORICON報道](https://www.oricon.co.jp/news/2051924/full/)，不推論普遍觀影或一致解讀。',
  '- [HKT48官方作品目錄](https://www.hkt48.jp/discography/group/95)與[King Records Type A](https://store.kingrecords.co.jp/shop/g/gKIZM-337/)、[Type B](https://store.kingrecords.co.jp/shop/g/gKIZM-339/)、[Type C](https://store.kingrecords.co.jp/shop/g/gKIZM-341/)、[Type D](https://store.kingrecords.co.jp/shop/g/gKIZM-343/)支持92筆具名作品候選列；重疊名單不等於92名不同成員或92個個人名場面。[NTV節目表](https://www.ntv.co.jp/AKBINGO/oa/index_17.html)只證明所列節目安排。',
  '- [日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/1481084.html)報首日約147.2萬枚店頭估算並另引公稱出貨突破300萬枚；[Daily Sports轉述ORICON](https://www.daily.co.jp/gossip/2015/05/26/0008060715.shtml)報首週約167.3萬，[ORICON](https://www.oricon.co.jp/news/2053661/full/)報第二週及累計約173.4萬；[RIAJ 2015年7月號](https://adm.riaj.or.jp/sites/default/files/2025-05/dba0e929e20f4aceb1db2f90889e5a8a8567662416998255887.pdf)列5月2ミリオン認證。榜單枚數、標籤出貨及淨出貨認證各自不同，不換算獨立買家。',
  '- H201新增17來源／14主張／13團體事件／92筆候選；22筆成員×題材連結落在既存核實2015人年，新增0人年。投票、握手、媒體接觸和個人反應仍未接入遊戲。詳見[H201研究稿](' + reportPath + ')。',
].join('\n');
const existingH201 = inventory.findIndex((line) => line.startsWith('### 2015年40th《僕たちは戦わない》'));
if (existingH201 >= 0) {
  const nextSection = inventory.findIndex((line, index) => index > existingH201 && line.startsWith('### '));
  if (nextSection < 0) throw new Error('H201 source inventory section has no following section anchor');
  inventory.splice(existingH201, nextSection - existingH201);
}
const h200Index = inventory.findIndex((line) => line.startsWith('### 2015年39th《Green Flash》'));
if (h200Index < 0) throw new Error('Missing H200 source inventory anchor');
inventory.splice(h200Index, 0, ...h201Section.split('\n'), '');

Object.assign(summary, {
  date: '2026-10-29',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  latest_batch_member_event_rows: rows.length, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 17, latest_batch_claims_added: 14, latest_batch_group_events_added: 13, latest_batch_group_events_updated: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.research_batch_h201_sources_added = 17;
summary.implementation.research_batch_h201_claims_added = 14;
summary.implementation.research_batch_h201_group_events_added = 13;
summary.implementation.research_batch_h201_member_candidates_added = rows.length;
summary.implementation.research_batch_h201_counted_member_topic_assignments = countedRows.length;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  full_denominator: null, completion_percentage: null,
};
summary.latest_research_batch = {
  id: 'H201', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 17, claims_added: 14, group_events_added: 13, group_events_updated: 0,
  member_event_rows_added: rows.length, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_member_topic_assignments_added: countedRows.length, member_years_added: 0, verified_member_year_denominator: null,
  artifact: reportPath,
};
summary.latest_research_batch_note = 'H201 researches the 2015 40th single from selection and first performance through the action-film MV, named product track groups, 41st-election serial, scheduled television items, timed handshake rules, separate chart measures and RIAJ certification. Ninety-two rows are sourced track-credit candidates, not 92 distinct members or individual highlights. Twenty-two member-topic assignments count only in already verified 2015 member-years; no membership interval or new member-year was inferred. All new narrative work remains research-only.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };

const syncSummary = {
  batch: 'H201', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  counted_member_topic_assignments_added: countedRows.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation: `${validation.passed}/${validation.passed + validation.failed} PASS`,
  latest_batch: { sources_added: 17, claims_added: 14, group_events_added: 13, group_events_updated: 0, member_rows_added: rows.length, counted_member_topic_assignments_added: countedRows.length, member_years_added: 0,
    candidate_groups: { title_track: 32, summer_side: 16, tentoumchu: 7, dendend_mchu: 7, team8: 10, wanda: 5, kawaei_graduation_track: 13, theater_only_unit: 2 } },
  artifacts: [reportPath, 'scripts/apply-akb-2015-40th-bokutachi-h201.mjs', 'scripts/validate-r15-research.mjs', 'scripts/sync-r15-h201-docs.mjs'],
  note: 'Validation covers research-data integrity, acceptance-matrix references and the 0.11 frozen hashes only; no build, gameplay, browser, save or replay test was run.',
};

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = readLines(file);
  replaceOrInsert(handoff, '- H201（2026-10-29）：', '- H200（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, totalPrefix + countText + ' H201新增17來源／14主張／92作品候選、13群體事件；22筆計數連結均使用既存2015核實年度，新增0人年。');
  replaceStart(handoff, '- Coverage：', '- Coverage：' + coverageText);
  replaceStart(handoff, '- History matrix ', '- ' + matrixText + ' H173–H201均為research-only。');
  replaceStart(handoff, '下一步：', nextTask.replace('- [ ] ', ''));
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? '- 最近重跑的命令：build-member-year-coverage（912個已核人年）、validate-r15-research（201/201 PASS）及sync-r15-h201-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H201 apply／repair腳本。'
    : '- 最近重跑的命令：build-member-year-coverage 912個已核人年、validate-r15-research 201/201 PASS、sync-r15-h201-docs；未跑build、遊戲、browser或runtime測試。');
  handoffDocuments.push([file, handoff]);
}
writeLines('PROGRESS.md', progress);
writeLines('TASKS.md', tasks);
for (const [file, handoff] of handoffDocuments) writeLines(file, handoff);
writeLines('README.md', readme);
writeLines('SOURCE_INVENTORY.md', inventory);
writeJson('output/r15-summary.json', summary);
writeJson(syncSummaryPath, syncSummary);
console.log(JSON.stringify({ counts: { sources: sources.length, claims: claims.length, events: events.length, member_event_candidates: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records, counted_member_topic_assignments_added: countedRows.length, history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, validation: syncSummary.research_validation }, synced: syncSummaryPath }, null, 2));
