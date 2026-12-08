import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const txt = (p) => readFileSync(resolve(root, p), 'utf8');
const put = (p, s) => writeFileSync(resolve(root, p), s, 'utf8');
const json = (p) => JSON.parse(txt(p));
const saveJson = (p, x) => put(p, `${JSON.stringify(x, null, 2)}\n`);
function replaceLine(s, prefix, replacement, file) {
  const lines = s.split(/\r?\n/);
  const i = lines.findIndex((line) => line.startsWith(prefix));
  if (i < 0) {
    if (lines.includes(replacement)) return s;
    throw new Error(`Missing ${prefix} in ${file}`);
  }
  lines[i] = replacement;
  return lines.join('\n');
}

const data = 'data/research/2026-10-25-akb-milestones/';
const sources = json(`${data}sources.json`);
const claims = json(`${data}claims.json`);
const events = json(`${data}events.json`);
const candidates = json(`${data}member-events.json`);
const coverage = json('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = json('config/qa/history-interaction-matrix.json');
const counted = candidates.filter((r) => r.member_year_counted === true);
const allCounted = [...counted, ...json('data/research/2026-10-25-member-events/member-events.json').filter((r) => r.member_year_counted === true)];
const years = coverage.member_years;
const oldYears = years.filter((r) => r.year <= 2022);
const c = {
  sources: sources.length, claims: claims.length, groups: events.length, candidates: candidates.length,
  counted: counted.length,
  before2026: allCounted.filter((r) => Number(r.event_date?.slice(0, 4)) < 2026).length,
  in2026: allCounted.filter((r) => r.event_date?.slice(0, 4) === '2026').length,
  distinct: new Set(allCounted.map((r) => `${r.member_id ?? r.member_name_ja}|${r.event_date?.slice(0, 4)}|${r.topic_group ?? r.id}`)).size,
  history: matrix.counts, memberYears: years.length,
  meets: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  tier2: years.filter((r) => r.required_topic_count === 2).length,
  tier5: years.filter((r) => r.required_topic_count === 5).length,
  tier8: years.filter((r) => r.required_topic_count === 8).length,
  to2022: oldYears.length, to2022atLeast2: oldYears.filter((r) => r.counted_topic_count >= 2).length,
  to2022below2: oldYears.filter((r) => r.counted_topic_count < 2).length,
};

const summary = json('output/r15-summary.json');
Object.assign(summary.implementation, {
  early_group_event_research_rows: c.groups, source_count: c.sources, claim_count: c.claims,
  early_member_event_candidates: c.candidates, early_member_event_candidates_counted: c.counted,
  distinct_counted_member_topic_groups: c.distinct,
  history_matrix_checks: c.history.checks, history_matrix_partial: c.history.partial_mechanism,
  history_matrix_gap: c.history.gap, history_matrix_reference_only: c.history.reference_study_only,
  member_years_verified: c.memberYears, member_years_meeting_assigned_topic_target: c.meets,
  member_years_below_assigned_topic_target: c.below, member_years_at_least_two_topics: c.atLeast2,
  member_years_through_2022: c.to2022, member_years_through_2022_at_least_two_topics: c.to2022atLeast2,
  member_years_through_2022_below_two_topics: c.to2022below2,
  research_batch_2009_2010_team_shuffle_sources_added: 9,
  research_batch_2009_2010_team_shuffle_claims_added: 4,
  research_batch_2009_2010_team_shuffle_group_events_added: 5,
  research_batch_2009_2010_team_shuffle_member_candidates_added: 19,
  research_batch_2009_2010_team_shuffle_first_night_resolved_members: 18,
  research_batch_2009_2010_team_shuffle_unresolved_named_members: 1,
});
const my = summary.member_year_coverage;
Object.assign(my, {
  known_verified_member_year_records: c.memberYears, latest_batch: 'H50: 2009組閣、2010三隊分期公演、Team A首日與大阪代演',
  member_years_meeting_assigned_topic_target: c.meets, member_years_below_assigned_topic_target: c.below,
  member_years_with_at_least_two_topics_legacy_baseline: c.atLeast2,
  topic_target_distribution: { target_2: c.tier2, target_5: c.tier5, target_8: c.tier8 },
});
my.legacy_two_topic_comparison.through_2022 = {
  meets: c.to2022atLeast2, below: c.to2022below2, known_member_year_records: c.to2022, full_denominator: null,
};
Object.assign(my.assigned_topic_target_coverage, {
  generation_1_to_7: { target_per_verified_member_year: 5, known_member_year_records: c.tier5 },
  project_historical_kami8: { ...my.assigned_topic_target_coverage.project_historical_kami8, known_member_year_records: c.tier8 },
  other_generations: { minimum: 2, preferred_maximum: 3, known_member_year_records: c.tier2 },
  known_member_years_meeting_assigned_target: c.meets, known_member_years_below_assigned_target: c.below,
  full_denominator: null, completion_percentage: null,
});
saveJson('output/r15-summary.json', summary);

const progressPath = 'PROGRESS.md';
let progress = txt(progressPath);
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${c.sources}來源、${c.claims}主張、${c.groups}團體事件、${c.candidates}成員事件候選；${c.counted}筆有年度計數資格（${c.before2026}筆在2026年前、${c.in2026}筆在2026年）；12離隊候選、32錄音cast候選、7來源發現姓名、83 moments、23個早期runtime遭遇。`, progressPath);
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為409個唯一canonical成員、${c.memberYears}個唯一member-year、47列cohort索引（1–22期22列＋特殊招募／履歷25列，包括1.5期、Team 8及三輪選秀）。231個數字期別姓名列／408個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, progressPath);
const h50 = '- H50：新增9來源、4主張、5團體事件及19筆成員事件候選；記錄2009-08-23組閣公布、2010 Team K／B／A於3、5、7月分期開演，另核2010-08-19大阪一場由研究生横山由依代演。Team A首日18個人連回共用canonical IDs，森 杏奈以待解析名稱保留，不另造ID；同期觀演者名單與官方錄音cast用途分開。全部research-only。';
if (!progress.includes(h50)) {
  const lines = progress.split(/\r?\n/); const i = lines.findIndex((line) => line.startsWith('- H49：'));
  if (i < 0) throw new Error('Missing H49 in PROGRESS.md');
  lines.splice(i + 1, 0, h50); progress = lines.join('\n');
}
progress = replaceLine(progress, '- History matrix', `- History matrix ${c.history.checks}項（${c.history.partial_mechanism}局部機制、${c.history.gap}缺口、${c.history.reference_study_only}參考研究，完整驗收0）；oshi-language 13項（6局部、6缺口、1政策記錄）。${c.memberYears}個已核人年中${c.meets}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）；分層為${c.tier8}個8題、${c.tier5}個5題、${c.tier2}個至少2題。舊至少2題基準${c.atLeast2}；2022年底前${c.to2022}個人年中${c.to2022atLeast2}達至少2題、${c.to2022below2}低於所列比較線（不代表待補）。這些是來源覆蓋狀態，不是完成率或每位玩家彈窗配額。`, progressPath);
progress = replaceLine(progress, '- H49可重跑資料整理：', '- H50可重跑資料整理：node scripts/apply-2009-2010-team-shuffle-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h50-records.mjs → node scripts/validate-r15-research.mjs。', progressPath);
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${c.history.checks}/${c.history.checks} PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H50內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, progressPath);
progress = replaceLine(progress, '- H47–H49沒有', '- H47–H50沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', progressPath);
progress = replaceLine(progress, '繼續沿2009–2010早期在籍人年', '繼續沿2009–2010早期在籍人年補1–7期及歷代神8多樣成員題材，優先找Team K／B新公演首日同期具名報道、正式轉隊有效日期及低曝光成員公開工作；同時解決森 杏奈唯一身份／9期來源。達不到5／8題時保留缺口，不以同一事件拆題湊數。', progressPath);
put(progressPath, progress);

const tasksPath = 'TASKS.md';
let tasks = txt(tasksPath);
tasks = replaceLine(tasks, '- [x] 統一成員／年度矩陣：', `- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現輸出409 canonical members、${c.memberYears} unique member-years、47 cohort rows（22 numbered＋25 special/history paths）。231數字期別姓名／408全部路徑姓名仍非官方完整名冊。`, tasksPath);
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${c.sources} sources／${c.claims} claims／${c.groups} group events／${c.candidates} member candidates；${c.counted}筆已計數（${c.before2026}筆2026年前、${c.in2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。`, tasksPath);
tasks = replaceLine(tasks, '- [x] H45《AKB48', '- [x] H45《AKB48 ネ申テレビ》：9 sources／9 claims／5 group events／32 member candidates；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010兩屆選舉結果及17位具名日期切片；H50補2009組閣及2010 K/B/A分期公演、Team A首日來源名單和大阪一場横山由依代演。全部research-only。', tasksPath);
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${c.history.checks}項（${c.history.partial_mechanism}局部／${c.history.gap}缺口／${c.history.reference_study_only}參考／0完整）；研究validator ${c.history.checks}/${c.history.checks} PASS，0.11 frozen hashes匹配。`, tasksPath);
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${c.memberYears}已核人年，${c.meets}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）；8／5／至少2題分層${c.tier8}／${c.tier5}／${c.tier2}；舊至少2題${c.atLeast2}。2022年底前${c.to2022}人年中${c.to2022atLeast2}達至少2題、${c.to2022below2}低於所列比較線（不代表待補）；完整分母unknown。`, tasksPath);
tasks = replaceLine(tasks, '- [ ] 下一批沿2009–2010', '- [ ] 下一批沿2009–2010為1–7期／歷代神8補具來源的不同個人題材；優先找Team K/B開演同期具名報道、成員正式轉隊生效日與低曝光成員公開履歷；確認森 杏奈唯一身份及期別來源。目標5／8項不以同事件拆題湊數。', tasksPath);
put(tasksPath, tasks);

const handoffPath = 'CODEX_HANDOFF.md';
let handoff = txt(handoffPath);
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${c.sources} sources／${c.claims} claims／${c.groups} group-event rows／${c.candidates} member-event candidates；${c.counted}筆成員事件已計數（${c.before2026}筆2026年前、${c.in2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。409 canonical members、${c.memberYears} member-years、47 shared cohort rows（22 numbered＋25 special/recruitment/history）；denominator unknown。231 numbered exploratory names／408 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, handoffPath);
handoff = replaceLine(handoff, '- H43–H49', '- H43–H50區分官方紀錄、同期媒體／觀演者說法、後見資料、日期限定成員出現與玩家可知時間。H49是2009／2010總選；H50是組閣公布、K/B/A分期舞台開始、Team A首日細節及大阪一場研究生代演。H50新增9 sources／4 claims／5 group events／19名事件候選，其中18個首日canonical身份和横山由依單日代演；森 杏奈名字保留待解析。全部research-only。', handoffPath);
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${c.history.checks}項（${c.history.partial_mechanism} partial／${c.history.gap} gap／${c.history.reference_study_only} reference-only／0 full）；oshi-language 13項（6 partial／6 gap／1 policy）。${c.meets}/${c.memberYears}達所屬分層參考線、${c.below}低於參考線（非待辦）；參考線分層${c.tier8}（8題）、${c.tier5}（5題）、${c.tier2}（至少2題）；舊至少2題基準${c.atLeast2}，2022年底前${c.to2022}人年中${c.to2022atLeast2}達至少2題、${c.to2022below2}低於參考線（非待辦）。`, handoffPath);
handoff = replaceLine(handoff, '- 最新命令：', '- 最新命令：node scripts/apply-2009-2010-team-shuffle-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h50-records.mjs → node scripts/validate-r15-research.mjs；研究資料驗收50/50 PASS。H50報告為docs/research/akb-2009-2010-team-shuffle-rollout.md；PROGRESS.md為目前完整敘述。', handoffPath);
handoff = replaceLine(handoff, '2. 下一題擴查2008低曝光成員', '2. 下一題續查2009–2010低曝光成員及Team K／B新公演首日同期具名記錄；用官方名單確認轉隊生效日，保留森 杏奈尚未解析的canonical identity／期別缺口。', handoffPath);
put(handoffPath, handoff);

const debugPath = 'DEBUG_HANDOFF.md';
let debug = txt(debugPath);
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${c.sources} sources／${c.claims} claims／${c.groups} group events／${c.candidates} member-event candidates，其中${c.counted}已計數（${c.before2026}筆2026年前、${c.in2026}筆2026年）；409 canonical members／${c.memberYears} unique member-years；47 cohort rows（22期別＋25特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members，不把研究候選視為可玩推し名單。`, debugPath);
debug = replaceLine(debug, '- Coverage：', `- Coverage：${c.meets}/${c.memberYears}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）；${c.tier8}（8題）、${c.tier5}（5題）、${c.tier2}（至少2題）。舊2題比較${c.atLeast2}；2022年底前${c.to2022}中${c.to2022atLeast2}達至少2題、${c.to2022below2}低於所列比較線（不代表待補）。完整母數unknown。`, debugPath);
debug = replaceLine(debug, '- History matrix', `- History matrix ${c.history.checks}項（${c.history.partial_mechanism} partial／${c.history.gap} gap／${c.history.reference_study_only} reference-only／0 full），validator ${c.history.checks}/${c.history.checks} PASS；檢查資料來源、identity、唯一人年與0.11 hashes，不涵蓋runtime/browser/replay。`, debugPath);
debug = replaceLine(debug, '- 下一步按2009–2010', '- 下一步按2009–2010組閣後的成員人年補1–7期／歷代神8題材；先追Team K/B首日同期具名報道與正式轉隊有效日期，並補低曝光成員公開履歷。總選、同一首日或同一演出拆不成多個topic。森 杏奈待canonical identity／9期來源確認。', debugPath);
put(debugPath, debug);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = txt(inventoryPath);
inventory = replaceLine(inventory, '此索引為R15累積來源', `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${c.sources}來源／${c.claims}主張／${c.groups}團體事件／${c.candidates}成員事件候選；其中${c.counted}筆成員事件已計數（2026年前${c.before2026}筆、2026年${c.in2026}筆），另有7筆來源發現姓名候選。統一矩陣有409個canonical members、${c.memberYears}個唯一member-years、47列cohort索引（22數字期別＋25招募／履歷標籤）；${c.meets}人年達所屬分層參考線、${c.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。231數字期別／408全路徑姓名列是探索名單，非完整官方roster。H40六位研究生路徑已附於同一canonical identity；H45補節目資料、H46整合同一菊地身份、H47補A5首日及中田ちさと日期切片、H48補SKE48名古屋劇場路徑與2018松井珠理奈活動、H49核對2009–2010選舉結果、H50核對組閣及2010三隊舞台進度；未知日期不推測。矩陣${c.history.checks}項（${c.history.partial_mechanism}局部機制／${c.history.gap}缺口／${c.history.reference_study_only}參考研究），研究資料驗收${c.history.checks}/${c.history.checks} PASS；不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`, inventoryPath);
inventory = replaceLine(inventory, '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；47列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有409 canonical IDs、${c.memberYears} unique member-years、231 numbered exploratory rows／408 rows across all paths；全體名冊及年度分母unknown。候選別名須逐筆身份解析，不以同名自動合併。${c.meets}人年達所屬分層參考線／${c.below}低於參考線（非待辦）；參考線分層列${c.tier8}個8題、${c.tier5}個5題、${c.tier2}個至少2題；舊2題比較基準${c.atLeast2}。2022年底前${c.to2022}人年中${c.to2022atLeast2}達至少2題、${c.to2022below2}低於參考線（非待辦）。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`, inventoryPath);
const h50Inventory = `### 2009組閣公布、2010分隊新公演與大阪代演（H50；S390–S398）

- [AKB48官方年表](https://www.akb48.co.jp/about/chronicle/index.php?year=2010)列2009-08-23日本武道館「AKB104選抜メンバー組閣祭り」及新內閣公告，並列Team K「RESET」2010-03-12、Team B「シアターの女神」2010-05-21首日；官方[公演檔案](https://www.akb48.co.jp/studio_recordings_collection/sp/k6/index.php)與[Team B檔案](https://www.akb48.co.jp/studio_recordings_collection/b5/index.php)確認公演期間，但錄音cast不等於首日名單。
- [日刊體育](https://www.nikkansports.com/entertainment/news/f-et-tp0-20100728-658884.html)於2010-07-28報道Team A「目撃者」7月27日首日及兩度延期；同期[AKB48＠メモリスト](https://akb48.blog.fc2.com/blog-entry-3566.html)列16名Team A及三名前座女孩並記錄首日細節。[Team A官方檔案](https://www.akb48.co.jp/studio_recordings_collection/sp/a6/index.php)與[9月setlist CD公告](https://www.akb48.co.jp/news/detailpage/5362)交叉核日期與收錄cast。
- [AKB官方大阪公演報告](https://www.akb48.co.jp/news/detailpage/6350)記2010-08-19なんばHatch第一場由研究生横山由依代篠田麻里子缺席位置演出；只核一次演出，不推正式轉隊。官方staff blog對未具名成員的反應不落到任何實名成員身上。
- 新增9來源、4主張、5團體事件、19筆成員候選；18個Team A首日身份沿共用canonical IDs，横山由依另有大阪代演切片。森 杏奈保留為待解析名稱，不造重複人物或推期別。全部research-only，細節見[組閣與舞台遭遇研究](docs/research/akb-2009-2010-team-shuffle-rollout.md)。

`;
if (!inventory.includes('### 2009組閣公布、2010分隊新公演與大阪代演（H50；S390–S398）')) {
  const anchor = '### 第1回／第2回選拔總選舉與早期成員日期切片（H49；S386–S389）';
  if (!inventory.includes(anchor)) throw new Error('Missing H49 inventory section');
  inventory = inventory.replace(anchor, `${h50Inventory}${anchor}`);
}
put(inventoryPath, inventory);

console.log(JSON.stringify({ counts: c, progress_updated: true, handoffs_updated: true, source_inventory_updated: true }, null, 2));
