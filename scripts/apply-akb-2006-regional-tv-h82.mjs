import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const dataDir = 'data/research/2026-10-25-akb-milestones';
const sourceId = 'AKB15-S315';
const claimId = 'AKB15-C507';
const eventId = 'akb-2006-regional-tv-story-vol1-regional-schedule';
const claim = {
  id: claimId,
  claim: 'Sony Music Online Japan的AKB48媒體安排頁列出特集節目「AKB48物語～今を生きる少女たち。36色の夢に向かって～」在2006年10月於九個地方台的預定時段：静岡放送10月22日25:50、東日本放送10月23日26:16、新潟放送10月24日25:40、広島テレビ10月25日25:46、千葉テレビ10月28日26:35、山陽放送10月28日26:10、福岡放送10月28日25:46、札幌テレビ10月29日25:50及テレビ埼玉10月29日21:30。原頁最初刊載／更新時間未知；頁面通用註記保留停播或改時可能，這些時段不證明完成播出、訊號接收或玩家收看。原文時刻含25:xx／26:xx，照原樣保存，不自行轉成次日日期。',
  source_ids: [sourceId],
  event_date: '2006-10-22/2006-10-29',
  known_since: null,
  date_precision: 'Official artist media page lists local broadcast slots; original posting/update date and completed airings are unknown. Preserve the printed 25:xx/26:xx schedule notation.',
  verification_status: 'verified_archived_official_media_page_lists_nine_regional_slots; no_independent_airing_or_reception_confirmation',
  scope: 'This is a region-specific schedule lead for a possible 2006 discovery route. The listed stations are not a complete national map. The entry does not name performers, prove the programme aired as scheduled, or establish that an individual player could receive the station. Research-only.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-10-22/2006-10-29',
  known_since: null,
  kind: 'regional_tv_special_program_schedule',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'archived_official_artist_media_page_lists_nine_regional_tv_slots; original_posting_time_and_completed_airings_unknown',
  actual_attendance: 'No broadcast completion ledger, reception proof or viewer record is available in this source. The row records the official media-page schedule only.',
  scope_note: 'The nine stations and their slot dates/times are only those listed on the Sony Music page, not a complete national coverage map. Preserve original 25:xx/26:xx notation and schedule-change caveat; no member cast is named.',
  playability: 'research_only; a possible local late-night television discovery route, not a confirmed broadcast, reception condition, player viewing or member-specific event',
};

const sources = read(`${dataDir}/sources.json`);
const page = sources.find((row) => row.id === sourceId);
if (!page) throw new Error(`H82 requires existing official source ${sourceId}`);
page.claims = [...new Set([...(page.claims ?? []), claimId])];
write(`${dataDir}/sources.json`, sources);

const claims = upsert(read(`${dataDir}/claims.json`), [claim]);
write(`${dataDir}/claims.json`, claims);
const events = upsert(read(`${dataDir}/events.json`), [event]);
write(`${dataDir}/events.json`, events);

const matrix = read('config/qa/history-interaction-matrix.json');
const row = {
  id: 'H82',
  title: '2006 regional television special schedule and possible local discovery route',
  year_range: '2006',
  claim_ids: [claimId],
  research_status: 'The existing Sony Music Online Japan artist page lists nine regional station slots for the 2006 special 「AKB48物語～今を生きる少女たち。36色の夢に向かって～」 from Oct. 22 to 29, including late-night times printed as 25:xx/26:xx. The page publication/update date and actual broadcasts are unknown. No member lineup is named; H82 adds no member-topic candidates.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Store the nine named station slots and printed dates/times as schedule evidence only. Keep the original 25:xx/26:xx notation and unknown posting/airing dates. Do not infer actual broadcast completion, television reception, a player’s household access or viewing, complete nationwide coverage, named performers, or a member-specific topic. The story use is an optional research design for local late-night TV discovery; no cost, attendance, trigger or fan conversion is guaranteed. Research-only.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    'docs/research/akb-2006-regional-tv-program-schedule.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only schedule lead. This batch adds no member events and no playable regional-media encounter.',
};
matrix.rows = upsert(matrix.rows, [row]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((entry) => entry.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((entry) => entry.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((entry) => entry.runtime_status === 'gap').length;
matrix.counts.reference_study_only = 1;
matrix.counts.fully_verified_contracts = matrix.rows.filter((entry) => entry.runtime_status === 'full').length;
write('config/qa/history-interaction-matrix.json', matrix);

console.log(JSON.stringify({ acceptance: 'H82', source_reused: sourceId, claims_added: 1, group_events_added: 1, member_events_added: 0, regional_slots: 9, matrix: matrix.counts }, null, 2));
