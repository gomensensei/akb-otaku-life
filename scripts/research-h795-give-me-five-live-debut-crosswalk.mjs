import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const batch = 'H795';
const date = '2026-11-26';
const core = 'data/research/2026-10-25-akb-milestones/';
const sourcePath = core + 'sources.json';
const claimPath = core + 'claims.json';
const eventPath = core + 'events.json';
const memberEventPath = core + 'member-events.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const h794BudgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h794.json';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h795.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h795.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const eventId = 'akb-2012-give-me-five-baby-blossom-request-hour-first-live-performance';
const releaseEventId = 'akb-2012-25th-single-release-catalogue';
const topic = 'akb_2012_give_me_five_baby_blossom_request_hour_first_performance';
const sourceId = 'AKB15-S2358';
const claimId = 'AKB15-C2352';
const reportPath = 'docs/research/akb-2012-give-me-five-baby-blossom-live-debut-h795.md';
const qaPath = 'docs/qa/h795-report.md';
const preRoot = 'output/h795/prewrite-2026-11-26';
const touched = [sourcePath, claimPath, eventPath, memberEventPath, coveragePath, matrixPath, 'scripts/validate-r15-research.mjs',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md', reportPath, qaPath];
const preManifest = preRoot + '/manifest.json';
fs.mkdirSync(path.join(root, preRoot), { recursive: true });
if (!fs.existsSync(path.join(root, preManifest))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: sha(file) });
  }
  write(preManifest, { id: 'H795-prewrite', created_at: date, file_count: files.length, files });
} else {
  const manifest = read(preManifest);
  assert(manifest.id === 'H795-prewrite', 'Unexpected H795 prewrite archive already exists.');
  for (const item of manifest.files) assert(sha(path.join(root, item.path)) === item.sha256, 'H795 input changed after prewrite: ' + item.path);
}

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const coverage = read(coveragePath);
const budget = read(h794BudgetPath);
const matrix = read(matrixPath);
assert(budget.id === 'H794' && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1565 && budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3030, 'H794 budget baseline changed; stop and review.');
assert(!sources.some((x) => x.id === sourceId) && !claims.some((x) => x.id === claimId) && !events.some((x) => x.id === eventId), 'H795 source, claim or event ID already exists.');
assert(!matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H795 matrix checkpoint already exists.');
const release = events.find((x) => x.id === releaseEventId);
assert(release?.event_date === '2012-02-15' && release.source_ids.includes('AKB15-S2178'), 'The existing 25th single release catalogue record changed.');

const roster = [
  { name: '前田敦子', role: 'rhythm guitar' }, { name: '高橋みなみ', role: 'lead guitar' }, { name: '大島優子', role: 'bass' },
  { name: '柏木由紀', role: 'drums' }, { name: '渡辺麻友', role: 'keyboard' }, { name: '小嶋陽菜', role: 'synthesizer' },
  { name: '指原莉乃', role: 'trombone' }, { name: '峯岸みなみ', role: 'trombone' }, { name: '松井玲奈', role: 'trumpet' },
  { name: '横山由依', role: 'trumpet' }, { name: '篠田麻里子', role: 'tambourine' }, { name: '板野友美', role: 'shaker' },
  { name: '松井珠理奈', role: 'percussion' }, { name: '宮澤佐江', role: 'chorus' }, { name: '北原里英', role: 'chorus' },
  { name: '高城亜樹', role: 'chorus' }, { name: '河西智美', role: 'chorus' }, { name: '山本彩', role: 'chorus' },
];
assert(roster.length === 18 && new Set(roster.map((x) => x.name)).size === 18, 'The ORICON 18-name band roster is not unique.');
const source = {
  id: sourceId, title: 'ORICON同期報道：「GIVE ME FIVE!」Baby Blossom 18人編成の初披露・ライブデビュー',
  url: 'https://www.oricon.co.jp/news/2006060/full/', published_at: '2012-01-23T04:00:00+09:00',
  publication_date_status: 'The page displays original publication 2012-01-23 04:00 and a later update date 2014-11-05; the source is indexed by its original publication date.',
  retrieved_at: date, source_level: 'B_contemporaneous_national_entertainment_press_directly_opened',
  observed_via: 'Directly opened the ORICON report. It states that on January 22, during the Request Hour Setlist Best 100 encore, the 18-member Baby Blossom played 「GIVE ME FIVE!」 live for the first time; it names all 18 and each role, and says about five months of secret practice preceded the debut. It says the event was held in Tokyo but does not name the venue in the report.',
  content_sensitivity: 'public_group_performance_and_member_work_metadata',
  rights_status: 'Factual metadata and concise paraphrase only; no lyrics, article text, image, video or audio copied.',
  claims: [claimId], retrieval_status: 'directly_opened_contemporaneous_report', last_rechecked_at: date,
};
const claim = {
  id: claimId,
  claim: 'ORICON於2012-01-23報道：前一日2012-01-22，AKB48在リクエストアワーセットリストベスト100的Encore以18人樂隊Baby Blossom現場首次披露「GIVE ME FIVE!」。報道逐名列出演奏與合唱分工，並稱成員已秘密練習約五個月。官方目錄將「GIVE ME FIVE!」列為AKB48第25張單曲、2012-02-15發售。這是現場演出及單曲活動公開史實，不代表玩家到場、收看或在此前知道練習；報道只寫東京都內，未核定會場名稱。',
  source_ids: [sourceId, 'AKB15-S2178'], event_date: '2012-01-22', known_since: '2012-01-23', valid_from: null, valid_to: null,
  date_precision: 'Performance date is stated as January 22; ORICON original publication is January 23 04:00; official catalogue release date is February 15.',
  verification_status: 'Directly inspected ORICON source for the completed first performance, named 18-member band roster and instrument/chorus roles; linked AKB48 official catalogue for title/number/release date. No exact venue is asserted.',
  claim_type: 'AKB48_GROUP_SINGLE_FIRST_PERFORMANCE_AND_BAND_DEBUT', module: 'GROUP_DISCOGRAPHY_AND_FAN_DISCOVERY',
  content_sensitivity: 'Public group stage performance and attributed member work metadata.',
  rights_status: 'Factual metadata and concise paraphrase only; no protected artwork, lyrics, audio, video or article text copied.',
  scope: 'One shared 18-member live-debut event family, not 18 separate events. Sixteen names map to known 2012 member-year rows and receive owner credits. 松井玲奈 and 山本彩 remain on the full group roster but have no identified AKB 2012 member-year row in this chronology; no owner-year is fabricated. Five months of practice is reported retrospectively and is not treated as the player’s prior knowledge or as continuous individual activity.',
};

const fullNames = roster.map((x) => x.name);
const ownerNames = fullNames.filter((n) => !['松井玲奈','山本彩'].includes(n));
assert(ownerNames.length === 16, 'Expected 16 names with known 2012 member-year rows.');
const early = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8 = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (row) => kami8.has(row.name_ja) ? 'historical_kami8' : (row.cohort_labels || []).some((x) => early.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const creditRows = [];
const sourceRosterCrosswalk = [];
for (const person of roster.filter((x) => ownerNames.includes(x.name))) {
  const ys = coverage.member_years.filter((x) => x.year === 2012 && x.name_ja === person.name);
  assert(ys.length === 1, 'Expected exactly one known 2012 member-year row for ' + person.name + ', found ' + ys.length + '.');
  const y = ys[0];
  assert(!y.counted_topic_ids.includes(topic) && !memberEvents.some((x) => x.member_id === y.member_id && x.topic_group === topic), 'Duplicate Baby Blossom topic already exists for ' + person.name + '.');
  const tierName = tierFor(y);
  const tier = budget.target_tiers[tierName];
  const beforeCount = y.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const rowId = 'akb15-member-h795-give-me-five-2012-' + y.member_id.split(':').at(-1);
  const row = {
    id: rowId, generation: y.generation, cohort: y.cohort_label, member_id: y.member_id, member_name_ja: person.name,
    event_date: '2012-01-22', known_since: '2012-01-23', kind: 'named_member_in_baby_blossom_first_live_performance',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, releaseEventId], source_ids: [sourceId, 'AKB15-S2178'], claim_ids: [claimId],
    verification_status: 'The contemporaneous ORICON report names ' + person.name + ' and the role ' + person.role + ' in the 18-member Baby Blossom first performance. This records public group work; it does not establish the player’s attendance or prior access to rehearsal information.',
    content_sensitivity: 'public_member_performance_and_work_metadata; no private response or fan relationship inferred',
    member_year_counted: true, research_target_tier: tierName, participation_role: 'Baby Blossom ' + person.role + ' in the first live performance of 「GIVE ME FIVE!」.',
    instrument_role_reported: person.role, date_precision: 'The performance took place January 22; the report was published January 23.',
    playability: 'research_only; the fictional player could encounter a live report, music program, release promotion, friend discussion or a later recording, or miss/skip it. No venue access, ticket, travel, live viewing, rehearsal knowledge, purchase or member contact is inferred; no runtime trigger exists.',
    scope_note: 'One owner link to the shared Baby Blossom live-debut topic. Do not count each band role as a separate event or infer that every member had prior instrument experience.',
  };
  memberEvents.push(row);
  y.supporting_date_facts.push({ fact_type: 'date_specific_contemporaneous_reported_group_first_performance', date_value: '2012-01-22', source_ids: [sourceId],
    status: 'verified_named_baby_blossom_performer_and_reported_role; player_exposure_not_established',
    interpretation: 'ORICON於翌日報道Baby Blossom於2012-01-22首次現場演出。「' + person.name + '」被列為' + person.role + '；此為公開團體工作記錄，不代表玩家曾在場或得知排練。' });
  y.counted_topic_ids.push(topic); y.counted_topic_ids.sort((a, b) => a.localeCompare(b)); y.counted_topic_count += 1;
  const member = coverage.members.find((x) => x.id === y.member_id);
  assert(member, 'Missing canonical identity for ' + person.name + '.');
  member.event_count_by_verified_year = member.event_count_by_verified_year || {};
  member.event_count_by_verified_year['2012'] = (member.event_count_by_verified_year['2012'] || 0) + 1;
  member.member_event_candidates = member.member_event_candidates || [];
  member.member_event_candidates.push({ id: rowId, event_date: '2012-01-22', event_year: 2012, kind: row.kind, topic_group: topic,
    source_ids: row.source_ids, verification_status: row.verification_status, counted_toward_member_year_target: true });
  creditRows.push({ member_id: y.member_id, member_name_ja: person.name, instrument_role_reported: person.role, cohort: y.cohort_label, row_id: rowId,
    target_tier: tierName, before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1), before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1) });
  sourceRosterCrosswalk.push({ member_id: y.member_id, member_name_ja: person.name, instrument_role_reported: person.role, row_id: rowId, target_tier: tierName });
}
assert(creditRows.length === 16 && new Set(creditRows.map((x) => x.member_id)).size === 16, 'Expected 16 distinct Baby Blossom owner links.');

const event = {
  id: eventId, generation: null,
  member_ids: sourceRosterCrosswalk.map((x) => x.member_id), member_names_ja: sourceRosterCrosswalk.map((x) => x.member_name_ja),
  event_date: '2012-01-22', known_since: '2012-01-23', kind: '25th_single_first_performance_and_18_member_band_live_debut',
  title: '「GIVE ME FIVE!」Baby Blossom 18人編成：Request Hour Encore首次現場演出',
  source_ids: [sourceId, 'AKB15-S2178'], claim_ids: [claimId], topic_group: topic,
  verification_status: 'ORICON reports that 18-member Baby Blossom made its live debut in the January 22 Request Hour encore, names all members and reported roles, and states the single was set for February 15; AKB official catalogue confirms its 25th-single number and release date.',
  actual_attendance: 'ORICON reports a performance before an audience of approximately 2,000. This describes the reported event and does not establish any player ticket, attendance, viewing or access.',
  playability: 'research_only; possible player exposure includes a local entertainment report, a scheduled music program, discussion of the unusual all-member band format, later single release or archive; access and personal reaction are not assumed and no runtime trigger is implemented.',
  first_live_performance: true, band_name_reported: 'Baby Blossom', full_reported_roster: roster,
  full_roster_count: 18, known_2012_member_year_owner_count: 16, roster_names_without_identified_2012_member_year: ['松井玲奈','山本彩'],
  linked_release_event_id: releaseEventId, release_date_catalogued: '2012-02-15',
  venue_scope_note: 'ORICON says the concert was held in Tokyo (都内) but this report does not identify the hall; no exact venue is assigned here.',
  scope_note: 'One shared public first-performance/live-debut event with 18 named people and reported instrument/chorus roles. Sixteen map to known 2012 member-year rows; 松井玲奈 and 山本彩 remain in the full roster without fabricated owner-year links. The later February 15 catalogue release is linked as a separate date/event, not merged into January 22. Reported five-month secret practice is not evidence of continuous or player-visible daily activity.',
  related_event_ids: [releaseEventId],
};
const groupEvent = event;
const sourceRoster = sources.find((x) => x.id === 'AKB15-S2178');
assert(sourceRoster?.url === 'https://cdn.akb48.co.jp/about/discography/category-1/', 'The official single catalogue source changed.');
release.related_event_ids = [...new Set([...(release.related_event_ids || []), eventId])];

const beforeMin = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = creditRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = creditRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = creditRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const x of creditRows) {
  const d = byTier[x.target_tier] || (byTier[x.target_tier] = { owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 });
  d.owner_links += 1;
  if (x.before_minimum_slots > 0) d.minimum_reduction += 1;
  if (x.before_preferred_slots > 0) d.preferred_reduction += 1;
  if (x.before_minimum_slots === 1) d.rows_crossing_minimum += 1;
}
for (const [name, d] of Object.entries(byTier)) {
  const t = budget.target_tiers[name];
  t.minimum_topic_assignment_slots_remaining -= d.minimum_reduction; t.preferred_topic_assignment_slots_remaining -= d.preferred_reduction;
  t.rows_meeting_minimum += d.rows_crossing_minimum; t.rows_below_minimum -= d.rows_crossing_minimum;
  t.known_row_meeting_rate_percent = Number((t.rows_meeting_minimum / t.known_member_year_rows * 100).toFixed(1));
  for (const v of [t.yearly_deficits['2012'], budget.yearly_rollup['2012'][name]]) {
    v.topic_assignment_slots_remaining -= d.minimum_reduction; v.rows_meeting_minimum += d.rows_crossing_minimum; v.rows_below_minimum -= d.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += crossed; budget.known_member_year_rows.rows_below_minimum -= crossed;
budget.known_member_year_rows.unique_member_topic_group_assignments += creditRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += creditRows.length;
budget.id = batch; budget.as_of = date; budget.status = 'verified_contemporaneous_baby_blossom_18_person_live_debut_owner_crosswalk_research_only';
budget.sources.baby_blossom_request_hour_live_debut_owner_credit = ownerPath;
budget.newly_added_member_event_rows = 16; budget.newly_added_member_year_rows = 0; budget.newly_added_sources = 1; budget.newly_added_claims = 1; budget.newly_added_events = 1;
budget.playable_events_added = 0;
budget.next_entry = 'Continue the bounded 2012 single-work and public-event owner crosswalk. Compare any single-specific promotion or sales record against its live-debut/release topic before creating a new family; do not count sales statements as a performance roster.';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

const owner = {
  schema: 1, id: 'H795-2012-give-me-five-baby-blossom-owner-credit', created_at: date,
  status: 'verified_oricon_18_person_live_roster_16_known_2012_member_year_owners_research_only',
  event_id: eventId, linked_release_event_id: releaseEventId, topic_group: topic,
  event_date: '2012-01-22', known_since: '2012-01-23', source_ids: [sourceId, 'AKB15-S2178'], claim_id: claimId,
  source_statement: 'ORICON directly inspected: the 18-member Baby Blossom band made its live debut in the Request Hour encore on January 22; article published the next morning and names all 18 roles. The February 15 official release-catalogue date is a linked later event.',
  full_reported_roster_count: 18, known_2012_member_year_rows: 16, new_member_event_rows: 16, new_member_year_rows: 0,
  newly_added_sources: 1, newly_added_claims: 1, newly_added_events: 1,
  unique_event_families_added: 1, event_families_reused: 0, member_year_owner_links_added: 16,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed, by_tier: byTier,
  before_all_tier_minimum_assignment_slots: beforeMin, after_all_tier_minimum_assignment_slots: beforeMin - minReduction,
  before_all_tier_preferred_assignment_slots: beforePref, after_all_tier_preferred_assignment_slots: beforePref - prefReduction,
  owner_crosswalk: creditRows, full_reported_roster: roster, source_roster_crosswalk: sourceRosterCrosswalk,
  roster_names_without_identified_2012_member_year: ['松井玲奈','山本彩'],
  temporal_scope: 'January 22 performance / January 23 report / February 15 catalogue release are separate dates. The ORICON source does not give the exact hall name.',
  unchanged_scope: { complete_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false, save_schema_changed: false, runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch, scope: 'Directly inspect the 2012-01-22 Request Hour encore first performance and complete ORICON 18-person Baby Blossom instrument/chorus roster; crosswalk known 2012 member-years and link the later release date separately.',
  report: reportPath, qa_report: qaPath, machine_inventory: ownerPath, priority_budget: budgetPath,
  generator: 'scripts/research-h795-give-me-five-live-debut-crosswalk.mjs', prewrite_manifest: preManifest,
  source_url: source.url, event_id: eventId, full_reported_roster_count: 18, known_2012_member_year_rows: 16,
  new_member_event_rows: 16, new_member_year_rows: 0, new_event_families: 1, event_families_reused: 0,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed, by_tier: byTier,
  all_tier_minimum_assignment_slots_before_after: [beforeMin, beforeMin - minReduction], all_tier_preferred_assignment_slots_before_after: [beforePref, beforePref - prefReduction],
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  sources_added: 1, claims_added: 1, central_events_added: 1, runtime_moments_added: 0, new_playable_events: 0,
  playability_status: 'Research-only historical first performance and member roles, linked to a separate single release record; no player access, trigger or gameplay implementation.',
  runtime_verified: false, research_command: 'node scripts/research-h795-give-me-five-live-debut-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no build/game/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
sources.push(source); claims.push(claim); events.push(groupEvent); matrix.research_budget_checkpoints.push(checkpoint);
write(sourcePath, sources); write(claimPath, claims); write(eventPath, events); write(memberEventPath, memberEvents);
write(coveragePath, coverage); write(ownerPath, owner); write(budgetPath, budget); write(matrixPath, matrix);
console.log(JSON.stringify({ id: batch, baseline: { sources: sources.length - 1, claims: claims.length - 1, events: events.length - 1, owner_rows: memberEvents.length - 16 },
  added: { sources: 1, claims: 1, central_events: 1, owner_rows: 16, year_rows: 0 }, full_roster: 18, mapped_year_rows: 16,
  minimum_gap: [beforeMin, beforeMin - minReduction], preferred_gap: [beforePref, beforePref - prefReduction], rows_crossing_minimum: crossed,
  by_tier: byTier, denominator: null, runtime_verified: false, prewrite_files: read(preManifest).file_count }, null, 2));
