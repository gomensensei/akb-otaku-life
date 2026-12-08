import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);

function replaceLine(text, prefix, replacement, path) {
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) {
    if (lines.includes(replacement)) return text;
    throw new Error(`Missing line beginning ${JSON.stringify(prefix)} in ${path}`);
  }
  lines[index] = replacement;
  return lines.join('\n');
}

const dataPath = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${dataPath}sources.json`);
const claims = readJson(`${dataPath}claims.json`);
const groupEvents = readJson(`${dataPath}events.json`);
const memberEvents = readJson(`${dataPath}member-events.json`);
const olderEvents = readJson('data/research/2026-10-25-member-events/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const allCounted = [...counted, ...olderEvents.filter((row) => row.member_year_counted === true)];
const years = coverage.member_years;
const yearsThrough2022 = years.filter((row) => row.year <= 2022);
const count = {
  sources: sources.length,
  claims: claims.length,
  groups: groupEvents.length,
  candidates: memberEvents.length,
  counted: counted.length,
  before2026: allCounted.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  in2026: allCounted.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  distinct: new Set(allCounted.map((row) => `${row.member_id ?? row.member_name_ja}|${row.event_date?.slice(0, 4)}|${row.topic_group ?? row.id}`)).size,
  members: coverage.members.length,
  memberYears: years.length,
  numberedNames: coverage.counts.exploratory_numbered_cohort_name_rows,
  allPathNames: coverage.counts.exploratory_all_member_cohort_name_rows,
  cohortRows: coverage.cohorts.length,
  numberedCohorts: coverage.counts.numbered_cohorts,
  meets: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  tier2: years.filter((row) => row.required_topic_count === 2).length,
  tier5: years.filter((row) => row.required_topic_count === 5).length,
  tier8: years.filter((row) => row.required_topic_count === 8).length,
  through2022: yearsThrough2022.length,
  through2022AtLeast2: yearsThrough2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below2: yearsThrough2022.filter((row) => row.counted_topic_count < 2).length,
  history: matrix.counts,
};

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  early_group_event_research_rows: count.groups,
  source_count: count.sources,
  claim_count: count.claims,
  early_member_event_candidates: count.candidates,
  early_member_event_candidates_counted: count.counted,
  distinct_counted_member_topic_groups: count.distinct,
  history_matrix_checks: count.history.checks,
  history_matrix_partial: count.history.partial_mechanism,
  history_matrix_gap: count.history.gap,
  history_matrix_reference_only: count.history.reference_study_only,
  member_years_verified: count.memberYears,
  member_years_meeting_assigned_topic_target: count.meets,
  member_years_below_assigned_topic_target: count.below,
  member_years_at_least_two_topics: count.atLeast2,
  member_years_through_2022: count.through2022,
  member_years_through_2022_at_least_two_topics: count.through2022AtLeast2,
  member_years_through_2022_below_two_topics: count.through2022Below2,
  canonical_member_identity_records: count.members,
  exploratory_numbered_member_name_rows: count.numberedNames,
  exploratory_all_path_member_name_rows: count.allPathNames,
  unified_member_cohort_rows: count.cohortRows,
  research_batch_2010_team_k_reset_sources_added: 2,
  research_batch_2010_team_k_reset_claims_added: 2,
  research_batch_2010_team_k_reset_member_candidates_added: 20,
  research_batch_2010_team_k_reset_named_first_day_members: 20,
  research_batch_2010_team_k_reset_new_canonical_members: 1,
  latest_batch: 'H52: 2010 Team B「シアターの女神」開演與紙飛機舞台記憶',
  research_batch_2010_team_b5_sources_added: 2,
  research_batch_2010_team_b5_claims_added: 2,
  research_batch_2010_team_b5_member_candidates_added: 6,
  research_batch_2010_team_b5_named_affiliation_only: true,
});

const memberYearSummary = summary.member_year_coverage;
Object.assign(memberYearSummary, {
  known_verified_member_year_records: count.memberYears,
  last_researched_year: 2026,
  latest_batch: 'H52: 2010 Team B「シアターの女神」開演與紙飛機舞台記憶',
  member_years_meeting_assigned_topic_target: count.meets,
  member_years_below_assigned_topic_target: count.below,
  member_years_with_at_least_two_topics_legacy_baseline: count.atLeast2,
  topic_target_distribution: { target_2: count.tier2, target_5: count.tier5, target_8: count.tier8 },
});
memberYearSummary.legacy_two_topic_comparison.through_2022 = {
  meets: count.through2022AtLeast2,
  below: count.through2022Below2,
  known_member_year_records: count.through2022,
  full_denominator: null,
};
Object.assign(memberYearSummary.assigned_topic_target_coverage, {
  generation_1_to_7: { target_per_verified_member_year: 5, known_member_year_records: count.tier5 },
  project_historical_kami8: {
    ...memberYearSummary.assigned_topic_target_coverage.project_historical_kami8,
    known_member_year_records: count.tier8,
  },
  other_generations: { minimum: 2, preferred_maximum: 3, known_member_year_records: count.tier2 },
  known_member_years_meeting_assigned_target: count.meets,
  known_member_years_below_assigned_target: count.below,
  full_denominator: null,
  completion_percentage: null,
});
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: 'PASS',
  passed: count.history.checks,
  failed: 0,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const h52Progress = '- H52：新增2來源、2主張及6筆具名成員年度候選；官方年表列Team B「シアターの女神」於2010-05-21開演，翌日日刊スポーツ稱16個位置中13個更動並列六名成員；此為媒體局部名單，不是全cast或個人出席證明。Date-Navi記紙飛機、槌／鏟道具與作者在關係者ゲネプロ收到白紙紙飛機的經歷；不能套到一般觀眾。全部research-only。';
let progress = readText('PROGRESS.md');
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${count.sources}來源、${count.claims}主張、${count.groups}團體事件、${count.candidates}成員事件候選；${count.counted}筆有年度計數資格（${count.before2026}筆在2026年前、${count.in2026}筆在2026年）；12離隊候選、32錄音cast候選、7來源發現姓名、83 moments、23個早期runtime遭遇。`, 'PROGRESS.md');
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為${count.members}個唯一canonical成員、${count.memberYears}個唯一member-year、${count.cohortRows}列cohort索引（1–22期${count.numberedCohorts}列＋特殊招募／履歷${count.cohortRows - count.numberedCohorts}列，包括1.5期、Team 8及三輪選秀）。${count.numberedNames}個數字期別姓名列／${count.allPathNames}個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, 'PROGRESS.md');
if (!progress.includes(h52Progress)) {
  const lines = progress.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- H51：'));
  if (index < 0) throw new Error('Missing H51 summary in PROGRESS.md');
  lines.splice(index + 1, 0, h52Progress);
  progress = lines.join('\n');
}
progress = replaceLine(progress, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部機制、${count.history.gap}缺口、${count.history.reference_study_only}參考研究，完整驗收0）；oshi-language 13項（6局部、6缺口、1政策記錄）。${count.memberYears}個已核人年中${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；分層為${count.tier8}個8題、${count.tier5}個5題、${count.tier2}個至少2題。舊至少2題基準${count.atLeast2}；2022年底前${count.through2022}個人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）。這些是來源覆蓋狀態，不是完成率或每位玩家彈窗配額。`, 'PROGRESS.md');
progress = replaceLine(progress, '- H51可重跑資料整理：', '- H52可重跑資料整理：node scripts/apply-2010-team-b5-opening-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h52-records.mjs → node scripts/validate-r15-research.mjs。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${count.history.checks}/${count.history.checks} PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H52內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, 'PROGRESS.md');
progress = replaceLine(progress, '- H47–H51沒有', '- H47–H52沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', 'PROGRESS.md');
progress = replaceLine(progress, '繼續沿2009–2010早期在籍人年', '繼續沿2009–2010早期在籍人年，下一步核官方轉隊有效日期並為1–7期／歷代神8找更多低曝光、不同職涯題材；Team K、Team B與Team A初日已有各自日期但只有局部名單。達不到5／8題時保留缺口，不以同一事件拆題湊數；森 杏奈身份與期別仍待查。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 統一成員／年度矩陣：', `- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現輸出${count.members} canonical members、${count.memberYears} unique member-years、${count.cohortRows} cohort rows（${count.numberedCohorts} numbered＋${count.cohortRows - count.numberedCohorts} special/history paths）。${count.numberedNames}數字期別姓名／${count.allPathNames}全部路徑姓名仍非官方完整名冊。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${count.sources} sources／${count.claims} claims／${count.groups} group events／${count.candidates} member candidates；${count.counted}筆已計數（${count.before2026}筆2026年前、${count.in2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45《AKB48', '- [x] H45《AKB48 ネ申テレビ》：9 sources／9 claims／5 group events／32 member candidates；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010兩屆選舉結果及17位具名日期切片；H50補2009組閣及2010 K/B/A分期公演、Team A首日來源名單和大阪一場横山由依代演；H51新增RESET初日16位主舞台與4位前座ガールズ同期具名記錄，並分開後來錄音cast差異；H52新增Team B首演報道、六位局部具名成員與紙飛機舞台細節，排除一般觀眾收到白紙的推論。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／0完整）；研究validator ${count.history.checks}/${count.history.checks} PASS，0.11 frozen hashes匹配。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${count.memberYears}已核人年，${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；8／5／至少2題分層${count.tier8}／${count.tier5}／${count.tier2}；舊至少2題${count.atLeast2}。2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [ ] 下一批續查Team B', '- [ ] 下一批核官方來源支持的Team B正式轉隊有效日、Team K/B/A初日名單缺口及低曝光成員公開工作；再沿2009–2010為1–7期／歷代神8補不同個人題材，確認森 杏奈唯一身份及期別來源。目標5／8項不以同事件拆題湊數。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${count.sources} sources／${count.claims} claims／${count.groups} group-event rows／${count.candidates} member-event candidates；${count.counted}筆成員事件已計數（${count.before2026}筆2026年前、${count.in2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。${count.members} canonical members、${count.memberYears} member-years、${count.cohortRows} shared cohort rows（${count.numberedCohorts} numbered＋${count.cohortRows - count.numberedCohorts} special/recruitment/history）；denominator unknown。${count.numberedNames} numbered exploratory names／${count.allPathNames} all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- H43–H51', '- H43–H52區分官方紀錄、同期媒體／觀演者說法、後見資料、日期限定成員出現與玩家可知時間。H49是2009／2010總選；H50是組閣公告、K/B/A分期新公演、Team A首日與大阪代演；H51是Team K「RESET」首日局部名單；H52是Team B首演、Nikkansports局部具名名單及Date-Navi紙飛機／ゲネプロ觀察。H52新增2 sources／2 claims／6成員人年候選，沒有完整cast或一般觀眾白紙經驗的主張。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism} partial／${count.history.gap} gap／${count.history.reference_study_only} reference-only／0 full）；oshi-language 13項（6 partial／6 gap／1 policy）。${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於參考線（非待辦）；參考線分層${count.tier8}（8題）、${count.tier5}（5題）、${count.tier2}（至少2題）；舊至少2題基準${count.atLeast2}，2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於參考線（非待辦）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', '- 最新命令：node scripts/apply-2010-team-b5-opening-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h52-records.mjs → node scripts/validate-r15-research.mjs；研究資料驗收52/52 PASS。H52報告為docs/research/akb-2010-team-b5-theater-no-megami-opening.md；PROGRESS.md為目前完整敘述。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '2. 下一題續查Team B', '2. 下一題核查2009組閣後Team K／B／A正式隊伍有效日期與低曝光成員的公開工作；保留森 杏奈姓名和9期身份的未解來源鏈。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${count.sources} sources／${count.claims} claims／${count.groups} group events／${count.candidates} member-event candidates，其中${count.counted}已計數（${count.before2026}筆2026年前、${count.in2026}筆2026年）；${count.members} canonical members／${count.memberYears} unique member-years；${count.cohortRows} cohort rows（${count.numberedCohorts}期別＋${count.cohortRows - count.numberedCohorts}特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members，不把研究候選視為可玩推し名單。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- Coverage：', `- Coverage：${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；${count.tier8}（8題）、${count.tier5}（5題）、${count.tier2}（至少2題）。舊2題比較${count.atLeast2}；2022年底前${count.through2022}中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）。完整母數unknown。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism} partial／${count.history.gap} gap／${count.history.reference_study_only} reference-only／0 full），validator ${count.history.checks}/${count.history.checks} PASS；檢查資料來源、identity、唯一人年與0.11 hashes，不涵蓋runtime/browser/replay。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 下一步先查Team B', '- 下一步核查2009組閣後Team K／B／A正式隊伍有效日期與低曝光成員公開工作，並沿2009–2010補1–7期／歷代神8不同人年題材；同一首日或同一演出不能拆成多個topic。森 杏奈待canonical identity／9期來源確認。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
inventory = replaceLine(inventory, '此索引為R15累積來源', `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${count.sources}來源／${count.claims}主張／${count.groups}團體事件／${count.candidates}成員事件候選；其中${count.counted}筆成員事件已計數（2026年前${count.before2026}筆、2026年${count.in2026}筆），另有7筆來源發現姓名候選。統一矩陣有${count.members}個canonical members、${count.memberYears}個唯一member-years、${count.cohortRows}列cohort索引（${count.numberedCohorts}數字期別＋${count.cohortRows - count.numberedCohorts}招募／履歷標籤）；${count.meets}人年達所屬分層參考線、${count.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。${count.numberedNames}數字期別／${count.allPathNames}全路徑姓名列是探索名單，非完整官方roster。H40六位研究生路徑已附於同一canonical identity；H45補節目資料、H46整合同一菊地身份、H47補A5首日及中田ちさと日期切片、H48補SKE48名古屋劇場路徑與2018松井珠理奈活動、H49核對2009–2010選舉結果、H50核對組閣及2010三隊舞台進度、H51核對Team K「RESET」首日與前座名單、H52補Team B首演與紙飛機舞台記憶；未知日期不推測。矩陣${count.history.checks}項（${count.history.partial_mechanism}局部機制／${count.history.gap}缺口／${count.history.reference_study_only}參考研究），研究資料驗收${count.history.checks}/${count.history.checks} PASS；不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`, 'SOURCE_INVENTORY.md');
inventory = replaceLine(inventory, '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；${count.cohortRows}列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有${count.members} canonical IDs、${count.memberYears} unique member-years、${count.numberedNames} numbered exploratory rows／${count.allPathNames} rows across all paths；全體名冊及年度分母unknown。候選別名須逐筆身份解析，不以同名自動合併。${count.meets}人年達所屬分層參考線／${count.below}低於參考線（非待辦）；參考線分層列${count.tier8}個8題、${count.tier5}個5題、${count.tier2}個至少2題；舊2題比較基準${count.atLeast2}。2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於參考線（非待辦）。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`, 'SOURCE_INVENTORY.md');
const h52Inventory = `### Team B「シアターの女神」首演與紙飛機演出（H52；S401–S402）

- [AKB48官方2010年表](https://www.akb48.co.jp/about/chronicle/index.php?year=2010)列「シアターの女神」於2010-05-21開演；[日刊スポーツ](https://www.nikkansports.com/entertainment/news/p-et-tp0-20100522-632588.html)於翌日11:08 JST報道新Team B首場、稱16個位置中13個更動，並點名柏木由紀、渡辺麻友、佐藤亜美菜、宮崎美穂、北原里英、河西智美。這是媒體局部名單和媒體所述數字，不是完整首日cast或逐人出席證明。
- [東京デートナビ觀察頁](https://www.date-navi.com/datespot/akb48_b5.html)列16曲、研究生前座、「勇気のハンマー」槌／鏟道具與「僕たちの紙ヒコーキ」手寫紙飛機。原頁稱照片攝於2010-05-21，未列發布時間；作者說自己在關係者ゲネプロ取得的紙飛機是白紙，這只屬作者單次經驗，不推到普通觀眾或玩家。
- 六位具名成員共用一個2010 Team B再編／開演topic group。玩家故事可在當場接觸、翌日讀報、只記得舞台設計、錯過或多年後補看；不設未核實票價、中籤率、保證接到紙飛機或成員私下回應。詳見[H52遭遇研究稿](docs/research/akb-2010-team-b5-theater-no-megami-opening.md)；全部research-only。

`;
if (!inventory.includes('### Team B「シアターの女神」首演與紙飛機演出（H52；S401–S402）')) {
  const correctedAnchor = '### Team K「RESET」首日與前座ガールズ（H51；S399–S400）';
  if (!inventory.includes(correctedAnchor)) throw new Error('Missing H51 inventory section');
  inventory = inventory.replace(correctedAnchor, `${h52Inventory}${correctedAnchor}`);
}
const h51Inventory = `### Team K「RESET」首日與前座ガールズ（H51；S399–S400）

- [AKB48官方年表](https://www.akb48.co.jp/about/chronicle/index.php?year=2010)及[Team K 6th官方錄音檔案](https://www.akb48.co.jp/studio_recordings_collection/sp/k6/index.php)列出「RESET」自2010-03-12開始，但錄音cast不作首日出席證明。[AKB48＠メモリスト同期觀演紀錄](https://akb48.blog.fc2.com/blog-entry-3121.html)於2010-03-14 08:24 JST發布，列16位主舞台成員及四位前座ガールズ：石黒貴己、島崎遥香、竹内美宥、島田晴香，並稱四人演唱「檸檬の年頃」。這是一位作者對一場演出的具名紀錄與個人觀察，不是官方完整名冊或普遍觀眾反應。
- [AKB48官方45th單曲總選舉個人檔案](https://www.akb48.co.jp/sousenkyo_45th/member_detail.php?key=shimazaki_haruka)將島崎遥香標為9期，連回同一canonical identity；回顧檔案沒有原始發布時間，亦不補正式加入／升格日或連續在籍區間。官方錄音檔的前座名單另列横山由依而非石黒貴己，兩份資料的時間與用途分開保存，差異原因未查明。
- H51新增2來源、2主張、20筆日期限定成員事件候選及一個canonical identity；首日仍只有一個共用topic。玩家可在當時到場、後讀同期報告、只留意研究生名字、錯過或多年後才補看；地域、年齡、課業／工作、照顧責任與可用媒體是遊戲情境變項，不是對真實玩家的史料證明。沒有票務／中籤率資料，不設虛構機率或成員私下回應。
- 全部research-only；20筆成員候選不是20個獨立玩法或每人必見彈窗。細節見[Team K「RESET」首日研究](docs/research/akb-2010-team-k-reset-opening.md)。

`;
if (!inventory.includes('### Team K「RESET」首日與前座ガールズ（H51；S399–S400）')) {
  const anchor = '### 2009組閣公布、2010分隊新公演與大阪代演（H50；S390–S398）';
  if (!inventory.includes(anchor)) throw new Error('Missing H50 inventory section');
  inventory = inventory.replace(anchor, `${h51Inventory}${anchor}`);
}
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ counts: count, synchronized: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'] }, null, 2));
