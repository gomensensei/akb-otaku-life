import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);

function replaceLine(path, startsWith, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  let index = lines.findIndex((row) => row.startsWith(startsWith));
  if (index < 0 && startsWith.includes('H85')) {
    const updatedPrefix = startsWith.replaceAll('H85', 'H86');
    index = lines.findIndex((row) => row.startsWith(updatedPrefix));
  }
  if (index < 0) throw new Error(`Could not locate ${startsWith} in ${path}`);
  lines[index] = line;
  writeText(path, lines.join(newline));
}

function insertAfter(path, anchor, marker, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  if (lines.some((row) => row.startsWith(marker))) return;
  const index = lines.findIndex((row) => row.startsWith(anchor));
  if (index < 0) throw new Error(`Could not locate ${anchor} in ${path}`);
  lines.splice(index + 1, 0, line);
  writeText(path, lines.join(newline));
}

function appendOnce(path, marker, text) {
  const raw = readText(path);
  if (!raw.includes(marker)) writeText(path, `${raw.trimEnd()}\n\n${text}\n`);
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
const before2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const in2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const yearsTo2022 = coverage.member_years.filter((row) => row.year <= 2022);
const target = Object.fromEntries([2, 5, 8].map((count) => [`target_${count}`, coverage.member_years.filter((row) => row.required_topic_count === count).length]));
const matrixTotals = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap,
  refs: matrix.counts.reference_study_only,
  full: matrix.counts.fully_verified_contracts,
};
const total = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: memberEvents.length,
  counted: counted.length, before2026: before2026.length, in2026: in2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  through2022: yearsTo2022.length,
  through2022Met: yearsTo2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below: yearsTo2022.filter((row) => row.counted_topic_count < 2).length,
};
const countsZh = `- R15 pack現有${total.sources}來源、${total.claims}主張、${total.events}團體事件、${total.candidates}成員事件候選；${total.counted}筆成員事件有年度計數資格（累積${total.before2026}筆在2026年前、${total.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const matrixLine = `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${total.years}個已核人年中${total.met}達所屬分層參考線、${total.below}低於所列比較線（不代表待補）；分層為${target.target_8}個8題、${target.target_5}個5題、${target.target_2}個至少2題。舊至少2題基準${total.oldTwo}；2022年底前${total.through2022}個人年中${total.through2022Met}達至少2題、${total.through2022Below}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`;
const h86Zh = '- H86：AKB官方Blog回顧6月4日UDX活動稱Team A／K合計37人、1,200人以上參加及800人以上排隊；這些都是主辦方口徑。官方同文只直接點名奥真奈美排練片段，因此只新增她一筆2006 topic與日期存在切片；其餘36人不按隊伍名單推定。6月9日MUSIC STATION由朝日電視台檔案確認；《音楽戦士》25:05只列為預定、實際播出未知。新增3來源／3主張／2團體事件／1成員topic，已核人年仍397、分母unknown，research-only，見[H86研究稿](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)。';
const h86En = '- H86 2006 スカート、ひらり UDX/TV: added S529–S531, C514–C516, two group-event rows, and one counted 奥真奈美 topic with a June 4 date-only presence slice. The official retrospective reports 37 on stage, 1,200+ participants and an 800+ queue; these figures are organizer-attributed. Only 奥 is directly named, so other members are not inferred from team rosters. TV Asahi confirms the June 9 MUSIC STATION lineup; Music Fighter remains schedule-only. No new person-year or runtime mechanic; denominator remains unknown. Research-only; see docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md.';

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: total.sources,
  claim_count: total.claims,
  early_group_event_research_rows: total.events,
  early_member_event_candidates: total.candidates,
  early_member_event_candidates_counted: total.counted,
  latest_batch: 'H86: 2006 スカート、ひらり UDX event and first MUSIC STATION listing; one 奥真奈美 topic, research-only',
  history_matrix_checks: matrixTotals.checks,
  history_matrix_partial: matrixTotals.partial,
  history_matrix_gap: matrixTotals.gaps,
  history_matrix_reference_only: matrixTotals.refs,
  member_years_verified: total.years,
  member_years_meeting_assigned_topic_target: total.met,
  member_years_below_assigned_topic_target: total.below,
  member_years_at_least_two_topics: total.oldTwo,
  member_years_through_2022: total.through2022,
  member_years_through_2022_at_least_two_topics: total.through2022Met,
  member_years_through_2022_below_two_topics: total.through2022Below,
  early_member_event_candidates_counted_before_2026: total.before2026,
  early_member_event_candidates_counted_in_2026: total.in2026,
  history_interaction_matrix: { rows: matrixTotals.rows, checks: matrixTotals.checks, partial: matrixTotals.partial, gaps: matrixTotals.gaps, refs: matrixTotals.refs, full: matrixTotals.full },
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: total.years,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: total.met,
  member_years_below_assigned_topic_target: total.below,
  member_years_with_at_least_two_topics_legacy_baseline: total.oldTwo,
  topic_target_distribution: target,
  pre_2023_member_years: total.through2022,
  pre_2023_member_years_with_at_least_two_topics: total.through2022Met,
  pre_2023_member_years_below_two_topics: total.through2022Below,
});
summary.implementation.history_interaction_matrix = { rows: matrixTotals.rows, checks: matrixTotals.checks, partial: matrixTotals.partial, gaps: matrixTotals.gaps, refs: matrixTotals.refs, full: matrixTotals.full };
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed,
  failed: validation.failed,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

replaceLine('PROGRESS.md', '- R15 pack現有', countsZh);
replaceLine('PROGRESS.md', '- 共用矩陣有', `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${total.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`);
insertAfter('PROGRESS.md', '- H85：', '- H86：', h86Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H85可重跑資料整理：', '- H69–H86可重跑資料整理：`node scripts/build-member-year-coverage.mjs`、對應H批次apply script、`node scripts/validate-r15-research.mjs`。');
replaceLine('PROGRESS.md', '- H47–H85沒有改runtime', '- H47–H86沒有改runtime');

replaceLine('TASKS.md', '- [x] 最新總數', `- [x] 最新總數${total.sources} sources／${total.claims} claims／${total.events} group events／${total.candidates} member candidates；${total.counted}筆候選有年度計數資格（累積${total.before2026}筆2026年前、${total.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H86均有研究來源／主張／驗收行。`);
insertAfter('TASKS.md', '- [x] H85：', '- [x] H86：', '- [x] H86：官方回顧支持2006-06-04 UDX 37人群體活動與主辦方報告人數；只有奥真奈美被點名，僅為她加一個成員topic及日期切片。朝日電視台確認6月9日MUSIC STATION列名；《音楽戦士》保留預定狀態。新增3來源／3主張／2團體事件／1成員topic；research validator 87/87 PASS，research-only。');
replaceLine('TASKS.md', '- [x] History matrix ', `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**，0.11 frozen hashes維持通過。`);
replaceLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${total.years}已核人年，${total.met}達所屬分層參考線、${total.below}低於所列比較線（不代表待補）；8／5／至少2題分層${target.target_8}／${target.target_5}／${target.target_2}；舊至少2題比較${total.oldTwo}。H78–H86續補2007–2006北京演出、事務所、ひまわり組、地方媒體、雜誌、館外演唱會、Team B及スカート、ひらり電視入口；H86只增加既有人年奥真奈美的一題。完整分母unknown。2022年底前${total.through2022}人年中${total.through2022Met}達至少2題、${total.through2022Below}低於所列比較線（不代表待補）。`);

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${total.sources} sources／${total.claims} claims／${total.events} group-event rows／${total.candidates} member-event candidates；${total.counted}筆有年度計數資格（累積${total.before2026}筆2026年前、${total.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${total.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
replaceLine('CODEX_HANDOFF.md', '- H43–H85', '- H43–H86保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補早期劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組首演，H81–H82回補地方媒體排程，H83加入2006雜誌零售，H84補館外演唱會，H85補Team B甄選／FOMA入場公告與候補生公開，H86補UDX及《スカート、ひらり》電視入口。所有新增遭遇research-only。');
insertAfter('CODEX_HANDOFF.md', '- H85 2006 Team B audition/reveal:', '- H86 2006', h86En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${total.years}已核人年（分母unknown），${total.met}達所屬分層參考線、${total.below}低於所列比較線（不代表待補）；${target.target_8}（8題）、${target.target_5}（5題）、${target.target_2}（至少2題）。舊2題比較${total.oldTwo}；2022年底前${total.through2022}中${total.through2022Met}達至少2題、${total.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('CODEX_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`);
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：`node scripts/apply-akb-2006-sukahira-tv-h86.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs`；再執行`node scripts/sync-r15-h86-docs.mjs`。H86不新增已核人年，只補奥真奈美既有人年題材及日期切片；runtime無分支。0.11 frozen hashes通過；runtime、build、遊戲tests、browser及存檔replay未執行。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H85', '2. H69–H86研究接入已完成；下一步繼續1–7期與歷代神8低覆蓋人年及早期史實回溯；H85觀演頁直讀／身份核對仍待處理。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${total.sources} sources／${total.claims} claims／${total.events} group events／${total.candidates} member-event candidates；${total.counted}候選有年度計數資格（累積${total.before2026}筆2026年前、${total.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${total.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfter('DEBUG_HANDOFF.md', '- H85 2006 Team B audition/reveal:', '- H86 2006', h86En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${total.years}已核人年（分母unknown），${total.met}達所屬分層參考線、${total.below}低於所列比較線（不代表待補）；8／5／至少2題${target.target_8}／${target.target_5}／${target.target_2}；舊2題${total.oldTwo}；2022年底前${total.through2022}中${total.through2022Met}達至少2題、${total.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}；覆蓋${total.met}/${total.years}達所屬分層參考線、${total.below}低於參考線（非待辦）；完整分母unknown。`);
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：繼續自主研究1–7期與歷代神8的低覆蓋人年；查找其他可追溯的2006–2007成員／劇場／媒體題材，不足就保留缺口。地方排程與玩家實際接觸分開；H81福岡報告與H85 Team B觀演報告仍有403待直讀／身份核對。H86已完成研究驗收但沒有接入遊戲runtime。');

replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${total.sources}來源／${total.claims}主張／${total.events}團體事件／${total.candidates}成員事件候選，其中${total.counted}筆有年度計數資格（2026年前${total.before2026}筆、2026年${total.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${total.years}已核member-years、49列cohort索引；${total.met}人年達所屬分層參考線、${total.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H86涵蓋投票／握手、節目與歌曲、劇場工作限制、紅白、海外活動與地方媒體、ひまわり組、《RIVER》、選舉、2006雜誌零售、館外演唱會、Team B與UDX／電視首次曝光；玩家接觸、票務及成員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`);
appendOnce('SOURCE_INVENTORY.md', '### 2006年《スカート、ひらり》UDX聯合舞台與電視初曝光（H86', `### 2006年《スカート、ひらり》UDX聯合舞台與電視初曝光（H86；S529–S531／C514–C516）
- [AKB48官方Blog回顧](https://ameblo.jp/akihabara48/entry-10013411029.html)稱6月4日秋葉原UDX活動由Team A／K合計37人演出，上午10時整理券前排隊800人以上、活動參加1,200人以上；統計為主辦方口徑，逐人名單、票價、容量及成功入場率未知。文章直接點名奥真奈美排練一事，僅計她一個共享topic及日期存在切片。
- [テレビ朝日《ミュージックステーション》官方檔案](https://www.tv-asahi.co.jp/music/contents/m_lineup/backnumber/?p=66)確認2006-06-09節目有AKB48；個別成員、歌曲與地方收訊未列。[夏まゆみ官方年表](https://www.natsufun-keyhearts.co.jp/andnow_2006.html)在6月1日列出《音楽戦士》25:05排程，但本批未確認實際播出。H86 research-only，詳見[研究稿](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)。`);

const readme = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${total.sources}來源、${total.claims}主張、${total.events}團體事件及${total.candidates}成員事件候選，其中${total.counted}筆有年度題材計數資格（2026年前${total.before2026}筆、2026年${total.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${total.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${total.met}/${total.years}人年達所屬分層參考線、${total.below}低於參考線（非待辦）；8／5／至少2題層分別有${target.target_8}／${target.target_5}／${target.target_2}人年；舊至少2題基準${total.oldTwo}，完整母數unknown，不報完成率。H70–H86回補2005–2009劇場、紅白、海外活動、地方媒體、ひまわり組、《RIVER》、雜誌零售、館外演唱會、Team B與2006 UDX／電視入口研究；H82播出完成、H83實際購買、H84個別玩家到場、H85候補名單直讀及H86個別玩家接觸均未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H82 2006地方電視排程](docs/research/akb-2006-regional-tv-program-schedule.md)、[H83雜誌與劇場特典](docs/research/akb-2006-magazine-theater-photo-bonus.md)、[H84日本青年館首次演唱會](docs/research/akb-2006-first-nippon-seinenkan-concert.md)、[H85 Team B甄選與初公開](docs/research/akb-2006-team-b-audition-and-first-reveal.md)、[H86 UDX與電視入口](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
replaceLine('README.md', '研究資料更新至2026-10-26', readme);

console.log(JSON.stringify({ total, matrixTotals, validation: summary.research_validation, latest_batch: summary.implementation.latest_batch }, null, 2));
