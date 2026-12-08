import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const batch = 'H796';
const date = '2026-11-26';
const sourceId = 'AKB15-S2359';
const claimId = 'AKB15-C2353';
const eventId = 'akb-2012-team-b-waiting-opening-as-run';
const scheduledEventId = 'akb-2012-team-b-waiting-opening-scheduled';
const topic = 'akb_2012_team_b_waiting_opening_as_run';
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const memberEventPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const priorBudgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h795.json';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h796.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h796.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const preRoot = 'output/h796/prewrite-2026-11-26';
const preManifest = preRoot + '/manifest.json';
const preFiles = [
  sourcePath, claimPath, eventPath, memberEventPath, coveragePath, priorBudgetPath, matrixPath,
  'scripts/validate-r15-research.mjs', 'output/r15-summary.json', 'PROGRESS.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
const assert = (value, message) => { if (!value) throw new Error(message); };
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => fs.writeFileSync(path.join(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (filename) => crypto.createHash('sha256').update(fs.readFileSync(filename)).digest('hex').toUpperCase();

const archived = [];
if (fs.existsSync(path.join(root, preRoot))) {
  const manifest = read(preManifest);
  assert(manifest.id === 'H796-prewrite' && manifest.files.length === preFiles.length,
    'H796 prewrite archive already exists with an unexpected manifest; preserve and inspect before retry.');
  for (const item of manifest.files) {
    const target = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(sha(target) === item.sha256 && sha(path.join(root, item.path)) === item.sha256,
      'H796 input changed after prewrite archive: ' + item.path);
  }
  archived.push(...manifest.files);
} else {
  fs.mkdirSync(path.join(root, preRoot), { recursive: true });
  for (const relative of preFiles) {
    const source = path.join(root, relative);
    assert(fs.existsSync(source), 'Missing H796 input: ' + relative);
    const target = path.join(root, preRoot, relative.replaceAll('/', '__'));
    fs.copyFileSync(source, target);
    archived.push({ path: relative, sha256: sha(source) });
  }
  write(preManifest, { id: 'H796-prewrite', created_at: date, file_count: archived.length, files: archived });
}

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const coverage = read(coveragePath);
const priorBudget = read(priorBudgetPath);
const budget = structuredClone(priorBudget);
const matrix = read(matrixPath);
assert(priorBudget.id === 'H795' && priorBudget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1564 &&
  priorBudget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3029,
  'H795 owner budget baseline changed; stop and review.');
assert(!sources.some((x) => x.id === sourceId) && !claims.some((x) => x.id === claimId) &&
  !events.some((x) => x.id === eventId) && !matrix.research_budget_checkpoints.some((x) => x.id === batch),
  'H796 IDs already exist; preserve and inspect before retry.');
const planned = events.find((x) => x.id === scheduledEventId);
assert(planned?.event_date === '2012-11-03' && planned?.source_ids.includes('AKB15-S668') &&
  planned.member_names_ja.length === 16 && planned.member_names_ja.includes('梅田彩佳'),
  'The existing official scheduled Team B lineup changed.');

const roster = [
  '石田安奈','石田晴香','市川美織','岩佐美咲','梅田彩佳','大場美奈','柏木由紀','片山陽加',
  '加藤玲奈','小嶋陽菜','島崎遥香','竹内美宥','藤江れいな','峯岸みなみ','山内鈴蘭','渡辺美優紀',
];
assert(roster.length === 16 && new Set(roster).size === 16 &&
  JSON.stringify(roster) === JSON.stringify(planned.member_names_ja),
  'ORICON as-run roster must exactly match the already-announced 16-member starting lineup.');

const setlist = [
  { segment: 'main', title: '初日' }, { segment: 'main', title: '君のことが好きだから' },
  { segment: 'main', title: 'Virgin love' }, { segment: 'main', title: '正義の味方じゃないヒーロー' },
  { segment: 'unit', title: '君のc/w' }, { segment: 'unit', title: '抱きしめられたら' },
  { segment: 'unit', title: '思い出以上' }, { segment: 'unit', title: 'ごめんねジュエル' },
  { segment: 'unit', title: '涙に沈む太陽' }, { segment: 'main', title: 'フライングゲット' },
  { segment: 'main', title: 'キスして損しちゃった' }, { segment: 'main', title: 'ナギイチ' },
  { segment: 'main', title: '呼び捨てファンタジー' }, { segment: 'main', title: '夕陽を見ているか' },
  { segment: 'encore', title: 'チームB推し' }, { segment: 'encore', title: 'ギンガムチェック' },
  { segment: 'encore', title: 'タンポポの決心' }, { segment: 'double_encore', title: 'UZA' },
];
assert(setlist.length === 18, 'Expected the 18 song titles reported by ORICON.');
const source = {
  id: sourceId,
  title: 'ORICON同期報道：梅田チームB「ウェイティング公演」初日與出演名單',
  url: 'https://www.oricon.co.jp/news/2018374/full/',
  published_at: '2012-11-04T04:00:00+09:00',
  publication_date_status: 'ORICON shows original publication at 2012-11-04 04:00; performance date is explicitly stated as November 3.',
  retrieved_at: date,
  source_level: 'B_contemporaneous_national_entertainment_press_directly_opened',
  observed_via: 'Directly opened ORICON report. It says the new Team B performed its first show on 2012-11-03 at AKB48 Theater in Akihabara, lists all 16 first-day members, reports 18 songs including NMB48 song 「ナギイチ」, and records public remarks attributed to 柏木由紀, 梅田彩佳, 島崎遥香 and 小嶋陽菜. The 2012-10-21 official schedule already named the same 16 starting lineup; the later report is the as-run evidence.',
  content_sensitivity: 'public_group_performance_and_attributed_public_remarks; no private response or health narrative carried into play',
  rights_status: 'Factual metadata and concise paraphrase only; no full article, photo, lyrics, audio or video copied.',
  claims: [claimId],
  retrieval_status: 'directly_opened_contemporaneous_report',
  last_rechecked_at: date,
};
const claim = {
  id: claimId,
  claim: 'ORICON於2012-11-04報道：新生Team B於前一日2012-11-03在秋葉原AKB48劇場舉行ウェイティング公演初日，列出16名出演者，並記錄18首曲目（包括NMB48的「ナギイチ」）及數名成員於公開訪問中的發言。AKB官方2012-10-21公告已列出相同16名預定初日名單；前者證明實際演出與當日出演陣容，後者只證明先前排程。這是單一共享公演事件，不代表玩家報名、中選、到場、收看或於當時得知。',
  source_ids: [sourceId, 'AKB15-S668'],
  event_date: '2012-11-03',
  known_since: '2012-11-04',
  valid_from: null,
  valid_to: null,
  date_precision: 'Performance is dated November 3 in the ORICON report; the report was published November 4 at 04:00 JST. Official schedule was published October 21.',
  verification_status: 'Directly inspected the ORICON contemporaneous report and official AKB advance schedule. The report independently confirms the show occurred and gives the exact 16-member as-run cast; player exposure and attendance are unknown.',
  claim_type: 'AKB48_TEAM_B_WAITING_STAGE_OPENING_COMPLETED_PERFORMANCE',
  module: 'GROUP_THEATER_AND_MEMBER_WORK',
  content_sensitivity: 'Public group performance and attributed public statements only.',
  rights_status: 'Factual metadata and concise paraphrase only; no protected article text, images, lyrics, audio or video copied.',
  scope: 'One completed public Team B first-day performance, not 16 separate personal events. The official announcement and later show are separate timeline entries. Member owners are linked only because the contemporaneous report names them in the as-run roster.',
};
sources.push(source);
claims.push(claim);

const early = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8 = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (row) => kami8.has(row.name_ja) ? 'historical_kami8' :
  (row.cohort_labels || []).some((x) => early.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const creditRows = [];
for (const name of roster) {
  const ys = coverage.member_years.filter((x) => x.year === 2012 && x.name_ja === name);
  assert(ys.length === 1, 'Expected exactly one known 2012 member-year row for ' + name + '; got ' + ys.length + '.');
  const y = ys[0];
  assert(y.member_id.startsWith('akb-person:') && !y.counted_topic_ids.includes(topic) &&
    !memberEvents.some((x) => x.member_id === y.member_id && x.topic_group === topic),
    'Duplicate or candidate identity encountered for ' + name + '.');
  const tierName = tierFor(y);
  const tier = budget.target_tiers[tierName];
  const beforeCount = y.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const rowId = 'akb15-member-h796-team-b-waiting-2012-' + y.member_id.split(':').at(-1);
  const row = {
    id: rowId,
    generation: y.generation,
    cohort: y.cohort_label,
    member_id: y.member_id,
    member_name_ja: name,
    event_date: '2012-11-03',
    known_since: '2012-11-04',
    kind: 'named_member_in_team_b_waiting_stage_opening_performance',
    topic_group: topic,
    related_event_id: eventId,
    related_event_ids: [eventId, scheduledEventId],
    source_ids: [sourceId, 'AKB15-S668'],
    claim_ids: [claimId, 'AKB15-C663'],
    verification_status: 'The directly inspected ORICON report names ' + name + ' as one of the 16 as-run Team B first-day performers. The earlier official notice is used only as matching schedule context.',
    content_sensitivity: 'public_member_performance_metadata; no private response or fan relationship inferred',
    member_year_counted: true,
    research_target_tier: tierName,
    participation_role: 'Named performer in the 2012-11-03 Team B Waiting Stage opening; one owner link to a shared group performance.',
    date_precision: 'Performance date 2012-11-03; contemporaneous report 2012-11-04.',
    playability: 'research_only; a later news recap or setlist discussion may be available to a fictional player according to modeled media access. No theatre attendance, ticket result, stream access, prior knowledge or member contact is inferred; no runtime trigger is implemented.',
    scope_note: 'The official planned lineup and ORICON as-run lineup match, but the schedule and completed performance remain separate facts. Do not split the setlist into multiple member events or infer the player was present.',
  };
  memberEvents.push(row);
  y.supporting_date_facts.push({
    fact_type: 'source_reported_team_b_waiting_stage_opening_performance',
    date_value: '2012-11-03',
    source_ids: [sourceId],
    status: 'verified_named_as_run_team_b_performer; player_exposure_not_established',
    interpretation: 'ORICON於2012-11-04報道梅田Team B於前一日舉行ウェイティング公演初日，並列出「' + name + '」為16名出演者之一。此為公開團體工作，不代表玩家到場或收看。',
  });
  y.counted_topic_ids.push(topic);
  y.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  y.counted_topic_count += 1;
  const member = coverage.members.find((x) => x.id === y.member_id);
  assert(member, 'Missing canonical identity for ' + name + '.');
  member.event_count_by_verified_year = member.event_count_by_verified_year || {};
  member.event_count_by_verified_year['2012'] = (member.event_count_by_verified_year['2012'] || 0) + 1;
  member.member_event_candidates = member.member_event_candidates || [];
  member.member_event_candidates.push({
    id: rowId, event_date: '2012-11-03', event_year: 2012, kind: row.kind, topic_group: topic,
    source_ids: row.source_ids, verification_status: row.verification_status, counted_toward_member_year_target: true,
  });
  creditRows.push({
    member_id: y.member_id, member_name_ja: name, row_id: rowId, cohort: y.cohort_label,
    target_tier: tierName, before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1),
  });
}
assert(creditRows.length === 16 && new Set(creditRows.map((x) => x.member_id)).size === 16,
  'Expected 16 distinct named 2012 member-year owner links.');

const event = {
  id: eventId,
  generation: null,
  member_ids: creditRows.map((x) => x.member_id),
  member_names_ja: roster,
  event_date: '2012-11-03',
  known_since: '2012-11-04',
  kind: 'team_b_waiting_stage_opening_completed_performance',
  title: '梅田チームB「ウェイティング公演」初日：18曲と16名出演',
  source_ids: [sourceId, 'AKB15-S668'],
  claim_ids: [claimId, 'AKB15-C663'],
  topic_group: topic,
  verification_status: 'ORICON directly reports the completed November 3 show, names the 16 first-day performers, and lists an 18-song set. The official October 21 source proves the earlier schedule and confirms the opening lineup was announced in advance.',
  actual_attendance: 'The contemporaneous report establishes that the performance took place at AKB48 Theater. It does not establish any fictional player ticket, admission, viewing or access.',
  playability: 'research_only; possible future scene can connect the 2012-10-21 notice to a later press recap/setlist discovery and allow free reading, interest-driven follow-up, deferral, skip or no exposure. Media availability and player location must be modeled, not presumed. No runtime trigger is implemented.',
  scheduled_event_id: scheduledEventId,
  reported_roster_count: 16,
  reported_setlist: setlist,
  reported_song_count: 18,
  reported_sister_group_song: 'ナギイチ',
  member_owner_count: 16,
  venue: 'AKB48劇場（東京都・秋葉原）',
  scope_note: 'This is the completed performance on November 3; it is distinct from the October 21 advance schedule. The same 16 people were announced as the starting lineup and named by ORICON as the opening performers. The performance is one shared event, not 16 personal anecdotes. No player access, ticket lottery odds or member private feelings are inferred.',
  related_event_ids: [scheduledEventId],
};
events.push(event);

const beforeMin = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = creditRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = creditRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = creditRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const x of creditRows) {
  const row = byTier[x.target_tier] || (byTier[x.target_tier] = {
    owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0,
  });
  row.owner_links += 1;
  if (x.before_minimum_slots > 0) row.minimum_reduction += 1;
  if (x.before_preferred_slots > 0) row.preferred_reduction += 1;
  if (x.before_minimum_slots === 1) row.rows_crossing_minimum += 1;
}
for (const [name, row] of Object.entries(byTier)) {
  const tier = budget.target_tiers[name];
  tier.minimum_topic_assignment_slots_remaining -= row.minimum_reduction;
  tier.preferred_topic_assignment_slots_remaining -= row.preferred_reduction;
  tier.rows_meeting_minimum += row.rows_crossing_minimum;
  tier.rows_below_minimum -= row.rows_crossing_minimum;
  tier.known_row_meeting_rate_percent = Number((tier.rows_meeting_minimum / tier.known_member_year_rows * 100).toFixed(1));
  for (const item of [tier.yearly_deficits['2012'], budget.yearly_rollup['2012'][name]]) {
    item.topic_assignment_slots_remaining -= row.minimum_reduction;
    item.rows_meeting_minimum += row.rows_crossing_minimum;
    item.rows_below_minimum -= row.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += crossed;
budget.known_member_year_rows.rows_below_minimum -= crossed;
budget.known_member_year_rows.unique_member_topic_group_assignments += creditRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += creditRows.length;
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_contemporaneous_team_b_waiting_opening_as_run_owner_crosswalk_research_only';
budget.sources.team_b_waiting_opening_as_run_owner_credit = ownerPath;
budget.newly_added_member_event_rows = 16;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 1;
budget.newly_added_claims = 1;
budget.newly_added_events = 1;
budget.playable_events_added = 0;
budget.next_entry = '按source-backed unique-family需求，續核2012既有 runtime事件／作品的未歸屬成員，不重複排程與as-run場次，不以owner links充作獨立事件數。';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

const owner = {
  schema: 1,
  id: 'H796-2012-team-b-waiting-opening-as-run-owner-credit',
  created_at: date,
  status: 'verified_oricon_16_person_as_run_roster_and_2012_known_year_owner_crosswalk_research_only',
  event_id: eventId,
  scheduled_event_id: scheduledEventId,
  topic_group: topic,
  event_date: '2012-11-03',
  known_since: '2012-11-04',
  source_ids: [sourceId, 'AKB15-S668'],
  claim_id: claimId,
  source_statement: 'ORICON directly opened: 2012-11-04 04:00 report confirms the performance occurred on 2012-11-03 at AKB48 Theater, names the 16-person opening cast and lists 18 songs. AKB official 2012-10-21 notice documents the planned schedule and same starting lineup.',
  reported_roster_count: 16,
  known_2012_member_year_rows: 16,
  new_member_event_rows: 16,
  new_member_year_rows: 0,
  newly_added_sources: 1,
  newly_added_claims: 1,
  newly_added_events: 1,
  unique_event_families_added: 1,
  event_families_reused: 0,
  member_year_owner_links_added: 16,
  minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed,
  by_tier: byTier,
  before_all_tier_minimum_assignment_slots: beforeMin,
  after_all_tier_minimum_assignment_slots: beforeMin - minReduction,
  before_all_tier_preferred_assignment_slots: beforePref,
  after_all_tier_preferred_assignment_slots: beforePref - prefReduction,
  owner_crosswalk: creditRows,
  reported_setlist: setlist,
  source_roster: roster,
  temporal_scope: '2012-10-21 advance schedule / 2012-11-03 completed performance / 2012-11-04 ORICON report are distinct dates.',
  unchanged_scope: { complete_member_year_denominator: null, full_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false,
  save_schema_changed: false,
  runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch,
  scope: 'Verify the completed 2012-11-03 Team B Waiting Stage opening from ORICON; crosswalk the reported 16 as-run performers and 18-song setlist; retain the prior official schedule as a distinct event.',
  report: 'docs/research/akb-2012-team-b-waiting-opening-as-run-h796.md',
  qa_report: 'docs/qa/h796-report.md',
  machine_inventory: ownerPath,
  priority_budget: budgetPath,
  generator: 'scripts/research-h796-team-b-waiting-opening-crosswalk.mjs',
  prewrite_manifest: preManifest,
  source_url: source.url,
  event_id: eventId,
  reported_roster_count: 16,
  known_2012_member_year_rows: 16,
  new_member_event_rows: 16,
  new_member_year_rows: 0,
  new_event_families: 1,
  event_families_reused: 0,
  minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed,
  by_tier: byTier,
  all_tier_minimum_assignment_slots_before_after: [beforeMin, beforeMin - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePref, beforePref - prefReduction],
  full_member_year_denominator: null,
  unique_event_family_need: null,
  overall_completion_percentage: null,
  sources_added: 1,
  claims_added: 1,
  central_events_added: 1,
  runtime_moments_added: 0,
  new_playable_events: 0,
  playability_status: 'Research-only as-run event and roster crosswalk; no runtime trigger, player attendance, access, ticket odds or playthrough verified.',
  runtime_verified: false,
  research_command: 'node scripts/research-h796-team-b-waiting-opening-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no build/game/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);

write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
write(memberEventPath, memberEvents);
write(coveragePath, coverage);
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);
console.log(JSON.stringify({
  id: batch,
  baseline: { sources: sources.length - 1, claims: claims.length - 1, events: events.length - 1, owner_rows: memberEvents.length - 16 },
  added: { sources: 1, claims: 1, central_events: 1, owner_rows: 16, year_rows: 0 },
  reported_roster: 16,
  minimum_gap: [beforeMin, beforeMin - minReduction],
  preferred_gap: [beforePref, beforePref - prefReduction],
  rows_crossing_minimum: crossed,
  by_tier: byTier,
  full_denominator: null,
  runtime_verified: false,
  prewrite_files: archived.length,
}, null, 2));
