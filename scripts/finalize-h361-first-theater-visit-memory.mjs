import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, '../output/r15-summary.json');
const summary = JSON.parse(readFileSync(path, 'utf8'));
const note = 'H361 adds two source-bounded records: one search-index-only 2008 personal memory of a first AKB48 Theater visit in 2006 and one directly read community stage-report index. It adds four attributed claims and one group-only event; no member names, topics, person-years, presence facts, or runtime behavior are added.';
summary.latest_research_batch = 'H361';
summary.latest_research_batch_note = note;
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 1;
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
summary.latest_batch_source_note = 'S1479 is a 2008 retrospective personal-memory post available only through a search-index excerpt; S1480 is a directly accessed fan-maintained A1st report index, not an official schedule. No first-person original report or official admission rule was accessed.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_note = note;
summary.latest_research_batch_counts = {
  sources: 2,
  claims: 4,
  group_events_added: 1,
  group_events_updated: 0,
  member_event_candidates_added: 0,
  member_years_added: 0,
  identities_added: 0,
  date_presence_facts_added: 0,
};
summary.latest_research_batch_date = '2026-11-16';
writeFileSync(path, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ latest_research_batch: summary.latest_research_batch, latest_research_batch_counts: summary.latest_research_batch_counts }, null, 2));
