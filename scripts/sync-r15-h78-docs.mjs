import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');

function replaceLine(path, prefix, replacement) {
  const lines = read(path).split(/\r?\n/);
  let index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) index = lines.findIndex((line) => line.startsWith(replacement.slice(0, Math.min(40, replacement.length))));
  if (index < 0) throw new Error(`${path}: cannot find line starting with ${prefix}`);
  lines[index] = replacement;
  write(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

function replaceText(path, from, to) {
  let source = read(path);
  if (source.includes(to)) return;
  if (!source.includes(from)) throw new Error(`${path}: cannot replace missing text ${from}`);
  write(path, source.replace(from, to));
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

function insertBefore(path, prefix, marker, addition) {
  const source = read(path);
  if (source.includes(marker)) return;
  const lines = source.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`${path}: cannot insert before ${prefix}`);
  lines.splice(index, 0, addition);
  write(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

function dedupeLinesContaining(path, marker) {
  const lines = read(path).split(/\r?\n/);
  let kept = false;
  const filtered = lines.filter((line) => {
    if (!line.includes(marker)) return true;
    if (kept) return false;
    kept = true;
    return true;
  });
  write(path, `${filtered.join('\n').replace(/\n*$/, '')}\n`);
}

const h78Progress = '- H78：新增4來源／3主張／1團體事件／2名成員候選，核實Team B於2007-09-22在北京演出；日刊スポーツ與livedoor同期稱為首次海外Live並報道16人、六曲及約600人，9月27日轉載的單一觀演者記錄則稱仍有空位。觀眾數沒有獨立核數，16人完整名單與一般入場資格未知。New York Tokyo 2009年「first international appearance」只保留為主辦方措辭，較窄語義未說明。渡辺麻友／平嶋夏海各新增一個共用行程topic，2007人年計數為3，分別各有3個來源支持題材；5／8是非強制參考線；全部research-only，見[H78研究稿](docs/research/akb-2007-beijing-first-overseas-live.md)。';
const h78Task = '- [x] H78：4來源／3主張／1個團體事件／2名成員候選；官方Team B北京預告、兩篇同期完成報道與一篇獲准翻譯轉載的個人見證分層保存。兩篇報道提及600人；單一觀演者稱場內有空位，沒有可核實入場統計。只為渡辺麻友、平嶋夏海加入同一個Team B行程topic，不推全部16人姓名或入場規則；以2007北京資料校對2009巴黎新聞稿的「first international appearance」，定義仍未知。research-only，詳見[H78研究稿](docs/research/akb-2007-beijing-first-overseas-live.md)。';
const h78Debug = '- H78 2007 Beijing overseas live：4 sources／3 claims／1 group event／2 member candidates. An undated-body official notice is separated from Nikkansports (Sep 22) and Livedoor (Sep 23) reports and one Sep 27 translated attendee account. Both reports say 16 Team B members, six songs and about 600 attendees; the individual account describes empty seats, with no audited attendance available. Only 渡辺麻友 and 平嶋夏海 receive one shared 2007 trip topic each; the full roster, public entry rules and player reach remain unknown. This earlier reported overseas live is compared with the New York promoter’s 2009 “first international appearance” phrase, whose intended scope remains unstated. Research-only; see docs/research/akb-2007-beijing-first-overseas-live.md.';
const h78Inventory = `### 2007北京Team B海外Live與巴黎「首次國際登場」措辭對照（H78；S514–S517）

- [AKB48官方Blog預告](https://ameblo.jp/akihabara48/entry-10047233479.html)說Team B將參加北京文化交流活動並演出，正文沒有原刊日、個人名單或入場方式。
- [日刊スポーツ 2007-09-22](https://www.nikkansports.com/entertainment/f-et-tp0-20070922-259883.html)與[livedoor 2007-09-23](https://news.livedoor.com/article/detail/3317718/)報道9月22日完成演出、Team B 16人、六首歌及約600名觀眾／當地粉絲；人數只是新聞報道，不是驗票核數。livedoor歸因渡辺麻友、平嶋夏海公開談及演後感受，各新增同一行程topic。
- [AKB48＠メモリスト 2007-09-27個人觀演報告](https://akb48.blog.fc2.com/blog-entry-768.html)稱場內仍有空位並質疑600人說法；這是獲准翻譯轉載的一人見證，不是代表性統計。完整Team B名單、公開入場資格及玩家是否接觸未知。
- H78與[H75紐約主辦新聞稿](https://newyork-tokyo.com/akb48/)對照：2007兩篇同期報道已稱北京場為首次海外Live；2009新聞稿稱巴黎為「first international appearance」。定義範圍未有來源說明，保留歸因與不確定性，不宣稱主辦方動機。全部research-only，詳見[研究稿](docs/research/akb-2007-beijing-first-overseas-live.md)。

`;

replaceLine('PROGRESS.md', '- R15 pack現有', '- R15 pack現有517來源、499主張、412團體事件、1203成員事件候選；1034筆成員事件有年度計數資格（累積924筆在2026年前、110筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。');
replaceLine('PROGRESS.md', '- H75：', '- H75：巴黎Japan Expo批新增4來源／4主張／4團體事件／4成員候選；記者會三人與秋元才加現場公開說法各自有日期，但每人共用一個海外行程topic。分開官方Team A預定、7月3日現場報道、15萬人流預估及9月紐約免費18+ RSVP預告。H78已核實更早的2007北京海外Live報道；巴黎「first international appearance」仍只作主辦方歸因，較窄語義未知。完整cast、票務、玩家地區曝光均未知。全部research-only，詳見[H75研究稿](docs/research/akb-2009-paris-japan-expo.md)。');
insertAfter('PROGRESS.md', '- H77：', 'H78：', h78Progress);
replaceLine('PROGRESS.md', '- History matrix', '- History matrix 78列（16局部機制、61缺口、1參考研究；計數欄77項、不含H19參考列，完整驗收0）；378個已核人年中147達所屬分層參考線、231不足；分層為67個8題、150個5題、161個至少2題。舊至少2題基準273；2022年底前246個人年中164達至少2題、82不足。這些是來源覆蓋，不是完成率或彈窗配額。研究validator 79/79 PASS。');
replaceLine('PROGRESS.md', '- H69–H77可重跑資料整理：', '- H69–H78可重跑資料整理：');
replaceLine('PROGRESS.md', '- H47–H77沒有改runtime', '- H47–H78沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H61–H78來源與遭遇仍是research-only。');
replaceLine('PROGRESS.md', 'H74補《RIVER》發售', 'H78核對2007北京Team B海外Live與2009巴黎主辦方措辭；H74補《RIVER》發售');
replaceText('PROGRESS.md', '[H77速報至中間排名](docs/research/akb-2009-election-rank-progression.md)', '[H77速報至中間排名](docs/research/akb-2009-election-rank-progression.md) · [H78北京海外Live](docs/research/akb-2007-beijing-first-overseas-live.md)');

replaceLine('TASKS.md', '- [x] 最新總數', '- [x] 最新總數517 sources／499 claims／412 group events／1203 member candidates；1034筆候選有年度計數資格（累積924筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H78均有獨立來源／主張／驗收行。');
replaceLine('TASKS.md', '- [x] H75：', '- [x] H75：巴黎 Japan Expo 批新增4來源／4主張／4團體事件／4成員候選，並與H78完成較早海外場次對照。巴黎「first international appearance」仍只歸因主辦方；定義未說明。完整cast、票務及玩家地區曝光均未知，research-only。');
insertAfter('TASKS.md', '- [x] H77：', 'H78：', h78Task);
replaceLine('TASKS.md', '- [x] History matrix', '- [x] History matrix 78列（16局部／61缺口／1參考／0完整；計數欄77）；研究validator **79/79 PASS**，0.11 frozen hashes維持通過。');
replaceLine('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：378已核人年，147達所屬分層參考線、231不足；8／5／至少2題分層67／150／161；舊至少2題比較273。H78各為渡辺麻友、平嶋夏海補一個有來源的2007 topic；完整分母unknown。2022年底前246人年中164達至少2題、82不足。');

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', '- 最新pack：517 sources／499 claims／412 group-event rows／1203 member-event candidates；1034筆有年度計數資格（累積924筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、378 member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。');
replaceLine('CODEX_HANDOFF.md', '- H43–H77', '- H43–H78保留官方公告、同期媒體、現場報道與玩家接觸差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳；H59–H69補跨媒體、節目、活動及商品接觸；H70–H73回補2005–2009劇場／紅白脈絡；H74補《RIVER》榜單與握手報道；H75–H78校對巴黎與北京海外場次、首屆投票資格與政見影片、速報／中間名次；H77排名快照仍與H49最終結果共用一個年度選舉topic。所有新增遭遇research-only。');
insertAfter('CODEX_HANDOFF.md', '- H77 2009 election progression:', 'H78 2007 Beijing overseas live', h78Debug);
dedupeLinesContaining('CODEX_HANDOFF.md', 'H78 2007 Beijing overseas live');
replaceLine('CODEX_HANDOFF.md', '- Coverage：', '- Coverage：78列（16 partial／61 gap／1 reference-only／0 full；計數欄77）；147/378達所屬分層參考線、231不足；參考線分層67（8題）、150（5題）、161（至少2題）；舊兩題比較273；2022年底前246個人年中164達至少兩題、82不足；完整分母unknown。研究驗收79/79 PASS。');
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：由H78依`node scripts/apply-akb-2007-beijing-first-overseas-live-h78.mjs`重跑，最後執行`node scripts/validate-r15-research.mjs`；本次79/79 PASS。H78確認2007-09-22北京Team B海外Live的同期報道早於巴黎主辦方2009「first international appearance」措辭；原定義未說明。兩篇報道列600人，單一觀演者見證稱場內有空位，入場數未核。渡辺麻友與平嶋夏海各只新增一個共用旅程topic；完整16人名單及公開入場規則未知。runtime未改。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H77已完成本輪資料接入；', '2. H69–H78已完成本輪資料接入；下一步從1–7期及歷代神8未達年度目標的人年中選取可追來源的題材，不把目標數湊成虛構事件。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', '- 最新研究pack：517 sources／499 claims／412 group events／1203 member-event candidates；1034候選有年度計數資格（累積924筆2026年前、110筆2026年）；412 canonical members／414 identity-candidate records／378 unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
insertAfter('DEBUG_HANDOFF.md', '- H77 2009 election progression:', 'H78 2007 Beijing overseas live', h78Debug);
dedupeLinesContaining('DEBUG_HANDOFF.md', 'H78 2007 Beijing overseas live');
replaceLine('DEBUG_HANDOFF.md', '- History matrix 77列', '- History matrix 78列（16局部／61缺口／1參考／0完整；計數欄77），研究驗收79/79 PASS；覆蓋147/378達所屬分層參考線、231不足。');
replaceLine('DEBUG_HANDOFF.md', '- 下一步：核2007更早海外活動線索；', '- 下一步：從1–7期／歷代神8年度覆蓋缺口中挑選可追來源的真實題材；H76日期異文仍保留；H77初／中間／最終排名共用同一年度topic；H78入場、人數與主辦方用語範圍仍有缺口。');

replaceLine('README.md', '研究資料更新至2026-10-26，', '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為517來源、499主張、412團體事件及1203成員事件候選，其中1034筆有年度題材計數資格（2026年前924筆、2026年110筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、378個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。147/378人年達所屬分層參考線、231不足；8／5／至少2題層分別有67／150／161人年；舊至少2題基準273，完整母數unknown，不報完成率。H70–H78回補2005–2009劇場、紅白、海外活動、《RIVER》與首屆總選舉入口及排名；H78核對2007北京Team B海外Live及2009巴黎宣傳稿措辭，入場、人數和較窄用法仍有缺口。H74–H78皆research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H74 RIVER研究](docs/research/akb-2009-river-first-weekly-no1.md)、[H75巴黎Japan Expo研究](docs/research/akb-2009-paris-japan-expo.md)、[H76第一屆總選舉接入研究](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)、[H77速報至中間排名研究](docs/research/akb-2009-election-rank-progression.md)、[H78北京海外Live研究](docs/research/akb-2007-beijing-first-overseas-live.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
replaceLine('README.md', '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；`cohorts`只存群組摘要和ID索引、不嵌入姓名清單或逐人審查，`member_years`以人ID與年份唯一去重。R15研究驗收器79/79 PASS，並核對0.11 frozen hashes。這是資料一致性與版本凍結檢查，不代表已接入runtime或完成browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源及', '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為517來源／499主張／412團體事件／1203成員事件候選，其中1034筆有年度計數資格（2026年前924筆、2026年110筆）。統一矩陣有412個canonical members、414個身份／候選記錄、378個已核member-years、49列cohort索引；147人年達所屬分層參考線、231不足，完整分母unknown。探索姓名不是完整roster。H56–H78含投票／握手、節目與歌曲、劇場工作限制、2007–2009紅白與海外接觸、RIVER及首屆總選舉投票／政見影片／排名；玩家接觸、票務及會員條件逐案核實。矩陣78列（16局部／61缺口／1參考研究／0完整；計數欄77、不含H19）；R15研究驗收79/79 PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。');
insertBefore('SOURCE_INVENTORY.md', '### 2009 第一屆總選舉速報至中間排名（H77；S510–S513）', '### 2007北京Team B海外Live與巴黎「首次國際登場」措辭對照（H78；S514–S517）', h78Inventory);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
insertBefore(timelinePath, '| 2007-12-31', '| 2007-09-22（9月23日報道）', '| 2007-09-22（9月23日報道） | Team B在北京「日中文化人懇談会2007～オープンカレッジIN北京～」演出；兩篇同期報道稱16名Team B成員、六首歌及約600人。2009年紐約主辦方回稱巴黎為「first international appearance」，用語範圍未解。 | [AKB48官方預告](https://ameblo.jp/akihabara48/entry-10047233479.html)正文無原刊日期；[日刊スポーツ](https://www.nikkansports.com/entertainment/f-et-tp0-20070922-259883.html)9月22日19:40、[livedoor](https://news.livedoor.com/article/detail/3317718/)9月23日報道已完成活動；[單一觀演者翻譯轉載](https://akb48.blog.fc2.com/blog-entry-768.html)於9月27日稱仍有空位，並質疑600人，不能替代驗票統計。只為渡辺麻友、平嶋夏海記一個共用行程topic；完整16人名單、一般入場資格與玩家接觸未知 | 可從當地或海外媒體路徑事後得知、錯過或不入坑；不假設有公開售票／自由入場。巴黎「首次國際登場」僅作2009主辦方歸因，較窄語義未說明。全部research-only，見[H78研究稿](akb-2007-beijing-first-overseas-live.md) |');

const parisPath = 'docs/research/akb-2009-paris-japan-expo.md';
let paris = read(parisPath);
if (!paris.includes('H78已用兩篇2007年9月同期報道核實')) {
  const updated = paris.replace('2007年北京等較早期海外文化活動的線索尚待獨立核對。', 'H78已用兩篇2007年9月同期報道核實Team B較早在北京完成海外Live；但2009主辦稿的「first international appearance」是否採用較窄定義仍未說明。');
  if (updated === paris) throw new Error('H75 report did not receive the H78 reconciliation');
  write(parisPath, updated);
}

console.log('Synchronized H78 research status, source inventory, timeline and handoffs.');
