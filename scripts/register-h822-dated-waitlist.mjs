import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const budgetPath = resolve(root, 'config/qa/content-budget-matrix.json');
const matrix = JSON.parse(await readFile(matrixPath, 'utf8'));
const budget = JSON.parse(await readFile(budgetPath, 'utf8'));

if (matrix.runtime !== 'growth-0.92.0' || matrix.counts.rows !== 622 || matrix.counts.checks !== 620 || matrix.rows.some(row => row.id === 'H822')) {
  throw new Error('H822 precondition mismatch; refusing to append against an unexpected matrix state.');
}
if (!matrix.rows.some(row => row.id === 'H821') || budget.latest_2016_yukirin_tour_dated_waitlist_h822) {
  throw new Error('H821 row missing or H822 budget entry already exists; refusing duplicate registration.');
}

matrix.rows.push({
  id: 'H822',
  subject: '2016 柏木由紀 1st Tour 初回／候補二次抽選日期支線',
  year_range: '2016-03-30/2016-05-29',
  source_ids: ['AKB15-S2365'],
  claim_ids: ['AKB15-C2362'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '重用Avex一般發售公告既有時程：2016-04-05初回結果、4月8日キャンセル待ち二次抽選結果；中選率不明。',
  runtime_status: 'partial_mechanism',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.93.0 code-wired; static source trace only; no build, gameplay, browser, save or replay verification',
  acceptance_contract: '單場申請後，月度advance在2016-04-05結果日期暫停，先呈現一次遊戲初回抽選。玩家在原申請時可選只參加初回或一併登記候補；只有初回遊戲未中且曾登記候補，才於2016-04-08再呈現一個獨立遊戲抽選，初回中選者不得再抽。每次8%為遊戲假設，個人結果是虛構模擬，不是史實；維持免費閱讀、在宅、略過與拒絕保留分支，並把結果日期與玩家選中的同一場次保留下來。',
  evidence: [
    'AKB15-S2365',
    'AKB15-C2362',
    'akb-2016-yukirin-1st-tour-2016',
    'src/sim/akb-life.ts',
    'src/world/akb-concert-schedules-v05.ts',
    'src/sim/engine.ts',
    'src/sim/engine-v92.ts',
    'src/sim/akb-life-v92.ts',
    'src/sim/save.ts',
    'docs/qa/h822-dated-waitlist-report.md',
  ],
  shared_event_families: 0,
  candidate_families_reviewed: 0,
  source_roster_names: 0,
  owner_assignments_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  runtime_note: 'H822 adds date-aware initial and cancellation-waitlist game draws to the existing H820 moment. It remains statically wired and unverified; the simulation does not claim a historical player result or official odds.',
});

const notApplicable = matrix.rows.filter(row => row.runtime_status === 'not_applicable_reference_study').length;
matrix.date = '2026-11-26';
matrix.runtime = 'growth-0.93.0';
matrix.current_engine = 'growth-0.93.0';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - notApplicable;
matrix.counts.fully_verified_contracts = matrix.rows.filter(row => row.runtime_status === 'fully_verified_contract').length;
matrix.counts.partial_mechanism = matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter(row => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter(row => row.runtime_status === 'reference_study_only').length;
matrix.counts.runtime_verified_contracts = matrix.rows.filter(row => row.runtime_verified === true).length;

budget.latest_2016_yukirin_tour_dated_waitlist_h822 = {
  id: 'H822',
  title: '2016 柏木由紀 1st Tour two dated simulated draws',
  status: 'runtime_wired_unverified',
  baseline: 'H821',
  source_ids: ['AKB15-S2365'],
  claim_ids: ['AKB15-C2362'],
  existing_event_id: 'akb-2016-yukirin-1st-tour-2016',
  engine_before: 'growth-0.92.0',
  engine_after: 'growth-0.93.0',
  moments_before: 'v80',
  moments_after: 'v80',
  sources_added: 0,
  claims_added: 0,
  canonical_events_added: 0,
  member_event_rows_added: 0,
  member_year_rows_added: 0,
  runtime_moments_added: 0,
  new_playable_events: 0,
  acceptance_rows_added: 1,
  runtime_verified_contracts: 0,
  engine_snapshot_files_added: ['src/sim/engine-v92.ts', 'src/sim/akb-life-v92.ts'],
  save_schema: 1,
  save_version_added: 'growth-0.92.0',
  full_member_year_denominator: null,
  overall_completion_percent: null,
  verification: 'not run; static trace and file inventory only',
  unresolved: [
    'official ticket lottery odds and capacity',
    'individual historical draw results are not available and are not simulated as fact',
    'exact day-level life/work settlement remains month-based outside the two ticket result interrupts',
    'guardian accompaniment, companion-ticket costs and overseas eligibility',
  ],
};

await writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
await writeFile(budgetPath, `${JSON.stringify(budget, null, 2)}\n`, 'utf8');
console.log(`Registered H822: ${matrix.counts.rows} rows / ${matrix.counts.checks} checks / ${matrix.counts.partial_mechanism} partial / ${matrix.counts.gap} gaps / ${matrix.counts.reference_study_only} references / 0 runtime verified.`);
