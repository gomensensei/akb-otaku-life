import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length };
const sourceId = 'AKB15-S918';
const claimId = 'AKB15-C919';
const source = sources.find((row) => row.id === sourceId);
if (!source || source.url !== 'https://www.oricon.co.jp/news/2108644/full/') throw new Error('H172 requires the full contemporaneous ORICON report already stored as S918');
source.claims = [...new Set([...(source.claims ?? []), claimId])];
source.observed_via = 'Opened the full report. It says the concert video announced planned opening dates of Team 4 June 6, Team A June 12, Team K June 24 and Team B June 26; these are the schedule as publicly reported on April 1, not subsequent actual performance dates. The same report describes five still-concurrent sister-group members opening with “炎上路線,” an on-screen apology/affirmation, and says some fans objected; this is the reporter’s bounded description, not universal opinion. It also recounts an April Fool joke by 高橋朱里 to 柏木由紀 about the first song changing; the banter is attributed to that report. The listed setlist names “家出の夜” by 16期生, “夢へのルート” by Team 8選抜16人, “47の素敵な街へ” by Team 8, and “10年桜” in the encore; those group-level listings do not identify every performer.';
source.content_sensitivity = 'contemporaneous public concert report, schedule, attributed audience characterization and reported setlist';

const claim = {
  id: claimId,
  claim: 'ORICON於演出當日刊出的setlist列出「家出の夜」由16期生演出、「夢へのルート」由Team 8選抜16人演出、「47の素敵な街へ」由Team 8演出，並在安可列出「10年桜」。這些是報導所列的團體／編制層曲目，不足以推定未列名個別成員的出演、玩家曾觀看或其主觀記憶。',
  source_ids: [sourceId], event_date: '2018-04-01', known_since: '2018-04-01',
  date_precision: 'Contemporaneous ORICON setlist published on the concert date.',
  verification_status: 'verified_contemporaneous_media_setlist_listing_at_group_and_billed-unit_level',
  claim_type: '2018_APRIL_SOLO_CONCERT_GENERATION_AND_TEAM8_SETLIST', module: 'GROUP_PERFORMANCE_AND_FAN_MEMORY',
  sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Use group/unit listings only. No names are supplied for the sixteen Team 8 selection performers here; do not fabricate a cast or infer player attendance, exposure, or feelings.',
};
const upsert = (rows, row, key, label) => {
  const i = rows.findIndex((item) => item[key] === row[key]);
  if (i < 0) rows.push(row);
  else if (JSON.stringify(rows[i]) !== JSON.stringify(row)) rows[i] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
};
upsert(claims, claim, 'id', 'claim');

const event = {
  id: 'akb-2018-april-solo-concert-generation-team8-setlist-bridge', generation: null,
  group_relation: 'The April 1 ORICON setlist places the 16期生 song “家出の夜,” Team 8選抜16人 song “夢へのルート,” Team 8 song “47の素敵な街へ,” and encore “10年桜” in the same concert. The report supports this group/unit-level program sequence; it does not name all individual performers for these entries.',
  member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
  event_date: '2018-04-01', known_since: '2018-04-01', kind: 'contemporaneous_report_setlist_generation_team8_and_catalog_song_bridge',
  source_ids: [sourceId], claim_ids: [claimId],
  verification_status: 'Contemporaneous ORICON report setlist; only the named groups/billed unit and sequence are recorded.',
  actual_attendance: 'The report lists these songs in the concert setlist. It does not establish an individual member cast for the 16-person Team 8 selection or any player attendance.',
  playability: 'research_only; media reach, player memory, regional access and age-specific interpretation are not implemented',
  scope_note: 'A group-level generational juxtaposition can be researched as a potential story seed. Do not fill unnamed cast members or assume the player encountered the event.',
  related_event_ids: ['akb-2018-april-solo-concert-concurrent-sister-group-opening','akb-2018-april-fools-kashiwagi-takahashi-concert-moment'],
};
upsert(events, event, 'id', 'event');

const matrixRow = {
  id: 'H172', subject: '2018-04-01單獨演唱會setlist中的16期生、Team 8與「10年桜」世代並置', year_range: '2018',
  claim_ids: [claimId], claim_source: `${pack}/claims.json`,
  research_status: 'The contemporary ORICON setlist lists the 16期生 performance, two Team 8 entries (one billed as a 16-person selection), and “10年桜” in the encore. It gives no named cast for the 16-person Team 8 selection. This is a group-level source fact, not proof of player attendance or access.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the contemporaneous song listings and billed units as stated. Do not invent unnamed Team 8 selection members, map historical titles to a player’s real exposure, or treat the sequence as an implemented encounter. Preserve it as a possible contrast between a newer cohort, regional group identity and a familiar older song, with all player memories explicitly fictional and optional. Runtime/save/replay/frozen 0.11 untouched.',
  evidence: [`${pack}/sources.json#${sourceId}`, `${pack}/claims.json#${claimId}`, `${pack}/events.json#${event.id}`, 'docs/research/akb-2018-april-solo-concert-and-april-fools-h171.md', 'docs/research/akb-2018-solo-concert-generation-bridges-h172.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only group setlist bridge. No member-year is added because the report does not name individual performers in these entries.',
};
upsert(historyMatrix.rows, matrixRow, 'id', 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({ batch: 'H172', before, after: { sources: sources.length, claims: claims.length, events: events.length }, sourcesAdded: 0, claimsAdded: 1, groupEventsAdded: 1, individualMemberRowsAdded: 0, matrix: historyMatrix.counts }));
