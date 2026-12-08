import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const docs = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md',
  'docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md',
  'output/r15-summary.json',
];
const backupDir = 'output/r15/backups/H512-2026-11-19-prefinalize';
if (!existsSync(resolve(root, backupDir))) mkdirSync(resolve(root, backupDir), { recursive: true });
for (const path of docs) {
  const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const validation = json('output/r15/research-validation.json');
const matrix = json('config/qa/history-interaction-matrix.json');
const summary = json('output/r15-summary.json');
const h512 = validation.checks.find((row) => row.name.startsWith('H512 '));
must(summary.latest_research_batch === 'H512' && validation.passed === 519 && validation.failed === 0 && h512?.status === 'PASS', 'H512 finalization requires the current 519/519 validation pass.');
must(matrix.counts.rows === 499 && matrix.counts.checks === 498 && matrix.counts.gap === 481 && matrix.counts.reference_study_only === 2 && matrix.counts.runtime_verified_contracts === 0, 'H512 matrix counters changed unexpectedly.');

const checkpointZh = `## H512｜東京あいさつフェスタ成行與一位觀眾的兩曲記憶（研究驗收519/519 PASS）\n\n- 福生市《広報ふっさ》2006-08-01活動後報告確認7月9日東京あいさつフェスタ在東京都体育館舉行，概述知事訊息、地方問候運動報告與測驗；該市報沒有提AKB48。官方AKB Chronicle確認AKB團體參與；一位同期粉絲網誌的搜尋索引摘錄記錄兩曲《会いたかった》《未来の扉》、三樓觀看及一位愛知遠征同行者，但原頁cache miss，故只作單一作者回憶，非官方歌單或完整現場名單。\n- 更新H511同一場團體事件，沒有重複造事件；不把20名預定supporters升格為實際出席，也不把文中對增山加彌乃的評論當個人出席證據。新增2來源／2主張／1矩陣研究缺口；0新成員候選／身份／人年／日期presence。索引2076來源／2191主張／1557群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣499列／498 checks／481 gaps。\n- 指定研究驗收器 node scripts/validate-r15-research.mjs：519/519 PASS、0 FAIL。這只驗研究索引與凍結版本完整性；runtime／存檔／replay／v0.11未改，完整故事實玩驗收仍為0。見[H512研究稿](docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md)。\n\n`;
const checkpointEn = `## Latest research checkpoint — H512 (validator 519/519 PASS)\n\nH512 enriches the existing July 9, 2006 Tokyo Greetings Festa record rather than creating a duplicate event. The directly opened City of Fussa August 1 municipal report confirms the civic festival took place and summarizes its greetings-program context; it does not mention AKB48. The official AKB Chronicle confirms group participation. One contemporaneous attendee blog is available only as a search-index excerpt after a direct-page cache miss; it attributes a two-song mini-concert (会いたかった / 未来の扉), a third-floor viewpoint and an Aichi-origin companion to that single writer. These details are not an official setlist, complete cast, ticket rule or representative fan route. The 20 names in H511 remain announced/planned only; no named attendance is inferred. Added two sources, two claims and one matrix gap; no member candidates, identities, member-years or date-presence facts. Totals: 2,076 sources / 2,191 claims / 1,557 group events / 5,404 member candidates; 421 identities / 1,298 known source-backed member-years (complete denominator unknown) / 3,612 date facts; matrix 499 rows / 498 checks / 481 gaps. Research-only; runtime/save/replay/frozen v0.11 unchanged; playable story acceptance remains zero. See [H512 report](docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md).\n\n`;
const inventory = `## H512新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2077 | 福生市《広報ふっさ》No.716，第8頁活動後報告 | https://www.city.fussa.tokyo.jp/_res/projects/default_project/_page_/001/000/284/98.pdf | A；2006-08-01官方市報，直接開啟；確認東京あいさつフェスタ已於7月9日舉行及其公民節目，不提AKB演出或名單。 |\n| AKB15-S2078 | ゆめのある子応援日記：第1回東京あいさつフェスタ＠東京体育館 | https://rero9126.hatenablog.com/entry/20060709/asyoulike | D；同期個人文章僅存搜尋索引摘錄，原頁cache miss；兩曲歌單、三樓位置與愛知同行者只歸因一名作者。 |\n| AKB15-S2076／S308（重用） | AKB Official Blog預告／官方Chronicle | https://ameblo.jp/akihabara48/entry-10014137762.html ／ https://www.akb48.co.jp/about/chronicle/ | H511既有來源重用；預定20人名單不等於個別成行名單，Chronicle只確認團體參與。 |\n\n`;
const reportSummary = `# H512研究摘要｜東京あいさつフェスタ成行與一位觀眾的兩曲記憶\n\n福生市2006年8月市報直接確認東京あいさつフェスタ已舉行，並描述問候運動相關節目；市報不提AKB48。官方AKB Chronicle確認AKB團體參與。一位同期網誌作者的搜尋索引摘錄記錄《会いたかった》與《未来の扉》、三樓觀看及愛知同行者；原頁cache miss，不能升格成官方歌單、完整陣容或普遍粉絲經驗。H512更新H511同場事件，不另建事件，也不把預定supporters當出席名單。新增2來源／2主張／1矩陣缺口；0成員候選、人年、身份及日期presence。索引2076來源／2191主張／1557群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣499列／498 checks／481 gaps。指定研究驗收519/519 PASS；research-only。詳見[H512研究稿](docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md)。\n\n`;

const prependOnce = (path, text, marker) => { const current = read(path); if (!current.includes(marker)) write(path, text + current); };
for (const path of ['README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) prependOnce(path, checkpointEn, 'Latest research checkpoint — H512');
for (const path of ['PROGRESS.md', 'TASKS.md']) prependOnce(path, checkpointZh, '## H512｜');
prependOnce('SOURCE_INVENTORY.md', inventory, '## H512新增來源');
prependOnce('RESEARCH_REPORT.md', reportSummary, '# H512研究摘要');

const zhQaCheckpoint = '本頁R15契約目前以H19–H21列出三項整體驗收面向；**完整故事／遊戲實玩驗收仍為0**。來源與人年研究ledger則有499列／498項檢查／481項研究缺口，兩種列數不可混作可玩覆蓋率。';
let qa = read('docs/qa/history-interactions.md');
must(qa.startsWith('# 史實互動驗收矩陣：R15更新（2026-11-19）'), 'QA matrix H512 date header is missing.');
must(qa.includes(zhQaCheckpoint) && qa.includes('H512東京あいさつフェスタ成行與粉絲兩曲記憶'), 'QA matrix counts or H512 link are missing.');
write('docs/qa/history-interactions.md', qa);

let report = read('docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md');
report = report.replace('矩陣499列／498 checks／481 gaps。指定研究驗收器通過前，此稿不視為驗收完成。', '矩陣499列／498 checks／481 gaps。指定研究驗收器519/519 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表遊戲可玩或瀏覽器實玩。runtime／存檔／replay未改。');
must(report.includes('指定研究驗收器519/519 PASS'), 'H512 report must record the actual validator result.');
write('docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md', report);

summary.h512_validated = true;
summary.h512_validation_passed = validation.passed;
summary.h512_validation_failed = validation.failed;
summary.h512_validation_scope = validation.scope;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '519/519 PASS after H512; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.';
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.latest_research_validation_check = h512.name;
summary.latest_research_batch_runtime_changed = false;
summary.latest_batch_runtime_changed = false;
put('output/r15-summary.json', summary);

console.log(JSON.stringify({ batch: 'H512', validation: `${validation.passed}/${validation.passed + validation.failed}`, counts: { sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, matrix: matrix.counts }, updated: docs.length, runtimeChanged: false, backup: backupDir }, null, 2));
