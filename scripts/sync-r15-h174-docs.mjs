import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
if (validation.failed !== 0 || validation.passed !== 174) throw new Error(`Expected 174/174 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 842 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H174 must preserve the current member-year count and unknown denominator');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H174（2026-10-28）：重讀AKB48 Official Blog 2018-04-25完整投票規則，確認Mail App版Mail路徑須日本國內語音SIM、Teacher Teacher序號途徑包括台灣現地授權盤、海外居住者被建議經Buyee購買CD序號；公告亦提醒網站／細節可能變更。新增1來源／1主張，更新既有投票規則團體事件及H173敘事證據，新增1矩陣列；沒有增加成員事件列或人年。這是三條有限路徑，未證明所有國家可用、可付款／收貨或完成投票。驗收174/174 PASS；research-only，未改runtime／存檔／replay或0.11凍結。詳見[H174研究稿](docs/research/akb-2018-world-election-overseas-vote-routes-h174.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing line prefix: ${prefix}`); }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const old = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (old < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`);
    rows.splice(old, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H174（2026-10-28）：', '- H173（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H174新增一份官方規則來源和投票路徑證據，更新H173；未新增成員人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173/H174均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-world-election-overseas-vote-routes-h174.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h174-docs.mjs；H174未增加成員人年，regional player-life draft仍research-only。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H174（2026-10-28）：', '- [x] H173（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H174新增1來源／1主張，更新1既有事件；不新增成員事件列或人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：繼續沿2018總選', '- [ ] 下一步：把地域限定的投票／媒體條件與不同成員年表交叉研究；再沿2018其他年代事件向前後補，避免把一個選舉寫成全部粉絲人生。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H174（2026-10-28）：', '- H173（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H174補足2018投票渠道局部地區規則，不新增成員履歷／人年。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173/H174為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H174 apply（1來源／1主張、更新投票事件）、research validator ${validationText}及sync-r15-h174-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H173', '2. H69–H174已把JKT48/Lebaran團體決定連到投票渠道的日本SIM、台灣授權盤、海外Buyee建議；不等於已知所有國家的付款／物流／實際參與。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H174（2026-10-28）：', '- H173（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H174以可讀Official Blog全文補強H173，找到三條具地區條件的投票路徑；完整國家資格和物流仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H173/H174仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H174 apply、research validator ${validationText}、sync-r15-h174-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：繼續2018新Team', '- 下一步：接著追查不同年度／成員的獨立公開活動及團體事件，對每個地區的參選、投票、交通與媒體條件分開找當年來源。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H174核實三條有地區限制的2018總選投票渠道，並補充H173區域故事依據；完整國家資格與玩家接觸仍unknown。未新增人年，未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H174新增1來源／1主張，更新既有投票事件並增列History matrix，0成員事件列／0人年；完整分母unknown。${matrixText}詳見[H174研究稿](docs/research/akb-2018-world-election-overseas-vote-routes-h174.md)、[H173地域人生草稿](docs/research/akb-2018-world-election-regional-life-paths-h173.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H174涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年`, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### 2018總選海外／台灣／日本SIM投票渠道差異（H174；S920／C921）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [AKB48 Official Blog，2018-04-25](https://ameblo.jp/akihabara48/entry-12371102703.html)列出日本國內語音SIM限定的Mail App路徑、包括台灣現地授權盤的唱片序號路徑、以及建議海外居住者經Buyee購買的CD序號路徑；公告提示路徑可能變更及須向各服務確認細節。',
  '- 這是三條限定註記，不是全球可投票保證；不證明任何國家的付款／物流／個人投票成功。新增1來源／1主張，更新既有規則事件；無成員事件列／人年。詳見[H174研究稿](docs/research/akb-2018-world-election-overseas-vote-routes-h174.md)。');
save('SOURCE_INVENTORY.md', inventory);

const summary = readJson('output/r15-summary.json');
summary.sources = sources.length; summary.claims = claims.length;
summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length, member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H174: official 2018-04-25 voting rules specify a Japan domestic voice-call SIM for one Mail App route, include a Taiwan local-license disc in the Teacher Teacher serial route, and recommend Buyee purchase for overseas residents; no universal global availability is inferred',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_rows_counted: 0, latest_batch_member_years_added: 0,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H174', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 1, claims_added: 1, group_events_added: 0, member_event_rows_added: 0,
  counted_activity_topics: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-world-election-overseas-vote-routes-h174.md',
};
summary.latest_research_batch_note = 'The readable 2018-04-25 AKB48 Official Blog rules list ten ballot routes and add three geographic details: the Mail App route requires a Japan-contracted voice-call SIM; the Teacher Teacher serial route includes a Taiwan local-license edition; an overseas-resident CD serial purchase is recommended through Buyee. The notice says routes may change and details depend on each service. This is a partial route map, not universal country eligibility or evidence of a completed vote.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h174-sync-summary.json', {
  batch: 'H174', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  history_matrix: matrix.counts, research_validation: { passed: validation.passed, failed: validation.failed },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H174', validation: validationText, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  knownVerifiedMemberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator,
  matrix: matrix.counts, filesUpdated: 7 }));
