import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ms = 'data/research/2026-10-25-akb-milestones';
const ch = 'data/research/2026-10-25-member-chronology';
const out = 'output/h901';
const batch = 'H901';
const createdAt = '2026-12-01';
const writeMode = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const writeJson = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = target + '.h901-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const h865 = () => JSON.parse(execFileSync(process.execPath,
  [path.join(root, 'scripts/analyze-h865-early-cohort-opportunities.mjs')], { cwd: root, encoding: 'utf8' }));

const sourceFile = `${ms}/sources.json`;
const claimFile = `${ms}/claims.json`;
const eventFile = `${ms}/events.json`;
const memberEventFile = `${ms}/member-events.json`;
const coverageFile = `${ch}/member-year-coverage.json`;
const crosswalkFile = `${ch}/member-year-owner-topic-crosswalk-h901.json`;
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const historyFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const sourceInventoryFile = 'SOURCE_INVENTORY.md';
const reportFile = 'docs/research/akb-2007-annual-group-context-closeout-h901.md';
const qaFile = 'docs/qa/h901-2007-annual-closeout-static-acceptance.md';
const scanFile = `${out}/h865-opportunity-scan.json`;
const scriptFile = 'scripts/reconcile-h901-2007-group-context-closeout.mjs';
const repairScriptFile = 'scripts/repair-h901-missing-identity-ledger-rows.mjs';
const prewriteDir = `${out}/prewrite-${createdAt}`;
const postwriteDir = `${out}/postwrite-${createdAt}`;

const topics = [
  {
    event_id: 'akb-2007-team-k-valentine-kiss-chocolate-handoff',
    topic_id: 'akb_2007_team_k_valentine_kiss_chocolate_handoff',
    event_date: '2007-02-14',
    source_ids: ['AKB15-S2114', 'AKB15-S2115', 'AKB15-S2383'],
    claim_ids: ['AKB15-C2232', 'AKB15-C2378'],
    eligible_members: ['今井優', '高田彩奈'],
    scope: 'Team K 3rd Stage group-history context. The official K3 archive establishes the 2006-12-17 to 2007-06-22 stage season and recording-cast membership; the official retrospective and one contemporaneous fan digest describe the Feb. 14 special. No owner is asserted to have personally performed that day, attended as a fan, received chocolate, or encountered the report.',
  },
  {
    event_id: 'akb-theater-five-hundredth-performance-2007',
    related_event_ids: ['akb-2007-theater-500th-performance-and-cafe-fan-celebration'],
    topic_id: 'akb_2007_theater_500th_performance_and_cafe_celebration',
    event_date: '2007-05-20',
    source_ids: ['AKB15-S01', 'AKB15-S19', 'AKB15-S487'],
    claim_ids: ['AKB15-C473'],
    eligible_members: ['今井優', '高田彩奈', '菊地あやか'],
    scope: 'One AKB48 theater milestone topic, deduplicated across two event records that point to the same ORICON report. It is group context only; the articles do not name an as-run roster or establish any member or player attendance.',
  },
  {
    event_id: 'akb-2007-beijing-team-b-overseas-live',
    topic_id: 'akb_2007_beijing_team_b_first_overseas_live',
    event_date: '2007-09-22',
    source_ids: ['AKB15-S326', 'AKB15-S515', 'AKB15-S516', 'AKB15-S517', 'AKB15-S2405'],
    claim_ids: ['AKB15-C316', 'AKB15-C498', 'AKB15-C2403'],
    identity_source_ids: ['AKB15-S2416'],
    identity_claim_ids: ['AKB15-C2413'],
    eligible_members: ['菊地あやか'],
    scope: 'Team B shared group-history context. Same-day reports confirm a 16-person Team B delegation and six songs but do not publish the complete as-run roster. The later 48pedia profile resolves 菊地彩香 as 菊地あやか and identifies her as a 3期 Team B member from 2007-04-08; it does not establish that she was one of the 16 who travelled or performed in Beijing.',
  },
];

const ownerPlans = [
  { member_id: 'akb-person:696e6351652c', name_ja: '今井優', generation: 2, cohort_label: '2期', baseline: 3,
    credits: [topics[0], topics[1]] },
  { member_id: 'akb-person:cbd034da0b0a', name_ja: '高田彩奈', generation: 2, cohort_label: '2期', baseline: 3,
    credits: [topics[0], topics[1]] },
  { member_id: 'akb-person:67e340476ea3', name_ja: '菊地あやか', generation: 3, cohort_label: '3期', baseline: 2,
    credits: [topics[1], topics[2]] },
];
const expected = {
  rows: 1413,
  rows_meeting_floor_before: 803,
  minimum_gap_before: 1122,
  preferred_gap_before: 2483,
  year_rows_before: 22,
  year_gap_before: 73,
  rows_meeting_floor_after: 805,
  minimum_gap_after: 1116,
  preferred_gap_after: 2477,
  year_rows_after: 20,
  year_gap_after: 67,
  floor_crossings: 2,
};

const prewriteFiles = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzerFile,
  historyFile, budgetFile, sourceInventoryFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', scriptFile];

function validatePostwrite({ allowFinalize = false } = {}) {
  const crosswalk = read(crosswalkFile);
  const sources = read(sourceFile);
  const claims = read(claimFile);
  const events = read(eventFile);
  const matrix = read(historyFile);
  const budget = read(budgetFile);
  const after = h865();
  assert(crosswalk.batch === batch && crosswalk.year === 2007 && crosswalk.status === 'research_only_annual_group_context_closeout',
    'H901 crosswalk metadata mismatch.');
  assert(crosswalk.owner_credits.length === 6 && new Set(crosswalk.owner_credits.map((row) => `${row.member_id}@${row.topic_id}`)).size === 6,
    'H901 must contain exactly six unique member/topic links.');
  assert(sources.filter((row) => row.id === 'AKB15-S2416').length === 1 &&
    claims.filter((row) => row.id === 'AKB15-C2413').length === 1,
  'H901 identity source/claim is missing or duplicated.');
  for (const topic of topics) {
    const event = events.find((row) => row.id === topic.event_id);
    assert(event && event.event_date === topic.event_date && (event.member_ids || []).length === 0 && (event.member_names_ja || []).length === 0,
      `H901 group-only event identity or roster state changed: ${topic.event_id}`);
    assert(topic.source_ids.every((id) => sources.some((source) => source.id === id)) &&
      !topic.source_ids.includes('AKB15-S2416'), 'Event sources must exist and exclude the identity-only source.');
    assert((topic.identity_source_ids || []).every((id) => sources.some((source) => source.id === id)) &&
      (topic.identity_claim_ids || []).every((id) => claims.some((claim) => claim.id === id)),
    'Identity-only source references are incomplete.');
  }
  assert(after.baseline.rows === expected.rows && after.baseline.rows_meeting_floor === expected.rows_meeting_floor_after &&
    after.baseline.minimum_assignment_gap_slots === expected.minimum_gap_after &&
    after.baseline.preferred_assignment_gap_slots === expected.preferred_gap_after &&
    after.priority_deficits_by_year['2007']?.rows === expected.year_rows_after &&
    after.priority_deficits_by_year['2007']?.gap_slots === expected.year_gap_after &&
    after.priority_deficits_by_year['2007']?.names.includes('菊地あやか:4/5') &&
    !after.priority_deficits_by_year['2007']?.names.some((name) => name.startsWith('今井優:') || name.startsWith('高田彩奈:')),
  `H901 H865 after-state mismatch: ${JSON.stringify(after.baseline)} / ${JSON.stringify(after.priority_deficits_by_year['2007'])}`);
  assert(matrix.counts.rows === 675 && matrix.counts.checks === 673 && matrix.counts.reference_study_only === 55 &&
    ['H70', 'H530', 'H78'].every((id) => matrix.rows.find((row) => row.id === id)?.evidence.includes(crosswalkFile)),
  'H901 history matrix evidence or inherited row counts mismatch.');
  assert(budget.latest_2007_group_context_annual_closeout_h901?.owner_links_added === 6 &&
    budget.latest_2007_group_context_annual_closeout_h901?.owner_floor_crossings === 2,
  'H901 content-budget checkpoint missing or inconsistent.');
  if (allowFinalize) {
    const postwriteManifest = path.join(root, postwriteDir, 'manifest.json');
    assert(!fs.existsSync(postwriteManifest), 'H901 postwrite manifest already exists; refusing overwrite.');
    const pre = read(prewriteDir + '/manifest.json');
    const checks = pre.files.map((item) => {
      const snapshot = path.join(root, prewriteDir, item.path);
      return { path: item.path, expected: item.sha256,
        snapshot: crypto.createHash('sha256').update(fs.readFileSync(snapshot)).digest('hex') };
    }).map((item) => ({ ...item, match: item.expected === item.snapshot }));
    assert(checks.every((row) => row.match), 'H901 prewrite snapshot hash mismatch; refusing finalization.');
    writeJson(scanFile, after);
    const files = [...new Set([...prewriteFiles, reportFile, qaFile, crosswalkFile, scanFile, repairScriptFile])];
    writeJson(postwriteDir + '/manifest.json', { batch, created_at: createdAt,
      files: files.map((file) => ({ path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })) });
    return { after, prewrite_checks: checks.length, prewrite_mismatches: checks.filter((row) => !row.match).length, postwrite_files: files.length };
  }
  return { after };
}

if (fs.existsSync(crosswalkFile) && !writeMode) {
  const result = validatePostwrite({ allowFinalize: process.argv.includes('--finalize-postwrite') });
  console.log(JSON.stringify({ batch, status: process.argv.includes('--finalize-postwrite') ? 'postwrite_manifest_created' : 'already_applied_read_only_verified',
    no_rewrite: !process.argv.includes('--finalize-postwrite'), ...result }, null, 2));
  process.exit(0);
}

assert(writeMode && !fs.existsSync(crosswalkFile) && !fs.existsSync(path.join(root, out)),
  'Refusing to mutate without --write or over an existing H901 artifact.');

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const history = read(historyFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
assert(!sourceById.has('AKB15-S2416') && !claimById.has('AKB15-C2413'), 'H901 source or claim ID already exists.');
assert(history.counts.rows === 675 && history.counts.checks === 673 && history.counts.reference_study_only === 55,
  `Unexpected H900 history matrix baseline: ${JSON.stringify(history.counts)}`);

const before = h865();
assert(before.baseline.rows === expected.rows && before.baseline.rows_meeting_floor === expected.rows_meeting_floor_before &&
  before.baseline.minimum_assignment_gap_slots === expected.minimum_gap_before &&
  before.baseline.preferred_assignment_gap_slots === expected.preferred_gap_before &&
  before.priority_deficits_by_year['2007']?.rows === expected.year_rows_before &&
  before.priority_deficits_by_year['2007']?.gap_slots === expected.year_gap_before,
`Unexpected H900 H865 baseline: ${JSON.stringify(before.baseline)} / ${JSON.stringify(before.priority_deficits_by_year['2007'])}`);
for (const [name, count] of [['今井優', 3], ['高田彩奈', 3], ['菊地あやか', 2]]) {
  assert(before.priority_deficits_by_year['2007'].names.includes(`${name}:${count}/5`), `Unexpected H865 2007 baseline for ${name}.`);
}

for (const owner of ownerPlans) {
  const row = coverage.member_years.find((item) => item.member_id === owner.member_id && item.name_ja === owner.name_ja && item.year === 2007);
  assert(row && row.generation === owner.generation && row.cohort_label === owner.cohort_label,
    `Missing canonical 2007 member-year row for ${owner.name_ja}.`);
  for (const topic of owner.credits) {
    assert(!row.counted_topic_ids?.includes(topic.topic_id), `Topic already exists in base coverage for ${owner.name_ja}: ${topic.topic_id}`);
    assert(!topic.source_ids.some((id) => !sourceById.has(id)) &&
      topic.claim_ids.filter((id) => !claimById.has(id)).length === 0,
    `Missing pre-existing source or claim for ${topic.topic_id}.`);
  }
}
const valentine = eventById.get(topics[0].event_id);
const theater500 = eventById.get(topics[1].event_id);
const theater500Duplicate = eventById.get(topics[1].related_event_ids[0]);
const beijing = eventById.get(topics[2].event_id);
assert(valentine?.event_date === '2007-02-14' && valentine.member_ids.length === 0 && valentine.member_names_ja.length === 0 &&
  valentine.source_ids.includes('AKB15-S2114') && valentine.claim_ids.includes('AKB15-C2232'),
'The Valentine group event has changed or lacks its source scope.');
assert(theater500?.event_date === '2007-05-20' && theater500.member_ids.length === 0 && theater500.member_names_ja.length === 0 &&
  theater500.source_ids.includes('AKB15-S19') && theater500Duplicate?.source_ids.includes('AKB15-S487') &&
  claimById.get('AKB15-C473')?.source_ids.includes('AKB15-S487'),
'The theater 500th event or duplicate-source mapping has changed.');
assert(beijing?.event_date === '2007-09-22' && beijing.member_ids.length === 0 && beijing.member_names_ja.length === 0 &&
  beijing.source_ids.includes('AKB15-S515') && beijing.source_ids.includes('AKB15-S516') &&
  claimById.get('AKB15-C498')?.source_ids.includes('AKB15-S515'),
'The Beijing group event has changed or does not retain its no-roster limit.');
const oldH889 = read(`${ch}/member-year-owner-topic-crosswalk-h889.json`);
assert(oldH889.roster_crosswalk.some((row) => row.member_name_ja === '菊地彩香' && row.identity_status === 'candidate_identity_unresolved') &&
  !oldH889.owner_credits.some((row) => row.member_id === 'akb-person:67e340476ea3'),
'H889 historical identity state changed; H901 should add a scoped later reconciliation, not rewrite H889.');
const duplicates = [];
for (const filename of fs.readdirSync(path.join(root, ch))) {
  if (!filename.startsWith('member-year-owner-topic-crosswalk-h') || filename === path.basename(crosswalkFile)) continue;
  const saved = read(`${ch}/${filename}`);
  for (const owner of saved.owner_credits || []) for (const plan of ownerPlans) {
    if (owner.member_id === plan.member_id && owner.year === 2007 && plan.credits.some((topic) => owner.topic_id === topic.topic_id)) {
      duplicates.push(`${filename}:${owner.name_ja}:${owner.topic_id}`);
    }
  }
}
assert(duplicates.length === 0, `H901 would duplicate prior owner/topic links: ${duplicates.join(', ')}`);
assert(!memberEvents.some((row) => row.member_year_counted && ownerPlans.some((owner) => row.member_id === owner.member_id) &&
  topics.some((topic) => row.topic_group === topic.topic_id)), 'H901 topic already has a counted member-event row.');

const frozenCounts = { sources: sources.length, claims: claims.length, events: events.length,
  member_events: memberEvents.length, member_years: coverage.member_years.length };
fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
for (const file of prewriteFiles) {
  const destination = path.join(root, prewriteDir, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
}
writeJson(prewriteDir + '/manifest.json', { batch, created_at: createdAt, baseline: before.baseline,
  year_2007: before.priority_deficits_by_year['2007'], preserved_ledger_counts: frozenCounts,
  files: prewriteFiles.map((file) => ({ path: file, bytes: fs.statSync(path.join(root, prewriteDir, file)).size,
    sha256: sha(path.join(prewriteDir, file)) })) });

const identitySource = {
  id: 'AKB15-S2416',
  title: 'エケペディア：菊地あやか（旧芸名・Team B加入記録）',
  url: 'https://48pedia.org/%E8%8F%8A%E5%9C%B0%E5%BD%A9%E9%A6%99',
  published_at: null,
  publication_date_status: 'Page edit/publication dates vary; the current page was directly opened on 2026-12-01.',
  retrieved_at: createdAt,
  source_level: 'D_secondary_fan_encyclopedia_member_bio',
  observed_via: 'Directly opened the secondary 48pedia profile on 2026-12-01. The page heading is 菊地あやか, identifies 菊地彩香 as her former stage name, lists the cohort label 3期生→7期生, and states a 2007-04-08 debut as a member of Team B. This supports only the name-alias and group-membership crosswalk used by H901; it does not name her in the Beijing delegation, prove travel or performance, or establish a complete formal membership interval.',
  content_sensitivity: 'public_member_name_and_group_history_only; unrelated personal material excluded',
  rights_status: 'metadata_and_factual_paraphrase_only',
  claims: ['AKB15-C2413'],
};
const identityClaim = {
  id: 'AKB15-C2413',
  claim: 'エケペディアの菊地あやかプロフィールは菊地彩香を旧芸名として表示し、合格期を3期生→7期生、2007-04-08に初代Team Bの一員としてデビューしたと記す。これは旧名と現在のAKB48人年レコードをつなぐ二級identity/team-history evidenceであり、北京16人の個人名簿や菊地あやか本人の渡航・出演を証明しない。',
  source_ids: ['AKB15-S2416'],
  event_date: '2007-04-08',
  known_since: null,
  valid_from: '2007-04-08',
  valid_to: null,
  date_precision: 'The secondary profile states the Team B debut date; formal contract date and complete membership interval are not established by this page.',
  verification_status: 'secondary_profile_directly_opened_name_alias_and_team_debut_crosswalk_only; not evidence_of_beijing_as_run_attendance',
  claim_type: 'AKB48_KIKUCHI_AYAKA_FORMER_STAGE_NAME_AND_2007_TEAM_B_DEBUT_IDENTITY_CROSSWALK',
  module: 'MEMBER_IDENTITY_AND_TEAM_HISTORY',
  sensitivity: 'public_name_alias_and_group_membership; unrelated personal content excluded',
  rights_status: 'factual_paraphrase_only',
  content_review_status: 'Do not copy unrelated biographical or personal material from the profile. Do not use the identity claim as proof of Beijing travel, performance, or individual fan access.',
};
sources.push(identitySource);
claims.push(identityClaim);
writeJson(sourceFile, sources);
writeJson(claimFile, claims);

const analyzerOriginal = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(!analyzerOriginal.includes('h901Path') && !analyzerOriginal.includes('h901-owner-topic-crosswalk'),
  'H901 analyzer import already exists.');
let analyzer = analyzerOriginal.replace(
  "const h900Path = chronology + '/member-year-owner-topic-crosswalk-h900.json';\nconst h900 = fs.existsSync(path.join(root, h900Path)) ? read(h900Path) : null;",
  "const h900Path = chronology + '/member-year-owner-topic-crosswalk-h900.json';\nconst h900 = fs.existsSync(path.join(root, h900Path)) ? read(h900Path) : null;\nconst h901Path = chronology + '/member-year-owner-topic-crosswalk-h901.json';\nconst h901 = fs.existsSync(path.join(root, h901Path)) ? read(h901Path) : null;"
);
assert(analyzer !== analyzerOriginal, 'Could not safely locate the H900 analyzer import anchor.');
analyzer = analyzer.replace(
  '[h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889, h890, h891, h892, h893, h894, h895, h896, h898, h899, h900].filter(Boolean)',
  '[h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889, h890, h891, h892, h893, h894, h895, h896, h898, h899, h900, h901].filter(Boolean)'
);
assert(analyzer !== analyzerOriginal && analyzer.includes('h900, h901].filter(Boolean)'), 'Could not safely add H901 to H865 union.');
writeText(analyzerFile, analyzer);

let countMap = new Map(ownerPlans.map((owner) => [owner.member_id, owner.baseline]));
const ownerCredits = [];
for (const owner of ownerPlans) {
  for (const topic of owner.credits) {
    const current = countMap.get(owner.member_id);
    ownerCredits.push({
      member_id: owner.member_id,
      member_year_id: `${owner.member_id}@2007`,
      year: 2007,
      name_ja: owner.name_ja,
      cohort_label: owner.cohort_label,
      existing_topic_count: current,
      target_floor: owner.generation <= 7 ? 5 : 8,
      after_topic_count: current + 1,
      event_id: topic.event_id,
      event_family_id: topic.event_id,
      topic_id: topic.topic_id,
      event_date: topic.event_date,
      source_ids: topic.source_ids,
      claim_ids: topic.claim_ids,
      identity_source_ids: topic.identity_source_ids || [],
      identity_claim_ids: topic.identity_claim_ids || [],
      credit_scope: 'cohort_group_context_not_personal_participation',
      credit_basis: topic.scope,
    });
    countMap.set(owner.member_id, current + 1);
  }
}
const crosswalk = {
  schema: 1,
  batch,
  created_at: createdAt,
  status: 'research_only_annual_group_context_closeout',
  year: 2007,
  distinct_topics_reviewed: topics.length,
  distinct_owner_topic_links_added: ownerCredits.length,
  new_sources_added: 1,
  new_claims_added: 1,
  new_central_events_added: 0,
  new_member_events_added: 0,
  new_member_year_rows_added: 0,
  new_event_families_added: 0,
  evidence_scope: 'This bounded 2007 pass credits three existing, independently distinct group-history topics only as shared cohort context: Team K Valentine special, theater 500th milestone, and Team B Beijing overseas live. No member-specific participation, travel, performance, audience attendance, ticket access, purchase, or historical player awareness is inferred.',
  identity_reconciliation: {
    source_ids: ['AKB15-S2416'],
    claim_ids: ['AKB15-C2413'],
    prior_record: 'H889 conservatively retained 菊地彩香 as an unresolved candidate identity in a later fan roster; H901 directly opened a secondary profile that identifies 菊地彩香 as the former stage name of 菊地あやか and places her in 3期 / Team B from 2007-04-08.',
    resolved_field: 'name_alias_and_team_group_context_only',
    unresolved_fields: ['individual Beijing as-run participation', 'personal travel', 'formal contract date', 'complete membership interval'],
    historic_h889_artifact_modified: false,
  },
  topics: topics.map((topic) => ({
    event_id: topic.event_id,
    related_event_ids: topic.related_event_ids || [],
    topic_id: topic.topic_id,
    event_date: topic.event_date,
    source_ids: topic.source_ids,
    claim_ids: topic.claim_ids,
    identity_source_ids: topic.identity_source_ids || [],
    identity_claim_ids: topic.identity_claim_ids || [],
    linked_owner_names: topic.eligible_members,
    credit_scope: 'cohort_group_context_not_personal_participation',
    source_limit: topic.scope,
  })),
  owner_credits: ownerCredits,
  baseline: {
    rows: before.baseline.rows,
    rows_meeting_floor: before.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: before.baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: before.baseline.preferred_assignment_gap_slots,
    year_2007: before.priority_deficits_by_year['2007'],
  },
  expected_after: {
    rows: expected.rows,
    rows_meeting_floor: expected.rows_meeting_floor_after,
    minimum_assignment_gap_slots: expected.minimum_gap_after,
    preferred_assignment_gap_slots: expected.preferred_gap_after,
    year_2007_underfloor_rows: expected.year_rows_after,
    year_2007_gap_slots: expected.year_gap_after,
    floor_crossings: expected.floor_crossings,
    remaining_floor_gaps_are_not_a_failure_and_are_not_filled_without_evidence: true,
    full_denominator_known: false,
  },
  review_boundary: 'H901 closes one 2007 annual research pass over the current canonical opportunity pool. Known underfloor rows remain research gaps; lack of a source-supported distinct topic is not treated as verified absence and is not padded with repeated shows or imagined work.',
  runtime_verified: false,
};
writeJson(crosswalkFile, crosswalk);

const after = h865();
assert(after.baseline.rows === expected.rows && after.baseline.rows_meeting_floor === expected.rows_meeting_floor_after &&
  after.baseline.minimum_assignment_gap_slots === expected.minimum_gap_after &&
  after.baseline.preferred_assignment_gap_slots === expected.preferred_gap_after &&
  after.priority_deficits_by_year['2007']?.rows === expected.year_rows_after &&
  after.priority_deficits_by_year['2007']?.gap_slots === expected.year_gap_after &&
  after.priority_deficits_by_year['2007']?.names.includes('菊地あやか:4/5'),
`H901 H865 unexpected after-state: ${JSON.stringify(after.baseline)} / ${JSON.stringify(after.priority_deficits_by_year['2007'])}`);

const report = `# H901｜2007 年度封口：三項團體題材、身份交叉表與保留缺口（${createdAt}）\n\n` +
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n' +
  '- **基線：**承接 H900，H865 為 803／1,413 已知人年列達參考線（56.8%），minimum／preferred gap 1,122／2,483；2007 有 22 列低於年度參考線，共 73 個題材槽。完整人年分母 unknown。\n' +
  '- **本輪新增：**在 2007 年內盤點三個既有獨立題材，加入 6 個 cohort-level owner links：2月14日 Team K 情人節特別公演／巧克力、5月20日 AKB48劇場第500回、9月22日 Team B 北京初次海外Live。新增 1 source、1 claim（只處理「菊地彩香／菊地あやか」名稱與Team B年史交叉）；新增中央事件、member-event、人年列、event family 均 0。\n' +
  '- **實際驗證：**官方Chronicle與一篇同期單一作者公演摘要支持情人節活動；官方年表與同期 ORICON 報道支持第500回及當夜咖啡區互動；日刊スポーツ與livedoor同時期報道支持Team B 16人代表團及六首歌，惟未刊完整as-run姓名表。エケペディア頁面直接把菊地彩香列為菊地あやか舊名，並記錄3期與2007-04-08 Team B出道；此二級資料只解決身份／團體脈絡，不證明她到過北京。\n' +
  '- **去重與歸屬：**劇場第500回有兩筆中央event record指向同一ORICON報道，本批只計一個 topic。所有六條均標作 `cohort_group_context_not_personal_participation`；不推測當日出演、北京出行、觀眾入場、玩家買票或即時知情。\n' +
  '- **H865實際結果：**803／1,413→805／1,413（56.8%→57.0%）；gap 1,122／2,483→1,116／2,477。2007由22列／73槽降至20列／67槽；今井優及高田彩奈各由3/5到5/5，2次跨過參考線；菊地あやか由2/5到4/5。剩餘列維持缺口，沒有靠重複公演補數。\n' +
  '- **年度封口界線：**本次完成的是以目前 canonical source/event pool 為範圍的一個 2007 年度研究批次，不代表所有成員都達floor、全年度史料已窮盡，亦不把未知當作「無事件」。4期研究生的公開通過／名單來源只在5月下旬至6月被記錄，故不把5月20日第500回回填到更早的個人工作；其餘低題材列保持未確立。\n' +
  '- **矩陣／runtime：**history matrix維持675／673，reference-study-only 55、code-wired-unverified 28、runtime-verified 0；playable 187／1,766。H901 research-only；不改 runtime、存檔、replay 或凍結0.11。\n' +
  '- **下一入口：**2007 pass已封口並保留 20 列／67 槽已知缺口；下一年度才開 2008 獨立批次。\n\n' +
  `詳見[靜態驗收](${qaFile})、[owner crosswalk](${crosswalkFile})及pre/post SHA清單（${out}/）。\n`;
writeText(reportFile, report);

const qa = '# H901 static acceptance｜2007 annual group-context closeout\n\n' +
  '- [x] 只處理2007；三個彼此不同的事件家族／topic：Team K情人節特別公演、劇場通算500回、Team B北京初次海外Live。\n' +
  '- [x] 新增6筆owner-topic links：今井優2、 高田彩奈2、菊地あやか2；全部標示`cohort_group_context_not_personal_participation`。\n' +
  '- [x] 新增1個二級身份來源AKB15-S2416及1個claim AKB15-C2413，只把「菊地彩香」連至canonical「菊地あやか」及3期／Team B群體脈絡；不宣稱個人北京出演。\n' +
  '- [x] 劇場500回兩筆event記錄共用一篇ORICON報道；H901只作一個topic，不雙算。\n' +
  '- [x] 不新增central event、member-event、人年列或event family；沒有改寫H889歷史crosswalk或北京event的空名單。\n' +
  '- [x] H865：803/1,413→805/1,413；gap1,122/2,483→1,116/2,477；2007 underfloor 22/73→20/67；floor crossings 2。\n' +
  '- [x] 成員細項：今井優3/5→5/5；高田彩奈3/5→5/5；菊地あやか2/5→4/5。\n' +
  '- [x] 首輪寫入少存source／claim的問題已用prewrite SHA guard一次性補回；目前來源與claim各唯一一筆，H901唯讀對帳通過。\n' +
  '- [x] 2007年度研究批次封口但保留其餘缺口；完整母數unknown，沒有用「未研究」推成「不存在」。下一入口另開2008。\n' +
  '- [x] History matrix既有675/673列數不變，更新H70/H530/H78 evidence；content budget增加H901記錄。\n' +
  '- [x] Research-only。沒有跑compiler/build/tests/browser/gameplay/save-load/replay/R15，沒有改runtime、存檔、replay或凍結0.11。\n';
writeText(qaFile, qa);

const matrix = read(historyFile);
const notes = {
  H70: ' H901 links the 2007-05-20 theater 500th milestone once as shared cohort context to three still-underfloor active member-years; the two duplicate event records are one topic and no individual as-run attendance is inferred.',
  H530: ' H901 reuses the Feb. 14 Team K Valentine report as shared K3 group context for 今井優 and 高田彩奈; the official recording cast/stage period supports team-season affiliation, not their personal attendance or handoff.',
  H78: ' H901 resolves 菊地彩香／菊地あやか only for a Team B group-context owner link using the secondary profile; the Beijing event remains roster-empty and no travel or individual performance is claimed.',
};
for (const id of Object.keys(notes)) {
  const row = matrix.rows.find((candidate) => candidate.id === id);
  assert(row, `Missing history matrix row ${id}.`);
  row.research_status += notes[id];
  row.evidence = [...new Set([...(row.evidence || []), crosswalkFile, reportFile, qaFile])];
}
writeJson(historyFile, matrix);

budget.latest_2007_group_context_annual_closeout_h901 = {
  id: 'H901', status: 'research_only_annual_group_context_closeout', year: 2007,
  candidate_event_families_reviewed: 3, distinct_topics_reviewed: 3,
  new_sources: 1, new_claims: 1, new_central_events: 0, new_member_events: 0,
  new_member_year_rows: 0, new_distinct_event_families: 0,
  owner_links_added: 6, owner_floor_crossings: 2,
  baseline_known_rows_meeting_floor: '803/1413', updated_known_rows_meeting_floor: '805/1413',
  baseline_gap_slots: { minimum: 1122, preferred: 2483 }, updated_gap_slots: { minimum: 1116, preferred: 2477 },
  year_2007: { before: { underfloor_rows: 22, slots: 73 }, after: { underfloor_rows: 20, slots: 67 },
    owners: ['今井優:3/5→5/5', '高田彩奈:3/5→5/5', '菊地あやか:2/5→4/5'] },
  denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'The 2007 annual research batch is closed against three distinct already-documented group topics. All credits are shared group context, not individual attendance or as-run performance. The 20 remaining underfloor rows are kept visible; unknown or low-activity years are not force-filled. The Beijing alias resolution is secondary and does not establish that Kikuchi travelled or performed.',
};
writeJson(budgetFile, budget);

const sourceNote = `# H901｜2007年度封口：Team K情人節、劇場500回、Team B北京（${createdAt}）\n\n` +
  '- 追加AKB15-S2416エケペディア身份頁與AKB15-C2413，直接支持菊地彩香為菊地あやか舊名、3期及2007-04-08 Team B debut；二級資料只解決姓名／團體脈絡。\n' +
  '- 重用AKB15-S2114/S2115/C2232、S2383/C2378（Team K Valentine/K3季）、S01/S19/S487/C473（劇場500回；重複event記錄只計一次）、S326/S515/S516/S517/S2405/C316/C498/C2403（Team B北京團體事件）。\n' +
  '- H901新增6個2007年度shared group-context owner links，owner為今井優、高田彩奈、菊地あやか；沒有新增member-event、個人出演或北京出行主張。詳見[研究稿](docs/research/akb-2007-annual-group-context-closeout-h901.md)及[crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h901.json)。\n\n---\n\n';
const sectionUpdates = [
  ['PROGRESS.md', `# 最新進度｜H901（${createdAt}：2007年度團體題材封口）\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n- **基線：**H900後H865 803／1,413（56.8%）；minimum／preferred gap 1,122／2,483；2007有22列／73槽低於floor。完整人年分母unknown。\n- **本輪新增：**盤點2007三個既有團體題材，新增6個shared group-context owner links，以及1個姓名／團體履歷來源與claim；新增event、member-event、人年列、event family均0。\n- **實際驗證：**H865 805／1,413（57.0%）；gap 1,116／2,477；2007降至20列／67槽。今井優及高田彩奈各跨越5題參考線；菊地あやか由2/5升至4/5。\n- **不硬湊：**三題材分別是Team K情人節活動、劇場500回、Team B北京Live；500回重複event只算一題。團體層級連結不等於個人出席、出演或玩家知情；剩餘20列留作未知／低工作量缺口。\n- **矩陣/runtime：**history 675／673，reference-only 55、code-wired-unverified 28、runtime 0；playable 187／1,766。凍結0.11、存檔、replay與runtime未改；未做build/tests/gameplay。\n- **年度封口：**H901關閉目前來源池內的2007 bounded pass，不宣稱史料窮盡或人人達floor。下一入口另開2008年度批次。\n\n[H901研究稿](docs/research/akb-2007-annual-group-context-closeout-h901.md)、[靜態驗收](docs/qa/h901-2007-annual-closeout-static-acceptance.md)、[crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h901.json)；hash見output/h901/。\n\n---\n\n`],
  ['README.md', `# 最新進度｜H901（${createdAt}：2007年度團體題材封口）\n\n- H901只處理2007，盤點3個不同團體題材並新增6個shared group-context links；新增1個エケペディア身份來源／claim，沒有新增中央事件或個人member-event。\n- H865：803／1,413→805／1,413（56.8%→57.0%）；2007 underfloor 22列／73槽→20列／67槽；今井優及高田彩奈各3/5→5/5，菊地あやか2/5→4/5。\n- 團體題材不代表個人出演、出席、旅費或玩家知情；完整成員年度分母unknown，剩餘低活動／待研究列保留，不硬湊。\n- 2007 bounded年度研究批次已封口，下一入口是獨立的2008批次。Runtime／存檔／replay／0.11未改，未做實機驗收。\n\n[H901研究稿](docs/research/akb-2007-annual-group-context-closeout-h901.md)、[驗收](docs/qa/h901-2007-annual-closeout-static-acceptance.md)、[crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h901.json)。\n\n---\n\n`],
  ['TASKS.md', `# H901｜2007 annual group-context closeout\n\n- [x] 僅處理2007；盤點Team K情人節、劇場500回、Team B北京三個既有不同topic。\n- [x] 新增6條shared group-context links；兩個Team K成員由3/5到5/5，菊地あやか由2/5到4/5。\n- [x] 以直接開啟的エケペディア舊名頁解決菊地彩香／菊地あやか的二級身份交叉；不推個人北京出演。\n- [x] H865 803/1,413→805/1,413；global gap1,122/2,483→1,116/2,477；2007 22列/73槽→20列/67槽。\n- [x] 2007 bounded annual pass封口；剩餘缺口明示，沒有為達floor拆分重複公演。\n- [ ] 下一個獨立年度批次：2008；開始前先以當前H865與現有來源池定界。\n\n---\n\n`],
  ['CODEX_HANDOFF.md', `# H901 handoff｜2007年度研究批次已封口，保留20列缺口\n\n- H901 covers only 2007 and adds six shared cohort-context owner links across three already-canonical topics: Team K Valentine (今井優／高田彩奈), theater 500th (今井優／高田彩奈／菊地あやか), Beijing Team B overseas live (菊地あやか).\n- Adds 1 secondary identity source AKB15-S2416 and claim AKB15-C2413. The directly opened 48pedia page maps 菊地彩香 to 菊地あやか and reports 3期 / 2007-04-08 Team B debut. It does not prove Beijing as-run travel or performance. H889 is preserved unchanged.\n- The 500th event has two central ledger records pointing to one ORICON story; H901 counts one topic. Every owner credit has the scope label 'cohort_group_context_not_personal_participation'; no personal presence, audience attendance, ticket purchase, or contemporaneous player awareness is claimed.\n- H865 before/after: 803/1,413→805/1,413; gaps1,122/2,483→1,116/2,477. 2007: 22 rows/73 slots→20 rows/67 slots. 今井優 and 高田彩奈 3/5→5/5; 菊地あやか 2/5→4/5. Full member-year denominator remains unknown.\n- This closes the current bounded 2007 annual pass, not every 2007 member floor or all possible archival research. Low-activity/unresearched rows remain visible; do not pad with repeated shows. Next annual entry is 2008.\n- Research-only. History matrix 675/673, ref 55, code-wired 28, runtime 0; playable 187/1,766. Runtime/save/replay/frozen .11 unchanged; no build/tests/browser/gameplay/save-load/replay/R15 run.\n- See ${reportFile}, ${qaFile}, ${crosswalkFile}, ` + postwriteDir + `/manifest.json.\n\n---\n\n`],
  ['DEBUG_HANDOFF.md', `# DEBUG／驗收交接｜H901\n\n- Apply once: ` + '`node scripts/reconcile-h901-2007-group-context-closeout.mjs --write`' + `; then run read-only without ` + '`--write`' + `. Do not re-run write after apply.\n- Finalize derived H865 scan and SHA manifest once: ` + '`node scripts/reconcile-h901-2007-group-context-closeout.mjs --finalize-postwrite`' + `; then run read-only. Never overwrite prewrite/postwrite manifests.\n- Expected H865 after: 805/1,413, gaps1,116/2,477; 2007 20 underfloor rows/67 slots; two floor crossings; 菊地あやか remains 4/5.\n- Six owner credits are cohort group context, not personal participation. AKB15-S2416/C2413 resolve only the Kikuchi name/team-history crosswalk. The Beijing as-run individual roster remains unknown.\n- Only run this reconciler and ` + '`node scripts/analyze-h865-early-cohort-opportunities.mjs`' + `. No R15, compiler/build/tests/browser/gameplay/save-load/replay. Research-only.\n\n---\n\n`],
  ['SOURCE_INVENTORY.md', sourceNote],
];
const oldHeadings = {
  'PROGRESS.md': [/^# 最新進度｜H900/m, '# 歷史進度｜H900'],
  'README.md': [/^# 最新進度｜H900/m, '# 歷史進度｜H900'],
  'TASKS.md': [/^# H900｜/m, '# 歷史任務｜H900｜'],
  'CODEX_HANDOFF.md': [/^# H900 handoff｜/m, '# 歷史交接｜H900｜'],
  'DEBUG_HANDOFF.md': [/^# DEBUG／驗收交接｜H900/m, '# 歷史DEBUG／驗收交接｜H900'],
  'SOURCE_INVENTORY.md': [/^# H900｜/m, '# 歷史來源登記｜H900｜'],
};
for (const [file, heading] of sectionUpdates) {
  let old = fs.readFileSync(path.join(root, file), 'utf8');
  const rule = oldHeadings[file];
  if (rule) old = old.replace(rule[0], rule[1]);
  writeText(file, heading + old);
}

console.log(JSON.stringify({ batch, status: 'write_applied_pre_finalization',
  source_added: identitySource.id, claim_added: identityClaim.id, owner_links: ownerCredits.length,
  topic_count: topics.length, preserved_ledger_counts: frozenCounts,
  prewrite_manifest: `${prewriteDir}/manifest.json`, expected_after: crosswalk.expected_after }, null, 2));
