import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const writeMode = process.argv.includes('--write');
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const optional = (relative) => fs.existsSync(path.join(root, relative)) ? read(relative) : null;
const writeJson = (relative, value) => {
  const target = path.join(root, relative);
  const temporary = `${target}.h878-tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temporary, target);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ensureRecord = (rows, record) => {
  const existing = rows.find((row) => row.id === record.id);
  if (existing && !same(existing, record)) throw new Error(`Conflicting existing ${record.id}`);
  if (!existing) rows.push(record);
};

const eventId = 'akb-2007-team-b-second-stage-aitakatta';
const topicId = 'team_b_second_stage_aitakatta_2007-10_to_2008-02';
const sourceId = 'AKB15-S2398';
const claimId = 'AKB15-C2394';
const priorIds = ['h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876'];
const targetsSpec = [
  { name: '佐伯美香', role: 'Named as a research student performing in the reported 16-person show.' },
  { name: '瓜屋茜', role: 'Named as a research student in the reported 16-person show; the report says she substituted for 米沢瑠美.' },
  { name: '渡辺茉莉絵', role: 'Named as a research student making her first stage appearance in the reported show; the report says she substituted for 松岡由紀.' },
];

const coverage = read(`${chronology}/member-year-coverage.json`);
const census = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const h860 = read(`${chronology}/member-year-owner-topic-crosswalk-h860.json`);
const h861 = read(`${chronology}/member-year-owner-topic-opportunity-scan-h861.json`);
const tiers = read(`${milestones}/member-priority-tiers.json`);
const sources = read(`${milestones}/sources.json`);
const claims = read(`${milestones}/claims.json`);
const events = read(`${milestones}/events.json`);
const memberEvents = read(`${milestones}/member-events.json`);
const membersByName = new Map(coverage.members.map((member) => [member.name_ja, member]));
const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const priorCrosswalks = priorIds.map((id) => optional(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`)).filter(Boolean);
if (priorCrosswalks.length !== priorIds.length) throw new Error('One or more required predecessor crosswalks are missing.');

const topics = new Map();
const addTopic = (memberId, year, topic) => {
  const key = `${memberId}@${year}`;
  if (!topics.has(key)) topics.set(key, new Set());
  topics.get(key).add(topic);
};
for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of priorCrosswalks) for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);

const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topics.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return {
    rows: memberYears.size,
    rows_meeting_floor: meeting,
    rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)),
  };
};

const event = events.find((row) => row.id === eventId);
if (!event || event.event_date !== '2007-10-07/2008-02-21' || event.kind !== 'team_b_second_stage_recording_cast_period') {
  throw new Error('The existing Team B 2nd-stage event identity or period changed; inspect before continuing.');
}
if (!event.member_ids?.length || !event.member_ids.includes('akb-person:9c9a05fc7050')) throw new Error('The existing recording-credit roster is missing or malformed.');
const existingH878 = optional(`${chronology}/member-year-owner-topic-crosswalk-h878.json`);
if ((sources.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) || memberEvents.some((row) => row.id.startsWith('akb15-member-h878-team-b2-'))) && !existingH878) {
  throw new Error('One or more H878 records exist without a completed crosswalk.');
}

const targets = targetsSpec.map((spec) => {
  const member = membersByName.get(spec.name);
  if (!member?.id?.startsWith('akb-person:')) throw new Error(`No exact canonical identity for ${spec.name}`);
  const memberYear = memberYears.get(`${member.id}@2007`);
  if (!memberYear || memberYear.cohort_label !== '4期') throw new Error(`No extant 2007 4期 person-year row for ${spec.name}`);
  const before = topics.get(`${member.id}@2007`)?.size || 0;
  if (floorFor(memberYear) !== 5 || before >= 5 || topics.get(`${member.id}@2007`)?.has(topicId)) {
    throw new Error(`Underfloor or duplicate-topic baseline drift for ${spec.name}: ${before}/${floorFor(memberYear)}`);
  }
  return { ...spec, id: member.id, memberYear, before, floor: 5 };
});
const baseline = rollup();
if (baseline.rows !== 1412 || baseline.rows_meeting_floor !== 775 || baseline.minimum_assignment_gap_slots !== 1230 || baseline.preferred_assignment_gap_slots !== 2591) {
  throw new Error(`Baseline drift: ${JSON.stringify(baseline)}; reconcile the effective owner-topic union before writing.`);
}

const source = {
  id: sourceId,
  title: 'AKB48＠メモリスト：ニュータイプ 研究生、渡辺茉莉絵 初ステージ（11/4 昼公演、チームB 2nd 23回目）',
  url: 'https://akb48.blog.fc2.com/blog-entry-845.html',
  published_at: '2007-11-04T23:50:00+09:00',
  publication_date_status: 'The contemporaneous attendee report is timestamped 2007-11-04 23:50 JST and describes the 2007-11-04 daytime performance.',
  retrieved_at: '2026-11-30',
  source_level: 'C_contemporaneous_attendee_report_directly_opened',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the full same-day report. Its heading identifies Team B 2nd Stage performance 23; the report states that 13 Team B members and three research students performed, names 佐伯美香、瓜屋茜、渡辺茉莉絵, and attributes two substitute roles. This is one observer’s named report, not an official complete-cast record or proof of every other performance.',
  content_sensitivity: 'public_group_performance_metadata; attributed attendee account; no private response inferred',
  rights_status: 'Metadata and concise paraphrase only; no photos, full stage transcript, complete setlist, or lyrics copied.',
  claims: [claimId],
};
const claim = {
  id: claimId,
  claim: 'AKB48＠メモリストの2007年11月4日23:50同期觀演報告把當日午間演出稱為Team B 2nd Stage第23回，記錄當場為Team B 13名加研究生3名，並列出佐伯美香、瓜屋茜、渡辺茉莉絵；文中稱瓜屋茜代役米沢瑠美、渡辺茉莉絵代役松岡由紀。這只證明該觀演者報告了這三人的當場參與，不代表官方完整名單、其餘場次出席或完整在籍區間。',
  source_ids: [sourceId],
  event_date: '2007-11-04',
  known_since: '2007-11-04',
  valid_from: '2007-11-04',
  valid_to: '2007-11-04',
  date_precision: 'The report is timestamped 2007-11-04 23:50 JST and identifies the performance as the daytime show on 2007-11-04.',
  verification_status: 'verified_as_one_contemporary_attendee_report; participant_claim_attributed_not_officially_rostered',
  claim_type: 'CONTEMPORANEOUS_ATTENDEE_REPORT_NAMED_STAGE_PARTICIPANTS',
  module: 'TEAM_THEATER_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public group performance metadata; individual participation is attributed to one contemporary observer',
  rights_status: 'Factual metadata and concise paraphrase only.',
  scope: 'This is a dated account of one 2007-11-04 daytime performance within the existing Team B 2nd-stage run. It does not establish attendance at other shows, an official complete cast, player access, ticket lottery odds, or formal/continuous membership dates. The main event’s official names remain recording credits; this report is separate as-run evidence.',
};

const supplemental = {
  source_id: sourceId,
  claim_id: claimId,
  performance_date: '2007-11-04',
  performance_slot: 'daytime; report labels this Team B 2nd Stage show no. 23',
  reported_performer_count: 16,
  reported_team_member_count: 13,
  research_student_names_ja: targets.map((target) => target.name),
  reported_substitutions: [
    { substitute_name_ja: '瓜屋茜', for_name_ja: '米沢瑠美' },
    { substitute_name_ja: '渡辺茉莉絵', for_name_ja: '松岡由紀' },
  ],
  complete_official_cast_confirmed: false,
  source_boundary: 'A single same-day attendee report’s as-run list for one daytime performance only. Existing event member_ids remain the official archive recording-credit scope and are not replaced or expanded into a nightly roster. No claim is made about other dates or formal membership intervals.',
};

const updatedEvent = structuredClone(event);
updatedEvent.source_ids = [...new Set([...(updatedEvent.source_ids || []), sourceId])];
updatedEvent.claim_ids = [...new Set([...(updatedEvent.claim_ids || []), claimId])];
updatedEvent.verification_status = 'Official archive supports stage-period recording credits; supplemental contemporaneous attendee report names three research-student participants for one 2007-11-04 daytime show only; no complete nightly or official as-run roster is inferred.';
updatedEvent.supplemental_participant_evidence = [
  ...(updatedEvent.supplemental_participant_evidence || []).filter((row) => row.source_id !== sourceId),
  supplemental,
];
const h878ScopeSentence = 'A separate same-day report, S2398/C2394, describes one 2007-11-04 daytime performance and names three research students. Preserve the official archive roster as recording credits; this report is one-performance attendee evidence and does not establish the full stage cast or other show attendance.';
if (!updatedEvent.scope_note.includes(h878ScopeSentence)) updatedEvent.scope_note = `${updatedEvent.scope_note} ${h878ScopeSentence}`;

const memberEventRows = targets.map((target) => {
  const suffix = target.id.slice('akb-person:'.length);
  return {
    id: `akb15-member-h878-team-b2-${suffix}`,
    generation: 4,
    cohort: '4期',
    member_id: target.id,
    member_name_ja: target.name,
    event_date: '2007-11-04',
    announcement_date: null,
    known_since: '2007-11-04',
    kind: 'contemporary_attendee_report_named_research_student_participation_in_team_b_second_stage',
    topic_group: topicId,
    related_event_id: eventId,
    source_ids: [sourceId],
    claim_ids: [claimId],
    verification_status: `The same-day attendee report names ${target.name} among three research students at one 2007-11-04 daytime performance. The participation is attributed to that report only; no other show or formal membership interval is inferred.`,
    content_sensitivity: 'public_group_performance_metadata; attributed attendee report',
    member_year_counted: true,
    member_year_count_reason: 'A direct same-day report names this canonical 4期 member at one performance in the stage run; count one shared 2007 stage topic only.',
    participation_role: target.role,
    research_target_tier: 'early_1_to_7_and_1_5',
    playability: 'research_only; no member-specific dialogue, player attendance, or private response is modeled.',
    date_precision: 'Single performance date stated in a report timestamped 2007-11-04 23:50 JST.',
    scope_note: 'This as-run report supplements the existing official recording-cast event. Do not count the same Team B 2nd Stage again for repeat appearances or separate song details; do not infer formal joining date or continuous membership.',
    identity_resolution_status: 'exact_name_match_to_existing_canonical_4ki_identity_and_2007_member_year_row',
  };
});

const ownerCredits = targets.map((target, index) => ({
  member_id: target.id,
  member_name_ja: target.name,
  year: 2007,
  member_year_id: `${target.id}@2007`,
  cohort_label: '4期',
  target_tier: 'early_1_to_7_and_1_5',
  event_id: eventId,
  event_family_id: topicId,
  topic_id: topicId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  basis: `A direct same-day attendee report names ${target.name} in the research-student performance list for one Team B 2nd Stage show on 2007-11-04. One shared stage-run topic only; not a personal highlight or a claim about the full run.`,
  before_topic_count: target.before,
  after_topic_count: target.before + 1,
  target_floor: target.floor,
  member_event_id: memberEventRows[index].id,
  membership_boundary: 'Dated public performance only; does not establish a formal joining date or continuous membership interval.',
}));

const afterTopics = new Map([...topics.entries()].map(([key, values]) => [key, new Set(values)]));
for (const credit of ownerCredits) afterTopics.get(credit.member_year_id).add(credit.topic_id);
const beforeTopics = new Map(topics);
topics.clear();
for (const [key, values] of afterTopics) topics.set(key, values);
const after = rollup();
topics.clear();
for (const [key, values] of beforeTopics) topics.set(key, values);
if (after.rows !== 1412 || after.rows_meeting_floor !== 775 || after.minimum_assignment_gap_slots !== 1227 || after.preferred_assignment_gap_slots !== 2588) {
  throw new Error(`Unexpected post-credit rollup: ${JSON.stringify(after)}`);
}

const priority2007Rows = [...memberYears.entries()]
  .filter(([key, row]) => Number(key.split('@')[1]) === 2007 && floorFor(row) >= 5)
  .map(([key, row]) => ({ key, row, topics: topics.get(key)?.size || 0, floor: floorFor(row) }));
const baseline2007Gap = priority2007Rows.reduce((sum, row) => sum + Math.max(0, row.floor - row.topics), 0);
const result = {
  schema: 'member-year-owner-topic-crosswalk-v1',
  id: 'H878',
  created_at: '2026-11-30',
  status: 'existing_team_b_second_stage_supplemented_with_one_same_day_as_run_report_three_underfloor_4ki_rows_linked_research_only',
  baseline: { artifact: 'H877 effective owner-topic union', ...baseline },
  batch_rule: 'Attach one directly opened same-day report to the existing Team B 2nd Stage event. Use the stage run as one shared topic for only source-named, existing underfloor 4期 rows. Keep the official recording-credit roster distinct from one show’s attendee account; do not add central events or member-year rows, split repeated performances into multiple topics, or treat search-result-only clues as verified participation.',
  event: {
    id: eventId,
    date: '2007-10-07/2008-02-21',
    performance_evidence_date: '2007-11-04',
    family_id: topicId,
    source_roster_names_added: targets.length,
    source_list_scope: 'One directly opened same-day attendee report: 13 Team B members + 3 named research students at one daytime performance; official recording credits remain unchanged.',
    source_ids: [...new Set([...(event.source_ids || []), sourceId])],
    claim_ids: [...new Set([...(event.claim_ids || []), claimId])],
    new_central_events: 0,
  },
  owner_credits: ownerCredits,
  rejected_or_not_counted: [
    { name_ja: '藤江れいな', current_2007_topic_count: 2, floor: 5, reason: 'A search-index excerpt for a separate 10/14 report was a discovery lead only in this batch; no direct page or second reliable source was opened, so no owner credit.' },
    { name_ja: '成瀬理沙', current_2007_topic_count: 2, floor: 5, reason: 'A search-index excerpt for a separate 10/27 report was a discovery lead only in this batch; no direct page or second reliable source was opened, so no owner credit.' },
  ],
  focus_2007: {
    target_rows: targets.map((target) => ({ member_id: target.id, member_name_ja: target.name, before_topics: target.before, after_topics: target.before + 1, floor: target.floor })),
    priority_rows_below_floor_before: priority2007Rows.filter((row) => row.topics < row.floor).length,
    priority_rows_below_floor_after: priority2007Rows.filter((row) => row.topics < row.floor).length,
    priority_gap_slots_before: baseline2007Gap,
    priority_gap_slots_after: baseline2007Gap - targets.length,
    floor_crossings: 0,
  },
  after,
  gap_reduction: { minimum_assignment_gap_slots: 3, preferred_assignment_gap_slots: 3 },
  counts: { sources_added: 1, claims_added: 1, existing_central_events_supplemented: 1, new_central_events: 0, member_event_rows_added: 3, new_member_year_rows: 0, owner_topic_credits_added: 3, new_event_families: 0, new_runtime_moments: 0, new_playable_events: 0 },
  source_boundary: 'S2398/C2394 directly supports a single 2007-11-04 daytime performance as reported by one contemporary attendee. The source has no official status and is not evidence for other dates, complete cast, player access or audience consensus. Ten-day search-index clues are excluded from the owner union.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

if (!writeMode) {
  console.log(JSON.stringify({ mode: 'read-only', baseline, after, owner_credits: ownerCredits, counts: result.counts }, null, 2));
  process.exit(0);
}

ensureRecord(sources, source);
ensureRecord(claims, claim);
for (const row of memberEventRows) ensureRecord(memberEvents, row);
const eventIndex = events.findIndex((row) => row.id === eventId);
events[eventIndex] = updatedEvent;
writeJson(`${milestones}/sources.json`, sources);
writeJson(`${milestones}/claims.json`, claims);
writeJson(`${milestones}/events.json`, events);
writeJson(`${milestones}/member-events.json`, memberEvents);
writeJson(`${chronology}/member-year-owner-topic-crosswalk-h878.json`, result);
console.log(JSON.stringify({ mode: 'write', baseline, after, owner_credits: ownerCredits, counts: result.counts }, null, 2));
