import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const backupDir = path.join(root, 'output', 'r15', 'backups', 'h309-status-retry-before');
const files = [
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'TASKS.md',
  'PROGRESS.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json',
];
await mkdir(backupDir, { recursive: true });
for (const relative of files) {
  await copyFile(path.join(root, relative), path.join(backupDir, relative.replaceAll('/', '__')));
}

const h309Short = '- **最新批次：H309；指定研究validator 311/311 PASS。**名古屋《BOMBER-E》2009-03-08棚錄及觀眾抽選只依Warner Music Japan藝人頁的同期搜尋索引摘錄：公告列篠田麻里子為預定司會、100組200名邀請規模與手機網站應募；原頁直開cache miss。沒有實際錄影、最終主持、抽選結果、觀眾或播出確認；故只新增1來源／1主張／1預定團體事件／1名scheduled-only成員候選，未形成完成topic、人年、身份或履歷日期事實，也不估抽選率。總數1,351／1,363／1,066／3,945／989／2,586；分母unknown；matrix 298／297／281 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H309稿](docs/research/akb-2009-03-08-bomber-e-studio-lottery-shinoda-mc-h309.md)。下一步：繼續查2008–2009地方媒體與粉絲入口，排程證據不當作已播出或已出席。';
const h309Task = `### 2009-03-08 名古屋《BOMBER-E》棚錄與手機網站觀眾抽選（H309；S1352／C1363）\n\n- Warner Music Japan的鶴官方藝人頁搜尋索引摘錄於2月14日刊出招募公告，列3月8日預定錄影、篠田麻里子為預定司會，以及100組200名邀請規模和手機網站申請期；原頁直開cache miss。原始排程未證明實際錄影、最終主持、抽選結果、觀眾或3月24日節目實播。邀請容量不是申請者總數或中選率，不猜測申請資格、費用及跨地域接收。新增1來源／1主張／1 scheduled-only團體事件／1名成員候選；0完成topic／身份／人年／日期事實。總數1,351／1,363／1,066／3,945／989／2,586；完整人年分母unknown；matrix 298／297／281 gap／16 partial／1 reference／0 full；指定validator 311/311 PASS。玩家的應募、錯過截止、工作／學校／照顧衝突及其後收看只可作待設計分支，沒有接入runtime。詳見[H309研究稿](docs/research/akb-2009-03-08-bomber-e-studio-lottery-shinoda-mc-h309.md)。\n\n`;

async function edit(relative, fn) {
  const file = path.join(root, relative);
  const before = await readFile(file, 'utf8');
  const after = fn(before);
  if (after !== before) await writeFile(file, after, 'utf8');
}

await edit('CODEX_HANDOFF.md', text => {
  if (/^\- \*\*最新批次：H309；/m.test(text)) return text;
  const marker = '- **最新批次：H308；';
  const at = text.indexOf(marker);
  if (at < 0) throw new Error('H308 handoff marker missing');
  const end = text.indexOf('\n', at);
  return text.slice(0, at) + h309Short + text.slice(end);
});
await edit('DEBUG_HANDOFF.md', text => {
  if (/^\- \*\*H309 research-only；/m.test(text)) return text;
  const marker = '- **H308 research-only;';
  const alternate = '- **H308 research-only；';
  const at = Math.max(text.indexOf(marker), text.indexOf(alternate));
  if (at < 0) throw new Error('H308 debug marker missing');
  const end = text.indexOf('\n', at);
  const line = '- **H309 research-only；指定研究validator 311/311 PASS。**Warner Music Japan藝人頁同期搜尋摘錄列名古屋《BOMBER-E》預定棚錄、篠田麻里子預定司會及100組200名手機應募；原頁cache miss。錄影、最終cast、抽選結果、實際觀眾和實播未確認。新增1來源／1主張／1團體排程／1 scheduled-only成員候選，0完成topic／人年／身份／日期事實。總數1,351／1,363／1,066／3,945／989／2,586；matrix 298／297／281 gap／16 partial／1 reference／0 full；完整分母unknown。沒有runtime／存檔／replay／0.11變更；見[H309稿](docs/research/akb-2009-03-08-bomber-e-studio-lottery-shinoda-mc-h309.md)。';
  return text.slice(0, at) + line + text.slice(end);
});
await edit('README.md', text => {
  const marker = '> 研究狀態（2026-11-15）：';
  const at = text.indexOf(marker);
  const end = text.indexOf('\n', at);
  if (at < 0 || end < 0) throw new Error('README research status line missing');
  if (text.slice(at, end).includes('H309')) return text;
  const line = '> 研究狀態（2026-11-15）：R15累積1,351來源、1,363主張、1,066團體事件、3,945成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H239–H309涵蓋2005–2009早期活動、劇場、媒體及地域入口；H309記錄名古屋《BOMBER-E》預定棚錄與手機網站應募，但實際錄影／播出未核實。matrix 298列（297檢查／281 gap／16 partial／1 reference／0 full）；指定研究validator 311/311 PASS。全部新增內容research-only，runtime／存檔／replay／凍結0.11未改。';
  return text.slice(0, at) + line + text.slice(end);
});
await edit('TASKS.md', text => {
  if (text.includes('H309（2026-11-15）')) return text;
  const marker = '- [x] H308';
  const at = text.indexOf(marker);
  if (at < 0) throw new Error('H308 task anchor missing');
  return text.slice(0, at) + h309Task + text.slice(at);
});
await edit('PROGRESS.md', text => {
  if (text.includes('- [x] H309（2026-11-15）')) return text;
  const marker = '- [x] H308';
  const at = text.indexOf(marker);
  if (at < 0) throw new Error('H308 progress anchor missing');
  const line = '- [x] H309（2026-11-15）：Warner Music Japan的鶴官方藝人頁同期搜尋索引公告名古屋《BOMBER-E》3/8預定棚錄、篠田麻里子預定司會及100組200名手機網站觀眾應募；原頁cache miss，實際錄影、最終cast、抽選結果與播出均未核實。新增1來源／1主張／1 scheduled-only團體事件／1名成員候選；不計完成topic、人年、身份或日期事實。累計1,351／1,363／1,066／3,945／989／2,586；人年分母unknown；matrix 298／297／281 gap／16 partial／1 reference／0 full；validator 311/311 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H309稿](docs/research/akb-2009-03-08-bomber-e-studio-lottery-shinoda-mc-h309.md)。\n';
  return text.slice(0, at) + line + text.slice(at);
});
await edit('SOURCE_INVENTORY.md', text => {
  if (text.includes('H309；S1352')) return text;
  const marker = '### 2008-09-14 GEISAI#11';
  const at = text.indexOf(marker);
  if (at < 0) throw new Error('H308 inventory anchor missing');
  const section = `### 2009-03-08 名古屋《BOMBER-E》棚錄與觀眾抽選公告（H309；S1352／C1363）\n\n- [鶴／Warner Music Japan官方藝人頁](https://wmg.jp/tsuru/news/12717)：同期搜尋索引摘錄（頁面日期2009-02-14，原頁本輪cache miss）。公告稱節目預定3月8日在メ～テレBスタジオ錄影，篠田麻里子列為預定司會，透過メ～テレ手機網站招募100組200名，另列預定播出時段。\n- 證據層級：藝人方第一手排程索引摘錄；不是直讀原文、實錄／播出記錄、完整cast表或實際觀眾名冊。100組200名是預定邀請容量，不是應募人數／中選率；資格、費用、地理接收、實際錄影、主持出席及實播皆unknown。新增1來源／1主張／1預定團體事件／1名scheduled-only成員候選；0完成成員topic／新身份／人年／日期事實。完整研究稿：[H309](docs/research/akb-2009-03-08-bomber-e-studio-lottery-shinoda-mc-h309.md)。\n\n`;
  return text.slice(0, at) + section + text.slice(at);
});

await edit('README.md', text => {
  const lines = text.split(/(?<=\n)/);
  const index = lines.findIndex(line => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (index < 0) throw new Error('README extended research index line missing');
  if (lines[index].includes('H309')) return text;
  lines[index] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H309續查2005–2009成員名冊、劇場、媒體、地域活動及生活階段入口；H304–H306記錄慈善活動／展會取捨及研究生代演；H307補入深夜電視排程與單一粉絲視聽路徑；H308增加GEISAI#11藝術展與AKB48 live stage；H309增加名古屋《BOMBER-E》預定棚錄及手機應募，未證實錄影／播出。各批保留預告與完成證據界線。累計1,351來源、1,363主張、1,066團體事件、3,945成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 298列（297檢查／281 gap／16 partial／1 reference／0 full）；研究validator 311/311 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H309研究稿](docs/research/akb-2009-03-08-bomber-e-studio-lottery-shinoda-mc-h309.md)。\n';
  return lines.join('');
});

const summaryPath = path.join(root, 'output/r15-summary.json');
const summary = JSON.parse(await readFile(summaryPath, 'utf8'));
summary.research_validation_passed = 311;
summary.research_validation_failed = 0;
summary.research_validation_note = '311/311 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.latest_research_batch = 'H309';
summary.latest_research_batch_note = 'H309: one first-party Warner Music Japan artist-page search excerpt announced a Nagoya BOMBER-E studio recording, 篠田麻里子 as scheduled MC, and a 100-pair mobile-site viewer invitation. Direct page open returned cache miss; actual recording, final MC, draw outcome, audience, and broadcast remain unverified. One scheduled-only candidate; research-only.';
summary.latest_batch = 'H309';
summary.latest_batch_note = 'H309: Nagoya BOMBER-E studio recording and mobile-site viewer invitation; scheduled-only, no completed recording or broadcast evidence.';
summary.latest_research_batch_counts = {
  sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 1, member_years_added: 0, identities_added: 0,
};
const coverage = summary.member_year_coverage;
Object.assign(coverage, {
  source_member_event_candidate_rows: 3945,
  latest_batch_member_event_rows: 1,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_completed_member_topics: 0,
  latest_batch_member_names: ['篠田麻里子'],
  latest_batch_member_year_pairs: [],
  deduplicated_member_year_records_added: 0,
});
await writeFile(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log('Updated H309 status docs and summary; backups saved.');
