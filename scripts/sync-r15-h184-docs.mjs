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

if (validation.failed !== 0 || validation.passed !== 184) throw new Error(`Expected 184/184 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 955 || claims.length !== 951 || events.length !== 771 || memberEvents.length !== 2875 || matrix.counts.rows !== 184 || matrix.counts.checks !== 183) throw new Error('H184 research counts do not match the validated snapshot');
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H184 must preserve 864 known member-years and the unknown denominator');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H184（2026-10-28）：查核《Beginner》通常盤全國握手會與劇場盤個別握手的官方公告。10月29日公告首批6場地域日期，關東①／②券對應場次、其他地區兩券皆可；11月3日補關西大阪與東海名古屋日期，並指出通常盤活動券不保證指定成員、現場不售CD；11月16日廣島公告換券時段、預定名單及隨機分區；11月17日公告劇場盤經キャラアニ購買、按指定成員與時段使用。新增4來源／4主張／4群體事件，0成員事件列／0去重人年；公告名單不當成實到名單，未推定海外購買或玩家參加。驗收${validationText}；仍research-only，runtime／存檔／replay及0.11凍結不變。詳見[H184研究稿](docs/research/akb-2010-beginner-handshake-regional-and-ticket-routes-h184.md)。`;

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
upsertLatest(progress, '- H184（2026-10-28）：', '- H183（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H184新增《Beginner》握手券／地域規則4個群體事件；0成員事件列及去重人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H184均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2010-beginner-handshake-routes-h184.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h184-docs.mjs；沒有runtime改動。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H184（2026-10-28）：', '- [x] H183（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H184新增4來源／4主張／4群體事件，沒有新增成員事件或人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} H184維持群體層級，沒有把預定握手名單重複計成成員個人事件。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：沿《Beginner》活動券追查Request Hour 2011的官方投票規則、期間、資格與實際公布結果；分清單曲封入投票券、是否需要額外消費、角色能否得知結果，不把一張券等同一名投票者。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H184（2026-10-28）：', '- H183（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H184新增《Beginner》握手活動地域／券種研究，沒有成員題材或人年增長。完整roster與分母仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H184為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H184 apply、member-year coverage builder、research validator ${validationText}及sync-r15-h184-docs；未跑build、遊戲或browser測試。`);
const arc = handoff.findIndex((line) => line.startsWith('2. H69–H183'));
if (arc >= 0) handoff[arc] = '2. H69–H184累積總選、劇場、電視、地域媒體、歌曲、紅白、週刊AKB及《Beginner》發售／PV／全國握手與劇場盤路徑；H184分開地域活動券與指定成員劇場盤券。公告、預定名單、玩家認知、實到活動與跨境購買不能互相替代。';
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H184（2026-10-28）：', '- H183（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H184為4個握手活動群體事件；不新增成員題材或人年，完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H184仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H184 apply、member-year coverage builder、research validator ${validationText}、sync-r15-h184-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：沿《Beginner》封入投票券核對Request Hour 2011官方投票期間、資格、選曲結果及發售券路徑；確認每條參與路徑，不從得票數推算玩家數或海外可用性。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H184新增《Beginner》握手活動地域／券種4個群體事件；0成員事件列／去重人年。研究驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H184補入《Beginner》通常盤全國握手會的地域券規則與劇場盤指定成員時段。${matrixText}詳見[H184研究稿](docs/research/akb-2010-beginner-handshake-regional-and-ticket-routes-h184.md)、[H183研究稿](docs/research/akb-2010-beginner-video-version-and-media-route-h183.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-28）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H184涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手活動券種與地域路徑、PV版本與內容警示、地域媒體、地方巡演、Team 8、新stage、直播回看、投票、總選、紅白、週刊AKB及Beginner銷量／認證。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h184Section = [
  '### 2010年《Beginner》全國握手會地域場次與劇場盤券種（H184；S952–S955／C948–C951）',
  '- AKB48官方10月29日列出首批六個地域日期，關東券分場次而其他地區兩券皆可；11月3日補大阪與名古屋日期，指出通常盤活動券不指定成員；11月16日列廣島預定時段、名單與隨機區位；11月17日另列キャラアニ劇場盤的指定成員個別握手時段。預定名單不是實到名單，外地玩家資格與跨境購買未知。',
  '- 新增4來源／4主張／4群體事件，沒有新增成員事件列或人年。詳見[H184研究稿](docs/research/akb-2010-beginner-handshake-regional-and-ticket-routes-h184.md)。',
].join('\n');
const h183Index = inventory.findIndex((line) => line.startsWith('### 2010年《Beginner》PV先行放映、版本分流與平台報道'));
const h184Index = inventory.findIndex((line) => line.startsWith('### 2010年《Beginner》全國握手會地域場次與劇場盤券種'));
if (h184Index >= 0) inventory.splice(h184Index, 3, ...h184Section.split('\n'));
else if (h183Index >= 0) inventory.splice(h183Index, 0, ...h184Section.split('\n'), '');
else throw new Error('Missing H183 inventory entry for H184 placement');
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
  latest_batch: 'H184 adds the official Beginner nationwide handshake regional schedule, later Osaka/Nagoya venues and Tokyo procedures, the Hiroshima pre-event lineup/time/venue constraints, and the separate Chara-ani theater-edition member-selected schedule. Ticket types, planned lineups, player eligibility, actual attendance, and overseas access remain distinct or unknown.',
  research_batch_2010_beginner_handshake_sources_added: 4,
  research_batch_2010_beginner_handshake_claims_added: 4,
  research_batch_2010_beginner_handshake_group_events_added: 4,
  research_batch_2010_beginner_handshake_member_candidates_added: 0,
  research_batch_2010_beginner_handshake_unique_member_years_added: 0,
});
Object.assign(report.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
});
report.latest_research_batch = {
  id: 'H184', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 4, claims_added: 4, group_events_added: 4, group_events_updated: 0,
  member_event_rows_added: 0, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2010-beginner-handshake-regional-and-ticket-routes-h184.md',
};
report.latest_research_batch_note = 'H184 distinguishes the October 29 initial nationwide schedule and numbered ticket rules, November 3 later Kansai/Tokai venues and group-ticket limitations, November 16 Hiroshima pre-event schedule, and the November 17 Chara-ani theater-edition member/time-slot route. Announced lineups are not actual attendance; purchase eligibility, overseas access, player knowledge and travel remain unknown.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H184', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  added: { sources: 4, claims: 4, group_events: 4, member_event_candidates: 0, history_matrix_rows: 1, unique_member_years: 0 },
  routes: [
    { notice_date: '2010-10-29', route: 'Standard Type A/B first-press nationwide ticket; six initial regions; Kansai/Tokai pending' },
    { notice_date: '2010-11-03', route: 'Osaka and Nagoya dates; group ticket does not guarantee member selection; venue CD sales unavailable' },
    { notice_date: '2010-11-16', route: 'Hiroshima pre-event schedule, announced lineup, randomized blocks and transport rules' },
    { notice_date: '2010-11-17', route: 'Separate Chara-ani theater-edition member-selected handshake and member-specific time slot' },
  ],
  uncertainty: 'Actual attendance, player awareness, local stock, individual eligibility, cross-border ordering, travel feasibility and actual interaction are unknown.',
  cumulative: {
    sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records,
    member_year_denominator: null, history_matrix: matrix.counts,
  },
  player_content: 'Original conditional encounter design only; no runtime/save/replay or event playtest.',
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
};
writeJson('output/r15-h184-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
