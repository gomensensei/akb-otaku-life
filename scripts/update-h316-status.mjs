import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const validationPath = path.resolve(root, 'output/r15/research-validation.json');
const validation = JSON.parse(readFileSync(validationPath, 'utf8'));
const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const coverage = JSON.parse(readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8'));
const expected = { passed: 318, failed: 0, sources: 1367, claims: 1375, events: 1071, members: 3989, rows: 304, checks: 303, gaps: 287 };
if (validation.passed !== expected.passed || validation.failed !== expected.failed ||
    summary.sources !== expected.sources || summary.claims !== expected.claims || summary.group_event_research_rows !== expected.events ||
    summary.member_event_candidates !== expected.members || summary.history_matrix_rows !== expected.rows ||
    summary.history_matrix_checks !== expected.checks || summary.history_matrix_gaps !== expected.gaps ||
    coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H316 status sync requires the validated corpus and unknown denominator.');
}

const files = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','output/r15-summary.json'];
const backupDir = path.resolve(root, 'output/r15/backups/h316-status-before');
mkdirSync(backupDir, { recursive: false });
for (const relative of files) {
  const target = path.resolve(root, relative);
  copyFileSync(target, path.resolve(backupDir, relative.replaceAll('/', '__')));
}
const read = (relative) => readFileSync(path.resolve(root, relative), 'utf8');
const write = (relative, text) => writeFileSync(path.resolve(root, relative), text, 'utf8');

const latest = '- **最新批次：H316；指定研究validator 318/318 PASS。**テレビ朝日節目檔案直讀2009-12-25出演名單，列AKB48；AKB48官方「メリークリスマス！」原頁未能直讀，搜尋索引摘錄稱48名出演及劇場工作人員觀看，保留為索引歸因，不造具名cast。新增2來源／2主張／1團體事件／0成員候選／人年／身份／日期事實。總數1,367／1,375／1,071／3,989；989已核人年、完整分母unknown、2,586日期事實；matrix 304／303／287 gap／16 partial／1 reference／0 full。可看、錄影、因工作或家庭錯過、日後聽聞及略過仍是research-only玩法草案；無玩家觀看及runtime證據。存檔／replay／凍結0.11未改。詳見[H316研究稿](docs/research/akb-2009-music-station-super-live-h316.md)。下一步：續查2009年末紅白及其他一手電視／現場資料，分清節目排程、出演名單、播出完成與成員具名cast。';
const progressLine = '- [x] H316（2026-11-15）：テレビ朝日節目檔案直讀2009-12-25放送回，列AKB48；AKB48官方同日「メリークリスマス！」只取得搜尋索引摘錄（原頁cache miss），摘錄稱48名出演及工作人員在劇場觀看，未擴成具名名單。新增2來源／2主張／1團體事件／0成員候選／人年／身份／日期事實。總數1,367／1,375／1,071／3,989；989已核人年、完整分母unknown、2,586日期事實；matrix 304／303／287 gap／16 partial／1 reference／0 full；指定研究validator 318/318 PASS。分地域收看、即時觀看、錄影、因工作／家庭錯過、日後聽聞或略過僅為提案，未接runtime；存檔／replay／凍結0.11未改。詳見[H316研究稿](docs/research/akb-2009-music-station-super-live-h316.md)。';

{
  const p = read('CODEX_HANDOFF.md').split(/(?<=\n)/);
  const index = p.findIndex((line) => line.startsWith('- **最新批次：H315；'));
  if (index < 0) throw new Error('CODEX_HANDOFF H315 entry missing.');
  p[index] = p[index].replace('- **最新批次：', '- **上一批：');
  p.splice(index, 0, latest + '\n');
  write('CODEX_HANDOFF.md', p.join(''));
}
{
  const p = read('DEBUG_HANDOFF.md').split(/(?<=\n)/);
  const index = p.findIndex((line) => line.startsWith('- **H315 research-only；'));
  if (index < 0) throw new Error('DEBUG_HANDOFF H315 entry missing.');
  p.splice(index, 1, '- **H316 research-only；指定研究validator 318/318 PASS。**テレビ朝日官方檔案直讀AKB48的2009-12-25節目列名；AKB48同日官方報告只有搜尋索引摘錄，原頁cache miss。新增2來源／2主張／1團體事件，0個人列／人年／日期事實；48名不拆成具名名單，玩家收看和地域電視入口不假設。總數1,367／1,375／1,071／3,989；matrix 304／303／287 gap／16 partial／1 reference／0 full，完整人年分母unknown。未動runtime／存檔／replay／凍結0.11。見[H316稿](docs/research/akb-2009-music-station-super-live-h316.md)。\n');
  write('DEBUG_HANDOFF.md', p.join(''));
}
{
  const p = read('README.md').split(/(?<=\n)/);
  const status = p.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const index = p.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (status < 0 || index < 0) throw new Error('README current research status lines missing.');
  p[status] = '> 研究狀態（2026-11-15）：R15累積1,367來源、1,375主張、1,071團體事件、3,989成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H316新增2009-12-25 Mステ團體出演記錄；「48名」只見於AKB官方搜尋索引摘錄，沒有具名名單。matrix 304列（303檢查／287 gap／16 partial／1 reference／0 full）；指定研究validator 318/318 PASS。資料為research-only，runtime／存檔／replay／凍結0.11未改。\n';
  p[index] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H316以テレビ朝日官方節目檔案核對2009-12-25的AKB48列名；AKB官方同日報告原頁cache miss，搜尋摘錄只用來保存其「48名出演」說法，沒有補具名成員。總數1,367來源、1,375主張、1,071團體事件、3,989成員候選；989已核人年、2,586日期事實，完整人年分母unknown。History matrix 304列（303檢查／287 gap／16 partial／1 reference／0 full）；研究validator 318/318 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H316研究稿](docs/research/akb-2009-music-station-super-live-h316.md)。\n';
  write('README.md', p.join(''));
}
{
  let text = read('PROGRESS.md');
  if (!text.includes('- [x] H316（2026-11-15）')) {
    const index = text.indexOf('- [x] H315（2026-11-15）');
    if (index < 0) throw new Error('PROGRESS H315 entry missing.');
    text = text.slice(0, index) + progressLine + '\n' + text.slice(index);
  }
  write('PROGRESS.md', text);
}
{
  let text = read('TASKS.md');
  text = text.replace('validator更新後應為318/318；以執行結果為準。', '指定研究validator 318/318 PASS。');
  write('TASKS.md', text);
}

summary.research_validation_passed = expected.passed;
summary.research_validation_failed = expected.failed;
summary.research_validation_note = '318/318 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
};
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');
console.log('H316 status, progress, and handoffs synchronized; 318/318 PASS; backup: ' + backupDir);
