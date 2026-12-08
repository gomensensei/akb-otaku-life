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
  const first = text.indexOf(before);
  if (first < 0) throw new Error(`Could not find ${label}`);
  if (text.indexOf(before, first + before.length) >= 0) throw new Error(`Found multiple ${label} matches`);
  return text.slice(0, first) + after + text.slice(first + before.length);
};

const h214 = '- H214（2026-10-29）：補查18期生「AKB48 100のコト」六篇有日期及姓名的個人內容（6月9日三篇、6月16日三篇），另核八人回答色紙活動、分享規則、日本國內獎品寄送限制，以及當時映像倉庫月費1,078円與免費短版預覽。新增S1195–S1197／C1186–C1188、1個群體事件、6筆成員題材、0已核人年；成田香姫奈與八木愛月個人篇發布日期保留unknown，不推定缺席或不存在。五名原兩題成員升至三題，秋山由奈為四題，八木愛月三題，成田維持兩題；完整人年分母unknown。累積1197來源／1188主張／977團體事件／3667成員候選及944已核人年；矩陣215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS。全部research-only，未改runtime／存檔／replay／0.11凍結。詳見[H214研究稿](docs/research/akb-2023-18th-100-no-koto-h214.md)。';
const next = '下一步：H215沿玩家入坑年代補2024年18期的團體作品、活動與可回看的公開內容；核對公告、實際播出／演出及票務可及性，成員沒有獨立題材時用有來源的團體工作或保留缺口。';
const currentTotal = '- [x] 最新總數：1197來源、1188主張、977團體事件、3667成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H214新增3來源／3主張／1團體事件／6成員題材／0人年，矩陣215列、研究驗收214/214 PASS。';
const currentMatrix = '- [x] History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。';

let file = 'README.md';
let text = read(file);
text = replaceOnce(text,
  '> 研究狀態：R15累積1194來源、1185主張、976團體事件、3661成員事件候選；49列cohort索引、944個已核人年，完整roster與人年分母unknown。H213新增3來源／2主張／1群體事件／10成員候選、0人年；矩陣214列、研究驗收213/213 PASS；所有新內容research-only，未接runtime／存檔。',
  '> 研究狀態：R15累積1197來源、1188主張、977團體事件、3667成員事件候選；49列cohort索引、944個已核人年，完整roster與人年分母unknown。H214新增3來源／3主張／1群體事件／6成員題材、0人年；矩陣215列、研究驗收214/214 PASS；所有新內容research-only，未接runtime／存檔。', 'README current count line');
text = replaceOnce(text,
  '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H212研究2023年17期多種接觸窗口，H213研究18期從公開披露、SHOWROOM、劇場初日到首次單曲選拔。H213新增3來源／2主張／1群體事件／10成員候選、0人年；兩個預定cast均保留scheduled-only，8名成員各有2個已核共享題材、兩名首次選拔者各3個。累積1194來源、1185主張、976團體事件、3661成員候選及944個已核人年；完整roster／人年分母unknown。History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（只驗研究資料與凍結版本，不代表runtime或遊戲實玩）。內容仍research-only，runtime／存檔／replay／0.11未改；詳見[H213研究稿](docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md)、[H212研究稿](docs/research/akb-2023-17th-generation-entry-paths-h212.md)、[當前交接](CODEX_HANDOFF.md)。',
  '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H212涵蓋2023年17期多種接觸窗口，H213整理18期公開披露、SHOWROOM、劇場初日與首次單曲選拔，H214補入「100のコト」六篇個人發布及映像倉庫活動規則。H214新增3來源／3主張／1群體事件／6成員題材、0人年；六篇個人內容有日期來源，另兩人的發布日期保留unknown。累積1197來源、1188主張、977團體事件、3667成員候選及944個已核人年；完整roster／人年分母unknown。History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（只驗研究資料與凍結版本，不代表runtime或遊戲實玩）。內容仍research-only，runtime／存檔／replay／0.11未改；詳見[H214研究稿](docs/research/akb-2023-18th-100-no-koto-h214.md)、[H213研究稿](docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md)、[當前交接](CODEX_HANDOFF.md)。', 'README R15 paragraph');
write(file, text);

file = 'PROGRESS.md';
text = read(file);
if (!text.includes('- H214（2026-10-29）')) text = text.replace('### 已完成\n\n', `### 已完成\n\n${h214}\n\n`);
text = replaceOnce(text, 'History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H213均為research-only。', 'History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H214均為research-only。', 'PROGRESS current matrix summary');
text = replaceOnce(text, 'node scripts/validate-r15-research.mjs（213/213 PASS）。H213新增3來源／2主張／1群體事件／10成員候選，重分類8筆劇場名單，0新增人年；runtime、build、遊戲與browser未測。', 'node scripts/validate-r15-research.mjs（214/214 PASS）。H214新增3來源／3主張／1群體事件／6成員題材，0新增人年；runtime、build、遊戲與browser未測。', 'PROGRESS latest verification line');
text = replaceOnce(text, '目前研究資料／矩陣／0.11凍結驗收為 **213/213 PASS**', '目前研究資料／矩陣／0.11凍結驗收為 **214/214 PASS**', 'PROGRESS current pass count');
text = replaceOnce(text, '- [ ] 下一步：H214先追查18期生2023年其他有播後或完場證據的團體工作，優先嘗試補一個能讓六名兩題成員達到第三題的真實共享事件；沒有可靠個人事件時保留缺口，不以預定cast湊數。之後按玩家首次入坑年代，延伸2024年及其他期別。', `- [ ] ${next}`, 'PROGRESS next step');
write(file, text);

file = 'TASKS.md';
text = read(file);
text = replaceOnce(text, '## R15實際執行子項\n\n', `## R15實際執行子項\n\n- [x] ${h214.slice(2)}\n\n`, 'TASKS insert point');
text = replaceOnce(text, '- [x] 最新總數：1194來源、1185主張、976團體事件、3661成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H213新增3來源／2主張／1團體事件／10候選、0人年，矩陣214列、研究驗收213/213 PASS。', currentTotal, 'TASKS current totals');
text = replaceOnce(text, '- [x] History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。', currentMatrix, 'TASKS current matrix');
text = replaceOnce(text, '- [ ] 下一步：H214先追查18期生2023年其他有播後或完場證據的團體工作，優先嘗試補一個能讓六名兩題成員達到第三題的真實共享事件；沒有可靠個人事件時保留缺口，不以預定cast湊數。之後按玩家首次入坑年代，延伸2024年及其他期別。', `- [ ] ${next}`, 'TASKS next step');
write(file, text);

file = 'SOURCE_INVENTORY.md';
text = read(file);
const inventoryTop = '此索引為R15累積來源及AKB48史實研究。最新資料：1197來源、1188主張、977團體事件、3667成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H214涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看、《根も葉もRumor》多媒體宣傳鏈及2022–2023年17／18期不同入坑與劇場／配信／付費個人內容路徑。H213將劇場預定cast保留為scheduled-only；H214只計有官方發布日期的六篇「100のコト」個人篇，另兩人的日期unknown。History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（只驗研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。';
text = replaceOnce(text, text.split('\n')[2], inventoryTop, 'SOURCE_INVENTORY summary');
const section = `### 2023年18期生：「100のコト」個人內容與活動規則（H214；新增S1195–S1197／C1186–C1188）\n\n- 官方兩批公告具名發布六篇個人內容：6月9日山口結愛、久保姫菜乃、秋山由奈；6月16日新井彩永、工藤華純、迫由芽実。短版預覽及映像倉庫當時月費1,078円亦見官方公告。\n- 6月9日活動規則列18期八人回答色紙，每人三份、共24份；參加要從內容頁分享並使用Twitter帳號，獎品寄送限日本國內居住／收件。這不等同玩家可觀看、參加或得獎。成田香姫奈、八木愛月個人篇發布日期未從已找到的公告確認。\n- 新增3來源／3主張／1群體事件／6成員題材候選、0人年。五名原兩題成員各增一題；秋山由奈四題，八木愛月三題，成田維持兩題。全部research-only。詳見[H214研究稿](docs/research/akb-2023-18th-100-no-koto-h214.md)。\n\n`;
text = replaceOnce(text, '### 2023年18期生由初披露到首次單曲選拔（H213；新增S1192–S1194／C1184–C1185）', section + '### 2023年18期生由初披露到首次單曲選拔（H213；新增S1192–S1194／C1184–C1185）', 'SOURCE_INVENTORY H214 insertion');
write(file, text);

for (const handoff of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  text = read(handoff);
  const heading = handoff === 'CODEX_HANDOFF.md' ? '## 現行狀態\n\n' : '## 現行研究／建置狀態\n\n';
  text = replaceOnce(text, heading, `${heading}${h214}\n\n`, `${handoff} insert point`);
  text = replaceOnce(text, 'History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H213均為research-only。', 'History matrix 215列（16局部／198缺口／1參考／0完整；計數欄214），研究validator 214/214 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H214均為research-only。', `${handoff} current matrix`);
  text = replaceOnce(text, '下一步：H214先追查18期生2023年其他有播後或完場證據的團體工作，優先嘗試補一個能讓六名兩題成員達到第三題的真實共享事件；沒有可靠個人事件時保留缺口，不以預定cast湊數。之後按玩家首次入坑年代，延伸2024年及其他期別。', next, `${handoff} next step`);
  text = replaceOnce(text, 'build-member-year-coverage（944已核人年、分母unknown）、validate-r15-research（213/213 PASS）', 'build-member-year-coverage（944已核人年、分母unknown）、validate-r15-research（214/214 PASS）', `${handoff} last run`);
  write(handoff, text);
}

file = 'README.md';
text = read(file);
if (text.includes('兩個預定cast均保留scheduled-only')) text = text.replace('兩個預定cast均保留scheduled-only', '兩組預定cast均保留scheduled-only');
write(file, text);

console.log('H214 current documentation summaries synchronized.');
