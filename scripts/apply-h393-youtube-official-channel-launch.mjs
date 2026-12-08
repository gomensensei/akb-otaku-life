import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  members: `${base}member-events.json`, summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H393-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H393 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.members));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H392' && sources.length === 1535 && claims.length === 1568
  && events.length === 1153 && memberEvents.length === 4176
  && matrix.counts.rows === 380 && matrix.counts.checks === 379 && matrix.counts.gap === 362
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null,
  'Expected the validated H392 baseline before H393.');

const sourceIds = ['AKB15-S1538', 'AKB15-S1539'];
const claimIds = ['AKB15-C1569', 'AKB15-C1570'];
const eventId = 'akb-2010-youtube-official-channel-launch-and-back-catalog';
const sourceUrls = [
  'https://www.akb48.co.jp/news/detailpage/5376',
  'https://internet.watch.impress.co.jp/docs/news/392999.html',
];
need(!sources.some((row) => sourceIds.includes(row.id) || sourceUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => row.id === eventId)
  && !matrix.rows.some((row) => row.id === 'H393'),
  'An H393 source, claim, event, or matrix row is already present; inspect before reusing.');

sources.push({
  id: sourceIds[0], title: 'AKB48公式ニュース：YouTube「AKB48公式チャンネル！」配信開始',
  url: sourceUrls[0], published_at: '2010-09-10',
  publication_date_status: 'The official AKB48 page displays 2010-09-10.',
  retrieved_at: '2026-11-16', source_level: 'A_contemporaneous_official_announcement_directly_opened',
  observed_via: 'Directly opened the official 2010-09-10 AKB48 announcement. It says an official YouTube channel was launched for domestic and Asian fans, describes its aspiration of worldwide official distribution, names high-quality PVs including 「大声ダイヤモンド」「涙サプライズ！」「RIVER」「ポニーテールとシュシュ」, and says album/DVD bonus footage and original member content would be published sequentially. It notes channel subscription was free for email update notices; that statement is not an explicit video-viewing tariff or proof of access in every location.',
  content_sensitivity: 'public_official_video_distribution_and_media_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_official_announcement',
});
sources.push({
  id: sourceIds[1], title: 'INTERNET Watch同期報道：AKB48 YouTube公式チャンネルと初期公開動画',
  url: sourceUrls[1], published_at: '2010-09-10T18:50:00+09:00',
  publication_date_status: 'The article displays 2010-09-10 18:50.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_named_technology_press_report_directly_opened',
  observed_via: 'Directly opened the contemporaneous INTERNET Watch report. It reports the 2010-09-10 YouTube official-channel announcement and says 16 promotional videos were then published; it describes later bonus footage and original content as future plans. It reproduces several welcoming user comments, but those comments are not a representative audience survey.',
  content_sensitivity: 'public_media_distribution_and_limited_online_comment_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1]],
  retrieval_status: 'directly_opened_contemporaneous_press_report',
});

claims.push({
  id: claimIds[0],
  claim: 'AKB48官方於2010-09-10宣布開設YouTube「AKB48公式チャンネル！」，表示目標是向日本、亞洲及世界各地官方發布團體影片，並列出「大声ダイヤモンド」「涙サプライズ！」「RIVER」「ポニーテールとシュシュ」等PV，以及將陸續公開DVD特典與原創成員內容。公告只說免費訂閱可接收更新電郵，不等於所有影片或各地串流都已驗證免費、可接收或成功觀看。',
  source_ids: [sourceIds[0]], event_date: '2010-09-10', known_since: '2010-09-10',
  date_precision: 'Exact official announcement date; individual upload times and each video’s territorial availability are not established here.',
  verification_status: 'direct_contemporaneous_official_channel_launch_and_catalogue_announcement;_actual_regional_access_unknown',
  valid_from: null, valid_to: null, claim_type: 'AKB48_OFFICIAL_YOUTUBE_CHANNEL_LAUNCH_AND_CATALOGUE',
  module: 'AKB48_DIGITAL_MEDIA_ACCESS_AND_LATE_ENTRY', sensitivity: 'normal',
  content_sensitivity: 'official_public_video_catalogue_and_distribution_intent',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'This confirms the official channel announcement, named catalogue examples and worldwide-distribution intention. It does not establish actual availability in every country, platform/device/network access, age restrictions, video-viewing fees, exact upload times, individual views or conversion of viewers into fans.',
  content_review_status: 'A fictional player may notice an official video through a friend, search, news or a shared device if their region, device, connection and interest allow it; those personal routes are game assumptions, not sourced population patterns. The player may watch a previously known song, discover an older release years later, defer because of access or never become a fan. Free channel subscription for email updates must not be misrepresented as proof that video viewing has no costs or limits.',
});
claims.push({
  id: claimIds[1],
  claim: 'INTERNET Watch於2010-09-10 18:50報道AKB48 YouTube官方頻道開設，稱當時已有16條宣傳影片公開，並把DVD特典影片及原創內容列為後續計劃。報道引用若干歓迎留言只代表頁面所見留言，不是觀眾調查或粉絲整體反應。',
  source_ids: [sourceIds[1]], event_date: '2010-09-10', known_since: '2010-09-10',
  date_precision: 'Exact dated article and reported launch day; the 16-video count is as reported at publication, not a durable or later catalogue total.',
  verification_status: 'contemporaneous_technology_press_confirms_reported_initial_video_count;_comments_are_nonrepresentative',
  valid_from: null, valid_to: null, claim_type: 'CONTEMPORANEOUS_YOUTUBE_CHANNEL_VIDEO_COUNT',
  module: 'AKB48_DIGITAL_MEDIA_ACCESS_AND_FAN_RECEPTION', sensitivity: 'normal',
  content_sensitivity: 'reported_online_catalogue_count_and_public_comment_excerpt_metadata',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Sixteen is the technology outlet’s reported count on 2010-09-10, not an independently archived or long-term total. Welcoming comments are selected examples and cannot measure regional reception or the proportion of viewers who became fans.',
  content_review_status: 'Keep view counts, comment selection and fan conversion separate. No named individual member is added from the promotional-video list because this batch does not establish individual video cast or a dated personal activity.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2010-09-10', event_end_date: null, known_since: '2010-09-10',
  kind: 'akb48_official_youtube_channel_launch_and_back_catalog',
  source_ids: sourceIds, claim_ids: claimIds,
  verification_status: 'The official announcement states the channel launched on 2010-09-10 and names earlier PVs in the announced catalogue; contemporaneous INTERNET Watch reports 16 promotion videos were available at publication. Future bonus/original uploads and individual/regional access are not established.',
  actual_attendance: 'No physical attendance is relevant. The platform announcement and contemporaneous report establish an online channel and an initial promotional-video catalogue; they do not prove any specific person, location or player accessed it.',
  playability: 'research_only; a fictional fan who already knew one song can encounter its official PV online, while a later entrant can discover earlier songs after the broadcast year. Device, connection, time, territorial streaming and interest are access gates or game assumptions; no view is guaranteed and viewing does not imply fandom.',
  scope_note: 'A group-level digital-distribution milestone with no member cast or date-specific individual work roster in these sources. Keep “free channel subscription for email updates” separate from video viewing costs/access. Treat the 16 videos as a contemporaneous reported count, worldwide distribution as official intent, and example user comments as nonrepresentative.',
  announced_catalogue_examples: ['大声ダイヤモンド', '涙サプライズ！', 'RIVER', 'ポニーテールとシュシュ'],
  initial_video_count_reported: { count: 16, date: '2010-09-10', source_id: sourceIds[1], metric_status: 'contemporaneous_outlet_report_at_publication_only' },
  planned_future_content: ['album/DVD bonus footage', 'original member content'],
  access_unknowns: ['country-by-country stream availability', 'viewer device and connection', 'video viewing charges or restrictions', 'individual views', 'viewer-to-fan conversion'],
});

const matrixRow = {
  id: 'H393', subject: 'YouTube「AKB48公式チャンネル！」開設：過去曲PVへの後來接觸路線',
  year_range: '2010-09-10 official channel announcement and contemporaneously reported initial catalogue; individual uploads and regional availability not fully enumerated.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'The official AKB48 announcement dates the channel launch to 2010-09-10, names catalogue examples from several prior years and states an intention for worldwide official distribution. INTERNET Watch reports 16 promotion videos at publication and characterizes bonus footage/original content as future plans. Actual reception by region, specific viewers and later uploads remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep this as one group-level digital-access milestone with no individual member attendance/topic rows. Distinguish official distribution intent, initial catalogue examples, the contemporaneous reported 16-video count, planned future content, free email-update subscription, and actual streaming access. A fictional player may encounter older songs if device, connection, region, available time and interest permit, or may defer/skip/remain a non-fan; no player viewing, geographic reach, free video access, or fan conversion is guaranteed. Research-only; no runtime, save/replay or frozen-v0.11 changes.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`),
    ...claimIds.map((id) => `${base}claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H393 adds two sources, two claims, one group-only online distribution event and one runtime-gap matrix row. No named cast, identities, member-year topic or exact-date member presence is inferred.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 2; summary.claims += 2; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts, partial_mechanism: matrix.counts.partial_mechanism,
  gap: matrix.counts.gap, reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H393'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_research_batch_note = 'H393 adds the 2010-09-10 official YouTube channel launch as a group-level digital-access milestone. The official page names older PVs and states worldwide-distribution intent; a contemporaneous report says 16 promotional videos were live. Regional playback, individual viewers and fan conversion remain unknown.';
summary.latest_batch = summary.latest_research_batch_note; summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_identities_added = 0; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 0, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.latest_batch_source_note = 'S1538 is the directly opened 2010-09-10 AKB48 announcement, including official catalogue examples and worldwide distribution intent. S1539 is INTERNET Watch’s same-day report of 16 promotion videos then online. The source’s comment examples are not a representative fan survey.';
summary.latest_batch_note = 'Group-only online distribution event. No member cast, viewer identity, regional playback, or conversion to fandom is inferred.';
summary.latest_batch_member_names = []; summary.latest_batch_member_year_pairs = [];
summary.latest_batch_member_event_rows = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = {}; summary.latest_batch_new_member_year_names = [];
summary.latest_batch_new_member_years = 0; summary.latest_batch_member_event_rows_promoted = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_existing_group_events_enriched = 0;
summary.latest_batch_existing_group_events_linked = 0; summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_duplicate_member_rows_removed = 0; summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0; summary.latest_batch_runtime_changes = 0;
summary.h393_sources_added = 2; summary.h393_claims_added = 2; summary.h393_group_events_added = 1;
summary.h393_member_event_candidates_added = 0; summary.h393_member_years_added = 0;
summary.h393_date_presence_facts_added = 0; summary.h393_date_evidence_facts_added = 0;
summary.h393_runtime_changed = false; summary.h393_matrix_rows_added = 1;

for (const batch of ['H392']) {
  const oldExact = "historyMatrix.counts.rows===380&&historyMatrix.counts.checks===379&&historyMatrix.counts.gap===362&&sources.length===1535&&claims.length===1568&&groupEvents.length===1153&&memberEvents.length===4176&&researchSummary.latest_research_batch==='H392'";
  if (validator.includes(oldExact)) validator = validator.replace(oldExact,
    "historyMatrix.counts.rows>=380&&historyMatrix.counts.checks>=379&&historyMatrix.counts.gap>=362&&sources.length>=1535&&claims.length>=1568&&groupEvents.length>=1153&&memberEvents.length>=4176&&['H392','H393'].includes(researchSummary.latest_research_batch)");
  need(!validator.includes(oldExact), `${batch} exact-total assertions must be made cumulative before adding H393.`);
}
need(validator.includes('memberRosterRegister.counts.member_date_evidence_facts===2712'), 'Cannot locate H392 date-total assertion to make cumulative.');
validator = validator.replace('memberRosterRegister.counts.member_date_evidence_facts===2712', 'memberRosterRegister.counts.member_date_evidence_facts>=2712');
validator = validator.replace(/\[((?:'H\d+',)*'H\d+'),'H392'\]\.includes\(researchSummary\.latest_research_batch\)/g,
  "[$1,'H392','H393'].includes(researchSummary.latest_research_batch)");
const h393Check = `check('H393 distinguishes official YouTube distribution intent, initial catalogue reporting, and actual fan access',()=>{
  const ids=['AKB15-S1538','AKB15-S1539'], claimIds=['AKB15-C1569','AKB15-C1570'];
  const event=groupEvents.find(x=>x.id==='akb-2010-youtube-official-channel-launch-and-back-catalog'), row=historyMatrix.rows.find(x=>x.id==='H393');
  requireValue(ids.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H393 must retain official launch and contemporaneous technical reporting sources.');
  requireValue(sources.find(x=>x.id===ids[0])?.published_at==='2010-09-10'&&claims.find(x=>x.id===claimIds[0])?.claim.includes('大声ダイヤモンド')&&claims.find(x=>x.id===claimIds[0])?.scope.includes('every country'),'H393 must preserve the dated official catalogue examples and bound worldwide access.');
  requireValue(event?.event_date==='2010-09-10'&&event?.initial_video_count_reported.count===16&&event?.access_unknowns.includes('country-by-country stream availability'),'H393 must limit the 16-video count to the contemporary report and preserve regional unknowns.');
  requireValue(event?.member_ids.length===0&&memberEvents.length===4176&&!memberEvents.some(x=>x.source_ids?.some(id=>ids.includes(id))),'H393 must remain group-only because these sources supply no dated member cast.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===381&&historyMatrix.counts.checks===380&&historyMatrix.counts.gap===363&&sources.length===1537&&claims.length===1570&&groupEvents.length===1154&&researchSummary.latest_research_batch==='H393'&&researchSummary.latest_batch_runtime_changed===false,'H393 totals must reconcile as research-only with no runtime change.');
  requireValue(matrixCountsAreCoherent&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.unique_member_identity_records===421,'H393 must preserve canonical-member counts and coherent matrix aggregates.');
});
`;
need(!validator.includes("check('H393 distinguishes official YouTube"), 'H393 validator case already exists.');
const h392Marker = "check('H392 keeps the first musical, announced W-cast access";
need(validator.includes(h392Marker), 'Cannot locate H392 validator insertion point.');
validator = validator.replace(h392Marker, `${h393Check}\n${h392Marker}`);

write(files.sources, sources); write(files.claims, claims); write(files.events, events);
write(files.members, memberEvents); write(files.summary, summary); write(files.matrix, matrix);
writeFileSync(resolve(root, files.validator), validator, 'utf8');
console.log(JSON.stringify({ batch: 'H393', sourcesAdded: 2, claimsAdded: 2, groupEventsAdded: 1,
  memberCandidatesAdded: 0, memberYearsAdded: 0, dateFactsAdded: 0, matrix: matrix.counts,
  runtimeChanged: false, backupDir }, null, 2));
