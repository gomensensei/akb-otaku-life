import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const events = read('data/research/2026-10-25-akb-milestones/events.json');
const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
const singles = read('data/research/2026-10-25-akb-milestones/akb48-single-catalogue-census-h569.json');
const closeout = read('data/research/2026-10-25-akb-milestones/akb-runtime-year-family-closeout-index-h669.json');

const eventById = new Map(events.map((item) => [item.id, item]));
const sourceById = new Map(sources.map((item) => [item.id, item]));
const claimById = new Map(claims.map((item) => [item.id, item]));

// Two already indexed, source-backed candidates per genuinely short year.
// This is a bounded comparison pool, not a claim that all candidates enter the game.
const candidatePlan = {
  2009: [
    ['akb-2009-team-shuffle-announcement', '團隊重組與隊伍歸屬變動'],
    ['akb-2009-kohaku-second-appearance-announcement', '第60回NHK紅白再度入選公告'],
  ],
  2014: [
    ['akb-2014-team8-project-and-prefecture-audition', 'Team 8成立與按都道府縣招募公告'],
    ['akb-2014-37th-election-final-results-2014-06-07', '第6回選拔總選舉最終結果'],
  ],
  2015: [
    ['akb-2015-41st-election-final-results-2015-06-06', '第7回選拔總選舉最終結果'],
    ['akb-2015-team8-first-anniversary-concert', 'Team 8一周年公演'],
  ],
  2016: [
    ['akb-2016-45th-sousenkyo-official-page-2016-06-18', '第8回選拔總選舉開票與結果頁'],
    ['akb-2016-11th-anniversary-16th-first-public-reveal', '劇場11周年與16期研究生首次公開'],
  ],
  2017: [
    ['akb-2017-49th-election-final-results-2017-06-17', '第9回選拔總選舉最終結果'],
    ['akb-2017-team8-theater-third-anniversary-completed', 'Team 8三周年劇場特別公演'],
  ],
  2018: [
    ['akb-2018-world-election-final-results', '第10回世界選拔總選舉最終結果'],
    ['akb-2018-group-center-test-exam', 'AKB48グループセンター試験'],
  ],
};

function projectCandidate([eventId, label], year) {
  const event = eventById.get(eventId);
  if (!event) throw new Error(`Missing indexed event: ${eventId}`);
  if (!String(event.event_date).includes(String(year))) {
    throw new Error(`Event/year mismatch: ${eventId} has ${event.event_date}, expected ${year}`);
  }
  const linkedSources = (event.source_ids ?? []).map((id) => {
    const source = sourceById.get(id);
    if (!source) throw new Error(`Missing source ${id} for ${eventId}`);
    return {
      source_id: source.id,
      title: source.title,
      url: source.url,
      source_level: source.source_level,
      current_retrieval_status: source.retrieval_status ?? 'not_recorded',
    };
  });
  const linkedClaims = (event.claim_ids ?? []).map((id) => {
    const claim = claimById.get(id);
    if (!claim) throw new Error(`Missing claim ${id} for ${eventId}`);
    return { claim_id: claim.id, verification_status: claim.verification_status };
  });
  return {
    event_id: event.id,
    event_date: event.event_date,
    label,
    kind: event.kind,
    source_ids: event.source_ids ?? [],
    claim_ids: event.claim_ids ?? [],
    source_refs: linkedSources,
    claim_refs: linkedClaims,
    existing_playability_label: event.playability ?? 'not_recorded',
    accepted_as_unique_runtime_family: null,
    runtime_verified: false,
    player_access_or_attendance_inferred: false,
  };
}

const targetYears = closeout.not_yet_family_decision_years;
const annual = targetYears.map((year) => {
  const releases = singles.numbered_single_entries
    .filter((entry) => entry.year === year)
    .map((entry) => ({ number: entry.number, date: entry.date, title: entry.title }));
  const need = Math.max(0, 5 - releases.length);
  const candidates = (candidatePlan[year] ?? []).map((item) => projectCandidate(item, year));
  if (need > 0 && candidates.length !== need * 2) {
    throw new Error(`Expected 2x bounded candidates for ${year}; need=${need}, candidates=${candidates.length}`);
  }
  if (need === 0 && candidates.length !== 0) {
    throw new Error(`Unexpected candidates for floor-sufficient catalogue year ${year}`);
  }
  return {
    year,
    already_catalogued_numbered_single_families: releases.length,
    single_release_references: releases,
    soft_floor: 5,
    gross_unfilled_group_topics_before_dedup: need,
    candidate_pool_size: candidates.length,
    candidate_pool_multiple_of_need: need ? candidates.length / need : null,
    triage_status: need ? 'two-times-existing-candidate-pool-ready; family-and-runtime-reconciliation-open' : 'five-release-topics-already-meet-source-catalogue-floor',
    candidate_pool: candidates,
  };
});

const totalNeed = annual.reduce((sum, year) => sum + year.gross_unfilled_group_topics_before_dedup, 0);
const totalPool = annual.reduce((sum, year) => sum + year.candidate_pool_size, 0);
const report = {
  schema: 'akb-annual-mandatory-floor-audit-h787-v1',
  id: 'H787',
  as_of: '2026-11-26',
  project_data_cutoff: '2026-10-23',
  status: 'research_only_bounded_source_candidate_audit',
  purpose: 'Use the official mainline single catalogue first, then compare a fixed 2x pool only for years with a gross group-topic floor deficit.',
  scope: {
    annual_group_topic_soft_floor: 5,
    annual_group_topic_preferred_ceiling: 10,
    target_years: targetYears,
    source_backed_event_index_rows_added: 0,
    new_sources_added: 0,
    new_claims_added: 0,
    new_events_added: 0,
    new_member_event_owners_added: 0,
    runtime_moments_added: 0,
    playable_events_added: 0,
    member_year_denominator_changed: false,
  },
  baseline: {
    official_catalogue_census: 'data/research/2026-10-25-akb-milestones/akb48-single-catalogue-census-h569.json',
    prior_semantic_crosswalk: 'data/research/2026-10-25-akb-milestones/akb-mandatory-core-catalogue-reconciliation-h755.json',
    prior_runtime_year_index: 'data/research/2026-10-25-akb-milestones/akb-runtime-year-family-closeout-index-h669.json',
    official_catalogue_url: 'https://cdn.akb48.co.jp/about/discography/category-1/',
    bounded_catalogue_size: 70,
    catalogue_mapping: 'H755 70/70 semantic topic mappings; not proof of playable encounter coverage.',
    unclosed_runtime_years: targetYears,
  },
  budget_result: {
    unclosed_year_count: targetYears.length,
    years_requiring_supplement_after_catalogued_singles: annual.filter((year) => year.gross_unfilled_group_topics_before_dedup > 0).map((year) => year.year),
    years_already_at_floor_from_catalogued_singles: annual.filter((year) => year.gross_unfilled_group_topics_before_dedup === 0).map((year) => year.year),
    gross_unfilled_group_topic_references: totalNeed,
    selected_existing_candidate_pool_size: totalPool,
    pool_multiple_of_gross_need: totalPool / totalNeed,
    maximum_allowed_at_3x: totalNeed * 3,
    new_open_web_searches: 0,
    cap_decision: 'The 12 candidates are exactly 2x the six gross floor gaps. Review this pool before opening further discovery; do not multiply member-owner assignment slots or raw rows into more searches.',
  },
  interpretation_limits: [
    'The five-topic target is a content planning floor, not a historical claim that every year had exactly five events.',
    'A listed candidate may satisfy one floor position only after topic-family de-duplication; related announcements, vote results, stage reports and releases must not be counted repeatedly.',
    'The source-backed candidate floor is not the active v79 runtime family count. H669 remains at 13/22 bounded runtime years until the v79 source chain is reconciled.',
    'A sourced event does not prove a player knew about it, could access it, attended, voted, purchased anything or received a member response.',
    'Do not turn an election or event into compulsory spending; eligibility and access routes must be separately sourced before implementation.',
  ],
  annual,
  frozen_boundary: {
    growth_engine: 'growth-0.90.0',
    moment_index: 'v79',
    member_index: 'v43',
    save_schema: 1,
    runtime_changed: false,
  },
  output_status: {
    source_and_claim_index_changes: 0,
    historical_event_index_changes: 0,
    member_year_changes: 0,
    acceptance_matrix_playable_rows_added: 0,
    overall_project_completion_percent: null,
    full_member_year_denominator: null,
    runtime_family_remainder: null,
  },
  next_entry: 'Prescreen the already indexed annual runtime moments by source literal and version chronology without executing the import chain. Then reconcile only the six short-year candidate pairs, one candidate per real floor gap; close optional research as soon as each year reaches 5–10 family topics.',
};

fs.writeFileSync(path.join(root, 'data/research/2026-10-25-akb-milestones/akb-annual-mandatory-floor-audit-h787.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({id: report.id, unclosed_years: targetYears.length, deficit_years: report.budget_result.years_requiring_supplement_after_catalogued_singles, gross_gap: totalNeed, candidate_pool: totalPool, sources_reused: new Set(annual.flatMap((y) => y.candidate_pool.flatMap((candidate) => candidate.source_ids))).size, runtime_changed: false}, null, 2));
