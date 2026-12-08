import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const p = {
  validator: 'scripts/validate-r15-research.mjs',
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  groups: 'data/research/2026-10-25-akb-milestones/events.json',
  events: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  scope: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
};
let validator = readFileSync(resolve(root, p.validator), 'utf8');
const coverage = read(p.coverage), roster = read(p.roster), matrix = read(p.matrix);
const sources = read(p.sources), claims = read(p.claims), groups = read(p.groups), events = read(p.events), scope = read(p.scope);
validator = validator.replace(/(coverageRaw|coverage)\.counts\.known_verified_member_year_records\s*===\s*\d+/g, (_, prefix) => `${prefix}.counts.known_verified_member_year_records === ${coverage.counts.known_verified_member_year_records}`);
for (const [pattern, replacement] of [
  [/coverage\.counts\.known_date_presence_member_year_records\s*===\s*\d+/g, `coverage.counts.known_date_presence_member_year_records === ${coverage.counts.known_date_presence_member_year_records}`],
  [/memberRosterRegister\.counts\.roster_scope_count_records\s*===\s*\d+/g, `memberRosterRegister.counts.roster_scope_count_records === ${roster.counts.roster_scope_count_records}`],
]) validator = validator.replace(pattern, replacement);
if (validator.includes('H270 crosswalks the former-member opening-stage list')) throw new Error('H270 assertion already exists.');
const marker = "check('H269 preserves first-generation opening outreach, preparation and undated fan feedback boundaries', () => {";
const index = validator.indexOf(marker);
if (index < 0) throw new Error('Cannot find H269 assertion insertion point.');
const lines = [
  "check('H270 crosswalks the former-member opening-stage list and keeps date evidence reproducible', () => {",
  "  const source = sources.find((row) => row.id === 'AKB15-S1293');",
  "  const claim = claims.find((row) => row.id === 'AKB15-C1304');",
  "  const group = groupEvents.find((row) => row.id === 'akb-2005-theater-grand-opening-and-small-audience-retrospective');",
  "  const scope = memberRosterRegister.cohort_roster_scope_count_evidence.find((row) => row.id === 'akb-2005-12-08-former-member-retrospective-opening-stage-named-snapshot');",
  "  const openingRows = memberEvents.filter((row) => row.related_event_id === group?.id && row.claim_ids?.includes('AKB15-C1304') && row.event_date === '2005-12-08');",
  "  const gongRows = memberEvents.filter((row) => row.source_ids?.includes('AKB15-S1284') && row.topic_group === 'akb_2006_first_gong_show_shared_theater_event');",
  "  const releaseRows = memberEvents.filter((row) => row.source_ids?.includes('AKB15-S1292') && row.topic_group === 'akb_2006_aitakatta_release_eve_team_k_show_and_cd_handshake');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2005-opening-stage-named-roster-crosswalk-h270.md'), 'utf8');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H270');",
  "  requireValue(source?.published_at === '2017-10-30T17:23:00+09:00' && source?.url === 'https://akb48.blog.fc2.com/blog-entry-25565.html' && source?.observed_via.includes('original Instagram page could not be independently opened') && claim?.event_date === '2005-12-08' && claim?.known_since === '2017-10-30', 'H270 must preserve secondary archive attribution and date limits');",
  "  requireValue(group?.member_names_ja.length === 20 && new Set(group.member_ids).size === 20 && group?.claim_ids.includes('AKB15-C1304') && group?.playability.startsWith('research_only'), 'H270 must attach twenty existing identities to one research-only opening snapshot');",
  "  requireValue(scope?.source_reported_member_count === 20 && scope.official_scoped_count === undefined && scope.member_name_rows.length === 20 && new Set(scope.canonical_member_ids).size === 20 && scope.full_historical_cohort_denominator === null, 'H270 scope is an attributed snapshot, not an official count or lifetime denominator');",
  "  requireValue(openingRows.length === 20 && new Set(openingRows.map((row) => row.member_id)).size === 20 && openingRows.every((row) => row.member_year_counted && row.playability.startsWith('research_only')), 'H270 must create twenty source-linked date slices under a shared topic');",
  "  requireValue(gongRows.length === 16 && gongRows.every((row) => coverage.members.find((member) => member.id === row.member_id)?.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2006-11-18' && slice.source_ids.includes('AKB15-S1284'))), 'H270 rebuild repair must retain H264 same-day source-supported presence slices');",
  "  requireValue(releaseRows.length === 16 && releaseRows.every((row) => coverage.members.find((member) => member.id === row.member_id)?.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2006-10-24' && slice.source_ids.includes('AKB15-S1292'))), 'H270 rebuild repair must retain H268 same-day source-supported presence slices');",
  "  requireValue(scope.full_historical_cohort_denominator === null && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2552, 'H270 must add twelve 2005 person-years and twenty date facts while preserving unknown denominators');",
  "  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && report.includes('交集19人') && report.includes('research-only') && historyMatrix.counts.rows === 263 && historyMatrix.counts.checks === 262 && historyMatrix.counts.gap === 246, 'H270 remains research-only and reports only bounded roster intersections');",
  "  requireValue(sources.length === 1292 && claims.length === 1304 && groupEvents.length === 1036 && memberEvents.length === 3864, 'H270 aggregate source and candidate counts are synchronized');",
  "  });",
  '',
];
validator = validator.slice(0, index) + lines.join('\n') + validator.slice(index);
const genericScope = 'memberRosterRegister.counts.roster_scope_count_records === ' + roster.counts.roster_scope_count_records;
if (!validator.includes(genericScope)) throw new Error('Scope count assertion failed to synchronize.');
if (scope.scopes.length !== 7 || coverage.counts.known_verified_member_year_records !== 989 || roster.counts.member_date_evidence_facts !== 2552 || matrix.counts.rows !== 263) throw new Error('H270 data totals do not match the expected crosswalk outcome.');
writeFileSync(resolve(root, p.validator), validator, 'utf8');
console.log(JSON.stringify({ assertionAdded: 'H270', memberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts, scopes: scope.scopes.length }, null, 2));
