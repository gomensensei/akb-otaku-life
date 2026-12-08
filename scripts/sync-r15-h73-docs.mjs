import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const rewriteFirstLine = (path, prefix, replacement) => {
  const lines = read(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`${path}: missing line starting ${prefix}`);
  lines[index] = replacement;
  write(path, `${lines.join('\n').replace(/\n+$/, '')}\n`);
};

rewriteFirstLine('SOURCE_INVENTORY.md', '此索引為R15累積來源',
  '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為499來源／484主張／399團體事件／1189成員事件候選，其中1020筆有年度計數資格（2026年前910筆、2026年110筆）。統一矩陣有412個canonical members、414個身份／候選記錄、375個已核member-years、49列cohort索引（1–22期加27條特殊招募／履歷路徑）；147人年達所屬分層參考線、228不足，完整分母unknown。1.5期、チーム8、ドラフト與數字期別共用相同成員、人年和來源欄位；探索名單不等於官方完整roster。H56–H73涵蓋投票／握手、節目與歌曲、劇場工作限制、2007紅白首次出場、2008名單缺席及2009再出場；各地收訊、個人出席、票務母數和玩家是否接觸仍需逐案核實。矩陣73列（16局部／56缺口／1參考研究／0完整；計數欄72、不含H19）；R15研究驗收74/74 PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。');
rewriteFirstLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト',
  '1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、375 unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。147人年達所屬分層參考線／228不足；參考線分層列67個8題、148個5題、160個至少2題；舊2題基準272。2022年底前243人年中163達至少2題、80不足。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。');

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
if (!inventory.includes('### 2007紅白首次出場媒體框架')) {
  const marker = '\n### 2009–2010年《マジすか学園》：深夜劇、角色話題與手機媒體（H65；S445–S455）';
  const position = inventory.indexOf(marker);
  if (position < 0) throw new Error('SOURCE_INVENTORY.md: H65 section insertion marker missing');
  const h72 = `
### 2007紅白首次出場媒體框架與成員不同回憶（H72；S491–S495）

- [日刊スポーツ 2007-11-25](https://www.nikkansports.com/entertainment/p-et-tp0-20071125-287476.html)把AKB48、中川翔子與リア・ディゾン放進媒體推測的「アキバ枠」框架；不是NHK正式分區。12月4日19:27同期報道公布56組名單，[保存名單](https://www.nikkansports.com/entertainment/kouhaku/2007/top-kouhaku.html)列AKB48首次出場與《会いたかった》。
- [12月28日流程預告](https://www.nikkansports.com/entertainment/p-et-tp0-20071228-300654.html)只支持預定三組medley；未以完整播出錄影逐項核實。2025文春回顧分別歸因高橋みなみ與宮澤佐江不同回憶，所引2011／2015底層出版物未直接取得；不推全體成員共識，也不稱「Anison環節」。詳見[H72研究報告](docs/research/akb-2007-kohaku-media-frame-and-member-recollections.md)，全部research-only。

### 2008紅白名單缺席與2009第二次出場（H73；S496–S499）

- [日刊スポーツ](https://www.nikkansports.com/entertainment/news/f-et-tp0-20081125-433346.html)於2008-11-25 19:46報道第59回53組出場名單公布；翌日[マイナビ新聞](https://news.mynavi.jp/article/20081126-a026/)列完整53組，當中沒有AKB48。只能確認不在公開名單，不能推未入選原因、NHK內部判斷或共同情緒。
- [ORICON 2009-11-23 15:40](https://www.oricon.co.jp/news/70930/full/)報道第60回50組名單列AKB48並稱第二次出場，同時歸因前田敦子一段公開留言。只作已發布的媒體消息，非私人對玩家發言。
- [AKB48官方網站2010-01-01網誌](https://www.akb48.co.jp/news/detailpage/6181)署名9期研究生高松恵理，回述2009-12-31演出並提到《RIVERサプライズ！紅白Remix》及研究生參與《涙サプライズ》。它不列完整出演者，不能推每名研究生皆上台。玩家即時收看、家庭設備／輪班與海外播送可及性未由本批證明；遭遇仍可錯過、略過或在翌日才接觸。詳見[H73研究報告](docs/research/akb-2008-kohaku-absence-and-2009-return.md)，全部research-only。

`;
  inventory = `${inventory.slice(0, position)}${h72}${inventory.slice(position)}`;
  write(inventoryPath, inventory);
}

rewriteFirstLine('README.md', '研究資料更新至2026-10-26，',
  '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為499來源、484主張、399團體事件及1189成員事件候選，其中1020筆有年度題材計數資格（2026年前910筆、2026年110筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、375個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。147/375人年達所屬分層參考線，228不足；8／5／至少2題層分別有67／148／160人年；舊至少2題基準272，完整母數unknown，不報完成率。H70–H73依序補劇場開荒與工作錯過、首次滿席及票務回顧、2007紅白同期媒體框架與多年後不同回憶，以及2008完整名單未列AKB48、2009第二次出場公告和官方網誌回述。H73只新增前田敦子2009一項公開留言題材；未推未出場原因、海外直播、完整演出cast或玩家反應。H66 DVD、H67官方回顧／次屆投票頁、H70 Chronicle原頁直連503仍待重查；H71逐場票務／抽選率、H72底層回憶來源及H73海外訊號等仍未知。新增遭遇research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H72紅白研究](docs/research/akb-2007-kohaku-media-frame-and-member-recollections.md)、[H73紅白缺席／再出場研究](docs/research/akb-2008-kohaku-absence-and-2009-return.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
rewriteFirstLine('README.md', '共用矩陣執行規則：',
  '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；`cohorts`只存群組摘要和ID索引、不嵌入姓名清單或逐人審查，`member_years`以人ID與年份唯一去重。R15研究驗收器74/74 PASS，並核對0.11 frozen hashes。這是資料一致性與版本凍結檢查，不代表已接入runtime或完成browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = read(timelinePath);
if (!timeline.includes('| 2008-11-25／26 |')) {
  const marker = '| 2015-10-22／2020-02-07 |';
  const position = timeline.indexOf(marker);
  if (position < 0) throw new Error('early timeline: H73 insertion marker missing');
  const rows = `| 2008-11-25／26 | 第59回紅白出場者53組名單於11月25日公布；翌日マイナビ列完整名單，沒有AKB48。 | [日刊スポーツ](https://www.nikkansports.com/entertainment/news/f-et-tp0-20081125-433346.html)標19:46；[マイナビ](https://news.mynavi.jp/article/20081126-a026/)於11月26日17:01列出完整名單。只能確認AKB48不在公開名單，未核原因或任何成員／粉絲的共同反應。 | 玩家可以沒看名單、尚未入坑、略過或有自己的失望感；不寫成「全國失望」或團體遭正式淘汰。詳見[H73研究](akb-2008-kohaku-absence-and-2009-return.md) |
| 2009-11-23／12-31／2010-01-01 | ORICON記錄第60回50組名單於11月23日公布、AKB48第二次出場及前田敦子公開留言；AKB官方網誌於翌年元旦回述除夕舞台、歌曲《RIVERサプライズ！紅白Remix》及研究生參與《涙サプライズ》。 | [ORICON同期報道](https://www.oricon.co.jp/news/70930/full/)；[AKB48官方網站高松恵理網誌](https://www.akb48.co.jp/news/detailpage/6181)。後者不提供完整出演名單；海外除夕訊號、玩家家庭設備與個人觀看未查明。 | 可是2007粉絲的隔年對照，亦可是2009新飯的第一個入口；日本家庭接收、年末輪班／校務及生活時間決定即時觀看。海外不預設直播，保留只看翌日報道、稍後接觸或完全錯過；不必買CD。全部research-only，尚未接runtime。 |
`;
  timeline = `${timeline.slice(0, position)}${rows}${timeline.slice(position)}`;
  write(timelinePath, timeline);
}

console.log('Synchronized R15 H72/H73 source index, README, and early timeline.');
