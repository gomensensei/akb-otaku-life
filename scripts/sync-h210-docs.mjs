import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const summaryPath = resolve(root, 'output/r15-summary.json');
const validationPath = resolve(root, 'output/r15/research-validation.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const validation = JSON.parse(readFileSync(validationPath, 'utf8'));
if (summary.sources !== 1178 || summary.claims !== 1172 || summary.group_event_research_rows !== 971 || summary.member_event_candidates !== 3631 || summary.history_matrix_rows !== 210 || summary.history_matrix_checks !== 209) throw new Error('H210 summary baseline changed; reconcile before syncing.');
if (validation.passed !== 210 || validation.failed !== 0 || validation.counts.known_verified_member_year_records !== 944) throw new Error('H210 validator is not 210/210 with 944 known member-years.');

const h210Line = '- H210（2026-10-29）：研究2021《根も葉もRumor》從選拔公布、7月首次披露、8月「-1half-へとへとver.」及MV，到9月TikTok練習直播、10月full-size／CDTV及11月付費紀錄片後看。新增9來源／7主張／2團體事件／20筆成員候選，並補強3個既有群體事件；18人選拔是共享題材，另有岡田奈々與小田えりな兩筆有來源支持的公開工作。新增14個日期限定已核人年（930→944）；加入／離隊日期不變，完整分母unknown。矩陣211列（16局部／194缺口／1參考／0完整；計數欄210），研究驗收210/210 PASS。全部research-only；runtime／存檔／replay與凍結0.11未改。詳見[H210研究稿](docs/research/akb-2021-root-rumor-first-performance-and-dance-media-h210.md)。';
const nextLine = '- [ ] 下一步：H211：延伸查核2022年17期生從初次公開到劇場初日的時間差、延期公告及公開活動。先用官方名單、節目／活動預告和完場材料拆出「公布、預定、改期、實際發生、後來回看」；只在來源能支持具名成員和日期時新增個人題材，否則共享17期或團體事件。讓在學、家庭安排、交通、工作與延後關注形成不同選擇，不把延期寫成玩家的必經危機；維持research-only。';
const matrixLine = '- History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H210均為research-only。';
const progressTotals = '- R15累積pack：1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8覆蓋目標仍為非強制研究參考，不報虛構完成率。';
const runLine = '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、944個已核人年、16個來源發現候選）、node scripts/validate-r15-research.mjs（210/210 PASS）。H210已套用：9來源／7主張／2新群體事件／3事件補證／20筆成員候選，新增14個日期限定人年；矩陣／summary／交接同步。不可重跑apply腳本。只改研究資料與QA，沒有runtime改動；未跑build、game、browser或runtime測試。';
const taskTotals = '- [x] 最新總數：1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H210新增9來源／7主張／2團體事件／3個既有事件補證／20筆成員候選，新增14個日期限定人年。';
const taskMatrix = '- [x] History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。';
const handoffRun = '- 最近執行：H210資料套用（9來源／7主張／2新事件／3群體事件補證／20成員候選／14人年）、build-member-year-coverage（944個已核人年）、validate-r15-research（210/210 PASS）、summary及交接同步；未跑build、遊戲、browser或runtime測試。';
const h210Inventory = `### 2021《根も葉もRumor》公開工作與媒體鏈（H210；S1179–S1187／C1173–C1179）

- 官方公告列18人選拔及四位初選拔成員；7月17日首次披露、8月「-1half-へとへとver.」、校園舞蹈部題材MV、9月29日TikTok練習直播、10月完整舞蹈版／CDTV、11月付費一週紀錄片分別記錄。官方預告、播出檔案及同期報道互相補足；CDTV官方檔案沒有歌曲setlist，逐人成員出席不由預告推定。
- 新增9來源／7主張／2團體事件、補強3個既有事件、20筆具名成員候選。18人選拔名單作一個共享題材；岡田奈々的Center公開工作及小田えりな具名替補各有來源。新增14個活動日期限定人年，已核人年930→944，正式加入／離隊日期不變。
- 2021年紀錄片公告列當時映像倉庫月費¥1,078；只作歷史價格，不宣稱今日仍能觀看。所有玩家遭遇草稿research-only；完整分母unknown。詳見[H210研究稿](docs/research/akb-2021-root-rumor-first-performance-and-dance-media-h210.md)。

`;

function replaceOne(text, predicate, replacement, label) {
  const lines = text.split(/(?<=\n)/);
  const indexes = lines.map((line, index) => predicate(line.trimEnd()) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${label}: expected one matching line, found ${indexes.length}`);
  const i = indexes[0];
  lines[i] = replacement + (lines[i].endsWith('\n') ? '\n' : '');
  return lines.join('');
}
function insertAfter(text, heading, addition) {
  if (text.includes('H210（2026-10-29）')) throw new Error('H210 already synchronized in target file.');
  const marker = `${heading}\n`;
  if (!text.includes(marker)) throw new Error(`Missing heading: ${heading}`);
  return text.replace(marker, `${marker}\n${addition}\n`);
}
function edit(file, fn) {
  const path = resolve(root, file);
  const before = readFileSync(path, 'utf8');
  const after = fn(before);
  if (after === before) throw new Error(`${file}: no changes made`);
  writeFileSync(path, after, 'utf8');
}

edit('PROGRESS.md', (text) => {
  let out = insertAfter(text, '### 已完成', h210Line);
  out = replaceOne(out, (line) => line.startsWith('- R15累積pack：'), progressTotals, 'PROGRESS totals');
  out = replaceOne(out, (line) => line.startsWith('- History matrix 210列'), matrixLine, 'PROGRESS matrix');
  out = replaceOne(out, (line) => line.startsWith('- R15當前可重跑資料整理：'), runLine, 'PROGRESS latest run');
  return replaceOne(out, (line) => line.startsWith('- [ ] 下一步：H210'), nextLine, 'PROGRESS next task');
});
edit('TASKS.md', (text) => {
  let out = insertAfter(text, '## R15實際執行子項', h210Line);
  out = replaceOne(out, (line) => line.startsWith('- [x] 最新總數：'), taskTotals, 'TASKS totals');
  out = replaceOne(out, (line) => line.startsWith('- [x] History matrix 210列'), taskMatrix, 'TASKS matrix');
  return replaceOne(out, (line) => line.startsWith('- [ ] 下一步：H210'), nextLine, 'TASKS next task');
});
for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  edit(file, (text) => {
    const heading = file === 'DEBUG_HANDOFF.md' ? '## 現行研究／建置狀態' : '## 現行狀態';
    let out = insertAfter(text, heading, h210Line);
    out = replaceOne(out, (line) => line.startsWith('- History matrix 210列'), matrixLine, `${file} matrix`);
    out = replaceOne(out, (line) => line.startsWith('- 最近執行：H209'), handoffRun, `${file} recent run`);
    return replaceOne(out, (line) => line.startsWith('下一步：H210'), nextLine.replace('- [ ] ', ''), `${file} next task`);
  });
}
edit('README.md', (text) => {
  let out = replaceOne(text, (line) => line.startsWith('> 研究狀態：'), '> 研究狀態：R15累積1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H210新增9來源／7主張／2團體事件／20筆成員候選及14個日期限定人年；研究驗收210/210 PASS；未接runtime／存檔。', 'README status');
  return replaceOne(out, (line) => line.startsWith('研究資料更新至2026-10-29'), '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H210研究2021《根も葉もRumor》的選拔公布、舞蹈練習、MV、full-size表演和後來付費紀錄片。新增9來源、7主張、2團體事件、3項既有事件補證及20筆成員候選；新增14個日期限定人年，總數944（完整分母unknown）。累積1187來源、1179主張、973團體事件、3651成員候選；History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H210研究稿](docs/research/akb-2021-root-rumor-first-performance-and-dance-media-h210.md)、[H209研究稿](docs/research/akb-2021-17live-long-stream-and-expiring-replay-h209.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest research');
});
edit('SOURCE_INVENTORY.md', (text) => {
  let out = replaceOne(text, (line) => line.startsWith('此索引為R15累積來源'), '此索引為R15累積來源及AKB48史實研究。最新資料：1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H210涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看及《根も葉もRumor》多媒體宣傳鏈。來源不足時共享團體題材或保留缺口。History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。', 'SOURCE inventory summary');
  if (out.includes('### 2021《根も葉もRumor》公開工作與媒體鏈')) throw new Error('H210 inventory section already exists.');
  const anchor = '### 2021「AKB48全員集合！17時間配信」';
  if (!out.includes(anchor)) throw new Error('Missing H209 inventory section.');
  return out.replace(anchor, `${h210Inventory}${anchor}`);
});

summary.implementation.source_count = 1187;
summary.implementation.claim_count = 1179;
summary.implementation.early_group_event_research_rows = 973;
summary.implementation.early_member_event_candidates = 3651;
summary.implementation.source_discovered_member_candidates = 16;
summary.implementation.canonical_member_identity_records = 420;
summary.implementation.member_years_verified = 944;
summary.sources = 1187;
summary.claims = 1179;
summary.group_event_research_rows = 973;
summary.early_group_event_research_rows = 973;
summary.member_event_candidates = 3651;
summary.early_member_event_candidates = 3651;
summary.source_discovered_member_candidates = 16;
summary.history_matrix_rows = 211;
summary.history_matrix_checks = 210;
summary.history_matrix_gaps = 194;
summary.history_matrix_partial = 16;
summary.history_matrix_reference_only = 1;
summary.history_matrix_full = 0;
summary.research_validation_passed = 210;
summary.research_validation_failed = 0;
summary.research_validation_note = 'Research data references, matrix, and frozen v0.11 hashes only; not runtime or gameplay verification.';
summary.latest_batch_sources_added = 9;
summary.latest_batch_claims_added = 7;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 3;
summary.latest_batch_member_event_rows_added = 20;
summary.latest_batch_new_member_years = 14;
summary.latest_batch_new_member_year_names = ['大西桃香','岡部麟','柏木由紀','倉野尾成美','下尾みう','谷口めぐ','千葉恵里','西川怜','向井地美音','武藤十夢','村山彩希','山内瑞葵','横山結衣','小田えりな'];
summary.latest_research_batch = {
  id: 'H210', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 9, claims_added: 7, group_events_added: 2, group_events_updated: 3,
  member_event_rows_added: 20, member_years_added: 14, source_discovered_candidates_added: 0,
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2021-root-rumor-first-performance-and-dance-media-h210.md',
};
summary.latest_research_batch_note = 'H210 traces the 2021 根も葉もRumor selection announcement, July first performance, the August へとへと dance-practice video and MV, the release-day TikTok lesson, October full-size practice/CDTV sequence, and November paid one-week documentary. It adds nine sources, seven claims, two group events, enriches three existing events, and adds 20 member candidates. The 18 selected members share one announcement topic; only 岡田奈々 and 小田えりな receive additional named public-work items. Fourteen date-specific member-years are new (930 to 944); formal accession/departure values are unchanged and the full denominator remains unknown. All content remains research-only; runtime, saves, replay, and frozen v0.11 are unchanged.';
summary.h210_sources_added = 9;
summary.h210_claims_added = 7;
summary.h210_group_events_added = 2;
summary.h210_group_events_updated = 3;
summary.h210_member_event_candidates_added = 20;
summary.h210_new_member_years_added = 14;
summary.h210_runtime_changed = false;
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log('Synchronized H210 results and H211 handoff into PROGRESS, TASKS, CODEX_HANDOFF, DEBUG_HANDOFF, README, SOURCE_INVENTORY, and output/r15-summary.json.');
