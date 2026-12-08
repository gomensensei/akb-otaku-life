import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const backupDir = 'output/r15/backups/H512-2026-11-19-preapply';
const qaPath = 'docs/qa/history-interactions.md';
const qaBackup = resolve(root, backupDir, qaPath.replaceAll('/', '__'));
if (!existsSync(qaBackup)) {
  mkdirSync(dirname(qaBackup), { recursive: true });
  copyFileSync(resolve(root, qaPath), qaBackup);
}

const matrix = json('config/qa/history-interaction-matrix.json');
const summary = json('output/r15-summary.json');
if (summary.latest_research_batch !== 'H512' || matrix.rows.at(-1)?.id !== 'H512') throw new Error('Unexpected current H512 state.');
matrix.date = '2026-11-19';
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.sources = 2076;
summary.claims = 2191;
summary.group_event_research_rows = 1557;
summary.member_event_candidates = 5404;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
put('config/qa/history-interaction-matrix.json', matrix);
put('output/r15-summary.json', summary);

let qa = read(qaPath);
qa = qa.replace('R15更新（2026-11-18）', 'R15更新（2026-11-19）');
qa = qa.replace('498列／497項檢查／480項研究缺口', '499列／498項檢查／481項研究缺口');
qa = qa.replace('H487–H511增補', 'H487–H512增補');
const h511Link = '[H511東京あいさつフェスタPC申請門檻](../research/akb-2006-tokyo-greetings-festa-pc-application-h511.md)';
const h512Link = '[H512東京あいさつフェスタ成行與粉絲兩曲記憶](../research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md)';
if (!qa.includes(h512Link)) qa = qa.replace(`${h511Link}均屬研究／創作草案`, `${h511Link}、${h512Link}均屬研究／創作草案`);
write(qaPath, qa);
console.log(JSON.stringify({ matrix: matrix.counts, summary: { sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows, members: summary.member_event_candidates }, qaUpdated: qa.includes(h512Link), backup: backupDir }, null, 2));
