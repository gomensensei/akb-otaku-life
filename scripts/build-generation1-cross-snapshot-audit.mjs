import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, data) => {
  const target = resolve(root, path);
  mkdirSync(resolve(target, '..'), { recursive: true });
  writeFileSync(target, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
};

const base = 'data/research/2026-10-25-member-chronology';
const akb = 'data/research/2026-10-25-akb-milestones';
const scopeData = read(`${base}/cohort-roster-scope-evidence.json`);
const coverage = read(`${base}/member-year-coverage.json`);
const rosterRegister = read(`${base}/member-roster-register.json`);
const claims = read(`${akb}/claims.json`);
const sources = read(`${akb}/sources.json`);
const groupEvents = read(`${akb}/events.json`);
const memberEvents = read(`${akb}/member-events.json`);
const claimsById = new Map(claims.map((row) => [row.id, row]));
const sourcesById = new Map(sources.map((row) => [row.id, row]));
const scopesById = new Map(scopeData.scopes.map((row) => [row.id, row]));
const requireValue = (value, message) => { if (!value) throw new Error(message); };

const ids = {
  audition: 'akb-2005-10-30-first-generation-final-audition-pass-count',
  a1: 'akb-2005-team-a-first-stage-official-recording-cast-snapshot',
  opening: 'akb-2005-12-08-former-member-retrospective-opening-stage-named-snapshot',
  a2: 'akb-2006-team-a-a2-official-recording-cast-search-index-snapshot',
  a3: 'akb-2006-team-a-a3-official-recording-cast-search-index-snapshot',
};
const getScope = (id) => {
  const scope = scopesById.get(id);
  requireValue(scope, `Missing source-bounded roster scope: ${id}`);
  return scope;
};
requireValue(scopeData.scopes.length === 9, `Expected the H273 baseline of 9 scopes, found ${scopeData.scopes.length}`);

const audition = getScope(ids.audition);
const a1 = getScope(ids.a1);
const opening = getScope(ids.opening);
const a2 = getScope(ids.a2);
const a3 = getScope(ids.a3);
const c01 = claimsById.get('AKB15-C01');
const c1198 = claimsById.get('AKB15-C1198');
const c1304 = claimsById.get('AKB15-C1304');
const c03 = claimsById.get('AKB15-C03');
const c286 = claimsById.get('AKB15-C286');
const c521 = claimsById.get('AKB15-C521');
requireValue(c01?.event_date === '2005-10-30' && c01.claim.includes('24人') && c01.claim.includes('不提供24人姓名'), 'The final-audition count must remain an unnamed 24-person scope');
requireValue(c1198?.event_date === '2005-12-07' && c1198.claim.includes('20人') && c1198.claim.includes('72名'), 'The official rehearsal and opening-ceremony counts must remain separate');
requireValue(c1304?.event_date === '2005-12-08' && c1304.source_ids.includes('AKB15-S1293'), 'The opening-day named list must retain its former-member retrospective source');
requireValue(c03?.source_ids.includes('AKB15-S02') && c286?.source_ids.includes('AKB15-S309') && c521?.source_ids.includes('AKB15-S534'), 'The three stage-credit scopes must retain their source claims');
requireValue(audition.official_scoped_count === 24 && audition.member_name_rows.length === 0, 'Audition scope must have a count only and no fabricated names');
requireValue([a1, a2, a3, opening].every((row) => row.member_name_rows.length === 20), 'Each bounded named snapshot must contain 20 names');

const snapshots = [
  { key: 'opening_retrospective_2005_12_08', scope: opening, claimId: 'AKB15-C1304', sourceLevel: sourcesById.get('AKB15-S1293')?.source_level },
  { key: 'team_a_a1_recording_credits', scope: a1, claimId: 'AKB15-C03', sourceLevel: sourcesById.get('AKB15-S02')?.source_level },
  { key: 'team_a_a2_recording_credits', scope: a2, claimId: 'AKB15-C286', sourceLevel: sourcesById.get('AKB15-S309')?.source_level },
  { key: 'team_a_a3_recording_credits', scope: a3, claimId: 'AKB15-C521', sourceLevel: sourcesById.get('AKB15-S534')?.source_level },
];
const namesFor = (row) => new Set(row.member_name_rows.map((member) => member.name_ja));
const a1Names = namesFor(a1);
const a2Names = namesFor(a2);
const a3Names = namesFor(a3);
const openingNames = namesFor(opening);
const sameSet = (left, right) => left.size === right.size && [...left].every((value) => right.has(value));
requireValue(sameSet(a1Names, a2Names) && sameSet(a1Names, a3Names), 'A1/A2/A3 recording-credit lists must remain the same bounded set');
const recordingNames = a1Names;
const recordingFirstGenerationNames = new Set(a1.member_name_rows.filter((row) => row.canonical_cohort_labels.includes('1期')).map((row) => row.name_ja));
const recordingOnePointFiveNames = new Set(a1.member_name_rows.filter((row) => row.canonical_cohort_labels.includes('1.5期')).map((row) => row.name_ja));
const openingRecordingIntersection = [...openingNames].filter((name) => recordingNames.has(name));
const openingRecordingUnion = new Set([...openingNames, ...recordingNames]);
const allNamedIntersection = [...openingNames].filter((name) => snapshots.slice(1).every(({ scope }) => namesFor(scope).has(name)));
requireValue(recordingNames.size === 20 && recordingFirstGenerationNames.size === 19 && recordingOnePointFiveNames.size === 1 && recordingOnePointFiveNames.has('篠田麻里子'), 'Recording credits must remain nineteen 1期 identities plus 篠田麻里子 as 1.5期');
requireValue(openingNames.size === 20 && openingRecordingIntersection.length === 19 && openingRecordingUnion.size === 21 && allNamedIntersection.length === 19, 'The opening/recording crosswalk counts changed');

const memberByName = new Map();
for (const snapshot of snapshots) {
  for (const row of snapshot.scope.member_name_rows) {
    const old = memberByName.get(row.name_ja);
    if (old) requireValue(old.canonical_member_id === row.canonical_member_id, `Canonical identity mismatch for ${row.name_ja}`);
    else memberByName.set(row.name_ja, { ...row });
  }
}
const members = [...memberByName.entries()].map(([name_ja, identity]) => {
  const member = coverage.members.find((row) => row.id === identity.canonical_member_id);
  requireValue(member?.name_ja === name_ja, `Canonical identity row does not resolve for ${name_ja}`);
  const membership = Object.fromEntries(snapshots.map(({ key, scope }) => [key, scope.member_name_rows.some((row) => row.canonical_member_id === identity.canonical_member_id)]));
  return {
    canonical_member_id: identity.canonical_member_id,
    name_ja,
    canonical_cohort_labels: [...member.cohort_labels],
    named_snapshot_membership: membership,
    named_snapshot_count: Object.values(membership).filter(Boolean).length,
    boundary_note: 'A name in a bounded source list records only that source’s stated scope; it does not establish formal accession, continuous membership, every-night attendance, or a complete cohort denominator.',
  };
}).sort((left, right) => left.name_ja.localeCompare(right.name_ja, 'ja'));

const sourceBoundedCounts = [
  {
    id: ids.audition, label: '2005-10-30 第一期間最終甄選合格數', event_date: '2005-10-30', count: 24,
    count_kind: 'official_final_audition_pass_count', names_available: false, linked_identity_count: 0,
    source_ids: audition.source_ids, claim_ids: audition.claim_ids,
    limitation: '官方回顧記24人合格但不列姓名；不能與排練、開幕日或錄音名單作差額推論。',
  },
  {
    id: 'akb-2005-team-a-public-rehearsal-count', label: '2005-12-07 Team A公開排練首次登台', event_date: '2005-12-07', count: 20,
    count_kind: 'official_group_rehearsal_stage_count', names_available: false, linked_identity_count: 0,
    source_ids: c1198.source_ids, claim_ids: ['AKB15-C1198'],
    limitation: '官方回顧記20人首次登台，未提供姓名；不是具名名冊。',
  },
  {
    id: 'akb-2005-theater-opening-ceremony-attendee-count', label: '2005-12-08 劇場開幕典禮出席總數', event_date: '2005-12-08', count: 72,
    count_kind: 'official_ceremony_attendance_including_stakeholders_and_fans', names_available: false, linked_identity_count: 0,
    source_ids: c1198.source_ids, claim_ids: ['AKB15-C1198'],
    limitation: '72人包含相關人士與粉絲，是典禮總出席數，不是成員數或一期名冊。',
  },
];

const output = {
  schema_version: 'generation1-cross-snapshot-audit-1',
  audit_id: 'H274',
  generated_on: '2026-11-06',
  purpose: 'Derived, source-bounded crosswalk of early 1期 named snapshots and count-only milestones; not a complete roster reconstruction.',
  evidence_inputs: [
    `${base}/cohort-roster-scope-evidence.json`,
    `${base}/member-year-coverage.json`,
    `${akb}/claims.json`,
    `${akb}/sources.json`,
  ],
  source_bounded_count_snapshots: sourceBoundedCounts,
  named_snapshots: snapshots.map(({ key, scope, claimId, sourceLevel }) => ({
    key,
    scope_id: scope.id,
    scope_date: scope.scope_date,
    count: scope.member_name_rows.length,
    names_available: true,
    source_level: sourceLevel,
    source_ids: scope.source_ids,
    claim_ids: [claimId],
    canonical_member_ids: [...scope.canonical_member_ids],
    access_limit: scope.name_list_capture_status,
    limitation: scope.scope_note,
  })),
  member_crosswalk: members,
  findings: {
    observed_named_1期_identity_lower_bound: 20,
    observed_recording_credit_identity_count: recordingNames.size,
    recording_credit_composition: { '1期': recordingFirstGenerationNames.size, '1.5期': recordingOnePointFiveNames.size },
    opening_retrospective_to_each_recording_list_intersection: openingRecordingIntersection.length,
    opening_retrospective_and_recording_union: openingRecordingUnion.size,
    intersection_across_all_four_named_lists: allNamedIntersection.length,
    opening_only_identity: [...openingNames].filter((name) => !recordingNames.has(name)),
    recording_only_identity: [...recordingNames].filter((name) => !openingNames.has(name)),
    named_identity_union_size: members.length,
    full_historical_1期_roster_denominator: null,
    full_historical_member_year_denominator: null,
    unnamed_audition_passes_not_resolved_by_subtraction: 24,
    rehearsal_people_not_identity_linked: 20,
    ceremony_attendees_not_member_count: 72,
  },
  generation_counts_at_audit: {
    sources: sources.length,
    claims: claims.length,
    group_events: groupEvents.length,
    member_event_candidates: memberEvents.length,
    canonical_identities: coverage.members.length,
    cohort_paths: coverage.cohorts.length,
    verified_member_years: coverage.counts.known_verified_member_year_records,
    date_facts: rosterRegister.counts.member_date_evidence_facts,
    roster_scope_snapshots: scopeData.scopes.length,
  },
  impact: {
    new_sources: 0,
    new_claims: 0,
    new_group_events: 0,
    new_member_candidates: 0,
    new_canonical_identities: 0,
    new_member_years: 0,
    new_date_facts: 0,
    new_roster_scope_snapshots: 0,
    runtime_status: 'research_only_not_runtime_verified',
    frozen_0_11_changed: false,
    save_or_replay_changed: false,
  },
  denominator_rule: 'These counts belong to different scopes and source types. Do not subtract counts, infer unnamed people, infer accession/departure, or treat recording credits as a complete performance cast or membership interval.',
};

requireValue(members.length === 21 && members.filter((row) => row.canonical_cohort_labels.includes('1期')).length === 20 && members.filter((row) => row.canonical_cohort_labels.includes('1.5期')).length === 1, 'Canonical named identity union must remain twenty 1期 plus one 1.5期');
write('data/research/2026-10-25-member-chronology/generation1-scope-crosswalk-audit.json', output);
const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const matrixBackup = resolve(root, 'output/r15/backups/h274-before-apply/config/qa/history-interaction-matrix.json');
if (!existsSync(matrixBackup)) {
  mkdirSync(resolve(matrixBackup, '..'), { recursive: true });
  copyFileSync(matrixPath, matrixBackup);
}
const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
const h20 = matrix.rows.find((row) => row.id === 'H20');
requireValue(h20?.runtime_status === 'gap' && h20.runtime_verified === false && Array.isArray(h20.evidence), 'H20 must remain research-only with runtime still unverified');
const auditEvidence = 'data/research/2026-10-25-member-chronology/generation1-scope-crosswalk-audit.json';
if (!h20.evidence.includes(auditEvidence)) h20.evidence.push(auditEvidence);
const h274Clause = 'H274 consolidates the 2005-10-30 anonymous final-audition count, 12-07 unnamed public-rehearsal count, 12-08 ceremony attendance, the former-member named opening-stage retrospective, and A1/A2/A3 recording-credit snapshots. It derives a 20-name 1期 lower bound and 21-identity named union including 篠田麻里子 as 1.5期; all full-cohort and member-year denominators remain unknown, and H20 remains research-only.';
if (!h20.acceptance_contract.includes('H274 consolidates')) h20.acceptance_contract += ` ${h274Clause}`;
writeFileSync(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ output: 'data/research/2026-10-25-member-chronology/generation1-scope-crosswalk-audit.json', count_snapshots: sourceBoundedCounts.length, named_snapshots: snapshots.length, named_identity_union: members.length, first_generation_lower_bound: output.findings.observed_named_1期_identity_lower_bound, new_member_years: 0 }, null, 2));
