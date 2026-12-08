import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), `${value.replace(/\n+$/, '')}\n`, 'utf8');
const replaceFirst = (path, predicate, replacement) => {
  const lines = read(path).split(/\r?\n/);
  const index = lines.findIndex(predicate);
  if (index < 0) {
    if (lines.includes(replacement)) return;
    throw new Error(`${path}: expected line not found`);
  }
  lines[index] = replacement;
  write(path, lines.join('\n'));
};
const insertAfterLine = (path, predicate, block, guard) => {
  const lines = read(path).split(/\r?\n/);
  if (lines.some((line) => line.includes(guard))) return;
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`${path}: insertion line not found`);
  lines.splice(index + 1, 0, ...block.trimEnd().split('\n'));
  write(path, lines.join('\n'));
};
const h76 = '- H76：2009第一屆總選舉批新增3官方／同期來源、3主張、3團體事件、3具名成員候選。官方規則列通常盤、柱の会、付費Mobile及月額DMM資格並排除劇場盤；官方5月公告稱6月23日至7月7日「預定」，7月同期報道則寫6月24日開始，保留日期措辭差異。政見留言有AKB劇場與翌日免費DMM路徑，但需列明登記、1MB串流及非下載限制；5月14日官方寫網站系統恢復，列板野友美、秋元才加、浦野一美當日配信。三人共用一個campaign topic。未知票數／CD、費用、境外資格、故障原因及影片內容均不補；research-only，見[H76研究稿](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)。';
const h76Task = `- [x] H76：3來源／3主張／3團體事件／3具名成員候選；第一屆投票資格與官方預定投票期、同期報道日期異文、每日政見留言觀看路徑及首日網站恢復分開保存。劇場盤無票權、DMM需登記且為1MB串流；每位具名成員只算一個宣傳留言topic。價錢、每張CD票數、海外資格、故障原因及影片內容未知；全部research-only。詳見[H76研究稿](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)。`;
const h76Debug = '- H76 first election access: 3 sources／3 claims／3 group events／3 member candidates. Official May 13 ballot notice lists regular-edition CD, 柱の会, paid Mobile and monthly DMM eligibility; theater edition excluded. The official planned June 23 start conflicts in wording with a July 8 contemporaneous report saying June 24; retained unresolved. Appeal comments use next-day noon 1MB stream and registration; May 14 service-restored notice names 板野友美／秋元才加／浦野一美. One shared campaign topic per member. Fees, vote-per-CD count, overseas eligibility, outage cause and clip contents unknown; research-only.';
const h76Timeline = `| 2009-05-13–14／06-23–07-07（官方預定） | 官方公布第13張單曲總選舉資格：通常盤、柱の会、付費Mobile、月額DMM；劇場盤無投票權。同步預告每日政見影片經AKB劇場／翌日中午DMM播放；5月14日官方報告網站系統恢復並列板野友美、秋元才加、浦野一美當日影片。 | [官方投票與影片公告](https://ameblo.jp/akihabara48/entry-10260244797.html)；[5月14日系統恢復與配信名單](https://ameblo.jp/akihabara48/entry-10260807275.html)；[7月8日同期開票報道](https://news.livedoor.com/article/detail/4241264/)。官方原文預定6月23日起，7月報道寫6月24日開始，日期差異保留。 | 免費DMM仍需指定帳戶／電郵登記，只有1MB串流、無3MB及下載，SKE48劇場不播放。不能推每張CD票數、會費、境外資格、故障原因、個人觀看或全日程完成；全部research-only。 |`;

replaceFirst('PROGRESS.md', (line) => line.startsWith('- R15 pack現有'), '- R15 pack現有509來源、494主張、409團體事件、1196成員事件候選；1027筆成員事件有年度計數資格（累積917筆在2026年前、110筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('- History matrix'), '- History matrix 76列（16局部機制、59缺口、1參考研究；計數欄75項、不含H19參考列，完整驗收0）；375個已核人年中147達所屬分層參考線、228不足；分層為67個8題、148個5題、160個至少2題。舊至少2題基準273；2022年底前243個人年中164達至少2題、79不足。這些是來源覆蓋，不是完成率或彈窗配額。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('- H69–H75可重跑資料整理：'), '- H69–H76可重跑資料整理：`node scripts/apply-2010-janken-full-bracket-h69.mjs`、`node scripts/apply-akb-early-theater-h70.mjs`、`node scripts/apply-akb-2006-theater-demand-h71.mjs`、`node scripts/apply-akb-first-kohaku-media-frame-h72.mjs`、`node scripts/apply-akb-kohaku-gap-and-return-h73.mjs`、`node scripts/apply-akb-2009-river-first-weekly-no1-h74.mjs`、`node scripts/apply-akb-2009-paris-japan-expo-h75.mjs`、`node scripts/apply-akb-2009-election-access-and-appeal-h76.mjs`。H70保留S486／S488後加claim連結；H72更新既有紅白事件；H73及H75–H76重建共用人年摘要。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('- 研究資料驗收'), '- 研究資料驗收 **77/77 PASS**；核對研究資料、身份／人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('- H47–H75'), '- H47–H76沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H61–H76來源與遭遇仍是research-only。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('H74補2009《RIVER》'), 'H74補《RIVER》發售、日榜、首次週榜首位與握手活動報道；H75補巴黎 Japan Expo 舞台和紐約18+ RSVP預告；H76補第一屆總選舉投票資格、宣傳影片接入及首日網站恢復。研究線曾先推到2010，之後回補2005–09早期脈絡；這些更新來源與成員年度題材，不是修改遊戲參數。下一批核對2009速報／中間排名及其他同期生活圈話題，與H49最終結果分開；繼續追查2007更早海外活動、低曝光成員和地方接觸。H66 DVD、H67官方回顧／2011屆投票公告及H70 Chronicle原頁待重查。');
insertAfterLine('PROGRESS.md', (line) => line.startsWith('- H75：'), `\n${h76}`, 'H76：2009第一屆');
replaceFirst('PROGRESS.md', (line) => line.startsWith('[研究年表]'), '[研究年表](docs/research/akb-2005-2008-timeline.md) · [成員期別年度矩陣](docs/research/akb-member-generation-coverage.md) · [大声ダイヤモンド情境研究](docs/research/akb-2008-dai-goe-diamond-encounter-design.md) · [2008綜藝遭遇研究](docs/research/akb-2008-variety-television-encounters.md) · [2008研究生路徑報告](docs/research/akb-2008-research-trainee-cohort-path-reconciliation.md) · [2007紅白媒體框架與成員回憶](docs/research/akb-2007-kohaku-media-frame-and-member-recollections.md) · [2008缺席／2009再出場](docs/research/akb-2008-kohaku-absence-and-2009-return.md) · [2009 RIVER首週首位](docs/research/akb-2009-river-first-weekly-no1.md) · [2009巴黎Japan Expo](docs/research/akb-2009-paris-japan-expo.md) · [2009首屆總選舉入口](docs/research/akb-2009-election-voting-access-and-appeal-comments.md) · [history QA](config/qa/history-interaction-matrix.json)');

replaceFirst('TASKS.md', (line) => line.startsWith('- [x] 最新總數'), '- [x] 最新總數509 sources／494 claims／409 group events／1196 member candidates；1027筆候選有年度計數資格（累積917筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H76均有獨立來源／主張／驗收行。');
insertAfterLine('TASKS.md', (line) => line.startsWith('- [x] H75：'), h76Task, 'H76：3來源');
replaceFirst('TASKS.md', (line) => line.startsWith('- [x] History matrix'), '- [x] History matrix 76列（16局部／59缺口／1參考／0完整；計數欄75）；研究validator **77/77 PASS**，0.11 frozen hashes維持通過。');
replaceFirst('TASKS.md', (line) => line.startsWith('- [x] 覆蓋：'), '- [x] 覆蓋：375已核人年，147達所屬分層參考線、228不足；8／5／至少2題分層67／148／160；舊至少2題273。2022年底前243人年中164達至少2題、79不足；完整分母unknown。');
replaceFirst('TASKS.md', (line) => line.startsWith('- [ ] 續查2009海外演出'), '- [ ] 續查2009首屆總選舉速報／中間結果的原始公告、地域與當日媒體接觸；將速報／中間過程與H49最終結果分清，再擴展低曝光成員及學生／輪班／海外的新飯路徑。核對2007更早海外活動線索；H66 DVD、H67官方回顧／2011屆投票公告待頁面恢復重查。同期來源、後見資料、主觀玩家故事分開；H74–H76仍research-only。');

replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- 最新pack：'), '- 最新pack：509 sources／494 claims／409 group-event rows／1196 member-event candidates；1027筆有年度計數資格（累積917筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、375 member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。');
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- H43–H75'), '- H43–H76保留官方公告、同期媒體、現場報道與玩家接觸差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳；H59–H69補跨媒體、節目、活動及商品接觸；H70–H73回補2005–2009劇場／紅白脈絡；H74補《RIVER》榜單與握手報道；H75補巴黎Japan Expo及紐約18+ RSVP預告；H76補2009第一屆投票資格、政見影片的免費但需登記觀看路徑與網站恢復通知。所有新遭遇research-only。');
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- Coverage：'), '- Coverage：76列（16 partial／59 gap／1 reference-only／0 full；計數欄75）；147/375達所屬分層參考線、228不足；參考線分層67（8題）、148（5題）、160（至少2題）；舊兩題比較273；2022年底前243個人年中164達至少兩題、79不足；完整分母unknown。研究驗收77/77 PASS。');
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- 最新命令：'), '- 最新命令：重跑H69–H76腳本（詳見PROGRESS.md），最後執行`node scripts/validate-r15-research.mjs`；本次77/77 PASS。H74官方AKB頁直連503，因此榜單採可讀ORICON／スポニチ同期報道；H75保留NY主辦方「首次international appearance」說法但不當定論；H76保留官方預定6月23日與同期報道6月24日的起投日期措辭差異。H75官方Team A公告原刊日未知、巴黎完整cast及紐約實際演出未驗；H76投票實際起始時刻、每張CD票數、會員費、境外資格及串流故障原因未知。H70 Chronicle直連503、H71票務機率未知、H72底層回憶出版物未取回；H66 DVD及H67官方回顧／投票頁待重查。');
insertAfterLine('CODEX_HANDOFF.md', (line) => line.startsWith('- H43–H76'), `\n${h76Debug}`, 'H76 first election access:');
replaceFirst('CODEX_HANDOFF.md', (line) => line.trim().startsWith('2. H69–H75'), '2. H69–H76各研究已接續完成；目前核2009第一屆速報／中間排名原始公告與同期玩家接觸、分清H49最終結果，再核較早海外活動線索並拓展低曝光成員。');

replaceFirst('DEBUG_HANDOFF.md', (line) => line.startsWith('- 最新研究pack：'), '- 最新研究pack：509 sources／494 claims／409 group events／1196 member-event candidates；1027候選有年度計數資格（累積917筆2026年前、110筆2026年）；412 canonical members／414 identity-candidate records／375 unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
replaceFirst('DEBUG_HANDOFF.md', (line) => line.startsWith('- History matrix'), '- History matrix 76列（16局部／59缺口／1參考／0完整；計數欄75），研究驗收77/77 PASS；覆蓋147/375達所屬分層參考線、228不足。');
insertAfterLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H75 Paris Japan Expo：'), `\n${h76Debug}`, 'H76 first election access:');
replaceFirst('DEBUG_HANDOFF.md', (line) => line.startsWith('- 下一步：核對2009紐約'), '- 下一步：核2009首屆總選舉速報／中間名次原始公告與當年媒體接觸，與H49最終結果分開；並查2007更早海外活動、低曝光成員及地域玩家路徑。H74–H76均research-only。');

replaceFirst('README.md', (line) => line.startsWith('研究資料更新至2026-10-26，'), '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為509來源、494主張、409團體事件及1196成員事件候選，其中1027筆有年度題材計數資格（2026年前917筆、2026年110筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、375個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。147/375人年達所屬分層參考線、228不足；8／5／至少2題層分別有67／148／160人年；舊至少2題基準273，完整母數unknown，不報完成率。H70–H76回補2005–2009劇場、紅白、《RIVER》、巴黎Japan Expo及第一屆總選舉投票／影片接觸。官方預定6月23日至7月7日投票，7月同期報道寫6月24日起，日期差異保留；投票費用、票數、境外資格、串流可用性仍有缺口。H74–H76皆research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H74 RIVER研究](docs/research/akb-2009-river-first-weekly-no1.md)、[H75巴黎Japan Expo研究](docs/research/akb-2009-paris-japan-expo.md)、[H76第一屆總選舉接入研究](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
replaceFirst('README.md', (line) => line.startsWith('共用矩陣執行規則：'), '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；`cohorts`只存群組摘要和ID索引、不嵌入姓名清單或逐人審查，`member_years`以人ID與年份唯一去重。R15研究驗收器77/77 PASS，並核對0.11 frozen hashes。這是資料一致性與版本凍結檢查，不代表已接入runtime或完成browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');

replaceFirst('SOURCE_INVENTORY.md', (line) => line.startsWith('此索引為R15累積來源'), '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為509來源／494主張／409團體事件／1196成員事件候選，其中1027筆有年度計數資格（2026年前917筆、2026年110筆）。統一矩陣有412個canonical members、414個身份／候選記錄、375個已核member-years、49列cohort索引；147人年達所屬分層參考線、228不足，完整分母unknown。探索姓名不是完整roster。H56–H76含投票／握手、節目與歌曲、劇場工作限制、2007–2009紅白與海外接觸、RIVER及首屆總選舉投票／政見影片入口；玩家接觸、票務及會員條件逐案核實。矩陣76列（16局部／59缺口／1參考研究／0完整；計數欄75、不含H19）；R15研究驗收77/77 PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。');
replaceFirst('SOURCE_INVENTORY.md', (line) => line.startsWith('1.5期、チーム8、ドラフト1–3期'), '1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、375 unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。147人年達所屬分層參考線／228不足；8／5／至少2題層分別67／148／160；舊2題基準273。2022年底前243人年中164達至少2題、79不足。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。');

let inventory = read('SOURCE_INVENTORY.md');
const takeSection = (text, heading) => {
  const start = text.indexOf(heading);
  if (start < 0) throw new Error(`SOURCE_INVENTORY.md: section missing: ${heading}`);
  let end = text.indexOf('\n### ', start + heading.length);
  if (end < 0) end = text.length;
  return { block: text.slice(start, end).trimEnd(), rest: `${text.slice(0, start)}${text.slice(end)}` };
};
const h74Section = takeSection(inventory, '### 2009《RIVER》初日榜'); inventory = h74Section.rest;
const h75Section = takeSection(inventory, '### 2009 Paris Japan Expo'); inventory = h75Section.rest;
const h76Section = `### 2009 第一屆總選舉投票資格與政見影片入口（H76；S507–S509）

- [AKB48官方Blog 2009-05-13](https://ameblo.jp/akihabara48/entry-10260244797.html)列通常盤《涙サプライズ！》、柱の会、付費Mobile及月額DMM四類資格，明言劇場盤沒有投票權；6月23日至7月7日標為預定。livedoor 7月8日同期報道則寫6月24日開始，兩種日期措辭保留而未解。
- 官方公告預告每日政見留言在AKB48劇場公演播放、翌日中午DMM串流，免費觀看仍需列明帳戶／電郵登記；配信限定1MB、無3MB及下載，SKE48劇場不播放。[5月14日官方恢復通知](https://ameblo.jp/akihabara48/entry-10260807275.html)稱系統恢復、當日名單為板野友美、秋元才加、浦野一美。三人共用一個campaign topic；影片內容、故障原因、會員費、CD票數、境外資格與實際投票未知。
- [7月8日livedoor同期報道](https://news.livedoor.com/article/detail/4241264/)稱21席自98名AKB48／SKE48成員中選出；H49另外記錄最終名次，不在此重複。詳見[H76研究報告](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)，全部research-only。

`;
const beforeH65 = inventory.indexOf('\n### 2009–2010年《マジすか学園》');
if (beforeH65 < 0) throw new Error('SOURCE_INVENTORY.md: expected H65 insertion point');
inventory = `${inventory.slice(0, beforeH65)}\n\n${h76Section}\n${h75Section.block}\n\n${h74Section.block}${inventory.slice(beforeH65)}`;
write('SOURCE_INVENTORY.md', inventory);

let timeline = read('docs/research/akb-2005-2008-timeline.md');
const h74Row = timeline.split(/\r?\n/).find((line) => line.startsWith('| 2009-10-21–27 |'));
const h75Row = timeline.split(/\r?\n/).find((line) => line.startsWith('| 2009-05-26／07-03／09-01'));
if (!h74Row || !h75Row) throw new Error('timeline: expected existing H74/H75 rows');
const h76Row = h76Timeline;
timeline = timeline.split(/\r?\n/).filter((line) => line !== h74Row && line !== h75Row).join('\n');
const beforeH73 = timeline.indexOf('| 2009-11-23／12-31／2010-01-01 |');
if (beforeH73 < 0) throw new Error('timeline: expected H73 insertion point');
timeline = `${timeline.slice(0, beforeH73)}${h76Row}\n${h75Row}\n${h74Row}\n${timeline.slice(beforeH73)}`;
write('docs/research/akb-2005-2008-timeline.md', timeline);

console.log('Synchronized H76 counts, source index, timeline, progress and handoff documents.');
