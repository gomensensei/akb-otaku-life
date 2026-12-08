import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
need(summary.latest_research_batch === 'H393' && summary.sources === 1537 && summary.claims === 1570
  && summary.group_event_research_rows === 1154 && summary.member_event_candidates === 4176
  && summary.member_date_evidence_facts === 2712 && summary.history_matrix_rows === 381
  && summary.history_matrix_checks === 380 && summary.history_matrix_gaps === 363
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null
  && matrix.counts.fully_verified_contracts === 0,
  'H393 corpus, matrix, or unknown-denominator totals do not reconcile.');
need(validation.passed === 399 && validation.failed === 0
  && validation.scope.includes('not simulation tests or browser playthrough'),
  'The approved H393 research validator must pass 399/399 before finalization.');
summary.research_validation_passed = 399; summary.research_validation_failed = 0;
summary.research_validation_run_at = '2026-11-16';
summary.research_validation_note = '399/399 PASS after H393; research-data and frozen-0.11 integrity only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 399, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.latest_research_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 0, member_event_candidates_updated: 0, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const heading = '### H393｜YouTube「AKB48公式チャンネル！」開設：過去PVへの後來接觸路線（2026-11-16）';
const compact = '- [x] H393新增S1538–S1539／C1569–C1570、1筆群體數碼分發事件及1列矩陣；AKB48官方於2010-09-10宣布YouTube公式頻道與全球官方發布意圖，列「大声ダイヤモンド」「涙サプライズ！」「RIVER」「ポニーテールとシュシュ」等PV；INTERNET Watch同期報道當時有16條宣傳影片。免費訂閱只指更新電郵，實際影片費用／地域串流、玩家觀看及入坑轉化均unknown。新增0成員候選／身份／人年／日期presence。總庫1,537來源／1,570主張／1,154群體研究記錄／4,176成員候選；421身份／1,011已知來源人年（分母unknown）／2,712日期證據；矩陣381列／380 checks／363 gap／16 partial／2 reference-only／0 full；指定validator **399/399 PASS**。research-only；runtime／存檔／replay／凍結v0.11不變。見[H393研究稿](docs/research/akb-2010-youtube-official-channel-and-late-entry-h393.md)。';
const staleTodo = '- [ ] H393：沿2009年尚未重複的地方生活圈、作品／選拔、廣播／電視接觸或成員共同工作查找新來源；優先選一個連起實際工作、日期／地域可及與玩家錯過／晚入坑分支的題材，來源不足就保留缺口。';
const nextTodo = '- [ ] H394：繼續查一條不重複的2010年成員公開工作、地方媒體／活動或晚入坑接觸路線；先比對既有事件與來源，按有名單／無名單分流，只為來源支持的個人參與建成員題材。';

const report = [
  '# H393｜YouTube「AKB48公式チャンネル！」開設：從舊PV建立後來接觸路線',
  '',
  '## 2010年官方影片入口',
  '',
  'AKB48官方新聞於2010年9月10日宣布開設YouTube「AKB48公式チャンネル！」。公告以日本及亞洲粉絲為明示受眾，表示希望透過「世界中」的官方發布讓AKB48更接近觀眾；這是官方發布意圖，不是每個國家都可成功播放的技術測試。官方列出當時發布的高畫質PV例子，包括「大声ダイヤモンド」「涙サプライズ！」「RIVER」及「ポニーテールとシュシュ」，並把DVD特典影片與原創成員內容寫作將陸續推出的後續計劃。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5376)',
  '',
  '公告說免費登記頻道可用電郵接收更新通知；這句只確認更新通知登記的費用，不能延伸為所有影片播放一概免費、沒有地區限制或不需網絡／裝置。',
  '',
  '《INTERNET Watch》於同日18:50報道頻道成立，並稱當時已公開16條宣傳影片；它把DVD特典及原創內容也寫成之後陸續推出的計劃。報道列出的歓迎留言只是幾個頁面留言例子，並非粉絲調查、全地域反應或觀看轉換率。[INTERNET Watch同期報道](https://internet.watch.impress.co.jp/docs/news/392999.html)',
  '',
  '## 能轉成甚麼玩家路線',
  '',
  '這個入口可以把2008–2010年間已發行的曲目帶到後來的新飯面前：角色可能先在電視、朋友播放或唱片店聽過一首歌，隔年才看到官方PV；海外或遠方角色也可能因官方聲稱面向世界發布而開始尋找，但是否能觀看取決於當時可用的裝置、網絡、地區播放條件、時間與興趣。這些個人路線是遊戲假設，不是已找到的玩家目擊樣本。',
  '',
  '玩家可以觀看一首、把連結傳給朋友、先收藏待有設備／空閒時再看、只讀到消息、遇到連線／地域障礙而放棄，或看完仍不是粉絲。新舊飯可對同一支舊PV有不同記憶；不把PV觀看、註冊、留言或點擊設為必然入坑，也不從歌曲錄音／PV推出某成員的個別出席或個人工作。',
  '',
  '## 入庫、驗收與缺口',
  '',
  '- 新增2來源、2主張、1筆group-only官方頻道事件及H393矩陣列；具名成員候選、人年、identity與日期presence均為0，因來源沒有提供個人出演名單。',
  '- 官方的全球發布是意圖；INTERNET Watch的16條是同日報道所見初始影片數。不同國家的實際播放、個別觀眾、播放費用／限制、裝置與連線、後續上架日期及粉絲轉化均unknown。',
  '- 總庫1,537來源／1,570主張／1,154群體研究記錄／4,176成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,712日期證據；矩陣381列／380 checks／363 gap／16 partial／2 reference-only／0 full。',
  '- 指定驗證器`node scripts/validate-r15-research.mjs`：**399 passed、0 failed**。只驗研究資料與凍結v0.11，不是遊戲測試、瀏覽器實玩或地區串流驗收。',
  '- H393仍research-only；沒有改動runtime、舊存檔、replay或凍結v0.11。',
].join('\n');
write('docs/research/akb-2010-youtube-official-channel-and-late-entry-h393.md', `${report}\n`);

for (const file of ['CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'TASKS.md']) {
  let text = read(file);
  if (!text.includes(heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Cannot locate document title in ${file}.`);
    text = `${lines[0]}\n\n${heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace(staleTodo, nextTodo);
  if (!text.includes(nextTodo)) text = `${text.trimEnd()}\n${nextTodo}\n`;
  write(file, text);
}

let progress = read('PROGRESS.md');
if (!progress.includes(heading)) {
  const lines = progress.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), 'Cannot locate PROGRESS.md title.');
  const section = `${heading}\n- **已完成**：查證AKB48官方YouTube頻道開設、官方列出的舊曲PV與更新內容計劃，並以INTERNET Watch同期報道交叉確認初始16支宣傳影片；新增2來源、2主張、1群體事件及H393矩陣列。\n- **證據／測試**：官方公告日期2010-09-10，明示全球發布意圖與免費更新通知訂閱；同期報道確認當時16支宣傳影片。指定研究驗證器：399 passed、0 failed；只驗資料一致性及凍結v0.11。\n- **未完成／缺漏**：各地實際串流、播放費用／限制、後續逐片上架時間、裝置／網絡與玩家觀看均unknown；沒有具名演出名單，新增0成員列。事件仍research-only。\n- **風險／待決策**：全球發布意圖不可當成每地可播放或人人已看；免費訂閱只支持通知登記，不能替所有影片推出免費播放結論。無需負責人決策。\n- **下一步**：依H394待辦查一個不重複的2010成員工作、地方媒體／活動或晚入坑路線，並按來源名單決定是否建成員題材。\n`;
  progress = `${lines[0]}\n\n${section}${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(staleTodo, nextTodo);
if (!progress.includes(nextTodo)) progress = `${progress.trimEnd()}\n${nextTodo}\n`;
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `## H393｜YouTube「AKB48公式チャンネル！」與舊PV回看入口（S1538–S1539／C1569–C1570）\n- [AKB48官方公告2010-09-10](https://www.akb48.co.jp/news/detailpage/5376)直讀：公式頻道開設、全球官方發布意圖、四首過往PV例子與未來內容計劃；免費只說更新通知登記，不證明各地播放。\n- [INTERNET Watch 2010-09-10 18:50同期報道](https://internet.watch.impress.co.jp/docs/news/392999.html)直讀：當時有16條宣傳影片；未來DVD特典／原創內容仍是計劃。若干歓迎留言不是粉絲調查。\n- 新增1筆group-only事件及H393矩陣列；0成員候選／identity／人年／日期presence。指定validator 399/399 PASS，research-only。詳見[H393研究稿](docs/research/akb-2010-youtube-official-channel-and-late-entry-h393.md)。\n\n`;
if (!inventory.includes('## H393｜')) inventory = inventory.replace(/^# R15 Source Inventory\s*\n/, (title) => `${title}\n${inventoryBlock}`);
write('SOURCE_INVENTORY.md', inventory);

let debug = read('DEBUG_HANDOFF.md');
const currentStart = debug.indexOf('## Current checkpoint — after H392');
const olderStart = debug.indexOf('## Current checkpoint — after H376');
const checkpoint = `## Current checkpoint — after H393\n- H393 records the 2010-09-10 AKB48 Official YouTube channel announcement and a same-day INTERNET Watch report of 16 initial promotional videos. The official page names earlier PV examples and states a worldwide-distribution aim; the media report describes selected user comments and future content plans.\n- Worldwide intent does not prove each country could play videos. The official free channel subscription statement covers email update notices only. Device, network, regional streaming, individual views and fan conversion remain unknown. No member cast or member-year rows were added.\n- Added 2 sources / 2 claims / 1 group-only event / 1 matrix row; 0 member candidates, identities, member-years or date-presence facts. Counts: 1,537 sources / 1,570 claims / 1,154 group records / 4,176 member candidates; 421 identities / 1,011 known member-year rows (full denominator unknown) / 2,712 date facts. Matrix 381 rows / 380 checks / 363 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 399 passed, 0 failed. Research-data integrity and frozen-v0.11 checks only; not gameplay or regional streaming validation. Runtime, old saves, replay and frozen v0.11 remain unchanged.\n- Next H394: continue with a nonduplicate 2010 regional-media/access or member public-work source, adding individual topics only when names and participation are supported.\n\n`;
if (!debug.includes('## Current checkpoint — after H393')) {
  need(currentStart >= 0 && olderStart > currentStart, 'Cannot locate the active DEBUG_HANDOFF checkpoint boundaries.');
  debug = `${debug.slice(0, currentStart)}${checkpoint}${debug.slice(olderStart)}`;
  write('DEBUG_HANDOFF.md', debug);
}

console.log(JSON.stringify({ batch: 'H393', validator: '399/399 PASS', corpus: {
  sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, identities: summary.unique_member_identity_records,
  knownMemberYears: summary.known_verified_member_year_records,
  memberYearDenominator: summary.verified_member_year_denominator,
  dateFacts: summary.member_date_evidence_facts, matrix: matrix.counts,
}, runtimeChanged: false, memberRowsAdded: 0,
report: 'docs/research/akb-2010-youtube-official-channel-and-late-entry-h393.md', next: 'H394 2010 distinct media/member source' }, null, 2));
