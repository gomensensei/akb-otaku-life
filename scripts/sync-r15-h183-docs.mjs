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

if (validation.failed !== 0 || validation.passed !== 183) throw new Error(`Expected 183/183 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 951 || claims.length !== 947 || events.length !== 767 || memberEvents.length !== 2875 || matrix.counts.rows !== 183 || matrix.counts.checks !== 182) {
  throw new Error('H183 research counts do not match the validated snapshot');
}
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H183 must preserve 864 known member-years and the unknown denominator');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H183（2026-10-28）：補查《Beginner》PV的2010-09-21及10-10兩次先行放映、10-15傳聞與King Records答覆、10-26／27 DVD版／原版數碼路徑，以及Recochoku影片日榜同期報道。J-CAST說原版原本不擬收錄CD，10-15仍未定公開方式；RBB其後稱DVD版有改編並報道原版配信與內容警示，精確改剪原因／時間線仍未核。Searchina／Livedoor稱10-28日榜第一、首日下載約前作三倍，原始榜及絕對數未知。新增4來源／4主張／4群體事件、0成員事件列／0去重人年；不重述暴力畫面，提供免觀看思路。研究驗收${validationText}；故事仍research-only，未改runtime／存檔／replay或0.11凍結。詳見[H183研究稿](docs/research/akb-2010-beginner-video-version-and-media-route-h183.md)。`;

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) {
    if (rows.includes(replacement)) return;
    throw new Error(`Missing sync prefix in file: ${prefix}`);
  }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const previous = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (previous < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`);
    rows.splice(previous, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H183（2026-10-28）：', '- H182（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H183新增《Beginner》PV版本／媒體路徑4個群體事件；0成員事件列及去重人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H183均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2010-beginner-video-versions-h183.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h183-docs.mjs；沒有runtime改動。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H183（2026-10-28）：', '- [x] H182（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H183新增4來源／4主張／4群體事件，沒有新增成員事件或人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} H183保留共享群體媒體題材，不為PV暴力鏡頭創造成員個人名場面。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：核對《Beginner》發售後官方握手會的日期、地區／場次安排、報名與參加條件及缺席資訊，連結收入、假期、交通和家庭限制；未找到玩家可行路徑時只保留新聞／略過／稍後發現。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H183（2026-10-28）：', '- H182（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H182–H183擴展《Beginner》銷量指標與PV版本路徑，沒有新增成員題材或人年。完整roster與分母仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H183為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H183 apply、member-year coverage builder、research validator ${validationText}及sync-r15-h183-docs；未跑build、遊戲或browser測試。`);
const handoffArc = handoff.findIndex((line) => line.startsWith('2. H69–H182'));
if (handoffArc >= 0) handoff[handoffArc] = '2. H69–H183累積總選、劇場、電視、地域媒體、歌曲、紅白、週刊AKB、《Beginner》發售與PV版本／平台故事；H182區分ORICON首週、翌年累計與RIAJ出貨認證，H183保留原版／DVD版的來源時間差與不確定剪輯原因。玩家的實際到場、媒體接觸及平台區域仍未知。';
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H183（2026-10-28）：', '- H182（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H183為4個群體媒體事件；不新增成員名場面或人年，完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H183仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H183 apply、member-year coverage builder、research validator ${validationText}、sync-r15-h183-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：核實《Beginner》官方握手會場次／地區資訊及參加規則，為角色建立可出席、請假失敗、遠方只看消息、暫緩或不參加的分支；先核資料再寫條件。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H183新增《Beginner》PV版本／媒體路徑4個群體事件；0成員事件列／去重人年。研究驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H183補入《Beginner》原版PV先行放映、傳聞與回應、DVD／數碼路徑、配信榜報道。${matrixText}詳見[H183研究稿](docs/research/akb-2010-beginner-video-version-and-media-route-h183.md)、[H182研究稿](docs/research/akb-2010-beginner-release-sales-certification-h182.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-28）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H183涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、PV版本與內容警示、地域媒體、地方巡演、Team 8、新stage、直播回看、投票、總選、紅白、週刊AKB及Beginner銷量／認證。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h183Section = [
  '### 2010年《Beginner》PV先行放映、版本分流與平台報道（H183；S948–S951／C944–C947）',
  '- J-CAST於10月15日記錄9月21日與10月10日兩次原版先行放映，並引述King Records說原版本未計劃收錄CD、當時配信方式未定；RBB於10月26日報道DVD版節錄及原版Recochoku路徑，King商品頁明列DVD VER.。兩篇來源對版本變化的時序／說法未解決，沒有下結論稱粉絲批評導致改剪。',
  '- Searchina／Livedoor於11月2日報道Recochoku日榜第一及相對下載比較，原始榜單／絕對數未知。新增4來源／4主張／4群體事件，0成員事件列／人年；不重述畫面，遊戲分支有內容警示及免觀看選項。詳見[H183研究稿](docs/research/akb-2010-beginner-video-version-and-media-route-h183.md)。',
].join('\n');
const h182Index = inventory.findIndex((line) => line.startsWith('### 2010–2011年《Beginner》發售與銷量／出貨認證口徑'));
const h183Index = inventory.findIndex((line) => line.startsWith('### 2010年《Beginner》PV先行放映、版本分流與平台報道'));
if (h183Index >= 0) inventory.splice(h183Index, 3, ...h183Section.split('\n'));
else if (h182Index >= 0) inventory.splice(h182Index, 0, ...h183Section.split('\n'), '');
else throw new Error('Missing H182 inventory entry for H183 placement');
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
report.latest_batch_group_events_added = 4;
report.latest_batch_group_events_updated = 0;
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
  latest_batch: 'H183 adds the reported 2010 pre-release Beginner video screenings, the October 15 rumor and attributed label response, the October 26/27 DVD/original release-route reporting and warning, and the November report of a Recochoku chart result. The official catalog labels the included video DVD VER. The editing rationale, platform access, absolute downloads, player exposure, and member-specific scenes remain unverified.',
  research_batch_2010_beginner_video_sources_added: 4,
  research_batch_2010_beginner_video_claims_added: 4,
  research_batch_2010_beginner_video_group_events_added: 4,
  research_batch_2010_beginner_video_member_candidates_added: 0,
  research_batch_2010_beginner_video_unique_member_years_added: 0,
});
Object.assign(report.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
});
report.latest_research_batch = {
  id: 'H183', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 4, claims_added: 4, group_events_added: 4, group_events_updated: 0,
  member_event_rows_added: 0, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2010-beginner-video-version-and-media-route-h183.md',
};
report.latest_research_batch_note = 'H183 keeps the 2010-09-21 and 2010-10-10 reported screenings, the J-CAST October 15 rumor/label response, the RBB October 26 report of DVD/original distribution routes and a content warning, and the November Recochoku chart report distinct. King Records’ catalog confirms a DVD VER label. The exact edit timeline/reason, service-region access, absolute downloads, and player exposure are unknown; no graphic footage or member-specific spectacle is added.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H183', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  added: { sources: 4, claims: 4, group_events: 4, member_event_candidates: 0, history_matrix_rows: 1, unique_member_years: 0 },
  timeline: [
    { event_date: '2010-09-21', fact: 'J-CAST later reports original-version screening at the janken event' },
    { event_date: '2010-10-10', fact: 'J-CAST and RBB later report a second screening at Tokyo Aki Matsuri' },
    { event_date: '2010-10-15', fact: 'J-CAST reports online rumor, attributed label response, and no settled release route' },
    { event_date: '2010-10-26/27', fact: 'RBB reports DVD digest and Recochoku route with warning; King catalog labels DVD VER' },
    { event_date: '2010-10-28', fact: 'Searchina/Livedoor reports a Recochoku daily-chart result; source data unavailable' },
  ],
  uncertainty: 'The editing rationale/timeline, platform region/device compatibility, primary chart ledger, and absolute downloads remain unknown. No graphic images or individual member harm-scene topics were added.',
  cumulative: {
    sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records,
    member_year_denominator: null, history_matrix: matrix.counts,
  },
  player_content: 'Sensitive-content-aware original encounter design only; no runtime/save/replay or media playtest.',
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
};
writeJson('output/r15-h183-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
