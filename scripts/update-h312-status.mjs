import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const backupDir = path.resolve(root, 'output/r15/backups/h312-status-before');
const files = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','TASKS.md','PROGRESS.md','SOURCE_INVENTORY.md','output/r15-summary.json'];
mkdirSync(backupDir, { recursive: false });
for (const relative of files) copyFileSync(path.resolve(root, relative), path.resolve(backupDir, relative.replaceAll('/', '__')));

const latest = '- **最新批次：H312；指定研究validator 314/314 PASS。**補強既有《RIVER》10月25日よみうりランド活動：Mynavi同期報道與圖片說明具名列12位上台成員，記錄雨天延後30分鐘、三曲、「ムチャぶり指令」及握手會；CDJournal、ザテレビジョン與既存スポニチ均報約8,000，仍只作媒體估算，無計數方法。新增3來源／2主張，更新同一group event 1筆，新增12個2009共享topic；0新團體事件／人年／身份／履歷日期。總數1,358／1,369／1,068／3,969／989／2,586；完整人年分母unknown；matrix 301／300／284 gap／16 partial／1 reference／0 full。研究覆蓋參考達標人年由487升至490，低於參考線由502降至499；河西智美、秋元才加、小野恵令奈2009年各由4升至5/5，參考線仍非配額。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H312稿](docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md)。下一步：接查2009秋冬其他媒體／握手／遠征路徑，先查重再決定新增或只補既有事件。';
const progressLine = '- [x] H312（2026-11-15）：Mynavi同期署名報道與圖片說明具名列よみうりランド《RIVER》活動12位上台成員，記雨天開始延後30分鐘、三曲、「ムチャぶり指令」與握手會；CDJournal與WEBザテレビジョン再報約8,000及《ネ申テレビ シーズン3》跨媒體關聯，スポニチ既有數字合併保留為媒體約數，未當正式驗票人數。更新既有團體事件，新增3來源／2主張／12個共享topic，0新增事件／人年／身份／履歷日期。總數1,358／1,369／1,068／3,969／989／2,586；人年分母unknown；matrix 301／300／284 gap／16 partial／1 reference／0 full；指定研究validator 314/314 PASS。覆蓋參考達標人年490／低於參考線499；河西智美、秋元才加、小野恵令奈@2009各4→5。未證票務、入場、握手資格、計數方法、玩家到場或節目收看；research-only，未接runtime／存檔／replay／凍結0.11。詳見[H312研究稿](docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md)。';
const taskSection = `### 2009-10-25 よみうりランド《RIVER》發售紀念活動與《ネ申テレビ》聯動（H312；S1357–S1359／C1368–C1369）

- 補強既有《RIVER》活動：Mynavi同期署名報道及圖片說明具名列12位舞台成員，記雨天延後30分鐘、三曲、「ムチャぶり指令」與握手會；CDJournal、WEBザテレビジョン及既有スポニチ報約8,000。估值是新聞媒體口徑，沒有主辦方計數方法。新增3來源／2主張，更新既有group event 1筆／新增12共享topic，0新事件／身份／人年／日期事實。總數1,358／1,369／1,068／3,969／989／2,586；matrix 301／300／284 gap／16 partial／1 reference／0 full；研究validator 314/314 PASS。覆蓋達標490／低於參考線499；河西智美、秋元才加、小野恵令奈@2009各達5/5非強制參考線。未核入場或握手資格、正式觀眾統計、個人接觸與節目收視；research-only、未接runtime／存檔／replay／0.11。詳見[H312稿](docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md)。

`;

async function edit(relative, transform) {
  const file = path.resolve(root, relative), before = readFileSync(file, 'utf8'), after = transform(before);
  if (after !== before) writeFileSync(file, after, 'utf8');
}
await edit('CODEX_HANDOFF.md', (text) => {
  const lines = text.split(/(?<=\n)/), i = lines.findIndex((line) => line.startsWith('- **最新批次：H311；'));
  if (i < 0) throw new Error('CODEX_HANDOFF H311 latest entry missing');
  lines[i] = latest + '\n'; return lines.join('');
});
await edit('DEBUG_HANDOFF.md', (text) => {
  const lines = text.split(/(?<=\n)/), i = lines.findIndex((line) => line.startsWith('- **H311 research-only；'));
  if (i < 0) throw new Error('DEBUG_HANDOFF H311 latest entry missing');
  lines[i] = '- **H312 research-only；指定研究validator 314/314 PASS。**以三篇同期媒體補強既有RIVERよみうりランド活動；Mynavi具名列12名舞台成員和雨天延後，CDJournal與ザテレビジョン亦報約8,000及《ネ申テレビ》聯動。所有人數只作媒體估算，無主辦方計數方法。新增3來源／2主張，更新既有group event 1筆／加12共享topic；沒有新事件、人年、身份或日期。覆蓋參考達標490／未達499，完整分母unknown。無runtime／存檔／replay／0.11變更；見[H312稿](docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md)。\n';
  return lines.join('');
});
await edit('README.md', (text) => {
  const lines = text.split(/(?<=\n)/), status = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const index = lines.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (status < 0 || index < 0) throw new Error('README status/index line missing');
  lines[status] = '> 研究狀態（2026-11-15）：R15累積1,358來源、1,369主張、1,068團體事件、3,969成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H239–H312涵蓋2005–2009早期活動、劇場、媒體及地域入口；H312補《RIVER》よみうりランド活動12名具名成員、雨天延誤與《ネ申テレビ》宣傳路徑；約8,000只列作同期媒體估算。matrix 301列（300檢查／284 gap／16 partial／1 reference／0 full）；指定研究validator 314/314 PASS。新增材料均research-only，runtime／存檔／replay／凍結0.11未改。\n';
  lines[index] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H312續查2005–2009成員名冊、劇場、媒體、地域活動及粉絲生活入口；H311補富士急免費抽選與巡遊，H312補《RIVER》よみうりランド12名同期具名活動及《ネ申テレビ》跨媒體入口，報章約8,000估值不作正式統計。累計1,358來源、1,369主張、1,068團體事件、3,969成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 301列（300檢查／284 gap／16 partial／1 reference／0 full）；研究validator 314/314 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H312研究稿](docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md)。\n';
  return lines.join('');
});
await edit('PROGRESS.md', (text) => {
  if (text.includes('- [x] H312（2026-11-15）')) return text;
  const at = text.indexOf('- [x] H311（2026-11-15）');
  if (at < 0) throw new Error('PROGRESS H311 entry missing');
  return text.slice(0, at) + progressLine + '\n' + text.slice(at);
});
await edit('TASKS.md', (text) => {
  if (text.includes('(H312；S1357–S1359／C1368–C1369)')) return text;
  const at = text.indexOf('### 2009-09-13 富士急ハイランド');
  if (at < 0) throw new Error('TASKS H311 section missing');
  return text.slice(0, at) + taskSection + text.slice(at);
});
await edit('SOURCE_INVENTORY.md', (text) => {
  if (text.includes('H312；S1357–S1359')) return text;
  const section = `### 2009年《RIVER》よみうりランド發售紀念活動與《ネ申テレビ》聯動（H312；S1357–S1359／C1368–C1369）

- [マイナビニュース同期署名報道](https://news.mynavi.jp/article/20091025-a006/)直讀具名列12位活動舞台成員，記錄雨天延遲30分鐘、三曲、「ムチャぶり指令」環節和握手會。名單只作一個共享2009 topic，無個人粉絲互動推論。
- [CDJournal同期報道](https://www.cdjournal.com/news/-/26992)及[WEBザテレビジョン同期報道](https://thetv.jp/news/detail/10198/)描述演出、《ネ申テレビ シーズン3》節目環節，並分別報稱8,000或約8,000人；既有スポニチ亦報8,000。全屬媒體估值，無主辦方方法／正式人數，亦無票務或個人入場證據。
- 新增3來源／2主張，更新既有團體事件1筆，新增12名2009共享成員topic；不增團體事件／身份／人年／日期事實。覆蓋參考達標490／低於參考線499；H312 research-only。詳見[H312](docs/research/akb-2009-river-yomiuriland-member-and-media-route-h312.md)。

`;
  return section + text;
});

const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.research_validation_passed = 314;
summary.research_validation_failed = 0;
summary.research_validation_note = '314/314 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.latest_research_batch = 'H312';
summary.latest_batch = 'H312';
summary.latest_research_batch_note = 'H312: three contemporaneous reports enrich the existing 2009 Yomiuri Land RIVER event, identify twelve shared public-work members and describe a rain delay, three-song stage, TV segment and handshake event. Around 8,000 remains a press estimate with no official count method.';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_research_batch_counts = { sources: 3, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 12, member_years_added: 0, identities_added: 0 };
summary.member_year_coverage = { ...summary.member_year_coverage, latest_batch_member_event_rows: 12, latest_batch_sources_added: 3, latest_batch_claims_added: 2, latest_batch_group_events_added: 0, source_member_event_candidate_rows: 3969, member_years_meeting_assigned_topic_target: 490, member_years_below_assigned_topic_target: 499 };
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(`H312 handoff synced; backups: ${backupDir}`);
