import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const read = (name) => readFileSync(resolve(root, name), 'utf8');
const write = (name, text) => writeFileSync(resolve(root, name), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
if (validation.failed !== 0 || validation.passed !== 309 || validation.checks.length !== 309) throw new Error('H307 docs require 309/309 PASS.');
const expected = { sources: 1347, claims: 1360, group_event_research_rows: 1064, member_event_candidates: 3944, history_matrix_rows: 296, history_matrix_checks: 295, history_matrix_gaps: 279 };
for (const [key, value] of Object.entries(expected)) if (summary[key] !== value) throw new Error(`summary ${key} expected ${value}, found ${summary[key]}`);
if (summary.verified_member_year_denominator !== null) throw new Error('Member-year denominator must remain unknown.');
const backupDir = resolve(root, 'output/r15/backups/h307-before-apply/status-docs');
mkdirSync(backupDir, { recursive: true });
const docs = ['PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
for (const name of docs) { const dst = resolve(backupDir, name); if (!existsSync(dst)) copyFileSync(resolve(root, name), dst); }
const progressLine = '- [x] H307（2026-11-15）：ORICON列出《AKB0じ59ふん！》2008-07-28 24:59–25:29排程；同期Note移載日誌保留7/29 03:33:59原時間戳，一位作者與留言者分別報片野友里恵、高城亜樹出鏡，均非官方cast核實。作者對Team B劇場MC及電視曝光落差的記錄只屬個人觀感，留言有不同意見；不推成員心情、營運政策或飯圈共識。新增2來源／2主張／1團體事件／2成員候選；高城亜樹@2008題材2→3，片野友里恵仍未計入且未核人年；0身份／人年／日期事實。總數1,347／1,360／1,064／3,944／989／2,586；分母unknown；matrix 296／295／279 gap／16 partial／1 reference／0 full；指定研究validator 309/309 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H307稿](docs/research/akb-2008-07-28-akb059-trainee-tv-exposure-and-fan-route-h307.md)。';
const sourceSection = `### 2008-07-28《AKB0じ59ふん！》與6期研究生電視曝光（H307；S1347–S1348／C1359–C1360）\n\n- [ORICON電視出演表](https://www.oricon.co.jp/prof/385015/tv/p/59/)列出7月28日24:59–25:29節目時段，資訊提供者為ニホンモニター；這是排程資料，不是當日播出確認或cast表。[Note移載同期日誌](https://note.com/akb48_party/n/nfb1505ba9c53)保留作者原始2008-07-29 03:33:59時間戳，作者及一位留言者分別辨認片野友里恵、高城亜樹，歌曲和成員出鏡均保留為粉絲目擊報告。\n- 作者對Team B劇場MC、成員想上節目及電視曝光分配的描述是個人觀點，留言亦有不同看法；不推成員本人感受、營運政策或群體共識。新增2來源／2主張／1團體事件／2候選列；只為高城亜樹@2008計入1個共享topic（2→3），片野友里恵仍是未計入候選且沒有已核人年。沒有新增身份、人年或日期事實。玩家觀看、先睡、對新臉孔好奇、支持現場熟悉成員或無特別感受均為未實作的原創分支；broadcast reception、全cast、重播途徑與玩家可收看性unknown。research-only，詳見[H307研究稿](docs/research/akb-2008-07-28-akb059-trainee-tv-exposure-and-fan-route-h307.md)。\n\n`;
const handoffLine = '- **最新批次：H307；指定研究validator 309/309 PASS。**ORICON只列2008-07-28 24:59–25:29排程；同期Note移載日誌（原時間戳7/29 03:33:59）及一位留言者報片野友里恵、高城亜樹出鏡，仍是粉絲辨認而非官方cast。Team B MC／電視曝光落差為作者觀感，留言有不同角度。新增2來源／2主張／1團體事件／2成員候選；高城亜樹@2008由2增至3，片野友里恵仍未計入且未核人年；0身份、人年、日期事實。總數1,347／1,360／1,064／3,944／989／2,586；分母unknown；matrix 296／295／279 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／0.11未改。見[H307稿](docs/research/akb-2008-07-28-akb059-trainee-tv-exposure-and-fan-route-h307.md)。下一步：繼續找2008–2009不同媒體、地域活動和成員公開工作；同一群體題材可共享，缺資料保留缺口，不追數湊滿目標。';
const debugLine = '- **H307 research-only；指定研究validator 309/309 PASS。**ORICON提供2008-07-28跨午夜節目排程；同期Note移載日誌及一位留言者報兩名6期研究生片野友里恵、高城亜樹出鏡，並不構成官方出演表。曝光落差只保存作者觀感，留言有不同意見。新增2來源／2主張／1團體事件／2成員候選；高城亜樹@2008題材2→3，片野友里恵不計入／無已核人年；0身份／人年／日期事實。累積1,347／1,360／1,064／3,944／989／2,586；matrix 296／295／279 gap／16 partial／1 reference／0 full；人年分母unknown。runtime／存檔／replay／0.11未改；詳見[H307稿](docs/research/akb-2008-07-28-akb059-trainee-tv-exposure-and-fan-route-h307.md)。';
function insertBefore(name, anchor, addition, marker) {
 const lines = read(name).split(/\r?\n/);
 if (lines.some(line => line.startsWith(marker))) throw new Error(`${name}: H307 already inserted`);
 const index = lines.findIndex(line => line.startsWith(anchor)); if (index < 0) throw new Error(`${name}: anchor missing ${anchor}`);
 lines.splice(index, 0, addition); write(name, lines.join('\n'));
}
insertBefore('PROGRESS.md', '- [x] H306（2026-11-15）', progressLine, '- [x] H307（');
insertBefore('TASKS.md', '- [x] H306（2026-11-15）', progressLine, '- [x] H307（');
insertBefore('SOURCE_INVENTORY.md', '### 2008-08-30研究生昼公演・仁藤萌乃代演', sourceSection, '### 2008-07-28《AKB0じ59ふん！》');
for (const [file, anchor, line] of [['CODEX_HANDOFF.md','- **最新批次：H306；',handoffLine],['DEBUG_HANDOFF.md','- **H306 research-only',debugLine]]) {
 const lines=read(file).split(/\r?\n/); const i=lines.findIndex(x=>x.startsWith(anchor)); if(i<0) throw new Error(`${file} anchor missing`); lines[i]=line; write(file,lines.join('\n'));
}
{
 const lines=read('README.md').split(/\r?\n/);
 let i=lines.findIndex(x=>x.startsWith('> 研究狀態（2026-11-15）：'));
 if(i<0) throw new Error('README top research status missing');
 lines[i]='> 研究狀態（2026-11-15）：R15累積1,347來源、1,360主張、1,064團體事件、3,944成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H307續查2005–2008早期活動、媒體與地域／生活階段入口；H307保存2008-07-28《AKB0じ59ふん！》跨午夜排程及一位劇場觀眾的視聽路徑、兩名6期研究生出鏡辨認與曝光分配個人觀感。cast與實播、全國覆蓋、重播及成員感受均未核實。History matrix 296列（295檢查／279 gap／16 partial／1 reference／0 full）；指定研究validator 309/309 PASS。資料research-only，runtime／存檔／replay／凍結0.11未改。';
 i=lines.findIndex(x=>x.startsWith('研究資料索引更新至'));
 if(i<0) throw new Error('README detailed R15 paragraph missing');
 lines[i]='研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H307續查2005–2008早期活動、成員名冊、地域、劇場、媒體與生活階段入口；H304–H306記錄8月慈善活動／展會取捨及研究生代演；H307補入《AKB0じ59ふん！》排程、一位劇場觀眾的返家觀看路徑及其對曝光差異的個人觀感。ORICON時段與Note原時間戳分開保存；具名出鏡及曲目仍是粉絲目擊報告，非官方cast或群體共識。累計1,347來源、1,360主張、1,064團體事件、3,944成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 296列（295檢查／279 gap／16 partial／1 reference／0 full）；H307後研究validator 309/309 PASS。R15新增材料research-only，runtime／存檔／replay／0.11未改。詳見[H307研究稿](docs/research/akb-2008-07-28-akb059-trainee-tv-exposure-and-fan-route-h307.md)。';
 write('README.md',lines.join('\n'));
}
Object.assign(summary, {
 research_validation_passed: validation.passed,
 research_validation_failed: validation.failed,
 research_validation_note: `${validation.passed}/${validation.checks.length} PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`,
 research_validation_run_at: validation.generated_at ?? validation.run_at ?? null,
 latest_research_batch: 'H307', latest_batch: 'H307', latest_batch_runtime_changed: false,
 latest_batch_topic_counts: { '高城亜樹@2008': 3 },
 latest_research_batch_counts: { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 2, member_years_added: 0, identities_added: 0 },
 latest_batch_member_event_rows: 2, latest_batch_new_member_years: 0,
 latest_batch_existing_member_rows_enriched: 0, latest_batch_existing_group_events_enriched: 0, latest_batch_existing_group_events_linked: 0, latest_batch_provisional_member_identities_added: 0,
 latest_research_batch_note: 'H307: ORICON lists the 2008-07-28 24:59–25:29 AKB0じ59ふん! schedule; one directly opened contemporaneous Note-migrated diary and a commenter identify 高城亜樹 and 片野友里恵, but cast/song remain attributed fan testimony. One author records a personal view of perceived TV/theatre exposure imbalance, with differing replies. One counted 高城亜樹@2008 topic (2→3); 片野友里恵 remains uncounted without a verified year. Research-only.',
 latest_batch_note: 'H307: 2008-07-28 late-night show schedule and one theatre-to-home viewing route; cast and exposure comments remain attributed fan testimony/opinion. Counted only 高城亜樹@2008 (2→3); 片野友里恵 remains an uncounted candidate. Research-only.',
 h307_sources_added: 2, h307_claims_added: 2, h307_group_events_added: 1, h307_member_event_candidates_added: 2, h307_new_member_years_added: 0, h307_runtime_changed: false,
 sources: 1347, claims: 1360, group_event_research_rows: 1064, member_event_candidates: 3944,
 history_matrix_rows: 296, history_matrix_checks: 295, history_matrix_gaps: 279,
 verified_member_year_denominator: null,
});
writeFileSync(summaryPath, `${JSON.stringify(summary,null,2)}\n`, 'utf8');
console.log(JSON.stringify({batch:'H307',validator:`${validation.passed}/${validation.checks.length} PASS`,updated:[...docs,'output/r15-summary.json'],backupDir},null,2));
