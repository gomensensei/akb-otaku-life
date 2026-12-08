import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const budgetPath = resolve(root, 'config/qa/content-budget-matrix.json');
const matrix = JSON.parse(await readFile(matrixPath, 'utf8'));
const budget = JSON.parse(await readFile(budgetPath, 'utf8'));

if (matrix.runtime !== 'growth-0.91.0' || matrix.counts.rows !== 621 || matrix.counts.checks !== 619 || matrix.rows.some(row => row.id === 'H821')) {
  throw new Error('H821 precondition mismatch; refusing to append against an unexpected matrix state.');
}
if (!matrix.rows.some(row => row.id === 'H820') || budget.latest_2016_yukirin_tour_month_boundary_h821) {
  throw new Error('H820 row missing or H821 budget entry already exists; refusing duplicate registration.');
}

matrix.rows.push({
  id: 'H821',
  subject: '2016 柏木由紀 1st Tour 月內未來場次申請分支修正',
  year_range: '2016-03-30/2016-05-29',
  source_ids: ['AKB15-S2365'],
  claim_ids: ['AKB15-C2362'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '沿用Avex既有公告與H820研究；按月時間模型於2016-04-01才出現3月30日新聞，但4月1日至3日仍在一般申請窗口。',
  runtime_status: 'partial_mechanism',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.92.0 code-wired; static source trace only; no build, game, browser, save or replay verification',
  acceptance_contract: '當遊戲月度時鐘停在2016-04-01、玩家仍在官方一般申請窗口內，所選場次日期晚於當前模擬日期時，不得因整體eventMonth已到而拒絕這個未來場次。仍限選一場一位玩家、保留在宅／略過。遊戲每場8%為原有模擬假設；結果在申請後即時生成，必須明示未重現官方4月5日初回與4月8日候補結果日期；候補二次抽選、逐日時鐘及精確結果時點仍未實作。',
  evidence: [
    'AKB15-S2365',
    'AKB15-C2362',
    'akb-2016-yukirin-1st-tour-2016',
    'src/sim/akb-life.ts',
    'src/sim/engine-v91.ts',
    'src/sim/akb-life-v91.ts',
    'src/sim/engine-v90.ts',
    'src/sim/akb-life-v90.ts',
    'src/sim/save.ts',
    'docs/qa/h821-month-boundary-fix-report.md',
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
  runtime_note: 'H821 repairs an unreachable same-month application guard on the existing H820 event. It remains statically wired and unverified; official result timing and cancellation-waitlist draw are still outside runtime.',
});

const notApplicable = matrix.rows.filter(row => row.runtime_status === 'not_applicable_reference_study').length;
matrix.date = '2026-11-26';
matrix.runtime = 'growth-0.92.0';
matrix.current_engine = 'growth-0.92.0';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - notApplicable;
matrix.counts.fully_verified_contracts = matrix.rows.filter(row => row.runtime_status === 'fully_verified_contract').length;
matrix.counts.partial_mechanism = matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter(row => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter(row => row.runtime_status === 'reference_study_only').length;
matrix.counts.runtime_verified_contracts = matrix.rows.filter(row => row.runtime_verified === true).length;

budget.latest_2016_yukirin_tour_month_boundary_h821 = {
  id: 'H821',
  title: '2016 柏木由紀 1st Tour same-month future-session guard',
  status: 'runtime_wired_unverified',
  baseline: 'H820',
  source_ids: ['AKB15-S2365'],
  claim_ids: ['AKB15-C2362'],
  existing_event_id: 'akb-2016-yukirin-1st-tour-2016',
  engine_before: 'growth-0.91.0',
  engine_after: 'growth-0.92.0',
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
  engine_snapshot_files_added: ['src/sim/engine-v91.ts', 'src/sim/akb-life-v91.ts'],
  save_schema: 1,
  save_version_added: 'growth-0.91.0',
  full_member_year_denominator: null,
  overall_completion_percent: null,
  verification: 'not run; static source trace only',
  unresolved: [
    'official tour lottery odds and venue capacity',
    'official 2016-04-05 primary result date and 2016-04-08 cancellation-waitlist result are not represented by the monthly runtime clock',
    'cancellation-waitlist second draw and eligibility after the primary result',
    'exact city-to-city player travel cost and employer approval',
    'guardian accompaniment, accompanying-ticket count and overseas eligibility',
  ],
};

await writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
await writeFile(budgetPath, `${JSON.stringify(budget, null, 2)}\n`, 'utf8');
console.log(`Registered H821: ${matrix.counts.rows} rows / ${matrix.counts.checks} checks / ${matrix.counts.partial_mechanism} partial / ${matrix.counts.gap} gaps / ${matrix.counts.reference_study_only} references / 0 runtime verified.`);
