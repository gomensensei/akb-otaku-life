import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeJson = (p, value) => writeText(p, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(path, prefix, replacement) {
  const raw = readText(path); const nl = raw.includes('\r\n') ? '\r\n' : '\n'; const rows = raw.split(/\r?\n/);
  const i = rows.findIndex((row) => row.startsWith(prefix));
  if (i < 0) throw new Error(`Could not locate ${prefix} in ${path}`);
  rows[i] = replacement; writeText(path, rows.join(nl));
}
function insertAfter(path, anchorPrefix, markerPrefix, line) {
  const raw = readText(path); const nl = raw.includes('\r\n') ? '\r\n' : '\n'; const rows = raw.split(/\r?\n/);
  if (rows.some((row) => row.startsWith(markerPrefix))) return;
  const i = rows.findIndex((row) => row.startsWith(anchorPrefix));
  if (i < 0) throw new Error(`Could not locate ${anchorPrefix} in ${path}`);
  rows.splice(i + 1, 0, line); writeText(path, rows.join(nl));
}
function appendOnce(path, marker, block) {
  const raw = readText(path); if (!raw.includes(marker)) writeText(path, `${raw.trimEnd()}\n\n${block}\n`);
}

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${base}sources.json`);
const claims = readJson(`${base}claims.json`);
const events = readJson(`${base}events.json`);
const memberEvents = readJson(`${base}member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const pre2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const in2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const targets = Object.fromEntries([2,5,8].map((n) => [`target_${n}`, coverage.member_years.filter((row) => row.required_topic_count === n).length]));
const totals = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: memberEvents.length,
  counted: counted.length, pre2026: pre2026.length, in2026: in2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  through2022: through2022.length, through2022Met: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below: through2022.filter((row) => row.counted_topic_count < 2).length,
};
const matrixTotals = { rows: matrix.rows.length, checks: matrix.counts.checks, partial: matrix.counts.partial_mechanism, gaps: matrix.counts.gap, refs: matrix.counts.reference_study_only, full: matrix.counts.fully_verified_contracts };
const latest = 'H89: 2006 「桜の花びらたち」 release-day Tokyo event schedule, named school-conflict absence, and bounded Oricon chart report; research-only';

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: totals.sources, claim_count: totals.claims, early_group_event_research_rows: totals.events,
  early_member_event_candidates: totals.candidates, early_member_event_candidates_counted: totals.counted,
  early_member_event_candidates_counted_before_2026: totals.pre2026, early_member_event_candidates_counted_in_2026: totals.in2026,
  latest_batch: latest, history_matrix_checks: matrixTotals.checks, history_matrix_partial: matrixTotals.partial,
  history_matrix_gap: matrixTotals.gaps, history_matrix_reference_only: matrixTotals.refs,
  member_years_verified: totals.years, member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below, member_years_at_least_two_topics: totals.oldTwo,
  member_years_through_2022: totals.through2022, member_years_through_2022_at_least_two_topics: totals.through2022Met,
  member_years_through_2022_below_two_topics: totals.through2022Below, history_interaction_matrix: matrixTotals,
  research_batch_h89_sources_added: 4, research_batch_h89_claims_added: 5,
  research_batch_h89_group_events_added: 3, research_batch_h89_counted_member_topics_added: 1,
  research_batch_h89_new_member_years_added: 0, research_batch_h89_runtime_changed: false,
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: totals.years, verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: totals.met, member_years_below_assigned_topic_target: totals.below,
  member_years_with_at_least_two_topics_legacy_baseline: totals.oldTwo, topic_target_distribution: targets,
  pre_2023_member_years: totals.through2022,
  pre_2023_member_years_with_at_least_two_topics: totals.through2022Met,
  pre_2023_member_years_below_two_topics: totals.through2022Below, latest_batch: latest,
});
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const pack = `- R15 pack現有${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件、${totals.candidates}成員事件候選；${totals.counted}筆成員事件有年度計數資格（累積${totals.pre2026}筆在2026年前、${totals.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const cohort = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const matrixLine = `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${targets.target_8}個8題、${targets.target_5}個5題、${targets.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.through2022}個人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`;
const h89Zh = `- H89：核對2006-02-01「桜の花びらたち」發售、都內六個地點的宣傳排程，以及同日劇場媒體演出；Oricon當日公告把五個短期分組標成A–E，不能當正式Team A–E名冊。ITmedia點名大江朝美因學校活動缺席媒體演出，僅補她一個日期限定身份切片及共享topic。Oricon商品頁列最高第10位、TOP200入榜8週；2.2萬枚週銷量只來自2月6日新聞索引摘錄，累計／出貨未知。新增S537–S540、C524–C528、3團體事件、1個成員topic；已核人年397不變，分母unknown。全部research-only，見[H89研究稿](docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md)。`;
const h89En = '- H89 2006 「桜の花びらたち」: added S537–S540, C524–C528, three group-event rows, and one counted 大江朝美 topic/date-only status slice. Oricon’s same-day notice schedules six Tokyo locations; its temporary A–E labels are not formal team rosters, and the notice proves neither completion nor purchase/entry rules. ITmedia directly reports Oe absent from the press stage for a school event. Oricon’s catalog lists a No. 10 peak and eight weekly TOP200 appearances; 2.2万 is only in a Feb. 6 search-index excerpt and is retained as a reported weekly figure, not cumulative sales. Member-year total stays 397, denominator unknown; research-only. See docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md.';

replaceLine('PROGRESS.md', '- R15 pack現有', pack);
replaceLine('PROGRESS.md', '- 共用矩陣有', cohort);
insertAfter('PROGRESS.md', '- H88：', '- H89：', h89Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H88可重跑資料整理：', '- H69–H89可重跑資料整理：`node scripts/apply-akb-2006-sakura-no-hanabiratachi-launch-h89.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`、`node scripts/sync-r15-h89-docs.mjs`。');
replaceLine('PROGRESS.md', '- H47–H88沒有改runtime', '- H47–H89沒有改runtime');

replaceLine('TASKS.md', '- [x] 最新總數', `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member candidates；${totals.counted}筆有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H89均有研究來源／主張／驗收行。`);
insertAfter('TASKS.md', '- [x] H88：', '- [x] H89：', `- [x] ${h89Zh.slice(2)}`);
replaceLine('TASKS.md', '- [x] History matrix ', `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**，0.11 frozen hashes通過。`);
replaceLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${targets.target_8}／${targets.target_5}／${targets.target_2}；舊至少2題比較${totals.oldTwo}。H78–H89續補北京、事務所、地方媒體、劇場、電視、粉絲互動制度、首張CD發行路線與早期成員題材；完整分母unknown。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.candidates} member-event candidates；${totals.counted}筆有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
replaceLine('CODEX_HANDOFF.md', '- H43–H88', '- H43–H89保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組，H81–H82補地方媒體，H83–H86補雜誌、館外演唱會、Team B與UDX／電視，H87–H88補劇場投票、A3初日及主流出道選拔，H89補首張CD多站宣傳、大江朝美學校行程衝突及榜單週報。全部research-only。');
insertAfter('CODEX_HANDOFF.md', '- H88 2006', '- H89 2006', h89En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${targets.target_8}（8題）、${targets.target_5}（5題）、${targets.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('CODEX_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`);
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：`node scripts/apply-akb-2006-sakura-no-hanabiratachi-launch-h89.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h89-docs.mjs`。H89只新增大江朝美一個具名題材和一日狀態切片；未新增人年列或runtime分支。驗收涵蓋研究資料與0.11 frozen hashes，不是runtime/browser/replay驗收。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H88', '2. H69–H89接入完成；下一步沿2006年早期成員路徑追查2期甄選、宇佐美友紀離隊與Team K首演的事件次序，分清合格／披露／公開出現／正式在籍日期；同期事實不足時留待查缺口。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member-event candidates；${totals.counted}候選有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfter('DEBUG_HANDOFF.md', '- H88 2006', '- H89 2006', h89En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：繼續核對2006早期隊伍／個人節點與發售宣傳，尤其2期甄選公告、宇佐美友紀離隊、Team K公演及跨地區接觸。H89六站只證明排程、沒有完成或入場名單；大江朝美只有媒體報道所述學校行程切片；2.2萬是Oricon新聞索引週數字，原頁逾時，累計與出貨未知。runtime未改。');

const intro = `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.candidates}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.pre2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H89涵蓋投票／握手、節目與歌曲、劇場工作限制、紅白、海外活動與地方媒體、ひまわり組、《RIVER》、雜誌零售、館外演唱會、Team B、UDX／電視、劇場投票及首張CD宣傳；玩家接觸、票務及成員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', intro);
replaceLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、${totals.years} unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。${totals.met}人年達所屬分層參考線／${totals.below}低於參考線（非待辦）；8／5／至少2題層分別${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題基準${totals.oldTwo}。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於參考線（非待辦）。詳情見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`);
appendOnce('SOURCE_INVENTORY.md', '### 2006年「桜の花びらたち」發售日東京活動與首週榜單（H89', `### 2006年「桜の花びらたち」發售日東京活動與首週榜單（H89；S537–S540／C524–C528）
- [Oricon 2月1日08:00 JST當日公告](https://www.oricon.co.jp/news/10846/full/)列都內六站，五段活動以チームA–E分組、20:00劇場活動作結；只證明排程，不能證明完成、入場資格、購買要求或出演名單。短期A–E標籤不是正式Team A–E名冊。[ITmedia 21:19 JST同期報道](https://www.itmedia.co.jp/mobile/articles/0602/01/news104.html)稱21人中20人在劇場向媒體演出並點名大江朝美因學校活動缺席；只為她加一個日期切片和共享topic。[Oricon作品目錄](https://www.oricon.co.jp/prof/385015/products/640606/2/)列2006-02-01發售、1,362円、最高第10位及週間單曲TOP200共8週；8週是榜單登場次數，不是第10位週數。[Oricon 2月6日同期榜單頁](https://www.oricon.co.jp/news/11500/)直連逾時，搜尋索引只報該週2.2萬枚及第10位；不寫成累計或出貨。CM與TBS劇集片尾曲是存在的媒介，不代表玩家或全地區都接觸。詳見[H89研究稿](docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md)，research-only。`);

const readme = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.candidates}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.pre2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${targets.target_8}／${targets.target_5}／${targets.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H89回補2005–2009劇場、紅白、海外活動、地方媒體、ひまわり組、《RIVER》、館外演唱會、Team B、UDX／電視、劇場投票及「桜の花びらたち」六站發售日排程；地區觸及、活動完成、入場條件和累計銷量仍有限或未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H86 UDX與電視研究](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)、[H87 48の日研究](docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md)、[H88 A3與主流出道研究](docs/research/akb-2006-a3-opening-defstar-selection-h88.md)、[H89首張CD宣傳研究](docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
replaceLine('README.md', '研究資料更新至2026-10-26', readme);

console.log(JSON.stringify({ totals, matrixTotals, researchValidation: summary.research_validation, latest_batch: summary.implementation.latest_batch }, null, 2));
