import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const lines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const saveLines = (path, rows) => writeFileSync(resolve(root, path), rows.join('\n'), 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const sourceIds = sources.filter((row) => /^AKB15-S99[6-9]$|^AKB15-S100[0-4]$/.test(row.id)).map((row) => row.id);
const claimIds = claims.filter((row) => /^AKB15-C100[3-9]$|^AKB15-C101[01]$/.test(row.id)).map((row) => row.id);
const h192Events = events.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)));
const h192Rows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h192-'));
const nameOnlyRows = h192Rows.filter((row) => row.member_id === null);
const linkedNames = new Set(h192Rows.filter((row) => row.member_id).map((row) => row.member_name_ja));
const matrixRow = matrix.rows.find((row) => row.id === 'H192');
const report = readFileSync(resolve(root, 'docs/research/akb-2013-third-kouhaku-h192.md'), 'utf8');
if (sourceIds.length !== 9 || claimIds.length !== 9 || h192Events.length !== 7 || h192Rows.length !== 56 || nameOnlyRows.length !== 11 || linkedNames.size !== 42 || !matrixRow || validation.passed !== 192 || validation.failed !== 0 || !report.includes('911增至912')) {
  throw new Error(`H192 sync prerequisites failed: ${JSON.stringify({ sources: sourceIds.length, claims: claimIds.length, events: h192Events.length, memberRows: h192Rows.length, nameOnly: nameOnlyRows.length, linkedNames: linkedNames.size, matrix: Boolean(matrixRow), validation: { passed: validation.passed, failed: validation.failed }, reportCounts: report.includes('911增至912') })}`);
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H192（2026-10-29）：研究2013-12-17第3回「AKB48紅白対抗歌合戦」及前後的公布、一般票、全國戲院直播、限定舞台與2014後看路徑。新增9來源／9主張／7群體事件；把Billboard逐首具名的表演者補齊至56筆事件列、53個AKB48 Group姓名，其中42個連到既有／暫定ID、11名name-only身份缺口；另有乃木坂46來賓生田絵梨花、工作人員北川謙二及未具名集體演出，未塞進AKB名冊。MANTAN報172人、Billboard報129名，保留來源衝突。八筆跨團舞台列不計AKB48會員人年；中村麻里子新增一個來源支持的2013-12-17日期限定活動人年（911→912），不延伸成連續在籍。全國129戲院、18:00直播／部分19:00追蹤場、2,400円；抽選率及玩家觀看未知。新增1個已核人年，完整母數unknown。驗收${validation.passed}/${validation.passed + validation.failed} PASS；全部research-only，runtime／存檔／replay與0.11凍結不變。詳見[H192研究稿](docs/research/akb-2013-third-kouhaku-h192.md)。`;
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
replaceOrInsert(progress, '- H192（2026-10-29）：', '- H191（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H192新增9來源／9主張／7群體事件，新增11筆name-only並保留8筆未計AKB48會員年；補中村麻里子1個日期限定人年（911→912）。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H192均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', `- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（${coverage.counts.known_verified_member_year_records}個已核人年）、node scripts/validate-r15-research.mjs（${validation.passed}/${validation.passed + validation.failed} PASS）、node scripts/sync-r15-h192-docs.mjs。H190–H192已套用；不要重跑其apply／repair腳本；只改研究資料，沒有runtime改動。`);
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H192（2026-10-29）：', '- [x] H191（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H192新增9來源／9主張／7群體事件，56筆成員列（53個具名表演者）；補1個已核人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：沿H192所公布的2014-03-29／30國立競技場公演追查公告後票務、演出完成與3月30日取消及回看，分開預定與實績，不推定粉絲個人中選／到場。');
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H192（2026-10-29）：', '- H191（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H192新增9來源／9主張／7群體事件／56筆具名演出列，53個來源姓名、11名name-only；新增1個已核人年。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H192為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? `- 最近重跑的命令：build-member-year-coverage（${coverage.counts.known_verified_member_year_records}個已核人年）、validate-r15-research（${validation.passed}/${validation.passed + validation.failed} PASS）及sync-r15-h192-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H192 apply／repair腳本。`
    : `- 最近重跑的命令：build-member-year-coverage ${coverage.counts.known_verified_member_year_records}個已核人年、validate-r15-research ${validation.passed}/${validation.passed + validation.failed} PASS、sync-r15-h192-docs；未跑build、遊戲、browser或runtime測試。`);
  replaceStart(handoff, '- 下一步：', '- 下一步：沿H192所公布的2014-03-29／30國立競技場演唱會公告追查售票、演出完成與3月30日取消及回看，區分預定與實績；保留玩家中選／到場未知。');
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H192新增9來源／9主張／7團體事件及56筆成員事件列（53名具名表演者）；新增1個日期限定人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H192補2013年第3回AKB48紅白對抗的公告、戲院中継、具名舞台與DVD／Blu-ray後看路徑。保留MANTAN 172人與Billboard 129名差異、11個name-only身份缺口及生田絵梨花外團來賓；中村麻里子新增一個日期限定2013人年。仍為research-only。${matrixText}詳見[H192研究稿](docs/research/akb-2013-third-kouhaku-h192.md)、[H191研究稿](docs/research/akb-2013-theater-8th-anniversary-h191.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H192涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援及AKBus後續。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h192Section = [
  '### 2013年第3回AKB48紅白対抗歌合戦：戲院中継、限定組合與國立競技場公告（H192；S996–S1004／C1003–C1011）',
  '- [AKB48官方公告](https://www.akb48.co.jp/news/detailpage/13628)、[一般售票](https://www.akb48.co.jp/news/detailpage/13688)、[戲院中継](https://www.akb48.co.jp/news/detailpage/13721)分別列12月17日活動、4,800円現場席與129間戲院／2,400円入口；中選率、各院人數與個人觀看未知。',
  '- [日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20131210-1229735.html)為活動前隊長／分組報道；[MANTAN](https://mantan-web.jp/article/20131217dog00m200063000c.html)報172人、[Billboard JAPAN](https://www.billboard-japan.com/d_news/detail/17080/2)報129名。保留人數差異，Billboard具名53名Group表演者中42名連既有／候選ID，11名只列name-only；生田絵梨花是乃木坂46外團來賓，未列AKB roster。',
  '- Billboard的歌曲名單支援每個具名公開舞台topic；來源未列的「上からマリコ」15名、白／紅隊成員、OJS48、てんとうむChu!、ALL及「鈴懸」16人選拔不補姓名。中村麻里子新增一個2013日期限定成員人年；八筆跨團舞台不計AKB48 member-year。官方HKT影像目錄列2014-04-09雙碟回看與33首曲目。新增9來源／9主張／7團體事件／56成員事件列、1個已核人年；全部research-only。詳見[H192研究稿](docs/research/akb-2013-third-kouhaku-h192.md)。',
].join('\n');
const h192Index = inventory.findIndex((line) => line.startsWith('### 2013年第3回AKB48紅白対抗歌合戦：'));
const h191Index = inventory.findIndex((line) => line.startsWith('### 2013年AKB48劇場8周年：'));
if (h192Index >= 0) inventory.splice(h192Index, 4, ...h192Section.split('\n'));
else if (h191Index >= 0) inventory.splice(h191Index, 0, ...h192Section.split('\n'), '');
else throw new Error('Missing H191 source inventory anchor');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  date: '2026-10-29',
  latest_batch_member_event_rows: h192Rows.length,
  latest_batch_new_member_years: 1,
  latest_batch_sources_added: sourceIds.length,
  latest_batch_claims_added: claimIds.length,
  latest_batch_group_events_added: h192Events.length,
  latest_batch_group_events_updated: 0,
  latest_batch_existing_member_rows_enriched: 8,
  latest_batch_duplicate_member_rows_removed: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage = { ...summary.member_year_coverage, known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target, member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target };
summary.latest_research_batch = {
  id: 'H192', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: sourceIds.length, claims_added: claimIds.length, group_events_added: h192Events.length, group_events_updated: 0,
  member_event_rows_added: h192Rows.length, existing_member_rows_updated: 8, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: h192Rows.filter((row) => row.member_year_counted).length,
  member_years_added: 1, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2013-third-kouhaku-h192.md',
};
summary.latest_research_batch_note = 'H192 records the 2013 third AKB48 Group red/white event, tickets, 129 cinema locations, named unit performances, later media release and future concert announcement. MANTAN reports 172 performers while Billboard reports 129; 53 Billboard-named AKB Group performer names are indexed, 42 linked and 11 name-only. Eight sister-group stage-credit rows do not count as AKB48 member-years; Nakamura Mariko gains one date-specific 2013 activity slice without an inferred continuous interval. Research-only; no runtime, save/replay or personal access is inferred.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
const syncSummary = {
  batch: 'H192', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: sourceIds.length, claims: claimIds.length, group_events: h192Events.length, member_event_rows: h192Rows.length, name_only_rows: nameOnlyRows.length, matrix_rows: 1, unique_member_years: 1 },
  corrected: { uncounted_cross_group_rows: 8, date_specific_nakamura_member_year: '2013', attendance_report_conflict: ['MANTAN 172', 'Billboard JAPAN 129'] },
  distinctions: ['same-name AKB48 Group event is not NHK Kōhaku', 'planned venue and cinema routes vs unknown personal purchase or viewing', 'attendance report conflict retained', 'source-named stage work vs complete cast', 'linked identities vs 11 name-only identity gaps', 'AKB48 member-year vs sister-group stage participation', 'published 2014 archive vs event-day knowledge', 'cup-like rivalry as player metaphor, not actual league structure'],
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, member-choice, ticket-purchase, actual attendance or viewing branch was implemented or played.',
};
writeJson('output/r15-h192-sync-summary.json', syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
