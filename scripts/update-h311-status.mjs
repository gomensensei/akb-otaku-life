import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const backupDir = path.resolve(root, 'output/r15/backups/h311-status-before');
const files = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','TASKS.md','PROGRESS.md','SOURCE_INVENTORY.md','output/r15-summary.json'];
mkdirSync(backupDir, { recursive: false });
for (const relative of files) copyFileSync(path.resolve(root, relative), path.resolve(backupDir, relative.replaceAll('/', '__')));

const latest = '- **最新批次：H311；指定研究validator 313/313 PASS。**AKB官方公告核對2009-08-17公布富士急ハイランド「夏のサルオバサン祭り」：免費抽選指定席、每人一份申請最多兩席、演出券不包園區入場，惡劣天氣可取消且交通／住宿不退。Livedoor翌日報道確認9/13活動及12名巡遊者，並報「RIVER」於演出後段首次披露；報道把小嶋陽菜誤寫為小島陽菜，已註明正規化。新增2來源／2主張／1團體事件／12個共享成員topic；0新身份／人年／日期事實。總數1,355／1,367／1,068／3,957／989／2,586；完整人年分母unknown；matrix 300／299／283 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H311稿](docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md)。下一步：查2009秋季單曲宣傳與媒體公開路徑，先查重，來源不足則保留group-only或缺口。';
const progressLine = '- [x] H311（2026-11-15）：AKB官方同期Blog直讀富士急ハイランド「夏のサルオバサン祭り」公告：9/13園區活動、免費抽選指定席、每人限一份申請最多兩張、演出券不含園區入場、惡劣天候可能取消且交通／住宿不退。Livedoor 9/14報道活動已舉行、13時巡遊具名12人及免費演出尾段披露「RIVER」；原報小島陽菜已按統一身份表正規化為小嶋陽菜並明示異文。新增2來源／2主張／1團體事件／12個共享topic；0身份／人年／履歷日期。總數1,355／1,367／1,068／3,957／989／2,586；人年分母unknown；matrix 300／299／283 gap／16 partial／1 reference／0 full；指定研究validator 313/313 PASS。12人均已有2009活動切片，板野友美2009題材4→5、佐藤亜美菜2→3、篠田麻里子5→6；歷代神8參考線8仍為非強制。research-only，未接runtime／存檔／replay／凍結0.11。詳見[H311研究稿](docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md)。';
const taskSection = `### 2009-09-13 富士急ハイランド「夏のサルオバサン祭り」抽選、巡遊與免費演出（H311；S1355–S1356／C1366–C1367）

- AKB官方公告核對免費抽選指定席、截止日、每人限一份申請最多兩席、園區入場另計及惡劣天氣條款；Livedoor次日報道確認活動完成、列出12名園內巡遊者及「RIVER」披露。報道小島陽菜異文已按現有身份表正規化。新增2來源／2主張／1團體事件／12共享成員topic；0身份／人年／日期事實。總數1,355／1,367／1,068／3,957／989／2,586；完整人年分母unknown；matrix 300／299／283 gap／16 partial／1 reference／0 full；指定研究validator 313/313 PASS。H311是research-only；不推申請人數、中選率、海外資格、全場觀眾數或個人玩家到場，未接runtime／存檔／replay／0.11。詳見[H311研究稿](docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md)。

`;

async function edit(relative, transform) {
  const file = path.resolve(root, relative), before = readFileSync(file, 'utf8'), after = transform(before);
  if (after !== before) writeFileSync(file, after, 'utf8');
}

await edit('CODEX_HANDOFF.md', (text) => {
  const lines = text.split(/(?<=\n)/), i = lines.findIndex((line) => line.startsWith('- **最新批次：H310；'));
  if (i < 0) throw new Error('CODEX_HANDOFF H310 current entry missing');
  lines[i] = latest + '\n'; return lines.join('');
});
await edit('DEBUG_HANDOFF.md', (text) => {
  const lines = text.split(/(?<=\n)/), i = lines.findIndex((line) => line.startsWith('- **H310 research-only；'));
  if (i < 0) throw new Error('DEBUG_HANDOFF H310 current entry missing');
  lines[i] = '- **H311 research-only；指定研究validator 313/313 PASS。**官方同期公告核富士急ハイランド免費抽選活動的申請限制、分開計算的園區入場與惡劣天氣條款；Livedoor次日報道活動已舉行並具名列12名巡遊者。報道把小嶋陽菜寫作小島陽菜，資料庫已透明正規化。新增2來源／2主張／1團體事件／12共享topic；無新身份、人年或履歷日期；完整分母unknown。總數1,355／1,367／1,068／3,957／989／2,586；matrix 300／299／283 gap／16 partial／1 reference／0 full。無runtime／存檔／replay／0.11變更；見[H311稿](docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md)。\n';
  return lines.join('');
});
await edit('README.md', (text) => {
  const lines = text.split(/(?<=\n)/);
  const status = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const index = lines.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (status < 0 || index < 0) throw new Error('README status/index line missing');
  lines[status] = '> 研究狀態（2026-11-15）：R15累積1,355來源、1,367主張、1,068團體事件、3,957成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H239–H311涵蓋2005–2009早期活動、劇場、媒體及地域入口；H311核入富士急ハイランド免費抽選演出、園內巡遊及「RIVER」披露同期報道。matrix 300列（299檢查／283 gap／16 partial／1 reference／0 full）；指定研究validator 313/313 PASS。新增材料均research-only，runtime／存檔／replay／凍結0.11未改。\n';
  lines[index] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H311續查2005–2009成員名冊、劇場、媒體、地域活動及粉絲生活入口；H310補Request Hour官方投票規則，H311補富士急免費抽選與具名巡遊報道。累計1,355來源、1,367主張、1,068團體事件、3,957成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 300列（299檢查／283 gap／16 partial／1 reference／0 full）；研究validator 313/313 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H311研究稿](docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md)。\n';
  return lines.join('');
});
await edit('PROGRESS.md', (text) => {
  if (text.includes('- [x] H311（2026-11-15）')) return text;
  const at = text.indexOf('- [x] H310（2026-11-15）');
  if (at < 0) throw new Error('PROGRESS H310 entry missing');
  return text.slice(0, at) + progressLine + '\n' + text.slice(at);
});
await edit('TASKS.md', (text) => {
  if (text.includes('(H311；S1355–S1356／C1366–C1367)')) return text;
  const at = text.indexOf('### 2009-01-18–21 Request Hour');
  if (at < 0) throw new Error('TASKS H310 section missing');
  return text.slice(0, at) + taskSection + text.slice(at);
});
await edit('SOURCE_INVENTORY.md', (text) => {
  if (text.includes('H311；S1355–S1356')) return text;
  const section = `### 2009年富士急ハイランド「夏のサルオバサン祭り」抽選、巡遊與免費演出（H311；S1355–S1356／C1366–C1367）

- [AKB48 Official Blog公告](https://ameblo.jp/akihabara48/entry-10322804366.html)直讀列9/13全園活動、コニファーフォレスト免費抽選演出、16:00開場／17:00開演、8/23 24:00截止、每人一份申請最多兩席及演出券不包園區門票。頁面索引顯示8/17 11:00，直讀本文無時間戳；中選率、申請量、跨境資格及實際個人結果未知。
- [Livedoor News同期報道（2009-09-14）](https://news.livedoor.com/article/detail/4346280/)稱活動9/13已舉行，具名列出12名13時巡遊成員，並報道免費演出及「RIVER」披露。記者把小嶋陽菜拼作「小島陽菜」，研究庫按已有身份表正規化且保留異文；沒有全場觀眾數、每名巡遊者的個別演出角色或玩家到場證據。
- 新增2來源／2主張／1個完成group event／12個2009共享成員topic；0新身份／人年／日期履歷事實。完整人年分母unknown；H311 research-only。詳見[H311](docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md)。

`;
  return section + text;
});

const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.research_validation_passed = 313;
summary.research_validation_failed = 0;
summary.research_validation_note = '313/313 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.latest_research_batch = 'H311';
summary.latest_batch = 'H311';
summary.latest_research_batch_note = 'H311: official announcement and contemporaneous Livedoor report document the Fuji-Q free invitation-lottery event, access conditions, reported completed parade roster and RIVER premiere. Twelve shared sourced topics; no new identity, year record or lifecycle date.';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_research_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 12, member_years_added: 0, identities_added: 0 };
summary.member_year_coverage = { ...summary.member_year_coverage, latest_batch_member_event_rows: 12, latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1, source_member_event_candidate_rows: 3957 };
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(`H311 handoff synced; backups: ${backupDir}`);
