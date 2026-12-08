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
const reportPath = 'docs/research/akb-2014-38th-kibouteki-refrain-release-and-kouhaku-h199.md';
const syncSummaryPath = 'output/r15-h199-sync-summary.json';
const sourceIds = Array.from({ length: 8 }, (_, i) => 'AKB15-S' + (1047 + i));
const claimIds = Array.from({ length: 8 }, (_, i) => 'AKB15-C' + (1050 + i));
const eventIds = [
  'akb-2014-38th-theater-disc-handshake-and-signature-routes-2014-10-16',
  'akb-2014-38th-kibouteki-refrain-mv-center-relay-2014-10-28',
  'akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26',
  'akb-2014-38th-oricon-first-week-and-3000man-singles-milestone-2014-12-02',
  'akb-2014-38th-oricon-annual-ranking-2014-12-20',
  'akb-2014-kouhaku-rehearsal-heart-no-placard-only-2014-12-29',
  'akb-2014-kouhaku-heart-no-placard-performance-2014-12-31',
];
const memberRowIds = [
  ...['watanabe-miyuki','iriyama-anna','oshima-ryoka','owada-nana','kashiwagi-yuki','kato-rena','kawaei-rina','kawamoto-saya','kizaki-yuria','kojima-haruna','kojima-mako','kodama-haruka','sashihara-rino','shimazaki-haruka','shiroma-miru','takahashi-juri','takahashi-minami','tano-yuka','nakano-ikumi','matsui-jurina','minegishi-minami','miyazawa-sae','miyawaki-sakura','mukaichi-mion','muto-tomu','yamamoto-sayaka','yokoyama-yui'].map((slug) => 'akb15-member-h199-38th-title-track-' + slug),
  ...['maeda-atsuko','oshima-yuko','shinoda-mariko','itano-tomomi'].map((slug) => 'akb15-member-h199-mv-alumni-center-' + slug),
];
const report = readFileSync(resolve(root, reportPath), 'utf8');
if (existsSync(resolve(root, syncSummaryPath)) ||
    sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) ||
    eventIds.some((id) => !events.some((row) => row.id === id)) ||
    memberRowIds.filter((id) => memberEvents.some((row) => row.id === id)).length !== 31 ||
    !matrix.rows.some((row) => row.id === 'H199') ||
    validation.passed !== 199 || validation.failed !== 0 ||
    coverage.counts.known_verified_member_year_records !== 912 ||
    coverage.counts.verified_member_year_denominator !== null ||
    !report.includes('新增8來源／8主張／7團體事件／31筆成員題材候選')) {
  throw new Error('H199 sync guard failed: data, report, matrix, successful research validation, or one-time sync state is invalid.');
}
const countText = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + memberEvents.length + '成員事件候選；' + coverage.counts.unified_member_cohort_rows + '列cohort索引、' + coverage.counts.known_verified_member_year_records + '個已核人年，完整名冊與人年分母unknown。';
const matrixText = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const coverageText = coverage.counts.known_verified_member_year_records + '個已核人年中，' + coverage.counts.member_years_meeting_assigned_topic_target + '達所屬非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。';
const entry = '- H199（2026-10-29）：追查2014年38th《希望的リフレイン》劇場盤握手／簽名抽選、Center接力MV、Type／Team 8曲目、首週與年榜、紅白彩排及實際曲目。新增8來源／8主張／7團體事件與31筆成員候選：27位可映射選拔者共用主打歌題材、4位畢業成員僅記MV客串；新增0已核人年（912不變、分母unknown）。峯岸みなみ、小嶋陽菜、高橋みなみ、中野郁海既有2014題材各+1；4個選拔姓名未映射，不造canonical身份。首週約113萬、年榜推定1,156,706與全團目錄約3,111.1萬分開，非獨立粉絲數；紅白唱《心のプラカード》，不是新單曲。驗收199/199 PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H199研究稿](' + reportPath + ')。';
const nextTask = '- [ ] 下一步：追查2015年39th單曲《Green Flash》從發表、發售、選拔與雙Center呈現、商品／活動路徑到同期後續；先核官方及同期來源，再拆分玩家可及性與固定史實。';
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
replaceOrInsert(progress, '- H199（2026-10-29）：', '- H198（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', '- R15累積pack：' + countText + ' H199新增8來源／8主張／31成員候選、7團體事件，新增0已核人年；四位既有成員2014題材各+1。');
replaceStart(progress, '- History matrix ', '- ' + matrixText + ' H173–H199均為research-only。');
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（912個已核人年）、node scripts/validate-r15-research.mjs（199/199 PASS）、node scripts/sync-r15-h199-docs.mjs。H190–H199已套用；不要重跑其apply／repair／sync腳本；只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', '- 研究資料驗收 **199/199 PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
writeLines('PROGRESS.md', progress);

const tasks = readLines('TASKS.md');
replaceOrInsert(tasks, '- [x] H199（2026-10-29）：', '- [x] H198（2026-10-29）：', '- [x] ' + entry.slice(2));
replaceStart(tasks, '- [x] 最新總數', '- [x] 最新總數：' + countText + ' H199新增8來源／8主張／31成員候選、7群體事件，新增0已核人年。');
replaceStart(tasks, '- [x] History matrix ', '- [x] ' + matrixText);
replaceStart(tasks, '- [x] 覆蓋：', '- [x] 覆蓋：' + coverageText);
replaceStart(tasks, '- [ ] 下一步：', nextTask);
writeLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = readLines(file);
  replaceOrInsert(handoff, '- H199（2026-10-29）：', '- H198（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, totalPrefix + countText + ' H199新增8來源／8主張／31成員候選、7群體事件；新增0已核人年。');
  replaceStart(handoff, '- Coverage：', '- Coverage：' + coverageText);
  replaceStart(handoff, '- History matrix ', '- ' + matrixText + ' H173–H199均為research-only。');
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? '- 最近重跑的命令：build-member-year-coverage（912個已核人年）、validate-r15-research（199/199 PASS）及sync-r15-h199-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H199 apply／repair／sync腳本。'
    : '- 最近重跑的命令：build-member-year-coverage 912個已核人年、validate-r15-research 199/199 PASS、sync-r15-h199-docs；未跑build、遊戲、browser或runtime測試。');
  replaceStart(handoff, '下一步：', nextTask.replace('- [ ] ', ''));
  writeLines(file, handoff);
}

const readme = readLines('README.md');
replaceStart(readme, '> 研究狀態：', '> 研究狀態：R15累積' + countText + ' H199新增8來源／8主張／31成員候選及7團體事件，新增0已核人年；研究驗收199/199 PASS；未接runtime／存檔。');
replaceStart(readme, '研究資料更新至', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H199追查2014年38th《希望的リフレイン》由劇場盤活動條件、Center接力MV、商品版本與Team 8歌曲、首週／年榜口徑到紅白回響。27位可映射選拔成員共用一題，4位畢業成員為MV歷史客串；4個名單姓名未映射，未造身份。首週、年榜與全團目錄統計分開，紅白實際曲目為《心のプラカード》。research-only，未改runtime、存檔、replay或凍結0.11。' + matrixText + '詳見[H199研究稿](' + reportPath + ')、[H198研究稿](docs/research/akb-2014-fifth-janken-tournament-and-solo-debut-h198.md)及[當前交接](CODEX_HANDOFF.md)。');
writeLines('README.md', readme);

const inventory = readLines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = '此索引為R15累積來源及AKB48史實研究。最新資料：' + countText + ' 探索姓名不是完整roster。H34／H97及H56–H199涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響，以及38th《希望的リフレイン》商品、Center MV接力與紅白選曲。來源不足時共享團體題材或保留缺口。' + matrixText + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。';
const h199Section = [
  '### 2014年38th《希望的リフレイン》發售、MV與紅白回響（H199；S1047–S1054／C1050–C1057）',
  '- [AKB48官方劇場盤公告](https://www.akb48.co.jp/news/detail.php?c2=25&id=18239)說明劇場盤預約、成員指名握手、當日指名與サイン抽選及不同活動日期；規則與預定日期不證明角色合資格、購買、中選或出席。[HKT48官方目錄](https://sp.hkt48.jp/qdiscography_detail?id=7)列38th各Type、劇場盤、選拔與曲目／DVD差異，包括Team 8《制服の羽根》；頁面原始刊登時間未標。',
  '- [ORICON同期報道](https://www.oricon.co.jp/news/2043865/full/)記MV在10月28日公開，並報道前田敦子、大島優子、篠田麻里子、板野友美客串及金色麥克風接力；「Center継承」是媒體對作品的描述，四位不列2014現役人年。',
  '- [MANTAN](https://mantan-web.jp/article/20141201dog00m200076000c.html)轉述ORICON 12月8日付週榜初週約113萬枚；[ORICON年榜](https://www.oricon.co.jp/special/47530/2/)另列2014推定累積1,156,706枚、第2位。年度與週榜窗口分開，枚數不等於獨立粉絲。',
  '- [ザテレビジョン](https://thetv.jp/news/detail/53939/)報道12月29日紅白彩排及渡辺麻友個人公開發言；[日刊スポーツ曲序](https://www.nikkansports.com/entertainment/kouhaku/2014/singer.html)與[ORICON演出後報道](https://www.oricon.co.jp/news/2046725/)確認當晚曲目為《心のプラカード》，不是新發行的《希望的リフレイン》。',
  '- H199新增8來源／8主張／7團體事件與31成員候選，其中27位可映射選拔成員共用一個團體題材，4位畢業成員只記MV客串；0新增已核人年，峯岸みなみ、小嶋陽菜、高橋みなみ、中野郁海既有2014題材各+1。詳見[H199研究稿](' + reportPath + ')。',
].join('\n');
if (inventory.some((line) => line.startsWith('### 2014年38th《希望的リフレイン》發售、MV與紅白回響'))) throw new Error('H199 source inventory section already exists');
const h198 = inventory.findIndex((line) => line.startsWith('### 2014年第5回じゃんけん大会、預選路徑與個人出道後續'));
if (h198 < 0) throw new Error('Missing H198 source inventory anchor');
inventory.splice(h198, 0, ...h199Section.split('\n'), '');
writeLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  date: '2026-10-29',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  latest_batch_member_event_rows: 31, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 8, latest_batch_claims_added: 8, latest_batch_group_events_added: 7,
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
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};
summary.latest_research_batch = {
  id: 'H199', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 8, claims_added: 8, group_events_added: 7, group_events_updated: 0,
  member_event_rows_added: 31, existing_member_rows_updated: 4, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: reportPath,
};
summary.latest_research_batch_note = 'H199 follows the 2014 38th single from theater-edition access and the former-center relay MV through product variants, Team 8 B-side, distinct weekly and annual sales measures, and the completed Kōhaku performance of 心のプラカード. It adds 27 mapped shared selection-song topics and four alumna cameo records without counting alumni as current members; four annual topic groups are enriched but no member-years are added. Unmapped lineup names remain unresolved.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
writeJson(syncSummaryPath, {
  batch: 'H199', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation: validation.passed + '/' + (validation.passed + validation.failed) + ' PASS',
  latest_batch: { sources_added: 8, claims_added: 8, group_events_added: 7, existing_group_events_updated: 0, member_rows_added: 31, member_years_added: 0, existing_annual_topic_groups_enriched: 4 },
  artifacts: [reportPath, 'scripts/apply-akb-2014-kibouteki-refrain-h199.mjs', 'scripts/validate-r15-research.mjs', 'scripts/sync-r15-h199-docs.mjs'],
  note: 'Validation covers research-data integrity and frozen 0.11 only; no gameplay, browser, build, save or replay test was run.',
});
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_rows: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validation: validation.passed + '/' + (validation.passed + validation.failed) + ' PASS', synced: syncSummaryPath }, null, 2));

