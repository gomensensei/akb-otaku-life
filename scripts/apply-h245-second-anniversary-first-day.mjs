import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const sourceId = 'AKB15-S1271';
const claimId = 'AKB15-C1261';
const eventId = 'akb-2007-theater-second-anniversary-limited-first-day';
if (sources.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) || events.some((row) => row.id === eventId)) throw new Error('H245 IDs already exist; inspect existing records before reapplying.');

sources.push({
  id: sourceId,
  title: 'AKB48 Official Blog：劇場オープン2周年與初日、有限席位及前夜編成回顧',
  url: 'https://ameblo.jp/akihabara48/entry-10059153665.html',
  published_at: '2007-12-08',
  publication_date_status: 'The official blog page ends with the author/date signature 2007-12-08; posting time is not visible.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary_same_day_theater_blog',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly reopened the official manager blog. It says the theater marked its second anniversary on the same day as a first-day performance; only 250 fans could view that first day; the previous day, after a run-through, first-day performance members were announced and some cried from disappointment or happiness. It does not name the cast, stage title/team, ticket application method, actual attendance, or any player.',
  content_sensitivity: 'public_group_operations_and_attributed_staff_remark; no named member dialogue',
  rights_status: 'metadata_and_limited_paraphrase_only',
  claims: [claimId],
});
claims.push({
  id: claimId,
  claim: 'AKB48官方支配人戶賀崎智信於2007-12-08的官方Blog記載，AKB48劇場二周年與一場初日公演同日舉行；當日只有250名粉絲能觀看初日。文章說前一日通し稽古後公布出演成員，並有成員流下悔恨或喜悅的眼淚。文章沒有列出出演者、team／stage名稱、入場申請方式或實際出席數。',
  source_ids: [sourceId],
  event_date: '2007-12-08',
  known_since: '2007-12-08',
  date_precision: 'The blog carries a 2007-12-08 signature; exact publication time and when any individual player could read it are unknown.',
  verification_status: 'verified_official_same_day_retrospective_on_theater_anniversary_first_day_capacity_and_prior_day_cast_announcement; named_cast_and_access_method_unknown',
  claim_type: 'THEATER_ANNIVERSARY_AND_FIRST_DAY_ACCESS_LIMIT',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group-only event. Use capacity as an access constraint clue, not a probability or attendance guarantee.',
});
events.push({
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-12-08',
  known_since: '2007-12-08',
  kind: 'theater_second_anniversary_and_limited_first_day_stage',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'official_manager_blog_signed_same_day; group-level capacity and prior-day lineup announcement; no stage title or named cast assigned',
  actual_attendance: 'The source says only 250 fans could view the first-day performance; it does not report actual attendance.',
  playability: 'research_only; exact publication time, ticket method, player access and attendance are not implemented or known',
  scope_note: 'Keep the 250-person viewing limit separate from an application/draw rule, sell-out claim, actual crowd count, or player chance of entry. The blog says the prior-day lineup was announced after a run-through and some members expressed disappointment or happiness through tears, but names no performers. Do not assign the event to a named team/stage or claim a complete cast.',
});

write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
console.log(JSON.stringify({ batch: 'H245 research-only', sources_added: 1, claims_added: 1, group_events_added: 1, member_events_added: 0, member_years_added: 0, event: '2007-12-08 theater second anniversary and capacity-limited first day', access_odds_inferred: false, named_cast_inferred: false }, null, 2));
