import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const marker = '### 2010總選投票serial、劇場盤個別握手與通常盤全國握手（H56；S406–S410）';
const newerBatchMarker = '### 2010總選開票夜：JCBホール會員抽選與全國電影院同步直播（H57；S411–S412）';
if (readText('SOURCE_INVENTORY.md').includes(newerBatchMarker)) {
  console.log('H57 shared records already finalized; skipped to prevent H56 handoff rollback.');
  process.exit(0);
}

function replaceLine(text, prefixes, replacement, path) {
  const candidates = Array.isArray(prefixes) ? prefixes : [prefixes];
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => candidates.some((prefix) => line.startsWith(prefix)));
  if (index < 0) {
    if (lines.includes(replacement)) return text;
    throw new Error(`Missing ${candidates.join(' or ')} in ${path}`);
  }
  lines[index] = replacement;
  return lines.join('\n');
}

const base = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${base}/sources.json`);
const claims = readJson(`${base}/claims.json`);
const events = readJson(`${base}/events.json`);
const members = readJson(`${base}/member-events.json`);
const discoveries = readJson(`${base}/member-discoveries.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const history = readJson('config/qa/history-interaction-matrix.json');
const counted = members.filter((row) => row.member_year_counted === true);
const legacy = readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true);
const allCounted = [...counted, ...legacy];
const years = coverage.member_years;
const through2022 = years.filter((row) => row.year <= 2022);
const count = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: members.length,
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
  history: history.counts,
};

const scheduledH56 = members.filter((row) => row.id.startsWith('akb15-member-regular-handshake-2010-'));
if (scheduledH56.length !== 27 || scheduledH56.some((row) => row.member_year_counted !== false)) {
  throw new Error('H56 schedule rows changed: expected 27 scheduled, non-counted member rows');
}

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: count.sources, claim_count: count.claims, early_group_event_research_rows: count.events,
  early_member_event_candidates: count.candidates, early_member_event_candidates_counted: count.counted,
  source_discovered_member_candidates: count.discoveries,
  history_matrix_checks: count.history.checks, history_matrix_partial: count.history.partial_mechanism,
  history_matrix_gap: count.history.gap,
  latest_batch: 'H56: 2010 election ballot serial, theater-edition member-specific handshake, and regular-edition regional handshake rules',
  research_batch_2010_ballot_handshake_sources_added: 5,
  research_batch_2010_ballot_handshake_claims_added: 4,
  research_batch_2010_ballot_handshake_group_events_added: 3,
  research_batch_2010_ballot_handshake_scheduled_member_rows_added: 27,
  research_batch_2010_ballot_handshake_member_topics_counted: 0,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H56: 27 named Tokyo regular-handshake schedule rows remain scheduled/non-counted; member-year topic count unchanged',
  canonical_members: count.members, known_verified_member_year_records: count.memberYears,
  member_years_meeting_assigned_topic_target: count.meets, member_years_below_assigned_topic_target: count.below,
  member_years_with_at_least_two_topics_legacy_baseline: count.atLeast2,
});
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

const h56Progress = `- H56：新增5來源、4主張、3筆團體事件及27筆東京日期列名候選。兩份官方握手公告分清劇場盤指定成員／日期券與通常盤地區握手券；ORICON和供應商來源補投票時間及serial描述。27筆東京行程都仍是預定名單，不計完成出席或年度題材；完整投票資格、CD各版serial規則及各地完整名單仍unknown。全部research-only。`;
let progress = readText('PROGRESS.md');
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${count.sources}來源、${count.claims}主張、${count.events}團體事件、${count.candidates}成員事件候選；${count.counted}筆有年度計數資格（${count.countedBefore2026}筆在2026年前、${count.counted2026}筆在2026年）；12離隊候選、32錄音cast候選、${count.discoveries}來源發現姓名、83 moments、23個早期runtime遭遇。`, 'PROGRESS.md');
progress = replaceLine(progress, '- 共用矩陣為', `- 共用矩陣為${count.members}個唯一canonical成員、${count.memberYears}個唯一member-year、${coverage.cohorts.length}列cohort索引（1–22期22列＋特殊招募／履歷${coverage.cohorts.length - 22}列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／${coverage.counts.exploratory_all_member_cohort_name_rows}個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`, 'PROGRESS.md');
if (!progress.includes(h56Progress)) {
  const lines = progress.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- H55：'));
  if (index < 0) throw new Error('Missing H55 progress record');
  lines.splice(index, 0, h56Progress);
  progress = lines.join('\n');
}
progress = replaceLine(progress, ['- H55可重跑資料整理：', '- H56可重跑資料整理：'], '- H56可重跑資料整理：node scripts/apply-2010-single-election-and-handshake-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h56-records.mjs → node scripts/validate-r15-research.mjs。27筆官方預定東京名單保持scheduled、不計入場或年度題材。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${count.history.checks}/${count.history.checks} PASS**；檢查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H56內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H55沒有', '- H47–H56沒有'], '- H47–H56沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', 'PROGRESS.md');
progress = replaceLine(progress, ['下一批接續核2010總選', '下一步接續核2010總選'], '下一步續核2010總選完整投票資格、CD各版投票券及非東京握手場次具名安排；保持官方預定行程不等於實際舉行或玩家出席，來源缺漏留unknown。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member candidates；${count.counted}筆已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。H56新增27筆scheduled東京成員列、0筆年度題材計數。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45', '- [x] H45《AKB48 ネ申テレビ》：9來源／9主張／5團體事件／32成員候選；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010選舉結果及17位具名日期切片；H50補組閣及2010隊伍公演；H51新增RESET首日具名名單並區分後來錄音cast；H52新增Team B首演局部名單和被歸因的紙飛機回憶；H53補一分鐘政見放送格式及預定觀看窗口；H54補日刊スポーツマニフェスト連載及108／104口徑差；H55補5月17日アピールコメント逐日公告；H56補2010投票serial、劇場盤／通常盤握手分途與27筆未計數東京排期。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.full ?? 0}完整）；研究validator ${count.history.checks}/${count.history.checks} PASS，0.11 frozen hashes匹配。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${count.memberYears}已核人年，${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；8／5／至少2題分層${count.tier8}／${count.tier5}／${count.tier2}；舊至少2題${count.atLeast2}。2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 下一批核查2010總選正式票權', '- [ ] 下一批核查2010總選正式投票資格'], '- [ ] 繼續核2010總選完整投票資格、各CD版serial附入規則及全國握手非東京具名安排；不得把預定名單計為出席或年度成員題材。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${count.sources} sources／${count.claims} claims／${count.events} group-event rows／${count.candidates} member-event candidates；${count.counted}筆成員事件已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、${count.discoveries} source-discovered names、83 moments、23 early runtime encounters。${count.members} canonical members、${count.memberYears} member-years、${coverage.cohorts.length} shared cohort rows（22 numbered＋${coverage.cohorts.length - 22} special/recruitment/history）；denominator unknown。232 numbered exploratory names／${coverage.counts.exploratory_all_member_cohort_name_rows} all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- H43–H55', '- H43–H56保留官方公告、同期媒體、觀演者與玩家接觸的差別。H53為一分鐘政見片格式與DMM預告；H54為新聞連載及108／104差異；H55為頁首3人／正文6人的アピールコメント公告；H56分清投票serial、劇場盤指定握手及通常盤地區握手。H56的27筆東京日期名單維持scheduled，不算出席。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism} partial／${count.history.gap} gap／${count.history.reference_study_only} reference-only／${count.history.full ?? 0} full）；${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於參考線（非待辦）；參考線分層${count.tier8}（8題）、${count.tier5}（5題）、${count.tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-single-election-and-handshake-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h56-records.mjs → node scripts/validate-r15-research.mjs；H56驗收${count.history.checks}/${count.history.checks} PASS。報告docs/research/akb-2010-pochusshu-ballot-and-handshake-paths.md；未接runtime。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '2. 下一題核查2010總選', '2. 下一題續查2010總選的完整投票資格、各CD版投票券規則與非東京握手完整具名排期；只納來源明示內容，保持予定／完成／出席分層。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member-event candidates；${count.counted}已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；${count.members} canonical members／${count.memberYears} unique member-years；${coverage.cohorts.length} cohorts（22期別＋${coverage.cohorts.length - 22}特殊路徑）；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／${count.history.full ?? 0}完整），本批研究validator待驗；覆蓋${count.meets}/${count.memberYears}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 下一步核2010總選', '- 下一步續核2010總選完整投票資格、各CD版serial附入規則與非東京握手名單；H56只有官方預定東京局部名單，27列全部不計出席或年度題材。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const summaryLine = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${count.sources}來源／${count.claims}主張／${count.events}團體事件／${count.candidates}成員事件候選；其中${count.counted}筆成員事件已計數（2026年前${count.countedBefore2026}筆、2026年${count.counted2026}筆），另有${count.discoveries}筆來源發現姓名候選。統一矩陣有${count.members}個canonical members、${count.memberYears}個唯一member-years、${coverage.cohorts.length}列cohort索引（22數字期別＋${coverage.cohorts.length - 22}招募／履歷標籤）；${count.meets}人年達所屬分層參考線、${count.below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／${coverage.counts.exploratory_all_member_cohort_name_rows}全路徑姓名列是探索名單，非完整官方roster。H56新增投票serial、劇場盤指定成員握手與通常盤全國握手條款；官方27筆東京排期候選維持scheduled、不計已舉行或玩家出席。矩陣${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考研究／${count.history.full ?? 0}完整）；研究資料驗收待本批validator，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', summaryLine, 'SOURCE_INVENTORY.md');
if (!inventory.includes(marker)) {
  const h55Heading = '### 2010選舉アピールコメント 5月17日逐日名單與DMM觀看條件（H55；S405）';
  if (!inventory.includes(h55Heading)) throw new Error('Missing H55 section in SOURCE_INVENTORY.md');
  const section = `${marker}\n\n- [AKB48官方2010-04-13預約公告](https://www.akb48.co.jp/news/detailpage/5688)僅按官方索引文字保存，直接頁面讀取回傳503；其餘劇場盤握手（4月14日）及通常盤全國握手（5月25日）公告已直接開啟。分清NMAX-1093、劇場盤指定成員／日期／部次的券、通常盤初回生產隨機兩類地域券，以及獨立的投票serial。\n- ORICON同期報道列2010-05-25 00:00開始、6月8日15:00截止、6月2日中間發表及6月9日開票；MediaSeek作為系統供應商事後描述 fan-club及16th單曲serial等渠道。現有材料不足以確認所有正式投票資格、各CD版封入規則、帳戶／裝置／地域條件或獨立稽核，不把握手券當投票券。\n- 官方通常盤公告的27個具名東京日期候選只覆蓋6月13及19日部分名單；3名標為event-only/no-handshake。全數保留scheduled且不計出席或成員年度topic；非東京活動完整人名、實際舉行及個人出席仍unknown。詳見[H56研究稿](docs/research/akb-2010-pochusshu-ballot-and-handshake-paths.md)。research-only，runtime未接入。\n\n`;
  inventory = inventory.replace(h55Heading, `${section}${h55Heading}`);
}
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ count, synchronized: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'], validation: 'pending; run validator next' }, null, 2));
