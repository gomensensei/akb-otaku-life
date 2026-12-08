import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const milestonesPath = 'data/research/2026-10-25-akb-milestones';
const chronologyPath = 'data/research/2026-10-25-member-chronology';
const writeMode = process.argv.includes('--write');
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const optional = (relative) => fs.existsSync(path.join(root, relative)) ? read(relative) : null;
const writeJson = (relative, value) => {
  const target = path.join(root, relative);
  const temporary = `${target}.h876-tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temporary, target);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ensureRecord = (rows, record) => {
  const existing = rows.find((row) => row.id === record.id);
  if (existing && !same(existing, record)) throw new Error(`Conflicting existing ${record.id}`);
  if (!existing) rows.push(record);
};

const eventId = 'akb-2007-theater-second-anniversary-limited-first-day';
const eventFamilyId = 'akb_2007_himawarigumi_second_stage_opening_2007-12-08';
const topicId = eventFamilyId;
const sourceId = 'AKB15-S2394';
const claimId = 'AKB15-C2390';
const chronicleSourceId = 'AKB15-S01';
const chronicleClaimId = 'AKB15-C2391';
const rosterNames = [
  '宮澤佐江', '前田敦子', '松原夏海', '秋元才加', '小野恵令奈', '河西智美', '佐藤夏希', '板野友美',
  '高橋みなみ', '峯岸みなみ', '大島麻衣', '大島優子', '増田有華', '佐藤由加理', '小嶋陽菜', '野呂佳代',
  '篠田麻里子', '成田梨紗', '成瀬理沙', '藤江れいな', '中田ちさと', '小原春香', '近野莉菜',
];
const targetNames = ['成瀬理沙', '藤江れいな', '中田ちさと'];
const rosterEvidence = {
  source_id: sourceId,
  claim_id: claimId,
  list_heading: '出演メンバー',
  reported_named_participant_count: 23,
  names_before_research_student_subheading: rosterNames.slice(0, 18),
  names_under_research_student_subheading: rosterNames.slice(18),
  complete_official_cast_confirmed: false,
  source_boundary: 'One contemporary attendee report. Its song-by-song notes use tentative wording and describe limited appearances; this is a named participant list, not an official complete role-by-song cast or proof of every member performing the whole stage.',
};

const coverage = read(`${chronologyPath}/member-year-coverage.json`);
const census = read(`${chronologyPath}/member-year-priority-census-h784.json`);
const h826 = read(`${chronologyPath}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronologyPath}/member-year-overlay-rebase-h766.json`);
const h860 = read(`${chronologyPath}/member-year-owner-topic-crosswalk-h860.json`);
const h861 = read(`${chronologyPath}/member-year-owner-topic-opportunity-scan-h861.json`);
const tiers = read(`${milestonesPath}/member-priority-tiers.json`);
const sources = read(`${milestonesPath}/sources.json`);
const claims = read(`${milestonesPath}/claims.json`);
const events = read(`${milestonesPath}/events.json`);
const memberEvents = read(`${milestonesPath}/member-events.json`);
const membersByName = new Map(coverage.members.map((member) => [member.name_ja, member]));
const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const priorIds = ['h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875'];
const priorCrosswalks = priorIds.map((id) => optional(`${chronologyPath}/member-year-owner-topic-crosswalk-${id}.json`)).filter(Boolean);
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

const predecessor = events.find((row) => row.id === eventId);
if (!predecessor || predecessor.event_date !== '2007-12-08' || predecessor.member_ids?.length !== 0 || predecessor.member_names_ja?.length !== 0) {
  throw new Error('H245 baseline event has changed or already has a roster; inspect before continuing.');
}
if (sources.some((row) => row.id === sourceId) && !optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h876.json`)) throw new Error('H876 source exists without its crosswalk.');
if (claims.some((row) => row.id === claimId) && !optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h876.json`)) throw new Error('H876 claim exists without its crosswalk.');
if (memberEvents.some((row) => row.id.startsWith('akb15-member-h876-himawari2-opening-')) && !optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h876.json`)) throw new Error('H876 member-events exist without their crosswalk.');

const targets = targetNames.map((name) => {
  const member = membersByName.get(name);
  if (!member?.id?.startsWith('akb-person:')) throw new Error(`No exact canonical identity for ${name}`);
  const memberYear = memberYears.get(`${member.id}@2007`);
  if (!memberYear || memberYear.cohort_label !== '4期') throw new Error(`No extant 2007 4期 person-year row for ${name}`);
  const before = topics.get(`${member.id}@2007`)?.size || 0;
  if (before !== 1 || floorFor(memberYear) !== 5 || topics.get(`${member.id}@2007`)?.has(topicId)) {
    throw new Error(`Underfloor or duplicate-topic baseline drift for ${name}: ${before}/${floorFor(memberYear)}`);
  }
  return { id: member.id, name, memberYear, before, floor: floorFor(memberYear) };
});
const baseline = rollup();
if (baseline.rows !== 1412 || baseline.rows_meeting_floor !== 775 || baseline.minimum_assignment_gap_slots !== 1233 || baseline.preferred_assignment_gap_slots !== 2594) {
  throw new Error(`Baseline drift: ${JSON.stringify(baseline)}; reconcile the effective owner-topic union before writing.`);
}

const source = {
  id: sourceId,
  title: 'AKB48＠メモリスト：夢を死なせるわけにいかない公演開幕＆AKB48劇場2周年（12/8 ひまわり組 2nd 1回目）',
  url: 'https://akb48.blog.fc2.com/blog-entry-912.html',
  published_at: '2007-12-08T23:58:00+09:00',
  publication_date_status: 'The contemporaneous attendee report is timestamped 2007-12-08 23:58 JST; it reports the first performance and the event is date-bounded to that day.',
  retrieved_at: '2026-11-30',
  source_level: 'C_contemporaneous_attendee_report_directly_opened',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the full same-day attendee report. It identifies the performance as Himawarigumi 2nd 1st performance, documents the theater second anniversary and 250-person viewing limit, and ends with a 23-name section headed 出演メンバー, with a separate 研究生 subheading listing five names. Song-by-song notes include tentative wording and limited participation; the list is one observer record, not an official complete cast or audience consensus.',
  content_sensitivity: 'public_theater_performance_metadata_and_single_observer_testimony; no private dialogue reproduced',
  rights_status: 'Metadata and concise paraphrase only; no images, full setlist, lyrics or full blog text copied.',
  claims: [claimId],
};

const claim = {
  id: claimId,
  claim: 'AKB48＠メモリストの2007年12月8日23:58同期觀演報告將當日演出標為ひまわり組2nd「夢を死なせるわけにいかない」初日，並在文末「出演メンバー」欄列23名（其後另以「研究生」列出5名）。報告正文描述多人只參與部分段落，歌曲分配亦有推測措辭；此為一位觀演者的具名參與名單，不等於官方完整cast或每人全場出演。',
  source_ids: [sourceId],
  event_date: '2007-12-08',
  known_since: '2007-12-08',
  date_precision: 'Same-day report timestamp is 2007-12-08 23:58 JST; performance date is day precision.',
  verification_status: 'verified_contemporaneous_attendee_named_participant_list; limited_roles_and_official_cast_completeness_not_established',
  claim_type: 'CONTEMPORANEOUS_ATTENDEE_TESTIMONY_NAMED_PARTICIPANTS',
  module: 'TEAM_THEATER_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public group performance metadata; individual participation is attributed to one observer',
  rights_status: 'Factual metadata and concise paraphrase only.',
  scope: 'The official manager blog S1271 remains unnamed and does not establish the stage title. The separate same-day attendee report supplies the title and participant-list evidence. Do not infer ticketing odds, full-stage participation, official completeness, audience consensus, personal interactions, or continuous membership.',
};
const chronicleClaim = {
  id: chronicleClaimId,
  claim: 'AKB48官方Chronicle的2007年12月年表把12月8日列為ひまわり組2nd「夢を死なせるわけにいかない」公演初日。這是官方現行回顧年表所列日期；原始刊載時間及2007年當時何時向玩家公開均未知，年表本身沒有出演名單。',
  source_ids: [chronicleSourceId],
  event_date: '2007-12-08',
  known_since: null,
  valid_from: '2007-12-08',
  valid_to: '2007-12-08',
  date_precision: 'The current official retrospective chronology gives the event date; its original publication/update time is unknown.',
  verification_status: 'verified_official_retrospective_chronicle_entry_directly_opened_2026-11-30; original_publication_time_unknown',
  claim_type: 'AKB48_OFFICIAL_RETROSPECTIVE_THEATER_STAGE_OPENING',
  module: 'TEAM_THEATER_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_group_stage_metadata',
  rights_status: 'Factual date/title metadata only.',
  scope: 'Supports only the stage title and opening date. It does not name cast members, give an original fan-publication time, establish attendance, or describe ticket access.',
};

const updatedEvent = structuredClone(predecessor);
updatedEvent.source_ids = [...new Set([...updatedEvent.source_ids, chronicleSourceId, sourceId])];
updatedEvent.claim_ids = [...new Set([...updatedEvent.claim_ids, claimId, chronicleClaimId])];
updatedEvent.verification_status = 'official_same_day_anniversary_and_capacity_claim_preserved; supplementary_same_day_attendee_report_names_a_limited-role_participant_list; no_official_complete_cast_or_actual_attendance_claim';
updatedEvent.supplemental_participant_evidence = [
  ...(updatedEvent.supplemental_participant_evidence || []).filter((row) => row.source_id !== sourceId),
  rosterEvidence,
];
updatedEvent.scope_note = 'Keep the 250-person viewing limit separate from an application/draw rule, sell-out claim, actual crowd count, or player chance of entry. The official manager blog S1271 itself does not name the cast, team, or stage; the separate same-day observer report S2394 names the performance as Himawarigumi 2nd and supplies a 23-name 出演メンバー list, including five under its 研究生 subheading. This is attributed participant evidence with limited/tentative role notes, not an official complete cast or proof each person performed the full stage. Do not infer formal membership intervals, ticketing rules, or player attendance.';

const memberEventRows = targets.map((member) => {
  const suffix = member.id.slice('akb-person:'.length);
  return {
    id: `akb15-member-h876-himawari2-opening-${suffix}`,
    generation: 4,
    cohort: '4期',
    member_id: member.id,
    member_name_ja: member.name,
    event_date: '2007-12-08',
    announcement_date: null,
    known_since: '2007-12-08',
    kind: 'contemporary_report_named_participation_in_himawarigumi_second_stage_first_performance',
    topic_group: topicId,
    related_event_id: eventId,
    source_ids: [sourceId],
    claim_ids: [claimId],
    verification_status: `The same-day attendee report includes ${member.name} in its 研究生 participant list for the first Himawarigumi 2nd performance. This supports a named participation topic for that dated event only; the report does not establish a complete official cast or whole-stage role.`,
    content_sensitivity: 'public_group_performance_metadata; attributed attendee report',
    member_year_counted: true,
    member_year_count_reason: 'This directly dated public-performance report supplements the member’s existing 2007 cohort evidence; it does not infer a formal accession date or continuous membership interval.',
    participation_role: 'Named under the report’s 研究生 section; participation is attributed to one contemporary attendee record and no full-stage role is inferred.',
    research_target_tier: 'early_1_to_7_and_1_5',
    playability: 'one shared group-history topic; no member-specific dialogue or private player response is modeled.',
    date_precision: 'The report is dated 2007-12-08 23:58 JST; performance participation is recorded at day precision.',
    scope_note: 'One source-backed group-work topic for the existing 2007 member-year. Do not count the same performance separately as a theater-anniversary owner topic, infer full-stage participation, or extend formal membership.',
    identity_resolution_status: 'exact_name_match_to_existing_canonical_4ki_identity_and_2007_member_year_row',
  };
});

const credits = targets.map((member, index) => ({
  member_id: member.id,
  member_name_ja: member.name,
  year: 2007,
  member_year_id: `${member.id}@2007`,
  cohort_label: '4期',
  target_tier: 'early_1_to_7_and_1_5',
  event_id: eventId,
  event_family_id: eventFamilyId,
  topic_id: topicId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  basis: 'The same-day attendee report lists this canonical 4期 identity under 研究生 for the Himawarigumi 2nd opening event. One shared performance topic only; no full-stage role or official cast completeness is inferred.',
  before_topic_count: member.before,
  after_topic_count: member.before + 1,
  target_floor: member.floor,
  member_event_id: memberEventRows[index].id,
  membership_boundary: 'Dated public appearance only; does not establish a formal joining date or continuous membership interval.',
}));

const excluded = rosterNames.filter((name) => !targetNames.includes(name)).map((name) => {
  const member = membersByName.get(name);
  const memberYear = member && memberYears.get(`${member.id}@2007`);
  const count = memberYear ? topics.get(`${member.id}@2007`)?.size || 0 : null;
  const floor = memberYear ? floorFor(memberYear) : null;
  const reason = !member ? 'No current identity mapping; retain source spelling without inventing a canonical identity.'
    : !member.id.startsWith('akb-person:') ? 'Existing identity remains a candidate rather than canonical; no owner credit.'
      : !memberYear ? 'No canonical 2007 person-year row exists; preserve the source name without creating an inferred year.'
        : floor === 3 ? 'Outside this batch’s 1–7期／historical Kami8 priority floor.'
          : count >= floor ? 'Existing 2007 priority row already meets its floor; retain the named participant evidence without duplicate owner credit.'
            : 'Not selected for this batch; no unsupported owner link is added.';
  return { name_ja: name, member_id: member?.id || null, current_2007_topic_count: count, floor, reason };
});

const afterTopics = new Map([...topics.entries()].map(([key, values]) => [key, new Set(values)]));
for (const credit of credits) afterTopics.get(credit.member_year_id).add(credit.topic_id);
const beforeTopics = new Map(topics);
topics.clear();
for (const [key, values] of afterTopics) topics.set(key, values);
const after = rollup();
topics.clear();
for (const [key, values] of beforeTopics) topics.set(key, values);
if (after.rows !== 1412 || after.rows_meeting_floor !== 775 || after.minimum_assignment_gap_slots !== 1230 || after.preferred_assignment_gap_slots !== 2591) {
  throw new Error(`Unexpected post-credit rollup: ${JSON.stringify(after)}`);
}

const focusBefore = {
  underfloor_priority_rows: [...memberYears.entries()].filter(([key, row]) => Number(row.year) === 2007 && floorFor(row) >= 5 && (topics.get(key)?.size || 0) < floorFor(row)).length,
  minimum_gap_slots: [...memberYears.entries()].filter(([key, row]) => Number(row.year) === 2007 && floorFor(row) >= 5).reduce((sum, [key, row]) => sum + Math.max(0, floorFor(row) - (topics.get(key)?.size || 0)), 0),
};
const focusAfter = {
  underfloor_priority_rows: [...memberYears.entries()].filter(([key, row]) => Number(row.year) === 2007 && floorFor(row) >= 5 && (afterTopics.get(key)?.size || 0) < floorFor(row)).length,
  minimum_gap_slots: [...memberYears.entries()].filter(([key, row]) => Number(row.year) === 2007 && floorFor(row) >= 5).reduce((sum, [key, row]) => sum + Math.max(0, floorFor(row) - (afterTopics.get(key)?.size || 0)), 0),
};
if (focusBefore.underfloor_priority_rows !== 34 || focusBefore.minimum_gap_slots !== 96 || focusAfter.underfloor_priority_rows !== 34 || focusAfter.minimum_gap_slots !== 93) {
  throw new Error(`Unexpected 2007 priority gap: before=${JSON.stringify(focusBefore)} after=${JSON.stringify(focusAfter)}`);
}

const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-v1',
  id: 'H876',
  created_at: '2026-11-30',
  status: 'one_existing_2007_theater_anniversary_event_supplemented_with_attendee_participant_list_three_underfloor_4ki_rows_linked_research_only',
  baseline: { artifact: 'H875 effective owner-topic union', ...baseline },
  batch_rule: 'Supplement the existing 2007-12-08 H245 group event with a distinct same-day attendee source. Treat the Himawarigumi 2nd stage opening as one shared performance topic for only source-named, existing underfloor priority rows. Do not split the same performance into an anniversary topic, do not convert the attendee list into an official complete cast, and do not create missing member-year rows.',
  event: { id: eventId, date: '2007-12-08', family_id: eventFamilyId, source_roster_names: rosterNames.length, source_list_scope: '23-name attendee-report participant list; 18 before and 5 under 研究生 subheading; role detail limited', source_ids: ['AKB15-S01', 'AKB15-S1271', sourceId], claim_ids: ['AKB15-C1261', claimId, chronicleClaimId], new_central_events: 0 },
  owner_credits: credits,
  rejected_or_not_counted: excluded,
  focus_2007: {
    priority_owner_rows_before: focusBefore.underfloor_priority_rows,
    priority_owner_rows_after: focusAfter.underfloor_priority_rows,
    minimum_gap_slots_before: focusBefore.minimum_gap_slots,
    minimum_gap_slots_after: focusAfter.minimum_gap_slots,
    floor_crossings: credits.filter((credit) => credit.before_topic_count < credit.target_floor && credit.after_topic_count >= credit.target_floor).length,
    member_updates: credits.map((credit) => ({ member_id: credit.member_id, name_ja: credit.member_name_ja, before: credit.before_topic_count, after: credit.after_topic_count, floor: credit.target_floor })),
  },
  after,
  gap_reduction: {
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
    known_rows_meeting_floor: after.rows_meeting_floor - baseline.rows_meeting_floor,
  },
  counts: {
    source_roster_name_placements: rosterNames.length,
    canonical_identity_matches: rosterNames.filter((name) => membersByName.get(name)?.id?.startsWith('akb-person:')).length,
    existing_2007_member_year_rows_in_source_list: rosterNames.filter((name) => { const member = membersByName.get(name); return member?.id?.startsWith('akb-person:') && memberYears.has(`${member.id}@2007`); }).length,
    owner_assignments_added: credits.length,
    duplicate_topic_assignments: 0,
    new_group_events: 0,
    enriched_existing_group_events: 1,
    new_member_year_rows_created: 0,
    runtime_moments_added: 0,
    runtime_verified_contracts: 0,
  },
  source_boundary: 'AKB official chronicle S01 supports the stage title and opening date; the contemporaneous attendee report S2394 supports its own 23-name participant list and individual dated appearances. The official manager blog S1271 independently documents the anniversary and 250-person viewing limit but does not name the stage/cast. Do not present one observer’s roster or reception as official completeness or audience consensus.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

const existingCrosswalk = optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h876.json`);
if (existingCrosswalk && !same(existingCrosswalk, crosswalk)) throw new Error('Existing H876 crosswalk differs from the deterministic reconciliation result.');
const currentEvent = structuredClone(predecessor);
currentEvent.source_ids = [...new Set([...currentEvent.source_ids, chronicleSourceId, sourceId])];
currentEvent.claim_ids = [...new Set([...currentEvent.claim_ids, claimId, chronicleClaimId])];
currentEvent.verification_status = updatedEvent.verification_status;
currentEvent.supplemental_participant_evidence = [...(currentEvent.supplemental_participant_evidence || []).filter((row) => row.source_id !== sourceId), rosterEvidence];
currentEvent.scope_note = updatedEvent.scope_note;
if (existingCrosswalk && !same(events.find((row) => row.id === eventId), currentEvent)) throw new Error('Existing canonical event differs from H876 expected enrichment.');
const existingH876Rows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h876-himawari2-opening-'));
if (existingCrosswalk && (!same(existingH876Rows, memberEventRows))) throw new Error('Existing H876 member-event rows differ from the deterministic reconciliation result.');

const chronicleSource = sources.find((row) => row.id === chronicleSourceId);
if (!chronicleSource) throw new Error('Existing official chronicle source AKB15-S01 is missing.');
const updatedChronicleSource = structuredClone(chronicleSource);
updatedChronicleSource.claims = [...new Set([...(updatedChronicleSource.claims || []), chronicleClaimId])];
updatedChronicleSource.retrieved_at = '2026-11-30';
if (!String(updatedChronicleSource.observed_via || '').includes('H876')) {
  updatedChronicleSource.observed_via += ' H876 directly reopened the current official Chronicle on 2026-11-30 and confirmed the 2007-12-08 ひまわり組2nd opening entry; the chronology does not provide the original publication time or cast.';
}
const sourceRecords = [source];
const claimRecords = [claim, chronicleClaim];
const eventRecords = [updatedEvent];
for (const record of sourceRecords) ensureRecord(sources, record);
for (const record of claimRecords) ensureRecord(claims, record);
const chronicleIndex = sources.findIndex((row) => row.id === chronicleSourceId);
sources[chronicleIndex] = updatedChronicleSource;
const eventIndex = events.findIndex((row) => row.id === eventId);
if (eventIndex < 0) throw new Error('Expected H245 event disappeared.');
events[eventIndex] = updatedEvent;
for (const record of memberEventRows) ensureRecord(memberEvents, record);

const targetPaths = [
  `${milestonesPath}/sources.json`,
  `${milestonesPath}/claims.json`,
  `${milestonesPath}/events.json`,
  `${milestonesPath}/member-events.json`,
];
if (writeMode) {
  const backupDir = path.join(root, 'output/h876/prewrite-2026-11-30');
  const backupManifestPath = path.join(backupDir, 'manifest.json');
  if (existingCrosswalk) throw new Error('H876 already exists; use the read-only reconciliation mode instead of rewriting its original prewrite evidence.');
  if (fs.existsSync(backupManifestPath)) throw new Error('H876 prewrite manifest already exists; refusing to overwrite the original snapshot.');
  fs.mkdirSync(backupDir, { recursive: true });
  const manifest = [];
  for (const relative of targetPaths) {
    const bytes = fs.readFileSync(path.join(root, relative));
    const target = path.join(backupDir, relative.replaceAll('/', '__'));
    fs.writeFileSync(target, bytes);
    manifest.push({ path: relative, backup_path: path.relative(root, target).replaceAll('\\', '/'), sha256: (await import('node:crypto')).createHash('sha256').update(bytes).digest('hex') });
  }
  fs.writeFileSync(path.join(backupDir, 'manifest.json'), `${JSON.stringify({ batch: 'H876', created_at: '2026-11-30', files: manifest }, null, 2)}\n`, 'utf8');
  for (const [relative, rows] of [
    [`${milestonesPath}/sources.json`, sources],
    [`${milestonesPath}/claims.json`, claims],
    [`${milestonesPath}/events.json`, events],
    [`${milestonesPath}/member-events.json`, memberEvents],
  ]) writeJson(relative, rows);
  if (!existingCrosswalk) writeJson(`${chronologyPath}/member-year-owner-topic-crosswalk-h876.json`, crosswalk);
}

console.log(JSON.stringify({
  mode: writeMode ? 'write' : 'read_only_check',
  baseline,
  after,
  event_id: eventId,
  source_roster_name_placements: rosterNames.length,
  canonical_identity_matches: crosswalk.counts.canonical_identity_matches,
  existing_2007_member_year_rows: crosswalk.counts.existing_2007_member_year_rows_in_source_list,
  focus_2007: crosswalk.focus_2007,
  owner_credits: credits.map(({ member_name_ja, before_topic_count, after_topic_count, target_floor }) => ({ member_name_ja, before_topic_count, after_topic_count, target_floor })),
  added_sources: 1,
  added_claims: 2,
  new_events: 0,
  enriched_events: 1,
  member_events: memberEventRows.length,
  runtime_verified: false,
}, null, 2));
