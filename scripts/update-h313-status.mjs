import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const backupDir = path.resolve(root, 'output/r15/backups/h313-status-before');
const relativeFiles = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','TASKS.md','PROGRESS.md','SOURCE_INVENTORY.md','output/r15-summary.json'];
mkdirSync(backupDir, { recursive: false });
for (const relative of relativeFiles) copyFileSync(path.resolve(root, relative), path.resolve(backupDir, relative.replaceAll('/', '__')));
const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const validation = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
if (validation.passed !== 315 || validation.failed !== 0 || summary.sources !== 1362 || summary.claims !== 1371 || summary.group_event_research_rows !== 1069 ||
    summary.member_event_candidates !== 3985 || summary.history_matrix_rows !== 302 || summary.history_matrix_checks !== 301 || summary.history_matrix_gaps !== 285 ||
    summary.member_year_coverage.known_verified_member_year_records !== 989 || summary.member_year_coverage.verified_member_year_denominator !== null) {
  throw new Error('H313 status sync requires the verified 315/315 baseline and synchronized corpus counts.');
}
const latest = '- **最新批次：H313；指定研究validator 315/315 PASS。**新增四份AKB48官方事前公告，整理《RIVER》全国握手會六站路線、各地整理券／開始／預定結束時間、首回製造盤附券、每券一組、交通住宿自費與整理券隨機等規則；四個場次預告共列16名不同成員，全部保留scheduled-only。官方索引雖有2009-12-13「全国握手会終了！」標題，本批未取得正文，不據此宣稱六站都已完成或判定實際名單。新增4來源／2主張／1團體預定事件／16預定成員候選；0已完成個人topic／人年／身份／日期履歷。總數1,362／1,371／1,069／3,985／989／2,586；完整人年分母unknown；matrix 302／301／285 gap／16 partial／1 reference／0 full；覆蓋參考490達標／499未達（非配額）。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H313稿](docs/research/akb-2009-river-national-handshake-tour-h313.md)。下一步：取回並核對12月「全国握手会終了！」及「大阪握手会」正文，再判斷能否把預定分支補成完成紀錄，避免重複建事件。';
const debugLatest = '- **H313 research-only；指定研究validator 315/315 PASS。**四份官方事前公告列《RIVER》六個地域站點、時間與共通票券／交通規則；四站預定名單合併為16名deduplicated scheduled-only候選，未計完成topic、人年、身份或日期。12月13日官方索引只見「全国握手会終了！」標題，正文尚未取回，不能證六站完成或最終cast。總數1,362／1,371／1,069／3,985；matrix 302／301／285 gap／16 partial／1 reference／0 full，完整人年分母unknown。runtime／存檔／replay／凍結0.11未改；見[H313稿](docs/research/akb-2009-river-national-handshake-tour-h313.md)。';
const progressLine = '- [x] H313（2026-11-15）：四份AKB48官方事前公告直讀《RIVER》全国握手會六站安排、各地預定時間、每券一組／當日公布分組、交通住宿自付等規則；四站名單去重為16名scheduled-only候選。官方12/13索引只見「全国握手会終了！」標題，內文未取回，故不稱六站已完成或成員已到場。新增4來源／2主張／1團體預定事件／16預定成員候選；0完成topic／人年／身份／日期。總數1,362／1,371／1,069／3,985／989／2,586；分母unknown；matrix 302／301／285 gap／16 partial／1 reference／0 full；指定validator 315/315 PASS。research-only，未改runtime／存檔／replay／凍結0.11。詳見[H313研究稿](docs/research/akb-2009-river-national-handshake-tour-h313.md)。';
const taskSection = `### 2009-11-07至12-13《RIVER》全国握手會六站路線（H313；S1360–S1363／C1370–C1371）

- [AKB48官方公告](https://www.akb48.co.jp/news/detailpage/6111)列広島、札幌、仙台、名古屋、大阪、福岡六個預定站點；[札幌詳細](https://www.akb48.co.jp/news/detailpage/6064)、[名古屋詳細](https://www.akb48.co.jp/news/detailpage/6015)及[11月24日仙台／三地時間更新](https://www.akb48.co.jp/news/detail.php?id=6037)提供場次時間與公告中的預定名單。規則包括初回製造分附券、一券選一組、當日公布分組、不准轉讓／轉售、交通住宿自費、整理券號碼隨機；不能推成可指定成員或保證入場。
- 四站的預定成員名單去重為16人，全部只記scheduled-only，不列完成個人topic、人年、實際出席或最終cast；大阪／福岡目前沒有具名 roster。官方2009-12-13索引標題「全国握手会終了！」正文本批未取回，不據標題確認六站完成。
- 新增4來源／2主張／1團體預定事件／16預定成員候選；0完成topic／人年／身份／日期履歷。總數1,362／1,371／1,069／3,985／989／2,586；完整分母unknown；matrix 302／301／285 gap／16 partial／1 reference／0 full；validator 315/315 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H313稿](docs/research/akb-2009-river-national-handshake-tour-h313.md)。

`;
async function edit(relative, transform) {
  const file = path.resolve(root, relative), before = readFileSync(file, 'utf8'), after = transform(before);
  if (after !== before) writeFileSync(file, after, 'utf8');
}
await edit('CODEX_HANDOFF.md', (text) => {
  const lines = text.split(/(?<=\n)/), index = lines.findIndex((line) => line.startsWith('- **最新批次：H312；'));
  if (index < 0) throw new Error('CODEX_HANDOFF H312 latest line missing');
  lines[index] = latest + '\n'; return lines.join('');
});
await edit('DEBUG_HANDOFF.md', (text) => {
  const lines = text.split(/(?<=\n)/), index = lines.findIndex((line) => line.startsWith('- **H312 research-only；'));
  if (index < 0) throw new Error('DEBUG_HANDOFF H312 latest line missing');
  lines[index] = debugLatest + '\n'; return lines.join('');
});
await edit('README.md', (text) => {
  const lines = text.split(/(?<=\n)/), statusIndex = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const indexLine = lines.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (statusIndex < 0 || indexLine < 0) throw new Error('README research status or index line missing');
  lines[statusIndex] = '> 研究狀態（2026-11-15）：R15累積1,362來源、1,371主張、1,069團體事件、3,985成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H239–H313涵蓋2005–2009早期活動、劇場、媒體及地域入口；H313補《RIVER》全國握手會六站規則與16名預定成員候選，但未證六站完成或實際出席。matrix 302列（301檢查／285 gap／16 partial／1 reference／0 full）；指定研究validator 315/315 PASS。新增材料均research-only，runtime／存檔／replay／凍結0.11未改。\n';
  lines[indexLine] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H313續查2005–2009成員名冊、劇場、媒體與地域入口；H311補富士急抽選及巡遊，H312補よみうりランド《RIVER》活動具名成員和跨媒體報道，H313整理《RIVER》六站全国握手會的公告規則及16名scheduled-only候選。未取回12月13日「全国握手会終了！」內文，未證六站完成或實際名單。累計1,362來源、1,371主張、1,069團體事件、3,985成員候選；989已核人年、2,586日期事實，完整人年分母unknown。History matrix 302列（301檢查／285 gap／16 partial／1 reference／0 full）；指定研究validator 315/315 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H313研究稿](docs/research/akb-2009-river-national-handshake-tour-h313.md)。\n';
  return lines.join('');
});
await edit('PROGRESS.md', (text) => {
  if (text.includes('- [x] H313（2026-11-15）')) return text;
  const index = text.indexOf('- [x] H312（2026-11-15）');
  if (index < 0) throw new Error('PROGRESS H312 entry missing');
  return text.slice(0, index) + progressLine + '\n' + text.slice(index);
});
await edit('TASKS.md', (text) => {
  if (text.includes('(H313；S1360–S1363／C1370–C1371)')) return text;
  const index = text.indexOf('### 2009-10-25 よみうりランド');
  if (index < 0) throw new Error('TASKS H312 section missing');
  return text.slice(0, index) + taskSection + text.slice(index);
});
await edit('SOURCE_INVENTORY.md', (text) => {
  if (text.includes('H313；S1360–S1363')) return text;
  const section = `### 2009-11至12月《RIVER》全国握手會六站路線（H313；S1360–S1363／C1370–C1371）

- [AKB48官方11月2日六站公告](https://www.akb48.co.jp/news/detailpage/6111)：預定広島、札幌、仙台、名古屋、大阪、福岡活動；初回製造分附券，一券一次選一組，分組當日公布，交通／住宿自費、整理券隨機編號、禁止預先排隊等均為公告規則。
- [札幌預定時間與名單](https://www.akb48.co.jp/news/detailpage/6064)、[名古屋預定時間與名單](https://www.akb48.co.jp/news/detailpage/6015)、[11月24日仙台／名古屋／大阪／福岡時間更新](https://www.akb48.co.jp/news/detail.php?id=6037)；四站預定 roster 去重為16人，所有人只作scheduled-only候選。沒有替大阪／福岡補出場者名單。
- 官方新聞索引顯示2009-12-13「全国握手会終了！」標題，但正文本批未取回，故不據此確定六站實際完成或參加名單。新增4來源／2主張／1團體預定事件／16預定成員候選；0完成topic／人年／身份／日期事實。H313 research-only。詳見[H313研究稿](docs/research/akb-2009-river-national-handshake-tour-h313.md)。

`;
  return section + text;
});
summary.research_validation_passed = 315;
summary.research_validation_failed = 0;
summary.research_validation_note = '315/315 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.latest_research_batch = 'H313'; summary.latest_batch = 'H313';
summary.latest_research_batch_counts = { sources: 4, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 16, member_years_added: 0, identities_added: 0 };
summary.latest_research_batch_note = 'H313: four directly opened official advance notices document the six-stop RIVER national-handshake route, terms and sixteen unique names across four planned rosters. Completion and final attendance are not established; all sixteen remain scheduled-only.';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.member_year_coverage = { ...summary.member_year_coverage, latest_batch_member_event_rows: 16, latest_batch_sources_added: 4, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 16,
  source_member_event_candidate_rows: 3985, member_years_meeting_assigned_topic_target: 490, member_years_below_assigned_topic_target: 499 };
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(`H313 status and handoff synchronized; validation ${validation.passed}/${validation.passed + validation.failed}; backup: ${backupDir}`);
