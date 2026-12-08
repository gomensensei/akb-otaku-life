import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
need(summary.latest_research_batch === 'H392' && summary.sources === 1535 && summary.claims === 1568
  && summary.group_event_research_rows === 1153 && summary.member_event_candidates === 4176
  && summary.member_date_evidence_facts === 2712 && summary.history_matrix_rows === 380
  && summary.history_matrix_checks === 379 && summary.history_matrix_gaps === 362
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null
  && matrix.counts.fully_verified_contracts === 0,
  'H392 corpus, matrix, or unknown-denominator totals do not reconcile.');
need(validation.passed === 398 && validation.failed === 0
  && validation.scope.includes('not simulation tests or browser playthrough'),
  'The approved H392 research validator must pass 398/398 before finalization.');
summary.research_validation_passed = 398;
summary.research_validation_failed = 0;
summary.research_validation_run_at = '2026-11-16';
summary.research_validation_note = '398/398 PASS after H392; research-data and frozen-0.11 integrity only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 398, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.latest_research_batch_counts = { sources: 3, claims: 3, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 4, member_event_candidates_updated: 0, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 6, date_evidence_rows_added: 6, matrix_rows_added: 1 };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const heading = '### H392｜AKB歌劇團「∞・Infinity」：Wキャスト排期、公開ゲネプロ與一名觀眾的場次記憶（2026-11-16）';
const compact = '- [x] H392新增S1535–S1537／C1566–C1568、1筆演出期群體記錄、4位具名主演共享2009題材、6筆精確日期presence及1列矩陣。官方公告列14個Wキャスト場次、シアターGロッソ、指定席5,500日圓與售票窗口；チケットぴあ記錄10月29日公開ゲネプロ與記者會四名主演；一位觀眾記錄11月7日B組午場與自己首次到Gロッソ。預定、同期報道、個人飯證言分開；不推所有場次完成、票務結果或普遍評價。新增0身份／人年，完整人年分母unknown。總庫1,535來源／1,568主張／1,153群體研究記錄／4,176成員候選；421身份／1,011已知來源人年／2,712日期證據；矩陣380列／379 checks／362 gap／16 partial／2 reference-only／0 full；指定validator **398/398 PASS**。research-only；runtime／存檔／replay／凍結v0.11不變。見[H392研究稿](docs/research/akb-2009-kagekidan-infinity-wcast-audience-access-h392.md)。';
const staleTodo = '- [ ] H392：繼續拓展2009年前後具體作品／媒體／地域接觸／成員共同工作來源；先查來源是否為新題材或既有活動細節，再決定新增記錄、共用成員題材或保留缺口。';
const nextTodo = '- [ ] H393：沿2009年尚未重複的地方生活圈、作品／選拔、廣播／電視接觸或成員共同工作查找新來源；優先選一個連起實際工作、日期／地域可及與玩家錯過／晚入坑分支的題材，來源不足就保留缺口。';

const report = [
  '# H392｜AKB歌劇團「∞・Infinity」：Wキャスト日程、公開ゲネプロ與觀眾初訪記憶',
  '',
  '## 官方公布的演出與購票窗口',
  '',
  'AKB48 Official Blog於2009年10月5日12:00公布《AKB歌劇團「∞・Infinity」》，稱為AKB48初次音樂劇。公告排期為2009年10月30日至11月8日，場地シアターGロッソ、全席指定5,500日圓；平日18:30，週末／假日13:30與18:00，11月8日只有午場。四位主演分成兩組Wキャスト，官方逐場列出組別與時間。ぴあ先行為10月6日至9日，ローソン與e+先行為10月6日至7日，一般發售日為10月11日。特別生写真只列為預定來場特典，沒有核實實際派發。[AKB48 Official Blog原公告](https://ameblo.jp/akihabara48/entry-10357901137.html)',
  '',
  '| 日期 | 時間 | 主演組 |',
  '| --- | --- | --- |',
  '| 10月30日 | 18:30 | 宮澤佐江・柏木由紀 |',
  '| 10月31日 | 13:30／18:00 | 秋元才加・高橋みなみ／宮澤佐江・柏木由紀 |',
  '| 11月1日 | 13:30／18:00 | 宮澤佐江・柏木由紀／秋元才加・高橋みなみ |',
  '| 11月2日 | 18:30 | 宮澤佐江・柏木由紀 |',
  '| 11月3日 | 13:30／18:00 | 秋元才加・高橋みなみ／宮澤佐江・柏木由紀 |',
  '| 11月4日 | 18:30 | 秋元才加・高橋みなみ |',
  '| 11月5日 | 18:30 | 宮澤佐江・柏木由紀 |',
  '| 11月6日 | 18:30 | 秋元才加・高橋みなみ |',
  '| 11月7日 | 13:30／18:00 | 宮澤佐江・柏木由紀／秋元才加・高橋みなみ |',
  '| 11月8日 | 13:30 | 秋元才加・高橋みなみ |',
  '',
  '官方公告的逐場表與チケットぴあ所說的「全14公演」互相吻合；14是演出總排程，不是逐場完成證明。公告沒有票券庫存、申請人數、中籤率、購票結果或交通成本。',
  '',
  '## 同期媒體記錄與一位觀眾的記憶',
  '',
  'チケットぴあ於10月30日刊出的同期報道稱前一日舉行公開ゲネプロ與記者會，點名秋元才加、高橋みなみ、宮澤佐江、柏木由紀及広井王子出席；報道說音樂劇由AKB劇場公演曲目選曲後重新構成。這能支持四位主演在10月29日的公開預演／記者會工作，不等於完整逐場日誌。[チケットぴあ同期報道](https://ticket-news.pia.jp/pia/news.do?newsCd=200910300004)',
  '',
  '一位觀眾在2009年11月7日23:31發表觀劇記錄，稱自己看了宮澤佐江・柏木由紀組當日下午的千秋樂，並說那是自己第一次到シアターGロッソ。這是該作者的場地初訪與個人觀感，並沒有說是第一次參加AKB48活動；文中的演技與作品評價不代表所有粉絲。[觀眾個人觀劇記錄](https://kittens.hateblo.jp/entry/20091107/1257604267)',
  '',
  '因此事件表以同一齣音樂劇保存官方排期、10月29日公開預演報道、11月7日一名觀眾的午場記錄。四位主演各新增一項共享2009題材；四人各有10月29日日期presence，宮澤佐江與柏木由紀另有11月7日單一觀眾來源支持的日期presence。其餘十位官方公布演員保留在團體公告cast，不推定其出席10月29日或11月7日。',
  '',
  '## 可玩遭遇草案（research-only，未接runtime）',
  '',
  '角色從可接觸的公告得知一齣音樂劇準備開演，想看的主演組只在指定日子出演。有的場次是平日夜晚，有的是週末；另一組的日期也未必配合。玩家可申請先行預約、等一般發售、改選另一組、把資金留給家庭或交通、暫時略過，或到後來讀到觀演者感想才發現AKB成員曾在劇場以外的場地演戲。中學生、輪班員工、照顧家人者、東京以外居民、只看劇場公演的老飯，都能面對同一日期表而做不同決定。',
  '',
  '這些角色、收入、休假與家庭安排均屬遊戲假設／虛構玩家處境，不是2009觀眾群統計。票價有來源；抽選機率、庫存、入場結果與交通費均未知。不得寫成申請必勝、購票必入場或必定追到喜歡的主演；允許不參加、錯過、改期、改選、只聽聞或日後才認識作品。',
  '',
  '## 入庫、驗收與缺口',
  '',
  '- 新增3來源、3主張、1筆群體演出期記錄、4筆具名主演共用題材及6筆精確日期presence；新增0身份、0人年。',
  '- H392已加入`config/qa/history-interaction-matrix.json`，runtime狀態仍是`gap`；事件仍research-only。',
  '- 總庫1,535來源／1,568主張／1,153群體研究記錄／4,176成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,712日期證據；矩陣380列／379 checks／362 gap／16 partial／2 reference-only／0 full。',
  '- 指定驗證器`node scripts/validate-r15-research.mjs`：**398 passed、0 failed**。只驗研究資料與凍結v0.11，不是遊戲測試、瀏覽器實玩或票務機率驗收。',
  '- 14場逐場完成情況、完整cast、各票種庫存／申請數／抽選結果、觀眾總數、特典派發及各地玩家如何得知仍unknown。Runtime、舊存檔、replay與凍結v0.11不變。',
].join('\n');
write('docs/research/akb-2009-kagekidan-infinity-wcast-audience-access-h392.md', `${report}\n`);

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
  const section = `${heading}\n- **已完成**：官方演出／票價公告、同期公開ゲネプロ報道與一位觀眾觀劇記錄已交叉整理；新增3來源、3主張、1群體演出期記錄、4位具名主演共用topic、6個日期presence及H392驗收列。\n- **證據／測試**：官方公告列14場Wキャスト排期、シアターGロッソ、指定席5,500日圓及售票窗口；チケットぴあ記錄10月29日四位主演出席公開預演／記者會；一篇11月7日同日網誌記午場B組與作者首次到Gロッソ。指定研究驗證器：398 passed、0 failed；只驗資料一致性與凍結v0.11。\n- **未完成／缺漏**：逐場完成情況、完整cast、票券庫存／申請數／抽選結果、觀眾總數、特典派發與各地消息途徑均unknown。新資料仍research-only，沒有可玩runtime驗收。\n- **風險／待決策**：一位觀眾的評價只代表作者；不轉成普遍飯圈反應，不推玩家一定買票或成功入場。無需負責人決策。\n- **下一步**：依H393待辦找一個新的2009地方生活圈／作品／媒體接觸題材，連起現實時間與玩家可略過／錯過／晚入坑分支，資料不足就保留缺口。\n`;
  progress = `${lines[0]}\n\n${section}${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(staleTodo, nextTodo);
if (!progress.includes(nextTodo)) progress = `${progress.trimEnd()}\n${nextTodo}\n`;
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `## H392｜AKB歌劇團「∞・Infinity」Wキャスト排期與觀眾場次記憶（S1535–S1537／C1566–C1568）\n- [AKB48 Official Blog 2009-10-05公告](https://ameblo.jp/akihabara48/entry-10357901137.html)直讀：初次音樂劇、四位Wキャスト主演、十位其他具名演員、14個分組日期／時間、シアターGロッソ、指定席5,500日圓、先行與一般售票日；為預告公告，未證實票務結果與逐場完成。\n- [チケットぴあ同期報道](https://ticket-news.pia.jp/pia/news.do?newsCd=200910300004)直讀：報道2009-10-29公開ゲネプロ及記者會，點名四位主演；作品重構劇場公演曲目，列演出全14公演，非逐場完成日誌。\n- [一位觀眾2009-11-07觀劇記錄](https://kittens.hateblo.jp/entry/20091107/1257604267)直讀：作者稱看宮澤佐江・柏木由紀午場千秋樂及首次到G-Rosso；只代表該作者，不代表首次AKB活動或普遍觀感。\n- 新增1群體演出期記錄、4位主演共用topic與6個日期presence；0身份／人年。指定validator 398/398 PASS，research-only。詳見[H392研究稿](docs/research/akb-2009-kagekidan-infinity-wcast-audience-access-h392.md)。\n\n`;
if (!inventory.includes('## H392｜')) inventory = inventory.replace(/^# R15 Source Inventory\s*\n/, (title) => `${title}\n${inventoryBlock}`);
write('SOURCE_INVENTORY.md', inventory);

let debug = read('DEBUG_HANDOFF.md');
const currentStart = debug.indexOf('## Current checkpoint — after H391');
const olderStart = debug.indexOf('## Current checkpoint — after H376');
const checkpoint = `## Current checkpoint — after H392\n- H392 adds three directly opened layers around AKB48’s first musical 「∞・Infinity」: the 2009-10-05 official notice and 14-slot W-cast schedule; Ticket Pia’s report of the 2009-10-29 public rehearsal/press conference attended by four named leads; and one attendee’s 2009-11-07 matinee account.\n- The official notice lists a 5,500-yen reserved-seat face price and sale windows, not inventory, applications, odds or buyer results. The fan source describes one person’s venue-specific first visit, not their first AKB event or a universal opinion. Four leads receive one shared 2009 topic; six exact-date facts have point scope only.\n- Added 3 sources / 3 claims / 1 group record / 4 member-topic candidates / 6 date-presence facts / 1 matrix row; 0 identities and 0 member-years. Counts: 1,535 sources / 1,568 claims / 1,153 group records / 4,176 member candidates; 421 identities / 1,011 known member-year rows (full denominator unknown) / 2,712 date facts. Matrix 380 rows / 379 checks / 362 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 398 passed, 0 failed. Research-data integrity and frozen-v0.11 checks only; not gameplay. Runtime, old saves, replay and frozen v0.11 remain unchanged.\n- Next H393: find one distinct 2009 regional-life, media, broadcast or member-shared-work source that informs access and missed/delayed player branches; keep gaps explicit.\n\n`;
if (!debug.includes('## Current checkpoint — after H392')) {
  need(currentStart >= 0 && olderStart > currentStart, 'Cannot locate the active DEBUG_HANDOFF checkpoint boundaries.');
  debug = `${debug.slice(0, currentStart)}${checkpoint}${debug.slice(olderStart)}`;
  write('DEBUG_HANDOFF.md', debug);
}

console.log(JSON.stringify({ batch: 'H392', validator: '398/398 PASS', corpus: {
  sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, identities: summary.unique_member_identity_records,
  knownMemberYears: summary.known_verified_member_year_records, memberYearDenominator: summary.verified_member_year_denominator,
  dateFacts: summary.member_date_evidence_facts, matrix: matrix.counts,
}, runtimeChanged: false, report: 'docs/research/akb-2009-kagekidan-infinity-wcast-audience-access-h392.md', next: 'H393 new 2009 access/work topic' }, null, 2));
