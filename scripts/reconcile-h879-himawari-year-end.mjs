import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const write = process.argv.includes('--write');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const save = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addOnce = (rows, value, label) => {
  const existing = rows.find((row) => row.id === value.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${label} id collision: ${value.id}`);
  if (!existing) rows.push(value);
};

const source = {
  id: 'AKB15-S2399',
  title: 'AKB48＠メモリスト：AKB48劇場、2007年最終公演（12/26 ひまわり組 2nd 13回目）',
  url: 'https://akb48.blog.fc2.com/blog-entry-945.html',
  published_at: '2007-12-26T23:58:00+09:00',
  publication_date_status: 'The directly opened contemporaneous attendee report displays 2007-12-26 23:58 JST and describes the 2007-12-26 performance.',
  retrieved_at: '2026-11-30',
  source_level: 'C_contemporaneous_attendee_report_directly_opened',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the complete report. Its title identifies the 2007 final theater performance and Himawarigumi 2nd, performance 13. The report labels a 17-person performance and its closing 出演メンバー list names 14 members plus research students 成瀬理沙、藤江れいな、宮崎美穂. Its memo says 宮崎美穂 appeared at 高橋みなみ’s position in M10–M12, three songs. This is one attendee account, not an official complete cast or evidence for any other date.',
  content_sensitivity: 'public_group_performance_metadata; attributed attendee account; no private response inferred',
  rights_status: 'Metadata and concise paraphrase only; no photos, full stage transcript, complete setlist, or lyrics copied.',
  claims: ['AKB15-C2395'],
};

const claim = {
  id: 'AKB15-C2395',
  claim: 'AKB48＠メモリスト的2007-12-26 23:58同期觀演報告把當日ひまわり組2nd第13回公演稱為2007年劇場最後一場，列出17名參與者（14名成員及3名研究生）；報告並記載研究生宮崎美穂分擔高橋みなみ的位置，出演M10至M12三曲。這只支持單一觀演者對該日的記錄，不是官方完整出演名冊或全場各曲完整分配。',
  source_ids: ['AKB15-S2399'],
  event_date: '2007-12-26',
  known_since: '2007-12-26',
  valid_from: '2007-12-26',
  valid_to: '2007-12-26',
  date_precision: 'The report is timestamped 2007-12-26 23:58 JST and identifies the performance as the 2007-12-26 show.',
  verification_status: 'verified_as_one_contemporaneous_attendee_report; participant_claim_attributed_not_officially_rostered',
  claim_type: 'CONTEMPORANEOUS_ATTENDEE_REPORT_NAMED_YEAR_END_PERFORMANCE',
  module: 'TEAM_THEATER_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public group performance metadata; individual participation is attributed to one contemporary observer',
  rights_status: 'Factual metadata and concise paraphrase only.',
  scope: 'One dated 2007-12-26 performance and its reported year-end context. The event roster is attributed to one attendee, not an official complete cast. No cause for the early final date, player access, ticket odds, actual player attendance, or formal/continuous membership intervals are inferred.',
};

const reportedNames = ['板野友美','大島麻衣','大島優子','小野恵令奈','河西智美','小嶋陽菜','駒谷仁美','佐藤夏希','佐藤由加理','篠田麻里子','成田梨紗','野呂佳代','増田有華','峯岸みなみ','成瀬理沙','藤江れいな','宮崎美穂'];
const event = {
  id: 'akb-2007-himawari-2nd-year-end-final-performance',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-12-26',
  known_since: '2007-12-26',
  kind: 'theater_year_end_last_performance_attendee_report',
  source_ids: ['AKB15-S2399'],
  claim_ids: ['AKB15-C2395'],
  verification_status: 'verified_as_one_contemporaneous_attendee_report; no official complete cast',
  actual_attendance: 'not_applicable_to_player; the attendee report does not establish that a player was present',
  playability: 'runtime_code_wired_unverified',
  scope_note: 'One singular year-end closing performance, counted separately from the overall Himawarigumi 2nd stage run and the Dec 8 opening. This does not make each repeated show a separate owner topic. The named list is attributed to a contemporaneous observer, not an official complete cast.',
  supplemental_participant_evidence: [{
    source_id: 'AKB15-S2399',
    claim_id: 'AKB15-C2395',
    performance_date: '2007-12-26',
    performance_slot: 'report identifies Himawarigumi 2nd Stage performance no. 13',
    reported_performer_count: 17,
    reported_member_count: 14,
    reported_research_student_count: 3,
    reported_names_ja: reportedNames,
    complete_official_cast_confirmed: false,
    source_boundary: 'Closing 出演メンバー list in one attendee report only. Song-role details outside the explicitly reported Miyazaki M10–M12 note are not reconstructed.',
  }],
};

const ownerSpecs = [
  { id: 'akb-person:4c2e95c5fd27', name: '成瀬理沙', topicCount: 2, cohort: '4期', generation: 4 },
  { id: 'akb-person:e61474d7bdcf', name: '藤江れいな', topicCount: 2, cohort: '4期', generation: 4 },
];
const memberEvents = ownerSpecs.map((owner) => ({
  id: `akb15-member-h879-himawari-yearend-${owner.id.slice(-12)}`,
  generation: owner.generation,
  cohort: owner.cohort,
  member_id: owner.id,
  member_name_ja: owner.name,
  event_date: '2007-12-26',
  announcement_date: null,
  known_since: '2007-12-26',
  kind: 'contemporary_report_named_participation_in_2007_year_end_theater_show',
  topic_group: 'akb_2007_himawari_second_stage_year_end_final_performance_2007-12-26',
  related_event_id: event.id,
  source_ids: ['AKB15-S2399'],
  claim_ids: ['AKB15-C2395'],
  verification_status: `The report's closing 出演メンバー list names ${owner.name} for this dated performance; participation is attributed to one attendee and does not establish an official full cast or any other date.`,
  content_sensitivity: 'public_group_performance_metadata; attributed attendee report',
  member_year_counted: true,
  member_year_count_reason: 'One source-named participant in one singular year-end final performance; distinct from the general stage run and opening day. No continuous membership interval is inferred.',
  participation_role: 'Named in the report’s closing 出演メンバー list; no full-stage role or song assignment inferred.',
  research_target_tier: 'early_1_to_7_and_1_5',
  playability: 'one shared group-history topic; no member-specific dialogue or private player response is modeled',
  date_precision: 'One performance dated 2007-12-26 by the same-day report.',
  scope_note: 'One unique year-end performance topic only. Repeated performances in the same stage run are not separately counted; no official full cast, formal joining date, full-stage role, or player attendance is inferred.',
  identity_resolution_status: `exact_name_match_to_existing_canonical_${owner.cohort}_identity_and_2007_member_year_row`,
}));

const chronologyMember = {
  member_id: 'akb-person:10c4d382c1d4',
  name_ja: '宮崎美穂',
  year: 2007,
  interval_source_ids: [],
  preserved_evidence_record_ids: ['akb-person:10c4d382c1d4@2007'],
  supporting_date_facts: [{
    fact_type: 'date_specific_public_activity_presence',
    date_value: '2007-12-26',
    source_ids: ['AKB15-S2399'],
    status: 'one contemporaneous attendee report names 宮崎美穂 as a research student and reports a three-song substitute position at the 2007-12-26 performance; this single date does not establish formal accession or a continuous membership interval',
    interpretation: 'One source-limited public activity date. No joined_at, last_enrolled_at, or intervening membership is inferred.',
  }],
  cohort_label: '5期',
  counted_topic_count: 1,
  counted_topic_ids: ['akb_2007_himawari_year_end_final_performance_2007-12-26'],
  generation: 5,
  assigned_priority_groups: [],
  reference_topic_count: 5,
  required_topic_count: 5,
  target_is_mandatory: false,
  coverage_status: 'below_minimum_no_forced_followup',
  assigned_target_status: 'below_assigned_target_no_forced_search',
  id: 'akb-person:10c4d382c1d4@2007',
  cohort_labels: ['5期'],
};

const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H879',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation',
  baseline: {
    artifact: 'H878 effective owner-topic union before adding this dated activity row',
    rows: 1412,
    rows_meeting_floor: 775,
    rows_below_floor: 637,
    minimum_assignment_gap_slots: 1227,
    preferred_assignment_gap_slots: 2588,
    known_row_meeting_rate_percent: 54.9,
    priority_2007_rows_below_floor: 34,
    priority_2007_gap_slots: 90,
  },
  batch_rule: 'Create one specific event for the singular 2007-12-26 year-end final show, distinct from the full stage run and opening day. Count only source-named, existing underfloor members. Add 宮崎美穂 a date-specific 2007 member-year from this public activity without inferring membership intervals. Do not treat regular repeated shows as separate topics.',
  event: {
    id: event.id,
    date: '2007-12-26',
    family_id: 'akb48_theater_2007_year_end_final_show_2007-12-26',
    source_roster_names: 17,
    source_list_scope: 'One contemporaneous attendee report: 14 members + 3 research students in its closing named-performer list; not an official complete cast.',
    source_ids: ['AKB15-S2399'],
    claim_ids: ['AKB15-C2395'],
    new_central_events: 1,
  },
  owner_credits: ownerSpecs.map((owner) => ({
    member_id: owner.id,
    member_name_ja: owner.name,
    year: 2007,
    member_year_id: `${owner.id}@2007`,
    cohort_label: owner.cohort,
    target_tier: 'early_1_to_7_and_1_5',
    event_id: event.id,
    event_family_id: 'akb48_theater_2007_year_end_final_show_2007-12-26',
    topic_id: 'akb_2007_himawari_second_stage_year_end_final_performance_2007-12-26',
    source_ids: ['AKB15-S2399'],
    claim_ids: ['AKB15-C2395'],
    basis: `The report’s closing 出演メンバー list explicitly names ${owner.name} for this singular 2007-12-26 year-end performance. This is not a personal highlight or a claim about the whole stage run.`,
    before_topic_count: owner.topicCount,
    after_topic_count: owner.topicCount + 1,
    target_floor: 5,
    member_event_id: `akb15-member-h879-himawari-yearend-${owner.id.slice(-12)}`,
    membership_boundary: 'Dated public performance only; no formal joining date or continuous interval inferred.',
  })),
  member_year_rows_added: [{
    member_year_id: 'akb-person:10c4d382c1d4@2007',
    member_id: 'akb-person:10c4d382c1d4',
    member_name_ja: '宮崎美穂',
    year: 2007,
    cohort_label: '5期',
    target_floor: 5,
    counted_topic_count: 1,
    topic_ids: ['akb_2007_himawari_year_end_final_performance_2007-12-26'],
    basis: 'The attendee report names 宮崎美穂 in the closing participant list and explicitly records three songs in a substitute position; this establishes one date-specific public activity record only.',
    source_ids: ['AKB15-S2399'],
    claim_ids: ['AKB15-C2395'],
    joined_at_inferred: false,
    continuous_interval_inferred: false,
  }],
  after: {
    rows: 1413,
    rows_meeting_floor: 775,
    rows_below_floor: 638,
    minimum_assignment_gap_slots: 1229,
    preferred_assignment_gap_slots: 2590,
    known_row_meeting_rate_percent: 54.8,
    priority_2007_rows_below_floor: 35,
    priority_2007_gap_slots: 92,
  },
  counts: {
    sources_added: 1,
    claims_added: 1,
    central_events_added: 1,
    member_event_rows_added: 2,
    owner_topic_links_added: 2,
    member_year_rows_added: 1,
    priority_floor_crossings: 0,
    minimum_gap_change: 2,
    preferred_gap_change: 2,
  },
  source_boundary: 'The same-day report is the only source for the exact final-show occurrence, named report roster, and Miyazaki performance. The official Chronicle only establishes the stage opening date and does not serve as a 2007 player-facing source for this event.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

const paths = {
  sources: `${milestones}/sources.json`, claims: `${milestones}/claims.json`,
  events: `${milestones}/events.json`, memberEvents: `${milestones}/member-events.json`,
  staged: `${chronology}/staged-members.json`, coverage: `${chronology}/member-year-coverage.json`,
};
const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEventRows = read(paths.memberEvents);
const staged = read(paths.staged), coverage = read(paths.coverage);
const stagedMember = staged.find((row) => row.id === chronologyMember.member_id);
const coverageMember = coverage.members.find((row) => row.id === chronologyMember.member_id);
const cohort = coverage.cohorts.find((row) => row.generation === 5);
if (!stagedMember || !coverageMember || !cohort) throw new Error('Miyazaki 5期 canonical/coverage row missing');
if (stagedMember.name_ja !== chronologyMember.name_ja || coverageMember.name_ja !== chronologyMember.name_ja) throw new Error('Miyazaki canonical name mismatch');
if (coverage.member_years.some((row) => row.id === chronologyMember.id)) throw new Error('H879 member-year row already exists outside the idempotent snapshot');
if (coverage.member_years.filter((row) => row.id === 'akb-person:10c4d382c1d4@2008').length !== 1) throw new Error('expected existing Miyazaki 2008 row');
if (crosswalk.owner_credits.some((row) => row.before_topic_count !== 2)) throw new Error('underfloor baseline drift; recalculate H879 credits before write');

const proposed = [
  ['sources', sources, source], ['claims', claims, claim], ['events', events, event],
  ...memberEvents.map((row) => ['memberEvents', memberEventRows, row]),
];
for (const [label, rows, value] of proposed) {
  const existing = rows.find((row) => row.id === value.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${label} id collision: ${value.id}`);
}

if (write) {
  addOnce(sources, source, 'source');
  addOnce(claims, claim, 'claim');
  addOnce(events, event, 'event');
  for (const row of memberEvents) addOnce(memberEventRows, row, 'member-event');
  save(paths.sources, sources); save(paths.claims, claims); save(paths.events, events); save(paths.memberEvents, memberEventRows);

  stagedMember.source_ids = [...new Set([...stagedMember.source_ids, 'AKB15-S2399'])];
  stagedMember.membership_years_verified = [...new Set([...stagedMember.membership_years_verified, 2007])].sort((a, b) => a - b);
  stagedMember.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2007-12-26',
    interval_type: 'one contemporaneous attendee report names this research student in a three-song substitute role at the 2007 year-end performance; date-specific presence only',
    source_ids: ['AKB15-S2399'],
    verification_status: 'source_limited_named_public_performance_presence; no formal accession or continuous interval inferred',
    scope: 'One date only. Do not infer joined_at, last_enrolled_at, or activity on intervening dates.',
  });
  stagedMember.verification_status += '; H879: one contemporaneous attendee report confirms a date-specific 2007-12-26 public performance only; formal accession and continuous interval remain unknown';

  coverageMember.source_ids = [...new Set([...coverageMember.source_ids, 'AKB15-S2399'])];
  coverageMember.membership_years_verified = [...new Set([...coverageMember.membership_years_verified, 2007])].sort((a, b) => a - b);
  coverageMember.membership_intervals_verified.push(stagedMember.membership_intervals_verified.at(-1));
  coverageMember.roster_source_status += '; H879: 2007-12-26 date-specific performance presence only; no formal interval inferred';
  coverage.member_years.push(chronologyMember);
  coverage.member_years.sort((a, b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja, 'ja'));
  cohort.known_verified_member_year_count += 1;
  cohort.member_year_record_ids.push(chronologyMember.id);
  cohort.member_year_record_ids.sort();
  coverage.counts.known_verified_member_year_records += 1;
  coverage.counts.preserved_source_linked_year_records += 1;
  coverage.counts.member_years_below_assigned_topic_target += 1;
  coverage.counts.source_member_event_candidate_rows += memberEvents.length;
  coverage.updated_at = '2026-11-30';
  save(paths.staged, staged); save(paths.coverage, coverage);
  save(`${chronology}/member-year-owner-topic-crosswalk-h879.json`, crosswalk);
}

console.log(JSON.stringify({
  mode: write ? 'write' : 'read-only-preflight',
  expected: { source_id: source.id, claim_id: claim.id, event_id: event.id, owner_links: ownerSpecs.length, point_year_rows: 1 },
  existing: { source: sources.some((row) => row.id === source.id), claim: claims.some((row) => row.id === claim.id), event: events.some((row) => row.id === event.id) },
  h865_expected_after: crosswalk.after,
  full_member_year_denominator: null,
}, null, 2));
