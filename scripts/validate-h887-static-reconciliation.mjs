import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const must = (condition, message) => { if (!condition) throw new Error(message); };
const ids = (file) => read(file);
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  crosswalk: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h887.json',
  h865: 'output/h887/h865-opportunity-scan.json',
  history: 'config/qa/history-interaction-matrix.json',
  budget: 'config/qa/content-budget-matrix.json',
  playable: 'config/qa/playable-slice-matrix.json',
};
const sourceRows = ids(files.sources);
const claims = ids(files.claims);
const events = ids(files.events);
const memberEvents = ids(files.memberEvents);
const crosswalk = read(files.crosswalk);
const h865 = read(files.h865);
const history = read(files.history);
const budget = read(files.budget);
const playable = read(files.playable);
const take = (rows, id) => rows.find((row) => row.id === id);
const h887SourceIds = ['AKB15-S2402', 'AKB15-S2403'];
const h887ClaimIds = ['AKB15-C2400', 'AKB15-C2401'];
must(h887SourceIds.every((id) => take(sourceRows, id)), 'Expected H887 sources are missing.');
must(h887ClaimIds.every((id) => take(claims, id)), 'Expected H887 claims are missing.');
must(take(events, 'akb-2013-so-long-first-televised-performance'), 'H887 central event is missing.');
const owner = take(memberEvents, 'akb15-member-h887-so-long-tv-shinoda-fa184c895afe');
must(owner?.member_id === 'akb-person:fa184c895afe' && owner.member_year === 2013, 'H887 owner link does not resolve to 篠田麻里子 2013.');
must(owner.topic_group === 'akb_2013_so_long_first_televised_performance_2013_01_22' && owner.playability.includes('research_only'), 'H887 topic/playability boundary drifted.');
must(crosswalk.event.owner_credits_added === 1 && crosswalk.counts.floors_crossed.includes('akb-person:fa184c895afe@2013'), 'H887 crosswalk owner/floor accounting drifted.');
must(h865.baseline.rows === 1413 && h865.baseline.rows_meeting_floor === 778 && h865.baseline.minimum_assignment_gap_slots === 1210 && h865.baseline.preferred_assignment_gap_slots === 2571, 'H865 H887 effective-union totals drifted.');
must(h865.priority_deficits_by_year['2013']?.rows === 22 && h865.priority_deficits_by_year['2013']?.gap_slots === 68, 'H865 2013 deficit totals drifted.');
const historyRow = take(history.rows, 'H887');
must(historyRow && history.counts.rows === 666 && history.counts.checks === 664 && history.counts.reference_study_only === 47 && history.counts.runtime_verified_contracts === 0, 'History matrix H887 counts/status drifted.');
must(budget.latest_2013_so_long_tv_performance_h887?.updated_group_topic_lower_bound === 10 && budget.latest_2013_so_long_tv_performance_h887.runtime_moments_added === 0, 'Content budget H887 research-only lower bound drifted.');
const criteria = playable.features.reduce((sum, feature) => sum + (feature.acceptance?.length ?? 0), 0);
must(playable.features.length === 185 && criteria === 1749 && playable.features.every((feature) => feature.id !== 'H887'), 'Playable matrix changed or incorrectly lists H887 as playable.');
must(crosswalk.counts.runtime_events_added === 0 && crosswalk.runtime_verified === false, 'H887 must remain research-only and runtime-unverified.');
const runtimeMomentFiles = fs.readdirSync(path.join(root, 'src/world')).filter((file) => /^akb-moments-v\d+\.ts$/.test(file));
must(runtimeMomentFiles.every((file) => !fs.readFileSync(path.join(root, 'src/world', file), 'utf8').includes('akb-2013-so-long-first-televised-performance')), 'H887 central research event leaked into runtime moments.');

const prewrite = read('output/h887/prewrite-2026-11-30/manifest.json');
const backupMismatches = prewrite.files.filter((entry) => {
  const backupPath = path.join(root, entry.backup);
  if (!fs.existsSync(backupPath)) return true;
  const bytes = fs.readFileSync(backupPath);
  return bytes.length !== entry.bytes || crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase() !== entry.sha256;
}).map((entry) => entry.source);
must(backupMismatches.length === 0, `H887 prewrite backup mismatch: ${backupMismatches.join(', ')}`);

const results = [
  { id: 'H887-SOURCE-CLAIM-EVENT', status: 'PASS', note: '2 source rows, 2 claim rows, 1 central event, 1 member-event checked.' },
  { id: 'H887-OWNER-UNION', status: 'PASS', note: '篠田麻里子 2013 crosses 7/8 to 8/8; known-row 778/1,413; minimum/preferred gap 1,210/2,571; 2013 gap 22 rows/68 slots.' },
  { id: 'H887-HISTORY-BUDGET', status: 'PASS', note: 'History 666/664 with 47 reference-only; 2013 research lower bound 10; denominator unknown.' },
  { id: 'H887-PLAYABLE-BOUNDARY', status: 'PASS', note: `Playable remains ${playable.features.length} features/${criteria} criteria; H887 absent; runtime verified remains 0.` },
  { id: 'H887-PREWRITE-HASH', status: 'PASS', note: `All ${prewrite.files.length} backed-up sources match their SHA-256 and byte sizes.` },
  { id: 'H887-EXECUTION-SCOPE', status: 'NOT_RUN', note: 'No compiler, build, tests, browser, gameplay, save/load, replay, or R15 run.' },
];
const output = {
  batch: 'H887',
  date: '2026-11-30',
  status: 'static_reconciliation_passed_research_only',
  source_file: files.sources,
  results,
  known_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_verified_contracts: history.counts.runtime_verified_contracts,
  playable_features: playable.features.length,
  playable_acceptance_criteria: criteria,
  prewrite_backup_mismatches: backupMismatches,
};
fs.mkdirSync(path.join(root, 'output/h887'), { recursive: true });
fs.writeFileSync(path.join(root, 'output/h887/static-reconciliation-2026-11-30.json'), `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: output.batch, status: output.status, checks: results.length, prewrite_files: prewrite.files.length }, null, 2));
