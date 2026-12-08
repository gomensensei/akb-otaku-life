import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const lines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const saveLines = (path, rows) => writeFileSync(resolve(root, path), rows.join('\n'), 'utf8');

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const groupEvents = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const report = read('output/r15-summary.json');
const h187 = matrix.rows.find((row) => row.id === 'H187');
if (!h187 || validation.passed !== 187 || validation.failed !== 0) throw new Error('H187 matrix or current validator result is not ready to sync');
const sourceIds = sources.filter((row) => /^AKB15-S9(6[4-9]|7[0-2])$/.test(row.id)).map((row) => row.id);
const claimIds = claims.filter((row) => /^AKB15-C96[0-8]$/.test(row.id)).map((row) => row.id);
const h187Events = groupEvents.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)) && (row.id.startsWith('akb-2011-hanakimi-') || row.id.startsWith('akb-2011-flying-get-') || row.id === 'akb-2011-22nd-single-flying-get-release-2011-08-24'));
const h187Members = memberEvents.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)));
if (sourceIds.length !== 9 || claimIds.length !== 9 || h187Events.length !== 8 || h187Members.length !== 36) {
  throw new Error(`Unexpected H187 totals: ${JSON.stringify({ sources: sourceIds.length, claims: claimIds.length, events: h187Events.length, memberRows: h187Members.length })}`);
}

const countText = `${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${memberEvents.length}成員事件候選；${validation.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H187（2026-10-29）：查核「フライングゲット」由劇集前置接觸、8月限定QR活動、發售與榜單、兩種握手安排至年末得獎的不同路徑。新增9來源／9主張／8團體事件，並連結既有總選事件；新增36成員題材：35筆總選名次對應主打曲與「抱きしめちゃいけない」編制（20／15名可連結身份）及前田敦子主演公開工作1筆；五個身份缺口沿用H186、沒有造身份。分開8月23日店着首日估計102.6萬與首週135.4萬，不當成獨立買家、出貨或粉絲數；分開通常盤券、劇場盤指定成員時段與「延べ」累計人次。新增0個已核人年（869維持；分母unknown）。劇集日期摘要補入2011-07-10與2011-09-18，官方檔案頁的原始發布時間仍unknown。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay及0.11凍結不變。詳見[H187研究稿](docs/research/akb-2011-flying-get-release-campaign-and-award-h187.md)。`;

function replaceStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error(`Missing document anchor: ${prefix}`);
  rows[i] = replacement;
}
function replaceOrInsert(rows, prefix, beforePrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const j = rows.findIndex((line) => line.startsWith(beforePrefix));
    if (j < 0) throw new Error(`Missing insertion anchor: ${beforePrefix}`);
    rows.splice(j, 0, replacement);
  }
}
function replaceHeadingDate(rows) {
  const i = rows.findIndex((line) => line.startsWith('# R15 —'));
  if (i >= 0) rows[i] = rows[i].replace(/2026-10-28/, '2026-10-29');
}

const progress = lines('PROGRESS.md');
replaceHeadingDate(progress);
replaceOrInsert(progress, '- H187（2026-10-29）：', '- H186（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H187新增9來源／9主張／8團體事件／36成員題材、0新人年；完整分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H187均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs（187/187 PASS）、node scripts/sync-r15-h187-docs.mjs；repair-h187-fujitv-date-evidence只作來源摘要修復。H187已套用，不要重跑apply腳本；只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceStart(tasks, '> **目前R15', '> **目前R15／UI0.12.0、growth-0.12.0，2026-10-29**；當前狀態見PROGRESS.md與研究validator。R14及更早內容為歷史紀錄。');
replaceOrInsert(tasks, '- [x] H187（2026-10-29）：', '- [x] H186（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H187新增9來源／9主張／8團體事件／36成員題材，0新人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：先查現有2011年震災支援／「風は吹いている」及第二屆じゃんけん大會資料，按來源與既有claim去重後再選下一個可查的公開事件；不因內容目標硬湊成員個人名場面。');
saveLines('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
replaceStart(handoff, '# CODEX_HANDOFF', '# CODEX_HANDOFF — R15／v0.12.0（2026-10-29）');
replaceOrInsert(handoff, '- H187（2026-10-29）：', '- H186（2026-10-29）：', entry);
replaceStart(handoff, '- 最新pack：', `- 最新pack：${countText} H187新增9來源／9主張／8團體事件／36成員題材，沒有新增去重人年。`);
replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H187為research-only。`);
replaceStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：repair-h187-fujitv-date-evidence、build-member-year-coverage、validate-r15-research（187/187 PASS）及sync-r15-h187-docs；未跑build、遊戲或browser測試。不要重跑已套用的H187 apply腳本。');
replaceOrInsert(handoff, '- 下一步：', '- 最近重跑的命令：', '- 下一步：先盤點2011震災支援／「風は吹いている」及第二屆じゃんけん大會的既有資料和重複事件，再挑來源足夠的一條延伸。');
saveLines('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
replaceStart(debug, '# DEBUG_HANDOFF', '# DEBUG_HANDOFF — R15／v0.12.0（2026-10-29）');
replaceOrInsert(debug, '- H187（2026-10-29）：', '- H186（2026-10-29）：', entry);
replaceStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H187新增8團體事件與36成員題材、0新人年；不推算完整分母。`);
replaceStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
replaceStart(debug, '- History matrix ', `- ${matrixText} H173–H187為research-only。`);
replaceStart(debug, '- 最近重跑的命令：', '- 最近重跑的命令：repair-h187-fujitv-date-evidence、build-member-year-coverage、validate-r15-research 187/187 PASS、sync-r15-h187-docs；未跑build、遊戲、browser或runtime測試。');
replaceStart(debug, '- 下一步：', '- 下一步：先盤點2011震災支援／「風は吹いている」及第二屆じゃんけん大會的已收錄來源、claim與事件，避免重複，再開下一批研究。');
saveLines('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H187新增9來源／9主張／8團體事件／36成員題材、0新人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H187補2011「フライングゲット」的電視劇接觸、QR、榜單、握手路徑與年末獎項，分開店着日／初週和通常盤／劇場盤條件。${matrixText}詳見[H187研究稿](docs/research/akb-2011-flying-get-release-campaign-and-award-h187.md)、[H186研究稿](docs/research/akb-2011-third-election-preliminary-final-and-kami7-h186.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-29）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H187涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑及「フライングゲット」發售／握手／獎項路徑。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h187Section = [
  '### 2011年「フライングゲット」電視劇、發售宣傳、榜單、握手路徑與年末得獎（H187；S964–S972／C960–C968）',
  '- フジテレビ現存官方節目檔列2011-07-10首集、2011-09-18播畢、前田敦子主演及AKB48「フライングゲット」主題歌；官方檔案頁原始發布時間unknown。這是可能的劇集接觸點，不推定每地可收看或玩家曾看。',
  '- AKB官方QR公告記錄8月23日10:00至24日09:59活動，合作店一店一款、七種待受；未見公告要求購買CD，仍受店舖、時間、手機與流量限制。KING RECORDS商品頁為Type-A專屬價格與內容。',
  '- ORICON分開報道8月23日店着日估計102.6萬、8月30日首週估計135.4萬；不換算獨立買家、出貨或粉絲數。通常盤①／②握手券、劇場盤キャラアニ指定成員／時段和「延べで2万人」活動後報告分開存放；延べ不改寫成獨立人數。12月30日日本レコード大賞得獎來自協會結果檔。',
  '- 35個已連結身份共享歌曲編制題材（標題曲20、c/w15），前21及22–40名合計仍有5個SKE48身份mapping缺口。另記前田敦子一筆公開主演工作；不補造成員私人反應、現場實到或玩家接觸。新增9來源／9主張／8團體事件／36成員題材、0新人年；research-only。詳見[H187研究稿](docs/research/akb-2011-flying-get-release-campaign-and-award-h187.md)。',
].join('\n');
const h186Index = inventory.findIndex((line) => line.startsWith('### 2011年第3回選抜総選挙速報'));
const h187Index = inventory.findIndex((line) => line.startsWith('### 2011年「フライングゲット」'));
if (h187Index >= 0) inventory.splice(h187Index, 5, ...h187Section.split('\n'));
else if (h186Index >= 0) inventory.splice(h186Index, 0, ...h187Section.split('\n'), '');
else throw new Error('Missing H186 inventory anchor');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(report, {
  sources: sources.length, claims: claims.length, group_event_research_rows: groupEvents.length,
  member_event_candidates: memberEvents.length, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  date: '2026-10-29', latest_batch_member_event_rows: 36, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 9, latest_batch_claims_added: 9, latest_batch_group_events_added: 8,
  latest_batch_group_events_updated: 1, latest_batch_existing_member_rows_enriched: 0,
  latest_batch_duplicate_member_rows_removed: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
report.implementation.early_group_event_research_rows = groupEvents.length;
report.implementation.source_count = sources.length;
report.implementation.claim_count = claims.length;
report.implementation.early_member_event_candidates = memberEvents.length;
report.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
report.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
report.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
report.member_year_coverage = {
  ...report.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};
report.latest_research_batch = {
  id: 'H187', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 9, claims_added: 9, group_events_added: 8, group_events_updated: 1,
  member_event_rows_added: 36, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 36, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2011-flying-get-release-campaign-and-award-h187.md',
};
report.latest_research_batch_note = 'H187 separates the drama pre-release contact path, optional QR campaign, 22nd single release, store-arrival daily estimate and first-week estimate, regular-edition and theater-edition handshake conditions, typhoon post-event report wording, and year-end award; 35 mapped election identities share the two track-lineup topics, five SKE48 names remain unmapped, and no new member-years were added.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const syncSummary = {
  batch: 'H187', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: 9, claims: 9, group_events: 8, member_event_rows: 36, matrix_rows: 1, unique_member_years: 0 },
  updated: { existing_election_event: 1 },
  distinctions: ['drama episode dates vs unknown archive publication date', 'QR campaign with no stated CD-purchase prerequisite vs optional store/data costs', 'store-arrival daily chart estimate vs first-week chart estimate', 'regular-edition general handshake vs theater-edition member/time-slot handshake', 'official cumulative「延べ」wording vs unique-person count', 'award result vs unknown individual viewing'],
  identity_mapping: { title_track: 20, coupling_track: 15, unlinked_ranked_names: ['松井玲奈','高柳明音','大矢真那','秦佐和子','須田亜香里'] },
  cumulative: { sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, member-choice, purchasing, event-access or player-memory branch was implemented or played.',
};
writeJson('output/r15-h187-sync-summary.json', syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
