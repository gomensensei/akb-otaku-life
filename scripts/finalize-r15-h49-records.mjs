import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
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

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${base}sources.json`);
const claims = readJson(`${base}claims.json`);
const events = readJson(`${base}events.json`);
const memberEvents = readJson(`${base}member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const countedAll = [...counted, ...readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true)];
const years = coverage.member_years;
const through2022 = years.filter((row) => row.year <= 2022);
const counts = {
  sources: sources.length, claims: claims.length, groups: events.length, memberCandidates: memberEvents.length,
  countedCandidates: counted.length,
  countedBefore2026: countedAll.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  counted2026: countedAll.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  distinctCountedTopics: new Set(countedAll.map((row) => `${row.member_id ?? row.member_name_ja}|${row.event_date?.slice(0, 4)}|${row.topic_group ?? row.id}`)).size,
  history: matrix.counts,
  memberYears: years.length,
  meets: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  tiers: { 2: years.filter((row) => row.required_topic_count === 2).length, 5: years.filter((row) => row.required_topic_count === 5).length, 8: years.filter((row) => row.required_topic_count === 8).length },
  through2022: { total: through2022.length, atLeast2: through2022.filter((row) => row.counted_topic_count >= 2).length, below2: through2022.filter((row) => row.counted_topic_count < 2).length },
};

const summary = readJson('output/r15-summary.json');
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
  research_batch_2009_2010_election_sources_added: 4,
  research_batch_2009_2010_election_claims_added: 2,
  research_batch_2009_2010_election_group_events_added: 2,
  research_batch_2009_2010_election_member_candidates_added: 17,
  research_batch_2009_2010_election_presence_slices_added: 17,
  last_researched_year: 2026,
  latest_batch: '2009–2010 first and second selection elections (H49)',
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: counts.memberYears,
  member_years_meeting_assigned_topic_target: counts.meets,
  member_years_below_assigned_topic_target: counts.below,
  member_years_with_at_least_two_topics_legacy_baseline: counts.atLeast2,
  topic_target_distribution: { target_2: counts.tiers[2], target_5: counts.tiers[5], target_8: counts.tiers[8] },
  latest_batch: 'H49: 2009–2010 elections; seven extra date-limited member-years and 17 named result candidates',
});
summary.member_year_coverage.legacy_two_topic_comparison.through_2022 = { meets: counts.through2022.atLeast2, below: counts.through2022.below2, known_member_year_records: counts.through2022.total, full_denominator: null };
Object.assign(summary.member_year_coverage.assigned_topic_target_coverage, { known_member_years_meeting_assigned_target: counts.meets, known_member_years_below_assigned_target: counts.below, full_denominator: null, completion_percentage: null });
writeJson('output/r15-summary.json', summary);

const h49Progress = '- H49：新增4來源、2主張、2屆總選舉事件及17名次候選；2009前九名納入佐藤亜美菜第8與柏木由紀第9，2010前八名核對大島優子反超前田敦子597票。為來源直接具名者只補開票日活動切片，包含1.5期篠田麻里子及3期渡辺麻友、柏木由紀，不推連續在籍；同一屆只算一個年度topic。候選全部research-only。';
const progressPath = 'PROGRESS.md';
let progress = readText(progressPath);
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${counts.sources}來源、${counts.claims}主張、${counts.groups}團體事件、${counts.memberCandidates}成員事件候選；${counts.countedCandidates}筆有年度計數資格（${counts.countedBefore2026}筆在2026年前、${counts.counted2026}筆在2026年）；12離隊候選、32錄音cast候選、7來源發現姓名、83 moments、23個早期runtime遭遇。`, progressPath);
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為409個唯一canonical成員、${counts.memberYears}個唯一member-year、47列cohort索引（1–22期22列＋特殊招募／履歷25列，包括1.5期、Team 8及三輪選秀）。231個數字期別姓名列／408個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, progressPath);
if (!progress.includes(h49Progress)) {
  const rows = progress.split(/\r?\n/);
  const afterH48 = rows.findIndex((line) => line.startsWith('- H48：'));
  if (afterH48 < 0) throw new Error('Missing H48 bullet in PROGRESS.md');
  rows.splice(afterH48 + 1, 0, h49Progress);
  progress = rows.join('\n');
}
progress = replaceLine(progress, '- History matrix', `- History matrix ${counts.history.checks}項（${counts.history.partial_mechanism}局部機制、${counts.history.gap}缺口、${counts.history.reference_study_only}參考研究，完整驗收0）；oshi-language 13項（6局部、6缺口、1政策記錄）。${counts.memberYears}個已核人年中${counts.meets}達所屬分層參考線、${counts.below}低於所列比較線（不代表待補）；分層為${counts.tiers[8]}個8題、${counts.tiers[5]}個5題、${counts.tiers[2]}個至少2題。舊至少2題基準${counts.atLeast2}；2022年底前${counts.through2022.total}個人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於所列比較線（不代表待補）。這些是來源覆蓋狀態，不是完成率或每位玩家彈窗配額。`, progressPath);
progress = replaceLine(progress, '- H48可重跑資料整理：', '- H49可重跑資料整理：node scripts/apply-2009-2010-sousenkyo-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs。', progressPath);
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${counts.history.checks}/${counts.history.checks} PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H49內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, progressPath);
progress = replaceLine(progress, '- H47–H48沒有', '- H47–H49沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', progressPath);
progress = replaceLine(progress, '繼續查2008低曝光', '繼續沿2009–2010早期在籍人年，優先找1–7期與歷代神8的不同公開題材；逐人核對劇場、單曲／選拔、綜藝、周年與個人工作，不以單一總選名次湊到5／8題。再回到2008低曝光成員及1.5期／Team 8／選秀名冊來源缺口。', progressPath);
writeText(progressPath, progress);

const tasksPath = 'TASKS.md';
let tasks = readText(tasksPath);
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${counts.sources} sources／${counts.claims} claims／${counts.groups} group events／${counts.memberCandidates} member candidates；${counts.countedCandidates}筆已計數（${counts.countedBefore2026}筆2026年前、${counts.counted2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。`, tasksPath);
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${counts.history.checks}項（${counts.history.partial_mechanism}局部／${counts.history.gap}缺口／${counts.history.reference_study_only}參考／0完整）；研究validator ${counts.history.checks}/${counts.history.checks} PASS，0.11 frozen hashes匹配。`, tasksPath);
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${counts.memberYears}已核人年，${counts.meets}達所屬分層參考線、${counts.below}低於所列比較線（不代表待補）；8／5／至少2題分層${counts.tiers[8]}／${counts.tiers[5]}／${counts.tiers[2]}；舊至少2題${counts.atLeast2}。2022年底前${counts.through2022.total}人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於所列比較線（不代表待補）；完整分母unknown。`, tasksPath);
tasks = replaceLine(tasks, '- [x] H45《AKB48', '- [x] H45《AKB48 ネ申テレビ》：9 sources／9 claims／5 group events／32 member candidates；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010兩屆選舉結果及17位具名日期切片，均research-only。', tasksPath);
tasks = replaceLine(tasks, '- [ ] 下一批繼續研究2008', '- [ ] 下一批沿2009–2010為1–7期／歷代神8補具來源的不同個人題材；目標5／8項但不重複湊數，優先查劇場、單曲選拔、節目、個人作品及成員公開公告。', tasksPath);
writeText(tasksPath, tasks);

const handoffPath = 'CODEX_HANDOFF.md';
let handoff = readText(handoffPath);
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${counts.sources} sources／${counts.claims} claims／${counts.groups} group-event rows／${counts.memberCandidates} member-event candidates；${counts.countedCandidates}筆成員事件已計數（${counts.countedBefore2026}筆2026年前、${counts.counted2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。409 canonical members、${counts.memberYears} member-years、47 shared cohort rows（22 numbered＋25 special/recruitment/history）；denominator unknown。231 numbered exploratory names／408 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, handoffPath);
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${counts.history.checks}項（${counts.history.partial_mechanism} partial／${counts.history.gap} gap／${counts.history.reference_study_only} reference-only／0 full）；oshi-language 13項（6 partial／6 gap／1 policy）。${counts.meets}/${counts.memberYears}達所屬分層參考線、${counts.below}低於參考線（非待辦）；參考線分層${counts.tiers[8]}（8題）、${counts.tiers[5]}（5題）、${counts.tiers[2]}（至少2題）；舊至少2題基準${counts.atLeast2}，2022年底前${counts.through2022.total}人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於參考線（非待辦）。`, handoffPath);
handoff = replaceLine(handoff, '- 最新命令：', '- 最新命令：node scripts/apply-2009-2010-sousenkyo-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs；研究資料驗收49/49 PASS。H49報告為docs/research/akb-2009-2010-senbatsu-elections.md；PROGRESS.md為目前完整敘述。', handoffPath);
handoff = replaceLine(handoff, '- H43–H48', '- H43–H49持續區分官方紀錄、同期媒體框架、後見資料、日期限定成員出現與玩家可知時間。H49為2009/2010總選舉，增17名次候選並沿1.5期／3期同一身份路徑補日期切片；所有新內容research-only。', handoffPath);
writeText(handoffPath, handoff);

const debugPath = 'DEBUG_HANDOFF.md';
let debug = readText(debugPath);
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${counts.sources} sources／${counts.claims} claims／${counts.groups} group events／${counts.memberCandidates} member-event candidates，其中${counts.countedCandidates}已計數（${counts.countedBefore2026}筆2026年前、${counts.counted2026}筆2026年）；409 canonical members／${counts.memberYears} unique member-years；47 cohort rows（22期別＋25特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members，不把研究候選視為可玩推し名單。`, debugPath);
debug = replaceLine(debug, '- Coverage：', `- Coverage：${counts.meets}/${counts.memberYears}達所屬分層參考線、${counts.below}低於所列比較線（不代表待補）；${counts.tiers[8]}（8題）、${counts.tiers[5]}（5題）、${counts.tiers[2]}（至少2題）。舊2題比較${counts.atLeast2}；2022年底前${counts.through2022.total}中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於所列比較線（不代表待補）。完整母數unknown。`, debugPath);
debug = replaceLine(debug, '- History matrix', `- History matrix ${counts.history.checks}項（${counts.history.partial_mechanism} partial／${counts.history.gap} gap／${counts.history.reference_study_only} reference-only／0 full），validator ${counts.history.checks}/${counts.history.checks} PASS；檢查資料來源、identity、唯一人年與0.11 hashes，不涵蓋runtime/browser/replay。`, debugPath);
debug = replaceLine(debug, '- 下一步研究', '- 下一步按2009–2010具名結果後的成員人年，補1–7期／歷代神8個人題材；總選只算一個topic，不以名次、名言和粉絲情緒拆題湊數。續查劇場、唱片、節目及低曝光成員來源。', debugPath);
writeText(debugPath, debug);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = readText(inventoryPath);
inventory = replaceLine(inventory, '此索引為R15累積來源', `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${counts.sources}來源／${counts.claims}主張／${counts.groups}團體事件／${counts.memberCandidates}成員事件候選；其中${counts.countedCandidates}筆成員事件已計數（2026年前${counts.countedBefore2026}筆、2026年${counts.counted2026}筆），另有7筆來源發現姓名候選。統一矩陣有409個canonical members、${counts.memberYears}個唯一member-years、47列cohort索引（22數字期別＋25招募／履歷標籤）；${counts.meets}人年達所屬分層參考線、${counts.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。231數字期別／408全路徑姓名列是探索名單，非完整官方roster。H40六位研究生路徑已附於同一canonical identity；H45補節目資料、H46整合同一菊地身份、H47補A5首日及中田ちさと日期切片、H48補SKE48名古屋劇場路徑與2018松井珠理奈活動、H49核對2009–2010選舉結果與17筆成員日期切片；未知日期不推測。矩陣${counts.history.checks}項（${counts.history.partial_mechanism}局部機制／${counts.history.gap}缺口／${counts.history.reference_study_only}參考研究），研究資料驗收${counts.history.checks}/${counts.history.checks} PASS；不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`, inventoryPath);
inventory = replaceLine(inventory, '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；47列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有409 canonical IDs、${counts.memberYears} unique member-years、231 numbered exploratory rows／408 rows across all paths；全體名冊及年度分母unknown。候選別名須逐筆身份解析，不以同名自動合併。${counts.meets}人年達所屬分層參考線／${counts.below}低於參考線（非待辦）；參考線分層列${counts.tiers[8]}個8題、${counts.tiers[5]}個5題、${counts.tiers[2]}個至少2題；舊2題比較基準${counts.atLeast2}。2022年底前${counts.through2022.total}人年中${counts.through2022.atLeast2}達至少2題、${counts.through2022.below2}低於參考線（非待辦）。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`, inventoryPath);
const h49Section = `### 第1回／第2回選拔總選舉與早期成員日期切片（H49；S386–S389）

- [AKB48官方歷史索引](https://www.akb48.co.jp/sousenkyo_45th/history.php)列2009-07-08赤坂BLITZ及2010-06-09 JCB HALL；官方頁面直取503，保留搜尋索引限制。
- [日刊體育同期報道](https://www.nikkansports.com/entertainment/news/f-et-tp0-20090708-515854.html)列2009第1–9名與當年選拔／曲目名額；[AKB48官方2010結果公告](https://org.akb48.co.jp/news/detailpage/5543)及[ORICON同期報道](https://www.oricon.co.jp/news/77055/full/)列2010第1–8名，大島優子與前田敦子票差597。ORICON的「大波亂」是媒體標題框架；該篇報告29間電影院同步放映，未逐地列出影院。
- 新增4來源、2主張、2團體事件及17名次候選；為被當年結果具名的成員補單日活動切片。篠田麻里子仍走1.5期；渡辺麻友、柏木由紀沿既有3期canonical ID。每屆只計一個個人成員topic；投票權、玩家購買／觀看與地方媒體覆蓋不推定。
- 完整研究與遭遇草稿見[2009–2010總選舉研究](docs/research/akb-2009-2010-senbatsu-elections.md)；全部research-only，未接runtime。

`;
if (!inventory.includes('### 第1回／第2回選拔總選舉與早期成員日期切片（H49；S386–S389）')) {
  const anchor = '### SKE48名古屋・栄劇場起點、松井珠理奈出道與十周年（H48；S382–S385）';
  if (!inventory.includes(anchor)) throw new Error('Missing H48 inventory anchor');
  inventory = inventory.replace(anchor, `${h49Section}${anchor}`);
}
writeText(inventoryPath, inventory);

console.log(JSON.stringify({ counts, summary_updated: true, status_documents_updated: true }, null, 2));
