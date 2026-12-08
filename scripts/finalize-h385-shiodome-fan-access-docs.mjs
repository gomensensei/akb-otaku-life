import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = [
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md',
  'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md',
  'docs/research/akb-2008-shiodome-daytime-stage-and-lottery-access-h385.md',
  'docs/research/akb-2005-2008-timeline.md',
];
const backupDir = resolve(root, 'output/r15/backups/H385-2026-11-16');
mkdirSync(backupDir, { recursive: true });
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
for (const file of files) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H385 documentation missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const counts = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const reportPath = 'docs/research/akb-2008-shiodome-daytime-stage-and-lottery-access-h385.md';
let report = read(reportPath);
need(counts.latest_research_batch === 'H385' && counts.sources === 1521 && counts.claims === 1552
  && counts.group_events === 1144 && counts.member_event_candidates === 4154
  && matrix.counts.rows === 373 && matrix.counts.checks === 372 && matrix.counts.gap === 355,
  'H385 data counts differ from finalized research import.');
need(report.includes('抽選率未知') && report.includes('未接入runtime'), 'H385 report must preserve unknown odds and research-only status.');

const summaryLine = `- [x] 新增S1520–S1523／C1549–C1552、3筆group-only記錄及矩陣H385。日本テレビ官方會見將GO! GO! SHIODOMEジャンボリー預定為7月19日至8月31日，230萬只是目標；東京ウォーカー稱整體祭典11:00–19:00、免費入場，並非AKB單場時刻。兩篇個人粉絲頁本輪僅可讀搜尋索引：7月25日抽前區觀演券排隊約30分鐘；8月6日平日日間觀演約40分鐘後折返，作者稱非持券者在較低一層觀看。兩原頁均未直讀，故不推廣為官方規則；抽選率、結果、完整Team B名單及實際觀眾數未知。新增0成員候選／人年／身份／日期證據。總庫1,521來源／1,552主張／1,144團體記錄／4,154成員候選；421身份／1,011已知來源人年（分母unknown）／2,697日期事實；矩陣373列／372 checks／355 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **391/391 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H385研究稿](docs/research/akb-2008-shiodome-daytime-stage-and-lottery-access-h385.md)。`;
const todoLine = '- [ ] H386：延續2008年地方演出、電視與粉絲接觸研究，選一條有可直接核實的不同題材；保持資料不足時明示來源缺口，不把索引摘錄或研究草稿說成已實玩。';

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  need(!text.includes('### H385｜汐留夏ライブ'), `H385 section already exists in ${file}.`);
  const lines = text.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), `Could not find a document title in ${file}.`);
  text = `${lines[0]}\n\n### H385｜汐留夏ライブ：免費祭典、前方區抽選與平日日間粉絲路線（2026-11-16）\n${summaryLine}\n\n${lines.slice(1).join('\n')}`;
  if (text.includes('- [ ] H385：')) text = text.replace('- [ ] H385：接續2008年地方粉絲接觸與媒體入口研究；選擇有同期／官方來源且能補足不同玩家生活限制的一條，沿用source-first及research-only驗收。', todoLine);
  write(file, text);
}

let sourceInventory = read('SOURCE_INVENTORY.md');
need(!sourceInventory.includes('## H385｜汐留夏ライブ'), 'H385 inventory section already exists.');
const sourceBlock = `\n## H385｜汐留夏ライブ：一般祭典與兩個個人粉絲入口（S1520–S1523／C1549–C1552）
- [日本テレビ2008年6月30日定例會見PDF](https://www.ntv.co.jp/info/press/pdf/press65.pdf)直讀：官方把7月19日至8月31日列作活動預定期，230萬是來場目標，非結算人數；文件沒有AKB舞台表。
- [東京ウォーカー2008年8月16日報道](https://www.walkerplus.com/article/277/)直讀：整體SHIODOMEジャンボリー開放11:00–19:00、免費入場並持續至8月31日；不能換算成AKB單場開始時間或前方區入場保證。
- [なるっぺの大冒険索引頁](https://ameblo.jp/inoue-naru/page-3.html)搜尋索引摘錄稱一名作者在8月6日平日日間趕到Team B live，觀看約40分鐘後折返，並描述前方券區與較低一層觀賞。原頁直開cache miss；沒有採用成員互動主觀解讀、曲目或完整cast。
- [ZILLY’s 2008年7月索引](https://zilly.hatenablog.com/archive/2008/07)搜尋索引摘錄列7月25日前方區觀演券抽選會，一名作者稱炎熱中約排隊30分鐘。原頁直開cache miss；中選結果、機率及官方完整規則unknown。
- 新增4來源／4主張／3筆group-only記錄／0成員候選／人年／identity／日期presence。矩陣H385 runtime gap，指定研究驗證器 **391/391 PASS**；research-only，不改runtime、存檔、replay或凍結v0.11。詳見[H385研究稿](docs/research/akb-2008-shiodome-daytime-stage-and-lottery-access-h385.md)。
`;
sourceInventory = sourceInventory.replace('# R15 Source Inventory', `# R15 Source Inventory\n${sourceBlock}`);
write('SOURCE_INVENTORY.md', sourceInventory);

let timeline = read('docs/research/akb-2005-2008-timeline.md');
need(!timeline.includes('汐留夏ライブ：免費祭典'), 'H385 timeline row already exists.');
const timelineAnchor = '| 2008-08-08／18／23–31';
need(timeline.includes(timelineAnchor), 'H385 timeline insertion anchor missing.');
const timelineRow = '| 2008-07-19–08-31／07-25／08-06 | 日本テレビ公告GO! GO! SHIODOMEジャンボリー預定舉辦並列230萬目標；東京ウォーカー報整體活動免費、11:00–19:00。一名粉絲索引記錄7月25日前區券抽選排隊，另一篇索引描述8月6日Team B平日日間演出與匆忙折返 | [日本テレビ會見](https://www.ntv.co.jp/info/press/pdf/press65.pdf)、[東京ウォーカー](https://www.walkerplus.com/article/277/)、[8月6日個人日記索引](https://ameblo.jp/inoue-naru/page-3.html)、[7月抽選會索引](https://zilly.hatenablog.com/archive/2008/07) | 230萬是目標；整體活動時段不等於AKB單場表。兩個粉絲原頁均未直讀，排隊／觀演是單人記錄；中選率、結果、完整cast、實際觀眾及沒券者普遍能否觀看皆未知。H385新增3筆group-only記錄，不增成員候選、人年或日期presence；research-only。詳見[研究稿](akb-2008-shiodome-daytime-stage-and-lottery-access-h385.md) |\n';
timeline = timeline.replace(timelineAnchor, `${timelineRow}${timelineAnchor}`);
write('docs/research/akb-2005-2008-timeline.md', timeline);

const status = `## Current checkpoint — after H385
- H385 adds NTV’s announced Shiodome festival period and a contemporary general guide, plus two distinct fan-access leads: a July 25 priority-zone lottery queue and an August 6 weekday Team B live visit. Both individual pages were available only through search-index excerpts after direct archive retrieval failed; they remain one-person accounts, not universal rules.
- Added 4 sources / 4 claims / 3 group-only records. No member candidate, identity, member-year or date-presence was added. NTV’s 2.3 million is a target; general free entry and 11:00–19:00 hours do not specify AKB stage time. Lottery odds/results and complete cast remain unknown.
- Counts: 1,521 sources / 1,552 claims / 1,144 group records / 4,154 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,697 date facts. Matrix 373 rows / 372 checks / 355 gaps / 16 partial / 2 reference-only / 0 full.
- Approved validator: node scripts/validate-r15-research.mjs — 391 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. No build/game/browser/save/replay tests. Runtime, old saves, replay and frozen 0.11 remain unchanged.
- Next H386: continue along another source-backed 2008 event or media route; direct-read official/contemporary material where possible and keep search-index-only leads visibly limited.
`;
let debug = read('DEBUG_HANDOFF.md');
const checkpointStart = debug.indexOf('## Current checkpoint — after H384');
const checkpointEnd = debug.indexOf('\n\n## Current checkpoint — after H376', checkpointStart);
need(checkpointStart >= 0 && checkpointEnd > checkpointStart, 'H384 debug checkpoint block missing.');
debug = `${debug.slice(0, checkpointStart)}${status}${debug.slice(checkpointEnd + 2)}`;
write('DEBUG_HANDOFF.md', debug);

const overview = `> 研究狀態（2026-11-16，H385已整理）：R15現有1,521來源／1,552主張／1,144團體事件／4,154成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,697筆日期證據。歷史互動矩陣373列（372 checks／355 gap／16 partial／2 reference-only／0 full），指定研究驗證器391項通過。H385補入汐留夏季祭典的一般免費入場與時段背景，以及兩個搜尋索引可讀的單人粉絲路線；原文未直讀、抽選率與結果未知。沒有新增成員資料或runtime玩法；舊存檔、replay及凍結v0.11不變。`;
let readme = read('README.md');
readme = readme.replace(/^> 研究狀態（2026-11-16，H384已整理）：.*$/m, overview);
write('README.md', readme);

report = report.replace('本批新增4來源、4主張、3筆群體層記錄；沒有新增成員候選、人年、身份或日期證據。故事分支只是有證據邊界的設計提案，未接入runtime、存檔、replay或凍結v0.11。',
  '本批新增4來源、4主張、3筆群體層記錄；沒有新增成員候選、人年、身份或日期證據。驗收矩陣為373列／372 checks／355 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **391/391 PASS**。故事分支只是有證據邊界的設計提案，未接入runtime、存檔、replay或凍結v0.11。');
write(reportPath, report);

console.log(JSON.stringify({ batch: 'H385', counts: { sources: counts.sources, claims: counts.claims,
  groupEvents: counts.group_events, memberCandidates: counts.member_event_candidates,
  matrix: matrix.counts }, updatedFiles: files.length }, null, 2));
