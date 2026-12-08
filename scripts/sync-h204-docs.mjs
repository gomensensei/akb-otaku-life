import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
function replaceOnce(file, before, after) {
  const text = read(file);
  const count = text.split(before).length - 1;
  if (count !== 1) throw new Error(`${file}: expected one anchor, found ${count}: ${before.slice(0, 100)}`);
  write(file, text.replace(before, after));
}
function insertAfterFirst(file, anchor, inserted) {
  const text = read(file);
  const index = text.indexOf(anchor);
  if (index < 0) throw new Error(`${file}: missing insertion anchor: ${anchor}`);
  write(file, `${text.slice(0, index + anchor.length)}${inserted}${text.slice(index + anchor.length)}`);
}

const h204Progress = '- H204（2026-10-29）：研究2016-03-26至27横浜スタジアム三場演出：AKB48單獨公演、棒球形式東西対抗歌合戦、高橋みなみ卒業コンサート；另補8,800円一般票索引條件、Premium GYAO!月費800円生配信及4月1日至6月30日限期回看。ORICON報道小嶋陽菜由中山競馬場乘計程車趕場、約遲到10分鐘；Team 8官方回顧稱45名跨三場參演，只為被明確點名的山田菜々美、中野郁海、坂口渚沙新增共用開場題材。高橋既有畢業topic由同期報道擴充，前田敦子維持校友客演身份。ORICON與MANTAN分別報28,000及約30,000人，保留來源口徑。新增11來源／9主張／6群體事件／7成員題材候選；横山由依、宮崎美穂各新增一個2016-03-26日期限定活動切片，已核人年912→914、完整分母unknown。官方一般售票頁直連404，以索引內容保存；GYAO海外使用資格、玩家申請／到場／收看及每場完整cast未知。驗收204/204 PASS；全部research-only，runtime／存檔／replay與0.11凍結不變。詳見[H204研究稿](docs/research/akb-2016-yokohama-stadium-three-concerts-h204.md)。';
const h205Task = '- [ ] 下一步：H205：追查2016-03-26單獨公演同期報道提及的海外姊妹團企劃，先核當時公告列出的地區、招募／資格與公開時點，再追蹤後續實際成立、改名、延期或未落實狀態。分清計劃與結果、AKB成員與海外團體成員、公告當下可知與多年後回顧；玩家可由日本媒體、所在地域媒體、跨境網路或完全錯過接觸，全部保留來源與research-only標籤。';

insertAfterFirst('PROGRESS.md', '### 已完成\n\n', `${h204Progress}\n\n`);
replaceOnce('PROGRESS.md', '- R15累積pack：1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件／97筆成員候選；新增0已核人年。', '- R15累積pack：1132來源、1122主張、931團體事件、3485成員事件候選；49列cohort索引、914個已核人年，完整名冊與人年分母unknown。H204新增11來源／9主張／6群體事件／7筆成員候選；新增2個日期限定已核人年。');
replaceOnce('PROGRESS.md', '- History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H203均為research-only。', '- History matrix 205列（16局部／188缺口／1參考／0完整；計數欄204），研究validator 204/204 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H204均為research-only。');
replaceOnce('PROGRESS.md', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（912個已核人年）、node scripts/validate-r15-research.mjs（203/203 PASS）、node scripts/sync-h203-docs.mjs。H190–H203已套用；不要重跑其apply／repair腳本；只改研究資料，沒有runtime改動。', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（914個已核人年）、node scripts/validate-r15-research.mjs（204/204 PASS）。H204套用：node scripts/apply-h204-yokohama-concerts.mjs；交接同步：node scripts/sync-h204-docs.mjs。不要重跑H204 apply腳本；只改研究資料，沒有runtime改動。');
replaceOnce('PROGRESS.md', '- [ ] 下一步：H204：查證2016-03-26至27横浜スタジアム三場活動的官方實際演出、曲目／公開成員工作與票務／轉播／後看入口。分清3月26日AKB48單獨公演、3月27日東西対抗歌合戦及高橋みなみ卒業コンサート；先去重既有卒業演唱會預告與成員題材，不推定玩家到場，仍標research-only。', h205Task);

replaceOnce('TASKS.md', '## R15實際執行子項\n\n', `## R15實際執行子項\n\n${h204Progress}\n\n`);
replaceOnce('TASKS.md', '- [x] 最新總數：1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件／97筆具名成員候選，新增0已核人年。', '- [x] 最新總數：1132來源、1122主張、931團體事件、3485成員事件候選；49列cohort索引、914個已核人年，完整名冊與人年分母unknown。H204新增11來源／9主張／6群體事件／7筆具名成員候選，新增2個日期限定人年。');
replaceOnce('TASKS.md', '- [x] History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。', '- [x] History matrix 205列（16局部／188缺口／1參考／0完整；計數欄204），研究validator 204/204 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。');
replaceOnce('TASKS.md', '- [ ] H204：查證2016-03-26至27横浜スタジアム三場活動的官方實際演出、曲目／公開成員工作與票務／轉播／後看入口。分清3月26日AKB48單獨公演、3月27日東西対抗歌合戦及高橋みなみ卒業コンサート；先去重既有卒業演唱會預告與成員題材，不推定玩家到場，仍標research-only。', h205Task);

replaceOnce('CODEX_HANDOFF.md', '## 現行狀態\n\n', `## 現行狀態\n\n${h204Progress}\n\n`);
replaceOnce('CODEX_HANDOFF.md', 'H204：查證2016-03-26至27横浜スタジアム三場活動的官方實際演出、曲目／公開成員工作與票務／轉播／後看入口。分清3月26日AKB48單獨公演、3月27日東西対抗歌合戦及高橋みなみ卒業コンサート；先去重既有卒業演唱會預告與成員題材，不推定玩家到場，仍標research-only。', h205Task.slice('- [ ] 下一步：'.length));
replaceOnce('CODEX_HANDOFF.md', '- 最近執行：H203日期更正、build-member-year-coverage（912個已核人年）、validate-r15-research（203/203 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。', '- 最近執行：H204資料套用、build-member-year-coverage（914個已核人年）、validate-r15-research（204/204 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。');
replaceOnce('CODEX_HANDOFF.md', '- History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H203均為research-only。', '- History matrix 205列（16局部／188缺口／1參考／0完整；計數欄204），研究validator 204/204 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H204均為research-only。');

replaceOnce('DEBUG_HANDOFF.md', '## 現行研究／建置狀態\n\n', `## 現行研究／建置狀態\n\n${h204Progress}\n\n`);
replaceOnce('DEBUG_HANDOFF.md', '- 最新研究pack：1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件／97筆具名成員候選，新增0人年。', '- 最新研究pack：1132來源、1122主張、931團體事件、3485成員事件候選；49列cohort索引、914個已核人年，完整名冊與人年分母unknown。H204新增11來源／9主張／6群體事件／7筆具名成員候選，新增2個日期限定人年。');
replaceOnce('DEBUG_HANDOFF.md', '- History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H203均為research-only。', '- History matrix 205列（16局部／188缺口／1參考／0完整；計數欄204），研究validator 204/204 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H204均為research-only。');
replaceOnce('DEBUG_HANDOFF.md', '- 最近執行：H203日期更正、build-member-year-coverage（912個已核人年）、validate-r15-research（203/203 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。', '- 最近執行：H204資料套用、build-member-year-coverage（914個已核人年）、validate-r15-research（204/204 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。');
replaceOnce('DEBUG_HANDOFF.md', 'H204：查證2016-03-26至27横浜スタジアム三場活動的官方實際演出、曲目／公開成員工作與票務／轉播／後看入口。分清3月26日AKB48單獨公演、3月27日東西対抗歌合戦及高橋みなみ卒業コンサート；先去重既有卒業演唱會預告與成員題材，不推定玩家到場，仍標research-only。', h205Task.slice('- [ ] 下一步：'.length));

replaceOnce('README.md', '> 研究狀態：R15累積1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件及97筆具名成員候選，新增0已核人年；研究驗收203/203 PASS；未接runtime／存檔。', '> 研究狀態：R15累積1132來源、1122主張、931團體事件、3485成員事件候選；49列cohort索引、914個已核人年，完整名冊與人年分母unknown。H204新增11來源／9主張／6群體事件及7筆具名成員候選，新增2個日期限定人年；研究驗收204/204 PASS；未接runtime／存檔。');
replaceOnce('README.md', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H203研究2015年劇場10周年、42nd《唇にBe My Baby》、晨間劇接觸、票務變更及43rd回聲，並修正高橋みなみ畢業原定日與後來改期的證據層次。新增20來源／18主張／17群體事件／97筆具名成員候選，新增0個已核人年；累積1121來源、1113主張、925群體事件、3478成員候選與912個已核人年（分母unknown）；History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（不代表runtime或遊戲實玩）。詳見[H203研究稿](docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md)、[H202研究稿](docs/research/akb-2015-41st-halloween-night-community-campaign-h202.md)及[當前交接](CODEX_HANDOFF.md)。', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H204研究2016年横浜スタジアム三場：AKB48單獨公演、東西対抗歌合戦、高橋みなみ卒業演唱會，以及Premium GYAO!生配信與限期回看、Team 8跨日舞台、小嶋陽菜計程車入場插曲。新增11來源／9主張／6群體事件／7筆具名成員候選，新增2個日期限定人年；累積1132來源、1122主張、931群體事件、3485成員候選與914個已核人年（分母unknown）；History matrix 205列（16局部／188缺口／1參考／0完整；計數欄204），研究validator 204/204 PASS（不代表runtime或遊戲實玩）。詳見[H204研究稿](docs/research/akb-2016-yokohama-stadium-three-concerts-h204.md)、[H203研究稿](docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md)及[當前交接](CODEX_HANDOFF.md)。');

const inventoryLead = '此索引為R15累積來源及AKB48史實研究。最新資料：1132來源、1122主張、931團體事件、3485成員事件候選；49列cohort索引、914個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H204涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響，以及38th《希望的リフレイン》、39th《Green Flash》、40th《僕たちは戦わない》、41st《ハロウィン・ナイト》、42nd《唇にBe My Baby》、43rd《君はメロディー》與2016年横浜スタジアム三場演出／GYAO回看路徑。來源不足時共享團體題材或保留缺口。History matrix 205列（16局部／188缺口／1參考／0完整；計數欄204），研究validator 204/204 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。';
const inventory = read('SOURCE_INVENTORY.md');
const firstParagraph = inventory.slice(0, inventory.indexOf('\n\n'));
if (!firstParagraph.includes('1121來源')) throw new Error('SOURCE_INVENTORY lead is not at expected H203 baseline.');
write('SOURCE_INVENTORY.md', inventory.replace(firstParagraph, inventoryLead));
write('SOURCE_INVENTORY.md', `${read('SOURCE_INVENTORY.md').trimEnd()}\n\n### 2016年横浜スタジアム三場演出與Premium GYAO回看（H204；S1122–S1132／C1114–C1122）\n\n- H204新增11來源／9主張／6群體事件／7筆成員題材候選。新增兩個2016-03-26日期限定人年（横山由依、宮崎美穂）；既有高橋みなみ畢業topic擴充同期現場報道，前田敦子只作校友客演。\n- 分開AKB48單獨公演、日間東西対抗歌合戦與夜間高橋みなみ卒業演唱會；票價與抽選規則的官方公告直連404，索引可讀文字明確標為index-only。官方生配信、月費800円及4月1日至6月30日歷史回看窗屬不同知識時間；海外GYAO資格未知。\n- Team 8官方回顧報45名跨三場成員，並明示兩名缺席者；只為三位被明確點名的開場成員新增個人題材，沒有補造完整每場cast。小嶋陽菜計程車入場為同期ORICON記錄的單次舞台插曲。ORICON 28,000與MANTAN約30,000保留各自估算口徑。\n- 遭遇設計包括現場申請、輪班／家庭行程、付費直播與限期回看、東西軍應援、地方Team 8入口、報道延遲與錯過；全部research-only，未接runtime／存檔／replay。詳見[H204研究稿](docs/research/akb-2016-yokohama-stadium-three-concerts-h204.md)。\n`);

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.implementation.source_count !== 1121 || summary.implementation.claim_count !== 1113 || summary.implementation.early_group_event_research_rows !== 925 || summary.implementation.early_member_event_candidates !== 3478 || summary.implementation.member_years_verified !== 912) {
  throw new Error('r15 summary counts no longer match H203 baseline.');
}
Object.assign(summary.implementation, {
  early_group_event_research_rows: 931,
  source_count: 1132,
  claim_count: 1122,
  early_member_event_candidates: 3485,
  history_matrix_checks: 204,
  history_matrix_gap: 188,
  member_years_verified: 914,
  research_batch_h204_sources_added: 11,
  research_batch_h204_claims_added: 9,
  research_batch_h204_group_events_added: 6,
  research_batch_h204_member_candidates_added: 7,
  research_batch_h204_presence_only_member_years_added: 2,
  research_batch_h204_existing_takahashi_event_enriched: true,
  research_batch_h204_runtime_encounters_added: 0,
  latest_batch: 'H204 researches the 2016 Yokohama Stadium three-show weekend, ticket access, Premium GYAO live and archive routes, the baseball-format East–West contest, Team 8 stage work, Kojima Haruna’s reported taxi arrival, and Takahashi Minami’s graduation concert. It adds 11 sources, 9 claims, 6 group-event rows, and 7 member candidates; two date-specific member-year slices are newly supported, while the complete denominator remains unknown. All content remains research-only and runtime/save/replay are unchanged.',
});
write(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);

const applySummary = {
  batch: 'H204',
  date: '2026-10-29',
  scope: '2016 Yokohama Stadium three-show weekend and live/archive access',
  sources_added: 11,
  claims_added: 9,
  group_events_added: 6,
  member_event_candidates_added: 7,
  existing_group_event_enriched: ['akb-2016-takahashi-graduation-concert-2016-03-27'],
  existing_member_topic_enriched: ['akb15-member-takahashi-graduation-concert-2016-03-27-b74d55ad9b06'],
  newly_verified_date_presence_member_years: ['横山由依@2016-03-26', '宮崎美穂@2016-03-26'],
  known_verified_member_year_records: 914,
  verified_member_year_denominator: null,
  history_matrix: { rows: 205, checks: 204, gap: 188, partial_mechanism: 16, reference_study_only: 1, fully_verified_contracts: 0 },
  research_validation: { passed: 204, failed: 0, artifact: 'output/r15/research-validation.json' },
  runtime_modified: false,
  save_or_replay_modified: false,
  frozen_v011_hashes_passed: 10,
  playability: 'research_only',
  artifacts: ['docs/research/akb-2016-yokohama-stadium-three-concerts-h204.md'],
};
const applyPath = resolve(root, 'output/r15-h204-apply-summary.json');
if (existsSync(applyPath)) throw new Error('H204 apply summary already exists; refusing to overwrite.');
writeFileSync(applyPath, `${JSON.stringify(applySummary, null, 2)}\n`, 'utf8');
console.log('Synchronized H204 progress, tasks, handoffs, inventory, README, and summary artifacts.');
