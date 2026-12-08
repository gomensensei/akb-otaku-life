import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// H514 is a reconciliation batch. The same official notice, fan archive entry,
// and Aug 27 route already exist under canonical IDs from earlier research.
// Merge the fresh source access and planned full names into those records;
// never create a second event or duplicate source/claim IDs.
const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, data) => writeFileSync(resolve(root, path), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
const findById = (rows, id) => rows.find((row) => row.id === id);
const unique = (items) => [...new Set(items)];

const official = findById(sources, 'AKB15-S1314');
const fanArchive = findById(sources, 'AKB15-S1315');
const canonicalClaim = findById(claims, 'AKB15-C1325');
const canonicalEvent = findById(events, 'akb-2006-odaiba-bouken-oh-team-a-august-27-announcement-and-route');
const duplicateEvent = findById(events, 'akb-2006-odaiba-bouken-oh-august-27-team-change');
const duplicateClaim = findById(claims, 'AKB15-C2200');
const duplicateOfficial = findById(sources, 'AKB15-S2080');
const duplicateFan = findById(sources, 'AKB15-S2081');
if (!official || !fanArchive || !canonicalClaim || !canonicalEvent) throw new Error('H514 canonical Aug 27 Odaiba records are missing');
const plannedRefs = duplicateEvent?.planned_member_refs ?? canonicalEvent.planned_member_refs;
if (!Array.isArray(plannedRefs) || plannedRefs.length !== 8) throw new Error('Expected eight sourced planned-only members before deduplication');

official.title = 'AKB48 Official Blog：明日のお台場（翌日Team／時間／手のひらサイン会変更）';
official.retrieved_at = '2026-11-19';
official.retrieval_status = 'Official post directly opened again on 2026-11-19; its exact URL and notice were already indexed as AKB15-S1314 in the August Odaiba research.';
official.source_level = 'A_official_primary_page_directly_opened';
official.observed_via = 'Directly reopened the official AKB48 blog entry. It changes the next day’s Odaiba event from Team K to Team A, shifts the stage start from 14:00 to 14:30, moves the planned hand-signing event from 15:00 to 16:00, lists 高橋みなみ、前田敦子、中西里菜、峯岸みなみ、板野友美、大島麻衣、小嶋陽菜、篠田麻里子, and apologizes for a change made the previous day. The body gives “tomorrow” rather than a publication timestamp. It does not state the reason for the changes or confirm the event’s as-run outcome.';

fanArchive.title = '〜the other side of finder〜：2006-08-26お台場出演Team変更日誌（分類頁直接開啟）';
fanArchive.url = 'https://vell.hatenadiary.org/archive/category/AKB48';
fanArchive.retrieved_at = '2026-11-19';
fanArchive.retrieval_status = 'The original archive returned cache miss as a dated-page fetch; the author’s category archive was directly opened on 2026-11-19.';
fanArchive.source_level = 'D_contemporaneous_personal_blog_archive_excerpt_directly_opened';
fanArchive.observed_via = 'The directly opened AKB48 category archive shows a 2006-08-26 entry saying the August 27 and August 30 Odaiba appearances changed from Team K to Team A and listing eight surnames. The August 27 change aligns with the official “tomorrow” notice. The official page accessed confirms only the next-day event; the archive’s separate August 30 statement remains uncorroborated. This is not evidence that the author attended either date or that the announced members appeared as scheduled.';
fanArchive.prior_indexed_archive_url = 'https://vell.hatenadiary.org/archive/2006/08';

canonicalClaim.claim = 'AKB48 Official Blog「明日のお台場」直接公告翌日のお台場冒険王活動由Team K改為Team A，舞台開始時間由14:00改為14:30，手のひらサイン会由15:00改為16:00，列出高橋みなみ、前田敦子、中西里菜、峯岸みなみ、板野友美、大島麻衣、小嶋陽菜、篠田麻里子八名預定出演者，並為前一日變更致歉。公告無可見刊登timestamp；同期8月26日分類頁提及8月27日及30日兩場更改，另有一位觀眾記下8月27日由劇場前往お台場的行程。8月30日變動未獲該官方公告確認；沒有來源證明八人實際出演、簽名會完成或玩家可入場。';
canonicalClaim.source_ids = unique([...canonicalClaim.source_ids, 'AKB15-S1314', 'AKB15-S1315', 'AKB15-S1316']);
canonicalClaim.verification_status = 'Official schedule-change post directly reopened; contemporaneous archive and one attendee route support August 27 date mapping. Planned eight are not as-run attendance; August 30 remains fan-reported only.';
canonicalClaim.content_review_status = 'Full names are transcribed from the official announcement and linked to canonical identities only as planned references. Keep exact notice timing, cause, as-run cast, hand-signing completion and access eligibility unknown.';

canonicalEvent.title = '前日更改：お台場冒険王 Team K→Team A、開演及サイン会時間調整；一位觀眾劇場轉場路線';
canonicalEvent.announced_surnames_ja = ['高橋', '前田', '中西', '峯岸', '板野', '大島', '小嶋', '篠田'];
canonicalEvent.planned_members_ja = ['高橋みなみ', '前田敦子', '中西里菜', '峯岸みなみ', '板野友美', '大島麻衣', '小嶋陽菜', '篠田麻里子'];
canonicalEvent.planned_member_refs = plannedRefs.map((ref) => ({ ...ref, participation_status: 'announced_planned_only_not_as_run_attendance' }));
canonicalEvent.official_schedule = {
  date: '2006-08-27',
  previously_planned_team: 'Team K',
  revised_team: 'Team A',
  previously_announced_stage_start: '14:00',
  revised_stage_start: '14:30',
  previously_announced_hand_signing_start: '15:00',
  revised_hand_signing_start: '16:00',
  schedule_notice: 'Official post says this is a previous-day change; exact publication timestamp is unavailable.',
};
canonicalEvent.source_ids = unique([...canonicalEvent.source_ids, 'AKB15-S1314', 'AKB15-S1315', 'AKB15-S1316', 'AKB15-S1303']);
canonicalEvent.claim_ids = unique([...canonicalEvent.claim_ids, 'AKB15-C1325', 'AKB15-C1326', 'AKB15-C1327']);
canonicalEvent.member_ids = [];
canonicalEvent.member_names_ja = [];
canonicalEvent.actual_attendance = 'One archive author reports an 11:00 Team A theater performance followed by travel to Odaiba, arriving around 13:40 and moving toward the stage after 14:20. This establishes one attendee route only; no source confirms the announced cast as-run.';
canonicalEvent.verification_status = 'Official schedule change and eight planned names directly confirmed; the dated fan archive and one August 27 attendee route support the date. Actual attendee archive does not list the cast; no general entry rule established.';
canonicalEvent.scope_note = 'Keep the eight full names as planned-only canonical references. One attendee account is not a typical route or guarantee. The fan archive also reports an August 30 change, but no official notice for that date is established.';

for (const id of ['AKB15-S2080', 'AKB15-S2081']) {
  const index = sources.findIndex((row) => row.id === id);
  if (index !== -1) sources.splice(index, 1);
}
for (const id of ['AKB15-C2200']) {
  const index = claims.findIndex((row) => row.id === id);
  if (index !== -1) claims.splice(index, 1);
}
for (const id of ['akb-2006-odaiba-bouken-oh-august-27-team-change']) {
  const index = events.findIndex((row) => row.id === id);
  if (index !== -1) events.splice(index, 1);
}
const series = findById(events, 'akb-2006-odaiba-bouken-oh-summer-schedule');
if (series) {
  series.related_event_ids = unique([...(series.related_event_ids ?? []).filter((id) => id !== 'akb-2006-odaiba-bouken-oh-august-27-team-change'), canonicalEvent.id]);
}
matrix.rows = matrix.rows.filter((row) => row.id !== 'H514');
const existingMatrixEntry = findById(matrix.rows, 'H286');
if (!existingMatrixEntry) throw new Error('H286 existing Odaiba matrix row is missing');
existingMatrixEntry.research_status = `${existingMatrixEntry.research_status} H514 reopened the official post and category archive and merged those observations into the existing canonical source, claim, and Aug 27 event; duplicate H514 source/claim/event/matrix rows were removed.`;
existingMatrixEntry.evidence = unique([...(existingMatrixEntry.evidence ?? []),
  `${sourcePath}#AKB15-S1314`,
  `${sourcePath}#AKB15-S1315`,
  `${claimPath}#AKB15-C1325`,
  `${eventPath}#${canonicalEvent.id}`,
  'docs/research/akb-2006-odaiba-august-27-day-before-schedule-change-h514.md',
]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.latest_research_batch = 'H514';
summary.latest_research_batch_runtime_changed = false;
Object.assign(summary, {
  h514_sources_added: 0,
  h514_sources_merged: 2,
  h514_duplicate_source_records_removed: 2,
  h514_claims_added: 0,
  h514_claims_updated: 1,
  h514_group_events_added: 0,
  h514_group_events_updated: 1,
  h514_duplicate_group_event_rows_removed: 1,
  h514_matrix_rows_added: 0,
  h514_existing_matrix_rows_updated: 1,
  h514_duplicate_matrix_rows_removed: 1,
  h514_member_event_candidates_added: 0,
  h514_identities_added: 0,
  h514_member_years_added: 0,
  h514_date_presence_facts_added: 0,
  h514_runtime_changed: false,
  h514_validated: false,
  h514_validation_passed: null,
  h514_validation_failed: null,
  h514_validation_scope: 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough',
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
});
summary.latest_research_validation_check = 'H514 merges a directly reopened schedule notice into the existing Aug 27 Odaiba event without duplicate rows';

write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
write(matrixPath, matrix);
write(summaryPath, summary);
console.log(JSON.stringify({
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  canonical_event: canonicalEvent.id,
  planned_member_count: canonicalEvent.planned_member_refs.length,
  h514_matrix_rows_added: 0,
  reconciled_matrix_row: existingMatrixEntry.id,
}, null, 2));
