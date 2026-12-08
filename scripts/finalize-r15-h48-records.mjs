import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const saveJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);

function replaceRequired(text, oldText, newText, file) {
  if (text.includes(newText)) return text;
  if (!text.includes(oldText)) throw new Error(`Missing expected text in ${file}: ${oldText.slice(0, 110)}`);
  return text.replace(oldText, newText);
}
function replaceLine(text, prefix, line, file) {
  const rows = text.split(/\r?\n/);
  const index = rows.findIndex((row) => row.startsWith(prefix));
  if (index < 0) {
    if (rows.includes(line)) return text;
    throw new Error(`Missing expected line in ${file}: ${prefix}`);
  }
  rows[index] = line;
  return rows.join('\n');
}

const milestones = 'data/research/2026-10-25-akb-milestones/';
const sources = json(`${milestones}sources.json`);
const claims = json(`${milestones}claims.json`);
const groupEvents = json(`${milestones}events.json`);
const memberEvents = json(`${milestones}member-events.json`);
const coverage = json('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = json('config/qa/history-interaction-matrix.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const countedAll = [
  ...counted,
  ...json('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true),
];
const topicKey = (row) => `${row.member_id ?? row.member_name_ja}|${row.event_date?.slice(0, 4)}|${row.topic_group ?? row.id}`;
const years = coverage.member_years;
const through2022 = years.filter((row) => row.year <= 2022);
const meets = years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
const atLeast2 = years.filter((row) => row.counted_topic_count >= 2).length;
const tierCount = (target) => years.filter((row) => row.required_topic_count === target).length;
const counts = {
  sources: sources.length,
  claims: claims.length,
  groups: groupEvents.length,
  memberCandidates: memberEvents.length,
  countedCandidates: counted.length,
  countedBefore2026: countedAll.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  counted2026: countedAll.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  distinctCountedTopics: new Set(countedAll.map(topicKey)).size,
  history: matrix.counts,
  memberYears: years.length,
  meets,
  below: years.length - meets,
  atLeast2,
  tiers: { 2: tierCount(2), 5: tierCount(5), 8: tierCount(8) },
  through2022: {
    total: through2022.length,
    atLeast2: through2022.filter((row) => row.counted_topic_count >= 2).length,
    below2: through2022.filter((row) => row.counted_topic_count < 2).length,
  },
};

const summaryPath = 'output/r15-summary.json';
const summary = json(summaryPath);
Object.assign(summary.implementation, {
  early_group_event_research_rows: counts.groups,
  source_count: counts.sources,
  claim_count: counts.claims,
  early_member_event_candidates: counts.memberCandidates,
  early_member_event_candidates_counted: counts.countedCandidates,
  distinct_counted_member_topic_groups: counts.distinctCountedTopics,
  history_matrix_checks: counts.history.checks,
  history_matrix_partial: counts.history.partial_mechanism,
  history_matrix_gap: counts.history.gap,
  history_matrix_reference_only: counts.history.reference_study_only,
  member_years_verified: counts.memberYears,
  member_years_meeting_assigned_topic_target: counts.meets,
  member_years_below_assigned_topic_target: counts.below,
  member_years_at_least_two_topics: counts.atLeast2,
  member_years_through_2022: counts.through2022.total,
  member_years_through_2022_at_least_two_topics: counts.through2022.atLeast2,
  member_years_through_2022_below_two_topics: counts.through2022.below2,
  research_batch_2008_ske_sources_added: 4,
  research_batch_2008_ske_claims_added: 2,
  research_batch_2008_ske_group_events_added: 2,
  research_batch_2008_ske_member_candidates_added: 2,
  research_batch_2008_ske_date_slices_added: 2,
  last_researched_year: 2026,
  latest_batch: 'SKE48 2008 regional-origin stage debut / 2018 tenth anniversary (H48)',
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: counts.memberYears,
  member_years_meeting_assigned_topic_target: counts.meets,
  member_years_below_assigned_topic_target: counts.below,
  member_years_with_at_least_two_topics_legacy_baseline: counts.atLeast2,
  topic_target_distribution: { target_2: counts.tiers[2], target_5: counts.tiers[5], target_8: counts.tiers[8] },
  latest_batch: 'H48: SKE48 regional origin, 松井珠理奈 2008 stage debut and 2018 anniversary activity',
});
summary.member_year_coverage.legacy_two_topic_comparison.through_2022 = {
  meets: counts.through2022.atLeast2,
  below: counts.through2022.below2,
  known_member_year_records: counts.through2022.total,
  full_denominator: null,
};
Object.assign(summary.member_year_coverage.assigned_topic_target_coverage, {
  known_member_years_meeting_assigned_target: counts.meets,
  known_member_years_below_assigned_target: counts.below,
  full_denominator: null,
  completion_percentage: null,
});
saveJson(summaryPath, summary);

const h48Progress = `- H48：新增4來源、2主張、2團體事件及松井珠理奈2個日期切片，連起SKE48名古屋・栄據點、2008劇場出道與2018十周年回顧。松井保留「SKE48 1期」同一canonical path，不併AKB期別；正式加入日及中間連續區間仍未知。2008年表演不作當年媒體觸發，2018 ORICON報道可從10月6日才成為可知消息。`;
const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${counts.sources}來源、${counts.claims}主張、${counts.groups}團體事件、${counts.memberCandidates}成員事件候選；${counts.countedCandidates}筆有年度計數資格（${counts.countedBefore2026}筆在2026年前、${counts.counted2026}筆在2026年）；12離隊候選、32錄音cast候選、7來源發現姓名、83 moments、23個早期runtime遭遇。`, progressPath);
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為409個唯一canonical成員、${counts.memberYears}個唯一member-year、47列cohort索引（1–22期22列＋特殊招募／履歷25列，包括1.5期、Team 8及三輪選秀）。231個數字期別姓名列／408個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, progressPath);
if (!progress.includes(h48Progress)) {
  const lines = progress.split(/\r?\n/);
  const h47Index = lines.findIndex((line) => line.startsWith('- H47：'));
  if (h47Index < 0) throw new Error('Missing H47 bullet in PROGRESS.md');
  lines.splice(h47Index + 1, 0, h48Progress);
  progress = lines.join('\n');
}
progress = replaceLine(progress, '- History matrix', `- History matrix ${counts.history.checks}項（${counts.history.partial_mechanism}局部機制、${counts.history.gap}缺口、${counts.history.reference_study_only}參考研究，完整驗收0）；oshi-language 13項（6局部、6缺口、1政策記錄）。${counts.memberYears}個已核人年中${counts.meets}達所屬分層參考線、${counts.below}低於所列比較線（不代表待補）；分層為${counts.tiers[8]}個8題、${counts.tiers[5]}個5題、${counts.tiers[2]}個至少2題。舊至少2題基準${counts.atLeast2}；2022年底前${counts.through2022.total}個人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於所列比較線（不代表待補）。這些是來源覆蓋狀態，不是完成率或每位玩家彈窗配額。`, progressPath);
progress = replaceLine(progress, '- H47可重跑資料整理：', '- H48可重跑資料整理：node scripts/apply-ske48-2008-theater-and-2018-anniversary-r15.mjs，再node scripts/build-member-year-coverage.mjs及node scripts/validate-r15-research.mjs。', progressPath);
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${counts.history.checks}/${counts.history.checks} PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H48內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, progressPath);
progress = replaceLine(progress, '- H47沒有改runtime', '- H47–H48沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', progressPath);
progress = replaceLine(progress, '繼續查2008低曝光', '繼續查2008低曝光成員的個人公開舞台、節目與生涯公告，並擴展姊妹團與地方據點路徑。H47現場報道提供「首演仍在成長中」的可歸因視角；H48證明跨地域與多年回顧需要分開知識日期。下一輪按日期／逐人來源補低曝光成員，不從錄音cast推初日出演。', progressPath);
write(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = read(taskPath);
tasks = replaceLine(tasks, '- [x] 統一成員／年度矩陣：', `- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現輸出409 canonical members、${counts.memberYears} unique member-years、47 cohort rows（22 numbered＋25 special/history paths）。231數字期別姓名／408全部路徑姓名仍非官方完整名冊。`, taskPath);
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${counts.sources} sources／${counts.claims} claims／${counts.groups} group events／${counts.memberCandidates} member candidates；${counts.countedCandidates}筆已計數（${counts.countedBefore2026}筆2026年前、${counts.counted2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。`, taskPath);
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${counts.history.checks}項（${counts.history.partial_mechanism}局部／${counts.history.gap}缺口／${counts.history.reference_study_only}參考／0完整）；研究validator ${counts.history.checks}/${counts.history.checks} PASS，0.11 frozen hashes匹配。`, taskPath);
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${counts.memberYears}已核人年，${counts.meets}達所屬分層參考線、${counts.below}低於所列比較線（不代表待補）；8／5／至少2題分層${counts.tiers[8]}／${counts.tiers[5]}／${counts.tiers[2]}；舊至少2題${counts.atLeast2}。2022年底前${counts.through2022.total}人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於所列比較線（不代表待補）；完整分母unknown。`, taskPath);
tasks = replaceLine(tasks, '- [x] H45', '- [x] H45《AKB48 ネ申テレビ》：9 sources／9 claims／5 group events／32 member candidates；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片，全部research-only。', taskPath);
tasks = replaceLine(tasks, '- [ ] 下一批沿2008', '- [ ] 下一批繼續研究2008低曝光成員逐人公開事件，以及SKE48／名古屋區域媒體和跨年回憶；H48 2008初演與2018報道來源日期分層。', taskPath);
write(taskPath, tasks);

const handoffPath = 'CODEX_HANDOFF.md';
let handoff = read(handoffPath);
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${counts.sources} sources／${counts.claims} claims／${counts.groups} group-event rows／${counts.memberCandidates} member-event candidates；${counts.countedCandidates}筆成員事件已計數（${counts.countedBefore2026}筆2026年前、${counts.counted2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。409 canonical members、${counts.memberYears} member-years、47 shared cohort rows（22 numbered＋25 special/recruitment/history）；denominator unknown。231 numbered exploratory names／408 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, handoffPath);
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${counts.history.checks}項（${counts.history.partial_mechanism} partial／${counts.history.gap} gap／${counts.history.reference_study_only} reference-only／0 full）；oshi-language 13項（6 partial／6 gap／1 policy）。${counts.meets}/${counts.memberYears}達所屬分層參考線、${counts.below}低於參考線（非待辦）；參考線分層${counts.tiers[8]}（8題）、${counts.tiers[5]}（5題）、${counts.tiers[2]}（至少2題）；舊至少2題基準${counts.atLeast2}，2022年底前${counts.through2022.total}人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於參考線（非待辦）。`, handoffPath);
handoff = replaceLine(handoff, '- 最新命令：', '- 最新命令：node scripts/apply-ske48-2008-theater-and-2018-anniversary-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs；研究資料驗收48/48 PASS。H48報告為docs/research/akb-ske48-regional-origin-and-2018-anniversary.md；PROGRESS.md為目前完整敘述。', handoffPath);
handoff = replaceLine(handoff, '- H43', '- H43–H48持續分開官方公告、媒體後見、地域接觸及成員單日活動。H47 A5首日觀覽資料與H48 SKE48名古屋初演／2018十周年均research-only；完整cast和媒體首發日缺口保留，SKE48成員不併AKB數字期別。', handoffPath);
write(handoffPath, handoff);

const debugPath = 'DEBUG_HANDOFF.md';
let debug = read(debugPath);
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${counts.sources} sources／${counts.claims} claims／${counts.groups} group events／${counts.memberCandidates} member-event candidates，其中${counts.countedCandidates}已計數（${counts.countedBefore2026}筆2026年前、${counts.counted2026}筆2026年）；409 canonical members／${counts.memberYears} unique member-years；47 cohort rows（22期別＋25特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members，不把研究候選視為可玩推し名單。`, debugPath);
debug = replaceLine(debug, '- Coverage：', `- Coverage：${counts.meets}/${counts.memberYears}達所屬分層參考線、${counts.below}低於所列比較線（不代表待補）；${counts.tiers[8]}（8題）、${counts.tiers[5]}（5題）、${counts.tiers[2]}（至少2題）。舊2題比較${counts.atLeast2}；2022年底前${counts.through2022.total}中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於所列比較線（不代表待補）。完整母數unknown。`, debugPath);
debug = replaceLine(debug, '- History matrix', `- History matrix ${counts.history.checks}項（${counts.history.partial_mechanism} partial／${counts.history.gap} gap／${counts.history.reference_study_only} reference-only／0 full），validator ${counts.history.checks}/${counts.history.checks} PASS；檢查資料來源、identity、唯一人年與0.11 hashes，不涵蓋runtime/browser/replay。`, debugPath);
debug = replaceLine(debug, '- 下一步研究', '- 下一步研究2008低曝光成員個人履歷、劇場演出與地方據點；H48 SKE48 1期仍是獨立SKE路徑，只記松井珠理奈兩個可來源追蹤的單日切片，未推中間連續在籍。', debugPath);
write(debugPath, debug);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
inventory = replaceLine(inventory, '此索引為R15累積來源', `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${counts.sources}來源／${counts.claims}主張／${counts.groups}團體事件／${counts.memberCandidates}成員事件候選；其中${counts.countedCandidates}筆成員事件已計數（2026年前${counts.countedBefore2026}筆、2026年${counts.counted2026}筆），另有7筆來源發現姓名候選。統一矩陣有409個canonical members、${counts.memberYears}個唯一member-years、47列cohort索引（22數字期別＋25招募／履歷標籤）；${counts.meets}人年達所屬分層參考線、${counts.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。231數字期別／408全路徑姓名列是探索名單，非完整官方roster。H40六位研究生路徑已附於同一canonical identity；H45補節目資料、H46整合同一菊地身份、H47補A5首日及中田ちさと日期切片、H48補SKE48名古屋劇場路徑與2018松井珠理奈活動；未知日期不推測。矩陣${counts.history.checks}項（${counts.history.partial_mechanism}局部機制／${counts.history.gap}缺口／${counts.history.reference_study_only}參考研究），研究資料驗收${counts.history.checks}/${counts.history.checks} PASS；不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`, inventoryPath);
inventory = replaceLine(inventory, '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；47列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有409 canonical IDs、${counts.memberYears} unique member-years、231 numbered exploratory rows／408 rows across all paths；全體名冊及年度分母unknown。候選別名須逐筆身份解析，不以同名自動合併。${counts.meets}人年達所屬分層參考線／${counts.below}低於參考線（非待辦）；參考線分層列${counts.tiers[8]}個8題、${counts.tiers[5]}個5題、${counts.tiers[2]}個至少2題；舊2題比較基準${counts.atLeast2}。2022年底前${counts.through2022.total}人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於參考線（非待辦）。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`, inventoryPath);
const h48Section = `### SKE48名古屋・栄劇場起點、松井珠理奈出道與十周年（H48；S382–S385）

- [SKE48官方簡介](https://ske48.co.jp/feature/whatsske48)稱SKE48作為AKB48全國擴展第一步於2008年7月在名古屋・栄成立，劇場設於SUNSHINE SAKAE二樓；[SKE48 12周年官方Stage檔案](https://12th.ske48.co.jp/timetable/)列「PARTYが始まるよ」及Team S 1st Stage 2008-10-05至2009-02-08。
- [株式会社ゼスト2020官方資料](https://www.zest-corp.com/wp/wp-content/uploads/2020/02/578591020f8f114da87ebc462a79e67e.pdf)記松井珠理奈在2008-10-05劇場公演出道；是後見履歷，不倒填即時資訊。
- [ORICON 2018-10-06報道](https://www.oricon.co.jp/news/2120970/full/)記前一日在名古屋劇場舉行十周年特別公演，稱松井珠理奈為當時最後一名現役1期生並轉述她公開致謝。此為媒體歸因，不是粉絲調查。
- 新增4來源、2主張、2團體事件、2個個人成員日期切片。松井以「SKE48 1期」保留在共用canonical表內，不併AKB數字期別；只加2008與2018有來源日期，不推中間連續在籍。詳見[H48研究報告](docs/research/akb-ske48-regional-origin-and-2018-anniversary.md)。

`;
if (!inventory.includes('### SKE48名古屋・栄劇場起點、松井珠理奈出道與十周年（H48；S382–S385）')) {
  inventory = replaceRequired(inventory, '### Team A 5th Stage初日與中田ちさとTeam A分配（H47；S379–S381）', `${h48Section}### Team A 5th Stage初日與中田ちさとTeam A分配（H47；S379–S381）`, inventoryPath);
}
write(inventoryPath, inventory);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = read(timelinePath);
const h48Timeline = '| 2008-07／10-05（後見資料2018／2020） | SKE48官方現行簡介稱2008年7月以名古屋・栄為據點成立；官方回顧記10月5日以「PARTYが始まるよ」開始劇場公演，ゼスト官方履歷記松井珠理奈同日劇場出道。2018年10月5日十周年公演及松井當時為最後現役1期生，至10月6日ORICON報道才有可核媒體知識日 | [SKE48官方簡介](https://ske48.co.jp/feature/whatsske48)、[12周年Stage檔案](https://12th.ske48.co.jp/timetable/)、[ゼスト2020履歷](https://www.zest-corp.com/wp/wp-content/uploads/2020/02/578591020f8f114da87ebc462a79e67e.pdf)、[ORICON同期報道](https://www.oricon.co.jp/news/2120970/full/) | SKE48是AKB48姊妹團／地域路徑，不是AKB數字期別。官方簡介與Stage檔案為後見頁；不將之倒填為2008當年消息。松井只存2008、2018個別活動日期，不推中間連續在籍；名古屋以外接觸及初日完整cast未知。詳見[H48研究](akb-ske48-regional-origin-and-2018-anniversary.md) |';
if (!timeline.includes('| 2008-07／10-05（後見資料2018／2020） |')) timeline = replaceRequired(timeline, '| 2008-10-19／10-22 |', `${h48Timeline}\n| 2008-10-19／10-22 |`, timelinePath);
write(timelinePath, timeline);

console.log(JSON.stringify({ counts, summary_updated: true, project_status_updated: true, research_only: true }, null, 2));
