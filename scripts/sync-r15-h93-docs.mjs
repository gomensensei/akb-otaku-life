import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, JSON.stringify(value, null, 2) + '\n');
function replaceLine(path, prefix, replacement) {
  const raw = readText(path);
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const rows = raw.split(/\r?\n/);
  const index = rows.findIndex((row) => row.startsWith(prefix));
  if (index < 0) {
    if (rows.includes(replacement)) return;
    throw new Error('Could not locate ' + prefix + ' in ' + path);
  }
  rows[index] = replacement;
  writeText(path, rows.join(nl));
}
function insertAfter(path, anchor, marker, line) {
  const raw = readText(path);
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const rows = raw.split(/\r?\n/);
  if (rows.some((row) => row.startsWith(marker))) return;
  const index = rows.findIndex((row) => row.startsWith(anchor));
  if (index < 0) throw new Error('Could not locate ' + anchor + ' in ' + path);
  rows.splice(index + 1, 0, line);
  writeText(path, rows.join(nl));
}
function appendOnce(path, marker, block) {
  const raw = readText(path);
  if (!raw.includes(marker)) writeText(path, raw.trimEnd() + '\n\n' + block + '\n');
}

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(base + 'sources.json');
const claims = readJson(base + 'claims.json');
const events = readJson(base + 'events.json');
const members = readJson(base + 'member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = members.filter((row) => row.member_year_counted === true);
const pre2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const in2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const before2023 = coverage.member_years.filter((row) => row.year <= 2022);
const targets = Object.fromEntries([2, 5, 8].map((n) => ['target_' + n, coverage.member_years.filter((row) => row.required_topic_count === n).length]));
const totals = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: members.length,
  counted: counted.length, pre2026: pre2026.length, in2026: in2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  before2023: before2023.length,
  before2023Met: before2023.filter((row) => row.counted_topic_count >= 2).length,
  before2023Below: before2023.filter((row) => row.counted_topic_count < 2).length,
};
const matrixTotals = {
  rows: matrix.rows.length, checks: matrix.counts.checks, partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap, refs: matrix.counts.reference_study_only, full: matrix.counts.fully_verified_contracts,
};
const latest = 'H93：官方核對2006-07-05 Team K新公演換票通知及2006-07-08「青春ガールズ」初日座席改動；票券途徑、初日完整出演及入場結果仍未知。純團體研究，無成員topic。';
const h93Zh = '- H93：AKB官方Blog於2006-07-05公告Team K「青春ガールズ」初日須於16:00憑購入予約券換票；7月8日官方初日文章記椅子席增加及立見最前排後移，並稱希望更多觀眾能坐下。預約券取得／資格／餘票、座位容量、入場結果、測量視野及粉絲反應未知；官方貼文沒有初日具名出演者，不能把16人錄音名單當出勤。新增2來源／2主張／2團體事件、0成員題材／0新人年；驗收 ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS，research-only，詳見[H93研究稿](docs/research/akb-2006-team-k-seishun-girls-opening-h93.md)。';
const h93En = '- H93 2006 Team K 「青春ガールズ」 opening: added two directly read official posts S552–S553, claims C541–C542 and two group-only records for the July 5 reservation-slip exchange notice and July 8 opening-day seating change. The 16:00 exchange condition is known; slip acquisition, eligibility, inventory, capacity and admission are not. Added chairs/front-standing relocation is the official account and stated intent, not a measured outcome. No first-day cast is named, so no member topic or year is added. Research-only; see docs/research/akb-2006-team-k-seishun-girls-opening-h93.md.';

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: totals.sources, claim_count: totals.claims, early_group_event_research_rows: totals.events,
  early_member_event_candidates: totals.candidates, early_member_event_candidates_counted: totals.counted,
  early_member_event_candidates_counted_before_2026: totals.pre2026,
  early_member_event_candidates_counted_in_2026: totals.in2026,
  latest_batch: latest,
  history_matrix_checks: matrixTotals.checks, history_matrix_partial: matrixTotals.partial,
  history_matrix_gap: matrixTotals.gaps, history_matrix_reference_only: matrixTotals.refs,
  member_years_verified: totals.years,
  member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below,
  member_years_at_least_two_topics: totals.oldTwo,
  member_years_through_2022: totals.before2023,
  member_years_through_2022_at_least_two_topics: totals.before2023Met,
  member_years_through_2022_below_two_topics: totals.before2023Below,
  history_interaction_matrix: matrixTotals,
  research_batch_h93_sources_added: 2,
  research_batch_h93_claims_added: 2,
  research_batch_h93_group_events_added: 2,
  research_batch_h93_member_topics_added: 0,
  research_batch_h93_new_member_years_added: 0,
  research_batch_h93_runtime_changed: false,
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: totals.years,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below,
  member_years_with_at_least_two_topics_legacy_baseline: totals.oldTwo,
  topic_target_distribution: targets,
  pre_2023_member_years: totals.before2023,
  pre_2023_member_years_with_at_least_two_topics: totals.before2023Met,
  pre_2023_member_years_below_two_topics: totals.before2023Below,
  latest_batch: latest,
});
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed, failed: validation.failed,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const packLine = '- R15 pack現有' + totals.sources + '來源、' + totals.claims + '主張、' + totals.events + '團體事件、' + totals.candidates + '成員事件候選；' + totals.counted + '筆成員事件有年度計數資格（累積' + totals.pre2026 + '筆在2026年前、' + totals.in2026 + '筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。';
const matrixLine = '- History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部機制、' + matrixTotals.gaps + '缺口、' + matrixTotals.refs + '參考研究；計數欄' + matrixTotals.checks + '項、不含H19參考列，完整驗收' + matrixTotals.full + '）；' + totals.years + '個已核人年中' + totals.met + '達所屬分層參考線、' + totals.below + '不足；分層為' + targets.target_8 + '個8題、' + targets.target_5 + '個5題、' + targets.target_2 + '個至少2題。舊至少2題基準' + totals.oldTwo + '；2022年底前' + totals.before2023 + '個人年中' + totals.before2023Met + '達至少2題、' + totals.before2023Below + '不足。來源覆蓋不是完成率或彈窗配額。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '。';
replaceLine('PROGRESS.md', '- R15 pack現有', packLine);
insertAfter('PROGRESS.md', '- H92：', '- H93：', h93Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H92可重跑資料整理：', '- H69–H93可重跑資料整理：node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs → node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs → node scripts/apply-akb-2006-team-k-senshuraku-h92.mjs → node scripts/apply-akb-2006-team-k-s2-opening-access-h93.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/sync-r15-h93-docs.mjs。');
replaceLine('PROGRESS.md', '- 研究資料驗收 ', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。');
replaceLine('PROGRESS.md', '- H47–H92沒有改runtime', '- H47–H93沒有改runtime');
replaceLine('PROGRESS.md', '沿H92的Team K千秋樂同期記錄續查2006–2007年具名成員事件、地方接觸與生活限制；', '沿H93官方初日票券與座席資料續查2006–2007年具名成員事件、地域接觸及不同入坑時間；無名出演名單繼續標缺口。');

replaceLine('TASKS.md', '- [x] 最新總數', '- [x] 最新總數' + totals.sources + ' sources／' + totals.claims + ' claims／' + totals.events + ' group events／' + totals.candidates + ' member candidates；' + totals.counted + '筆有年度計數資格（' + totals.pre2026 + '筆2026年前、' + totals.in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H93均有研究來源／主張／驗收行。');
insertAfter('TASKS.md', '- [x] H92：', '- [x] H93：', '- [x] ' + h93Zh.slice(2));
replaceLine('TASKS.md', '- [x] History matrix ', '- [x] History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '）；研究validator **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**，0.11 frozen hashes通過。');
replaceLine('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：' + totals.years + '已核人年，' + totals.met + '達所屬分層參考線、' + totals.below + '不足；8／5／至少2題分層' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '；舊至少2題比較' + totals.oldTwo + '。H78–H93續補早期劇場、媒體、地域與職涯題材；完整分母unknown。2022年底前' + totals.before2023 + '人年中' + totals.before2023Met + '達至少2題、' + totals.before2023Below + '不足。');

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', '- 最新pack：' + totals.sources + ' sources／' + totals.claims + ' claims／' + totals.events + ' group-event rows／' + totals.candidates + ' member-event candidates；' + totals.counted + '筆有年度計數資格（' + totals.pre2026 + '筆2026年前、' + totals.in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、' + totals.years + ' member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。');
replaceLine('CODEX_HANDOFF.md', '- H43–H92', '- H43–H93保留官方公告、同期媒體、觀眾證詞與玩家接觸差別；H79–H89補2006–2007年成員與媒體路徑，H90補二期甄選與輪班，H91記上村彩子公告，H92記Team K首期千秋樂觀演，H93記「青春ガールズ」換票通知與座席改動。H93未新增成員題材；全部research-only。');
insertAfter('CODEX_HANDOFF.md', '- H92 2006', '- H93 2006', h93En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', '- Coverage：' + totals.years + '已核人年（分母unknown），' + totals.met + '達所屬分層參考線、' + totals.below + '不足；' + targets.target_8 + '（8題）、' + targets.target_5 + '（5題）、' + targets.target_2 + '（至少2題）。舊2題比較' + totals.oldTwo + '；2022年底前' + totals.before2023 + '中' + totals.before2023Met + '達至少2題、' + totals.before2023Below + '不足。');
replaceLine('CODEX_HANDOFF.md', '- History matrix ', '- History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '），研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '。');
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs → node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs → node scripts/apply-akb-2006-team-k-senshuraku-h92.mjs → node scripts/apply-akb-2006-team-k-s2-opening-access-h93.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/sync-r15-h93-docs.mjs。H93新增2來源／2主張／2團體事件，未增加成員題材或人年；runtime及存檔未改。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H92', '2. H69–H93已核2006年Team K招募、輪班、離隊、千秋樂及第二期公演票券／座席資料；下一步查早期具名成員事件與地方媒體。未列出演者的來源不推完整cast，後期個人回憶也不倒填成當年玩家知識。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', '- 最新研究pack：' + totals.sources + ' sources／' + totals.claims + ' claims／' + totals.events + ' group events／' + totals.candidates + ' member-event candidates；' + totals.counted + '候選有年度計數資格（' + totals.pre2026 + '筆2026年前、' + totals.in2026 + '筆2026年）；412 canonical members／414 identity-candidate records／' + totals.years + ' unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
insertAfter('DEBUG_HANDOFF.md', '- H92 2006', '- H93 2006', h93En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', '- Coverage：' + totals.years + '已核人年（分母unknown），' + totals.met + '達所屬分層參考線、' + totals.below + '不足；8／5／至少2題' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '；舊2題' + totals.oldTwo + '；2022年底前' + totals.before2023 + '中' + totals.before2023Met + '達至少2題、' + totals.before2023Below + '不足。');
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', '- History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '），研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '；覆蓋' + totals.met + '/' + totals.years + '達所屬分層參考線、' + totals.below + '不足；完整分母unknown。');
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：續查2006–2007年來源具名的成員活動與地方接觸。H93官方初日貼文沒有出演名單，錄音cast不得當作當晚出勤；票務與玩家接觸仍research-only。');

const inventoryIntro = '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為' + totals.sources + '來源／' + totals.claims + '主張／' + totals.events + '團體事件／' + totals.candidates + '成員事件候選，其中' + totals.counted + '筆有年度計數資格（2026年前' + totals.pre2026 + '筆、2026年' + totals.in2026 + '筆）。統一矩陣有412 canonical members、414身份／候選記錄、' + totals.years + '已核member-years、49列cohort索引；' + totals.met + '人年達所屬分層參考線、' + totals.below + '不足，完整分母unknown。探索姓名不是完整roster。H56–H93涵蓋劇場與成員活動、投票／握手、節目與歌曲、紅白、海外與地方媒體、早期招募、Team K輪班／千秋樂／「青春ガールズ」票券與座席；玩家接觸及票務條件逐案核實。矩陣' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考研究／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '、不含H19）；研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', inventoryIntro);
replaceLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト1–3期', '1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、' + totals.years + ' unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。' + totals.met + '人年達所屬分層參考線／' + totals.below + '不足；8／5／至少2題層分別' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '；舊2題基準' + totals.oldTwo + '。2022年底前' + totals.before2023 + '人年中' + totals.before2023Met + '達至少2題、' + totals.before2023Below + '不足。詳情見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。');
appendOnce('SOURCE_INVENTORY.md', '### 2006年Team K「青春ガールズ」初日票券與座席（H93', '### 2006年Team K「青春ガールズ」初日票券與座席（H93；S552–S553／C541–C542）\n- [7月8日換票公告](https://ameblo.jp/akihabara48/entry-10014356804.html)於7月5日18:07稱劇場16:00開門，須持購入予約券換票；預約券取得、資格、餘票、容量與必定入場均未知。[初日文章](https://ameblo.jp/akihabara48/entry-10014465169.html)於7月8日18:50說椅子席增加、立見前排後移，並把增加椅子描述為官方意圖。無具名初日cast、容量測量或粉絲共識；不從16人錄音名單推出出演。H93只新增團體事件，沒有成員題材或人年，research-only；詳見[研究稿](docs/research/akb-2006-team-k-seishun-girls-opening-h93.md)。');

const readme = '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為' + totals.sources + '來源、' + totals.claims + '主張、' + totals.events + '團體事件及' + totals.candidates + '成員事件候選，其中' + totals.counted + '筆有年度題材計數資格（2026年前' + totals.pre2026 + '筆、2026年' + totals.in2026 + '筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、' + totals.years + '個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。' + totals.met + '/' + totals.years + '人年達所屬分層參考線、' + totals.below + '不足；8／5／至少2題層分別有' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '人年；舊至少2題基準' + totals.oldTwo + '，完整母數unknown，不報完成率。H70–H93回補2005–2009劇場、紅白、海外活動、地方媒體、媒體與歌曲、票選制度、早期招募、Team K初期舞台與成員職涯；活動完成、入場條件、地區接觸和完整成員名冊仍有限或未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H90第二期甄選與Team K研究](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)、[H91上村彩子退出公告研究](docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md)、[H92 Team K千秋樂同期觀演研究](docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md)、[H93「青春ガールズ」初日研究](docs/research/akb-2006-team-k-seishun-girls-opening-h93.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。';
replaceLine('README.md', '研究資料更新至2026-10-26', readme);

console.log(JSON.stringify({
  totals,
  matrixTotals,
  research_validation: summary.research_validation,
  latest_batch: summary.implementation.latest_batch,
}, null, 2));
