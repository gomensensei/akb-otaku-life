import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const h207 = '- H207（2026-10-29）：研究2019-08-24 Shanghai Asia Festival，分開官方預告與同期完場證據；確認七團、64名成員、八位AKB48出演者、Fan Meeting／high-touch及27首聯合演出。KNEWS把活動描述為10:00–22:00，high-touch約2.5小時及一券32人，但未有官方票務規則獨立核對；古屋遙作品集記錄「亞洲飛船」3D舞台概念。SGO48非官方Fansite曾列damai.cn／en.damai.cn入口；單一Team SH粉絲遠征記只作個人延誤、證件取票與住宿因果案例。新增6來源／8主張／6團體題材／9成員候選；八名AKB48成員共用一題、向井地美音另有公開感想；人年922→926（+4個2019單日活動切片），完整分母unknown。矩陣208列（16局部／191缺口／1參考／0完整；計數欄207），研究驗收207/207 PASS。所有遠端票務、觀眾實際地域可及性及個人參與未知；飛行延誤只屬一人回憶。本批research-only，runtime／存檔／replay及0.11凍結不變。詳見[H207研究稿](docs/research/akb-2019-asia-festival-shanghai-h207.md)。';
const h208 = '- [ ] 下一步：H208：研究2021 ONLINE Asia Festival，核對官方多地票價、平台及限期回看設計如何承接2019實體上海場；分開官方規則、平台可用地區、單日直播與archive窗口，不推定角色所在地、裝置或帳戶一定可觀看。與2019上海場的實體遠征、工時與票務未知並置，所有新遭遇保持research-only。';
const r15Counts = '- R15累積pack：1163來源、1155主張、961團體事件、3502成員事件候選；49列cohort索引、926個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8覆蓋目標仍為非強制研究參考，不報虛構完成率。';
const matrixLine = '- History matrix 208列（16局部／191缺口／1參考／0完整；計數欄207），研究validator 207/207 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H207均為research-only。';
const recentCommand = '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（926個已核人年）、node scripts/validate-r15-research.mjs（207/207 PASS）。H207資料套用、八位成員日期切片同步、矩陣更新及交接摘要已執行；不要重跑apply/finalize腳本。只改研究資料與QA，沒有runtime改動；未跑build、game、browser或runtime測試。';
const taskLatest = '- [x] 最新總數：1163來源、1155主張、961團體事件、3502成員事件候選；49列cohort索引、926個已核人年，完整名冊與人年分母unknown。H207新增6來源／8主張／6團體事件／9筆成員候選及4個2019單日人年切片。';
const taskCoverage = '- [x] 覆蓋：926個已核人年中，427達所屬非強制研究參考線、499低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。';
const taskMatrix = '- [x] History matrix 208列（16局部／191缺口／1參考／0完整；計數欄207），研究validator 207/207 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。';
const h208Progress = '- [ ] 下一步：H208：研究2021 ONLINE Asia Festival，核對官方多地票價、平台及限期回看設計如何承接2019實體上海場；分開官方規則、平台可用地區、單日直播與archive窗口，不推定角色所在地、裝置或帳戶一定可觀看。與2019上海場的實體遠征、工時與票務未知並置，所有新遭遇保持research-only。';
const handoffRecent = '- 最近執行：H207資料套用（6來源／8主張／6事件／9候選）、build-member-year-coverage（926個已核人年）、validate-r15-research（207/207 PASS）、交接同步及summary整理；未跑build、遊戲、browser或runtime測試。';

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
  text = insertOnce(text, '- H206（2026-10-29）', h207);
  text = replaceLine(text, '- R15累積pack：', r15Counts);
  text = replaceLine(text, '- History matrix 207列', matrixLine);
  text = replaceLine(text, '- R15當前可重跑資料整理：', recentCommand);
  text = replaceLine(text, '- [ ] 下一步：H207：', h208Progress);
  return text;
});

edit('TASKS.md', (text) => {
  text = insertOnce(text, '- H206（2026-10-29）', h207);
  text = replaceLine(text, '- [x] 最新總數：', taskLatest);
  text = replaceLine(text, '- [x] History matrix 207列', taskMatrix);
  text = replaceLine(text, '- [x] 覆蓋：922個已核人年中', taskCoverage);
  text = replaceLine(text, '- [ ] 下一步：H207：', h208Progress);
  return text;
});

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  edit(file, (text) => {
    text = insertOnce(text, '- H206（2026-10-29）', h207);
    text = replaceLine(text, '- Coverage：922個已核人年中', '- Coverage：926個已核人年中，427達所屬非強制研究參考線、499低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。');
    text = replaceLine(text, '- History matrix 207列', matrixLine);
    text = replaceLine(text, '- 最近執行：H206資料套用', handoffRecent);
    text = replaceLine(text, '下一步：H207：', h208.slice('- [ ] '.length));
    return text;
  });
}

edit('README.md', (text) => {
  text = replaceLine(text, '> 研究狀態：', '> 研究狀態：R15累積1163來源、1155主張、961團體事件、3502成員事件候選；49列cohort索引、926個已核人年，完整名冊與人年分母unknown。H207新增6來源／8主張／6團體事件／9筆成員候選及4個日期限定人年；研究驗收207/207 PASS；未接runtime／存檔。');
  return replaceLine(text, '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H207研究2019 Shanghai Asia Festival，分開演前名單、完場報道、兩部活動、媒體報告的high-touch細節、創作者舞台概念、非官方大麥入口資訊及單一粉絲遠征記，並為八位具名AKB48成員建立日期限定群體題材。累積1163來源、1155主張、961團體事件、3502成員候選、926個已核人年（分母unknown）；History matrix 208列（16局部／191缺口／1參考／0完整；計數欄207），研究validator 207/207 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H207研究稿](docs/research/akb-2019-asia-festival-shanghai-h207.md)、[H206研究稿](docs/research/akb-2019-asia-festival-bangkok-h206.md)及[當前交接](CODEX_HANDOFF.md)。');
});

edit('SOURCE_INVENTORY.md', (text) => {
  const lines = text.split(/(?<=\n)/);
  const first = lines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
  if (first < 0) throw new Error('Missing source inventory opening summary.');
  lines[first] = '此索引為R15累積來源及AKB48史實研究。最新資料：1163來源、1155主張、961團體事件、3502成員事件候選；49列cohort索引、926個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H207涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、2016横浜スタジアム三場與海外姊妹團落地，以及2019 Bangkok和Shanghai兩場Asia Festival的不同票務與媒體入口。來源不足時共享團體題材或保留缺口。History matrix 208列（16局部／191缺口／1參考／0完整；計數欄207），研究validator 207/207 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。' + (lines[first].endsWith('\n') ? '\n' : '');
  let out = lines.join('');
  const block = '### 2019 Shanghai Asia Festival：跨團同台、長日程與不同入口（H207；S1158–S1163／C1148–C1155）\n\n- 官方 Team 8 預告名單與 Music Culture 完場報道分開保存；完場報道具名八位AKB48出演者、七團及64名成員。Fan Meeting/high-touch與第二部27首歌聯合演唱會是實際報道內容；KNEWS的10:00–22:00／2.5小時／32人擊掌細節只按該媒體口徑，不當官方票務規則。\n- 古屋遙作品集記錄「亞洲飛船」與3D虛擬舞台概念；可作原創Canvas場景構圖靈感，沒有複製圖像或實裝。向井地美音另有一筆媒體報道的公開活動後感想。\n- SGO48非官方Fansite曾列damai.cn與en.damai.cn入口；一名Team SH粉絲的航班延誤、護照取票及酒店取捨只當個人回憶，不能推成普遍路徑或機率。新增6來源／8主張／6群體題材／9成員候選；4個日期限定2019人年，完整分母unknown；全部research-only，runtime／存檔／replay不變。詳見[H207研究稿](docs/research/akb-2019-asia-festival-shanghai-h207.md)。\n\n';
  if (!out.includes('### 2019 Shanghai Asia Festival')) out = out.replace('### 2019 Bangkok Asia Festival', `${block}### 2019 Bangkok Asia Festival`);
  if (!out.includes('### 2019 Bangkok Asia Festival')) throw new Error('Missing H206 inventory heading.');
  return out;
});

console.log('Synchronized H207 into PROGRESS, TASKS, CODEX_HANDOFF, DEBUG_HANDOFF, README, and SOURCE_INVENTORY.');
