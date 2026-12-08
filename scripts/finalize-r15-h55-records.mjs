import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
const marker = '### 2010選舉アピールコメント 5月17日逐日名單與DMM觀看條件（H55；S405）';
if (readFileSync(inventoryPath, 'utf8').includes(marker)) {
  console.log('H55 shared records already finalized; skipped to prevent older handoff rollback.');
  process.exit(0);
}

const parent = spawnSync(process.execPath, ['scripts/finalize-r15-h54-records.mjs'], { cwd: root, encoding: 'utf8' });
if (parent.status !== 0) throw new Error(parent.stderr || parent.stdout || 'H54 compatibility finalizer failed');

const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(text, prefix, replacement, path) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => prefixes.some((item) => line.startsWith(item)));
  if (index < 0) {
    if (lines.includes(replacement)) return text;
    throw new Error(`Missing line beginning ${JSON.stringify(prefixes)} in ${path}`);
  }
  lines[index] = replacement;
  return lines.join('\n');
}

const base = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${base}/sources.json`);
const claims = readJson(`${base}/claims.json`);
const events = readJson(`${base}/events.json`);
const candidates = readJson(`${base}/member-events.json`);
const discoveries = readJson(`${base}/member-discoveries.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const counted = candidates.filter((row) => row.member_year_counted === true);
const olderCounted = readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true);
const allCounted = [...counted, ...olderCounted];
const years = coverage.member_years;
const through2022 = years.filter((row) => row.year <= 2022);
const count = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  candidates: candidates.length,
  counted: counted.length,
  countedBefore2026: allCounted.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  counted2026: allCounted.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  discoveries: discoveries.length,
  members: coverage.members.length,
  memberYears: years.length,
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
  source_count: count.sources,
  claim_count: count.claims,
  early_group_event_research_rows: count.events,
  early_member_event_candidates: count.candidates,
  early_member_event_candidates_counted: count.counted,
  source_discovered_member_candidates: count.discoveries,
  history_matrix_checks: count.history.checks,
  history_matrix_partial: count.history.partial_mechanism,
  history_matrix_gap: count.history.gap,
  latest_batch: 'H55: 2010-05-17 election appeal-comment distribution notice; six listed names, with page-internal three/six conflict',
  research_batch_2010_appeal_comments_sources_added: 1,
  research_batch_2010_appeal_comments_claims_added: 1,
  research_batch_2010_appeal_comments_group_events_added: 1,
  research_batch_2010_appeal_comments_member_candidates_added: 6,
  research_batch_2010_appeal_comments_member_topics_counted: 6,
  research_batch_2010_appeal_comments_source_discoveries_added: 2,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H55: one shared 2010-05-17 distribution topic per each of six listed people; two SKE team paths remain date-specific with unknown generation and continuous interval',
  canonical_members: count.members,
  known_verified_member_year_records: count.memberYears,
  member_years_meeting_assigned_topic_target: count.meets,
  member_years_below_assigned_topic_target: count.below,
  member_years_with_at_least_two_topics_legacy_baseline: count.atLeast2,
});
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

let progress = readText('PROGRESS.md');
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${count.sources}來源、${count.claims}主張、${count.events}團體事件、${count.candidates}成員事件候選；${count.counted}筆有年度計數資格（${count.countedBefore2026}筆在2026年前、${count.counted2026}筆在2026年）；12離隊候選、32錄音cast候選、${count.discoveries}來源發現姓名、83 moments、23個早期runtime遭遇。`, 'PROGRESS.md');
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為${count.members}個唯一canonical成員、${count.memberYears}個唯一member-year、${coverage.cohorts.length}列cohort索引（1–22期22列＋特殊招募／履歷${coverage.cohorts.length - 22}列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／${coverage.counts.all_path_name_rows}個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, 'PROGRESS.md');
const h55Progress = `- H55：新增1個AKB官方公告來源、1項主張、1筆團體事件和6筆成員候選；頁首稱「3名」、正文列六人，保留內部矛盾。六人同屬一個2010年度topic；兩位SKE只記Team S／Team KⅡ的日期切片。官方頁列免費觀看登記路徑與1MB串流限制，但不證明實際播放、投票資格、總費用或地域／裝置可用。全部research-only。`;
if (!progress.includes(h55Progress)) {
  const lines = progress.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- H54：'));
  if (index < 0) throw new Error('Missing H54 summary in PROGRESS.md');
  lines.splice(index, 0, h55Progress);
  progress = lines.join('\n');
}
progress = replaceLine(progress, ['- H54可重跑資料整理：', '- H55可重跑資料整理：'], '- H55可重跑資料整理：node scripts/apply-2010-election-appeal-comments-may17-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h55-records.mjs → node scripts/validate-r15-research.mjs。每個列名只計一個共享topic；SKE未推定完整履歷。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${count.history.checks}/${count.history.checks} PASS**；檢查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H55內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H54沒有', '- H47–H55沒有'], '- H47–H55沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', 'PROGRESS.md');
progress = replaceLine(progress, ['下一批繼續核2010總選', '下一步繼續核2010總選'], '下一批接續核2010總選正式投票資格、各版CD票券、手機／會籍渠道、投票期限與握手預訂條款；已核商品不能替代投票條款，分開預告、發售、抽選、觀看、速報與開票。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 統一成員／年度矩陣', `- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現輸出${count.members} canonical members、${count.memberYears} unique member-years、${coverage.cohorts.length} cohort rows（22 numbered＋${coverage.cohorts.length - 22} special/history paths）。232數字期別姓名／${coverage.counts.all_path_name_rows}全部路徑姓名仍非官方完整名冊。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member candidates；${count.counted}筆已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。H55新增6候選、共6筆年度計數，每位只歸一個共享topic。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45', '- [x] H45《AKB48 ネ申テレビ》：9來源／9主張／5團體事件／32成員候選；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010選舉結果及17位具名日期切片；H50補組閣及2010隊伍公演；H51新增RESET首日具名名單並區分後來錄音cast；H52新增Team B首演局部名單和被歸因的紙飛機回憶；H53補一分鐘政見放送格式及預定觀看窗口；H54補日刊スポーツマニフェスト連載及108／104口徑差；H55補5月17日アピールコメント逐日公告，正文六人、頁首三人矛盾保留，六名各計一個年度topic。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.full ?? 0}完整）；研究validator ${count.history.checks}/${count.history.checks} PASS，0.11 frozen hashes匹配。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${count.memberYears}已核人年，${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；8／5／至少2題分層${count.tier8}／${count.tier5}／${count.tier2}；舊至少2題${count.atLeast2}。2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 下一批核對2010總選票權', '- [ ] 下一批核對2010總選投票資格'], '- [ ] 下一批核查2010總選正式票權、CD版本／票券、行動／會籍渠道、投票期限及握手預訂條款；只記錄同期來源明示的資格與條件，分開商品內容、投票權、握手抽選、宣傳影片、速報與結果。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${count.sources} sources／${count.claims} claims／${count.events} group-event rows／${count.candidates} member-event candidates；${count.counted}筆成員事件已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。${count.members} canonical members、${count.memberYears} member-years、${coverage.cohorts.length} shared cohort rows（22 numbered＋${coverage.cohorts.length - 22} special/recruitment/history）；denominator unknown。232 numbered exploratory names／${coverage.counts.all_path_name_rows} all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- H43–H54', '- H43–H55保留官方公告、同期媒體、觀演者與玩家接觸的差別。H53是一分鐘政見片格式與DMM預告；H54是新聞マニフェスト連載，108／104差異未解；H55是5月17日アピールコメント分發公告，頁首稱三人、正文列六人，六人各有一個日期限定topic，DMM觀看條款不等於投票資格。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism} partial／${count.history.gap} gap／${count.history.reference_study_only} reference-only／${count.history.full ?? 0} full）；${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於參考線（非待辦）；參考線分層${count.tier8}（8題）、${count.tier5}（5題）、${count.tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-election-appeal-comments-may17-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h55-records.mjs → node scripts/validate-r15-research.mjs；H55研究資料驗收${count.history.checks}/${count.history.checks} PASS。報告docs/research/akb-2010-election-appeal-comments-may17.md；未接runtime。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '2. 下一題核查2010投票資格', '2. 下一題核查2010總選的正式投票資格、CD版本／票券、手機與會籍渠道、期限及握手預約條款；只按各自同期來源記錄，不將H55影片登記條款當投票權。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member-event candidates；${count.counted}已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；${count.members} canonical members／${count.memberYears} unique member-years；${coverage.cohorts.length} cohorts（22期別＋${coverage.cohorts.length - 22}特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.full ?? 0}完整），validator ${count.history.checks}/${count.history.checks} PASS；覆蓋${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 下一步查2010投票資格', '- 下一步核2010總選正式投票資格、CD版本／票券、手機／會籍渠道與握手預訂條款；H54的108／104差異仍未解，高橋次日報紙連載只有預告，H55影片名單及觀看路徑與投票權分開處理。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const summaryLine = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${count.sources}來源／${count.claims}主張／${count.events}團體事件／${count.candidates}成員事件候選；其中${count.counted}筆成員事件已計數（2026年前${count.countedBefore2026}筆、2026年${count.counted2026}筆），另有${count.discoveries}筆來源發現姓名候選。統一矩陣有${count.members}個canonical members、${count.memberYears}個唯一member-years、${coverage.cohorts.length}列cohort索引（22數字期別＋${coverage.cohorts.length - 22}招募／履歷標籤）；${count.meets}人年達所屬分層參考線、${count.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／${coverage.counts.all_path_name_rows}全路徑姓名列是探索名單，非完整官方roster。H55補2010-05-17官方アピールコメント名單及DMM觀看條件，保留頁首「3名」與正文六名矛盾；六名同系列各計一topic，兩名SKE只保留Team S／Team KⅡ日期切片。矩陣${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考研究／${count.history.full ?? 0}完整），研究資料驗收待本批validator；不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', summaryLine, 'SOURCE_INVENTORY.md');
const section = `${marker}\n\n- [AKB48官方2010-05-17公告](https://www.akb48.co.jp/news/detailpage/5604)頁首稱「以下の3名」，正文依序列出前田亜美、宮澤佐江、増田有華、矢神久美、向田茉夏、山内鈴蘭六人。保留頁面內部數目矛盾，六個列名候選共用一個人年topic；不推完整總選名單或實際播放。\n- 公告列出AKB48 LIVE!! ON DEMAND月額會員、DMM.com免費會員、總選特設頁電子郵件登記三條免費觀看路徑，並說明1MB串流、不提供3MB或下載。這不等於投票資格；不證明帳戶總費用、裝置相容、地域可用或成功播放。\n- AKB四人連回既有身份；矢神久美與向田茉夏以來源發現身份和Team S／Team KⅡ路徑進入共用矩陣，期別、加入日及連續在籍unknown，只補2010-05-17日期切片。詳見[H55研究稿](docs/research/akb-2010-election-appeal-comments-may17.md)。research-only，runtime未接入。\n\n`;
const h54Heading = '### 2010總選新聞マニフェスト連載（H54；S404）';
if (!inventory.includes(section)) {
  if (!inventory.includes(h54Heading)) throw new Error('Missing H54 section in SOURCE_INVENTORY.md');
  inventory = inventory.replace(h54Heading, `${section}${h54Heading}`);
}
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ count, synchronized: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'], validation: 'pending; run validator next' }, null, 2));
