import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const backupDir = path.join(root, 'output', 'r15', 'backups', 'h310-status-retry-before');
const files = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','TASKS.md','PROGRESS.md','SOURCE_INVENTORY.md','output/r15-summary.json'];
await mkdir(backupDir, { recursive: true });
for (const relative of files) await copyFile(path.join(root, relative), path.join(backupDir, relative.replaceAll('/', '__')));

const newest = '- **最新批次：H310；指定研究validator 312/312 PASS。**2009 Request Hour補上官方同期郵件選歌規則：11/24 18:00至12/1 18:00，每人每日一票；AKB官方Blog預告1/18–21於SHIBUYA-AX舉行。後發官方DVD目錄列4/23發售、16,000円未稅與四日live＋幕後片，但逐片欄把Disc 5寫成「Live 5日目」，與概述矛盾，照實保留。新增2來源／2主張／1個group-only事件；0成員候選、人年、身份或日期事實。總數1,353／1,365／1,067／3,945／989／2,586；人年分母unknown；matrix 299／298／282 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H310稿](docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md)。下一步：續查2009其餘粉絲／媒體入口，不以缺少具名成員資料而硬造個人題材。';
const task = `- [x] H310（2026-11-15）：AKB同期Official Blog直讀2009 Request Hour投票規則：11/24 18:00至12/1 18:00電郵投票、每人每日一票，並預告1/18–21 SHIBUYA-AX四日行程；官方DVD目錄直讀4/23發售與16,000円未稅價格，概述為四日live加彩排／幕後第五片，但Disc 5列「Live 5日目」，矛盾保留。新增2來源／2主張／1個group-only事件，0成員候選／人年／身份／日期事實。總數1,353／1,365／1,067／3,945／989／2,586；完整人年分母unknown；matrix 299／298／282 gap／16 partial／1 reference／0 full；指定研究validator 312/312 PASS。H310只為研究草稿，無玩家實際投票、觀演、購買或回看資料，未接runtime／存檔／replay／凍結0.11。詳見[H310研究稿](docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md)。`;

async function edit(relative, transform) {
  const file = path.join(root, relative), before = await readFile(file, 'utf8'), after = transform(before);
  if (after !== before) await writeFile(file, after, 'utf8');
}

await edit('CODEX_HANDOFF.md', text => {
  if (text.startsWith('# CODEX_HANDOFF') && text.split('\n').slice(0, 6).some(line => line.startsWith('- **最新批次：H310；'))) return text;
  const lines = text.split(/(?<=\n)/), i = lines.findIndex(line => line.startsWith('- **最新批次：H309；'));
  if (i < 0) throw new Error('H309 latest handoff not found');
  lines[i] = newest + '\n'; return lines.join('');
});
await edit('DEBUG_HANDOFF.md', text => {
  if (text.split('\n').slice(0, 6).some(line => line.startsWith('- **H310 research-only；'))) return text;
  const lines = text.split(/(?<=\n)/), i = lines.findIndex(line => line.startsWith('- **H309 research-only；'));
  if (i < 0) throw new Error('H309 debug handoff not found');
  lines[i] = '- **H310 research-only；指定研究validator 312/312 PASS。**官方同期Blog直接核Request Hour四日SHIBUYA-AX預告及每人每日一票郵件規則；官方DVD目錄列後來發售與16,000円未稅，但Disc 5內容與四日live概述自相矛盾。新增2來源／2主張／1 group-only事件；0成員／人年／身份／日期事實。累計1,353／1,365／1,067／3,945／989／2,586；matrix 299／298／282 gap／16 partial／1 reference／0 full；完整分母unknown。無runtime／存檔／replay／0.11變更；見[H310稿](docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md)。\n';
  return lines.join('');
});
await edit('README.md', text => {
  const lines = text.split(/(?<=\n)/);
  const status = lines.findIndex(line => line.startsWith('> 研究狀態（2026-11-15）：'));
  if (status < 0) throw new Error('README status missing');
  lines[status] = '> 研究狀態（2026-11-15）：R15累積1,353來源、1,365主張、1,067團體事件、3,945成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H239–H310涵蓋2005–2009早期活動、劇場、媒體及地域入口；H310核入Request Hour官方投票窗口、每日限票、四日會場預告與後來DVD回看資料，並保留官方商品頁內Disc 5描述矛盾。matrix 299列（298檢查／282 gap／16 partial／1 reference／0 full）；指定研究validator 312/312 PASS。新增材料均research-only，runtime／存檔／replay／凍結0.11未改。\n';
  const index = lines.findIndex(line => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (index < 0) throw new Error('README extended index missing');
  lines[index] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H310續查2005–2009成員名冊、劇場、媒體、地域活動及粉絲生活入口；H309記錄名古屋《BOMBER-E》預定棚錄／抽選，未核實完成；H310新增Request Hour單日投票規則、SHIBUYA-AX四日預告和DVD後看路徑，並保留官方目錄Disc 5異文。累計1,353來源、1,365主張、1,067團體事件、3,945成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 299列（298檢查／282 gap／16 partial／1 reference／0 full）；研究validator 312/312 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H310研究稿](docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md)。\n';
  return lines.join('');
});
await edit('PROGRESS.md', text => {
  const at = text.indexOf('- [x] H309（2026-11-15）');
  if (at < 0) throw new Error('H309 progress line missing');
  if (text.includes('- [x] H310（2026-11-15）')) return text;
  return text.slice(0, at) + task + '\n' + text.slice(at);
});
await edit('TASKS.md', text => {
  if (text.includes('(H310；S1353–S1354／C1364–C1365)')) return text;
  const at = text.indexOf('### 2009-03-08 名古屋《BOMBER-E》');
  if (at < 0) throw new Error('H309 task section missing');
  const section = `### 2009-01-18–21 Request Hour郵件投票、SHIBUYA-AX四日演出與DVD後看（H310；S1353–S1354／C1364–C1365）\n\n- AKB同期Official Blog直讀2009 Request Hour投票規則：11/24 18:00至12/1 18:00電郵投票、每人每日一票，並預告1/18–21 SHIBUYA-AX四日行程；官方DVD目錄直讀4/23發售與16,000円未稅價格，概述為四日live加彩排／幕後第五片，但Disc 5列「Live 5日目」，矛盾保留。新增2來源／2主張／1個group-only事件，0成員候選／人年／身份／日期事實。總數1,353／1,365／1,067／3,945／989／2,586；完整人年分母unknown；matrix 299／298／282 gap／16 partial／1 reference／0 full；指定研究validator 312/312 PASS。H310只為研究草稿，無玩家實際投票、觀演、購買或回看資料，未接runtime／存檔／replay／凍結0.11。詳見[H310研究稿](docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md)。\n\n`;
  return text.slice(0, at) + section + text.slice(at);
});
await edit('SOURCE_INVENTORY.md', text => {
  if (text.includes('H310；S1353–S1354')) return text;
  const section = `### 2009年Request Hour郵件投票、SHIBUYA-AX四日演出與DVD後看（H310；S1353–S1354／C1364–C1365）\n\n- [AKB48 Official Blog同期公告](https://ameblo.jp/akihabara48/entry-10168737409.html)直接列2009-01-18–21的SHIBUYA-AX計劃和2008-11-24 18:00至12-01 18:00郵件投票規則：每人每日一票，同日多投無效。頁面原始時間戳未顯示；公告不提供票務、總票數、實際投票或個人入場證據。\n- [AKB48官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=83)直接列2009-04-23發售、16,000円未稅及五片商品。概述說四片為四日live、第五片彩排／幕後；逐片欄卻把Disc 5標為「Live 5日目」，不自行裁定。\n- 新增2來源／2主張／1個group-only事件，0成員候選／人年／身份／日期事實；完整人年分母unknown。待設計的投票、缺席、錯過窗口與DVD回看分支均research-only，不作實際玩家經歷。詳見[H310](docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md)。\n\n`;
  return section + text;
});

const summaryPath = path.join(root, 'output/r15-summary.json');
const summary = JSON.parse(await readFile(summaryPath, 'utf8'));
summary.research_validation_passed = 312;
summary.research_validation_failed = 0;
summary.research_validation_note = '312/312 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.latest_research_batch = 'H310';
summary.latest_batch = 'H310';
summary.latest_research_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 };
summary.latest_research_batch_note = 'H310: the directly opened contemporaneous official blog gives Request Hour 2009 schedule and one-vote-per-day email ballot rules; a directly opened official product catalog lists a later four-day recording DVD and price but conflicts on Disc 5. One group-only event; no member-year or identity added. Research-only.';
summary.latest_batch_note = 'H310: 2009 Request Hour vote and later DVD route; official poll rules, schedule and product listing, with the catalogue’s Disc 5 inconsistency preserved.';
Object.assign(summary.member_year_coverage, {
  latest_batch_member_event_rows: 0, latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [], latest_batch_sources_added: 2,
  latest_batch_claims_added: 2, latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0, latest_batch_existing_member_rows_enriched: 0,
  latest_batch_completed_member_topics: 0, latest_batch_member_names: [],
  latest_batch_member_year_pairs: [], deduplicated_member_year_records_added: 0,
  source_member_event_candidate_rows: 3945,
});
await writeFile(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('H310 status, inventory and summary updated; backups saved.');
