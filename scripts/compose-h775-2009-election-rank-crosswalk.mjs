import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const B = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const target = path.join(root, p);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (p, value) => fs.writeFileSync(path.join(root, p), value, 'utf8');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const uniq = (xs) => [...new Set(xs)];
const replaceBlock = (source, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const a = source.indexOf(start), b = source.indexOf(end);
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  return a >= 0 && b >= a
    ? source.slice(0, a) + block + source.slice(b + end.length).replace(/^\r?\n+/, '')
    : block + source;
};

const backupRoot = 'output/h775/prewrite-2026-11-26';
const eventPath = B + 'events.json', memberEventPath = B + 'member-events.json';
const backupFiles = [eventPath, memberEventPath, 'scripts/validate-r15-research.mjs',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json',
  'output/r15-summary.json', 'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md',
  'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
if (fs.existsSync(path.join(root, backupRoot))) throw new Error('H775 prewrite folder already exists; inspect before proceeding.');
const manifest = [];
for (const rel of backupFiles) {
  const bytes = fs.readFileSync(path.join(root, rel));
  const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
  manifest.push({ path: rel, sha256: sha256(bytes), size: bytes.length });
}
write(backupRoot + '/manifest.json', manifest);

const eventId = 'akb-2009-senbatsu-election-results';
const topic = 'akb_2009_senbatsu_election_rank_progression';
const sourceId = 'AKB15-S2329', claimId = 'AKB15-C2326';
const sources = read(B + 'sources.json'), claims = read(B + 'claims.json');
const events = read(eventPath), memberEvents = read(memberEventPath);
const coverage = read(C + 'member-year-coverage.json');
const h774Overlay = read(C + 'member-year-overlay-rebase-h774.json');
const h774Census = read(C + 'member-year-priority-census-h774.json');
const summary = read('output/r15-summary.json');
if (!sources.some((x) => x.id === sourceId) || !claims.some((x) => x.id === claimId)) throw new Error('H775 must reuse the already indexed direct Nikkansports result table and claim.');
if (summary.latest_research_batch !== 'H774') throw new Error(`Expected H774 baseline, found ${summary.latest_research_batch}.`);
if (fs.existsSync(path.join(root, C + 'member-year-overlay-rebase-h775.json'))) throw new Error('H775 overlay already exists.');
const event = events.find((x) => x.id === eventId);
if (!event || event.member_names_ja.length !== 9 || event.member_ids.length !== 9) throw new Error('H49 top-nine event arrays must remain unchanged.');
if (event.ranked_member_crosswalk?.length) throw new Error('H775 ranked-member crosswalk already exists.');
if (h774Census.known_lower_bound?.known_rows !== 1332 || h774Census.known_lower_bound.minimum.slots !== 1389 ||
    h774Census.known_lower_bound.preferred.slots !== 2761 || h774Census.full_member_year_denominator !== null) throw new Error('H775 requires the validated H774 census and unknown denominator.');

const sourceRanks = [
  [1,'前田敦子','AKB48','A'],[2,'大島優子','AKB48','K'],[3,'篠田麻里子','AKB48','A'],
  [4,'渡辺麻友','AKB48','B'],[5,'高橋みなみ','AKB48','A'],[6,'小嶋陽菜','AKB48','A'],
  [7,'板野友美','AKB48','A'],[8,'佐藤亜美菜','AKB48','A'],[9,'柏木由紀','AKB48','B'],
  [10,'河西智美','AKB48','K'],[11,'小野恵令奈','AKB48','K'],[12,'秋元才加','AKB48','K'],
  [13,'北原里英','AKB48','A'],[14,'宮沢佐江','AKB48','K'],[15,'佐藤由加理','AKB48','A'],
  [16,'峯岸みなみ','AKB48','A'],[17,'浦野一美','AKB48','B'],[18,'宮崎美穂','AKB48','A'],
  [19,'松井珠理奈','SKE48','S'],[20,'多田愛佳','AKB48','B'],[21,'倉持明日香','AKB48','K'],
  [22,'米沢瑠美','AKB48','B'],[23,'高城亜樹','AKB48','A'],[24,'大堀恵','AKB48','K'],
  [25,'増田有華','AKB48','K'],[26,'平嶋夏海','AKB48','B'],[27,'指原莉乃','AKB48','B'],
  [28,'片山陽加','AKB48','B'],[29,'松井玲奈','SKE48','S'],[30,'松原夏海','AKB48','K'],
];
const aliases = new Map([['宮沢佐江','宮澤佐江']]);
const idFor = (name) => {
  const canonical = aliases.get(name) ?? name;
  const matches = coverage.members.filter((x) => x.name_ja === canonical);
  if (matches.length > 1) throw new Error(`Non-unique identity ${name}`);
  return matches[0] ?? null;
};
const h774Owners = new Set(h774Overlay.links.map((x) => x.member_id));
const h774TopicByMember = new Map(h774Overlay.links.map((x) => [x.member_id, x.topic_id]));
const roster = sourceRanks.map(([rank, sourceName, group, team]) => {
  const person = idFor(sourceName);
  if (!person && sourceName !== '松井玲奈') throw new Error(`Missing identity record for ${sourceName}`);
  const canonicalName = person?.name_ja ?? sourceName;
  const yearRow = person && coverage.member_years.find((x) => x.member_id === person.id && x.year === 2009);
  const alreadyElectionTopic = Boolean(yearRow?.counted_topic_ids?.includes(topic));
  const topNineExisting = rank <= 9;
  const canonical = person ? !person.id.startsWith('akb-candidate:') : false;
  const owner = group === 'AKB48' && canonical && !topNineExisting && !alreadyElectionTopic;
  let status = 'existing_top_nine_final_result_row';
  if (group === 'SKE48') status = sourceName === '松井玲奈' ? 'SKE48_source_named_identity_unmapped' : 'SKE48_member_excluded_from_AKB48_owner_year';
  else if (!canonical) status = 'candidate_identity_withheld_no_canonical_owner_link';
  else if (topNineExisting) status = 'already_counted_in_contemporaneous_top_nine';
  else if (alreadyElectionTopic) status = 'existing_election_progression_topic_enriched';
  else status = 'canonical_AKB48_2009_member_year_link_added';
  if (owner && (!yearRow || !yearRow.member_id || yearRow.year !== 2009)) throw new Error(`No verified AKB48 member-year row for ${sourceName}`);
  return {
    rank, source_name_ja:sourceName, canonical_name_ja:canonicalName, member_id:person?.id ?? null,
    group_at_event:group, team_at_event:team, member_year_owner_added:owner,
    already_counted_same_topic:alreadyElectionTopic || topNineExisting,
    status,
    h774_distinct_topic_added:h774Owners.has(person?.id),
    baseline_topic_count:yearRow?.counted_topic_count ?? null,
    baseline_required_topic_count:yearRow?.required_topic_count ?? null,
  };
});
const newRanks = roster.filter((x) => x.member_year_owner_added);
if (roster.length !== 30 || roster.filter((x) => x.group_at_event === 'AKB48').length !== 28 ||
    roster.filter((x) => x.group_at_event === 'SKE48').length !== 2 || newRanks.length !== 17 ||
    roster.find((x) => x.source_name_ja === '渡辺麻友')?.status !== 'candidate_identity_withheld_no_canonical_owner_link' ||
    roster.find((x) => x.source_name_ja === '増田有華')?.status !== 'candidate_identity_withheld_no_canonical_owner_link' ||
    roster.find((x) => x.source_name_ja === '松井玲奈')?.member_id !== null) throw new Error('H775 roster, cohort or identity withholding totals drifted.');

const newRows = newRanks.map((person) => {
  const personRecord = idFor(person.source_name_ja);
  const yearRow = coverage.member_years.find((x) => x.member_id === person.member_id && x.year === 2009);
  if (!yearRow || memberEvents.some((x) => x.member_id === person.member_id && x.topic_group === topic)) throw new Error(`Missing or already-counted election topic for ${person.canonical_name_ja}`);
  const existingCount = yearRow.counted_topic_count + (h774Owners.has(person.member_id) ? 1 : 0);
  const gapBefore = Math.max(0, yearRow.required_topic_count - existingCount);
  const gapAfter = Math.max(0, yearRow.required_topic_count - existingCount - 1);
  const cohort = personRecord.cohort_labels?.find((x) => /^\d+(?:\.\d+)?期$/.test(x)) ?? null;
  const slug = person.canonical_name_ja.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || person.member_id.split(':').at(-1);
  return {
    id:`akb15-member-h775-election-rank-${person.member_id.split(':').at(-1)}`,
    generation:cohort ? Number(cohort.slice(0,-1)) : null, cohort,
    member_id:person.member_id, member_name_ja:person.canonical_name_ja,
    event_date:'2009-07-08', known_since:'2009-07-08', announcement_date:'2009-07-08',
    kind:'member_retrospective_full_first_election_rank_table_entry',
    topic_group:topic, related_event_id:eventId, related_event_ids:[eventId],
    source_ids:[sourceId], claim_ids:[claimId],
    final_rank:person.rank, group_at_event:person.group_at_event, team_at_event:person.team_at_event,
    verification_status:'The directly opened Nikkansports retrospective table lists this member and final rank. The source is retrospective, not a contemporaneous report; no vote totals copied.',
    content_sensitivity:'public election result and member metadata; no private response or fan consensus inferred',
    member_year_counted:true,
    research_target_tier:`one shared 2009 election-progression topic; floor ${yearRow.required_topic_count}; no extra count for interim snapshots`,
    playability:'research_only; no vote, purchase, ballot eligibility, attendance, viewing access or private response implemented.',
    date_precision:'Nikkansports table identifies the 2009-07-08 event; its result table is retrospective.',
    scope_note:`Rank ${person.rank} in the source table. Count once in the shared election progression topic. The rank, teammate names and story do not imply the player's vote or spending.`,
    bounded_gap_before:gapBefore, bounded_gap_after:gapAfter, bounded_minimum_gap_reduction:gapBefore-gapAfter,
  };
});
const minReduction = newRows.reduce((sum, x) => sum + x.bounded_minimum_gap_reduction, 0);
if (newRows.length !== 17 || minReduction !== 10) throw new Error(`H775 calculated ${newRows.length} rows and ${minReduction} minimum gap slots; expected 17 and 10.`);

for (const name of ['松井珠理奈','米沢瑠美']) {
  const row = memberEvents.find((x) => x.topic_group === topic && x.member_name_ja === name);
  if (!row) throw new Error(`Expected existing rank-progression row for ${name}`);
  const match = roster.find((x) => x.source_name_ja === name);
  if (match) {
    row.source_ids = uniq([...(row.source_ids || []), sourceId]);
    row.claim_ids = uniq([...(row.claim_ids || []), claimId]);
    row.final_rank = match.rank;
    row.final_rank_known_since = '2009-07-08';
    row.final_rank_source_id = sourceId;
    row.final_rank_claim_id = claimId;
    row.verification_status += ` Nikkansports’ directly opened retrospective results table later lists final rank ${match.rank}; no AKB48 owner reassignment is implied.`;
  }
}

event.source_ids = uniq([...(event.source_ids || []), sourceId]);
event.claim_ids = uniq([...(event.claim_ids || []), claimId]);
event.ranked_member_crosswalk = roster.map((x) => ({
  rank:x.rank, source_name_ja:x.source_name_ja, canonical_name_ja:x.canonical_name_ja,
  member_id:x.member_id, group_at_event:x.group_at_event, team_at_event:x.team_at_event,
  member_year_owner_added:x.member_year_owner_added, status:x.status,
}));
event.rank_table_source_note = 'Directly reopened Nikkansports retrospective 1–30 table; ranks are recorded without vote totals. The contemporaneous 2009-07-08 article supports result structure and the first nine only.';
event.verification_status += ' Its existing nine-member array remains the contemporaneous top-nine slice; the separately marked retrospective crosswalk records all 30 ranks without vote totals.';
event.scope_note += ' A later retrospective table supplies ranks 1–30; treat each person as one shared election-campaign topic, not one topic per snapshot. Candidate identity, SKE48 affiliation and unmapped identity remain explicit.';
memberEvents.push(...newRows);
write(eventPath, events);
write(memberEventPath, memberEvents);

const priorCensusYear = h774Census.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2009);
if (!priorCensusYear) throw new Error('H774 census lacks the 2009 bucket.');
const currentCensus = structuredClone(h774Census);
currentCensus.id = 'member-year-priority-census-h775';
currentCensus.created_at = '2026-11-26';
currentCensus.status = 'bounded_rank_table_crosswalk_research_pending_validation';
currentCensus.source_snapshot = 'H774 validated research census plus H775 source-linked rank-table assignments; no new member-year rows, full denominator still unknown.';
currentCensus.known_lower_bound.minimum.meet += 3;
currentCensus.known_lower_bound.minimum.below -= 3;
currentCensus.known_lower_bound.minimum.slots -= minReduction;
currentCensus.known_lower_bound.preferred.meet += 3;
currentCensus.known_lower_bound.preferred.below -= 3;
currentCensus.known_lower_bound.preferred.slots -= minReduction;
currentCensus.known_lower_bound.known_rows = 1332;
const updateYearBucket = (row) => {
  if (row.year !== 2009) return;
  row.minimum.meet += 3; row.minimum.below -= 3; row.minimum.slots -= minReduction;
  row.preferred.meet += 3; row.preferred.below -= 3; row.preferred.slots -= minReduction;
  const early = row.by_tier.find((x) => x.tier === 'early_1_to_7_and_1_5');
  if (early) {
    early.minimum.meet += 3; early.minimum.below -= 3; early.minimum.slots -= minReduction;
    early.preferred.meet += 3; early.preferred.below -= 3; early.preferred.slots -= minReduction;
  }
};
currentCensus.year_buckets_descending_by_minimum_assignment_slots.forEach(updateYearBucket);
currentCensus.early_cohort_highest_gap.forEach((row) => {
  if (row.year !== 2009) return;
  row.minimum.meet += 3; row.minimum.below -= 3; row.minimum.slots -= minReduction;
  row.preferred.meet += 3; row.preferred.below -= 3; row.preferred.slots -= minReduction;
  const completed = new Set(['akb-person:268d09987699@2009','akb-person:5b8b5d01ccba@2009','akb-person:e339e66c49e4@2009']);
  row.member_year_ids_below_minimum = row.member_year_ids_below_minimum.filter((id) => !completed.has(id));
});
currentCensus.next_research_entry = { priority_year:2013, minimum_slots:121, reason:'2013 remains the highest measured year after H775; compare no more than three distinct source families and stop once a source-backed topic is selected or the set is exhausted.' };
currentCensus.search_budget.latest_batch_families_reviewed = 3;
currentCensus.search_budget.latest_batch_selected_families = 1;
currentCensus.search_budget.latest_batch_candidate_links_added = 17;
currentCensus.search_budget.latest_batch_deficit_slots_reduced_each_band = minReduction;
currentCensus.validation = { status:'pending', runtime_verified:false };
currentCensus.overlay_rebase = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h775.json';

const overlay = {
  schema:'member_year_overlay_rebase_v1', id:'member-year-overlay-rebase-h775', created_at:'2026-11-26',
  status:'pending_research_validator', runtime_verified:false,
  baseline_census:'data/research/2026-10-25-member-chronology/member-year-priority-census-h774.json',
  scope:'Extend the existing H49 shared 2009 first-election topic from the contemporaneous top-nine slice with a directly opened retrospective rank-table crosswalk. Do not create additional topics for interim/final snapshots.',
  source_ids:[sourceId], claim_ids:[claimId],
  candidate_comparison:[
    {family:'Nikkansports directly opened retrospective 2009 first-election rank table',source_id:sourceId,claim_id:claimId,names:30,AKB48_names:28,SKE48_names:2,new_canonical_owner_links:17,existing_topic_enriched:2,minimum_slots_reduced:minReduction,preferred_slots_reduced:minReduction,limitation:'Retrospective table, not contemporaneous; rank and affiliation metadata only; vote totals excluded.'},
    {family:'Nikkansports contemporaneous 2009-07-08 report',source_id:'AKB15-S387',claim_id:'AKB15-C375',names_independently_listed:9,new_owner_links:0,reason:'Top-nine rows already exist in the H49 shared election topic.'},
    {family:'AKB48 official retrospective election index',source_id:'AKB15-S386',claim_id:'AKB15-C2326',named_rank_rows:0,new_owner_links:0,reason:'Confirms date/venue through the available index; direct page fetch unavailable and no additional names.'},
  ],
  selected_topic:{topic_group:topic,event_id:eventId,reason:'One 2009 election campaign topic; final ranks enrich the existing progression topic without counting interim/result snapshots separately.'},
  ranked_member_crosswalk:roster,
  totals:{
    h774:{known_rows:1332,minimum_slots:1389,preferred_slots:2761,year_2009_minimum_slots:119,year_2009_preferred_slots:121},
    h775:{known_rows:1332,minimum_slots:1379,preferred_slots:2751,year_2009_minimum_slots:109,year_2009_preferred_slots:111},
    delta:{source_records_added:0,claim_records_added:0,group_events_added:0,group_events_updated:1,member_event_rows_added:17,member_event_rows_enriched:2,canonical_owner_links_added:17,unique_owner_topics_added:1,minimum_slots:-minReduction,preferred_slots:-minReduction,member_year_rows_added:0,runtime_moments_added:0,playable_events_added:0},
    target_floor_crossings:3,
  },
  year_2009:{baseline:structuredClone(priorCensusYear),current:structuredClone(currentCensus.year_buckets_descending_by_minimum_assignment_slots.find((x)=>x.year===2009)),delta_minimum_slots:-minReduction,delta_preferred_slots:-minReduction},
  links:newRows.map((x)=>({member_id:x.member_id,member_name_ja:x.member_name_ja,year:2009,topic_id:topic,event_id:eventId,rank:x.final_rank,source_ids:x.source_ids,claim_ids:x.claim_ids,minimum_gap_reduced:x.bounded_minimum_gap_reduction})),
  validation:{status:'pending',runtime_verified:false},
};
write(C+'member-year-overlay-rebase-h775.json',overlay);
write(C+'member-year-priority-census-h775.json',currentCensus);
write(C+'member-year-h775-first-election-rank-audit.json',{
  id:'member-year-h775-first-election-rank-audit',source_id:sourceId,claim_id:claimId,event_id:eventId,
  source_status:'Direct Nikkansports retrospective table reopened 2026-11-26; original publication date unknown. The contemporaneous report independently supports the top nine and the selection tiers.',
  total_ranked_names:30,AKB48_names:28,SKE48_names:2,canonical_AKB48_rows_added:17,
  same_topic_rows_enriched:['松井珠理奈','米沢瑠美'],identity_withheld:['渡辺麻友','増田有華','松井珠理奈','松井玲奈'],
  exact_rank_table:roster.map(({rank,source_name_ja,canonical_name_ja,member_id,group_at_event,team_at_event,member_year_owner_added,status})=>({rank,source_name_ja,canonical_name_ja,member_id,group_at_event,team_at_event,member_year_owner_added,status})),
  interpretation:'The 1–12 media-selection, 1–21 main-song, and 22–30 coupling-song structure is attributed to the contemporaneous 2009 report; this H775 crosswalk assigns all ranks to one election-progression topic and copies no vote totals.',
  identity_caveats:['渡辺麻友 and 増田有華 retain candidate identities; no canonical owner link is assigned.','松井珠理奈 and 松井玲奈 are SKE48 at the event and not AKB48 member-year owners; Jurina’s existing SKE topic is enriched only.','The source spelling 宮沢佐江 maps to the canonical roster spelling 宮澤佐江 through an explicit alias.'],
  deficit_effect:{known_rows_unchanged:1332,minimum_slots_reduced: minReduction,preferred_slots_reduced:minReduction,topic_rows_crossing_floor:3,full_denominator:null,overall_completion_percent:null},
});

const matrix = read('config/qa/history-interaction-matrix.json');
if (matrix.rows.some((x)=>x.id==='H775')) throw new Error('H775 history matrix row already exists.');
matrix.rows.unshift({
  id:'H775',subject:'2009 first AKB48 election retrospective rank-table crosswalk, ranks 1–30',year_range:'2009',
  source_ids:[sourceId,'AKB15-S387','AKB15-S386'],claim_ids:[claimId,'AKB15-C375'],
  research_status:'Direct Nikkansports retrospective rank table adds a 30-name crosswalk to the existing top-nine election topic. Add 17 canonical AKB48 owner rows; enrich the existing Jurina/Yonezawa same-topic records; withhold candidate identities and SKE48 identities from AKB48 years. No vote totals copied.',
  runtime_status:'reference_study_only',runtime_verified:false,partial_mechanism_verified:false,
  tested_engine:'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  acceptance_contract:'Keep H49 contemporaneous top-nine member_names_ja/member_ids arrays and final-result row count unchanged; store the 1–30 retrospective crosswalk separately; add exactly 17 canonical AKB48 rows under the existing shared election topic; enrich two existing same-topic rows; do not assign candidate/SKE/unmapped identities; reduce minimum/preferred deficits by exactly ten each; no vote totals, runtime or save/replay changes.',
  evidence:[C+'member-year-overlay-rebase-h775.json',C+'member-year-priority-census-h775.json',C+'member-year-h775-first-election-rank-audit.json','docs/qa/h775-report.md','docs/research/akb-2009-first-election-rank-table-crosswalk-h775.md',backupRoot+'/manifest.json'],
  known_member_year_rows_reconciled:1332,shared_event_families:1,owner_assignments_added:17,member_event_rows_added:17,member_event_rows_enriched:2,
  minimum_deficit_slots_reduced:minReduction,preferred_deficit_slots_reduced:minReduction,runtime_moments_added:0,new_playable_events:0,runtime_verified_contracts:0,
  full_member_year_denominator:null,overall_completion_percent:null,validation_result:'pending',
});
write('config/qa/history-interaction-matrix.json',matrix);

const budget = read('config/qa/content-budget-matrix.json');
const budgetKey='latest_2009_first_election_rank_table_crosswalk_h775';
if (budget[budgetKey]) throw new Error('H775 budget row already exists.');
budget[budgetKey]={status:'research_only_pending_validation',rebase:C+'member-year-overlay-rebase-h775.json',census:C+'member-year-priority-census-h775.json',audit:C+'member-year-h775-first-election-rank-audit.json',report:'docs/qa/h775-report.md',
  year_2009_minimum_slots:109,year_2009_preferred_slots:111,candidate_families_compared:3,candidate_pool_cap:6,
  ranked_names:30,AKB48_names:28,SKE48_names:2,canonical_owner_links_added:17,rows_enriched:2,identity_withheld:4,
  minimum_slots_reduced:minReduction,preferred_slots_reduced:minReduction,target_floor_crossings:3,
  full_member_year_denominator:null,overall_completion_percent:null,runtime_verified:false,validation_result:'pending'};
write('config/qa/content-budget-matrix.json',budget);

summary.latest_research_batch='H775';
summary.latest_research_batch_note='Source-bounded extension of the existing 2009 first-election rank-progression topic: 17 canonical owner rows, 10 minimum and preferred deficit slots reduced, no new source/claim/group event, research-only.';
summary.latest_batch_sources_added=0; summary.latest_batch_claims_added=0; summary.latest_batch_group_events_added=0;
summary.latest_batch_group_events_updated=1; summary.latest_batch_member_event_rows_added=17;
summary.h775={sources_added:0,claims_added:0,group_events_added:0,group_events_updated:1,member_event_rows_added:17,member_event_rows_enriched:2,
  canonical_owner_links_added:17,ranked_names:30,AKB48_names:28,SKE48_names:2,identity_withheld:4,
  year_2009_minimum_slots:109,year_2009_preferred_slots:111,minimum_slots_reduced:minReduction,preferred_slots_reduced:minReduction,
  target_floor_crossings:3,full_member_year_denominator:null,overall_completion_percent:null,runtime_moments_added:0,playable_events_added:0,runtime_verified:false,validation:'pending'};
write('output/r15-summary.json',summary);

const note = `# H775｜2009年第1回選拔總選舉排名表補齊至30位

## 基線 → 本輪新增

H774封存基線：已知人年1,332列，全庫minimum欠1,389、preferred欠2,761；2009 minimum欠119、preferred欠121，完整人年分母仍unknown。H775重用已登錄的AKB15-S2329／C2326，直接重開日刊體育歷代結果表，為既有第1回總選舉topic補上1–30名次交叉表；不複製票數，不另開重複事件。

表列30人：AKB48 28人、SKE48 2人。H49原本的同期報道top-nine陣列和9條final-result列保持不變；本批新增17條可確認AKB48的canonical成員年度列，另為松井珠理奈（SKE48）與米沢瑠美補充既有同topic記錄的最終名次來源。渡辺麻友與増田有華保留candidate ID，不增加canonical owner；松井玲奈仍是SKE48且未映射，不併入AKB人年。

## 有界候選與實際收益

| 候選 | 來源界線 | 新增canonical列 |
|---|---|---:|
| 日刊體育第1回1–30名歷代結果表 | 直接開啟；回顧頁，原發布日unknown；只記名次／當時隊伍，不存票數 | 17 |
| 2009-07-08同期日刊體育報道 | 支持活動結構及top nine；九位已在H49入帳 | 0 |
| AKB48官方歷代結果索引 | 可核日期／地點；官方頁直讀不可用，沒有新增具名列 | 0 |

17條新增owner link中，7位在H774後已達當年最低門檻；另10位實際降低缺口各一格，其中3位因此達到最低門檻。故全庫minimum與preferred差額各減10，不把17條連結誤報成17格。更新後全庫minimum欠1,379、preferred欠2,751；2009 minimum欠109、preferred欠111。完整分母及整體完成率仍unknown/null。

## 玩家內容草稿（研究稿，非runtime）

2009年7月8日，速報和中間結果已讓人各自追看熟悉的名字；開票後，玩家從報道讀到最終名次，以及名次對應的工作：前12位屬媒體選拔、前21位負責主打曲、22至30位參與c/w曲。報道中的新選拔成員、落在邊界附近的人名，可能令不同玩家注意到不同路線；同學傳來剪報、深夜收音機或翌日網頁都可以是玩家接觸方式，取決於角色當年住處、年齡、資訊渠道與作息。玩家可細看名單、只追自己熟悉的名字、先忙自己的生活、略過，或多年後讀到回顧。本文沒有把任何排名寫成玩家投票、付費、出席或成員對玩家的私人反應。

此處是一個總選舉topic；速報、中間榜、最終名次與媒體報道仍共用同一年度事件主題，不能以重複快照充數。

## 驗收界線

- [日刊體育歷代第1回結果表](https://www.nikkansports.com/entertainment/akb48/election/result/)：直接重開的回顧頁列2009年第1回1–30名、當時團體／Team；原始發布日unknown。票數不入資料庫。
- [日刊體育2009-07-08同期開票報道](https://www.nikkansports.com/entertainment/news/f-et-tp0-20090708-515854.html)：具名top nine、1–12媒體選拔、1–21主打曲、22–30 coupling曲；只依2009規則。
- [AKB48官方歷代選拔總選舉索引](https://www.akb48.co.jp/sousenkyo_45th/history.php)：官方日期／場地索引，當前直讀HTTP 503，姓名表依可讀的日刊資料交叉核對。
- 目前research-only；沒有新增runtime event、未驗UI／實玩，未改save/replay/schema/engine/RNG。

Artifacts: ${C}member-year-overlay-rebase-h775.json; ${C}member-year-priority-census-h775.json; ${C}member-year-h775-first-election-rank-audit.json; output/h775/prewrite-2026-11-26/manifest.json.
`;
writeText('docs/research/akb-2009-first-election-rank-table-crosswalk-h775.md',note);
writeText('docs/qa/h775-report.md',`# H775 QA｜2009年第1回總選舉1–30名跨表核對\n\n- Baseline H774: 1,332 known member-year rows; all-member minimum 1,389 / preferred 2,761; 2009 minimum 119 / preferred 121; full denominator null.\n- Added 17 canonical AKB48 owner rows to the existing election-rank-progression topic; enriched two same-topic rows; 30 rank names total, AKB48 28 and SKE48 2. No new source, claim or event ID.\n- Withheld 渡辺麻友 and 増田有華 candidate identities, Jurina from AKB48 year accounting, and unmapped Rena. No vote totals copied.\n- Actual deficit delta: minimum -10, preferred -10; three members crossed the 5-topic floor. Updated totals: global 1,379 / 2,751; 2009 109 / 111; known lower-bound rows remain 1,332; denominator null.\n- Research validator pending. Research-only; no runtime, save/replay/schema/engine/RNG or UI/playthrough change.\n`);

const sourceNote = `# H775 source note｜2009年第1回選拔總選舉1–30名結果表\n\nReuses AKB15-S2329 and AKB15-C2326. The directly reopened Nikkansports retrospective table lists ranks 1–30 with contemporaneous group and Team labels; it contains vote totals which are deliberately omitted from H775. The 2009-07-08 Nikkansports article independently supports the event, selection tiers, and top nine only. H775 adds 17 canonical AKB48 member-year rows under one existing topic, enriches two existing same-topic rows, and withholds two candidate IDs plus SKE48/unmapped AKB owner claims. No new source or claim record was created.\n`;
writeText('SOURCE_INVENTORY.md',replaceBlock(fs.readFileSync(path.join(root,'SOURCE_INVENTORY.md'),'utf8'),'H775-SOURCE',sourceNote));

const status = `# H775｜2009年第1回總選舉排名表跨表核對

- **基線 → 本輪新增：**H774已知人年1,332列；minimum欠1,389、preferred欠2,761，2009分別欠119／121 → 重用已登錄的日刊體育回顧表，新增17 canonical owner、補30名crosswalk、同topic enrichment +2；無新source／claim／group event。
- **候選封頂：**比較1–30名回顧表、同期top-nine報道及官方日期索引。7位新增成員link原已達最低門檻；只有10格實際差額下降，其中3位過門檻。全庫minimum／preferred各減10，至1,379／2,751；2009至109／111。
- **史實界線：**28名AKB48、2名SKE48；渡辺麻友與増田有華candidate、松井玲奈unmapped，全部不硬配canonical AKB owner。速報／中間／開票共用一個選舉topic。
- **實際驗證：**研究驗證待跑；資料仍research-only，完整分母null，未驗runtime／實玩。
- **下一入口：**按封存優先度轉2013年，最多查三個有界候選family；用已入帳的演出、單曲與選舉來源計算實際缺口，不再空泛累積搜尋清單。
- [H775 QA](docs/qa/h775-report.md) · [研究筆記](docs/research/akb-2009-first-election-rank-table-crosswalk-h775.md) · [rank audit](${C}member-year-h775-first-election-rank-audit.json) · [overlay](${C}member-year-overlay-rebase-h775.json) · [census](${C}member-year-priority-census-h775.json)

---`;
for (const file of ['README.md','RESEARCH_REPORT.md','PROGRESS.md']) writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),'H775-STATUS',status));
let tasks=fs.readFileSync(path.join(root,'TASKS.md'),'utf8');
tasks=replaceBlock(tasks,'H775-TASKS',`# 最新任務 H775｜2009年第1回總選舉1–30名跨表核對\n\n- [x] 直讀日刊體育回顧表，確認名次及當時Team標籤，明示回顧來源與原刊日期unknown。\n- [x] 與2009-07-08同期top-nine報道及AKB官方歷代日期索引交叉比較；票數不複製。\n- [x] H49 top-nine陣列及9條同期final-result列不變；補17條canonical AKB成員列、更新兩條既有同topic記錄；候選／SKE／unmapped身份保留缺口。\n- [x] 更新30名audit、overlay/census、驗收矩陣、source inventory、QA／進度／交接；預計差額各減10，runtime保持凍結。\n- [ ] 執行唯一允許的R15研究驗證器，與H774逐項比對並封存結果。\n- [ ] 驗證後沿2013年最高優先缺口做最多三個來源family的核心題材crosswalk。`);
writeText('TASKS.md',tasks);

console.log(JSON.stringify({id:'H775',totalNames:roster.length,akbNames:28,skeNames:2,newRows:newRows.length,enrichedRows:2,minimumSlotsReduced:minReduction,preferredSlotsReduced:minReduction,crossedFloor:3,globalMinimum:1379,globalPreferred:2751,year2009Minimum:109,year2009Preferred:111,backup:backupRoot},null,2));
