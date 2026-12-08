import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const h208 = '- H208（2026-10-29）：研究2021 ONLINE Asia Festival的跨地直播與實體並行、直播／7日／14日回看票種、ZAIKO限定Emoris、bilibili預定標記、TikTok文化祭、Team TP台灣前夜實體活動取消與退票，以及後夜祭抽選。新增10來源／12主張／8團體事件／40筆成員題材候選；只把同期報道具名的久保怜音、小栗有以、本田仁美、岡田奈々列作4個2021-06-27日期限定活動切片。其餘12位主篇預定名單、12位ドラフト3期雜誌預告及8位後夜祭名單不計已完成活動年。日刊スポーツ報140人、X-Bomber報約150人，保留來源差異。新增大盛真歩、吉橋柚花兩個ドラフト3期來源發現候選，未補加入／離隊區間；已核人年926→930，完整分母unknown。矩陣209列（16局部／192缺口／1參考／0完整；計數欄208），研究驗收208/208 PASS。H208全數research-only；沒有改runtime／存檔／replay或0.11凍結。詳見[H208研究稿](docs/research/akb-2021-online-asia-festival-h208.md)。';
const h209 = '- [ ] 下一步：H209：擴查2021-09-19 AKB48 17LIVE長時間直播與分段回看，先核官方預告、實際節目／出場資料和各段回看期限，再只為來源明確具名者新增成員題材。把輪班、上學、時區、裝置與回看失效時間轉成可選人生遭遇，不預設玩家看過或可用該平台；優先擴充既有事件，不複製已研究的58th《根も葉もRumor》、周年演出或H208 Asia Festival。所有新內容維持research-only。';

function edit(file, transform) {
  const path = resolve(root, file);
  const before = readFileSync(path, 'utf8');
  const after = transform(before);
  if (after === before) throw new Error(`${file}: no changes applied`);
  writeFileSync(path, after, 'utf8');
}

function insertAfterHeading(text, heading, addition) {
  const marker = `${heading}\n`;
  if (!text.includes(marker)) throw new Error(`Missing heading: ${heading}`);
  if (text.includes('H208（2026-10-29）')) throw new Error('H208 status already present in target document.');
  return text.replace(marker, `${marker}\n${addition}\n`);
}

function updateExactlyOneLine(text, predicate, replacement, label) {
  const lines = text.split(/(?<=\n)/);
  const matches = [];
  for (let i = 0; i < lines.length; i += 1) if (predicate(lines[i])) matches.push(i);
  if (matches.length !== 1) throw new Error(`${label}: expected one matching line, found ${matches.length}`);
  const index = matches[0];
  lines[index] = replacement + (lines[index].endsWith('\n') ? '\n' : '');
  return lines.join('');
}

edit('PROGRESS.md', (text) => {
  let out = insertAfterHeading(text, '### 已完成', h208);
  out = updateExactlyOneLine(out, (line) => line.startsWith('- R15累積pack：'), '- R15累積pack：1173來源、1167主張、969團體事件、3542成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8覆蓋目標仍為非強制研究參考，不報虛構完成率。', 'PROGRESS R15 pack totals');
  out = updateExactlyOneLine(out, (line) => line.startsWith('- History matrix 208列'), '- History matrix 209列（16局部／192缺口／1參考／0完整；計數欄208），研究validator 208/208 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H208均為research-only。', 'PROGRESS matrix summary');
  out = updateExactlyOneLine(out, (line) => line.startsWith('- R15當前可重跑資料整理：'), '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（930個已核人年）、node scripts/validate-r15-research.mjs（208/208 PASS）。H208資料已套用，新增40筆候選及4個日期限定人年，矩陣／summary／交接已同步；不可重跑apply腳本。只改研究資料與QA，沒有runtime改動；未跑build、game、browser或runtime測試。', 'PROGRESS latest commands');
  return updateExactlyOneLine(out, (line) => line.startsWith('- [ ] 下一步：H208'), h209, 'PROGRESS next task');
});

edit('TASKS.md', (text) => {
  let out = insertAfterHeading(text, '## R15實際執行子項', h208);
  out = updateExactlyOneLine(out, (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1173來源、1167主張、969團體事件、3542成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。H208新增10來源／12主張／8團體事件／40筆成員候選及4個2021單日人年切片。', 'TASKS latest totals');
  out = updateExactlyOneLine(out, (line) => line.startsWith('- [x] History matrix 208列'), '- [x] History matrix 209列（16局部／192缺口／1參考／0完整；計數欄208），研究validator 208/208 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。', 'TASKS matrix summary');
  return updateExactlyOneLine(out, (line) => line.startsWith('- [ ] 下一步：H208'), h209, 'TASKS next task');
});

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  edit(file, (text) => {
    const statusHeading = file === 'DEBUG_HANDOFF.md' ? '## 現行研究／建置狀態' : '## 現行狀態';
    let out = insertAfterHeading(text, statusHeading, h208);
    out = updateExactlyOneLine(out, (line) => line.startsWith('- History matrix 208列'), '- History matrix 209列（16局部／192缺口／1參考／0完整；計數欄208），研究validator 208/208 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H208均為research-only。', `${file} matrix summary`);
    out = updateExactlyOneLine(out, (line) => line.startsWith('- 最近執行：H207'), '- 最近執行：H208資料套用（10來源／12主張／8事件／40成員候選）、build-member-year-coverage（930個已核人年）、validate-r15-research（208/208 PASS）、summary及交接同步；未跑build、遊戲、browser或runtime測試。', `${file} recent commands`);
    return updateExactlyOneLine(out, (line) => line.startsWith('下一步：H208'), h209.replace('- [ ] ', ''), `${file} next task`);
  });
}

edit('README.md', (text) => {
  let out = updateExactlyOneLine(text, (line) => line.startsWith('> 研究狀態：'), '> 研究狀態：R15累積1173來源、1167主張、969團體事件、3542成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。H208新增10來源／12主張／8團體事件／40筆成員候選和4個日期限定人年；研究驗收208/208 PASS；未接runtime／存檔。', 'README status');
  return updateExactlyOneLine(out, (line) => line.startsWith('研究資料更新至2026-10-29'), '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H208研究2021 ONLINE Asia Festival，涵蓋跨地票價／回看、平台公告、線上文化祭、Team TP台灣實體前夜活動取消與退票、後夜祭抽選及實際完場報道。新增10來源、12主張、8團體事件、40筆成員候選及4個具名公開活動日期切片；媒體總數140／約150保留分歧。累積1173來源、1167主張、969團體事件、3542成員候選、930個已核人年（分母unknown）；History matrix 209列（16局部／192缺口／1參考／0完整；計數欄208），研究validator 208/208 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H208研究稿](docs/research/akb-2021-online-asia-festival-h208.md)、[H207研究稿](docs/research/akb-2019-asia-festival-shanghai-h207.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest research');
});

edit('SOURCE_INVENTORY.md', (text) => {
  let out = updateExactlyOneLine(text, (line) => line.startsWith('此索引為R15累積來源'), '此索引為R15累積來源及AKB48史實研究。最新資料：1173來源、1167主張、969團體事件、3542成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H208涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、2016横浜スタジアム三場與海外姊妹團落地、2019 Bangkok與Shanghai Asia Festival，以及2021 ONLINE Asia Festival多平台與直播回看。來源不足時共享團體題材或保留缺口。History matrix 209列（16局部／192缺口／1參考／0完整；計數欄208），研究validator 208/208 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。', 'SOURCE inventory latest summary');
  const block = '### 2021 ONLINE Asia Festival：跨地直播、社群宣傳與取消後的分流（H208；S1164–S1173／C1156–C1167）\n\n- 官方活動頁列多地貨幣、直播／7日／14日回看票種、ZAIKO限定Emoris及bilibili「予定」標記；平台宣傳不等於每個地區或裝置實際可用。\n- 官方Team TP分別記錄台灣6月26日實體前夜活動取消及退票，並稱6月27日線上活動不受影響。官方文化祭計分與媒體完場報道分層保存；日刊スポーツ報140人，X-Bomber稱約150人，來源差異未解。\n- 新增10來源／12主張／8群體題材／40成員候選；只有久保怜音、小栗有以、本田仁美、岡田奈々有同期報道具名活動發言，新增4個日期限定人年。其餘預定出演、雜誌與抽選名單不當作個別完成出演；大盛真歩、吉橋柚花保留ドラフト3期身份候選，不推正式在籍日期。完整人年分母unknown；全部research-only，runtime／存檔／replay不變。詳見[H208研究稿](docs/research/akb-2021-online-asia-festival-h208.md)。\n\n';
  if (out.includes('### 2021 ONLINE Asia Festival')) throw new Error('SOURCE_INVENTORY already has an H208 section.');
  const anchor = '### 2019 Shanghai Asia Festival';
  if (!out.includes(anchor)) throw new Error('Missing H207 source inventory section.');
  return out.replace(anchor, `${block}${anchor}`);
});

console.log('Synchronized H208 results and H209 next-task handoff into PROGRESS, TASKS, CODEX_HANDOFF, DEBUG_HANDOFF, README, and SOURCE_INVENTORY.');
