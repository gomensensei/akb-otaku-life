import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const h213 = '- H213（2026-10-29）：整理18期生2023年公開披露、兩種SHOWROOM形式、劇場初日、合作MV及首次單曲選拔。新增S1192–S1194／C1184–C1185、1個群體事件、10筆成員候選；8筆7月2日預定劇場cast改列scheduled-only，另8筆常規SHOWROOM第1回預定cast同樣不計完成；秋山由奈與八木愛月的首次選拔公告列為已核公開工作。8名成員各有2個已核共享題材，兩位首次選拔者各3個；新增已核人年0，分母仍unknown。累積1194來源／1185主張／976團體事件／3661成員候選及944已核人年；矩陣214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS。全部research-only，未改runtime／存檔／replay／0.11凍結。詳見[H213研究稿](docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md)。';
const nextStep = '- [ ] 下一步：H214先追查18期生2023年其他有播後或完場證據的團體工作，優先嘗試補一個能讓六名兩題成員達到第三題的真實共享事件；沒有可靠個人事件時保留缺口，不以預定cast湊數。之後按玩家首次入坑年代，延伸2024年及其他期別。';

function loadLines(relative) {
  const text = readFileSync(resolve(root, relative), 'utf8');
  return { lines: text.split(/\r?\n/), eol: text.includes('\r\n') ? '\r\n' : '\n' };
}
function saveLines(relative, lines, eol) {
  writeFileSync(resolve(root, relative), lines.join(eol), 'utf8');
}
function insertAfterHeading(relative, heading, insertion, expected = 1) {
  const { lines, eol } = loadLines(relative);
  const indexes = lines.map((line, index) => line === heading ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== expected) throw new Error(`${relative}: expected ${expected} heading match(es) for ${heading}, found ${indexes.length}`);
  let index = indexes[0] + 1;
  if (lines[index] === '') index += 1;
  lines.splice(index, 0, insertion, '');
  saveLines(relative, lines, eol);
}
function replaceOneLine(relative, predicate, replacement, label) {
  const { lines, eol } = loadLines(relative);
  const indexes = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${relative}: expected one ${label} line, found ${indexes.length}`);
  lines[indexes[0]] = replacement;
  saveLines(relative, lines, eol);
}

insertAfterHeading('PROGRESS.md', '### 已完成', h213, 13);
replaceOneLine('PROGRESS.md', (line) => line.startsWith('- R15累積pack：'), '- R15累積pack：1194來源、1185主張、976團體事件、3661成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8題數為非強制研究參考，不報虛構完成率。', 'latest R15 totals');
replaceOneLine('PROGRESS.md', (line) => line.startsWith('- History matrix 213列') && line.includes('H173–H212均為research-only'), '- History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H213均為research-only。', 'current matrix status');
replaceOneLine('PROGRESS.md', (line) => line.startsWith('- R15當前可重跑資料整理：'), '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、944個已核人年、16個來源發現候選；431達非強制參考線／513低於參考線）、node scripts/validate-r15-research.mjs（213/213 PASS）。H213新增3來源／2主張／1群體事件／10成員候選，重分類8筆劇場名單，0新增人年；runtime、build、遊戲與browser未測。', 'current research evidence line');
replaceOneLine('PROGRESS.md', (line) => line.startsWith('- 早期增量驗收曾為') && line.includes('最新研究資料'), '- 早期增量驗收曾為 **205/205 PASS**；目前研究資料／矩陣／0.11凍結驗收為 **213/213 PASS**（不代表runtime或遊戲實玩）。', 'latest validator evidence');
replaceOneLine('PROGRESS.md', (line) => line.startsWith('- [ ] 下一步：H213：'), nextStep, 'next research step');

insertAfterHeading('TASKS.md', '## R15實際執行子項', h213);
replaceOneLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1194來源、1185主張、976團體事件、3661成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H213新增3來源／2主張／1團體事件／10候選、0人年，矩陣214列、研究驗收213/213 PASS。', 'latest R15 totals');
replaceOneLine('TASKS.md', (line) => line.startsWith('- [ ] 下一步：H213研究'), nextStep, 'next research step');

insertAfterHeading('CODEX_HANDOFF.md', '## 現行狀態', h213);
replaceOneLine('CODEX_HANDOFF.md', (line) => line.startsWith('- History matrix 213列') && line.includes('H173–H212均為research-only'), '- History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H213均為research-only。', 'current matrix status');
replaceOneLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 最近執行：'), '- 最近執行：H213 18期2023入口研究、來源時序校正、scheduled-only成員名單、成員題材／matrix／交接同步；build-member-year-coverage（944已核人年、分母unknown）、validate-r15-research（213/213 PASS）。未改runtime／存檔／replay／0.11，未跑遊戲build、browser或runtime測試。', 'latest execution');

insertAfterHeading('DEBUG_HANDOFF.md', '## 現行研究／建置狀態', h213);
replaceOneLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- History matrix 213列') && line.includes('H173–H212均為research-only'), '- History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H213均為research-only。', 'current matrix status');
replaceOneLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- 最近執行：'), '- 最近執行：H213 18期2023入口研究、來源時序校正、scheduled-only成員名單、成員題材／matrix／交接同步；build-member-year-coverage（944已核人年、分母unknown）、validate-r15-research（213/213 PASS）。Runtime未改；未跑遊戲build、browser或runtime測試。', 'latest execution');

replaceOneLine('SOURCE_INVENTORY.md', (line) => line.startsWith('此索引為R15累積來源'), '此索引為R15累積來源及AKB48史實研究。最新資料：1194來源、1185主張、976團體事件、3661成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H213涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看、《根も葉もRumor》多媒體宣傳鏈及2022–2023年17／18期不同入坑與劇場／配信路徑。H213修正18期劇場預定cast不可當作已核逐人成員演出；來源不足時共享團體題材或保留缺口。History matrix 214列（16局部／197缺口／1參考／0完整；計數欄213），研究validator 213/213 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。', 'current source inventory summary');

const sourceInventory = loadLines('SOURCE_INVENTORY.md');
const h212Heading = '### 2023年17期生的多種接觸窗口（H212；新增S1188–S1191／C1181–C1183）';
const h212Index = sourceInventory.lines.indexOf(h212Heading);
if (h212Index < 0) throw new Error('SOURCE_INVENTORY.md: H212 section heading not found');
sourceInventory.lines.splice(h212Index, 0,
  '### 2023年18期生由初披露到首次單曲選拔（H213；新增S1192–S1194／C1184–C1185）',
  '',
  '- 官方NEWS日期索引將個別SHOWROOM公告列於5月2日；個別詳情頁現時返回404，因此公告日期只由官方索引支持。另收錄4月27日常規節目安排及第1回預定名單。',
  '- 7月2日劇場初日由7月10日官方公告作團體層級回述；預定8人cast仍不計已完成個人出演。秋山由奈與八木愛月的63rd首次選拔公告為有來源支持的公開工作。',
  '- 8名成員各有兩項已核共享題材；其餘預定cast保留scheduled-only。H213新增3來源／2主張／1群體事件／10候選，0人年；全部research-only。詳見[H213研究稿](docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md)。',
  '',
);
saveLines('SOURCE_INVENTORY.md', sourceInventory.lines, sourceInventory.eol);

replaceOneLine('README.md', (line) => line.startsWith('> 研究狀態：'), '> 研究狀態：R15累積1194來源、1185主張、976團體事件、3661成員事件候選；49列cohort索引、944個已核人年，完整roster與人年分母unknown。H213新增3來源／2主張／1群體事件／10成員候選、0人年；矩陣214列、研究驗收213/213 PASS；所有新內容research-only，未接runtime／存檔。', 'README research status');

console.log('Updated PROGRESS, TASKS, both handoffs, SOURCE_INVENTORY and README for H213.');
