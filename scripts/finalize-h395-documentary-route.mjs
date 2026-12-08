import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
need(summary.latest_research_batch === 'H395' && summary.sources === 1545 && summary.claims === 1578
  && summary.group_event_research_rows === 1156 && summary.member_event_candidates === 4191
  && summary.member_date_evidence_facts === 2727 && summary.history_matrix_rows === 383
  && summary.history_matrix_checks === 382 && summary.history_matrix_gaps === 365
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null
  && matrix.counts.fully_verified_contracts === 0,
  'H395 corpus, matrix, or unknown-denominator totals do not reconcile.');
need(validation.passed === 401 && validation.failed === 0
  && validation.scope.includes('not simulation tests or browser playthrough'),
  'The approved H395 research validator must pass 401/401 before finalization.');

summary.research_validation_passed = 401;
summary.research_validation_failed = 0;
summary.research_validation_run_at = '2026-11-16';
summary.research_validation_note = '401/401 PASS after H395; research-data and frozen-0.11 integrity only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 401, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.latest_batch_sources_added = 5; summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_candidates_added = 15; summary.latest_batch_member_years_added = 0;
summary.latest_batch_date_presence_facts_added = 15; summary.latest_batch_date_evidence_facts_added = 15;
summary.latest_batch_date_evidence_rows_added = 15; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 5, claims: 5, group_events_added: 1, group_events_updated: 1,
  member_event_candidates_added: 15, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 15, date_evidence_rows_added: 15, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const heading = '### H395｜「DOCUMENTARY of AKB48」NHK特集、先行上映與首映日轉播（2026-11-16）';
const compact = '- [x] H395新增S1543–S1547／C1574–C1578，1筆group event、15筆具名成員共享2011公開工作topic及15筆日期presence，另更新H394。宣傳單與ORICON索引列2011-01-08 24:00 NHK総合時段（民用時間為1月9日），as-run仍unknown；官方公告安排1月20–21日先行上映及1月22日首映問候／部分影院轉播，映画.com同日報道電影在91銀幕上映、問候轉播至52家影院，並列15位成員於六本木出席。15人只計首映問候共同工作，不是電影鏡頭cast。官方DVD分別為5,040日圓兩碟版與12,600日圓官方店限定四碟版；4月22日日期由官方片目支持。總庫1,545來源／1,578主張／1,156群體記錄／4,191成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,727日期證據；矩陣383列／382 checks／365 gap／16 partial／2 reference-only／0 full；指定研究validator **401/401 PASS**。research-only；runtime／舊存檔／replay／凍結v0.11不變。見[H395研究稿](docs/research/akb-2011-documentary-nhk-premiere-relays-and-dvd-access-h395.md)。';
const staleH394 = '1月22日上映是公告計劃，不是本批as-run確認。';
const correctedH394 = 'H394當時只有上映公告；H395補入映画.com同日報道，稱電影於1月22日在91個銀幕上映，仍非逐影院清單或觀眾統計。';
const oldTodo = '- [ ] H395：檢視2011年既有事件索引，挑一項未重複、能呈現不同生活條件下接觸／錯過／延後回看路線的官方或同期題材；史實與後續實際結果分開，敏感事件保留跳過及非遊戲化處理。';
const nextTodo = '- [ ] H396：沿2011年事件索引續找一個與紀錄片上映不同類型、可呈現地域／生活階段／工作時間差異的有來源題材；如果只是相同上映／轉播故事就不重複建項，來源不足則保留unknown。';
const h395Progress = `${heading}\n- **已完成**：新增NHK節目表、影院先行上映與首映日活動證據；將預定計劃與同日實際報道分開，為15名被報道出席問候的成員建立同一項2011共享topic及精確日期presence。H395修正H394上映證據的來源歸因：實際上映來自映画.com同日報道，不來自DVD公告。\n- **證據／測試**：資料庫新增5來源／5主張、1筆group record及15個member-event候選／15日期presence；總數1,545／1,578／1,156／4,191，身份421、人年1,011（全分母unknown）、日期2,727；矩陣383／382／365 gap。指定研究驗證器 node scripts/validate-r15-research.mjs：401 PASS、0 FAIL；不是遊戲實玩或runtime測試。\n- **未完成／缺漏**：NHK as-run、各地電視接收、完整影院清單、實際轉播場次細節、票務／觀眾總數和玩家實際接觸仍unknown；runtime狀態gap。\n- **風險／待決策**：電影上映91銀幕、首映問候52家轉播及15人出席均標示為映画.com同期報道；不可外推為全國每間影院，亦不可把問候名單當電影cast。\n- **下一步**：查找一個與紀錄片上映不同類型的2011題材，沿地域、人生階段、工作時間及延後接觸條件拓展；若無新證據，保留缺口。\n`;

for (const file of ['CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'TASKS.md']) {
  let text = read(file);
  text = text.replaceAll(staleH394, correctedH394);
  text = text.replaceAll(oldTodo, nextTodo);
  if (!text.includes(heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Cannot locate title in ${file}.`);
    text = `${lines[0]}\n\n${heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  write(file, text);
}

let progress = read('PROGRESS.md');
progress = progress.replaceAll(staleH394, correctedH394).replaceAll(oldTodo, '- [x] H395已完成：NHK時段、先行上映、首映日影院轉播、同日上映報道及15名共同出席者已依來源層級入庫；未實作runtime。');
if (!progress.includes(heading)) {
  const lines = progress.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), 'Cannot locate PROGRESS.md title.');
  progress = `${lines[0]}\n\n${h395Progress}${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace('H395檢視2011索引，選取未重複的官方／同期事件，按有來源的地域、工作／學業時間和可延後接觸分支繼續擴寫。', 'H396檢視2011年不同於紀錄片上映的來源題材，拓展地域、人生階段、工作時間及延後接觸分支。');
write('PROGRESS.md', progress);

let debug = read('DEBUG_HANDOFF.md');
const currentStart = debug.indexOf('## Current checkpoint — after H394');
const olderStart = debug.indexOf('## Current checkpoint — after H376');
need(currentStart >= 0 && olderStart > currentStart, 'Cannot locate active DEBUG_HANDOFF checkpoint boundaries.');
const checkpoint = `## Current checkpoint — after H395\n- H395 adds the 2011-01-08 24:00 NHK General schedule listing for 「1ミリ先の未来」, official Jan 20–21 advance-screening / Jan 22 opening-greeting / partial-relay plans, and Eiga.com same-day coverage of the 91-screen release, 52-theater greeting relay and fifteen people present at Roppongi.\n- The fifteen are greeting attendees, not film-scene cast. Their shared 2011 work topics and Jan 22 point-presence facts are indexed. The later DVD route uses the official Feb 19 two-edition notice and the existing official discography S120 for Apr 22.\n- Added 5 sources / 5 claims / 1 group record / 15 member candidates / 15 point-presence facts / 1 matrix row; 0 identities and 0 new member-years. Totals: 1,545 sources / 1,578 claims / 1,156 group records / 4,191 member candidates; 421 identities / 1,011 known member-year rows (full denominator unknown) / 2,727 date facts. Matrix 383 rows / 382 checks / 365 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 401 passed, 0 failed. Research-data integrity and frozen-v0.11 checks only; not gameplay, ticketing or browser validation. Runtime, saves, replay and frozen v0.11 remain unchanged.\n- Next H396: find a distinct 2011 topic beyond the documentary screening/relay route; use access and life-condition evidence, not duplicate the same event.\n\n`;
debug = `${debug.slice(0, currentStart)}${checkpoint}${debug.slice(olderStart)}`;
write('DEBUG_HANDOFF.md', debug);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `## H395｜「DOCUMENTARY of AKB48」NHK節目、首映問候與影院轉播（S1543–S1547／C1574–C1578）\n- [宣傳單PDF](https://eiga-chirashi.jp/110126/110126000028.pdf)直讀：列NHK総合2011-01-08 24:00；午夜後的民用日期是1月9日，尚非as-run證明。\n- [ORICON／ニホンモニター電視索引](https://www.oricon.co.jp/prof/385015/tv/p/46/)列2011-01-08 NHK 24:00–24:45；是檔案排程，不是播出紀錄。\n- [AKB48官方公告2011-01-09](https://www.akb48.co.jp/news/detailpage/5127)直讀：列1月20–21日部分影院先行上映、1月22日六本木首映問候及部分影院轉播，並安排部分影院同時轉播Request Hour；只有計劃，無全影院清單／票務結果。\n- [映画.com同日報道](https://eiga.com/news/20110122/2/)直讀：報道1月22日91銀幕上映、52家影院轉播問候及15名成員在六本木出席；媒體報道不等於票房、觀眾數或逐院日誌。15名成員僅按一項共同公開工作題材及單日presence計。\n- [AKB48官方DVD公告](https://www.akb48.co.jp/news/detailpage/5043)與既有[官方片目S120](https://www.akb48.co.jp/about/discography/?category=1)支持兩個DVD版本及2011-04-22商品日期；不證當地庫存或玩家購買。\n- 新增5來源／5主張、1群體事件、15 member-event候選、15日期presence及H395矩陣列；更新H394上映證據歸因。指定validator 401/401 PASS，research-only。詳見[H395研究稿](docs/research/akb-2011-documentary-nhk-premiere-relays-and-dvd-access-h395.md)。\n\n`;
if (!inventory.includes('## H395｜')) inventory = inventory.replace(/^# R15 Source Inventory\s*\n/, (title) => `${title}\n${inventoryBlock}`);
write('SOURCE_INVENTORY.md', inventory);

let h394Report = read('docs/research/akb-2010-first-documentary-trailer-photo-diary-and-presale-h394.md');
const insertion = '## 玩家遭遇草稿（尚未接入遊戲）';
const correction = 'H395後續核對補上電影公開結果：映画.com於2011-01-22同日報道稱本片在91個銀幕公開。故本報告中「預定上映」是H394當時可確認的狀態；現有媒體來源支持上映日及銀幕數口徑，但仍沒有逐影院場次／觀眾資料。官方2011-02-19 DVD公告只支持商品版本與價格，不能作為1月上映完成的證明。\n\n';
if (!h394Report.includes(correction)) {
  need(h394Report.includes(insertion), 'Cannot locate H394 report player-story section for the evidence correction.');
  h394Report = h394Report.replace(insertion, `${correction}${insertion}`);
}
write('docs/research/akb-2010-first-documentary-trailer-photo-diary-and-presale-h394.md', h394Report);

let applyScript = read('scripts/apply-h395-documentary-tv-route.mjs');
applyScript = applyScript.replace('The page retrospectively confirms the film’s announced Japanese opening but is not a theater-by-theater attendance report or a direct NHK as-run log.', 'This page supports the DVD editions and prices; it does not confirm the film’s theatrical opening or NHK as-run status.');
applyScript = applyScript.replace('claim: \'AKB48官方於2011-02-19回顧表示「DOCUMENTARY of AKB48 to be continued」已於2011-01-22起在日本全國上映。此後出官方售後通知可核實日本全國上映公告成為既成發布，但不代表每家影院實際開畫、持續放映或有個別觀眾。\'', 'claim: \'H394官方預售公告把「DOCUMENTARY of AKB48 to be continued」列為預定2011-01-22日本全國上映；本批的DVD公告與現行片目不能單獨證明上映完成，故先維持「公告預定」狀態，待同期上映報道另行核對。\'');
applyScript = applyScript.replace('source_ids: [sourceIds[2]], event_date: \'2011-01-22\', known_since: \'2011-02-19\',', 'source_ids: [\'AKB15-S1542\'], event_date: \'2011-01-22\', known_since: \'2010-11-24\',');
applyScript = applyScript.replace('official_retrospective_confirms_japan_nationwide_release_from_2011-01-22;_venue_level_outcomes_unknown', 'advance_release_announcement_only;_completion_unverified_in_this_initial_import');
applyScript = applyScript.replace('filmEvent.planned_release.status = \'Official AKB48 notice published 2011-02-19 retrospectively confirms release nationwide from 2011-01-22; individual cinema sessions, attendance and non-Japanese exhibition remain unknown.\';', 'filmEvent.planned_release.status = \'H394 official notice announced a 2011-01-22 Japan release; this initial H395 import does not yet assert that the release occurred.\';');
applyScript = applyScript.replace('H395 adds a later official confirmation that the film opened nationwide in Japan from 2011-01-22; this does not establish individual cinemas or audience attendance.', 'H395 initial import retains the announced 2011-01-22 date; a later same-day report is required before recording completed release.');
applyScript = applyScript.replace('A later 2011-02-19 official notice retrospectively confirms the film was released nationwide in Japan from 1/22; venue-by-venue showings and attendance remain unknown.', 'H394 had announced a 1/22 Japan release; this initial H395 import does not assert an as-run result.');
applyScript = applyScript.replace('the opening is now retrospectively confirmed by an official 2011-02-19 notice, while individual venue showings remain unknown', 'the opening remains announcement-only until a contemporaneous outcome source is ingested');
applyScript = applyScript.replace('H395 adds the scheduled NHK General companion documentary 「1ミリ先の未来」 and the official DVD catch-up route; actual NHK as-run and viewing remain unknown. It also refines H394: an official 2011-02-19 notice retrospectively confirms the main documentary opened nationwide in Japan from 2011-01-22.', 'H395 initial import adds the scheduled NHK General companion documentary 「1ミリ先の未来」 and the official DVD catch-up route; actual NHK as-run, theatrical opening outcome and viewing remain unknown pending outcome evidence.');
applyScript = applyScript.replace('H395 adds three new sources, three claims and one group-only companion-TV/home-video route; it also refines H394 with a later official release confirmation. Existing official discography source S120 is reused. It adds no member candidate, identity, member-year or date-presence row.', 'H395 initial import adds three sources, three claims and one group-only companion-TV/home-video route. H394’s theatrical release remains announcement-only at this checkpoint; the later premiere refinement adds same-day outcome evidence and shared member work. Existing official discography source S120 is reused.');
write('scripts/apply-h395-documentary-tv-route.mjs', applyScript);

console.log(JSON.stringify({ batch: 'H395', compactRecords: 5, checkpoint: 'H395',
  sources: summary.sources, claims: summary.claims, events: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, dateFacts: summary.member_date_evidence_facts,
  matrix: matrix.counts, validator: '401/401 PASS', runtimeChanged: false }, null, 2));
