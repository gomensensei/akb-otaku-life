import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const readText = (path) => readFileSync(path, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const checks = [];
const check = (id, condition, evidence) => checks.push({ id, status: condition ? 'PASS' : 'FAIL', evidence });
const contains = (text, pattern) => text.includes(pattern);
const sourceId = 'AKB15-S364';
const claimId = 'AKB15-C2316';
const eventId = 'ske48-2015-jurina-ske-only-radio-announcement';
const memberEventId = 'akb15-member-ske48-only-announcement-d6bade0931c7';
const memberId = 'akb-person:d6bade0931c7';
const personYearId = `${memberId}@2015`;
const topic = 'ske48_2015_exclusive_focus_announcement';

const packageJson = readJson('package.json');
const lock = readJson('package-lock.json');
const engine = readText('src/sim/engine.ts');
const save = readText('src/sim/save.ts');
const life = readText('src/sim/akb-life.ts');
const moments73 = readText('src/world/akb-moments-v73.ts');
const members43 = readText('src/world/akb-members-v43.ts');
const moments72 = readJson('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h733.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const roster = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const approvals = readJson('data/research/2026-10-25-member-chronology/member-date-evidence-approvals.json');
const reconciliation = readJson('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h734.json');
const playable = readJson('config/qa/playable-slice-matrix.json');
const history = readJson('config/qa/history-interaction-matrix.json');
const vertical = readJson('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h734.json');
const profile = coverage.members.find((row) => row.id === memberId);
const year = coverage.member_years.find((row) => row.id === personYearId);
const cohort = coverage.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
const registerCohort = roster.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
const momentId = 'ske48-jurina-exclusive-announcement-2015';
const featureId = 'H734-2015-jurina-ske-exclusive-report-callback';
const historyRow = history.rows.find((row) => row.id === 'H734');
const feature = playable.features.find((row) => row.id === featureId);

check('H734-01', packageJson.version === '0.84.0' && lock.packages[''].version === '0.84.0', 'package.json and package-lock.json both declare 0.84.0');
check('H734-02', contains(engine, "export const ENGINE_VERSION = 'growth-0.84.0'") && contains(engine, "export const PREVIOUS_ENGINE_VERSION = 'growth-0.83.0'"), 'active engine is 0.84 and previous alias is 0.83');
check('H734-03', ['v83.create(config)', 'v83.resources(', 'v83.choiceReason(', 'v83.command('].every((token) => contains(engine, token)), '0.83 routes remain present in create/resources/choiceReason/command dispatchers');
check('H734-04', contains(save, 'PREVIOUS_ENGINE_VERSION') && contains(save, 'schema:z.literal(1)') && contains(save, 'engine:z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION') && contains(engine, "export const ENGINE_VERSION = 'growth-0.84.0'") && contains(engine, "export const PREVIOUS_ENGINE_VERSION = 'growth-0.83.0'"), 'schema 1 uses active and previous engine aliases provided by the engine module');

const frozenManifest = readJson('output/h734/frozen-v83-sha256.json');
const frozenChecks = frozenManifest.map(({ path, sha256 }) => {
  const actual = createHash('sha256').update(readFileSync(path)).digest('hex').toUpperCase();
  return { path, expected: sha256, actual, matches: actual === sha256 };
});
check('H734-05', frozenChecks.length === 2 && frozenChecks.every((row) => row.matches), 'frozen v83 engine/life SHA-256 matches the manifest');
check('H734-06', existsSync('output/h734/prewrite-2026-11-24/manifest.json') && existsSync('output/h734/prewrite-2026-11-24/src/sim/engine.ts') && existsSync('output/h734/prewrite-2026-11-24/data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'prewrite snapshots include active engine and chronology files');

const source = sources.find((row) => row.id === sourceId);
const claim = claims.find((row) => row.id === claimId);
const event = events.find((row) => row.id === eventId);
const memberEvent = memberEvents.find((row) => row.id === memberEventId);
check('H734-07', !!source && contains(source.url ?? '', 'oricon.co.jp/news/2061058/full') && contains(source.observed_via ?? '', '2015-10-22'), 'source S364 points to the directly reopened contemporaneous ORICON report');
check('H734-08', !!claim && claim.event_date === '2015-10-21' && claim.known_since === '2015-10-22' && claim.source_ids?.includes(sourceId) && contains(claim.scope, '不等於兼任關係即日終止'), 'claim separates event date, publication date and unresolved effective date');
check('H734-09', !!event && event.event_date === '2015-10-21' && event.known_since === '2015-10-22' && event.playability === 'research_only' && event.source_ids?.includes(sourceId), 'central event remains research_only and source-backed');
check('H734-10', !!memberEvent && memberEvent.member_id === memberId && memberEvent.cohort === 'SKE48 1期' && memberEvent.member_year_counted === true && memberEvent.source_ids?.includes(sourceId) && !contains(memberEvent.scope_note, '離隊日已確定'), 'member event stays in SKE48 1期 with one date and no tenure inference');
check('H734-11', !!profile && profile.cohort_memberships?.some((row) => row.cohort_label === 'SKE48 1期' && row.membership_years_verified?.includes(2015) && row.membership_intervals_verified?.some((item) => item.activity_presence_at === '2015-10-21' && item.valid_from === null && item.valid_to === null)) && profile.membership_years_verified?.includes(2015), '2015 is indexed as a date-specific activity in the SKE48 1期 profile without creating tenure');
check('H734-12', !!year && year.counted_topic_count === 1 && year.counted_topic_ids?.length === 1 && year.counted_topic_ids[0] === topic && year.required_topic_count === 2 && year.coverage_status === 'below_minimum_no_forced_followup', 'member-year credit is exactly one topic, below the non-mandatory two-topic target');
check('H734-13', !!profile && profile.coverage_status_by_year?.['2015'] === 'below_minimum_no_forced_followup' && profile.event_count_by_verified_year?.['2015'] === 1 && profile.member_event_candidates?.some((row) => row.id === memberEventId && row.counted_toward_member_year_target), 'member summary, topic candidate and year coverage indexes agree');
check('H734-14', !!cohort && cohort.member_event_candidate_ids?.includes(memberEventId) && cohort.member_event_candidate_record_count === cohort.member_event_candidate_ids.length && cohort.member_year_record_ids?.includes(personYearId) && cohort.known_verified_member_year_count === cohort.member_year_record_ids.length, 'SKE48 1期 cohort candidate/year IDs and counts agree');

const dateFact = roster.date_evidence.find((row) => row.member_id === memberId && row.topic_group === topic);
check('H734-15', !!dateFact && dateFact.date_value === '2015-10-21' && dateFact.fact_type === 'source_linked_lifecycle_topic_date' && dateFact.source_ids?.includes(sourceId) && contains(dateFact.interpretation, 'not a joining/departure date'), 'date register holds one source-linked public topic date only');
check('H734-16', roster.counts.known_date_presence_member_year_records === coverage.member_years.length && roster.counts.member_date_evidence_facts === roster.date_evidence.length && roster.counts.sourced_lifecycle_topic_date_fact_count === roster.date_evidence.filter((row) => row.fact_type === 'source_linked_lifecycle_topic_date').length, 'global date register counters reconcile to stored rows');
check('H734-17', !!registerCohort && registerCohort.date_presence_member_year_records === 11 && registerCohort.sourced_lifecycle_topic_date_fact_count === 3 && approvals.records.some((row) => row.id === 'H734-jurina-2015-radio-activity'), 'SKE cohort date counts and date-evidence decision record are synchronized');
check('H734-18', coverage.counts.known_verified_member_year_records === 1331 && coverage.counts.verified_member_year_denominator === null && coverage.counts.source_member_event_candidate_rows === 5691 && coverage.counts.member_years_meeting_assigned_topic_target === 741 && coverage.counts.member_years_below_assigned_topic_target === 590, 'member-year total, open denominator, candidate count and target-status counts remain coherent');
check('H734-19', reconciliation.selection.candidate_families_compared === 1 && reconciliation.selection.alternatives_considered.length === 0 && reconciliation.budget.candidate_comparison_pool === 1 && reconciliation.budget.existing_candidate_reserve_after.families === 18 && reconciliation.budget.existing_candidate_reserve_after.assignment_leads === 50 && reconciliation.budget.remaining_topic_assignment_slots_after === 1689, 'candidate comparison records one actual family and preserves the reserve');

check('H734-20', contains(moments73, "import {AKB_MOMENTS as V72}") && contains(moments73, 'id:SKE_EXCLUSIVE_ANNOUNCEMENT') && contains(moments73, "available:'2015-10-22'") && contains(moments73, "date:'2015-10-21'") && contains(moments73, 'exposureChance:0.24') && contains(moments73, "quote:'SKE専任、SKE一本で行く'"), 'one 2015 report moment separates known date from simulated exposure chance');
check('H734-21', contains(members43, "akb-members-v42") && contains(members43, `groupLabel:'SKE48 1期'`) && contains(members43, `evidenceFrom:'2015-10-22'`) && contains(members43, `selectableThrough:'2015-10-22'`) && !contains(members43, 'joinedAt'), 'member roster v43 adds a one-day event scope without inventing an interval');
check('H734-22', contains(life, "'ske-exclusive-report-read'") && contains(life, "'ske-exclusive-arc-compare'") && contains(life, "'ske-exclusive-headline-save'"), 'all three H734 response IDs are declared in the choice type');
check('H734-23', contains(life, "SKE_EXCLUSIVE_RESPONSES=new Set(['ske-exclusive-report-read','ske-exclusive-arc-compare','ske-exclusive-headline-save'])") && contains(life, 'SKE_EXCLUSIVE_RESPONSES.has(e.response)'), 'new response IDs share event interest/memory bookkeeping and handler');
check('H734-24', contains(life, 'ske-exclusive-arc-compare') && contains(life, "memory.id==='oogoe-diamond-2008'") && contains(life, '若你較晚才入坑'), '2008 callback is conditional and late-entry route does not fabricate an earlier fan history');
check('H734-25', contains(life, '不代表看過直播、出席活動、改變成員職涯') && contains(life, 'AKB15-C2316'), 'response narration separates player memory from actual member career and source facts');
check('H734-26', moments72.runtime_catalog_count_after_code_change === 344 && vertical.base_to_addition.additions.new_runtime_moments === 1 && vertical.base_to_addition.additions.playable_features === 151, 'H734 version/cataloque/feature increment agrees with H733 baseline');

const expectedAcceptance = 17;
check('H734-27', !!feature && feature.acceptance.length === expectedAcceptance && feature.acceptance.every((row) => row.implemented && row.runtime_verified === false) && feature.runtime_verified === false, 'Playable matrix H734 row has 17 implemented-but-unverified criteria');
check('H734-28', playable.engine_version === 'growth-0.84.0' && playable.features.length === 151 && playable.features.filter((row) => row.id === featureId).length === 1, 'playable matrix version and unique feature count reconcile');
check('H734-29', !!historyRow && historyRow.runtime_status === 'partial_mechanism' && historyRow.runtime_verified === false && historyRow.partial_mechanism_verified === false && historyRow.evidence.includes(`data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`), 'history matrix labels H734 partial, source-backed and not runtime verified');
check('H734-30', history.runtime === 'growth-0.84.0' && history.counts.rows === history.rows.length && history.counts.checks === history.rows.length && history.counts.partial_mechanism === history.rows.filter((row) => row.runtime_status === 'partial_mechanism').length && history.counts.gap === history.rows.filter((row) => row.runtime_status === 'gap').length && history.counts.reference_study_only === history.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length && history.counts.runtime_verified_contracts === 0, 'history matrix aggregate counts match its rows and status values');
check('H734-31', vertical.runtime_verified === false && vertical.criteria.length === expectedAcceptance && vertical.criteria.every((row) => row.implemented && row.runtime_verified === false) && vertical.compatibility.save_schema === 1 && vertical.candidate_budget.full_member_year_denominator === null, 'runtime manifest does not upgrade static wiring into gameplay or save verification');
check('H734-32', existsSync('docs/research/akb-2015-ske-exclusive-runtime-h734.md') && existsSync('docs/qa/h734-ske-exclusive-report.md') && existsSync('PROGRESS.md') && existsSync('TASKS.md') && existsSync('CODEX_HANDOFF.md') && existsSync('DEBUG_HANDOFF.md'), 'research/QA/progress/task/handoff artifacts are present');

const passed = checks.filter((row) => row.status === 'PASS').length;
const failed = checks.length - passed;
const report = { id: 'H734-static-audit', date: '2026-11-24', scope: 'source/data/code/version/matrix/backup static inspection only', passed, failed, checks, frozen_sha256: frozenChecks, runtime_verified: false, note: 'No TypeScript compile, build, tests, browser, gameplay, save/load, old-save import, or replay was run.' };
writeFileSync('output/h734/static-audit-2026-11-24.json', `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(`H734 static audit: ${passed}/${checks.length} PASS, ${failed} FAIL`);
for (const row of checks.filter((item) => item.status === 'FAIL')) console.log(`${row.id} FAIL: ${row.evidence}`);
if (failed > 0) process.exitCode = 1;
