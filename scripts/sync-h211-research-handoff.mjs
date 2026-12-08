import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
function replaceOnce(text, before, after, label) {
  const count = text.split(before).length - 1;
  if (count !== 1) throw new Error(`${label}: expected one exact match, found ${count}`);
  return text.replace(before, after);
}

const h211 = '- H211（2026-10-29）：整理2022年AKB48 17期生從4月公開亮相、5月福岡TGC teen、雜誌與付費冠名節目，到劇場初日公告、延期、改期、實際舉行及後來回看；另連結長谷川新奈公開活動辭退與佐藤綺星首次選拔。所有固定事實均連回既有S188–S200／C188–C199與事件索引，43筆成員候選是11人共享亮相、TGC、雜誌題材、8位首日cast及2個具名工作，不是43則個人名場面。新增1個研究矩陣列；新來源／主張／團體事件／成員候選／已核人年均0；完整人年分母仍unknown。矩陣212列（16局部／195缺口／1參考／0完整；計數欄211），研究驗收211/211 PASS。所有原創分支research-only；未改runtime／存檔／replay或0.11凍結。詳見[H211研究稿](docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md)。';
const h210Summary = '- H210（2026-10-29）：研究2021《根も葉もRumor》從選拔公布、7月首次披露、8月「-1half-へとへとver.」及MV，到9月TikTok練習直播、10月full-size／CDTV及11月付費紀錄片後看。新增9來源／7主張／2團體事件／20筆成員候選，並補強3個既有群體事件；18人選拔是共享題材，另有岡田奈々與小田えりな兩筆有來源支持的公開工作。新增14個日期限定已核人年（930→944）；加入／離隊日期不變，完整分母unknown。矩陣211列（16局部／194缺口／1參考／0完整；計數欄210），研究驗收210/210 PASS。全部research-only；runtime／存檔／replay與凍結0.11未改。詳見[H210研究稿](docs/research/akb-2021-root-rumor-first-performance-and-dance-media-h210.md)。';

let progress = read('PROGRESS.md');
progress = replaceOnce(progress, '### 已完成\n\n' + h210Summary, '### 已完成\n\n' + h211 + '\n\n' + h210Summary, 'PROGRESS latest batch');
write('PROGRESS.md', progress);

let handoff = read('CODEX_HANDOFF.md');
handoff = replaceOnce(handoff, '- H210（2026-10-29）：', h211 + '\n\n- H210（2026-10-29）：', 'CODEX_HANDOFF latest batch');
handoff = replaceOnce(handoff,
  '下一步：H211：延伸查核2022年17期生從初次公開到劇場初日的時間差、延期公告及公開活動。先用官方名單、節目／活動預告和完場材料拆出「公布、預定、改期、實際發生、後來回看」；只在來源能支持具名成員和日期時新增個人題材，否則共享17期或團體事件。讓在學、家庭安排、交通、工作與延後關注形成不同選擇，不把延期寫成玩家的必經危機；維持research-only。',
  '下一步：H212：接續17期成員在2023年前後的公開社群帳號、個人／期別活動與現場或配信工作，按公告、已舉行、後來回看分層，避免把同期名單當作完整出演。把玩家的入坑年齡、地區、原有興趣、工作／學業時間和預算套入不同接觸窗口；必要時沿用已核群體題材，缺個人來源便留缺口，不硬湊；仍為research-only。',
  'CODEX_HANDOFF next task');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = replaceOnce(debug, '- H210（2026-10-29）：', h211 + '\n\n- H210（2026-10-29）：', 'DEBUG_HANDOFF latest batch');
debug = replaceOnce(debug,
  '下一步：H211：延伸查核2022年17期生從初次公開到劇場初日的時間差、延期公告及公開活動。先用官方名單、節目／活動預告和完場材料拆出「公布、預定、改期、實際發生、後來回看」；只在來源能支持具名成員和日期時新增個人題材，否則共享17期或團體事件。讓在學、家庭安排、交通、工作與延後關注形成不同選擇，不把延期寫成玩家的必經危機；維持research-only。',
  '下一步：H212：接續17期成員在2023年前後的公開社群帳號、個人／期別活動與現場或配信工作，按公告、已舉行、後來回看分層；按玩家入坑時點、地域、原有興趣、學業／工作與預算設計多條接觸路徑。用既有共享團體題材承接沒有個人來源的成員，不硬湊；仍research-only。',
  'DEBUG_HANDOFF next task');
write('DEBUG_HANDOFF.md', debug);

let tasks = read('TASKS.md');
tasks = replaceOnce(tasks,
  '- [ ] 下一步：H211：延伸查核2022年17期生從初次公開到劇場初日的時間差、延期公告及公開活動。先用官方名單、節目／活動預告和完場材料拆出「公布、預定、改期、實際發生、後來回看」；只在來源能支持具名成員和日期時新增個人題材，否則共享17期或團體事件。讓在學、家庭安排、交通、工作與延後關注形成不同選擇，不把延期寫成玩家的必經危機；維持research-only。',
  '- [x] H211：完成2022年17期生由初公開至劇場初日的研究稿與矩陣列。沿用13個既有來源、12項主張和43筆既有共享／具名成員候選；新來源、主張、事件、候選與人年均0。設計稿保留免費／付費、近距／遠方、學生／工作、按原日／改期／回看／略過與後來入坑等路徑；長谷川新奈依官方用語記為活動辭退／活動終了。新增1個research-only矩陣列，未改runtime／存檔／replay。詳見docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md。\n- [ ] 下一步：H212：接續17期成員在2023年前後的公開社群帳號、個人／期別活動與現場或配信工作，按公告、已舉行、後來回看分層，避免把同期名單當作完整出演。依玩家入坑年份、地域、興趣、學業／工作與預算建立可分流接觸點；沒有個人來源便沿用團體題材或保留缺口，不硬湊，維持research-only。',
  'TASKS H211');
write('TASKS.md', tasks);

let readme = read('README.md');
readme = replaceOnce(readme,
  '> 研究狀態：R15累積1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H210新增9來源／7主張／2團體事件／20筆成員候選及14個日期限定人年；研究驗收210/210 PASS；未接runtime／存檔。',
  '> 研究狀態：R15累積1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H211整合2022年17期初公開至劇場初日來源及既有43筆候選，新增1個研究矩陣列、0筆來源／主張／成員或人年資料；研究驗收211/211 PASS；未接runtime／存檔。',
  'README header');
readme = replaceOnce(readme,
  '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H210研究2021《根も葉もRumor》的選拔公布、舞蹈練習、MV、full-size表演和後來付費紀錄片。新增9來源、7主張、2團體事件、3項既有事件補證及20筆成員候選；新增14個日期限定人年，總數944（完整分母unknown）。累積1187來源、1179主張、973團體事件、3651成員候選；History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H210研究稿](docs/research/akb-2021-root-rumor-first-performance-and-dance-media-h210.md)、[H209研究稿](docs/research/akb-2021-17live-long-stream-and-expiring-replay-h209.md)及[當前交接](CODEX_HANDOFF.md)。',
  '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H211整理2022年17期生從初公開、福岡活動、雜誌／付費節目到公演延期／改期／完演，連結長谷川新奈活動辭退與佐藤綺星首次選拔。新增1個research-only矩陣列，使用既有S188–S200／C188–C199與43筆共享／具名候選；來源、主張、事件、候選及已核人年總數不變。累積1187來源、1179主張、973團體事件、3651成員候選及944個已核人年；History matrix 212列（16局部／195缺口／1參考／0完整；計數欄211），研究validator 211/211 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H211研究稿](docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md)、[H210研究稿](docs/research/akb-2021-root-rumor-first-performance-and-dance-media-h210.md)、[當前交接](CODEX_HANDOFF.md)。',
  'README current research');
write('README.md', readme);

let inventory = read('SOURCE_INVENTORY.md');
inventory = replaceOnce(inventory,
  '此索引為R15累積來源及AKB48史實研究。最新資料：1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H210涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看及《根も葉もRumor》多媒體宣傳鏈。來源不足時共享團體題材或保留缺口。History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。',
  '此索引為R15累積來源及AKB48史實研究。最新資料：1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H211涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看、《根も葉もRumor》多媒體宣傳鏈及2022年17期生由公開亮相至劇場初日。來源不足時共享團體題材或保留缺口。History matrix 212列（16局部／195缺口／1參考／0完整；計數欄211），研究validator 211/211 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。',
  'SOURCE_INVENTORY header');
inventory = replaceOnce(inventory,
  '### 2021《根も葉もRumor》公開工作與媒體鏈（H210；S1179–S1187／C1173–C1179）',
  '### 2022年17期生由公開亮相至劇場初日（H211；沿用S188–S200／C188–C199）\n\n- 追蹤公開亮相、TGC teen福岡、雜誌、付費冠名節目、原定初日與延期／改期／完演；分清每次公告何時可知及玩家接觸條件。\n- 長谷川新奈依官方記錄為活動辭退／活動終了；佐藤綺星首次選拔是有來源的個人公開工作。43筆成員候選共享團體題材，不代表43位不同成員或逐人名場面。\n- H211只增加1個研究矩陣列；不新增來源、主張、事件、成員候選或人年。原創玩法分支仍research-only。詳見[H211研究稿](docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md)。\n\n### 2021《根も葉もRumor》公開工作與媒體鏈（H210；S1179–S1187／C1173–C1179）',
  'SOURCE_INVENTORY H211 section');
write('SOURCE_INVENTORY.md', inventory);

const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.history_matrix_rows = 212;
summary.history_matrix_gaps = 195;
summary.research_validation_passed = 211;
summary.research_validation_failed = 0;
summary.research_validation_note = 'R15 research-data integrity and frozen-version checks only; not runtime, simulation or browser-play evidence.';
summary.sources = 1187;
summary.claims = 1179;
summary.group_event_research_rows = 973;
summary.member_event_candidates = 3651;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_research_batch = 'H211';
summary.current_history_matrix = { rows: 212, checks: 211, partial_mechanism: 16, gap: 195, reference_study_only: 1, fully_verified_contracts: 0 };
summary.implementation.h211_matrix_rows_added = 1;
summary.implementation.h211_sources_added = 0;
summary.implementation.h211_claims_added = 0;
summary.implementation.h211_group_events_added = 0;
summary.implementation.h211_member_event_candidates_added = 0;
summary.implementation.h211_new_member_years_added = 0;
summary.implementation.h211_runtime_changed = false;
summary.implementation.latest_research_batch = 'H211';
summary.implementation.current_history_matrix = summary.current_history_matrix;
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

console.log(JSON.stringify({ files_updated: 7, summary_matrix: summary.current_history_matrix, latest_batch: summary.latest_research_batch }, null, 2));
