import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const replaceFirst = (path, predicate, replacement) => {
  const lines = read(path).split(/\r?\n/);
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`${path}: expected line not found`);
  lines[index] = replacement;
  write(path, `${lines.join('\n').replace(/\n+$/, '')}\n`);
};
const insertBefore = (path, marker, block, guard) => {
  let text = read(path);
  if (text.includes(guard)) return;
  const position = text.indexOf(marker);
  if (position < 0) throw new Error(`${path}: insertion marker not found`);
  text = `${text.slice(0, position)}${block}${text.slice(position)}`;
  write(path, text);
};

const summary = 'R15 pack現有506來源、491主張、406團體事件、1193成員事件候選；1024筆有年度題材計數資格（2026年前914、2026年110）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。共用矩陣有412個canonical成員、414個身份／候選記錄、375個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。';
const h74 = '- H74：《RIVER》批新增3來源／3主張／3團體事件，分開10月21日發售、22日可知的初日8.8萬／日榜首、25日握手會和27日可知的首個週間冠軍17.9萬首週數字。握手規則／入場權未知，不推買家數、全國共識或個人購買；沒有無來源的具名成員題材，因此本批成員新增0。research-only，詳見[H74研究稿](docs/research/akb-2009-river-first-weekly-no1.md)。';
const h75 = '- H75：巴黎 Japan Expo 批新增4來源／4主張／4團體事件／4成員候選；記者會三人與秋元才加現場公開說法各自有日期，但每人共用一個海外行程topic。分開官方Team A預定、7月3日現場報道、15萬人流預估及9月紐約免費18+ RSVP預告。主辦方「首次international appearance」只作歸因說法，2007海外線索尚未調和；完整cast、票務、玩家地區曝光均未知。全部research-only，詳見[H75研究稿](docs/research/akb-2009-paris-japan-expo.md)。';

replaceFirst('PROGRESS.md', (line) => line.startsWith('- R15 pack現有'), `- ${summary}`);
replaceFirst('PROGRESS.md', (line) => line.startsWith('- History matrix'), '- History matrix 75列（16局部機制、58缺口、1參考研究；計數欄74項、不含H19參考列，完整驗收0）；375個已核人年中147達所屬分層參考線、228不足；分層為67個8題、148個5題、160個至少2題。舊至少2題基準272；2022年底前243個人年中163達至少2題、80不足。這些是來源覆蓋，不是完成率或彈窗配額。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('- H69–H73可重跑資料整理：'), '- H69–H75可重跑資料整理：`node scripts/apply-2010-janken-full-bracket-h69.mjs`、`node scripts/apply-akb-early-theater-h70.mjs`、`node scripts/apply-akb-2006-theater-demand-h71.mjs`、`node scripts/apply-akb-first-kohaku-media-frame-h72.mjs`、`node scripts/apply-akb-kohaku-gap-and-return-h73.mjs`、`node scripts/apply-akb-2009-river-first-weekly-no1-h74.mjs`、`node scripts/apply-akb-2009-paris-japan-expo-h75.mjs`。H70保留S486／S488後加claim連結；H72更新既有紅白事件；H73重建共用人年摘要；H75重跑人年coverage builder。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('- 研究資料驗收'), '- 研究資料驗收 **76/76 PASS**；核對研究資料、身份／人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('- H47–H73'), '- H47–H75沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H61–H75來源與遭遇仍是research-only。');
insertBefore('PROGRESS.md', '\n- History matrix', `\n${h74}\n${h75}\n`, 'H75：巴黎 Japan Expo');
replaceFirst('PROGRESS.md', (line) => line.startsWith('H73已補2008紅白'), 'H74補2009《RIVER》日榜與首個週間冠軍、發售握手活動同期報道；H75補巴黎 Japan Expo 實際演出及紐約免費18+ RSVP的未來場次公告，連同四位具名成員的有界題材。這正說明研究可在2010批次之後回頭補早期脈絡；它更新來源／人年覆蓋，沒有調整遊戲參數。下一批查2009海外演出實際完成證據、總選舉規則／劇場周邊題材及低曝光成員；對2007更早海外活動線索獨立核對。待頁面恢復時重查H66 DVD、H67官方回顧／2011屆投票公告、H70 Chronicle；票務細則、完整cast與地域接觸母數保持unknown。所有新增仍research-only。');
replaceFirst('PROGRESS.md', (line) => line.startsWith('[研究年表]'), '[研究年表](docs/research/akb-2005-2008-timeline.md) · [成員期別年度矩陣](docs/research/akb-member-generation-coverage.md) · [大声ダイヤモンド情境研究](docs/research/akb-2008-dai-goe-diamond-encounter-design.md) · [2008綜藝遭遇研究](docs/research/akb-2008-variety-television-encounters.md) · [2008研究生路徑報告](docs/research/akb-2008-research-trainee-cohort-path-reconciliation.md) · [2007紅白媒體框架與成員回憶](docs/research/akb-2007-kohaku-media-frame-and-member-recollections.md) · [2008缺席／2009再出場](docs/research/akb-2008-kohaku-absence-and-2009-return.md) · [2009 RIVER首週首位](docs/research/akb-2009-river-first-weekly-no1.md) · [2009巴黎Japan Expo](docs/research/akb-2009-paris-japan-expo.md) · [history QA](config/qa/history-interaction-matrix.json)');

replaceFirst('TASKS.md', (line) => line.startsWith('- [x] 最新總數'), '- [x] 最新總數506 sources／491 claims／406 group events／1193 member candidates；1024筆候選有年度計數資格（累積914筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H75均有獨立來源／主張／驗收行。');
replaceFirst('TASKS.md', (line) => line.startsWith('- [x] History matrix'), '- [x] History matrix 75列（16局部／58缺口／1參考／0完整；計數欄74）；研究validator **76/76 PASS**，0.11 frozen hashes維持通過。');
insertBefore('TASKS.md', '\n- [x] History matrix', `\n${h74.replace('- H74：','- [x] H74：')}\n${h75.replace('- H75：','- [x] H75：')}\n`, 'H75：巴黎 Japan Expo');
replaceFirst('TASKS.md', (line) => line.startsWith('- [ ] 續查2009前後'), '- [ ] 續查2009海外演出實際完成證據、總選舉規則／劇場周邊題材、其他年度現場／媒體／粉絲文化及低曝光成員；獨立核對2007北京海外活動線索，逐案確認地域接觸。H66 DVD、H67官方回顧及2011屆投票公告待頁面恢復後重查。同期來源、後見資料、主觀玩家故事分開；不將H74/H75 research-only 報告當可玩內容。');

replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- 最新pack：'), '- 最新pack：506 sources／491 claims／406 group-event rows／1193 member-event candidates；1024筆有年度計數資格（累積914筆2026年前、110筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、375 member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。');
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- H43–H73'), '- H43–H75保留官方公告、同期媒體、現場報道與玩家接觸差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳；H59–H69補跨媒體、節目、活動及商品接觸；H70–H73回補2005–2009劇場／紅白脈絡；H74補《RIVER》初日榜、首個週間冠軍及活動報道；H75補巴黎Japan Expo、四位成員的共用行程topic及紐約18+ RSVP預告。所有新遭遇research-only。');
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- Coverage：'), '- Coverage：75列（16 partial／58 gap／1 reference-only／0 full；計數欄74）；147/375達所屬分層參考線、228不足；參考線分層67（8題）、148（5題）、160（至少2題）；舊兩題比較272；2022年底前243個人年中163達至少兩題、80不足；完整分母unknown。研究驗收76/76 PASS。');
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- 最新命令：'), '- 最新命令：重跑H69–H75腳本（詳見PROGRESS.md），最後執行`node scripts/validate-r15-research.mjs`；本次76/76 PASS。H74官方AKB頁直連503，因此榜單採可讀ORICON／スポニチ同期報道；H75保留NY主辦方「首次international appearance」說法但不當定論。H75官方Team A公告原刊日未知、巴黎完整cast及紐約實際演出在本批未驗；H70 Chronicle直連503、H71票務機率未知、H72底層回憶出版物未取回；H66 DVD及H67官方回顧／投票頁待重查。');
replaceFirst('CODEX_HANDOFF.md', (line) => line.trim().startsWith('2. H69猜拳'), '2. H69–H75各研究已接續完成；目前先查2009海外場次實際完成證據、第一屆總選舉規則與劇場周邊，核對更早的海外活動線索，再拓展低曝光成員與地域接觸。');

replaceFirst('DEBUG_HANDOFF.md', (line) => line.startsWith('- 最新研究pack：'), '- 最新研究pack：506 sources／491 claims／406 group events／1193 member-event candidates；1024候選有年度計數資格（累積914筆2026年前、110筆2026年）；412 canonical members／414 identity-candidate records／375 unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
replaceFirst('DEBUG_HANDOFF.md', (line) => line.startsWith('- History matrix'), '- History matrix 75列（16局部／58缺口／1參考／0完整；計數欄74），研究驗收76/76 PASS；覆蓋147/375達所屬分層參考線、228不足。');
insertBefore('DEBUG_HANDOFF.md', '\n- Coverage：', '\n- H74《RIVER》：3 sources／3 claims／3 group events／0 member candidates；分開發售、初日8.8萬日榜首、握手活動回報及17.9萬初週首個週間首位。入場條件／買家母數不明，詳見docs/research/akb-2009-river-first-weekly-no1.md。\n- H75 Paris Japan Expo：4 sources／4 claims／4 group events／4 counted member candidates；小嶋陽菜、篠田麻里子、前田敦子記者會和秋元才加現場公開發言各為有日期證據；四人每人只計一個共用Japan Expo trip topic。15萬是預估人流；紐約免費18+ RSVP是活動預告；「首次國際演出」為宣傳方歸因，2007更早線索待核。完整cast／票務／玩家接觸未知，全部research-only。詳見docs/research/akb-2009-paris-japan-expo.md。\n', '- H74《RIVER》');
replaceFirst('DEBUG_HANDOFF.md', (line) => line.startsWith('- 下一步：拓展2009'), '- 下一步：核對2009紐約演出實際完成證據、第一屆總選舉規則／劇場週邊、較早海外活動與低曝光成員；不把預告、媒體回顧或research-only故事升格成runtime。');

replaceFirst('README.md', (line) => line.startsWith('研究資料更新至2026-10-26，'), '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為506來源、491主張、406團體事件及1193成員事件候選，其中1024筆有年度題材計數資格（2026年前914筆、2026年110筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、375個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。147/375人年達所屬分層參考線、228不足；8／5／至少2題層分別有67／148／160人年；舊至少2題基準272，完整母數unknown，不報完成率。H70–H75回補2005–2009劇場、紅白、RIVER及巴黎海外接觸；H75另記紐約18+ RSVP預告。海外場次媒體可及、票務與實際玩家接觸仍須逐案核實。H74/H75都research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H74 RIVER研究](docs/research/akb-2009-river-first-weekly-no1.md)、[H75巴黎Japan Expo研究](docs/research/akb-2009-paris-japan-expo.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
replaceFirst('README.md', (line) => line.startsWith('共用矩陣執行規則：'), '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；`cohorts`只存群組摘要和ID索引、不嵌入姓名清單或逐人審查，`member_years`以人ID與年份唯一去重。R15研究驗收器76/76 PASS，並核對0.11 frozen hashes。這是資料一致性與版本凍結檢查，不代表已接入runtime或完成browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');

replaceFirst('SOURCE_INVENTORY.md', (line) => line.startsWith('此索引為R15累積來源'), '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為506來源／491主張／406團體事件／1193成員事件候選，其中1024筆有年度計數資格（2026年前914筆、2026年110筆）。統一矩陣有412個canonical members、414個身份／候選記錄、375個已核member-years、49列cohort索引；147人年達所屬分層參考線、228不足，完整分母unknown。探索姓名並非完整roster。H56–H75含投票／握手、節目與歌曲、劇場工作限制、2007–2009紅白與RIVER、巴黎海外演出及紐約公告；場次接觸、玩家到場、票務母數和歷史「首次」說法需分來源核實。矩陣75列（16局部／58缺口／1參考研究／0完整；計數欄74、不含H19）；R15研究驗收76/76 PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。');
replaceFirst('SOURCE_INVENTORY.md', (line) => line.startsWith('1.5期、チーム8、ドラフト1–3期'), '1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、375 unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。147人年達所屬分層參考線／228不足；8／5／至少2題層分別67／148／160；舊2題基準272。2022年底前243人年中163達至少2題、80不足。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。');
let inventory = read('SOURCE_INVENTORY.md');
inventory = inventory.replace(/矩陣\d+列（[^\n]+?；R15研究驗收\d+\/\d+ PASS/, '矩陣75列（16局部／58缺口／1參考研究／0完整；計數欄74、不含H19）；R15研究驗收76/76 PASS');
write('SOURCE_INVENTORY.md', inventory);
insertBefore('SOURCE_INVENTORY.md', '\n### 2009–2010年《マジすか学園》', `\n### 2009《RIVER》初日榜、首個週間首位與發售記念活動（H74；S500–S502）\n\n- [ORICON 2009-10-22](https://www.oricon.co.jp/news/70000/)報道《RIVER》10月21日發售初日8.8萬枚及10月20日付日榜首位；[ORICON 2009-10-27](https://www.oricon.co.jp/news/70103/)另報首週17.9萬及11月2日付週間首位，為AKB48首次單曲週榜冠軍。日榜、週間榜、發售日和報道日各自保存。\n- [スポニチ2009-10-27](https://www.sponichi.co.jp/entertainment/news/2009/10/27/kiji/K20091027Z00000200.html)回報10月25日よみうりランド發售記念握手活動及8,000名到場；活動資格、票務／抽選和人數統計方式未知。沒有為無來源的成員個人事實湊題，H74新增成員候選0。詳見[H74研究報告](docs/research/akb-2009-river-first-weekly-no1.md)，全部research-only。\n\n### 2009 Paris Japan Expo 舞台與紐約Webster Hall預告（H75；S503–S506）\n\n- [スポニチ2009-05-28](https://www.sponichi.co.jp/entertainment/news/2009/05/28/kiji/K20090528Z00001430.html)列小嶋陽菜、篠田麻里子、前田敦子出席巴黎記者會，並預告7月3、4日演出；[AKB官方Blog](https://ameblo.jp/akihabara48/entry-10249558281.html)稱Team A預定出演，但目前頁面未顯原刊日。\n- [日刊スポーツ2009-07-04現場報道](https://www.nikkansports.com/entertainment/news/p-et-tp0-20090704-513932.html)回述7月3日表演、十首歌及秋元才加公開說法；文中約15萬為四日Expo預測人流，不是實際到場。三名記者會成員與秋元才加各有一個日期候選，四人共用一個Japan Expo行程topic。\n- [New York Tokyo 2009-09-01新聞稿](https://newyork-tokyo.com/akb48/)預告9月27日免費、18+、需RSVP的紐約場；宣傳方把巴黎稱為第一次國際登場，僅保留為歸因說法，2007北京等較早線索尚未調和。RSVP不等於保證入場，演出完成也不由該預告證明。詳見[H75研究報告](docs/research/akb-2009-paris-japan-expo.md)，全部research-only。\n\n`, '### 2009《RIVER》初日榜');

const timelineRow = `| 2009-10-21–27 | 《RIVER》10月21日發售；ORICON於22日報初日8.8萬／日榜首位，スポニチ27日回報25日よみうりランド握手活動及8,000人，ORICON 27日再報11月2日付週榜首位和首週17.9萬。 | [ORICON初日](https://www.oricon.co.jp/news/70000/)；[ORICON週間](https://www.oricon.co.jp/news/70103/)；[スポニチ活動報道](https://www.sponichi.co.jp/entertainment/news/2009/10/27/kiji/K20091027Z00000200.html)。入場規則／到場統計口徑未知，不能由此推買家、人數或全國反應。 | 先聽歌、後看數字、同學／同事談論、輪班後讀報、無感略過都可成立；日期榜單不自動造成消費或好感。全部research-only。 |\n| 2009-05-26／07-03／09-01（9-27預告） | 巴黎Japan Expo記者會點名小嶋陽菜、篠田麻里子、前田敦子；Team A赴會為官方預定，日刊體育7月4日報道前日十曲演出與秋元才加公開說法。9月紐約Webster Hall場僅有免費18+ RSVP新聞稿預告。 | [スポニチ記者會](https://www.sponichi.co.jp/entertainment/news/2009/05/28/kiji/K20090528Z00001430.html)；[AKB官方Team A預定](https://ameblo.jp/akihabara48/entry-10249558281.html)；[日刊スポーツ現場報道](https://www.nikkansports.com/entertainment/news/p-et-tp0-20090704-513932.html)；[New York Tokyo新聞稿](https://newyork-tokyo.com/akb48/)。場地入場規則、完整cast及海外早期「首次」說法未解。 | 本地、跨境、在家看消息、年齡／工作限制、錯過與不入坑路徑均不同；15萬是預估，18+與RSVP是門檻，不保證入場。全部research-only。 |\n`;
insertBefore('docs/research/akb-2005-2008-timeline.md', '| 2015-10-22／2020-02-07 |', `${timelineRow}\n`, '| 2009-10-21–27 |');

console.log('Synchronized R15 H74/H75 progress, task, README, inventory, timeline, and handoff documents.');
