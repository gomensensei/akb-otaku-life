import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const report = readJson('output/r15-summary.json');

if (validation.failed !== 0 || validation.passed !== 185) throw new Error(`Expected 185/185 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 959 || claims.length !== 955 || events.length !== 774 || memberEvents.length !== 2875 || matrix.counts.rows !== 185 || matrix.counts.checks !== 184) throw new Error('H185 research counts do not match the validated snapshot');
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H185 must preserve 864 known member-years and the unknown denominator');
if (!events.find((row) => row.id === 'akb-2010-request-hour-next-cycle-voting-opens')?.claim_ids.includes('AKB15-C952')) throw new Error('H185 must extend the existing 2011 vote-open event instead of duplicating it');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H185（2026-10-28）：追查《Beginner》封入票及其他資格如何連到2011 Request Hour。官方索引全文列出2010-10-26至11-30投票期、384首候選、6種資格及僅供試聽的網站；原頁直開回傳503，已記錄限制。12月29日官方公告另開一般門票抽選；1月20日首日報告稱約27萬票並提及香港戲院，但未列本地場次；官方目錄列《ヘビーローテーション》第1、《Beginner》第2及3月MicroSD回看產品。新增4來源／4主張／3個新群體事件，並補充H67已有的2011屆開票事件，避免重複事件；0成員事件列／0去重人年。約27萬不換算成投票者，無每曲票數、抽選率或香港影院場次推論。H67驗收已限定只計原有claim；驗收${validationText}。仍research-only，runtime／存檔／replay及0.11凍結不變。詳見[H185研究稿](docs/research/akb-2010-request-hour-2011-voting-countdown-and-catch-up-h185.md)。`;

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing sync prefix in file: ${prefix}`); }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else { const previous = rows.findIndex((line) => line.startsWith(previousPrefix)); if (previous < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`); rows.splice(previous, 0, replacement); }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H185（2026-10-28）：', '- H184（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H185新增3個群體事件，並更新1筆H67既有事件；0成員事件列及去重人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H185均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2010-request-hour-2011-h185.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h185-docs.mjs；沒有runtime改動。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H185（2026-10-28）：', '- [x] H184（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H185新增4來源／4主張／3事件、更新1既有事件；0成員事件或人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} H185重用H67的2011開票事件，沒有重複建事件；完整母數仍unknown。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：查核2011年第3回AKB48選抜総選挙的官方投票期、各資格路徑、速報／最終結果及公開發言；核對使用者舉出的前田敦子名言原文、場合和同期來源，勿把2010 Request Hour與2011總選票券／名次混為一談。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H185（2026-10-28）：', '- H184（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H185更新H67已有的2011 Request Hour開票公告，並補門票抽選、香港影院報道與後看路徑。完整roster與分母仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H185為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H185 apply、member-year coverage builder、research validator ${validationText}及sync-r15-h185-docs；未跑build、遊戲或browser測試。`);
const arc = handoff.findIndex((line) => line.startsWith('2. H69–H184'));
if (arc >= 0) handoff[arc] = '2. H69–H185累積總選、劇場、電視、地域媒體、歌曲、紅白、週刊AKB與《Beginner》發售／PV／握手／Request Hour參與路徑；H185將2011屆384曲投票資格、演唱會抽選、香港戲院報道及延後回看分開，並擴充既有開票事件。2010屆投票規則仍unknown。';
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H185（2026-10-28）：', '- H184（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H185為3個新Request Hour群體事件並更新H67一筆；不新增成員題材或人年，完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H185仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H185 apply、member-year coverage builder、research validator ${validationText}、sync-r15-h185-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：查2011年第3回選抜総選挙官方規則、投票路徑、結果及前田敦子公開發言的確切場合與原文；將媒體記錄、成員個人事實與玩家反應分層。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H185新增3個Request Hour群體事件並更新1筆既有事件；0成員事件列／去重人年。研究驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H185補入2011 Request Hour的投票資格、一般門票抽選、香港影院報道、排名與後看商品，2010屆規則仍維持unknown。${matrixText}詳見[H185研究稿](docs/research/akb-2010-request-hour-2011-voting-countdown-and-catch-up-h185.md)、[H184研究稿](docs/research/akb-2010-beginner-handshake-regional-and-ticket-routes-h184.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-28）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H185涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手活動券種與地域路徑、Request Hour歌曲投票與回看、PV版本與內容警示、地域媒體、地方巡演、Team 8、新stage、直播回看、總選、紅白、週刊AKB及Beginner銷量／認證。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h185Section = [
  '### 2010–2011年Request Hour投票、SHIBUYA-AX倒數與香港放映報道（H185；S956–S959／C952–C955）',
  '- 官方2010-10-26索引全文列384首、六種資格和只供試聽的網站（原頁直開503）；一般門票另經抽選。官方首日報告稱約27萬票並提及香港戲院，但沒有本地場次資料；官方目錄列《ヘビーローテーション》第1、《Beginner》第2及後續MicroSD產品。2011開票資訊已合併至H67同一事件，2010屆投票規則仍unknown。',
  '- 新增4來源／4主張／3個群體事件，更新1筆既有事件；沒有新增成員事件列或人年。詳見[H185研究稿](docs/research/akb-2010-request-hour-2011-voting-countdown-and-catch-up-h185.md)。',
].join('\n');
const h184Index = inventory.findIndex((line) => line.startsWith('### 2010年《Beginner》全國握手會地域場次與劇場盤券種'));
const h185Index = inventory.findIndex((line) => line.startsWith('### 2010–2011年Request Hour投票、SHIBUYA-AX倒數與香港放映報道'));
if (h185Index >= 0) inventory.splice(h185Index, 3, ...h185Section.split('\n'));
else if (h184Index >= 0) inventory.splice(h184Index, 0, ...h185Section.split('\n'), '');
else throw new Error('Missing H184 inventory entry for H185 placement');
save('SOURCE_INVENTORY.md', inventory);

report.sources = sources.length;
report.claims = claims.length;
report.group_event_research_rows = events.length;
report.member_event_candidates = memberEvents.length;
report.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
report.latest_batch_member_event_rows = 0;
report.latest_batch_new_member_years = 0;
report.latest_batch_sources_added = 4;
report.latest_batch_claims_added = 4;
report.latest_batch_group_events_added = 3;
report.latest_batch_group_events_updated = 1;
report.latest_batch_existing_member_rows_enriched = 0;
report.latest_batch_duplicate_member_rows_removed = 0;
report.history_matrix_gaps = matrix.counts.gap;
report.history_matrix_rows = matrix.counts.rows;
report.history_matrix_checks = matrix.counts.checks;
report.research_validation_passed = validation.passed;
report.research_validation_failed = validation.failed;
report.research_validation_note = 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.';
Object.assign(report.implementation, {
  early_group_event_research_rows: events.length,
  source_count: sources.length,
  claim_count: claims.length,
  early_member_event_candidates: memberEvents.length,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  latest_batch: 'H185 extends the existing H67 event for the 2011 Request Hour vote announcement instead of creating a duplicate. New records cover the later general ticket lottery, the official report of about 270,000 ballots and Hong Kong cinema screenings, and the final ranking plus MicroSD archive. Exact 2010 ballot rules remain unknown; unique voters, per-song totals, lottery odds and Hong Kong venue access are not inferred.',
  research_batch_2011_request_hour_sources_added: 4,
  research_batch_2011_request_hour_claims_added: 4,
  research_batch_2011_request_hour_group_events_added: 3,
  research_batch_2011_request_hour_group_events_updated: 1,
  research_batch_2011_request_hour_member_candidates_added: 0,
  research_batch_2011_request_hour_unique_member_years_added: 0,
});
Object.assign(report.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
});
report.latest_research_batch = {
  id: 'H185', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 4, claims_added: 4, group_events_added: 3, group_events_updated: 1,
  member_event_rows_added: 0, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2010-request-hour-2011-voting-countdown-and-catch-up-h185.md',
};
report.latest_research_batch_note = 'H185 extends H67’s existing 2011-cycle ballot-open event with the indexed official six-route notice; it does not create a second event for the same date. Other new entries cover the separate ticket lottery, first-day aggregate/Hong Kong screening report, final ranking and later MicroSD product. The official ballot count is approximately 270,000, not people; the 2010 cycle rules and Hong Kong venue details remain unknown.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H185', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  added: { sources: 4, claims: 4, group_events: 3, history_matrix_rows: 1, unique_member_years: 0 },
  updated: { existing_group_events: 1, event_id: 'akb-2010-request-hour-next-cycle-voting-opens', member_event_candidates: 0 },
  routes: [
    { notice_date: '2010-10-26', route: 'Official indexed 2011-cycle vote window, 384 tracks, six eligibility routes and separate listening-only sample site; direct fetch 503' },
    { notice_date: '2010-12-29', route: 'Separate general concert-ticket lottery for January 5–7; outcome unknown' },
    { notice_date: '2011-01-20/23', route: 'Four-day countdown; official report says around 270,000 ballots and mentions Hong Kong cinema screens without venue details' },
    { notice_date: '2011-03-19', route: 'Official five-MicroSD archive product with Heavy Rotation No. 1 and Beginner No. 2' },
  ],
  uncertainty: 'Exact 2010 ballot mechanism, vote limits, unique voters, per-song totals, lottery odds, Hong Kong venue/time/price/access and player awareness remain unknown.',
  cumulative: {
    sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records,
    member_year_denominator: null, history_matrix: matrix.counts,
  },
  player_content: 'Original conditional encounter design only; no runtime/save/replay or vote/lottery/media playtest.',
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
};
writeJson('output/r15-h185-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
