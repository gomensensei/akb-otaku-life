import { copyFileSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'config/qa/history-interaction-matrix.json',
  'output/r15-summary.json',
];
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H380-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of files) {
  const backup = resolve(backupDir, file.replaceAll('/', '__'));
  if (!existsSync(backup)) copyFileSync(resolve(root, file), backup);
}

const [sources, claims, events, matrix, summary] = files.map((file) => JSON.parse(read(file)));
const source = sources.find((row) => row.id === 'AKB15-S1508');
const claim = claims.find((row) => row.id === 'AKB15-C1537');
const event = events.find((row) => row.id === 'akb-2008-akb059-viewer-cooperation-theatre-filming-schedule');
const oldMatrix = matrix.rows.find((row) => row.id === 'H379');
need(source?.retrieval_status.includes('search_result_only'), 'Expected original H379 search-index source state.');
need(claim?.verification_status.includes('provisional_search_index_excerpt_only'), 'Expected original H379 provisional claim state.');
need(event && oldMatrix && !matrix.rows.some((row) => row.id === 'H380'), 'Expected H379 and no existing H380 row.');

source.title = 'AKB48 Official Blog：『ＡＫＢ０じ５９ふん！』番組協力のお願い（原文直讀）';
source.published_at = '2008-07-27T21:11:52';
source.publication_date_status = 'The directly opened article displays 2008-07-27 21:11:52; the page does not explicitly label the timezone.';
source.source_level = 'A_official_group_blog_post_directly_opened';
source.observed_via = 'Directly opened the official article page in the browser UI on 2026-11-16. The article title, displayed timestamp, filming date, capacity, free entry, application window, result notice deadline, check-in and ID requirements, and programme performance schedule were read on the source page. Earlier fetch attempts had returned cache miss; this successful direct read supersedes the earlier search-index-only access state.';
source.content_sensitivity = 'public_official_event_application_notice';
source.claims = ['AKB15-C1537'];
source.retrieval_status = 'directly_opened_official_article_in_browser_ui_2026-11-16_after_prior_cache_miss';

claim.claim = 'AKB48 Official Blog於頁面顯示時間2008-07-27 21:11:52發布的《ＡＫＢ０じ５９ふん！》番組協力公告，寫明7月30日預定在AKB48劇場收錄，最多230名粉絲可免費參加；電郵申請窗為7月28日0:00至7月29日12:00，並稱於7月29日17:00前以電郵通知結果。公告列出當日劇場受付與本人身份確認、11:45於劇場咖啡空間集合、13:00–13:45節目用公演及14:00收錄結束預定。這些是官方公告中的預定安排，不證明收錄完成、實際申請／抽選結果或到場名單。';
claim.source_ids = ['AKB15-S1508'];
claim.event_date = '2008-07-30';
claim.date_precision = 'The official article directly states the scheduled filming date, application window, and programme schedule. The displayed article timestamp is 2008-07-27 21:11:52; timezone is not explicit.';
claim.verification_status = 'direct_official_primary_source_read; announcement_schedule_verified; completion_and_participants_unknown';
claim.claim_type = 'OFFICIAL_VIEWER_FILMING_COOPERATION_SCHEDULE';
claim.content_sensitivity = 'public_application_schedule_directly_read';
claim.scope = 'The official notice supports only the announced planned schedule and stated conditions. 230 is a capacity limit, not an applicant count; no application count, selection algorithm or odds, winner/attendance list, participant count, actual completion record, programme edit or named member cast is established.';
claim.content_review_status = 'Primary announcement directly read. Keep the planned activity separate from proof of completion, individual attendance, game-player exposure, or member presence.';

event.claim_ids = ['AKB15-C1536', 'AKB15-C1537'];
event.verification_status = 'The 2008-07-27 official AKB48 blog article was directly read and confirms its 2008-07-30 planned theatre filming, stated 230-person capacity, free participation, email application/result-notice window, identity check, and daytime schedule. No post-event completion record, applicant denominator, participant list, or member cast was retrieved.';
event.actual_attendance = 'Unknown. The official post announces a maximum capacity of 230 and a planned activity; it does not report applicant count, selections, attendees, or whether filming was completed.';
event.scope_note = 'This is an officially announced programme-filming cooperation opportunity, not a regular theatre ticket lottery. Preserve the notice as a schedule; do not infer selection probability, completed filming, participant identity, age eligibility, or member cast. The publication page displays 2008-07-27 21:11:52 without an explicit timezone label.';

oldMatrix.subject = '《AKB0じ59ふん!》劇場收錄觀眾協力招募：官方公告及預定日程';
oldMatrix.year_range = 'Official post displayed timestamp 2008-07-27 21:11:52; planned filming 2008-07-30; application window 2008-07-28 00:00–2008-07-29 12:00 (timezone not stated on the page)';
oldMatrix.research_status = 'The official article was directly opened on 2026-11-16 and confirms the announced conditions and schedule. This verifies a planned invitation, not actual filming, applications, selection outcomes, or attendance. No independent post-event record or selected roster has been retrieved.';
oldMatrix.acceptance_contract = 'Keep the directly verified announcement separate from unknown outcomes. Do not convert the 230-person capacity into an applicant count or selection probability; applicant count, selection algorithm, winners, actual attendance and completion are unknown. No participant/member cast list is available, so do not create member candidates. Authored story choices may consider notice discovery, submission before the stated deadline, available time, travel to Akihabara, ID readiness, waiting or opting out, but remain research-only until runtime integration. No runtime, save/replay, membership interval or date-evidence changes.';
oldMatrix.note = 'H379 originally entered the official title and schedule from a search-index excerpt; H380 directly retrieved the official source and promoted the notice details to verified planned conditions. The event outcome remains unknown. No member candidates, member-years, identities, date-presence facts, or date-evidence facts were added.';

const h380 = {
  id: 'H380',
  subject: '2008年《AKB0じ59ふん!》觀眾協力公告：原文直讀與預定日程核實',
  year_range: 'Official post displayed timestamp 2008-07-27 21:11:52; planned filming 2008-07-30',
  claim_ids: ['AKB15-C1537'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'The primary AKB48 Official Blog post was directly read in the browser UI. It confirms the announced capacity and planned application/check-in/filming schedule; no independent completion record, participant list, application count, selection method or member cast was found.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Verify the official announcement and its stated schedule only. Treat 230 as a capacity cap, not an applicant denominator; do not calculate odds or infer winners, actual attendance, completed filming or member presence. Keep all player choices and exposure research-only. No runtime, save/replay, member-year, identity, presence or date-evidence change.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1508',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1537',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2008-akb059-viewer-cooperation-theatre-filming-schedule',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H380 refines an existing source and event; adds 0 sources, 0 member records, 0 new group event rows and 1 evidence-review matrix row. Research-only; no runtime change.',
};
matrix.rows.push(h380); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H380'; summary.latest_research_batch = 'H380'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 0; summary.latest_batch_claims_added = 0; summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 1; summary.latest_batch_member_event_rows = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0; summary.latest_batch_identity_records_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_member_names = []; summary.latest_batch_member_year_pairs = []; summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_topic_counts = {};
summary.latest_research_batch_counts = { sources: 0, claims: 0, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0,
  member_years_added: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_batch_source_note = 'S1508 was directly opened in the browser UI on 2026-11-16 after earlier cache-miss attempts. The official post confirms the 2008-07-30 planned AKB0じ59ふん! theatre filming cooperation schedule and stated application/check-in terms; completion, applicant count, selections, attendees, and member cast remain unknown.';
summary.h380_sources_added = 0; summary.h380_claims_added = 0; summary.h380_group_events_added = 0; summary.h380_group_events_updated = 1;
summary.h380_member_event_candidates_added = 0; summary.h380_member_years_added = 0; summary.h380_date_presence_facts_added = 0;
summary.h380_date_evidence_facts_added = 0; summary.h380_runtime_changes = 0; summary.h380_matrix_rows_added = 1;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = null; summary.research_validation_failed = null;

write(files[0], `${JSON.stringify(sources, null, 2)}\n`);
write(files[1], `${JSON.stringify(claims, null, 2)}\n`);
write(files[2], `${JSON.stringify(events, null, 2)}\n`);
write(files[3], `${JSON.stringify(matrix, null, 2)}\n`);
write(files[4], `${JSON.stringify(summary, null, 2)}\n`);

console.log('H380 official-post evidence applied; direct notice verified, outcome unknown. Backups stored under output/r15/backups/H380-2026-11-16.');
