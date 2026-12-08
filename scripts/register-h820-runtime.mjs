import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const budgetPath = resolve(root, 'config/qa/content-budget-matrix.json');
const matrix = JSON.parse(await readFile(matrixPath, 'utf8'));
const budget = JSON.parse(await readFile(budgetPath, 'utf8'));

if (matrix.runtime !== 'growth-0.90.0' || matrix.rows.some(row => row.id === 'H820')) {
  throw new Error('H820 registration precondition failed; inspect the current matrix before editing.');
}
if (budget.latest_2016_yukirin_tour_runtime_h820) {
  throw new Error('H820 content-budget entry already exists; refusing to overwrite it.');
}

matrix.rows.push({
  id: 'H820',
  subject: '2016 柏木由紀 1st Tour 公告、單場申請與生活容量 runtime slice',
  year_range: '2016-03-30/2016-05-29',
  source_ids: ['AKB15-S2365'],
  claim_ids: ['AKB15-C2362'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '重用Avex既有公告／claim，不新增中央史實列。六場五城、票價、售票時間、抽選與年齡票務條件均有來源；未公布實際中籤率、名額、交通成本及海外申請資格。',
  runtime_status: 'partial_mechanism',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.91.0 code-wired; static source inspection only; build, game, browser, save and replay verification not run',
  acceptance_contract: '2016-03-30以公告新聞觸發；有早年柏木由紀solo接觸者可延續個人閱讀記憶，新飯可由巡演首次接觸。玩家可免費閱讀、記錄、申請一個場次一張票、在宅關注或略過；場次以工作／課堂、家庭支援、地域層級交通與精力估算限制。官方¥6,480與兒童票務規則須顯示；每場8%抽選率及生活票費是遊戲假設，不是史實。一次只選一場為本作縮減，並非官方場次上限。只由玩家選擇的模擬中選／出行才形成個人記憶；不聲稱實際中選、成員私下回應或官方候補二次抽選。',
  evidence: [
    'AKB15-S2365',
    'AKB15-C2362',
    'akb-2016-yukirin-1st-tour-2016',
    'src/world/akb-moments-v80.ts',
    'src/world/akb-concert-schedules-v04.ts',
    'src/sim/akb-life.ts',
    'src/sim/engine-v90.ts',
    'src/sim/akb-life-v90.ts',
    'src/sim/save.ts',
    'docs/qa/h820-runtime-slice-report.md',
  ],
  shared_event_families: 1,
  candidate_families_reviewed: 0,
  source_roster_names: 0,
  owner_assignments_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 1,
  new_playable_events: 1,
  runtime_verified_contracts: 0,
  runtime_note: 'H820 adds code and one pending acceptance contract only. It is not runtime-verified or browser-played.',
});

const notApplicable = matrix.rows.filter(row => row.runtime_status === 'not_applicable_reference_study').length;
matrix.date = '2026-11-26';
matrix.runtime = 'growth-0.91.0';
matrix.current_engine = 'growth-0.91.0';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - notApplicable;
matrix.counts.fully_verified_contracts = matrix.rows.filter(row => row.runtime_status === 'fully_verified_contract').length;
matrix.counts.partial_mechanism = matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter(row => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter(row => row.runtime_status === 'reference_study_only').length;
matrix.counts.runtime_verified_contracts = matrix.rows.filter(row => row.runtime_verified === true).length;

budget.latest_2016_yukirin_tour_runtime_h820 = {
  id: 'H820',
  title: '2016 柏木由紀 1st Tour runtime slice',
  status: 'runtime_wired_unverified',
  baseline: 'H819',
  source_ids: ['AKB15-S2365'],
  claim_ids: ['AKB15-C2362'],
  existing_event_id: 'akb-2016-yukirin-1st-tour-2016',
  engine_before: 'growth-0.90.0',
  engine_after: 'growth-0.91.0',
  moments_before: 'v79',
  moments_after: 'v80',
  sources_added: 0,
  claims_added: 0,
  canonical_events_added: 0,
  member_event_rows_added: 0,
  member_year_rows_added: 0,
  runtime_moments_added: 1,
  new_playable_events: 1,
  acceptance_rows_added: 1,
  runtime_verified_contracts: 0,
  engine_snapshot_files_added: ['src/sim/engine-v90.ts', 'src/sim/akb-life-v90.ts'],
  save_schema: 1,
  save_version_added: 'growth-0.90.0',
  full_member_year_denominator: null,
  overall_completion_percent: null,
  verification: 'not run; code and matrix are marked unverified',
  unresolved: [
    'official tour lottery odds and venue capacity',
    'precise city-to-city player travel cost and duration',
    'guardian accompaniment and accompanying-ticket count',
    'overseas ticket-center eligibility',
    'official cancellation waitlist second-draw result in the gameplay flow',
    'actual as-run attendance and player exposure',
  ],
  note: 'Versioned code wiring only. One-player, one-show application and 8% per-show chance are explicit game assumptions. No build, game, browser, save/load or replay verification was run.',
};

await writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
await writeFile(budgetPath, `${JSON.stringify(budget, null, 2)}\n`, 'utf8');
console.log(`Registered H820 partial contract: ${matrix.counts.rows} rows / ${matrix.counts.checks} checks / ${matrix.counts.partial_mechanism} partial / ${matrix.counts.gap} gap / ${matrix.counts.reference_study_only} reference-only / ${matrix.counts.runtime_verified_contracts} runtime verified.`);
