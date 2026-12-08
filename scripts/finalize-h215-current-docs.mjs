import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n');
const write = (path, value) => {
  const absolute = resolve(root, path);
  const eol = readFileSync(absolute, 'utf8').includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(absolute, value.replace(/\n/g, eol), 'utf8');
};
const replaceOnce = (text, before, after, label) => {
  const at = text.indexOf(before);
  if (at < 0) throw new Error(`Missing ${label}`);
  return text.slice(0, at) + after + text.slice(at + before.length);
};

const h215 = '- H215（2026-10-29）：核18期一週年粉絲見面會由2月27日預告、4月3日拍攝／螢光棒事前規則，到6月7日官方回看事後確認4月9日群體活動舉行。票務是星期二東京場，須「柱の会」會員及連結票務帳戶；席位5,500円，申請超額才抽選，沒有抽選率資料。拍攝與螢光棒是演前企劃，八名預定cast逐人最後出席未知。官方後續上架全場及短版預覽；1,078円是當時影像庫月費。新增S1198–S1200／C1189–C1191、1個群體事件／8筆共用成員topic、0新增獨特人年（944維持）；18期八人2024年topic各由3項升至4項。累積1200來源／1191主張／978團體事件／3675成員候選及944已核人年；矩陣216列（16局部／199缺口／1參考／0完整；計數欄215），研究validator 215/215 PASS。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H215研究稿](docs/research/akb-2024-18th-first-anniversary-fan-meeting-h215.md)。';
const next = '下一步：H216沿不同年代入坑路徑，查2024年18期以外的官方節目／媒體／歌曲公開工作，逐項分開預告、實際播出、具名成員與延後回看；已有團體資料可共享，找不到獨立名場面不硬湊。';
const currentTotals = '- [x] 最新總數：1200來源、1191主張、978團體事件、3675成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H215新增3來源／3主張／1群體事件／8共用成員topic、0新增獨特人年；矩陣216列、研究驗收215/215 PASS。';
const currentMatrix = '- [x] History matrix 216列（16局部／199缺口／1參考／0完整；計數欄215），研究validator 215/215 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。';

let file = 'README.md';
let text = read(file);
if (!text.includes('H215研究稿')) {
text = replaceOnce(text,
  '> 研究狀態：R15累積1197來源、1188主張、977團體事件、3667成員事件候選；49列cohort索引、944個已核人年，完整roster與人年分母unknown。H214新增3來源／3主張／1群體事件／6成員題材、0人年；矩陣215列、研究驗收214/214 PASS；所有新內容research-only，未接runtime／存檔。',
  '> 研究狀態：R15累積1200來源、1191主張、978團體事件、3675成員事件候選；49列cohort索引、944個已核人年，完整roster與人年分母unknown。H215新增3來源／3主張／1群體事件／8共用成員topic、0新增獨特人年；矩陣216列、研究驗收215/215 PASS；所有新內容research-only，未接runtime／存檔。', 'README header totals');
text = replaceOnce(text,
  '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H212涵蓋2023年17期多種接觸窗口，H213整理18期公開披露、SHOWROOM、劇場初日與首次單曲選拔，H214補入「100のコト」六篇個人發布及映像倉庫活動規則。H214新增3來源／3主張／1群體事件／6成員題材、0人年；六篇個人內容有日期來源，另兩人的發布日期保留unknown。累積1197來源、1188主張、977團體事件、3667成員候選及944個已核人年；完整roster／人年分母unknown。History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（只驗研究資料與凍結版本，不代表runtime或遊戲實玩）。內容仍research-only，runtime／存檔／replay／0.11未改；詳見[H214研究稿](docs/research/akb-2023-18th-100-no-koto-h214.md)、[H213研究稿](docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md)、[當前交接](CODEX_HANDOFF.md)。',
  '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H212涵蓋2023年17期多種接觸窗口，H213整理18期公開披露、SHOWROOM、劇場初日與首次單曲選拔，H214補入六篇「100のコト」個人發布，H215追查2024年18期一週年粉絲見面會的票務、當日企劃預告及官方事後回看。H215新增3來源／3主張／1群體事件／8共用成員topic、0新增獨特人年；八人共用一個群體題材，逐人最後出席未確認。累積1200來源、1191主張、978團體事件、3675成員候選及944個已核人年；完整roster／人年分母unknown。History matrix 216列（16局部／199缺口／1參考／0完整；計數欄215），研究validator 215/215 PASS（只驗研究資料與凍結版本，不代表runtime或遊戲實玩）。內容仍research-only，runtime／存檔／replay／0.11未改；詳見[H215研究稿](docs/research/akb-2024-18th-first-anniversary-fan-meeting-h215.md)、[H214研究稿](docs/research/akb-2023-18th-100-no-koto-h214.md)、[當前交接](CODEX_HANDOFF.md)。', 'README R15 summary');
write(file, text);
}

file = 'PROGRESS.md';
text = read(file);
text = replaceOnce(text, '### 已完成\n\n', `### 已完成\n\n${h215}\n\n`, 'PROGRESS H215 insertion');
text = replaceOnce(text,
  '- History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H214均為research-only。',
  `${currentMatrix.slice(0, -1)}H173–H215均為research-only。`, 'PROGRESS current matrix summary');
text = replaceOnce(text,
  '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、944個已核人年、16個來源發現候選；431達非強制參考線／513低於參考線）、node scripts/validate-r15-research.mjs（214/214 PASS）。H214新增3來源／3主張／1群體事件／6成員題材，0新增人年；runtime、build、遊戲與browser未測。',
  '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、944個已核人年、16個來源發現候選；431達非強制參考線／513低於參考線）、node scripts/validate-r15-research.mjs（215/215 PASS）。H215新增3來源／3主張／1群體事件／8共用成員topic，0新增獨特人年；runtime、build、遊戲與browser未測.', 'PROGRESS current commands');
text = replaceOnce(text,
  '- 早期增量驗收曾為 **205/205 PASS**；目前研究資料／矩陣／0.11凍結驗收為 **214/214 PASS**（不代表runtime或遊戲實玩）。',
  '- 早期增量驗收曾為 **205/205 PASS**；目前研究資料／矩陣／0.11凍結驗收為 **215/215 PASS**（不代表runtime或遊戲實玩）。', 'PROGRESS current pass count');
text = replaceOnce(text,
  '- [ ] 下一步：H215沿玩家入坑年代補2024年18期的團體作品、活動與可回看的公開內容；核對公告、實際播出／演出及票務可及性，成員沒有獨立題材時用有來源的團體工作或保留缺口。',
  `- [ ] ${next}`, 'PROGRESS next step');
write(file, text);

file = 'TASKS.md';
text = read(file);
text = replaceOnce(text, '## R15實際執行子項\n\n', `## R15實際執行子項\n\n- [x] ${h215.slice(2)}\n\n`, 'TASKS H215 insertion');
text = replaceOnce(text,
  '- [x] 最新總數：1197來源、1188主張、977團體事件、3667成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H214新增3來源／3主張／1團體事件／6成員題材／0人年，矩陣215列、研究驗收214/214 PASS.',
  currentTotals, 'TASKS current totals');
text = replaceOnce(text,
  '- [x] History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。',
  currentMatrix, 'TASKS current matrix');
text = replaceOnce(text,
  '- [ ] 下一步：H215沿玩家入坑年代補2024年18期的團體作品、活動與可回看的公開內容；核對公告、實際播出／演出及票務可及性，成員沒有獨立題材時用有來源的團體工作或保留缺口。',
  `- [ ] ${next}`, 'TASKS next step');
write(file, text);

file = 'SOURCE_INVENTORY.md';
text = read(file);
text = replaceOnce(text,
  '此索引為R15累積來源及AKB48史實研究。最新資料：1197來源、1188主張、977團體事件、3667成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H214涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看、《根も葉もRumor》多媒體宣傳鏈及2022–2023年17／18期不同入坑與劇場／配信／付費個人內容路徑。H213將劇場預定cast保留為scheduled-only；H214只計有官方發布日期的六篇「100のコト」個人篇，另兩人的日期unknown。History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（只驗研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。',
  '此索引為R15累積來源及AKB48史實研究。最新資料：1200來源、1191主張、978團體事件、3675成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H215涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看、《根も葉もRumor》多媒體宣傳鏈及2022–2024年不同世代入坑、劇場、配信、個人內容與周年活動。H213將劇場預定cast保留為scheduled-only；H214只計有日期來源的六篇「100のコト」個人篇，另兩人的發布日期unknown；H215以官方回看證明18期群體見面會舉行，但逐人出席仍unknown。History matrix 216列（16局部／199缺口／1參考／0完整；計數欄215），研究validator 215/215 PASS（只驗研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。', 'SOURCE_INVENTORY header summary');
const h215Section = `### 2024年18期生一週年粉絲見面會（H215；新增S1198–S1200／C1189–C1191）\n\n- 2月27日官方預告4月9日星期二東京晚間活動、列八人預定cast及「柱の会」會員申請、5,500円票價與超額抽選條件；抽選率及玩家資格未知。4月3日拍攝時段與八色螢光棒規則仍屬演前計劃，不能映射成員色或推定企劃已執行。\n- 官方6月7日影像庫上架通知回述這是18期一週年當日舉行的初次粉絲見面會。該證據確認團體活動，不確認八名預告成員逐人最後出席；全場與短版預覽、當時月費1,078円為後續觀看路徑，個人可及性／觀看未知。\n- 新增3來源／3主張／1群體事件／8共用成員topic、0新增獨特人年（944維持）。八人2024年度題材由各3項增至各4項；所有路徑research-only。詳見[H215研究稿](docs/research/akb-2024-18th-first-anniversary-fan-meeting-h215.md)。\n\n`;
text = replaceOnce(text, '### 2023年18期生：「100のコト」個人內容與活動規則（H214；新增S1195–S1197／C1186–C1188）', h215Section + '### 2023年18期生：「100のコト」個人內容與活動規則（H214；新增S1195–S1197／C1186–C1188）', 'SOURCE_INVENTORY H215 insertion');
write(file, text);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  text = read(file);
  const heading = file === 'CODEX_HANDOFF.md' ? '## 現行狀態\n\n' : '## 現行研究／建置狀態\n\n';
  text = replaceOnce(text, heading, `${heading}${h215}\n\n`, `${file} H215 insertion`);
  text = replaceOnce(text,
    '- History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H214均為research-only。',
    `${currentMatrix.slice(0, -1)}H173–H215均為research-only。`, `${file} current matrix`);
  text = replaceOnce(text,
    '下一步：H215沿玩家入坑年代補2024年18期的團體作品、活動與可回看的公開內容；核對公告、實際播出／演出及票務可及性，成員沒有獨立題材時用有來源的團體工作或保留缺口。',
    next, `${file} next step`);
  text = replaceOnce(text,
    '最近執行：H213 18期2023入口研究、來源時序校正、scheduled-only成員名單、成員題材／matrix／交接同步；build-member-year-coverage（944已核人年、分母unknown）、validate-r15-research（214/214 PASS）。',
    '最近執行：H215 18期週年見面會票務／事前企劃／事後影像研究；build-member-year-coverage（944已核人年、分母unknown）、validate-r15-research（215/215 PASS）。', `${file} latest execution`);
  write(file, text);
}

file = 'docs/research/akb-2024-generation-theater-and-cross-border.md';
text = read(file);
text = replaceOnce(text,
  '| 18期：秋山由奈、新井彩永、工藤華純、久保姫菜乃、迫由芽実、成田香姫奈、八木愛月、山口結愛 | 8 | 每人3 | 各人目前3個可核topic；不額外補數 |',
  '| 18期：秋山由奈、新井彩永、工藤華純、久保姫菜乃、迫由芽実、成田香姫奈、八木愛月、山口結愛 | 8 | 每人4 | H215加入一個共同一週年粉絲見面會topic；不代表八人逐一登台 |', '2024 18期 member topic table');
text = replaceOnce(text,
  '17期主題為全員升格公告、2023年歌曲「あの夏の防波堤」於2024年的MV首播、以及五地昇格記念巡演。18期主題為同一MV首播、五地巡演、及64th收錄曲「君と僕のポールスター」。19期主題包括公開亮相、個人SHOWROOM排程、劇場公演初日、參與17期巡演及「君と僕のポールスター」。',
  '17期主題為全員升格公告、2023年歌曲「あの夏の防波堤」於2024年的MV首播、以及五地昇格記念巡演。18期原有三個主題為同一MV首播、五地巡演及64th收錄曲「君と僕のポールスター」；H215再加18期一週年見面會的群體topic，2024年每人共四題。官方預告名單曾列八人，但事後材料只確認18期層級活動舉行，不能據此宣稱八人都到場或逐人登台。19期主題包括公開亮相、個人SHOWROOM排程、劇場公演初日、參與17期巡演及「君と僕のポールスター」。', '2024 18期 topic paragraph');
write(file, text);

console.log('H215 current documentation and 2024 cohort coverage summary synchronized.');
