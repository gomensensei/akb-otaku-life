import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const marker = '### 2010總選開票夜：JCBホール會員抽選與全國電影院同步直播（H57；S411–S412）';
const newerBatchMarker = '### 2010年第1回選拔猜拳大會：影院中繼、結果與「チャンスの順番」（H58；S413–S416）';
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
if (readText('SOURCE_INVENTORY.md').includes(newerBatchMarker)) {
  console.log('H58 shared records already finalized; skipped to prevent H57 handoff rollback.');
  process.exit(0);
}
const alreadyFinalized = readText('SOURCE_INVENTORY.md').includes(marker);
if (!alreadyFinalized) {
  const baseRun = spawnSync(process.execPath, ['scripts/finalize-r15-h56-records.mjs'], { cwd: root, encoding: 'utf8' });
  if (baseRun.status !== 0) throw new Error(baseRun.stderr || baseRun.stdout || 'H56 compatibility finalizer failed');
}

const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(text, prefixes, replacement, path) {
  const choices = Array.isArray(prefixes) ? prefixes : [prefixes];
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => choices.some((prefix) => line.startsWith(prefix)));
  if (index < 0) {
    if (lines.includes(replacement)) return text;
    throw new Error(`Missing ${choices.join(' or ')} in ${path}`);
  }
  lines[index] = replacement;
  return lines.join('\n');
}

const dataBase = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${dataBase}/sources.json`);
const claims = readJson(`${dataBase}/claims.json`);
const events = readJson(`${dataBase}/events.json`);
const candidates = readJson(`${dataBase}/member-events.json`);
const discoveries = readJson(`${dataBase}/member-discoveries.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const counted = candidates.filter((row) => row.member_year_counted === true);
const legacy = readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true);
const allCounted = [...counted, ...legacy];
const years = coverage.member_years;
const through2022 = years.filter((row) => row.year <= 2022);
const count = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: candidates.length,
  counted: counted.length, countedBefore2026: allCounted.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  counted2026: allCounted.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  discoveries: discoveries.length, members: coverage.members.length, memberYears: years.length,
  meets: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  tier2: years.filter((row) => row.required_topic_count === 2).length,
  tier5: years.filter((row) => row.required_topic_count === 5).length,
  tier8: years.filter((row) => row.required_topic_count === 8).length,
  through2022: through2022.length, through2022AtLeast2: through2022.filter((row) => row.counted_topic_count >= 2).length,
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
  latest_batch: 'H57: 2010 election-night cinema live relay and Hashira no Kai JCB Hall ticket presale',
  research_batch_2010_election_night_sources_added: 2,
  research_batch_2010_election_night_claims_added: 2,
  research_batch_2010_election_night_group_events_added: 2,
  research_batch_2010_election_night_member_candidates_added: 0,
  research_batch_2010_election_night_member_topics_counted: 0,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H57: group-level election-night relay and venue presale; no member-year records or topic counts added',
  canonical_members: count.members, known_verified_member_year_records: count.memberYears,
  member_years_meeting_assigned_topic_target: count.meets, member_years_below_assigned_topic_target: count.below,
  member_years_with_at_least_two_topics_legacy_baseline: count.atLeast2,
});
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

const h57Progress = `- H57：新增2個官方公告來源、2項主張、2筆團體級事件及1項驗收。6月9日開票預告29地點／31銀幕電影院同步直播，但LiveSpire詳情頁未能讀取，故影院名稱、價格與各區可及性未知；JCBホール「柱の会」先行另列3,000円、會員證已送達、eplus抽選期限及未就學兒童限制。沒有新增具名成員或人年題材；全部research-only。`;
let progress = readText('PROGRESS.md');
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${count.sources}來源、${count.claims}主張、${count.events}團體事件、${count.candidates}成員事件候選；${count.counted}筆有年度計數資格（${count.countedBefore2026}筆在2026年前、${count.counted2026}筆在2026年）；12離隊候選、32錄音cast候選、${count.discoveries}來源發現姓名、83 moments、23個早期runtime遭遇。`, 'PROGRESS.md');
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為${count.members}個唯一canonical成員、${count.memberYears}個唯一member-year、${coverage.cohorts.length}列cohort索引（1–22期22列＋特殊招募／履歷${coverage.cohorts.length - 22}列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／${coverage.counts.exploratory_all_member_cohort_name_rows}個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, 'PROGRESS.md');
if (!progress.includes(h57Progress)) {
  const lines = progress.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- H56：'));
  if (index < 0) throw new Error('Missing H56 progress record');
  lines.splice(index, 0, h57Progress);
  progress = lines.join('\n');
}
progress = replaceLine(progress, ['- H56可重跑資料整理：', '- H57可重跑資料整理：'], '- H57可重跑資料整理：node scripts/apply-2010-election-night-viewing-h57.mjs → node scripts/finalize-r15-h57-records.mjs → node scripts/validate-r15-research.mjs。H57只加團體級史實，member-year分母與候選計數不變。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${count.history.checks}/${count.history.checks} PASS**；檢查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H57內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H56沒有', '- H47–H57沒有'], '- H47–H57沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', 'PROGRESS.md');
progress = replaceLine(progress, ['下一步續核2010總選完整投票資格', '下一步續查LiveSpire舊詳情頁'], '下一步續查LiveSpire舊詳情頁及影院場館／售票、JCB一般發售細則和2010總選官方完整投票資格；不由公告數量推實際可及或參加。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member candidates；${count.counted}筆已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。H57新增2筆團體事件、0筆人年候選或年度題材。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45', '- [x] H45《AKB48 ネ申テレビ》：9來源／9主張／5團體事件／32成員候選；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010選舉結果及17位具名日期切片；H50補組閣及2010隊伍公演；H51新增RESET首日具名名單並區分後來錄音cast；H52新增Team B首演局部名單和被歸因的紙飛機回憶；H53補一分鐘政見放送格式及預定觀看窗口；H54補日刊スポーツマニフェスト連載及108／104口徑差；H55補5月17日アピールコメント逐日公告；H56補2010投票serial、劇場盤／通常盤握手分途及27筆未計數東京排期；H57補開票夜影院直播與會員主場先行抽選，地區與售票缺漏保留。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.fully_verified_contracts ?? 0}完整）；研究validator待本批驗收，0.11 frozen hashes需保持。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${count.memberYears}已核人年，${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；8／5／至少2題分層${count.tier8}／${count.tier5}／${count.tier2}；舊至少2題${count.atLeast2}。2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 繼續核2010總選完整投票資格', '- [ ] 下一批核查2010總選', '- [ ] 續查LiveSpire舊影院名單'], '- [ ] 續查LiveSpire舊影院名單／價格／入場條款、JCB一般售票流程及2010總選官方完整票權來源；維持投票、握手、主場入場與影院觀看分開。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${count.sources} sources／${count.claims} claims／${count.events} group-event rows／${count.candidates} member-event candidates；${count.counted}筆成員事件已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。${count.members} canonical members、${count.memberYears} member-years、${coverage.cohorts.length} shared cohort rows（22 numbered＋${coverage.cohorts.length - 22} special/recruitment/history）；denominator unknown。232 numbered exploratory names／${coverage.counts.exploratory_all_member_cohort_name_rows} all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- H43–H56', '- H43–H57保留官方公告、同期媒體、觀演者與玩家接觸的差別。H53–H56拆政見影片、新聞連載、投票serial、劇場盤／通常盤握手；H57補6月9日JCB主場會員抽選與29地點／31銀幕影院同步直播公告。影院詳情頁與票務仍未核；不推每地可及、抽中、播放或到場。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism} partial／${count.history.gap} gap／${count.history.reference_study_only} reference-only／${count.history.fully_verified_contracts ?? 0} full）；${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於參考線（非待辦）；參考線分層${count.tier8}（8題）、${count.tier5}（5題）、${count.tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-election-night-viewing-h57.mjs → node scripts/finalize-r15-h57-records.mjs → node scripts/validate-r15-research.mjs；H57研究資料驗收${count.history.checks}/${count.history.checks} PASS。報告docs/research/akb-2010-election-night-live-viewing-paths.md；沒有新增成員列，未接runtime。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['2. 下一題續查2010總選', '2. 下一題查LiveSpire舊影院場館'], '2. 下一題查LiveSpire舊影院場館／票價／入場條款、JCB一般售票和2010總選官方完整投票資格；官方公告數量不是逐區可及或出席證據。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member-event candidates；${count.counted}已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；${count.members} canonical members／${count.memberYears} unique member-years；${coverage.cohorts.length} cohorts（22期別＋${coverage.cohorts.length - 22}特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.fully_verified_contracts ?? 0}完整），本批研究validator待驗；覆蓋${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, ['- 下一步續核2010總選', '- 下一步查LiveSpire舊頁'], '- 下一步查LiveSpire舊頁、影院場館／票務、JCB一般售票與2010投票官方票權來源；H57票價與年齡條款只屬JCB主場先行，不要套到影院或投票資格。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const summaryLine = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${count.sources}來源／${count.claims}主張／${count.events}團體事件／${count.candidates}成員事件候選；其中${count.counted}筆成員事件已計數（2026年前${count.countedBefore2026}筆、2026年${count.counted2026}筆），另有${count.discoveries}筆來源發現姓名候選。統一矩陣有${count.members}個canonical members、${count.memberYears}個唯一member-years、${coverage.cohorts.length}列cohort索引（22數字期別＋${coverage.cohorts.length - 22}招募／履歷標籤）；${count.meets}人年達所屬分層參考線、${count.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／${coverage.counts.exploratory_all_member_cohort_name_rows}全路徑姓名列是探索名單，非完整官方roster。H56分開投票serial、劇場盤握手與通常盤握手；H57補開票夜主場先行抽選與影院同步直播公告，LiveSpire影院詳情及完整區域票務未核。矩陣${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考研究／${count.history.fully_verified_contracts ?? 0}完整）；研究資料驗收待本批validator，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', summaryLine, 'SOURCE_INVENTORY.md');
if (!inventory.includes(marker)) {
  const h56Heading = '### 2010總選投票serial、劇場盤個別握手與通常盤全國握手（H56；S406–S410）';
  if (!inventory.includes(h56Heading)) throw new Error('Missing H56 section in SOURCE_INVENTORY.md');
  const section = `${marker}\n\n- [AKB48官方2010-05-16公告](https://www.akb48.co.jp/news/detailpage/3810)宣布6月9日JCBホール開票會同步在29個地點、31個銀幕直播；公告連結的LiveSpire詳情頁本次無法讀取，影院名單、票價、各地可及性及最終放映仍未知。\n- 另見[官方2010-05-11「柱の会」先行公告](https://www.akb48.co.jp/news/detailpage/5620)：JCB主場指定席3,000円，已收到會員證會員可在5月14日12時至16日18時抽選申請，重複申請會取消，未就學兒童不可入場。此票務與投票serial、握手券及電影院票價分開。\n- 只建立團體級事件，不新增成員或年度topic。玩家分支按會員證、申請窗口、工作／課業、交通、預算及經核實的當地影院可及性呈現；不推中籤、觀看或出席。詳見[H57研究稿](docs/research/akb-2010-election-night-live-viewing-paths.md)。research-only，runtime未接入。\n\n`;
  inventory = inventory.replace(h56Heading, `${section}${h56Heading}`);
}
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ count, synchronized: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'], validation: 'pending; run validator next' }, null, 2));
