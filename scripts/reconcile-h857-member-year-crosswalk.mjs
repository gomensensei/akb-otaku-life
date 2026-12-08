import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const write = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const coverage = read(`${chronology}/member-year-coverage.json`);
const h784 = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const ownerCrosswalks = ['h828', 'h829', 'h830', 'h831'].map((id) => read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`));
const memberEvents = read(`${milestones}/member-events.json`);
const events = read(`${milestones}/events.json`);
const sources = read(`${milestones}/sources.json`);
const claims = read(`${milestones}/claims.json`);
const priorityTiers = read(`${milestones}/member-priority-tiers.json`);

const sourceIds = new Set(sources.map((row) => row.id));
const claimIds = new Set(claims.map((row) => row.id));
const identities = new Map(coverage.members.map((row) => [row.id, row]));
const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const topicSets = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = `${memberId}@${year}`;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};

// Rebuild the effective known-row union, not the smaller raw coverage view.
for (const row of h784.complete_rows) for (const topicId of row.counted_topic_group_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of ownerCrosswalks) for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const h766Keys = new Set();
for (const link of h766.links) {
  const key = `${link.member_id}@${link.year}`;
  const yearRow = memberYears.get(key);
  const identity = identities.get(link.member_id);
  const topicKey = `${key}|${link.topic_id}`;
  if (!yearRow || yearRow.name_ja !== link.name_ja || identity?.name_ja !== link.name_ja || !identity.id.startsWith('akb-person:')) {
    throw new Error(`H857 legacy H766 owner link fails exact identity/year join: ${link.member_year_id}/${link.name_ja}`);
  }
  if (h766Keys.has(topicKey)) throw new Error(`Duplicate H766 owner link: ${topicKey}`);
  h766Keys.add(topicKey);
  addTopic(link.member_id, link.year, link.topic_id);
}
if (h766.links.length !== 69 || h766Keys.size !== 69) throw new Error(`Expected 69 unique validated H766 owner credits; got ${h766Keys.size}.`);

const highEight = new Set(priorityTiers.historical_kami8.member_names_ja);
const earlyCohort = (row) => /^([1-7])期$|^1\.5期$/.test(row.cohort_label ?? '');
const targetFor = (row) => {
  if (highEight.has(row.name_ja)) return { tier: 'historical_kami8', floor: 8, preferred: 8 };
  if (earlyCohort(row)) return { tier: 'early_1_to_7_and_1_5', floor: 5, preferred: 5 };
  return { tier: 'general_member_year', floor: 3, preferred: 5 };
};
const rollup = () => {
  let rowsMeetingFloor = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size ?? 0;
    const target = targetFor(row);
    if (count >= target.floor) rowsMeetingFloor += 1;
    minimumGap += Math.max(0, target.floor - count);
    preferredGap += Math.max(0, target.preferred - count);
  }
  return {
    rows: memberYears.size,
    rows_meeting_floor: rowsMeetingFloor,
    rows_below_floor: memberYears.size - rowsMeetingFloor,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((rowsMeetingFloor / memberYears.size) * 100).toFixed(1)),
  };
};

const baseline = rollup();
if (baseline.rows !== 1412 || baseline.rows_meeting_floor !== 641 || baseline.minimum_assignment_gap_slots !== 1492 || baseline.preferred_assignment_gap_slots !== 2954) {
  throw new Error(`H857 corrected baseline drift; expected 1412 / 641 / 1492 / 2954, observed ${JSON.stringify(baseline)}`);
}

const rosterEvent = events.find((row) => row.id === 'akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26');
if (!rosterEvent || rosterEvent.member_names_ja?.length !== 32 || new Set(rosterEvent.member_names_ja).size !== 32) {
  throw new Error('H857 requires the existing 32-name 38th single roster record.');
}
const topic38 = 'akb-2014-38th-single-release-catalogue';
const topicJanken = 'akb-2014-fifth-janken-top16-spring-wind-pianissimo';
const aliases38 = [
  '2014_38th_kibouteki_refrain_title_track_and_video',
  '2014_38th_single_first_selection_newcomer_group_topic',
  '2014_38th_single_double_center_announcement',
  topic38,
];
const aliasesJanken = ['2014_fifth_janken_top16_and_spring_wind_pianissimo', topicJanken];
const proposalMap = new Map();
const skipped = { no_current_2014_year: [], already_credited_same_family: [], unresolved_identity_or_ambiguous_name: [], unsupported_member_event: [] };

function addProposal({ row, topicId, evidence, ids, eventIds, rosterName, scope }) {
  const memberYearId = `${row.member_id}@${row.year}`;
  const currentTopics = topicSets.get(memberYearId) ?? new Set();
  const familyAliases = topicId === topic38 ? aliases38 : aliasesJanken;
  if ([...currentTopics].some((topic) => familyAliases.includes(topic))) {
    skipped.already_credited_same_family.push({ name_ja: row.name_ja, year: row.year, topic_id: topicId });
    return false;
  }
  const target = targetFor(row);
  const proposalKey = `${topicId}|${memberYearId}`;
  let proposal = proposalMap.get(proposalKey);
  if (!proposal) {
    proposal = {
      member_year_id: memberYearId,
      member_id: row.member_id,
      name_ja: row.name_ja,
      source_roster_name: rosterName,
      year: row.year,
      cohort_label: row.cohort_label,
      tier: target.tier,
      topic_id: topicId,
      topics_before: currentTopics.size,
      topics_after: currentTopics.size + 1,
      target_floor: target.floor,
      preferred_target: target.preferred,
      minimum_before: Math.max(0, target.floor - currentTopics.size),
      minimum_after: Math.max(0, target.floor - currentTopics.size - 1),
      preferred_before: Math.max(0, target.preferred - currentTopics.size),
      preferred_after: Math.max(0, target.preferred - currentTopics.size - 1),
      source_ids: new Set(),
      claim_ids: new Set(),
      related_event_ids: new Set(),
      member_event_ids: new Set(),
      identity_join: 'exact Japanese source-roster name -> unique existing member-year row -> matching identity registry name',
      evidence_scope: scope,
    };
    proposalMap.set(proposalKey, proposal);
  }
  for (const sourceId of ids.source_ids) proposal.source_ids.add(sourceId);
  for (const claimId of ids.claim_ids) proposal.claim_ids.add(claimId);
  for (const eventId of eventIds) proposal.related_event_ids.add(eventId);
  for (const memberEventId of evidence) proposal.member_event_ids.add(memberEventId);
  return true;
}

let rosterNameMatches = 0;
for (const name of rosterEvent.member_names_ja) {
  const matches = coverage.member_years.filter((row) => row.year === 2014 && row.name_ja === name);
  if (matches.length === 0) {
    skipped.no_current_2014_year.push({ name_ja: name, source_roster: '38th single 32-name selection' });
    continue;
  }
  if (matches.length !== 1 || identities.get(matches[0].member_id)?.name_ja !== name) {
    skipped.unresolved_identity_or_ambiguous_name.push({ name_ja: name, matches: matches.length });
    continue;
  }
  rosterNameMatches += 1;
  addProposal({
    row: matches[0], topicId: topic38, rosterName: name, evidence: [],
    ids: { source_ids: ['AKB15-S1041', 'AKB15-S1042', 'AKB15-S1048'], claim_ids: ['AKB15-C1045', 'AKB15-C1051'] },
    eventIds: ['akb-2014-38th-single-double-center-and-selection-announced-2014-09-17', rosterEvent.id],
    scope: 'The contemporaneous ORICON report lists this member in the 32-person 38th single selection; the official catalogue confirms the shared single work and 2014-11-26 release. This is one work/release family only. It does not infer the member attended a particular stage or that a player saw, bought, or accessed the release.',
  });
}

let jankenRowsJoined = 0;
let jankenSourceRows = 0;
for (const row of memberEvents.filter((item) => item.topic_group === '2014_fifth_janken_top16_and_spring_wind_pianissimo' && item.member_year_counted === true)) {
  jankenSourceRows += 1;
  const memberYear = memberYears.get(`${row.member_id}@2014`);
  if (!memberYear) {
    skipped.no_current_2014_year.push({ name_ja: row.member_name_ja, source_roster: 'janken Top16 / 春風ピアニッシモ' });
    continue;
  }
  if (memberYear.name_ja !== row.member_name_ja || !row.source_ids?.includes('AKB15-S1044') || !row.claim_ids?.includes('AKB15-C1047')) {
    skipped.unsupported_member_event.push({ id: row.id, name_ja: row.member_name_ja });
    continue;
  }
  jankenRowsJoined += 1;
  addProposal({
    row: memberYear, topicId: topicJanken, rosterName: row.member_name_ja, evidence: [row.id],
    ids: { source_ids: ['AKB15-S1044'], claim_ids: ['AKB15-C1047'] },
    eventIds: [...new Set([row.related_event_id, ...(row.related_event_ids ?? [])].filter(Boolean))],
    scope: 'ORICON directly names this member among the 15 ranks 2–16 singers of 春風ピアニッシモ. This is one shared coupling-song roster topic; it does not infer a player watched the broadcast, met a member, purchased a CD, or received a private response.',
  });
}

for (const id of ['AKB15-S1041', 'AKB15-S1042', 'AKB15-S1044', 'AKB15-S1048']) if (!sourceIds.has(id)) throw new Error(`H857 source is missing: ${id}`);
for (const id of ['AKB15-C1045', 'AKB15-C1047', 'AKB15-C1051']) if (!claimIds.has(id)) throw new Error(`H857 claim is missing: ${id}`);
for (const id of [...new Set([...proposalMap.values()].flatMap((row) => [...row.related_event_ids]))]) if (!events.some((event) => event.id === id)) throw new Error(`H857 related event is missing: ${id}`);

const reopenNotes = {
  'AKB15-S1041': 'Directly reopened 2026-11-27: Billboard Japan dates the 2014-09-17 tournament and separately reports the 38th single announcement; the report is not used as a full roster source.',
  'AKB15-S1042': 'Directly reopened 2026-11-27: ORICON dates the 2014-09-17 announcement, lists the 32-person 38th selection and W centers, and distinguishes selection from the janken bracket. One browser text extraction glyph is corrupted; that name is not joined to a 2014 member-year in H857.',
  'AKB15-S1044': 'Directly reopened 2026-11-27: ORICON reports the 2014-11-28 Music Station performance and lists the 15 ranks 2–16 singers of 春風ピアニッシモ; it does not establish player viewing or regional broadcast access.',
  'AKB15-S1048': 'Directly reopened 2026-11-27: the official HKT48 catalog confirms the AKB48 38th single release on 2014-11-26, product variants and track/selection metadata. A browser text extraction glyph in one name is cross-checked against S1042 and is not used as a standalone identity join.',
};
for (const [id, note] of Object.entries(reopenNotes)) {
  const source = sources.find((row) => row.id === id);
  source.retrieved_at = '2026-11-27';
  source.last_retrieval_attempt_at = '2026-11-27';
  source.retrieval_status = 'directly_reopened_2026-11-27';
  if (!(source.observed_via ?? '').includes(note)) source.observed_via = `${source.observed_via ?? ''} ${note}`.trim();
}
write(`${milestones}/sources.json`, sources);

const credits = [...proposalMap.values()].map((row) => ({
  ...row,
  source_ids: [...row.source_ids].sort(),
  claim_ids: [...row.claim_ids].sort(),
  related_event_ids: [...row.related_event_ids].sort(),
  member_event_ids: [...row.member_event_ids].sort(),
  credit_added: true,
})).sort((a, b) => a.topic_id.localeCompare(b.topic_id) || a.name_ja.localeCompare(b.name_ja, 'ja'));
const priorTopics = new Map([...memberYears.keys()].map((key) => [key, new Set(topicSets.get(key) ?? [])]));
for (const row of credits) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const crossedFloor = [];
for (const [key, row] of memberYears) {
  const before = priorTopics.get(key).size;
  const afterCount = topicSets.get(key)?.size ?? 0;
  if (before < targetFor(row).floor && afterCount >= targetFor(row).floor) crossedFloor.push(`${row.name_ja}@${row.year}`);
}
if (credits.filter((row) => row.topic_id === topic38).length !== 16 || credits.filter((row) => row.topic_id === topicJanken).length !== 7 || credits.length !== 23) {
  throw new Error(`H857 credit count drift; got ${credits.length} (${credits.filter((row) => row.topic_id === topic38).length} / ${credits.filter((row) => row.topic_id === topicJanken).length}).`);
}
if (after.rows_meeting_floor !== 648 || after.minimum_assignment_gap_slots !== 1475 || after.preferred_assignment_gap_slots !== 2931 || crossedFloor.length !== 7) {
  throw new Error(`H857 result drift; observed ${JSON.stringify(after)} and ${crossedFloor.length} rows crossing floor.`);
}

const artifact = {
  schema: 'akb-member-year-owner-topic-crosswalk-h857-v1',
  id: 'H857',
  created_at: '2026-11-27',
  status: 'verified_source_linked_shared_group_topic_crosswalk_research_only',
  data_cutoff: coverage.data_cutoff,
  inputs: [
    `${chronology}/member-year-coverage.json`,
    `${chronology}/member-year-priority-census-h784.json`,
    `${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`,
    `${chronology}/member-year-overlay-rebase-h766.json`,
    ...['h828', 'h829', 'h830', 'h831'].map((id) => `${chronology}/member-year-owner-topic-crosswalk-${id}.json`),
    `${milestones}/events.json`, `${milestones}/member-events.json`, `${milestones}/sources.json`, `${milestones}/claims.json`, `${milestones}/member-priority-tiers.json`,
  ],
  source_ids: ['AKB15-S1041', 'AKB15-S1042', 'AKB15-S1044', 'AKB15-S1048'],
  claim_ids: ['AKB15-C1045', 'AKB15-C1047', 'AKB15-C1051'],
  topic_aliases_checked: [
    { family_id: topic38, aliases: aliases38, decision: 'one 38th single selection/title-work/release family; four existing owner-year aliases retained and not counted again' },
    { family_id: topicJanken, aliases: aliasesJanken, decision: 'one Top16 / 春風ピアニッシモ shared roster family; duplicate source rows collapsed per owner-year' },
  ],
  roster_reconciliation: {
    akb_38th_single: {
      canonical_event_id: rosterEvent.id,
      directly_checked_full_roster_count: rosterEvent.member_names_ja.length,
      canonical_event_member_id_count: rosterEvent.member_ids.length,
      event_id_roster_alignment: 'member_names_ja has 32 names while member_ids has 27 identities; arrays are not positionally paired. This batch uses exact source name -> unique current member-year -> exact-name identity-registry joins and does not treat missing year rows as absent.',
      exact_current_2014_name_joins: rosterNameMatches,
      same_family_owner_years_already_credited: skipped.already_credited_same_family.filter((row) => row.topic_id === topic38).length,
      new_owner_credits: credits.filter((row) => row.topic_id === topic38).length,
      source_roster_names_without_current_2014_row: skipped.no_current_2014_year.filter((row) => row.source_roster === '38th single 32-name selection').map((row) => row.name_ja),
    },
    janken_top16_coupling: {
      reported_roster_count: 15,
      existing_source_linked_member_event_rows: jankenSourceRows,
      current_2014_member_year_joins: jankenRowsJoined,
      same_family_owner_years_already_credited: skipped.already_credited_same_family.filter((row) => row.topic_id === topicJanken).length,
      new_owner_credits: credits.filter((row) => row.topic_id === topicJanken).length,
      source_rows_without_current_2014_row: skipped.no_current_2014_year.filter((row) => row.source_roster === 'janken Top16 / 春風ピアニッシモ').map((row) => row.name_ja),
      two_reported_names_without_an_existing_individual_member_event_identity_link: true,
    },
    skipped,
  },
  legacy_owner_overlay_reconciliation: {
    source_overlay: 'H766',
    owner_links_restored_to_effective_base: h766Keys.size,
    source_ids: h766.sources,
    no_new_member_year_rows: true,
    exact_member_year_and_identity_join_required: true,
  },
  before_rollup: baseline,
  owner_credits: credits,
  crossed_floor_member_year_ids: crossedFloor,
  adjusted_rollup: { ...after, exact_official_member_year_denominator: null, overall_completion_percent: null, distinct_event_family_need: null },
  topic_budget_effect: {
    shared_event_families_added: 2,
    owner_links_added: credits.length,
    minimum_slots_closed: baseline.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred_slots_closed: baseline.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
    rows_meeting_floor_added: after.rows_meeting_floor - baseline.rows_meeting_floor,
    interpretation: 'Two distinct source-backed group-work families add 23 owner-year-topic links. Seven rows cross their planning floor; duplicates and members without a current year row are withheld.',
  },
  data_quality_followup: {
    issue: 'The pre-existing 38th event names 32 people but maps only 27 member IDs; one array cannot be zipped by index.',
    action_taken: 'No event ID array edits. H857 uses exact source-name matching against unique current year rows and the identity registry, and records unmatched names as unknown/no row.',
    next_audit: 'Review the five name-to-ID omissions and continue high-supply official roster reconciliation, beginning with the 2016 largest known minimum-gap year.',
  },
  data_changes: {
    new_sources: 0,
    source_retrieval_metadata_refreshed: 4,
    new_claims: 0,
    new_group_events: 0,
    new_member_event_rows: 0,
    new_member_year_rows: 0,
    canonical_coverage_rows_modified: 0,
    owner_topic_crosswalk_rows_added: credits.length,
    playable_events_added: 0,
    runtime_moments_added: 0,
  },
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

write(`${chronology}/member-year-owner-topic-crosswalk-h857.json`, artifact);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const historyMatrix = read(matrixPath);
const matrixIndex = historyMatrix.rows.findIndex((row) => row.id === 'H857');
const historyRow = {
  id: 'H857',
  subject: '2014年第38張單曲32人選拔作品名冊與第5回猜拳大會Top16歌曲名冊共享owner-topic對帳',
  year_range: '2014-09-17/2014-11-28',
  source_ids: artifact.source_ids,
  claim_ids: artifact.claim_ids,
  claim_source: `${milestones}/claims.json`,
  research_status: '有效基線已先恢復H766來源支持的69條2016 member-year owner links。ORICON列出38th單曲32人選拔，HKT48官方目錄確認11月26日商品資料；ORICON另列第5回猜拳大會第2至16位《春風ピアニッシモ》歌唱名單。兩個事件family分開計，不把同一首38th的選拔、Center與發售重複算作多個member-year topic。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '用ORICON具名32人名單和官方作品目錄建立一個38th單曲family；用ORICON as-run 15人名單建立一個猜拳Top16歌曲family。將source Japanese name精確對到唯一現有2014 member-year及identity registry；同family舊topic aliases只計一次。新增23個owner-year-topic連結，7列跨過規劃floor；不把缺少year row標成沒有參與，不推定成員私下反應、玩家收聽／購買／到場或接觸。這是研究overlay，不代表runtime已可玩。',
  evidence: [
    ...artifact.source_ids,
    ...artifact.claim_ids,
    rosterEvent.id,
    'akb-2014-38th-single-double-center-and-selection-announced-2014-09-17',
    topic38,
    topicJanken,
    `${chronology}/member-year-owner-topic-crosswalk-h857.json`,
    'scripts/reconcile-h857-member-year-crosswalk.mjs',
    'docs/research/member-year-owner-topic-crosswalk-h857.md',
    'docs/qa/h857-member-year-owner-topic-crosswalk.md',
  ],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 2,
  candidate_families_reviewed: 4,
  source_roster_names: 47,
  owner_assignments_added: credits.length,
  minimum_deficit_slots_reduced: artifact.topic_budget_effect.minimum_slots_closed,
  preferred_deficit_slots_reduced: artifact.topic_budget_effect.preferred_slots_closed,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: '2026-11-27 direct source reopen plus exact-name/current-year/effective-overlay static reconciliation; no runtime validation',
  validation_diff: 'docs/qa/h857-member-year-owner-topic-crosswalk.md',
};
if (matrixIndex < 0) {
  historyMatrix.rows.push(historyRow);
  historyMatrix.counts.checks += 1;
  historyMatrix.counts.reference_study_only += 1;
} else {
  historyMatrix.rows[matrixIndex] = historyRow;
}
historyMatrix.counts.rows = historyMatrix.rows.length;
write(matrixPath, historyMatrix);

console.log(JSON.stringify({
  id: artifact.id,
  before: baseline,
  added_owner_links: credits.length,
  by_topic: artifact.topic_budget_effect,
  after: artifact.adjusted_rollup,
  crossed_floor: crossedFloor,
  event_roster_mismatch: `${rosterEvent.member_ids.length}/${rosterEvent.member_names_ja.length}`,
  output: `${chronology}/member-year-owner-topic-crosswalk-h857.json`,
}, null, 2));
