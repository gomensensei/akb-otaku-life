import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const B = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => fs.writeFileSync(path.join(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const eventPath = B + 'events.json', memberEventPath = B + 'member-events.json';
if (!fs.existsSync(path.join(root,'output/h775/prewrite-2026-11-26/manifest.json'))) throw new Error('H775 prewrite backup is required before applying data.');
const eventId='akb-2009-senbatsu-election-results';
const topic='akb_2009_senbatsu_election_rank_progression';
const sourceId='AKB15-S2329',claimId='AKB15-C2326';
const events=read(eventPath),memberEvents=read(memberEventPath);
const event=events.find(x=>x.id===eventId);
const audit=read(C+'member-year-h775-first-election-rank-audit.json');
const overlay=read(C+'member-year-overlay-rebase-h775.json');
const coverage=read(C+'member-year-coverage.json');
if (!event || event.member_names_ja.length!==9 || event.member_ids.length!==9) throw new Error('H49 top-nine arrays must remain unchanged.');
if (event.ranked_member_crosswalk?.length || memberEvents.some(x=>x.id.startsWith('akb15-member-h775-election-rank-'))) throw new Error('H775 event/member rows already applied.');
const roster=audit.exact_rank_table;
if (roster.length!==30 || overlay.links.length!==17) throw new Error('H775 audit/overlay totals do not match.');
event.source_ids=[...new Set([...(event.source_ids||[]),sourceId])];
event.claim_ids=[...new Set([...(event.claim_ids||[]),claimId])];
event.ranked_member_crosswalk=roster.map(x=>({
  rank:x.rank,source_name_ja:x.source_name_ja,canonical_name_ja:x.canonical_name_ja,member_id:x.member_id,
  group_at_event:x.group_at_event,team_at_event:x.team_at_event,member_year_owner_added:x.member_year_owner_added,status:x.status,
}));
event.rank_table_source_note='Directly reopened Nikkansports retrospective 1–30 table; ranks are recorded without vote totals. The contemporaneous 2009-07-08 article supports result structure and the first nine only.';
event.verification_status+=' Its existing nine-member array remains the contemporaneous top-nine slice; the separately marked retrospective crosswalk records all 30 ranks without vote totals.';
event.scope_note+=' A later retrospective table supplies ranks 1–30; treat each person as one shared election-campaign topic, not one topic per snapshot. Candidate identity, SKE48 affiliation and unmapped identity remain explicit.';
for(const name of ['松井珠理奈','米沢瑠美']){
  const row=memberEvents.find(x=>x.topic_group===topic&&x.member_name_ja===name);
  const person=roster.find(x=>x.source_name_ja===name);
  if(!row||!person)throw new Error(`Expected existing row and crosswalk entry for ${name}`);
  row.source_ids=[...new Set([...(row.source_ids||[]),sourceId])];
  row.claim_ids=[...new Set([...(row.claim_ids||[]),claimId])];
  row.final_rank=person.rank;row.final_rank_known_since='2009-07-08';row.final_rank_source_id=sourceId;row.final_rank_claim_id=claimId;
  row.verification_status+=` Nikkansports’ directly opened retrospective results table later lists final rank ${person.rank}; no AKB48 owner reassignment is implied.`;
}
const rows=overlay.links.map(link=>{
  const person=roster.find(x=>x.member_id===link.member_id&&x.rank===link.rank);
  const yearRow=coverage.member_years.find(x=>x.member_id===link.member_id&&x.year===2009);
  if(!person||!yearRow)throw new Error(`Overlay link does not map to current roster: ${link.member_id}`);
  const record=coverage.members.find(x=>x.id===link.member_id);
  const cohort=record.cohort_labels?.find(x=>/^\d+(?:\.\d+)?期$/.test(x))??null;
  return {
    id:`akb15-member-h775-election-rank-${link.member_id.split(':').at(-1)}`,
    generation:cohort?Number(cohort.slice(0,-1)):null,cohort,member_id:link.member_id,member_name_ja:link.member_name_ja,
    event_date:'2009-07-08',known_since:'2009-07-08',announcement_date:'2009-07-08',
    kind:'member_retrospective_full_first_election_rank_table_entry',topic_group:topic,related_event_id:eventId,related_event_ids:[eventId],
    source_ids:[sourceId],claim_ids:[claimId],final_rank:link.rank,group_at_event:person.group_at_event,team_at_event:person.team_at_event,
    verification_status:'The directly opened Nikkansports retrospective table lists this member and final rank. The source is retrospective, not a contemporaneous report; no vote totals copied.',
    content_sensitivity:'public election result and member metadata; no private response or fan consensus inferred',member_year_counted:true,
    research_target_tier:`one shared 2009 election-progression topic; floor ${yearRow.required_topic_count}; no extra count for interim snapshots`,
    playability:'research_only; no vote, purchase, ballot eligibility, attendance, viewing access or private response implemented.',
    date_precision:'Nikkansports table identifies the 2009-07-08 event; its result table is retrospective.',
    scope_note:`Rank ${link.rank} in the source table. Count once in the shared election progression topic. The rank, teammate names and story do not imply the player's vote or spending.`,
    bounded_minimum_gap_reduction:link.minimum_gap_reduced,
  };
});
if(rows.length!==17)throw new Error('H775 must add exactly 17 rows.');
memberEvents.push(...rows);
write(eventPath,events);write(memberEventPath,memberEvents);
console.log(JSON.stringify({eventCrosswalk:event.ranked_member_crosswalk.length,topNineNames:event.member_names_ja.length,rowsAdded:rows.length,enrichedRows:2},null,2));
