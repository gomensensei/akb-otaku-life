import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const h206 = '- H206（2026-10-29）：研究2019 Bangkok Asia Festival，將Nonthaburi省Pak Kret場地、七團兩部活動、1,000泰銖10枚Enjoy Ticket／1,800–4,000泰銖演唱會票、演前播送計畫、實際完場報道及2022官方單曲片段分層。Natalie報道計76名成員、33首歌；具名跨團單位與公開談話支援横山由依、岡田奈々、向井地美音、小栗有以、岡部麟、高橋朱里六筆日期限定題材。新增5來源／6主張／5團體事件／6成員候選，人年916→922（+6個2019日期切片），完整分母unknown。矩陣207列（16局部／190缺口／1參考／0完整；計數欄206），研究驗收206/206 PASS。播送僅為預告、票務不推抽選率或實際消費；2022影片只是一首歌，不代表看過全場。本批research-only，runtime／存檔／replay及0.11凍結不變。詳見[H206研究稿](docs/research/akb-2019-asia-festival-bangkok-h206.md)。';
const h207 = '- [ ] 下一步：H207：研究2019-08-24上海Asia Festival，分開演前公告、場地與當地入場／播送條件、實際完場與具名成員活動；核對中國內地與日本等地玩家可見入口及語言／交通差異。預告不等於實際出演，售票不等於入場，活動片段不等於完整回放；所有新遭遇維持research-only。';
const counts = '- R15累積pack：1157來源、1147主張、955團體事件、3493成員事件候選；49列cohort索引、922個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8覆蓋目標仍為非強制研究參考，不報虛構完成率。';
const matrix = '- History matrix 207列（16局部／190缺口／1參考／0完整；計數欄206），研究validator 206/206 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H206均為research-only。';
const rerun = '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（922個已核人年）、node scripts/validate-r15-research.mjs（206/206 PASS）。H206資料套用、成員人年同步及矩陣計數整理已執行；不要重跑apply/finalize腳本。只改研究資料與QA，沒有runtime改動；未跑build、game、browser或runtime測試。';

function replaceLine(text, prefix, replacement) {
  const lines = text.split(/(?<=\n)/);
  const i = lines.findIndex((line) => line.startsWith(prefix));
  if (i < 0) {
    if (lines.some((line) => line.replace(/\r?\n$/, '') === replacement)) return text;
    throw new Error(`Missing line beginning: ${prefix}`);
  }
  lines[i] = `${replacement}${lines[i].endsWith('\n') ? '\n' : ''}`;
  return lines.join('');
}
function insertOnce(text, before, value) {
  if (text.includes(value)) return text;
  const i = text.indexOf(before);
  if (i < 0) throw new Error(`Missing insertion marker: ${before}`);
  return `${text.slice(0, i)}${value}\n\n${text.slice(i)}`;
}
function edit(file, fn) {
  const path = resolve(root, file);
  const oldText = readFileSync(path, 'utf8');
  const newText = fn(oldText);
  if (newText !== oldText) writeFileSync(path, newText, 'utf8');
}

edit('PROGRESS.md', (text) => {
  text = insertOnce(text, '- H205（2026-10-29）', h206);
  text = replaceLine(text, '- R15累積pack：', counts);
  text = replaceLine(text, '- History matrix 206列', matrix);
  text = replaceLine(text, '- R15當前可重跑資料整理：', rerun);
  text = replaceLine(text, '- [ ] 下一步：H206：', h207);
  return text;
});

edit('TASKS.md', (text) => {
  text = insertOnce(text, '- H205（2026-10-29）', h206);
  text = replaceLine(text, '- [x] 最新總數：', '- [x] 最新總數：1157來源、1147主張、955團體事件、3493成員事件候選；49列cohort索引、922個已核人年，完整名冊與人年分母unknown。H206新增5來源／6主張／5團體事件／6筆成員候選及6個日期限定2019人年。');
  text = replaceLine(text, '- [x] History matrix 206列', '- [x] History matrix 207列（16局部／190缺口／1參考／0完整；計數欄206），研究validator 206/206 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。');
  text = replaceLine(text, '- [x] 覆蓋：916個已核人年中', '- [x] 覆蓋：922個已核人年中，423達所屬非強制研究參考線、499低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。');
  text = replaceLine(text, '- [ ] 下一步：H206：', h207);
  return text;
});

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  edit(file, (text) => {
    text = insertOnce(text, '- H205（2026-10-29）', h206);
    text = replaceLine(text, '- Coverage：916個已核人年中', '- Coverage：922個已核人年中，423達所屬非強制研究參考線、499低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。');
    text = replaceLine(text, '- History matrix 206列', matrix);
    text = replaceLine(text, '- 最近執行：H205資料套用', '- 最近執行：H206資料套用（5來源／6主張／5事件／6候選）、build-member-year-coverage（922個已核人年）、validate-r15-research（206/206 PASS）、交接同步及summary整理；未跑build、遊戲、browser或runtime測試。');
    text = replaceLine(text, 'H206：研究AKB48 Group Asia Festival Bangkok', h207.slice('- [ ] '.length));
    return text;
  });
}

edit('README.md', (text) => {
  text = replaceLine(text, '> 研究狀態：', '> 研究狀態：R15累積1157來源、1147主張、955團體事件、3493成員事件候選；49列cohort索引、922個已核人年，完整名冊與人年分母unknown。H206新增5來源／6主張／5團體事件／6筆成員候選及6個日期限定人年；研究驗收206/206 PASS；未接runtime／存檔。');
  return replaceLine(text, '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H206研究2019 Bangkok Asia Festival，分開Nonthaburi場址、七團兩部安排、票務、預告播送、完場報道與2022單曲片段，並為六位有完場報道支持的AKB48成員加日期限定活動切片。累積1157來源、1147主張、955團體事件、3493成員候選、922個已核人年（分母unknown）；History matrix 207列（16局部／190缺口／1參考／0完整；計數欄206），研究validator 206/206 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H206研究稿](docs/research/akb-2019-asia-festival-bangkok-h206.md)、[H205研究稿](docs/research/akb-2016-overseas-sister-group-plans-h205.md)及[當前交接](CODEX_HANDOFF.md)。');
});

edit('SOURCE_INVENTORY.md', (text) => {
  const first = text.split(/(?<=\n)/).findIndex((line) => line.startsWith('此索引為R15累積來源'));
  if (first < 0) throw new Error('Missing source inventory opening summary.');
  const lines = text.split(/(?<=\n)/);
  lines[first] = '此索引為R15累積來源及AKB48史實研究。最新資料：1157來源、1147主張、955團體事件、3493成員事件候選；49列cohort索引、922個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H206涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、2016横浜スタジアム三場與海外姊妹團落地，以及2019 Bangkok跨國共演、票務和延後影片入口。來源不足時共享團體題材或保留缺口。History matrix 207列（16局部／190缺口／1參考／0完整；計數欄206），研究validator 206/206 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。' + (lines[first].endsWith('\n') ? '\n' : '');
  let out = lines.join('');
  const block = '### 2019 Bangkok Asia Festival跨國舞台、分段票務與後來影片（H206；S1153–S1157／C1142–C1147）\n\n- 官方 Team 8 公告將場地完整地址列為Nonthaburi省Pak Kret；七團與兩部安排、Enjoy Ticket及演唱會票價保留為演前規劃。ファミリー劇場日本時間播送與AIS泰國入口同樣是公告，不代表實際訊號、個人可用性或觀看。\n- 日刊スポーツ與ぴあ／Natalie完場報道確認活動舉行；76名與33首按Natalie口徑歸因，並核實具名跨團單位。六名AKB成員各只加一個2019-01-27日期活動切片，人年916→922；正式在籍區間不由此推算。\n- 官方YouTube於2022-12-05發布「会いたかった」單曲片段，只作延後回看入口，不當成全場可用。新增5來源／6主張／5群體事件／6成員候選；全部research-only，未改runtime／存檔／replay。詳見[H206研究稿](docs/research/akb-2019-asia-festival-bangkok-h206.md)。\n\n';
  if (!out.includes('### 2019 Bangkok Asia Festival跨國舞台')) out = out.replace('### 2011–2026海外姊妹團', `${block}### 2011–2026海外姊妹團`);
  if (!out.includes('### 2011–2026海外姊妹團')) throw new Error('Missing H205 inventory heading.');
  return out;
});

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  edit(file, (text) => text.replaceAll('2022官方單曲片段', '2022活動名義頻道單曲片段'));
}
edit('SOURCE_INVENTORY.md', (text) => text.replaceAll('官方YouTube於2022-12-05發布', '活動名義YouTube頻道於2022-12-05發布'));

console.log('Synchronized H206 research status into PROGRESS, TASKS, both handoffs, README, and SOURCE_INVENTORY.');
