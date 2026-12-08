import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (name) => readFileSync(resolve(root, name), 'utf8');
const write = (name, text) => writeFileSync(resolve(root, name), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
if (validation.failed !== 0 || validation.passed !== 308 || validation.checks.length !== 308) {
  throw new Error('H306 documentation requires the expected 308/308 research-validator pass.');
}
if (summary.sources !== 1345 || summary.claims !== 1358 || summary.group_event_research_rows !== 1063 ||
    summary.member_event_candidates !== 3942 || summary.history_matrix_rows !== 295 ||
    summary.history_matrix_checks !== 294 || summary.history_matrix_gaps !== 278 ||
    summary.verified_member_year_denominator !== null) {
  throw new Error('H306 aggregate summary or unknown-denominator guard is not current.');
}

const backupDir = resolve(root, 'output/r15/backups/h306-before-apply/status-docs');
mkdirSync(backupDir, { recursive: true });
const docs = ['PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
for (const name of docs) {
  const destination = resolve(backupDir, name);
  if (!existsSync(destination)) copyFileSync(resolve(root, name), destination);
}

const progressLine = '- [x] H306（2026-11-15）：直讀Note移載的2008-08-30研究生昼公演日誌及一則留言；兩名觀眾各自稱看見仁藤萌乃代演小原春香的「春が来るまで」。這是同頁兩份個人證言，非官方cast表；缺席原因、排練時間、全員名單及確切開演時間仍unknown。與H305赴幕張的另一位作者分開記錄，不推兩人相識。新增1來源／1主張／1團體事件／1名成員題材；仁藤萌乃@2008為5項（非強制參考線），新增0身份／人年／日期事實。總數1,345／1,358／1,063／3,942／989／2,586；分母unknown；matrix 295／294／278 gap／16 partial／1 reference／0 full；指定研究validator 308/308 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H306稿](docs/research/akb-2008-30-research-student-noon-moeno-understudy-h306.md)。';
const sourceSection = `### 2008-08-30研究生昼公演・仁藤萌乃代演「春が来るまで」（H306；S1346／C1358）\n\n- Note移載頁保留2008-08-31 23:57:14的原始網誌時間，頁面另顯示2025-09-09移載日期；作者與一名留言者分別稱看了8月30日昼公演，並點出仁藤萌乃代演小原春香的「春が来るまで」。兩段反應各自歸屬發言者，並非官方cast核實或獨立官方資料。\n- 原作者關於前日通知／排練的說法是推測；全員名單、精確開演時間、小原缺席原因及排練長短unknown。與H305另一位作者的幕張取捨日誌只作同日不同路線的研究連結，不推兩位作者有聯繫。新增1來源／1主張／1團體事件／1名成員共享公開工作題材；0身份、人年、日期事實。研究題材可供玩家事後從日記得知，但仍research-only，未接runtime。詳見[H306研究稿](docs/research/akb-2008-30-research-student-noon-moeno-understudy-h306.md)。\n\n`;
const handoffLine = '- **最新批次：H306；指定研究validator 308/308 PASS。**Note移載的同期日誌及同頁留言分別提供2008-08-30昼公演的個人觀演報告，兩人均指仁藤萌乃代演小原春香於「春が来るまで」；沒有官方完整cast或缺席／排練原因。與H305另一位赴幕張作者分開保存。新增1來源／1主張／1團體事件／1名成員題材，仁藤萌乃@2008累計5項（非強制參考線）；0身份、人年、日期事實。總數1,345／1,358／1,063／3,942／989／2,586；分母unknown；matrix 295／294／278 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／0.11未改；詳見[H306稿](docs/research/akb-2008-30-research-student-noon-moeno-understudy-h306.md)。下一步：續查2008–2009不同地區的公開演出、媒體工作或粉絲接觸；先排除重複事件，個人材料不足時採用有來源的團體工作題材。';
const debugLine = '- **H306 research-only；指定研究validator 308/308 PASS。**一篇Note移載頁中的原作者與一名留言者各自稱看過2008-08-30昼公演，並報仁藤萌乃代演小原春香的「春が来るまで」；同頁個人證言不是官方cast或完整舞台名單。原作者對通知／排練的猜想仍標為猜測。新增1來源／1主張／1團體事件／1成員topic；0身份／人年／日期事實。總數1,345／1,358／1,063／3,942／989／2,586；matrix 295／294／278 gap／16 partial／1 reference／0 full；分母unknown。runtime／存檔／replay／0.11未改；詳見[H306稿](docs/research/akb-2008-30-research-student-noon-moeno-understudy-h306.md)。';

function insertBefore(name, anchor, addition) {
  const lines = read(name).split(/\r?\n/);
  if (lines.some((line) => line.startsWith(addition.slice(0, 22)))) throw new Error(`${name}: H306 already inserted.`);
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`${name}: anchor not found: ${anchor}`);
  lines.splice(index, 0, addition);
  write(name, lines.join('\n'));
}

insertBefore('PROGRESS.md', '- [x] H305（2026-11-15）', progressLine);
insertBefore('TASKS.md', '- [x] H305（2026-11-15）', progressLine);
insertBefore('SOURCE_INVENTORY.md', '### 2008年「キャラホビ2008」幕張・AKB48×SKE48 booth', sourceSection);

{
  const lines = read('CODEX_HANDOFF.md').split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- **最新批次：H305；'));
  if (index < 0) throw new Error('CODEX_HANDOFF.md H305 anchor not found.');
  lines[index] = handoffLine;
  write('CODEX_HANDOFF.md', lines.join('\n'));
}
{
  const lines = read('DEBUG_HANDOFF.md').split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- **H305 research-only'));
  if (index < 0) throw new Error('DEBUG_HANDOFF.md H305 anchor not found.');
  lines[index] = debugLine;
  write('DEBUG_HANDOFF.md', lines.join('\n'));
}
{
  const lines = read('README.md').split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  if (index < 0) throw new Error('README.md research status anchor not found.');
  lines[index] = '> 研究狀態（2026-11-15）：R15累積1,345來源、1,358主張、1,063團體事件、3,942成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H306續查2005–2008早期活動及地域／生活階段線索；H306以兩名個別觀眾的Note移載日誌／留言保存仁藤萌乃代演「春が来るまで」的單場題材，並與H305幕張取捨個案分開。完整cast、缺席原因及排練長短unknown。History matrix 295列（294檢查／278 gap／16 partial／1 reference／0 full）；H306後指定研究validator 308/308 PASS。相關材料research-only，runtime／存檔／replay／凍結0.11未改。';
  write('README.md', lines.join('\n'));
}

summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`;
summary.research_validation_run_at = validation.generated_at ?? validation.run_at ?? null;
summary.latest_research_batch = 'H306';
summary.latest_batch = 'H306';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_topic_counts = { '仁藤萌乃': 5 };
summary.latest_research_batch_counts = { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 1, member_years_added: 0, identities_added: 0 };
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: 'H306', validator: `${validation.passed}/${validation.checks.length} PASS`, filesUpdated: [...docs, 'output/r15-summary.json'] }, null, 2));
