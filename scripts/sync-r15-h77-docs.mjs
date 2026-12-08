import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), `${value.replace(/\n+$/, '')}\n`, 'utf8');

function replaceLine(path, prefix, replacement) {
  const lines = read(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) {
    if (lines.includes(replacement)) return;
    throw new Error(`${path}: line prefix not found: ${prefix}`);
  }
  lines[index] = replacement;
  write(path, lines.join('\n'));
}

function insertAfter(path, prefix, block, guard) {
  const lines = read(path).split(/\r?\n/);
  if (lines.some((line) => line.includes(guard))) return;
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`${path}: insertion prefix not found: ${prefix}`);
  lines.splice(index + 1, 0, ...block.trimEnd().split('\n'));
  write(path, lines.join('\n'));
}

const h77Progress = '- H77：新增4個同期／官方來源、2主張、2個有日期的團體排名快照及5名成員候選；6月24日速報與7月1日中間結果同H49的7月8日最終結果共用一個年度選舉topic。前田敦子速報列1,661票暫居首位；佐藤亜美菜15→18、松井珠理奈20→14；中田ちさと及米沢瑠美在7月1日進入該報道列出的前30名，不推斷此前零票。新增三個有日期的2009人年切片，不推連續在籍。兩篇ナタリー同期報道與官方預定日支持6月23日起投；livedoor 7月8日仍寫6月24日，保留異文。全部research-only，見[H77研究稿](docs/research/akb-2009-election-rank-progression.md)。';
const h77Task = '- [x] H77：4來源／2主張／2個日期快照／5名成員候選；速報、中間及H49最終結果共用一個選舉排名topic，三個新增2009人年只記有來源日期，不延伸連續在籍。兩篇同期ナタリー與官方預定支持6月23日起投；livedoor 7月8日寫6月24日，差異保留。無票數流失、零票、人氣或玩家情緒推論；research-only，詳見[H77研究稿](docs/research/akb-2009-election-rank-progression.md)。';
const h77Debug = '- H77 2009 election progression: 4 sources／2 claims／2 dated group snapshots／5 member candidates. Natalie reports list 前田敦子 first at 1,661 in the June 24速報; by July 1 she remains first at 3,489, 佐藤亜美菜 moves 15→18, 松井珠理奈 20→14, while 中田ちさと and 米沢瑠美 enter that article’s reported top 30. Absence from the first list is not zero votes. First/interim snapshots and H49 final result share one annual election topic; three new 2009 person-year slices are date-specific only. Two Natalie reports plus the official planned window support June 23 as the best-supported opening date, while Livedoor on July 8 says June 24; preserve the wording discrepancy. All research-only.';
const h77Timeline = '| 2009-06-24／07-01（速報／中間結果；07-08最終結果另見H49） | 官方Blog記錄兩次在劇場公布排名；音樂ナタリー同期報道轉錄前30名，前田敦子由1,661票暫列第一至3,489票續居第一，佐藤亜美菜15→18、松井珠理奈20→14；中田ちさと與米沢瑠美於7月1日列第25及26。名次缺席不代表零票。 | [官方速報公告](https://ameblo.jp/akihabara48/entry-10286819041.html)；[6月24日ナタリー](https://natalie.mu/music/news/17998)；[官方中間結果公告](https://ameblo.jp/akihabara48/entry-10291344201.html)；[7月1日ナタリー](https://natalie.mu/music/news/18259)；[H76投票入口與日期差異](akb-2009-election-voting-access-and-appeal-comments.md)。兩篇ナタリー及官方預定投票期支持6月23日起投；livedoor 7月8日寫6月24日，仍保留異文。 | 老飯可比較已保存的兩次排名，新飯可從任一速報第一次認識成員，錯過或略過亦成立；同學／同事討論、輪班後補看或海外延後得知只作條件式原創故事。沒有來源校準曝光率、地區即時接入或玩家投票；與最終名次共用單一年度topic，全部research-only。 |';

replaceLine('PROGRESS.md', '- R15 pack現有', '- R15 pack現有513來源、496主張、411團體事件、1201成員事件候選；1032筆成員事件有年度計數資格（累積922筆在2026年前、110筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。');
replaceLine('PROGRESS.md', '- 共用矩陣有', '- 共用矩陣有412個canonical成員、414個身份／候選記錄、378個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。');
replaceLine('PROGRESS.md', '- H76：', '- H76：3官方／同期來源、3主張、3團體事件、3具名成員候選。官方5月公告列通常盤、柱の会、付費Mobile及月額DMM資格並排除劇場盤；官方預定6月23日至7月7日投票。兩篇ナタリー同期報道也寫6月23日起投，livedoor 7月8日寫6月24日，故目前以23日為最佳支持但保留異文及精確起始時刻未知。政見留言有劇場與翌日免費DMM路徑，仍需登記且僅1MB串流；三名官方列名者共用一個campaign topic。其他票價、CD票數、境外資格與故障原因未知；research-only。');
insertAfter('PROGRESS.md', '- H76：', h77Progress, 'H77：新增4個同期');
replaceLine('PROGRESS.md', '- History matrix', '- History matrix 77列（16局部機制、60缺口、1參考研究；計數欄76項、不含H19參考列，完整驗收0）；378個已核人年中147達所屬分層參考線、231不足；分層為67個8題、150個5題、161個至少2題。舊至少2題基準273；2022年底前246個人年中164達至少2題、82不足。這些是來源覆蓋，不是完成率或彈窗配額。');
replaceLine('PROGRESS.md', '- H69–H76可重跑資料整理：', '- H69–H77可重跑資料整理：`node scripts/apply-2010-janken-full-bracket-h69.mjs`、`node scripts/apply-akb-early-theater-h70.mjs`、`node scripts/apply-akb-2006-theater-demand-h71.mjs`、`node scripts/apply-akb-first-kohaku-media-frame-h72.mjs`、`node scripts/apply-akb-kohaku-gap-and-return-h73.mjs`、`node scripts/apply-akb-2009-river-first-weekly-no1-h74.mjs`、`node scripts/apply-akb-2009-paris-japan-expo-h75.mjs`、`node scripts/apply-akb-2009-election-access-and-appeal-h76.mjs`、`node scripts/apply-akb-2009-election-rank-progression-h77.mjs`。H70保留S486／S488後加claim連結；H72更新既有紅白事件；H73、H75–H77重建共用人年摘要。');
replaceLine('PROGRESS.md', '- 研究資料驗收', '- 研究資料驗收 **78/78 PASS**；核對研究資料、身份／人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。');
replaceLine('PROGRESS.md', '- H47–H76沒有改runtime', '- H47–H77沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H61–H77來源與遭遇仍是research-only。');
replaceLine('PROGRESS.md', 'H74補《RIVER》', 'H74補《RIVER》發售、日榜、首個週間榜首與握手活動報道；H75補巴黎 Japan Expo 舞台和紐約18+ RSVP預告；H76補首屆總選舉投票資格與政見影片接入；H77補速報至中間名次的變化並與H49最終結果合併計題。兩篇ナタリー同期報道支持6月23日起投，livedoor 7月8日寫6月24日，保留日期差異。研究線曾先推到2010，之後回補2005–09；這些新增來源與成員年度題材，沒有修改遊戲參數。下一步對照較早海外活動線索及1–7期／歷代神8年度題材缺口；H66 DVD、H67官方回顧／2011屆投票公告及H70 Chronicle原頁待重查。');
replaceLine('PROGRESS.md', '[研究年表]', '[研究年表](docs/research/akb-2005-2008-timeline.md) · [成員期別年度矩陣](docs/research/akb-member-generation-coverage.md) · [大声ダイヤモンド情境研究](docs/research/akb-2008-dai-goe-diamond-encounter-design.md) · [2008綜藝遭遇研究](docs/research/akb-2008-variety-television-encounters.md) · [2008研究生路徑報告](docs/research/akb-2008-research-trainee-cohort-path-reconciliation.md) · [2007紅白媒體框架與成員回憶](docs/research/akb-2007-kohaku-media-frame-and-member-recollections.md) · [2008缺席／2009再出場](docs/research/akb-2008-kohaku-absence-and-2009-return.md) · [2009 RIVER首週首位](docs/research/akb-2009-river-first-weekly-no1.md) · [2009巴黎Japan Expo](docs/research/akb-2009-paris-japan-expo.md) · [2009首屆總選舉入口](docs/research/akb-2009-election-voting-access-and-appeal-comments.md) · [H77速報至中間排名](docs/research/akb-2009-election-rank-progression.md) · [history QA](config/qa/history-interaction-matrix.json)');

replaceLine('TASKS.md', '- [x] 統一成員／年度矩陣：', '- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現有412 canonical members、414 identity/candidate records、378 unique member-years、49 cohort rows（22 numbered＋27 special/history paths）。232數字期別姓名／409全部路徑姓名仍非官方完整名冊。');
replaceLine('TASKS.md', '- [x] 最新總數', '- [x] 最新總數513 sources／496 claims／411 group events／1201 member candidates；1032筆候選有年度計數資格（累積922筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H77均有獨立來源／主張／驗收行。');
insertAfter('TASKS.md', '- [x] H76：', h77Task, 'H77：4來源');
replaceLine('TASKS.md', '- [x] History matrix', '- [x] History matrix 77列（16局部／60缺口／1參考／0完整；計數欄76）；研究validator **78/78 PASS**，0.11 frozen hashes維持通過。');
replaceLine('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：378已核人年，147達所屬分層參考線、231不足；8／5／至少2題分層67／150／161；舊至少2題273。2022年底前246人年中164達至少2題、82不足；完整分母unknown。');
replaceLine('TASKS.md', '- [ ] 續查2009首屆總選舉速報', '- [ ] 續查2007更早海外活動與2009低曝光成員／新飯地域路徑；核清同期公開公告、完成活動、回顧知識時間與玩家接觸條件。將2009速報、中間與H49最終結果保留同一選舉topic。H66 DVD、H67官方回顧／2011屆投票公告及H70 Chronicle原頁仍待直頁恢復重查；新內容research-only。');

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', '- 最新pack：513 sources／496 claims／411 group-event rows／1201 member-event candidates；1032筆有年度計數資格（累積922筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、378 member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。');
replaceLine('CODEX_HANDOFF.md', '- H43–H76', '- H43–H77保留官方公告、同期媒體、現場報道與玩家接觸差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳；H59–H69補跨媒體、節目、活動及商品接觸；H70–H73回補2005–2009劇場／紅白脈絡；H74補《RIVER》榜單與握手報道；H75補巴黎Japan Expo及紐約18+ RSVP預告；H76補首屆投票資格與政見影片接入；H77補速報至中間名次變化，並與H49最終結果共用一個年度選舉topic。所有新遭遇research-only。');
insertAfter('CODEX_HANDOFF.md', '- H76 first election access:', h77Debug, 'H77 2009 election progression:');
replaceLine('CODEX_HANDOFF.md', '- Coverage：', '- Coverage：77列（16 partial／60 gap／1 reference-only／0 full；計數欄76）；147/378達所屬分層參考線、231不足；參考線分層67（8題）、150（5題）、161（至少2題）；舊兩題比較273；2022年底前246個人年中164達至少兩題、82不足；完整分母unknown。研究驗收78/78 PASS。');
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：可由H69起依PROGRESS.md順序重跑資料整理腳本，最後執行`node scripts/validate-r15-research.mjs`；本次78/78 PASS。H76日期現有證據較支持6月23日（官方預定＋兩篇同期ナタリー），但livedoor 7月8日仍寫6月24日，保留差異。H77速報／中間數字採同期ナタリー，官方Blog原榜圖未轉錄；不在前30不等於零票。H75官方Team A公告原刊日未知、巴黎完整cast及紐約實際演出未驗；H76境外投票資格與費用未知；H70 Chronicle直連503、H71票務機率未知、H72底層回憶出版物未取回；H66 DVD及H67官方回顧／投票頁待重查。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H76', '2. H69–H77已完成本輪資料接入；下一步核對2007更早海外活動線索，並從1–7期／歷代神8在籍年度的來源缺口挑選可獨立核實的題材，不把目標數湊成虛構事件。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', '- 最新研究pack：513 sources／496 claims／411 group events／1201 member-event candidates；1032候選有年度計數資格（累積922筆2026年前、110筆2026年）；412 canonical members／414 identity-candidate records／378 unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
replaceLine('DEBUG_HANDOFF.md', '- H76 first election access:', '- H76 first election access: 3 sources／3 claims／3 group events／3 member candidates. Official May 13 ballot notice lists regular-edition CD, 柱の会, paid Mobile and monthly DMM eligibility; theater edition excluded. Official planned window and two contemporaneous Natalie reports support June 23 as the best-supported start; Livedoor on July 8 says June 24, retained as unresolved wording. Appeal comments use next-day noon 1MB stream and registration; May 14 service-restored notice names 板野友美／秋元才加／浦野一美. One shared campaign topic per member. Fees, vote-per-CD count, overseas eligibility, outage cause and clip contents unknown; research-only.');
insertAfter('DEBUG_HANDOFF.md', '- H76 first election access:', h77Debug, 'H77 2009 election progression:');
replaceLine('DEBUG_HANDOFF.md', '- History matrix', '- History matrix 77列（16局部／60缺口／1參考／0完整；計數欄76），研究驗收78/78 PASS；覆蓋147/378達所屬分層參考線、231不足。');
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', '- Coverage：147/378達所屬分層參考線、231不足；67（8題）、150（5題）、161（至少2題）。舊2題比較273；2022年底前246中164達至少2題、82不足。完整母數unknown。');
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：核2007更早海外活動線索；按1–7期／歷代神8年度覆蓋缺口挑選來源可追的真實題材，再擴展低曝光成員與不同年代新飯地域路徑。H76日期異文仍保留；H77初／中間／最終排名共用同一年度topic。新批次research-only。');

replaceLine('README.md', '研究資料更新至2026-10-26，', '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為513來源、496主張、411團體事件及1201成員事件候選，其中1032筆有年度題材計數資格（2026年前922筆、2026年110筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、378個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。147/378人年達所屬分層參考線、231不足；8／5／至少2題層分別有67／150／161人年；舊至少2題基準273，完整母數unknown，不報完成率。H70–H77回補2005–2009劇場、紅白、《RIVER》、巴黎Japan Expo及首屆總選舉的投票入口、政見影片與速報／中間結果。官方及兩篇同期報道支持6月23日起投，livedoor 7月同期報道寫6月24日，日期差異保留；投票費用、票數、境外資格、串流可用性仍有缺口。H74–H77皆research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H74 RIVER研究](docs/research/akb-2009-river-first-weekly-no1.md)、[H75巴黎Japan Expo研究](docs/research/akb-2009-paris-japan-expo.md)、[H76第一屆總選舉接入研究](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)、[H77速報至中間排名研究](docs/research/akb-2009-election-rank-progression.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
replaceLine('README.md', '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；`cohorts`只存群組摘要和ID索引、不嵌入姓名清單或逐人審查，`member_years`以人ID與年份唯一去重。R15研究驗收器78/78 PASS，並核對0.11 frozen hashes。這是資料一致性與版本凍結檢查，不代表已接入runtime或完成browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為513來源／496主張／411團體事件／1201成員事件候選，其中1032筆有年度計數資格（2026年前922筆、2026年110筆）。統一矩陣有412個canonical members、414個身份／候選記錄、378個已核member-years、49列cohort索引；147人年達所屬分層參考線、231不足，完整分母unknown。探索姓名不是完整roster。H56–H77含投票／握手、節目與歌曲、劇場工作限制、2007–2009紅白與海外接觸、RIVER及首屆總選舉投票／政見影片／速報排名；玩家接觸、票務及會員條件逐案核實。矩陣77列（16局部／60缺口／1參考研究／0完整；計數欄76、不含H19）；R15研究驗收78/78 PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。');
replaceLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト1–3期及數字期別', '1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、378 unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。147人年達所屬分層參考線／231不足；8／5／至少2題層分別67／150／161；舊2題基準273。2022年底前246人年中164達至少2題、82不足。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。');
replaceLine('SOURCE_INVENTORY.md', '- [AKB48官方Blog 2009-05-13]', '- [AKB48官方Blog 2009-05-13](https://ameblo.jp/akihabara48/entry-10260244797.html)列通常盤《涙サプライズ！》、柱の会、付費Mobile及月額DMM四類資格，明言劇場盤沒有投票權；6月23日至7月7日標為預定。兩篇同期ナタリー同樣寫6月23日起投；livedoor 7月8日報道則寫6月24日，故保留一日措辭差異，但目前以23日為最佳支持日期，精確開放時刻未知。');
const h77Inventory = `### 2009 第一屆總選舉速報至中間排名（H77；S510–S513）

- [AKB48官方Blog 6月24日速報公告](https://ameblo.jp/akihabara48/entry-10286819041.html)與[7月1日中間公告](https://ameblo.jp/akihabara48/entry-10291344201.html)各自記錄劇場發布排名；名次表以圖片呈現，本研究不冒稱已轉錄官方榜單。
- 同日ナタリー同期報道列速報前30，前田敦子以1,661票暫列第一，佐藤亜美菜第15、松井珠理奈第20；7月1日ナタリー列中間前30，前田以3,489票續居第一，佐藤第18、珠理奈第14，中田ちさと第25及米沢瑠美第26。[速報報道](https://natalie.mu/music/news/17998)；[中間報道](https://natalie.mu/music/news/18259)。未列於先前報道前30不能解讀為零票。
- 同兩篇ナタリー報道及官方預定投票期均寫6月23日起投；livedoor 7月8日開票報道寫6月24日。6月23日是目前最佳支持日期，但保留同期文字異文及精確起始時刻未知。五位具名成員與H49最終結果共用同一年度選舉排名topic；候選不代表玩家已看、投票、支持或感到特定情緒。全部research-only，詳見[H77研究稿](docs/research/akb-2009-election-rank-progression.md)。

`;
let inventory = read('SOURCE_INVENTORY.md');
const h77Start = inventory.indexOf('### 2009 第一屆總選舉速報至中間排名（H77；S510–S513）');
if (h77Start >= 0) {
  const nextHeading = inventory.indexOf('\n### ', h77Start + 20);
  const misplacedH76Content = inventory.indexOf('\n\n- [AKB48官方Blog 2009-05-13]', h77Start);
  const h77End = misplacedH76Content >= 0 && (nextHeading < 0 || misplacedH76Content < nextHeading)
    ? misplacedH76Content
    : nextHeading;
  inventory = `${inventory.slice(0, h77Start)}${inventory.slice(h77End < 0 ? inventory.length : h77End)}`;
}
const h75Start = inventory.indexOf('### 2009 Paris Japan Expo');
if (h75Start < 0) throw new Error('SOURCE_INVENTORY.md: H75 section not found');
inventory = `${inventory.slice(0, h75Start)}${h77Inventory}${inventory.slice(h75Start)}`;
write('SOURCE_INVENTORY.md', inventory);

let timeline = read('docs/research/akb-2005-2008-timeline.md').split(/\r?\n/);
const electionRow = timeline.findIndex((line) => line.startsWith('| 2009-05-13–14／06-23–07-07'));
if (electionRow < 0) throw new Error('timeline: H76 row not found');
timeline[electionRow] = '| 2009-05-13–14／06-23–07-07（官方預定） | 官方公布第13張單曲總選舉資格：通常盤、柱の会、付費Mobile、月額DMM；劇場盤無投票權，並預告每日政見影片在劇場及翌日DMM播放。5月14日列板野友美、秋元才加、浦野一美當日配信。官方預定及兩篇6月／7月同期ナタリー均支持6月23日起投；livedoor 7月8日寫6月24日，保留差異。 | [官方投票與影片公告](https://ameblo.jp/akihabara48/entry-10260244797.html)；[5月14日系統恢復與配信名單](https://ameblo.jp/akihabara48/entry-10260807275.html)；[6月24日速報](https://natalie.mu/music/news/17998)；[7月1日中間結果](https://natalie.mu/music/news/18259)；[7月8日同期開票報道](https://news.livedoor.com/article/detail/4241264/)。 | 免費DMM仍需帳戶／電郵登記，僅1MB串流；SKE48劇場不播放。不能推每張CD票數、會費、境外資格、故障原因、個人觀看或全日程完成；全部research-only。 |';
if (!timeline.some((line) => line.includes('| 2009-06-24／07-01（速報／中間結果'))) timeline.splice(electionRow + 1, 0, h77Timeline);
write('docs/research/akb-2005-2008-timeline.md', timeline.join('\n'));

replaceLine('TASKS.md', '- [ ] 續查2007更早海外活動', '- [ ] 續查2007更早海外活動與2009低曝光成員／新飯地域路徑；核清同期公開公告、完成活動、回顧知識時間與玩家接觸條件。將2009速報、中間與H49最終結果保留同一選舉topic。H66 DVD、H67官方回顧／2011屆投票公告及H70 Chronicle原頁仍待直頁恢復重查；新內容research-only。');

console.log('R15 H77 progress, handoff, source index, README, TASKS, and timeline synchronized.');
