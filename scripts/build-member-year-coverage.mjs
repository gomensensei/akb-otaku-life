import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const identityResolutions = read('data/research/2026-10-25-member-chronology/identity-resolutions.json');
const identityResolutionBySourceId = new Map(identityResolutions.resolutions.map((row) => [row.source_member_id, row]));
const memberYearEvidenceOverrides = read('data/research/2026-10-25-member-chronology/member-year-evidence-overrides.json');
if (memberYearEvidenceOverrides.version !== 'member-year-evidence-overrides-1'
  || memberYearEvidenceOverrides.counts?.preserved_member_year_slices !== memberYearEvidenceOverrides.records?.length) {
  throw new Error('Member-year evidence override ledger version/count mismatch.');
}
const overridesByMemberPath = new Map();
for (const row of memberYearEvidenceOverrides.records) {
  if (!row.id || row.id !== `${row.member_id}@${row.year}` || !row.cohort_label || !row.source_ids?.length
    || (!row.supporting_date_facts?.length && !row.membership_intervals_verified?.length) || row.continuity_inference !== false) {
    throw new Error(`Invalid source-preservation row ${row.id ?? '(missing id)'}.`);
  }
  const key = `${row.member_id}@${row.cohort_label}`;
  const rows = overridesByMemberPath.get(key) ?? [];
  rows.push(row);
  overridesByMemberPath.set(key, rows);
}
const overridesForPath = (memberId, cohortLabel) => overridesByMemberPath.get(`${memberId}@${cohortLabel}`) ?? [];
const resolvePersonIdentity = (person) => {
  const resolution = identityResolutionBySourceId.get(person.id);
  if (!resolution) return { ...person, identity_alias_ids: person.identity_alias_ids ?? [], identity_resolution_ids: person.identity_resolution_ids ?? [] };
  if (resolution.name_ja !== person.name_ja) throw new Error(`Identity resolution ${resolution.id} name mismatch for ${person.id}`);
  return {
    ...person,
    id: resolution.canonical_member_id,
    name_ja: resolution.canonical_name_ja ?? person.name_ja,
    identity_alias_ids: [...new Set([...(person.identity_alias_ids ?? []), person.id])],
    identity_resolution_ids: [...new Set([...(person.identity_resolution_ids ?? []), resolution.id])],
  };
};
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json').map(resolvePersonIdentity);
const legacyMemberEvents = read('data/research/2026-10-25-member-events/member-events.json');
const curatedDiscoveries = read('data/research/2026-10-25-akb-milestones/member-discoveries.json').map(resolvePersonIdentity);
const earlyMemberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const rosterReviews = read('data/research/2026-10-25-akb-milestones/roster-review.json');
const priorityTiers = read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const assignedTopicTarget = (person, generation) => (person.research_priority_groups ?? []).includes('historical_kami8')
  ? priorityTiers.topic_target_rules.historical_kami8.verified_member_year_target
  : generation >= 1 && generation <= 7
    ? priorityTiers.topic_target_rules.generation_1_to_7.verified_member_year_target
    : priorityTiers.topic_target_rules.other_generations.verified_member_year_target;
const yearFromDate = (value) => {
  const match = typeof value === 'string' ? value.match(/^(\d{4})/) : null;
  return match ? Number(match[1]) : null;
};
function intervalSupportsYear(interval, year) {
  if (Number.isInteger(interval.year_presence_only)) return interval.year_presence_only === year;
  const presenceYear = yearFromDate(interval.activity_presence_at);
  if (presenceYear !== null) return presenceYear === year;
  const startYear = yearFromDate(interval.valid_from ?? interval.first_public_activity_at ?? interval.activity_started_at);
  const endYear = yearFromDate(interval.valid_to ?? interval.last_enrolled_at ?? interval.activity_ended_at);
  if (startYear !== null && year < startYear) return false;
  if (endYear !== null && year > endYear) return false;
  // Undated base membership records can support the person's explicitly listed
  // verified years; dated activity slices must stay in their own calendar year.
  return true;
}
const runtimeSource = readFileSync(resolve(root, 'src/world/akb-members.ts'), 'utf8');
const runtime = [...runtimeSource.matchAll(/\{id:'(akb-person:[^']+)',nameJa:'([^']+)',generation:(\d+),publiclyIntroduced:'([^']+)'/g)]
  .map(([, id, nameJa, generation, publiclyIntroduced]) => ({ id, nameJa, generation: Number(generation), publiclyIntroduced }));

function buildWorklistRow(person, defaultStatus, nextAction) {
  const candidates = earlyMemberEvents
    .filter((event) => event.member_id === person.id || event.member_name_ja === person.name_ja)
    .map((event) => ({
      id: event.id,
      event_date: event.event_date,
      event_year: /^\d{4}/.test(event.event_date ?? '') ? Number(event.event_date.slice(0, 4)) : null,
      kind: event.kind,
      topic_group: event.topic_group ?? null,
      source_ids: event.source_ids,
      verification_status: event.verification_status,
      counted_toward_member_year_target: event.member_year_counted === true,
    }));
  const verifiedYears = Array.isArray(person.membership_years_verified) ? person.membership_years_verified : [];
  const preservedTopicIdsByYear = new Map();
  const preservedCoverageStatusByYear = new Map();
  for (const row of overridesForPath(person.id, person.cohort ?? '')) {
    const topics = preservedTopicIdsByYear.get(row.year) ?? new Set();
    for (const topicId of row.counted_topic_ids ?? []) topics.add(topicId);
    preservedTopicIdsByYear.set(row.year, topics);
    if (row.coverage_status) preservedCoverageStatusByYear.set(row.year, row.coverage_status);
  }
  const eventCountByYear = Object.fromEntries(verifiedYears.map((year) => {
    const topics = new Set(candidates
      .filter((event) => event.counted_toward_member_year_target && event.event_year === year)
      .map((event) => event.topic_group ?? event.id));
    for (const topicId of preservedTopicIdsByYear.get(year) ?? []) topics.add(topicId);
    return [String(year), topics.size];
  }));
  return {
    id: person.id,
    name_ja: person.name_ja,
    roster_source_status: person.verification_status ?? defaultStatus,
    source_ids: person.source_ids ?? [],
    joined_at: person.joined_at ?? null,
    last_enrolled_at: person.last_enrolled_at ?? null,
    withdrawal_request_announced_at: person.withdrawal_request_announced_at ?? null,
    membership_intervals_verified: person.membership_intervals_verified ?? [],
    membership_years_verified: verifiedYears,
    coverage_status_by_year: Object.fromEntries(preservedCoverageStatusByYear),
    member_event_candidates: candidates,
    event_count_by_verified_year: verifiedYears.length ? eventCountByYear : null,
    research_priority_groups: person.research_priority_groups ?? [],
    research_priority_note: person.research_priority_note ?? null,
    identity_alias_ids: person.identity_alias_ids ?? [],
    identity_resolution_ids: person.identity_resolution_ids ?? [],
    next_action: nextAction,
  };
}

const ids = new Set();
const dedupedLegacyEvents = legacyMemberEvents.filter((event) => {
  if (ids.has(event.id)) return false;
  ids.add(event.id);
  return true;
});


const numberedCohortSpecs = Array.from({ length: 22 }, (_, i) => ({ generation: i + 1, label: `${i + 1}期`, cohort_type: 'numbered_generation' }));
const labelsFor = (person) => [...new Set([
  ...(Array.isArray(person.cohort_labels) ? person.cohort_labels : []),
  ...(person.cohort ? [person.cohort] : []),
  ...(Array.isArray(person.cohort_memberships) ? person.cohort_memberships.map((path) => path.cohort_label).filter(Boolean) : []),
  ...memberYearEvidenceOverrides.records.filter((row) => row.member_id === person.id).map((row) => row.cohort_label),
])];
const pathRecordFor = (person, label) => person.cohort_memberships?.find((path) => path.cohort_label === label) ?? null;
const personForPath = (person, label) => {
  const path = pathRecordFor(person, label);
  const preservedRows = overridesForPath(person.id, label);
  const preservedYears = preservedRows.map((row) => row.year);
  const preservedSources = preservedRows.flatMap((row) => row.source_ids);
  const preservedIntervals = preservedRows.flatMap((row) => row.membership_intervals_verified ?? []);
  const preservedCoverageStatusByYear = Object.fromEntries(preservedRows
    .filter((row) => row.coverage_status)
    .map((row) => [String(row.year), row.coverage_status]));
  const scopedPerson = {
    ...person,
    cohort: label,
    coverage_status_by_year: preservedCoverageStatusByYear,
    source_ids: [...new Set([...(person.source_ids ?? []), ...preservedSources])],
  };
  if (path) return {
    ...scopedPerson,
    source_ids: [...new Set([...(path.source_ids ?? person.source_ids ?? []), ...preservedSources])],
    verification_status: Array.isArray(path.verification_status) ? path.verification_status.join('; ') : path.verification_status ?? person.verification_status,
    membership_intervals_verified: [...new Map([
      ...(person.membership_intervals_verified ?? []), ...(path.membership_intervals_verified ?? []), ...preservedIntervals,
    ].map((interval) => [JSON.stringify(interval), interval])).values()],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), ...(path.membership_years_verified ?? []), ...preservedYears])].sort((a, b) => a - b),
    joined_at: path.joined_at ?? person.joined_at ?? null,
    last_enrolled_at: path.last_enrolled_at ?? person.last_enrolled_at ?? null,
    withdrawal_request_announced_at: path.withdrawal_request_announced_at ?? person.withdrawal_request_announced_at ?? null,
  };
  const labels = labelsFor(person);
  if (preservedRows.length) return {
    ...scopedPerson,
    membership_intervals_verified: [...new Map([...(person.membership_intervals_verified ?? []), ...preservedIntervals]
      .map((interval) => [JSON.stringify(interval), interval])).values()],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), ...preservedYears])].sort((a, b) => a - b),
    joined_at: null,
    last_enrolled_at: person.last_enrolled_at ?? null,
    next_action: `${person.next_action ?? ''}; this path retains sourced year-only coverage without inferring an interval`.replace(/^; /, ''),
  };
  if (labels.length > 1) return {
    ...person,
    cohort: label,
    joined_at: null,
    last_enrolled_at: person.last_enrolled_at ?? null,
    next_action: `${person.next_action ?? ''}; keep identity-level sourced member-years in the shared table; attribute additional interval details to a cohort path only when the source supports that path`.replace(/^; /, ''),
  };
  return { ...person, cohort: label };
};
const specialCohortLabels = [...new Set([...staged, ...curatedDiscoveries].flatMap(labelsFor).filter((label) => label && !/^\d+期$/.test(label)))].sort((a, b) => a.localeCompare(b, 'ja'));
const specialCohortSpecs = specialCohortLabels.map((label) => {
  const fractionalGeneration = label.match(/^(\d+\.\d+)期$/);
  return {
    generation: fractionalGeneration ? Number(fractionalGeneration[1]) : null,
    label,
    cohort_type: fractionalGeneration ? 'fractional_generation_label' : 'recruitment_or_affiliation_path',
  };
});
const cohortSpecs = [...numberedCohortSpecs, ...specialCohortSpecs];
const expandedCohorts = cohortSpecs.map(({ generation, label, cohort_type }) => {
  const rows = staged.filter((person) => labelsFor(person).includes(label));
  const discoveries = curatedDiscoveries.filter((person) => labelsFor(person).includes(label));
  const scopedRows = rows.map((person) => personForPath(person, label));
  const scopedDiscoveries = discoveries.map((person) => personForPath(person, label));
  const names = [...new Set([...rows.map((person) => person.name_ja), ...discoveries.map((person) => person.name_ja)].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ja'));
  const live = generation === null ? [] : runtime.filter((person) => person.generation === generation).map((person) => ({
    id: person.id,
    name_ja: person.nameJa,
    publicly_introduced: person.publiclyIntroduced,
    membership_interval: 'not fully recorded in this coverage ledger',
  }));
  const cohortPeople = [...rows, ...discoveries];
  const cohortPersonIds = new Set(cohortPeople.map((person) => person.id));
  const cohortNames = new Set(cohortPeople.map((person) => person.name_ja));
  const cohortEvents = generation === null
    ? dedupedLegacyEvents.filter((event) => cohortPersonIds.has(event.member_id) || cohortNames.has(event.member_name_ja))
    : dedupedLegacyEvents.filter((event) => Number(event.generation) === generation);
  const sourceMemberEvents = earlyMemberEvents.filter((event) => (generation !== null && Number(event.generation) === generation) || cohortPersonIds.has(event.member_id) || cohortNames.has(event.member_name_ja));
  const researchOnly = [
    ...scopedRows.map((person) => buildWorklistRow(
      person,
      person.verification_status ?? 'staged_secondary_requires_interval_review',
      person.next_action ?? 'verify identity, generation, join/debut/valid periods and separation against primary sources before counting member-years',
    )),
    ...scopedDiscoveries.map((person) => buildWorklistRow(person, person.verification_status, person.next_action)),
  ];
  const memberYearRows = researchOnly.flatMap((person) => person.membership_years_verified.map((year) => {
    const preservedRows = overridesForPath(person.id, label).filter((row) => row.year === year);
    const topicIds = [...new Set([
      ...person.member_event_candidates
        .filter((event) => event.counted_toward_member_year_target && event.event_year === year)
        .map((event) => event.topic_group ?? event.id),
      ...preservedRows.flatMap((row) => row.counted_topic_ids ?? []),
    ])];
    const count = topicIds.length;
    return {
      member_id: person.id,
      name_ja: person.name_ja,
      year,
      interval_source_ids: [...new Set(person.membership_intervals_verified
        .filter((interval) => intervalSupportsYear(interval, year))
        .flatMap((interval) => interval.source_ids ?? []).concat(preservedRows.flatMap((row) => row.source_ids)))],
      preserved_evidence_record_ids: preservedRows.map((row) => row.id),
      supporting_date_facts: preservedRows.flatMap((row) => row.supporting_date_facts),
      cohort_label: label,
      counted_topic_count: count,
      counted_topic_ids: topicIds,
      generation,
      assigned_priority_groups: person.research_priority_groups ?? [],
      reference_topic_count: assignedTopicTarget(person, generation),
      required_topic_count: assignedTopicTarget(person, generation),
      target_is_mandatory: false,
      coverage_status: person.coverage_status_by_year?.[String(year)] ?? (count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup'),
      assigned_target_status: count >= assignedTopicTarget(person, generation) ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search',
    };
  }));
  const rosterReview = generation !== null && Number.isInteger(generation)
    ? rosterReviews.find((review) => Number(review.generation) === generation) ?? null
    : null;
  return {
    generation,
    cohort_label: label,
    cohort_type,
    roster_scope_note: cohort_type === 'numbered_generation'
      ? 'AKB48 numbered generation label; membership intervals and roster completeness still require source review.'
      : cohort_type === 'fractional_generation_label'
        ? 'Historical fractional intake label retained as a cohort row in the shared matrix; not silently reassigned to a numbered generation.'
        : 'Recruitment, project, or affiliation label retained in the same member-year matrix; each person-year still requires verified AKB48 membership or dated AKB48 activity evidence.',
    time_scope: { from: '2005-01-01', through: '2026-10-23' },
    research_status: live.length ? 'partial_verified_runtime_slice' : rows.length ? 'provisional_names_only_roster_not_verified' : 'not_researched_no_roster_candidates',
    verified_roster_denominator: null,
    denominator_reason: 'A complete official cohort roster and every membership interval are not yet assembled; staged rows are exploratory names, not a population count.',
    staged_name_row_count: rows.length,
    staged_unique_name_count: new Set(rows.map((person) => person.name_ja).filter(Boolean)).size,
    candidate_unique_name_count: names.length,
    staged_names_ja: names,
    source_discovered_name_count: discoveries.length,
    member_event_candidate_record_count: sourceMemberEvents.length,
    roster_review: rosterReview,
    runtime_member_count: live.length,
    runtime_members: live,
    source_event_record_count: cohortEvents.length,
    source_event_record_ids: cohortEvents.map((event) => event.id),
    member_event_candidate_ids: sourceMemberEvents.map((event) => event.id),
    member_years_with_verified_intervals: memberYearRows,
    known_verified_member_year_count: memberYearRows.length,
    verified_member_year_denominator: null,
    per_verified_member_year_event_target: {
      default_target: generation !== null && generation >= 1 && generation <= 7 ? 5 : 2,
      preferred_maximum: generation !== null && generation >= 1 && generation <= 7 ? 5 : 3,
      historical_kami8_override: 8,
      target_is_research_coverage_not_player_popup_quota: true,
      target_is_mandatory: false,
      requires_forced_follow_up: false,
      shared_group_topics_may_count_when_member_presence_is_sourced: true,
    },
    member_year_coverage_status: memberYearRows.length ? 'partial_source_verified_active_intervals_or_date_specific_presence; full cohort/year denominator unknown; no missing event is treated as verified absence' : 'not_generated_until an active interval or date-specific member presence is verified; no missing event is treated as verified absence',
    member_worklist: researchOnly,
  };
});

// Normalize the cohort slices into one canonical person table and one canonical member-year table.
// Cohort rows below keep IDs only, so a member with multiple intake paths is stored once.
const mergeUnique = (left, right, key = (value) => JSON.stringify(value)) => [...new Map([...left, ...right].map((value) => [key(value), value])).values()];
const membersById = new Map();
const sourceRowsById = new Map();
for (const person of [...staged, ...curatedDiscoveries]) {
  const list = sourceRowsById.get(person.id) ?? [];
  list.push(person);
  sourceRowsById.set(person.id, list);
}
const pathDescriptor = (person, label, cohortType) => {
  const pathRows = (sourceRowsById.get(person.id) ?? []).filter((row) => labelsFor(row).includes(label)).map((row) => personForPath(row, label));
  return {
    cohort_label: label,
    cohort_type: cohortType,
    source_ids: [...new Set(pathRows.flatMap((row) => row.source_ids ?? []))],
    verification_status: [...new Set(pathRows.map((row) => row.verification_status).filter(Boolean))],
    joined_at: pathRows.find((row) => row.joined_at)?.joined_at ?? null,
    last_enrolled_at: pathRows.find((row) => row.last_enrolled_at)?.last_enrolled_at ?? null,
    withdrawal_request_announced_at: pathRows.find((row) => row.withdrawal_request_announced_at)?.withdrawal_request_announced_at ?? null,
    membership_intervals_verified: mergeUnique([], pathRows.flatMap((row) => row.membership_intervals_verified ?? [])),
    membership_years_verified: [...new Set(pathRows.flatMap((row) => row.membership_years_verified ?? []))].sort((a, b) => a - b),
  };
};
for (const cohort of expandedCohorts) {
  for (const row of cohort.member_worklist) {
    const current = membersById.get(row.id);
    if (current && current.name_ja !== row.name_ja) throw new Error(`member ID ${row.id} maps to both ${current.name_ja} and ${row.name_ja}`);
    const member = current ?? {
      ...row,
      cohort_labels: [],
      cohort_memberships: [],
      identity_alias_ids: [],
      identity_resolution_ids: [],
      runtime_data: null,
      source_discovered_candidate: false,
    };
    member.cohort_labels = [...new Set([...member.cohort_labels, cohort.cohort_label])];
    member.cohort_memberships = mergeUnique(member.cohort_memberships, [pathDescriptor(row, cohort.cohort_label, cohort.cohort_type)], (path) => path.cohort_label);
    member.source_ids = [...new Set([...member.source_ids, ...row.source_ids])];
    member.membership_years_verified = [...new Set([...member.membership_years_verified, ...row.membership_years_verified])].sort((a, b) => a - b);
    member.membership_intervals_verified = mergeUnique(member.membership_intervals_verified, row.membership_intervals_verified);
    member.member_event_candidates = mergeUnique(member.member_event_candidates, row.member_event_candidates, (event) => event.id);
    member.research_priority_groups = [...new Set([...member.research_priority_groups, ...row.research_priority_groups])];
    member.research_priority_note = [...new Set([member.research_priority_note, row.research_priority_note].filter(Boolean))].join(' | ') || null;
    member.identity_alias_ids = [...new Set([...member.identity_alias_ids, ...row.identity_alias_ids])];
    member.identity_resolution_ids = [...new Set([...member.identity_resolution_ids, ...row.identity_resolution_ids])];
    member.roster_source_status = [...new Set([member.roster_source_status, row.roster_source_status].filter(Boolean))].join('; ');
    member.next_action = [...new Set([member.next_action, row.next_action].filter(Boolean))].join('; ');
    membersById.set(row.id, member);
  }
  for (const runtimeMember of cohort.runtime_members) {
    const current = membersById.get(runtimeMember.id);
    if (current && current.name_ja !== runtimeMember.name_ja) throw new Error(`runtime member ID ${runtimeMember.id} collides with ${current.name_ja}`);
    const member = current ?? {
      id: runtimeMember.id,
      name_ja: runtimeMember.name_ja,
      roster_source_status: 'existing_runtime_slice_without_verified_interval',
      source_ids: [],
      joined_at: null,
      last_enrolled_at: null,
      withdrawal_request_announced_at: null,
      membership_intervals_verified: [],
      membership_years_verified: [],
      member_event_candidates: [],
      event_count_by_verified_year: null,
      research_priority_groups: [],
      research_priority_note: null,
      next_action: 'verify historic identity, intake path and membership periods from sources before treating as a complete member record',
      cohort_labels: [],
      cohort_memberships: [],
      runtime_data: null,
      source_discovered_candidate: false,
    };
    member.cohort_labels = [...new Set([...member.cohort_labels, cohort.cohort_label])];
    member.cohort_memberships = mergeUnique(member.cohort_memberships, [{
      cohort_label: cohort.cohort_label,
      cohort_type: cohort.cohort_type,
      source_ids: [],
      verification_status: ['runtime label only; no membership interval inferred'],
      joined_at: null,
      last_enrolled_at: null,
      withdrawal_request_announced_at: null,
      membership_intervals_verified: [],
      membership_years_verified: [],
    }], (path) => path.cohort_label);
    member.runtime_data = { publicly_introduced: runtimeMember.publicly_introduced, generation: runtimeMember.generation };
    membersById.set(runtimeMember.id, member);
  }
}
const members = [...membersById.values()].map((member) => {
  const discovered = (sourceRowsById.get(member.id) ?? []).some((row) => curatedDiscoveries.some((candidate) => candidate.id === row.id));
  return {
    ...member,
    cohort_labels: [...new Set(member.cohort_labels)].sort((a, b) => a.localeCompare(b, 'ja')),
    cohort_memberships: [...member.cohort_memberships].sort((a, b) => a.cohort_label.localeCompare(b.cohort_label, 'ja')),
    source_discovered_candidate: discovered,
  };
}).sort((a, b) => a.id.localeCompare(b.id));
const memberYearsById = new Map();
for (const cohort of expandedCohorts) {
  for (const row of cohort.member_years_with_verified_intervals) {
    const id = `${row.member_id}@${row.year}`;
    const current = memberYearsById.get(id);
    if (!current) {
      memberYearsById.set(id, { ...row, id, cohort_labels: [cohort.cohort_label] });
      continue;
    }
    if (current.name_ja !== row.name_ja) throw new Error(`member-year ID ${id} maps to conflicting names`);
    current.cohort_labels = [...new Set([...current.cohort_labels, cohort.cohort_label])];
    current.interval_source_ids = [...new Set([...current.interval_source_ids, ...row.interval_source_ids])];
    current.preserved_evidence_record_ids = [...new Set([...(current.preserved_evidence_record_ids ?? []), ...(row.preserved_evidence_record_ids ?? [])])];
    current.supporting_date_facts = [...new Map([...(current.supporting_date_facts ?? []), ...(row.supporting_date_facts ?? [])]
      .map((fact) => [JSON.stringify(fact), fact])).values()];
    current.counted_topic_ids = [...new Set([...current.counted_topic_ids, ...row.counted_topic_ids])];
    current.counted_topic_count = current.counted_topic_ids.length;
    current.required_topic_count = Math.max(current.required_topic_count, row.required_topic_count);
    current.reference_topic_count = current.required_topic_count;
    current.target_is_mandatory = false;
    current.assigned_priority_groups = [...new Set([...current.assigned_priority_groups, ...row.assigned_priority_groups])];
    current.assigned_target_status = current.counted_topic_count >= current.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    if (!current.preserved_evidence_record_ids.length) {
      current.coverage_status = current.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    }
  }
}
const memberYears = [...memberYearsById.values()].map((row) => ({
  ...row,
  cohort_labels: [...new Set(row.cohort_labels)].sort((a, b) => a.localeCompare(b, 'ja')),
})).sort((a, b) => a.year - b.year || a.member_id.localeCompare(b.member_id));
const cohortIndex = expandedCohorts.map((cohort) => {
  const memberIds = [...new Set([...cohort.member_worklist.map((person) => person.id), ...cohort.runtime_members.map((person) => person.id)])];
  const memberYearIds = memberYears.filter((row) => row.cohort_labels.includes(cohort.cohort_label)).map((row) => row.id);
  const { member_worklist: _memberWorklist, member_years_with_verified_intervals: _memberYears, runtime_members: _runtimeMembers, staged_names_ja: _stagedNames, roster_review: _rosterReview, ...indexFields } = cohort;
  return {
    ...indexFields,
    roster_review_id: cohort.roster_review?.id ?? null,
    member_ids: memberIds,
    member_year_record_ids: memberYearIds,
    runtime_member_ids: cohort.runtime_members.map((person) => person.id),
  };
});

const priorCoveragePath = resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json');
const priorCoverage = JSON.parse(readFileSync(priorCoveragePath, 'utf8'));
const generatedMemberYearIds = new Set(memberYears.map((row) => row.id));
for (const row of priorCoverage.member_years ?? []) {
  if (!generatedMemberYearIds.has(row.id)) throw new Error(`Rebuild would drop existing member-year ${row.id}; add or review an explicit sourced migration first.`);
}
for (const row of memberYearEvidenceOverrides.records) {
  if (!generatedMemberYearIds.has(row.id)) throw new Error(`Preserved member-year override ${row.id} did not reach the canonical output.`);
}
if (dedupedLegacyEvents.length !== legacyMemberEvents.length) {
  writeFileSync(resolve(root, 'data/research/2026-10-25-member-events/member-events.json'), `${JSON.stringify(dedupedLegacyEvents, null, 2)}\n`, 'utf8');
}

const manifest = {
  version: 'member-year-coverage-3',
  updated_at: new Date().toISOString().slice(0, 10),
  data_cutoff: '2026-10-23',
  scope: 'Unified member-year coverage matrix: numbered generations 1期 through 22期 plus member records carrying fractional-generation, Team 8, draft, audition, temporary-member, or affiliation-origin labels. These labels remain provenance metadata, not separate member databases or assumed AKB48 membership intervals.',
  coverage_policy: {
    status_vocabulary: ['not_researched', 'provisional_names_only_roster_not_verified', 'partial_verified_runtime_slice', 'source_found', 'needs_crosscheck', 'verified', 'known_unknown', 'blocked'],
    event_target_per_verified_member_year: `Unified matrix target: numbered 1期–7期 and the retained 1.5期 label = ${priorityTiers.topic_target_rules.generation_1_to_7.verified_member_year_target} distinct source-traceable public topics per verified member-year; project-defined historical_kami8 priority group = ${priorityTiers.topic_target_rules.historical_kami8.verified_member_year_target}; all other generation/intake/affiliation labels retain ${priorityTiers.topic_target_rules.other_generations.verified_member_year_target} minimum with ${priorityTiers.topic_target_rules.other_generations.preferred_maximum} preferred maximum. Research target, not a per-player event or popup quota.`,
    priority_tier_config_version: priorityTiers.version,
    event_target_tiers: {
      generation_1_to_7: { target: priorityTiers.topic_target_rules.generation_1_to_7.verified_member_year_target },
      historical_kami8: { target: priorityTiers.topic_target_rules.historical_kami8.verified_member_year_target, roster_status: 'provisional project-defined group; not an official fixed classification', source_file: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json' },
      other_generations: { minimum: priorityTiers.topic_target_rules.other_generations.verified_member_year_target, preferred_maximum: priorityTiers.topic_target_rules.other_generations.preferred_maximum },
    },
    counting_rule: 'A member-year is counted only from a sourced active membership interval, a date-specific public activity record, or an explicitly preserved source-linked year record. Preserved year-only records retain their previous evidence scope and do not create joined_at/last_enrolled_at or an intervening continuous interval. Group-wide events do not automatically count toward every member. A missing source remains not_researched/known_unknown, never verified_absent.',
    preserved_source_linked_year_records: memberYearEvidenceOverrides.records.length,
    completeness: 'unknown; no percentage reported because cohort roster and active-year denominator are not complete.'
  },
  counts: {
    numbered_cohorts: numberedCohortSpecs.length,
    unified_member_cohort_rows: cohortIndex.length,
    non_numbered_member_cohort_rows: cohortIndex.length - numberedCohortSpecs.length,
    unique_member_identity_records: members.length,
    explicit_identity_resolution_records: identityResolutions.resolutions.length,
    resolved_source_identity_aliases: members.reduce((sum, member) => sum + member.identity_alias_ids.length, 0),
    cohorts_with_at_least_one_runtime_member: expandedCohorts.filter((cohort) => cohort.runtime_member_count > 0).length,
    exploratory_numbered_cohort_name_rows: expandedCohorts.slice(0, numberedCohortSpecs.length).reduce((sum, cohort) => sum + cohort.staged_name_row_count, 0),
    exploratory_all_member_cohort_name_rows: expandedCohorts.reduce((sum, cohort) => sum + cohort.staged_name_row_count, 0),
    runtime_member_rows_in_existing_0_11_source: runtime.length,
    legacy_member_event_rows_before_duplicate_cleanup: legacyMemberEvents.length,
    unique_legacy_member_event_rows: dedupedLegacyEvents.length,
    source_member_event_candidate_rows: earlyMemberEvents.length,
    source_discovered_candidate_names: curatedDiscoveries.length,
    known_verified_member_year_records: memberYears.length,
    preserved_source_linked_year_records: memberYearEvidenceOverrides.records.length,
    verified_member_year_denominator: null,
    member_years_meeting_assigned_topic_target: memberYears.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length,
    member_years_below_assigned_topic_target: memberYears.filter((row) => row.assigned_target_status !== 'meets_assigned_topic_target').length,
    member_years_with_at_least_two_topics_legacy_baseline: memberYears.filter((row) => row.counted_topic_count >= 2).length,
  },
  members,
  member_years: memberYears,
  cohorts: cohortIndex,
};

const memberRosterRegisterPath = resolve(root, 'data/research/2026-10-25-member-chronology/member-roster-register.json');
const memberRosterRegister = JSON.parse(readFileSync(memberRosterRegisterPath, 'utf8'));
memberRosterRegister.counts.known_date_presence_member_year_records = memberYears.length;

writeFileSync(resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
writeFileSync(memberRosterRegisterPath, `${JSON.stringify(memberRosterRegister, null, 2)}\n`, 'utf8');

const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const allMemberYears = memberYears;
const targetDistribution = Object.fromEntries([2, 5, 8].map((target) => [
  `target_${target}`,
  allMemberYears.filter((row) => row.required_topic_count === target).length,
]));
const memberYearsThrough2022 = allMemberYears.filter((row) => Number(row.year) <= 2022);
const memberYearsThrough2022WithTwoTopics = memberYearsThrough2022.filter((row) => row.counted_topic_count >= 2);
summary.member_year_coverage.numbered_cohorts = manifest.counts.numbered_cohorts;
summary.member_year_coverage.unified_member_cohort_rows = manifest.counts.unified_member_cohort_rows;
summary.member_year_coverage.non_numbered_member_cohort_rows = manifest.counts.non_numbered_member_cohort_rows;
summary.member_year_coverage.exploratory_name_rows = manifest.counts.exploratory_numbered_cohort_name_rows;
summary.member_year_coverage.exploratory_all_member_cohort_name_rows = manifest.counts.exploratory_all_member_cohort_name_rows;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = manifest.counts.known_verified_member_year_records;
summary.member_year_coverage.preserved_source_linked_year_records = manifest.counts.preserved_source_linked_year_records;
summary.member_year_coverage.unique_member_identity_records = manifest.counts.unique_member_identity_records;
summary.member_year_coverage.explicit_identity_resolution_records = manifest.counts.explicit_identity_resolution_records;
summary.member_year_coverage.resolved_source_identity_aliases = manifest.counts.resolved_source_identity_aliases;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = manifest.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = manifest.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = manifest.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.pre_2023_member_years = memberYearsThrough2022.length;
summary.member_year_coverage.pre_2023_member_years_with_at_least_two_topics = memberYearsThrough2022WithTwoTopics.length;
summary.member_year_coverage.pre_2023_member_years_below_two_topics = memberYearsThrough2022.length - memberYearsThrough2022WithTwoTopics.length;
summary.member_year_coverage.topic_target_distribution = targetDistribution;
summary.member_year_coverage.historical_kami8_roster.interval_gaps = summary.member_year_coverage.historical_kami8_roster.interval_gaps.map((gap) => gap.startsWith('篠田麻里子')
  ? '篠田麻里子（1.5期 path is in the shared identity table; formal membership interval remains unknown）'
  : gap);
summary.member_year_coverage.assigned_topic_target_coverage = {
  ...summary.member_year_coverage.assigned_topic_target_coverage,
  generation_1_to_7: {
    ...summary.member_year_coverage.assigned_topic_target_coverage.generation_1_to_7,
    known_member_year_records: allMemberYears.filter((row) => row.required_topic_count === 5).length,
  },
  project_historical_kami8: {
    ...summary.member_year_coverage.assigned_topic_target_coverage.project_historical_kami8,
    known_member_year_records: allMemberYears.filter((row) => row.required_topic_count === 8).length,
  },
  other_generations: {
    ...summary.member_year_coverage.assigned_topic_target_coverage.other_generations,
    known_member_year_records: allMemberYears.filter((row) => row.required_topic_count === 2).length,
  },
  known_member_years_meeting_assigned_target: manifest.counts.member_years_meeting_assigned_topic_target,
  known_member_years_below_assigned_target: manifest.counts.member_years_below_assigned_topic_target,
  full_denominator: null,
  completion_percentage: null,
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
};
summary.member_year_coverage.target = 'Generation-tiered annual topic-count reference line: 1–7期 and 1.5期 labels = 5; project historical Kami8 = 8; other cohorts = 2–3 preferred. This is a nonbinding research-density guide, not a required highlight count, per-member missing-item queue, or player popup quota.';
summary.member_year_coverage.target_is_mandatory = false;
summary.member_year_coverage.requires_forced_follow_up = false;
summary.member_year_coverage.independent_member_highlight_required = false;
summary.member_year_coverage.shared_group_topics_allowed_when_sourced = true;
summary.implementation.member_years_verified = manifest.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = manifest.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = manifest.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_at_least_two_topics = manifest.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.member_years_through_2022 = memberYearsThrough2022.length;
summary.implementation.member_years_through_2022_at_least_two_topics = memberYearsThrough2022WithTwoTopics.length;
summary.implementation.member_years_through_2022_below_two_topics = memberYearsThrough2022.length - memberYearsThrough2022WithTwoTopics.length;
summary.implementation.early_member_event_candidates = manifest.counts.source_member_event_candidate_rows;
summary.implementation.canonical_member_identity_records = manifest.counts.unique_member_identity_records;
summary.implementation.unified_member_cohort_rows = manifest.counts.unified_member_cohort_rows;
summary.implementation.early_member_event_candidates_counted = earlyMemberEvents.filter((row) => row.member_year_counted === true).length;
summary.implementation.early_member_event_candidates_counted_before_2026 = earlyMemberEvents.filter((row) => row.member_year_counted === true && !row.event_date.startsWith('2026')).length;
summary.implementation.early_member_event_candidates_counted_in_2026 = earlyMemberEvents.filter((row) => row.member_year_counted === true && row.event_date.startsWith('2026')).length;
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

const report = [
  '# AKB48成員／招募路徑×在籍年度統一覆蓋研究矩陣',
  '',
  `更新：${manifest.updated_at}；史實資料截止：${manifest.data_cutoff}。`,
  '',
  '這份統一矩陣按共同欄位列出1期至22期，以及1.5期、チーム8、ドラフト等所有來源中的招募／履歷標籤；這些成員不另存期別成員表。保存的 `cohorts[]` 只放群組摘要和成員ID、人年ID、事件ID、名冊審查ID索引，不嵌入姓名清單或逐人審查內容；逐人姓名／來源／狀態只在唯一 `members[]` 主表保存。標籤按可追來源保留，並不把特殊路徑硬改為不存在的正式期別。探索名冊來自已保存的混合來源索引，**不是官方完整名冊，也不是完整成員數母數**；它可能漏人、含身份／期別錯配。沒有把暫存成員當已驗證。',
  '',
  '1–7期及1.5期標籤5項、歷代神8項、其他路徑2–3項，只是研究密度參考線，不是每位成員要交出的獨立名場面數、玩家彈窗配額或自動待辦。若可靠材料沒有更多可區分題材，不需強行尋找或記作待找；只有出現具體可靠來源線索才建立後續查核。團體事件可共享為相關成員的一個topic，但只限來源能證實當時在籍及參與／列名者；不能平均灌給整團。現階段只有來源支持的在籍年度／日期出席才建立member-year；母數未知維持 `null`，不報完成百分比。',
  '',
  `| 期別 | 探索姓名列 | 候選姓名（非完整名單） | runtime已納入 | 事件候選 | 已核人年子集 | 狀態 |`,
  '|---|---:|---|---:|---:|---|---|',
];
for (const cohort of expandedCohorts) {
  const names = cohort.member_worklist.length ? [...new Set(cohort.member_worklist.map((person) => person.name_ja))].join('、') : '暫無候選姓名；不是證實沒有成員';
  const liveNames = cohort.runtime_members.length ? cohort.runtime_members.map((person) => person.name_ja).join('、') : '無';
  const knownYears = cohort.member_years_with_verified_intervals.length
    ? cohort.member_years_with_verified_intervals.map((row) => `${row.name_ja} ${row.year}${row.counted_topic_count ? `（${row.counted_topic_count}題）` : ''}`).join('、')
    : '無已核區間列';
  report.push(`| ${cohort.cohort_label} | ${cohort.staged_name_row_count} staged + ${cohort.source_discovered_name_count} source-discovered | ${names} | ${cohort.runtime_member_count} (${liveNames}) | ${cohort.source_event_record_count} group / ${cohort.member_event_candidate_record_count} member | ${knownYears} | ${cohort.research_status} |`);
}
report.push('', '## 逐人／逐年度規則', '', '- `members` 是唯一權威成員身份表；同一人只保存一個穩定ID，並可在 `cohort_labels`／`cohort_memberships` 同時保留1.5期、Team 8、選秀、數字期別等多重履歷路徑。', '- `cohorts` 保存群組摘要與 `member_ids`／`member_year_record_ids`／事件及名冊審查索引，不內嵌姓名清單或逐人審查內容；各路徑共用同一套來源、驗證、人年及事件候選欄位。', '- `member_years` 是唯一的人年明細表，依 `member_id + year` 去重；多個路徑只建立索引，不會重複計算同一人年。', '- `membership_years_verified` 列出來源支持的年度，並引用 `member-year-evidence-overrides.json` 保留已驗收的年層證據；保留記錄不創造加入／離隊日期或連續區間；未列出不等於證實沒有在籍。', '- `member_event_candidates` 只有明確標為可計數，且有已核在籍年度時才按不同 `topic_group` 計入；同題材多場不重複灌數。團體工作可由來源支持的參與者共享一個topic，不需替成員虛構個人名場面。', '- `per_verified_member_year_event_target` 是分層研究參考線（1–7期及1.5期標籤5、歷代神8為8、其他路徑2–3），不是必交數、彈窗配額或自動待辦。沒有具體可靠來源線索時，可接受稀疏紀錄，不需強行擴搜或標成待找；只把有證據參與／列名的成員掛入共享團體topic。', '- 兼任、移籍、休止、升格、離隊／回歸分別建有效區間；畢業發表日不當作離隊生效日。', '', '## 名冊來源對照', '');
const rosterScopeRegister = read('data/research/2026-10-25-member-chronology/member-roster-register.json');
for (const review of rosterReviews) {
  report.push(`### ${review.cohort_label}`, '', review.summary);
  if (review.official_stage_recording_cast && review.official_anniversary_guest_list) {
    report.push('', `- 官方Team A 1st Stage收錄名單：${review.official_stage_recording_cast.names_ja.join('、')}。`, `- 來源範圍：${review.official_stage_recording_cast.scope}`, `- 官方周年頁面標記為「第1期生」的預定OG來賓：${review.official_anniversary_guest_list.names_ja.join('、')}。`, `- 來源範圍：${review.official_anniversary_guest_list.scope}`, '', '不能把階段公演收錄名單或周年來賓名單直接當成完整的期別名冊；加入日、期別及多段有效身份仍待逐人核對。', '');
  } else {
    const scoped = review.official_scoped_count_evidence
      ? rosterScopeRegister.cohort_roster_scope_count_evidence.find((row) => row.id === review.official_scoped_count_evidence)
      : null;
    if (scoped) {
      report.push('', `- 來源支持的名單範圍：${scoped.scoped_roster_member_count}名；完整具名名單可讀：${scoped.official_complete_name_list_available_to_this_review ? '是' : '否'}。`, `- 姓名／身份對照：${scoped.canonical_member_id_crosswalk_status}。`, `- 範圍限制：${scoped.scope_note}`, '');
    } else {
      report.push('', `- 核對來源：${(review.source_ids ?? []).join('、') || '尚無來源ID'}。`, '- 名冊完整性或個人身份邊界仍待來源支持；本列不推定完整分母。', '');
    }
  }
}
report.push('## 統一成員／招募路徑覆蓋矩陣', '', '1期至22期、1.5期、チーム8、ドラフト及其他來源標籤都指向同一 `members` 身份表；`cohorts`只存群組摘要和ID索引、不內嵌姓名清單，`member_years` 按唯一成員ID與年份保存。特殊路徑不另存成員表；一人有多條履歷時，路徑列在同一身份記錄。三個20期公開出道研究候選ID已按逐名來源核對合併至既有20期成員ID，原候選ID以alias保留；不以相同姓名自動合併。', '', '## 本次核對狀態', '', `- 正式數字期別列：${numberedCohortSpecs.length}；同一矩陣路徑／履歷列：${cohortIndex.length}（其中非數字標籤${cohortIndex.length - numberedCohortSpecs.length}）。`, `- 唯一成員身份記錄：${members.length}；明示身份合併：${identityResolutions.resolutions.length}，保留研究ID別名：${manifest.counts.resolved_source_identity_aliases}；探索姓名列：${manifest.counts.exploratory_numbered_cohort_name_rows}個1–22期列；來源發現候選 ${manifest.counts.source_discovered_candidate_names} 名；均不代表 roster completeness。`, `- 現有0.11 runtime成員：${runtime.length}；覆蓋世代為 ${expandedCohorts.filter((cohort) => cohort.runtime_member_count > 0).map((cohort) => cohort.cohort_label).join('、')}。`, `- 既有member event：修正一筆重複ID，${legacyMemberEvents.length}列變為${dedupedLegacyEvents.length}個唯一事件ID。`, `- 逐人成員事件候選：${earlyMemberEvents.length}；不等於逐年覆蓋完成。`, `- 唯一來源支持人年：${memberYears.length}（其中${manifest.counts.preserved_source_linked_year_records}筆沿用可追來源的人年層覆蓋記錄，不外推連續在籍）；參考線分布為 ${memberYears.filter((row) => row.required_topic_count === 8).length}個8題參考線人年、${memberYears.filter((row) => row.required_topic_count === 5).length}個5題參考線人年及 ${memberYears.filter((row) => row.required_topic_count === 2).length}個其他路徑參考線人年。`, `- 在${memberYears.length}個已核人年中，${manifest.counts.member_years_meeting_assigned_topic_target}列目前可計數題材達所屬分層參考線；${manifest.counts.member_years_with_at_least_two_topics_legacy_baseline}列有至少兩個題材（舊基準比較用）。這些數字不是完成率或待辦；全期完整母數仍未知。`, '- 少於參考線只描述目前可計數題材數，並非缺陷、缺事件或待辦；可接受資料稀疏，不需強行搜索，除非出現具體可靠來源線索。', '', '來源：`staged-members.json`（探索用）；明示身份合併見 `identity-resolutions.json`；沿用來源逐年證據見 `member-year-evidence-overrides.json`；官方切片見 `data/research/2026-10-25-member-events/`；早期里程碑另見 `data/research/2026-10-25-akb-milestones/`。', '');
writeFileSync(resolve(root, 'docs/research/akb-member-generation-coverage.md'), `${report.join('\n')}\n`, 'utf8');

console.log(JSON.stringify({
  cohorts: cohortIndex.length,
  members: members.length,
  uniqueMemberYears: memberYears.length,
  numberedCohorts: manifest.counts.numbered_cohorts,
  nonNumberedCohorts: manifest.counts.non_numbered_member_cohort_rows,
  provisionalNameRows: manifest.counts.exploratory_numbered_cohort_name_rows,
  runtimeMembers: runtime.length,
  runtimeCohorts: expandedCohorts.filter((cohort) => cohort.runtime_member_count > 0).map((cohort) => cohort.cohort_label),
  legacyEventDuplicatesRemoved: legacyMemberEvents.length - dedupedLegacyEvents.length,
  sourceDiscoveredNames: manifest.counts.source_discovered_candidate_names,
  memberEventCandidates: manifest.counts.source_member_event_candidate_rows,
  denominator: manifest.counts.verified_member_year_denominator,
}, null, 2));
