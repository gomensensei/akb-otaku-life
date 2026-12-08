import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, '../output/r15-summary.json');
const summary = JSON.parse(readFileSync(path, 'utf8'));
const note = 'H360 adds three attributed contemporaneous reader sources and four claims for the reported R25 feature and one author’s DoCoMo Vライブ discovery difficulty, plus two source-bounded group-media records. The R25 issue and campaign primary materials were not obtained; no named member, member-year, date-presence, or runtime data was added.';
summary.latest_research_batch = 'H360';
summary.latest_research_batch_note = note;
summary.latest_batch_sources_added = 3;
summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_existing_group_events_enriched = 0;
summary.latest_batch_existing_group_events_linked = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_topic_counts = {};
summary.latest_batch_completed_member_topic_names = [];
summary.latest_batch_source_note = 'S1476 and S1477 are directly read posts from one author, representing that author’s report and mobile-search difficulty only; S1478 is an independent but search-index-only account. Neither the R25 issue nor an official DoCoMo campaign record was obtained.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_note = note;
summary.latest_research_batch_counts = {
  sources: 3,
  claims: 4,
  group_events_added: 2,
  group_events_updated: 0,
  member_event_candidates_added: 0,
  member_years_added: 0,
  identities_added: 0,
  date_presence_facts_added: 0,
};
summary.latest_research_batch_date = '2026-11-16';
writeFileSync(path, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ latest_research_batch: summary.latest_research_batch, latest_research_batch_counts: summary.latest_research_batch_counts }, null, 2));
