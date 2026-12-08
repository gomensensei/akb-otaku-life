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
const reportPath = 'docs/research/akb-2014-kokoro-no-placard-release-and-fan-video-h197.md';
const syncSummaryPath = 'output/r15-h197-sync-summary.json';
const sourceIds = Array.from({ length: 9 }, (_, index) => `AKB15-S${1025 + index}`);
const claimIds = Array.from({ length: 8 }, (_, index) => `AKB15-C${1031 + index}`);
const eventIds = [
  'akb-2014-kokoro-short-preview-and-digital-release-2014-07-29',
  'akb-2014-team8-47-song-first-tv-performance-2014-07-29',
  'akb-2014-kokoro-staff-version-release-2014-08-04',
  'akb-2014-kokoro-single-release-and-video-award-opening-2014-08-27',
  'akb-2014-kokoro-shibuya-release-day-promotion-2014-08-27',
  'akb-2014-kokoro-first-week-oricon-million-2014-09-02',
  'akb-2014-kokoro-year-end-oricon-sales-2014-12-20',
];
const memberRowId = 'akb15-member-h197-watanabe-kokoro-center-release';
const matrixRow = matrix.rows.find((row) => row.id === 'H197');
const report = readFileSync(resolve(root, reportPath), 'utf8');
if (existsSync(resolve(root, syncSummaryPath)) || sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) || eventIds.some((id) => !events.some((row) => row.id === id)) ||
    !memberEvents.some((row) => row.id === memberRowId) || !matrixRow || validation.passed !== 197 || validation.failed !== 0 ||
    !report.includes('research-only') || !report.includes('1,058,059枚')) {
  throw new Error('H197 sync guard failed: applied records, report, matrix, successful validator output, or one-time sync state is invalid.');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H197（2026-10-29）：沿「心のプラカード」追查短版配信公告、Team 8電視披露、STAFF Ver.、Video Award、澀谷發售宣傳及ORICON銷售口徑。新增9來源／8主張／7團體事件，連結既有第6回總選結果，新增渡辺麻友公開工作候選1列但0已核人年（canonical身份待合併）。分開官方Type A 1,524円未稅、被索引的7月配信計劃、326名員工／約12日製作、投稿至2015-07-31但不保證入選、Billboard澀谷報道、日刊スポーツ轉述初週100.6萬枚與ORICON年榜推定1,058,059枚；不推定區域收訊、個人投稿／出席／購買／握手資格或獨立買家。累計${sources.length}來源／${claims.length}主張／${events.length}群體事件／${memberEvents.length}成員候選，${coverage.counts.known_verified_member_year_records}已核人年、分母unknown。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H197研究稿](${reportPath})。`;
const nextTask = '- [ ] 下一步：研究2014年第5回「AKB48グループじゃんけん大会」：核實賽制、參賽／晉級名單、現場與電視接觸路徑及實際結果，分清預定與完成報道，不把隨機賽果寫成玩家操控或必然入場。';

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
replaceOrInsert(progress, '- H197（2026-10-29）：', '- H196（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H197新增9來源／8主張／1成員候選、7個團體事件，更新既有總選結果連結；新增0已核人年。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H197均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', `- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（${coverage.counts.known_verified_member_year_records}個已核人年）、node scripts/validate-r15-research.mjs（${validation.passed}/${validation.passed + validation.failed} PASS）、node scripts/sync-r15-h197-docs.mjs。H190–H197已套用；不要重跑其apply／repair／sync腳本；只改研究資料，沒有runtime改動。`);
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H197（2026-10-29）：', '- [x] H196（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H197新增9來源／8主張／1成員候選、7群體事件，新增0已核人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', nextTask);
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H197（2026-10-29）：', '- H196（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H197新增9來源／8主張／1成員候選、7群體事件，更新既有總選結果連結；0已核人年。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H197均為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? `- 最近重跑的命令：build-member-year-coverage（${coverage.counts.known_verified_member_year_records}個已核人年）、validate-r15-research（${validation.passed}/${validation.passed + validation.failed} PASS）及sync-r15-h197-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H197 apply／repair／sync腳本。`
    : `- 最近重跑的命令：build-member-year-coverage ${coverage.counts.known_verified_member_year_records}個已核人年、validate-r15-research ${validation.passed}/${validation.passed + validation.failed} PASS、sync-r15-h197-docs；未跑build、遊戲、browser或runtime測試。`);
  replaceStart(handoff, '下一步：', nextTask.replace('- [ ] ', ''));
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H197新增9來源／8主張／1成員候選及7團體事件，更新既有總選結果連結；新增0已核人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H197追查「心のプラカード」由7月短版配信公告、Team 8與電視接觸、STAFF Ver.、粉絲投稿、澀谷宣傳到初週與年度榜單。保留公告索引限制、投稿非保證入選、Type A單一版本價格、售榜非獨立買家及渡辺麻友暫定身份。仍research-only，未改runtime、存檔、replay或凍結0.11。${matrixText}詳見[H197研究稿](${reportPath})、[H196研究稿](docs/research/akb-2014-sixth-election-winner-transition-h196.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H197涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看及「心のプラカード」媒體／投稿鏈。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h197Section = [
  '### 2014年「心のプラカード」的電視／投稿／銷售路徑（H197；S1025–S1033／C1031–C1038）',
  '- [AKB48官方discography](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=218&po=3)只支持Type A通常盤1,524円未稅及單一版本規格；官方短版預告直連404。[日本電視台節目檔案](https://www.ntv.co.jp/AKBINGO/oa/index_24.html)列Team 8「47の素敵な街へ」披露、主打曲表演及MV介紹，但沒有Team 8完整演出名單或地域收視證據。',
  '- 官方STAFF Ver.公告稱326名工作人員、約12日拍攝；官方Video Award索引列2014-08-27至2015-07-31投稿期，同期[RBB](https://www.rbbtoday.com/article/2014/08/27/122775.html)確認開收件。合適作品可能被官方介紹，不保證入選；[Billboard Japan](https://www.billboard-japan.com/d_news/detail/22124/2)記錄澀谷發售宣傳，但不證明玩家經過／出席。',
  '- [日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20140902-1360299.html)轉述初週ORICON 100.6萬枚與唱片公司握手券說法；[ORICON年度榜](https://bigiphealthcheck.oricon.co.jp/special/47530/2/)列年榜推定累積1,058,059枚。分開兩個統計窗口；不換算獨立買家、出貨、握手資格或玩家購買。渡辺麻友公開工作候選暫不計canonical人年。',
  `- H197新增9來源／8主張／7團體事件、更新總選結果事件連結及1筆不計人年的渡辺麻友topic候選；新增0已核人年。所有遭遇research-only。詳見[H197研究稿](${reportPath})。`,
].join('\n');
if (inventory.some((line) => line.startsWith('### 2014年「心のプラカード」的電視／投稿／銷售路徑'))) throw new Error('H197 source inventory section already exists');
const h196Index = inventory.findIndex((line) => line.startsWith('### 2014年第6回選抜総選挙：渡辺麻友首位'));
if (h196Index < 0) throw new Error('Missing H196 source inventory anchor');
inventory.splice(h196Index, 0, ...h197Section.split('\n'), '');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  date: '2026-10-29', sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  latest_batch_member_event_rows: 1, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 9, latest_batch_claims_added: 8, latest_batch_group_events_added: 7,
  latest_batch_group_events_updated: 1, latest_batch_duplicate_member_rows_removed: 0,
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
  id: 'H197', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 9, claims_added: 8, group_events_added: 7, group_events_updated: 1,
  member_event_rows_added: 1, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: reportPath,
};
summary.latest_research_batch_note = 'H197 traces the 2014 Kokoro no Placard release across a digital preview announcement, Team 8 and television exposure, a staff dance video, fan video submissions, Shibuya promotion, and separate first-week and annual chart measures. One provisional Watanabe Mayu work candidate is uncounted; no player access or gameplay is implemented.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
writeJson(syncSummaryPath, {
  batch: 'H197', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, research_validation: `${validation.passed}/${validation.passed + validation.failed} PASS`,
  latest_batch: { sources_added: 9, claims_added: 8, group_events_added: 7, existing_group_events_updated: 1, member_rows_added: 1, member_years_added: 0 },
  artifacts: [reportPath, 'scripts/apply-akb-2014-kokoro-no-placard-h197.mjs', 'scripts/validate-r15-research.mjs', 'scripts/sync-r15-h197-docs.mjs'],
  note: 'Validation covers research-data integrity and frozen 0.11 only; no gameplay, browser, build, save or replay test was run.',
});
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_rows: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validation: `${validation.passed}/${validation.passed + validation.failed} PASS`, synced: syncSummaryPath }, null, 2));
