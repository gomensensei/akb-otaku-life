import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
function replaceOnce(path, before, after) {
  const source = read(path);
  if (source.includes(after)) return;
  if (!source.includes(before)) throw new Error(`${path}: missing ${before.slice(0, 90)}`);
  write(path, source.replace(before, after));
}
function replaceLine(path, prefix, after) {
  const lines = read(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) {
    if (lines.includes(after)) return;
    throw new Error(`${path}: missing line prefix ${prefix}`);
  }
  if (lines[index] !== after) { lines[index] = after; write(path, `${lines.join('\n').replace(/\n*$/, '')}\n`); }
}
function insertAfter(path, prefix, marker, addition) {
  const source = read(path);
  if (source.includes(marker)) return;
  const lines = source.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`${path}: cannot insert after ${prefix}`);
  lines.splice(index + 1, 0, addition);
  write(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

const progress79 = '- H79：重核既有S324／C314的2007-07-03官方事務所所屬公告，原文列19位現役成員、另列3位畢業者，並表示部分交涉仍在進行、劇場出演會繼續。逐名映射到既有canonical身份，補12筆共用公告topic及19人的2007-07-03日期存在切片；不推合約生效、收入、完整在籍區間或個人媒體工作。新補梅田彩佳2007人年，總人年379；所有資料research-only，詳見[H79研究稿](docs/research/akb-2007-agency-affiliations.md)。';
const task79 = '- [x] H79：沿用既有S324／C314，根據官方2007-07-03公告將明列19位現役成員逐一對應到canonical身份；新增12筆候選、19個日期存在切片及梅田彩佳2007人年。三位畢業者仍獨立排除；公告日期不等於合約生效或整年在籍。全部research-only，詳見[H79研究稿](docs/research/akb-2007-agency-affiliations.md)。';
const debug79 = '- H79 2007-07-03 agency-affiliation notice: existing official source S324/C314 names 19 current members and separately labels three graduates. Added 12 missing member-event rows, one shared topic per name, and 19 date-specific presence slices; 梅田彩佳 adds the only new member-year. Notice date is not an affiliation effective date or continuous membership interval. All content remains research-only; see docs/research/akb-2007-agency-affiliations.md.';

replaceLine('PROGRESS.md', '- R15 pack現有', '- R15 pack現有517來源、499主張、412團體事件、1215成員事件候選；1046筆成員事件有年度計數資格（累積936筆在2026年前、110筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。');
replaceLine('PROGRESS.md', '- 共用矩陣有', '- 共用矩陣有412個canonical成員、414個身份／候選記錄、379個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。');
insertAfter('PROGRESS.md', '- H78：', 'H79：', progress79);
replaceLine('PROGRESS.md', '- History matrix', '- History matrix 79列（16局部機制、62缺口、1參考研究；計數欄78項、不含H19參考列，完整驗收0）；379個已核人年中147達所屬分層參考線、232不足；分層為67個8題、151個5題、161個至少2題。舊至少2題基準283；2022年底前247個人年中174達至少2題、73不足。這些是來源覆蓋，不是完成率或彈窗配額。研究validator 80/80 PASS。');
replaceLine('PROGRESS.md', '- H69–H78可重跑資料整理：', '- H69–H79可重跑資料整理：');
replaceLine('PROGRESS.md', '- 研究資料驗收 **78/78 PASS**', '- 研究資料驗收 **80/80 PASS**');
replaceLine('PROGRESS.md', '- H47–H78沒有改runtime', '- H47–H79沒有改runtime');
replaceOnce('PROGRESS.md', '[H78北京海外Live](docs/research/akb-2007-beijing-first-overseas-live.md) · [history QA]', '[H78北京海外Live](docs/research/akb-2007-beijing-first-overseas-live.md) · [H79事務所公告名冊](docs/research/akb-2007-agency-affiliations.md) · [history QA]');

replaceLine('TASKS.md', '- [x] 最新總數', '- [x] 最新總數517 sources／499 claims／412 group events／1215 member candidates；1046筆候選有年度計數資格（累積936筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H79均有獨立來源／主張／驗收行。');
replaceLine('TASKS.md', '- [x] 統一成員／年度矩陣：', '- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現有412 canonical members、414 identity/candidate records、379 unique member-years、49 cohort rows（22 numbered＋27 special/history paths）。232數字期別姓名／409全部路徑姓名仍非官方完整名冊。');
insertAfter('TASKS.md', '- [x] H78：', 'H79：', task79);
replaceLine('TASKS.md', '- [x] History matrix', '- [x] History matrix 79列（16局部／62缺口／1參考／0完整；計數欄78）；研究validator **80/80 PASS**，0.11 frozen hashes維持通過。');
replaceLine('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：379已核人年，147達所屬分層參考線、232不足；8／5／至少2題分層67／151／161；舊至少2題比較283。H78為渡辺麻友、平嶋夏海各補一個2007 topic；H79為19名現役成員各補同一公告topic，另新增梅田彩佳2007人年。完整分母unknown。2022年底前247人年中174達至少2題、73不足。');
replaceOnce('TASKS.md', 'H66 DVD、H67官方回顧／2011屆投票公告及H70 Chronicle原頁仍待直頁恢復重查；新內容research-only。', 'H66 DVD、H67官方回顧／2011屆投票公告及H70 Chronicle原頁仍待直頁恢復重查；H79公告生效日期及19人全年的連續在籍仍未知；新內容research-only。');

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', '- 最新pack：517 sources／499 claims／412 group-event rows／1215 member-event candidates；1046筆有年度計數資格（累積936筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、379 member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。');
replaceLine('CODEX_HANDOFF.md', '- H43–H78', '- H43–H79保留官方公告、同期媒體、現場報道與玩家接觸差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳；H59–H69補跨媒體、節目、活動及商品接觸；H70–H73回補2005–2009劇場／紅白脈絡；H74補《RIVER》榜單與握手報道；H75–H78校對巴黎與北京海外場次、首屆投票資格與政見影片、速報／中間名次；H79把既有官方公告中的19位現役名單對應至共用成員矩陣。所有新增遭遇research-only。');
insertAfter('CODEX_HANDOFF.md', '- H78 2007 Beijing overseas live', 'H79 2007-07-03 agency-affiliation roster', debug79);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', '- Coverage：79列（16 partial／62 gap／1 reference-only／0 full；計數欄78）；147/379達所屬分層參考線、232不足；參考線分層67（8題）、151（5題）、161（至少2題）；舊兩題比較283；2022年底前247個人年中174達至少兩題、73不足；完整分母unknown。研究驗收80/80 PASS。');
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：H79由`node scripts/apply-akb-2007-agency-affiliation-roster-h79.mjs`更新，文件由`node scripts/sync-r15-h79-docs.mjs`同步；最後執行`node scripts/validate-r15-research.mjs`，80/80 PASS。H79沿用官方S324／C314，為公告列出的19位現役成員補共用topic及日期存在切片；新增梅田彩佳2007人年。公告日不代表事務所所屬生效日或連續在籍，runtime未改。');
replaceOnce('CODEX_HANDOFF.md', 'H69–H78已完成本輪資料接入', 'H69–H79已完成本輪資料接入');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', '- 最新研究pack：517 sources／499 claims／412 group events／1215 member-event candidates；1046候選有年度計數資格（累積936筆2026年前、110筆2026年）；412 canonical members／414 identity-candidate records／379 unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
insertAfter('DEBUG_HANDOFF.md', '- H78 2007 Beijing overseas live', 'H79 2007-07-03 agency-affiliation roster', debug79);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', '- Coverage：147/379達所屬分層參考線、232不足；67（8題）、151（5題）、161（至少2題）。舊2題比較283；2022年底前247中174達至少2題、73不足。完整母數unknown。');
replaceLine('DEBUG_HANDOFF.md', '- History matrix', '- History matrix 79列（16局部／62缺口／1參考／0完整；計數欄78），研究驗收80/80 PASS；覆蓋147/379達所屬分層參考線、232不足。');
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：由2007官方成員名單出發，繼續補早期1–7期及歷代神8未達題材覆蓋的人年；不把公告列名視為完整名冊，不為追目標數量製造事件。H76日期異文、H77選舉topic合併規則、H78觀眾口徑與H79生效日缺口繼續保留。');

const readme = read('README.md');
const currentIndex = readme.match(/### 最新研究索引（R15）\n([\s\S]*?)(?=\n共用矩陣執行規則：)/);
if (!currentIndex) throw new Error('README.md: cannot find R15 research index');
const readmeIndex = '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為517來源、499主張、412團體事件及1215成員事件候選，其中1046筆有年度題材計數資格（2026年前936筆、2026年110筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、379個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。147/379人年達所屬分層參考線、232不足；8／5／至少2題層分別有67／151／161人年；舊至少2題基準283，完整母數unknown，不報完成率。H70–H79回補2005–2009劇場、紅白、海外活動、《RIVER》與首屆總選舉研究；H79將2007官方所屬公告19名現役成員與共用成員矩陣對齊，僅記公告日存在，不推定合約生效或整年在籍。以上研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H74 RIVER研究](docs/research/akb-2009-river-first-weekly-no1.md)、[H75巴黎Japan Expo研究](docs/research/akb-2009-paris-japan-expo.md)、[H76第一屆總選舉接入研究](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)、[H77速報至中間排名研究](docs/research/akb-2009-election-rank-progression.md)、[H78北京海外Live研究](docs/research/akb-2007-beijing-first-overseas-live.md)、[H79事務所公告名冊研究](docs/research/akb-2007-agency-affiliations.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。';
write('README.md', readme.replace(currentIndex[0], `### 最新研究索引（R15）\n\n${readmeIndex}\n`));
replaceLine('README.md', '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；`cohorts`只存群組摘要和ID索引、不嵌入姓名清單或逐人審查，`member_years`以人ID與年份唯一去重。R15研究驗收器80/80 PASS，並核對0.11 frozen hashes。這是資料一致性與版本凍結檢查，不代表已接入runtime或完成browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');

replaceOnce('SOURCE_INVENTORY.md', '1203成員事件候選，其中1034筆有年度計數資格（2026年前924筆、2026年110筆）。統一矩陣有412個canonical members、414個身份／候選記錄、378個已核member-years、49列cohort索引；147人年達所屬分層參考線、231不足，完整分母unknown。探索姓名不是完整roster。H56–H78', '1215成員事件候選，其中1046筆有年度計數資格（2026年前936筆、2026年110筆）。統一矩陣有412個canonical members、414個身份／候選記錄、379個已核member-years、49列cohort索引；147人年達所屬分層參考線、232不足，完整分母unknown。探索姓名不是完整roster。H56–H79');
replaceOnce('SOURCE_INVENTORY.md', '矩陣78列（16局部／61缺口／1參考研究／0完整；計數欄77、不含H19）；R15研究驗收79/79 PASS', '矩陣79列（16局部／62缺口／1參考研究／0完整；計數欄78、不含H19）；R15研究驗收80/80 PASS');
replaceOnce('SOURCE_INVENTORY.md', '147人年達所屬分層參考線／231不足；8／5／至少2題層分別67／150／161；舊2題基準273。2022年底前246人年中164達至少2題、82不足。', '147人年達所屬分層參考線／232不足；8／5／至少2題層分別67／151／161；舊2題基準283。2022年底前247人年中174達至少2題、73不足。');
replaceOnce('SOURCE_INVENTORY.md', '現有412 canonical IDs、414 identity/candidate records、378 unique member-years', '現有412 canonical IDs、414 identity/candidate records、379 unique member-years');
const inventoryPath = 'SOURCE_INVENTORY.md';
const inventoryMarker = '### 2007-07-03官方事務所所屬公告名冊核對（H79';
const inventorySection = '### 2007-07-03官方事務所所屬公告名冊核對（H79；既有S324／C314）\n\n- [AKB48 Official Blog公告](https://ameblo.jp/akihabara48/entry-10038637344.html)的JSON-LD提供2007-07-03 18:21 JST發布資訊；正文列19名現役成員與所屬安排，三名畢業者另列，並說部分交涉仍未完成、成員會繼續出演劇場。\n- H79將19名全部對應到既有canonical身份，同一公告只算每位成員一個年度topic；補12筆原先缺漏候選及19個2007-07-03日期存在切片。梅田彩佳新增一個2007人年。\n- 公告日不是事務所合約／所屬生效日期、個別工作安排或全年連續在籍證據。玩家媒體曝光與反應仍是情境假設，所有資料research-only，詳見[H79研究稿](docs/research/akb-2007-agency-affiliations.md)。\n\n';
let inventory = read(inventoryPath);
const legacyStart = inventory.indexOf('# 來源與使用範圍：R13');
const matrixStart = inventory.indexOf('### 共用成員矩陣驗收（R15）');
const h79Start = inventory.indexOf(inventoryMarker);
if (legacyStart < 0 || matrixStart < 0) throw new Error('SOURCE_INVENTORY.md: missing R15 or legacy section boundary');
const frontMatter = inventory.slice(0, legacyStart).trimEnd();
let r15Block = inventory.slice(matrixStart).trimEnd();
let legacyBlock;
let h79Block = '';
if (h79Start >= legacyStart && h79Start < matrixStart) {
  h79Block = inventory.slice(h79Start, matrixStart).trim();
  legacyBlock = inventory.slice(legacyStart, h79Start).trimEnd();
} else {
  legacyBlock = inventory.slice(legacyStart).trimEnd();
  if (h79Start >= matrixStart) {
    const localH79 = h79Start - matrixStart;
    const nextHeading = r15Block.indexOf('\n### ', localH79 + inventoryMarker.length);
    h79Block = r15Block.slice(localH79, nextHeading < 0 ? r15Block.length : nextHeading).trim();
    r15Block = `${r15Block.slice(0, localH79)}${r15Block.slice(nextHeading < 0 ? r15Block.length : nextHeading)}`;
  }
}
const h78 = r15Block.indexOf('### 2007北京Team B海外Live');
const nextTopic = r15Block.indexOf('### 2009 第一屆總選舉速報至中間排名', h78);
if (h78 < 0 || nextTopic < 0) throw new Error('SOURCE_INVENTORY.md: cannot place H79 beside H78');
if (!h79Block) h79Block = inventorySection.trim();
r15Block = `${r15Block.slice(0, nextTopic)}${h79Block}\n\n${r15Block.slice(nextTopic)}`;
write(inventoryPath, `${frontMatter}\n\n${r15Block}\n\n---\n\n${legacyBlock}\n`);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = read(timelinePath);
if (!timeline.includes('H79名冊切片')) {
  const lines = timeline.split(/\r?\n/);
  const july = lines.findIndex((line) => line.startsWith('| 2007-07-'));
  if (july < 0) throw new Error('timeline: missing July 2007 insertion point');
  lines.splice(july, 0, '| 2007-07-03（18:21 JST官方公告） | 事務所所屬安排公告列19名現役成員，三名畢業者另列；公告說成員會繼續出演劇場、部分交涉仍進行中 | [AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10038637344.html)；日期是頁面發布時間，不代表各人所屬生效日 | 只為19人各加一個同題年度候選與2007-07-03日期存在切片；不推合約、收入、完整在籍區間或玩家接觸。H79研究-only，見[公告名冊研究](akb-2007-agency-affiliations.md) |');
  write(timelinePath, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

console.log('Synchronized H79 counts, provenance, scope and next-step handoffs.');
