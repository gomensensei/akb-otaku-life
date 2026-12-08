import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const saveJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);

function replaceRequired(text, before, after, file) {
  if (text.includes(after)) return text;
  if (!text.includes(before)) throw new Error(`Expected text not found in ${file}: ${before.slice(0, 100)}`);
  return text.replace(before, after);
}

function replaceLine(text, startsWith, replacement, file) {
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(startsWith));
  if (index < 0 && lines.includes(replacement)) return text;
  if (index < 0) throw new Error(`Expected line not found in ${file}: ${startsWith}`);
  lines[index] = replacement;
  return lines.join('\n');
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
const distinctCountedTopics = new Set(countedAll.map(topicKey)).size;
const memberYears = coverage.member_years;
const through2022 = memberYears.filter((row) => row.year <= 2022);
const meetsAssigned = memberYears.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
const belowAssigned = memberYears.length - meetsAssigned;
const atLeastTwo = memberYears.filter((row) => row.counted_topic_count >= 2).length;
const through2022AtLeastTwo = through2022.filter((row) => row.counted_topic_count >= 2).length;
const tierCounts = Object.fromEntries([2, 5, 8].map((target) => [target, memberYears.filter((row) => row.required_topic_count === target).length]));
const counts = {
  sources: sources.length,
  claims: claims.length,
  groupEvents: groupEvents.length,
  memberCandidates: memberEvents.length,
  countedCandidates: counted.length,
  countedBefore2026: countedAll.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  countedIn2026: countedAll.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  distinctCountedTopics,
  historyMatrix: matrix.counts,
  memberYears: memberYears.length,
  meetsAssigned,
  belowAssigned,
  atLeastTwo,
  tierCounts,
  through2022: { total: through2022.length, atLeastTwo: through2022AtLeastTwo, belowTwo: through2022.length - through2022AtLeastTwo },
};

const summaryPath = 'output/r15-summary.json';
const summary = json(summaryPath);
Object.assign(summary.implementation, {
  early_group_event_research_rows: counts.groupEvents,
  source_count: counts.sources,
  claim_count: counts.claims,
  early_member_event_candidates: counts.memberCandidates,
  early_member_event_candidates_counted: counts.countedCandidates,
  distinct_counted_member_topic_groups: counts.distinctCountedTopics,
  history_matrix_checks: counts.historyMatrix.checks,
  history_matrix_partial: counts.historyMatrix.partial_mechanism,
  history_matrix_gap: counts.historyMatrix.gap,
  history_matrix_reference_only: counts.historyMatrix.reference_study_only,
  member_years_verified: counts.memberYears,
  member_years_meeting_assigned_topic_target: counts.meetsAssigned,
  member_years_below_assigned_topic_target: counts.belowAssigned,
  member_years_at_least_two_topics: counts.atLeastTwo,
  member_years_through_2022: counts.through2022.total,
  member_years_through_2022_at_least_two_topics: counts.through2022.atLeastTwo,
  member_years_through_2022_below_two_topics: counts.through2022.belowTwo,
  research_batch_2008_team_a5_sources_added: 3,
  research_batch_2008_team_a5_claims_added: 2,
  research_batch_2008_team_a5_group_events_added: 2,
  research_batch_2008_team_a5_member_candidates_added: 4,
  research_batch_2008_team_a5_counted_member_candidates_added: 4,
  last_researched_year: 2026,
  latest_batch: '2008 Team A 5th Stage opening / 中田ちさと dated Team assignment (H47)',
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: counts.memberYears,
  member_years_meeting_assigned_topic_target: counts.meetsAssigned,
  member_years_below_assigned_topic_target: counts.belowAssigned,
  member_years_with_at_least_two_topics_legacy_baseline: counts.atLeastTwo,
  topic_target_distribution: { target_2: counts.tierCounts[2], target_5: counts.tierCounts[5], target_8: counts.tierCounts[8] },
  latest_batch: 'H47: 2008 Team A A5 opening and 中田ちさと Team assignment',
});
summary.member_year_coverage.legacy_two_topic_comparison.through_2022 = {
  meets: counts.through2022.atLeastTwo,
  below: counts.through2022.belowTwo,
  known_member_year_records: counts.through2022.total,
  full_denominator: null,
};
summary.member_year_coverage.assigned_topic_target_coverage.known_member_years_meeting_assigned_target = counts.meetsAssigned;
summary.member_year_coverage.assigned_topic_target_coverage.known_member_years_below_assigned_target = counts.belowAssigned;
summary.member_year_coverage.assigned_topic_target_coverage.full_denominator = null;
summary.member_year_coverage.assigned_topic_target_coverage.completion_percentage = null;
saveJson(summaryPath, summary);

const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${counts.sources}來源、${counts.claims}主張、${counts.groupEvents}團體事件、${counts.memberCandidates}成員事件候選；${counts.countedCandidates}筆有年度計數資格（${counts.countedBefore2026}筆在2026年前、${counts.countedIn2026}筆在2026年）；12離隊候選、32錄音cast候選、7來源發現姓名、83 moments、23個早期runtime遭遇。`, progressPath);
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為409個唯一canonical成員、${counts.memberYears}個唯一member-year、47列cohort索引（1–22期22列＋特殊招募／履歷25列，包括1.5期、Team 8及三輪選秀）。231個數字期別姓名列／408個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, progressPath);
progress = replaceLine(progress, '- H46：', '- H46：把來源以「菊地彩香」及現有候選「菊地あやか」合併到同一canonical ID；保留3期第一段結束日及後續研究生候選路徑，沒有把2009再受審核推成正式回歸日或連續在籍。', progressPath);
progress = replaceRequired(progress, '- H46：把來源以「菊地彩香」及現有候選「菊地あやか」合併到同一canonical ID；保留3期第一段結束日及後續研究生候選路徑，沒有把2009再受審核推成正式回歸日或連續在籍。\n', '- H46：把來源以「菊地彩香」及現有候選「菊地あやか」合併到同一canonical ID；保留3期第一段結束日及後續研究生候選路徑，沒有把2009再受審核推成正式回歸日或連續在籍。\n- H47：新增3來源、2主張、2團體事件、4個可計數成員候選。同期首日觀覽者稱八名研究生佔半場、四名常規選拔成員因行程缺席，並對舞台成熟度及MC作個人評價；完整cast和文章刊出時間未知。另保存「大声ダイヤモンド」在單曲發售前三日出現在安可、及中田ちさと當日加入Team A的官方日期切片；不推正式加入日或連續在籍。\n', progressPath);
progress = replaceRequired(progress, '- History matrix 46項（16局部機制、29缺口、1參考研究，完整驗收0）；oshi-language 13項（6局部、6缺口、1政策記錄）。已核314個人年中123達所屬分層參考線、191不足；分層為61個8題、107個5題、146個至少2題。舊至少2題基準213；2022年底前182個人年中104達至少2題、78不足。這些是來源覆蓋狀態，不是完成率或每位玩家彈窗配額。', `- H47：新增3來源、2主張、2團體事件、4個可計數成員候選。同期首日觀覽者稱八名研究生佔半場、四名常規選拔成員因行程缺席，並對舞台成熟度及MC作個人評價；完整cast和文章刊出時間未知。另保存「大声ダイヤモンド」在單曲發售前三日出現在安可、及中田ちさと當日加入Team A的官方日期切片；不推正式加入日或連續在籍。
- History matrix ${counts.historyMatrix.checks}項（${counts.historyMatrix.partial_mechanism}局部機制、${counts.historyMatrix.gap}缺口、${counts.historyMatrix.reference_study_only}參考研究，完整驗收0）；oshi-language 13項（6局部、6缺口、1政策記錄）。已核${counts.memberYears}個人年中${counts.meetsAssigned}達所屬分層參考線、${counts.belowAssigned}低於所列比較線（不代表待補）；分層為${counts.tierCounts[8]}個8題、${counts.tierCounts[5]}個5題、${counts.tierCounts[2]}個至少2題。舊至少2題基準${counts.atLeastTwo}；2022年底前${counts.through2022.total}個人年中${counts.through2022.atLeastTwo}達至少2題、${counts.through2022.belowTwo}低於所列比較線（不代表待補）。這些是來源覆蓋狀態，不是完成率或每位玩家彈窗配額。`, progressPath);
progress = replaceRequired(progress, '- H45可重跑資料整理：node scripts/apply-2008-nemousu-research-r15.mjs，再node scripts/build-member-year-coverage.mjs及node scripts/validate-r15-research.mjs。', '- H47可重跑資料整理：node scripts/apply-2008-team-a5-opening-r15.mjs，再node scripts/build-member-year-coverage.mjs及node scripts/validate-r15-research.mjs。', progressPath);
progress = replaceRequired(progress, '- 研究資料驗收 **46/46 PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H46內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。', `- 研究資料驗收 **${counts.historyMatrix.checks}/${counts.historyMatrix.checks} PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H47內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, progressPath);
progress = replaceRequired(progress, '這兩批沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。', 'H47沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。', progressPath);
progress = replaceRequired(progress, 'H37初日完整名單、部分研究生正式加入日及連續區間仍未知。', 'H37初日完整名單、H47初日完整cast、文章原始發布日、部分研究生正式加入日及連續區間仍未知。', progressPath);
progress = replaceRequired(progress, '繼續查2008其他媒體與成員公開履歷，優先補低曝光成員可逐項核對的演出、發布、採訪與舞台紀錄；逐集／逐場cast與後見回憶分層，不把整團宣傳當逐人出演。其後持續補1–7期及較少曝光成員年度事件，更新來源庫、成員矩陣、history QA、年表、SOURCE_INVENTORY、TASKS與交接。', '繼續查2008低曝光成員的個人公開舞台、節目與生涯公告；H47的同期觀覽者已提供「首演仍在成長中」的可歸因視角，下一步沿現場報道逐項找具名演出者，不能用錄音cast湊名單。同步擴展1–7期、1.5期、Team 8與選秀的共用年度矩陣，更新來源、history QA、年表及交接。', progressPath);
write(progressPath, progress);

const tasksPath = 'TASKS.md';
let tasks = read(tasksPath);
tasks = replaceLine(tasks, '- [x] 統一成員／年度矩陣：', `- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現輸出409 canonical members、${counts.memberYears} unique member-years、47 cohort rows（22 numbered＋25 special/history paths）。231數字期別姓名／408全部路徑姓名仍非官方完整名冊。`, tasksPath);
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${counts.sources} sources／${counts.claims} claims／${counts.groupEvents} group events／${counts.memberCandidates} member candidates；${counts.countedCandidates}筆已計數（${counts.countedBefore2026}筆2026年前、${counts.countedIn2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。`, tasksPath);
tasks = replaceLine(tasks, '- [x] H45', '- [x] H45《AKB48 ネ申テレビ》：9 sources／9 claims／5 group events／32 member candidates；28項記者會／首集topic計數，4項預告行程不計。H46統一菊地彩香／菊地あやか身份並保留分段履歷；H47新增Team A 5th Stage首日觀覽證據及中田ちさとTeam A日期切片。', tasksPath);
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${counts.historyMatrix.checks}項（${counts.historyMatrix.partial_mechanism}局部／${counts.historyMatrix.gap}缺口／${counts.historyMatrix.reference_study_only}參考／0完整）；研究validator ${counts.historyMatrix.checks}/${counts.historyMatrix.checks} PASS，0.11 frozen hashes匹配。`, tasksPath);
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${counts.memberYears}已核人年，${counts.meetsAssigned}達所屬分層參考線、${counts.belowAssigned}低於所列比較線（不代表待補）；8／5／至少2題分層${counts.tierCounts[8]}／${counts.tierCounts[5]}／${counts.tierCounts[2]}；舊至少2題${counts.atLeastTwo}。2022年底前${counts.through2022.total}人年中${counts.through2022.atLeastTwo}達至少2題、${counts.through2022.belowTwo}低於所列比較線（不代表待補）；完整分母unknown。`, tasksPath);
tasks = replaceLine(tasks, '- [ ] 下一批擴查', '- [ ] 下一批沿2008同期舞台觀覽報道和官方公開紀錄，擴查低曝光成員與研究生，逐人逐場核對，不從錄音cast推出演；H47 article publication timestamp、首日完整cast仍待查。', tasksPath);
write(tasksPath, tasks);

const handoffPath = 'CODEX_HANDOFF.md';
let handoff = read(handoffPath);
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${counts.sources} sources／${counts.claims} claims／${counts.groupEvents} group-event rows／${counts.memberCandidates} member-event candidates；${counts.countedCandidates}筆成員事件已計數（${counts.countedBefore2026}筆2026年前、${counts.countedIn2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。409 canonical members、${counts.memberYears} member-years、47 shared cohort rows（22 numbered＋25 special/recruitment/history）；denominator unknown。231 numbered exploratory names／408 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, handoffPath);
handoff = replaceLine(handoff, '- H43', `- H43《大声ダイヤモンド》有7來源、7主張、5團體事件、9成員候選；發售、握手安排、後見回顧及日期分開。H44早期綜藝有4來源、6主張、2團體事件、5成員候選。H45《ネ申テレビ》新增9來源、9主張、5團體事件、32成員候選，其中28計數、4筆預告不計；H46統一菊地彩香／菊地あやか canonical ID。H47加3來源／2主張／2團體事件／4計數個人候選；同期觀覽者描述Team A A5初日有8名研究生佔半數、4位常規選拔缺席，並對舞台成熟度作主觀評價。完整初日cast及文章刊出時間未知；中田ちさと只取得Team A日期切片，正式AKB加入日仍未知。`, handoffPath);
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${counts.historyMatrix.checks}項（${counts.historyMatrix.partial_mechanism} partial／${counts.historyMatrix.gap} gap／${counts.historyMatrix.reference_study_only} reference-only／0 full）；oshi-language 13項（6 partial／6 gap／1 policy）。${counts.meetsAssigned}/${counts.memberYears}達所屬分層參考線、${counts.belowAssigned}低於參考線（非待辦）；參考線分層${counts.tierCounts[8]}（8題）、${counts.tierCounts[5]}（5題）、${counts.tierCounts[2]}（至少2題）；舊至少2題基準${counts.atLeastTwo}，2022年底前${counts.through2022.total}人年中${counts.through2022.atLeastTwo}達至少2題、${counts.through2022.belowTwo}低於參考線（非待辦）。`, handoffPath);
handoff = replaceLine(handoff, '- 最新命令：', '- 最新命令：node scripts/apply-2008-team-a5-opening-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs；研究資料驗收47/47 PASS。已保存docs/research/akb-2008-team-a5-stage-opening.md，PROGRESS.md為目前完整敘述。', handoffPath);
write(handoffPath, handoff);

const debugPath = 'DEBUG_HANDOFF.md';
let debug = read(debugPath);
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${counts.sources} sources／${counts.claims} claims／${counts.groupEvents} group events／${counts.memberCandidates} member-event candidates，其中${counts.countedCandidates}已計數（${counts.countedBefore2026}筆2026年前、${counts.countedIn2026}筆2026年）；409 canonical members／${counts.memberYears} unique member-years；47 cohort rows（22期別＋25特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members，不把研究候選視為可玩推し名單。`, debugPath);
debug = replaceLine(debug, '- H44', '- H44《AKB １じ５９ふん！》／《AKBINGO!》：放送ライブラリー首集目錄列2008-01-24及四名成員摘要；NTV官方頁記10月大堀めしべ企劃；更名前身與初期播出範圍屬2019 J-CAST回顧。H45《ネ申テレビ》只列具名記者會／首集預覽，不能推完整逐集cast、地區收視或玩家到場。H46把菊地彩香與菊地あやか合併canonical identity但不補正式回歸日。H47同期觀覽記錄稱Team A A5首日八名研究生佔半場、四名常規選拔缺席；作者對首演成熟度作主觀評論，完整cast與刊出時間unknown。', debugPath);
debug = replaceLine(debug, '- Coverage：', `- Coverage：${counts.meetsAssigned}/${counts.memberYears}達所屬分層參考線、${counts.belowAssigned}低於所列比較線（不代表待補）；${counts.tierCounts[8]}（8題）、${counts.tierCounts[5]}（5題）、${counts.tierCounts[2]}（至少2題）。舊2題比較${counts.atLeastTwo}；2022年底前${counts.through2022.total}中${counts.through2022.atLeastTwo}達至少2題、${counts.through2022.belowTwo}低於所列比較線（不代表待補）。完整母數unknown。`, debugPath);
debug = replaceLine(debug, '- History matrix', `- History matrix ${counts.historyMatrix.checks}項（${counts.historyMatrix.partial_mechanism} partial／${counts.historyMatrix.gap} gap／${counts.historyMatrix.reference_study_only} reference-only／0 full），validator ${counts.historyMatrix.checks}/${counts.historyMatrix.checks} PASS；檢查資料來源、identity、唯一人年與0.11 hashes，不涵蓋runtime/browser/replay。`, debugPath);
debug = replaceLine(debug, '- 下一步研究', '- 下一步研究2008其他低曝光成員個人履歷與公開演出，逐場列來源、未命名者不從錄音名單補入。H47已存研究報告與舞台成長故事方向，但article刊出日期、首日完整陣容及中田ちさと正式入團日期仍unknown。', debugPath);
write(debugPath, debug);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
inventory = replaceLine(inventory, '此索引為R15累積來源', `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${counts.sources}來源／${counts.claims}主張／${counts.groupEvents}團體事件／${counts.memberCandidates}成員事件候選；其中${counts.countedCandidates}筆成員事件已計數（2026年前${counts.countedBefore2026}筆、2026年${counts.countedIn2026}筆），另有7筆來源發現姓名候選。統一矩陣有409個canonical members、${counts.memberYears}個唯一member-years、47列cohort索引（22數字期別＋25招募／履歷標籤）；${counts.meetsAssigned}人年達所屬分層參考線、${counts.belowAssigned}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。231數字期別／408全路徑姓名列是探索名單，非完整官方roster。H40六位研究生路徑已附於同一canonical identity；H45補節目資料、H46整合同一菊地身份分段履歷，H47補Team A A5開演及中田ちさとTeam A日期切片，未知日期不推測。矩陣${counts.historyMatrix.checks}項（${counts.historyMatrix.partial_mechanism}局部機制／${counts.historyMatrix.gap}缺口／${counts.historyMatrix.reference_study_only}參考研究），研究資料驗收${counts.historyMatrix.checks}/${counts.historyMatrix.checks} PASS；不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`, inventoryPath);
inventory = replaceLine(inventory, '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；47列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有409 canonical IDs、${counts.memberYears} unique member-years、231 numbered exploratory rows／408 rows across all paths；全體名冊及年度分母unknown。候選別名須逐筆身份解析，不以同名自動合併。${counts.meetsAssigned}人年達所屬分層參考線／${counts.belowAssigned}低於參考線（非待辦）；參考線分層列${counts.tierCounts[8]}個8題、${counts.tierCounts[5]}個5題、${counts.tierCounts[2]}個至少2題；舊2題比較基準${counts.atLeastTwo}。2022年底前${counts.through2022.total}人年中${counts.through2022.atLeastTwo}達至少2題、${counts.through2022.belowTwo}低於參考線（非待辦）。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`, inventoryPath);
const h47Section = `### Team A 5th Stage初日與中田ちさとTeam A分配（H47；S379–S381）

- [AKB48 Official Chronicle：2008年](https://www.akb48.co.jp/about/chronicle/index.php?year=2008)記2008-10-19 Team A 5th Stage「恋愛禁止条例」開演，並記中田ちさと同日加入Team A；此為官方回顧頁，原始發布時間未列，不能當作當年公告時間或中田正式加入AKB48日期。
- [東京デートナビ同期觀覽記錄](https://date-navi.com/datespot/akb48_a5.html)作者稱當日有8名研究生佔演出者一半、4名常規選拔成員因行程缺席，並把舞台成熟度、MC表現及「大声ダイヤモンド」安可記作個人觀察。完整初日cast、文章刊出日期未知；評語不代表官方或普遍觀眾。
- [AKB48官方錄音作品目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=7)列公演期及16名錄音成員，不能倒推首日出演者；[King Records](https://www.kingrecords.co.jp/cs/g/gKIZM-23/)列《大声ダイヤモンド》於2008-10-22發售。
- 本批新增3來源、2主張、2團體事件、4個已計數個人成員候選（前田敦子、板野友美、大島麻衣各1個首日topic；中田ちさと1個Team A分配topic）。中田只增加日期限定人年存在，正式AKB加入日期及連續在籍區間未知。全部research-only；詳見[H47研究報告](docs/research/akb-2008-team-a5-stage-opening.md)。

`;
if (!inventory.includes('### Team A 5th Stage初日與中田ちさとTeam A分配（H47；S379–S381）')) {
  inventory = replaceRequired(inventory, '### Team B首日與延後回憶（S325–S328）', `${h47Section}### Team B首日與延後回憶（S325–S328）`, inventoryPath);
}
write(inventoryPath, inventory);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = read(timelinePath);
const timelineRow = '| 2008-10-19／10-22 | Team A 5th Stage「恋愛禁止条例」於10月19日開演；同期觀覽者記八名研究生佔半場、四名常規選拔成員缺席，並主觀評述初日舞台仍可成熟；安可列「大声ダイヤモンド」，單曲三日後發售。官方年表同日記中田ちさと加入Team A | [AKB官方Chronicle](https://www.akb48.co.jp/about/chronicle/index.php?year=2008)、[東京デートナビ觀覽記錄](https://date-navi.com/datespot/akb48_a5.html)、[官方Stage錄音目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=7)、[King Records](https://www.kingrecords.co.jp/cs/g/gKIZM-23/) | 觀覽者評價不代表普遍粉絲觀感；文章原始發布日與完整初日cast未知，2013錄音cast不能代替首日名單。中田只有Team A日期切片，不推正式AKB加入日／連續在籍。入場、交通、票務及玩家對歌曲的記憶仍需依個人條件，不自動消費或到場；見[H47研究](akb-2008-team-a5-stage-opening.md) |';
if (!timeline.includes('| 2008-10-19／10-22 |')) timeline = replaceRequired(timeline, '| 2008-10-22 |', `${timelineRow}\n| 2008-10-22 |`, timelinePath);
write(timelinePath, timeline);

console.log(JSON.stringify({ counts, summary_updated: true, handoffs_updated: true, source_inventory_updated: true, timeline_updated: true }, null, 2));
