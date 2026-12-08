import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(text, prefixes, replacement, path) {
  const choices = Array.isArray(prefixes) ? prefixes : [prefixes];
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => choices.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing ${choices.join(' or ')} in ${path}`);
  lines[index] = replacement;
  return lines.join('\n');
}

const base = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${base}/sources.json`);
const claims = readJson(`${base}/claims.json`);
const events = readJson(`${base}/events.json`);
const memberEvents = readJson(`${base}/member-events.json`);
const discoveries = readJson(`${base}/member-discoveries.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const legacy = readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true);
const allCounted = [...counted, ...legacy];
const years = coverage.member_years;
const through2022 = years.filter((row) => row.year <= 2022);
const count = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: memberEvents.length,
  counted: counted.length,
  countedBefore2026: allCounted.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  counted2026: allCounted.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  discoveries: discoveries.length, members: coverage.members.length, memberYears: years.length,
  meets: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  tier2: years.filter((row) => row.required_topic_count === 2).length,
  tier5: years.filter((row) => row.required_topic_count === 5).length,
  tier8: years.filter((row) => row.required_topic_count === 8).length,
  through2022: through2022.length,
  through2022AtLeast2: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below2: through2022.filter((row) => row.counted_topic_count < 2).length,
  history: matrix.counts,
};

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: count.sources, claim_count: count.claims, early_group_event_research_rows: count.events,
  early_member_event_candidates: count.candidates, early_member_event_candidates_counted: count.counted,
  source_discovered_member_candidates: count.discoveries,
  history_matrix_checks: count.history.checks, history_matrix_partial: count.history.partial_mechanism,
  history_matrix_gap: count.history.gap,
  latest_batch: 'H58: 2010 first janken tournament, announced cinema relays, and Chance no Junban release/chart',
  research_batch_2010_janken_sources_added: 4,
  research_batch_2010_janken_claims_added: 3,
  research_batch_2010_janken_group_events_added: 3,
  research_batch_2010_janken_member_candidates_added: 3,
  research_batch_2010_janken_member_topics_counted: 3,
  member_years_verified: count.memberYears,
  member_years_meeting_assigned_topic_target: count.meets,
  member_years_below_assigned_topic_target: count.below,
  member_years_at_least_two_topics: count.atLeast2,
  member_years_through_2022: count.through2022,
  member_years_through_2022_at_least_two_topics: count.through2022AtLeast2,
  member_years_through_2022_below_two_topics: count.through2022Below2,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H58: one shared janken topic for three named results; 石田晴香 gains date-specific 2010 presence only',
  canonical_members: count.members, known_verified_member_year_records: count.memberYears,
  member_years_meeting_assigned_topic_target: count.meets, member_years_below_assigned_topic_target: count.below,
  member_years_with_at_least_two_topics_legacy_baseline: count.atLeast2,
  topic_target_distribution: { target_2: count.tier2, target_5: count.tier5, target_8: count.tier8 },
  full_denominator: null, completion_percentage: null,
  legacy_two_topic_comparison: {
    meets: count.atLeast2,
    below: count.memberYears - count.atLeast2,
    known_member_year_records: count.memberYears,
    full_denominator: null,
    through_2022: {
      meets: count.through2022AtLeast2,
      below: count.through2022Below2,
      known_member_year_records: count.through2022,
      full_denominator: null,
    },
  },
});
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

const marker = '### 2010年第1回選拔猜拳大會：影院中繼、結果與「チャンスの順番」（H58；S413–S416）';
const h58Progress = `- H58：新增4來源、3主張、3筆團體事件、3筆具名成員事件及1項驗收。同期報道列內田眞由美冠軍／首次選拔Center、石田晴香第二、小嶋陽菜第三；官方預告影院17:30生／19:00同日追っかけ、29館42銀幕及2,400円，但場館細節未取得。12月8日發售與ORICON首週59.7萬、週榜首位另作後續回響。三人共用一個topic；石田只新增2010-09-21日期presence，正式入籍與連續區間未知。全部research-only。`;
let progress = readText('PROGRESS.md');
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${count.sources}來源、${count.claims}主張、${count.events}團體事件、${count.candidates}成員事件候選；${count.counted}筆有年度計數資格（${count.countedBefore2026}筆在2026年前、${count.counted2026}筆在2026年）；12離隊候選、32錄音cast候選、${count.discoveries}來源發現姓名、83 moments、23個早期runtime遭遇。`, 'PROGRESS.md');
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為${count.members}個唯一canonical成員、${count.memberYears}個唯一member-year、${coverage.cohorts.length}列cohort索引（1–22期22列＋特殊招募／履歷${coverage.cohorts.length - 22}列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／${coverage.counts.exploratory_all_member_cohort_name_rows}個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, 'PROGRESS.md');
progress = replaceLine(progress, '- History matrix ', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部機制、${count.history.gap}缺口、${count.history.reference_study_only}參考研究，完整驗收${count.history.fully_verified_contracts ?? 0}）；oshi-language 13項（6局部、6缺口、1政策記錄）。${count.memberYears}個已核人年中${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；分層為${count.tier8}個8題、${count.tier5}個5題、${count.tier2}個至少2題。舊至少2題基準${count.atLeast2}；2022年底前${count.through2022}個人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）。這些是來源覆蓋狀態，不是完成率或每位玩家彈窗配額。`, 'PROGRESS.md');
if (!progress.split(/\r?\n/).includes(h58Progress)) {
  const lines = progress.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- H57：'));
  if (index < 0) throw new Error('Missing H57 progress record');
  lines.splice(index, 0, h58Progress);
  progress = lines.join('\n');
}
progress = replaceLine(progress, ['- H58可重跑資料整理：', '- H57可重跑資料整理：', '- H56可重跑資料整理：'], '- H58可重跑資料整理：node scripts/apply-2010-janken-cinema-h58.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h58-records.mjs → node scripts/validate-r15-research.mjs。H58把三位具名賽果合併為一個topic，新增一個來源支持的人年。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${count.history.checks}/${count.history.checks} 待本批驗收**；驗收範圍只核研究資料、身份與人年鍵、分層目標、H43–H58來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H58沒有', '- H47–H57沒有', '- H47–H56沒有'], '- H47–H58沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay。不要把research-only資料當已接入玩法。', 'PROGRESS.md');
progress = replaceLine(progress, ['下一步優先擴查2010成員年度題材', '下一步優先補2010年同期', '下一步續查LiveSpire舊詳情頁', '下一步續核2010總選完整投票資格'], '下一步優先擴查2010成員年度題材的電視／雜誌／劇場等不同來源，並續查LiveSpire場館票務；不以同一賽事拆出重複topic。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member candidates；${count.counted}筆已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。H58新增4 sources、3 claims、3 group events及3個共用topic下的具名結果。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 統一成員／年度矩陣', `- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現輸出${count.members} canonical members、${count.memberYears} unique member-years、${coverage.cohorts.length} cohort rows（22 numbered＋${coverage.cohorts.length - 22} special/history paths）。${coverage.counts.exploratory_numbered_cohort_name_rows}數字期別姓名／${coverage.counts.exploratory_all_member_cohort_name_rows}全部路徑姓名仍非官方完整名冊。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45', '- [x] H45《AKB48 ネ申テレビ》：9來源／9主張／5團體事件／32成員候選；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010選舉結果及17位具名日期切片；H50補組閣及2010隊伍公演；H51新增RESET首日具名名單並區分後來錄音cast；H52新增Team B首演局部名單和被歸因的紙飛機回憶；H53補政見放送格式；H54–H55補新聞連載及アピールコメント；H56補2010投票serial、兩類握手規則及27筆未計數東京排期；H57補開票夜影院直播與會員主場先行抽選；H58補猜拳結果、影院生／追っかけ預告、チャンスの順番發售與ORICON首週榜單，三名成員共用一個topic，完整影院地區資料仍未知。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.fully_verified_contracts ?? 0}完整）；研究validator待本批驗收，0.11 frozen hashes需保持。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${count.memberYears}已核人年，${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；8／5／至少2題分層${count.tier8}／${count.tier5}／${count.tier2}；舊至少2題${count.atLeast2}。2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 擴查2010成員／節目／劇場等非同一活動來源', '- [ ] 續查LiveSpire舊影院名單', '- [ ] 下一批核查2010總選'], '- [ ] 擴查2010成員／節目／劇場等非同一活動來源，保留逐成員逐年缺口；另續查LiveSpire場館票務及2010總選完整投票資格。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${count.sources} sources／${count.claims} claims／${count.events} group-event rows／${count.candidates} member-event candidates；${count.counted}筆成員事件已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。${count.members} canonical members、${count.memberYears} member-years、${coverage.cohorts.length} shared cohort rows（22 numbered＋${coverage.cohorts.length - 22} special/recruitment/history）；denominator unknown。232 numbered exploratory names／${coverage.counts.exploratory_all_member_cohort_name_rows} all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['- H43–H58', '- H43–H57', '- H43–H56'], '- H43–H58保留官方公告、同期媒體、現場報道與玩家接觸的差別。H56–H57分開投票、握手、主場票和影院觀看；H58補第1回猜拳結果、17:30生／19:00追っかけ影院公告、12月單曲與ORICON首週口徑。詳細場館未知；不推玩家可及、出席或購買。石田晴香只新增9月21日單日presence。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism} partial／${count.history.gap} gap／${count.history.reference_study_only} reference-only／${count.history.fully_verified_contracts ?? 0} full）；${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於參考線（非待辦）；參考線分層${count.tier8}（8題）、${count.tier5}（5題）、${count.tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-janken-cinema-h58.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h58-records.mjs → node scripts/validate-r15-research.mjs；研究驗收${count.history.checks}項待最後執行。報告docs/research/akb-2010-janken-tournament-and-cinema-relay.md；3個具名賽果共用1 topic，runtime未接入。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['2. 續擴2010不同成員', '2. 下一題查LiveSpire舊影院場館', '2. 下一題續查LiveSpire舊影院場館'], '2. 續擴2010不同成員／節目／劇場話題，不能拿一項賽事拆成多題灌數；優先核可列入分層研究目標的各人來源。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member-event candidates；${count.counted}已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；${count.members} canonical members／${count.memberYears} unique member-years；${coverage.cohorts.length} cohorts（22期別＋${coverage.cohorts.length - 22}特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.fully_verified_contracts ?? 0}完整），研究驗收待H58 validator；覆蓋${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- Coverage：', `- Coverage：${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；${count.tier8}（8題）、${count.tier5}（5題）、${count.tier2}（至少2題）。舊2題比較${count.atLeast2}；2022年底前${count.through2022}中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）。完整母數unknown。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, ['- 下一步：擴查2010成員年度題材', '- 下一步查LiveSpire舊頁', '- 下一步續查LiveSpire'], '- 下一步：擴查2010成員年度題材中的節目／媒體／劇場等不同事實，並補影院場館原始票務來源；不要把同一賽果拆成重複topic。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const summaryLine = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${count.sources}來源／${count.claims}主張／${count.events}團體事件／${count.candidates}成員事件候選；其中${count.counted}筆成員事件已計數（2026年前${count.countedBefore2026}筆、2026年${count.counted2026}筆），另有${count.discoveries}筆來源發現姓名候選。統一矩陣有${count.members}個canonical members、${count.memberYears}個唯一member-years、${coverage.cohorts.length}列cohort索引（22數字期別＋${coverage.cohorts.length - 22}招募／履歷標籤）；${count.meets}人年達所屬分層參考線、${count.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／${coverage.counts.exploratory_all_member_cohort_name_rows}全路徑姓名列是探索名單，非完整官方roster。H56–H58補2010投票／握手分流、開票夜觀看路徑、猜拳大會結果與生／追っかけ影院預告；影院場館仍未核，首週銷量保留ORICON口徑。矩陣${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考研究／${count.history.fully_verified_contracts ?? 0}完整）；H58研究驗收待執行，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', summaryLine, 'SOURCE_INVENTORY.md');
if (!inventory.includes(marker)) {
  const priorHeading = '### 2010總選開票夜：JCBホール會員抽選與全國電影院同步直播（H57；S411–S412）';
  if (!inventory.includes(priorHeading)) throw new Error('Missing H57 source inventory section');
  const section = `${marker}\n\n- [AKB48官方2010-09-11公告](https://www.akb48.co.jp/news/detailpage/5374)預告9月21日猜拳大會電影院17:30生中繼、19:00同日追っかけ中繼，29間影院／42個銀幕、2,400円含稅，售票預定9月13日開始；LiveSpire場館名單及完成狀況未核。\n- [ORICON同期報道](https://www.oricon.co.jp/news/80264/)記錄51人競逐16個名額，內田眞由美冠軍兼首次選拔Center、石田晴香第二、小嶋陽菜第三。只收入這三個具名結果；三人共用一個賽事topic。\n- 官方唱片目錄列「チャンスの順番」2010-12-08發售；[ORICON 12月14日報道](https://www.oricon.co.jp/news/82953/full/)稱首週59.7萬、週間榜首。保留首週銷量口徑。石田晴香只增2010-09-21單日presence，正式加入日與連續在籍區間未知。詳見[H58研究稿](docs/research/akb-2010-janken-tournament-and-cinema-relay.md)。research-only，runtime未接入。\n\n`;
  inventory = inventory.replace(priorHeading, `${section}${priorHeading}`);
}
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ count, synchronized: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'], validation: 'pending; run validator next' }, null, 2));
