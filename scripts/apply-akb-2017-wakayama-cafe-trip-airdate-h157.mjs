import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, value, label) => {
  const old = rows.find((row) => row.id === value.id);
  if (old && JSON.stringify(old) !== JSON.stringify(value)) throw new Error(label + ' ' + value.id + ' exists with different contents');
  if (!old) rows.push(value);
};

const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const staged = read(chronology + '/staged-members.json');
const discoveries = read(pack + '/member-discoveries.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const matches = [...staged, ...discoveries].filter((row) => row.name_ja === '山本瑠香');
if (matches.length !== 1) throw new Error('Expected one canonical identity for 山本瑠香; found ' + matches.length);
const member = matches[0];

const sourceId = 'AKB15-S876';
const claimId = 'AKB15-C875';
const eventId = 'akb-2017-wakayama-cafe-trip-july-segment-post-attributed';
const topicGroup = 'akb_2017_wakayama_cafe_trip_july_episode';

const sourceRow = {
  id: sourceId,
  title: 'WACOCA保存的山本瑠香帳號貼文：電視和歌山《瑠香のCAFE TRIP》7月分延期後播出',
  url: 'https://www.wacoca.com/603733/',
  published_at: '2017-08-13',
  publication_date_status: 'The mirror page displays the attributed account post date as August 13, 2017; no original Instagram permalink or platform metadata was exposed.',
  retrieved_at: '2026-10-28',
  source_level: 'C_third_party_mirror_of_member_attributed_social_post_directly_opened',
  observed_via: 'The directly opened WACOCA page labels the post 「@山本瑠香」 and dates it 2017-08-13. Its reproduced text says the July monthly CAFE TRIP corner was delayed because of Wakayama high-school baseball coverage and aired on August 12; it describes a visit to a waffle shop in 岩出市 with the programme announcer and a Toyota Pet employee. WACOCA is a third-party mirror, not the original social platform or broadcaster archive; the original post URL and independent airing confirmation are unavailable in this pass.',
  content_sensitivity: 'attributed public programme-related social post paraphrased; no private details, audience reaction, or original images copied',
  rights_status: 'metadata_and_paraphrase_only; third-party mirror images not copied',
  claims: [claimId],
};

const officialSource = sources.find((row) => row.id === 'AKB15-S863');
if (!officialSource) throw new Error('H152 official Team 8 schedule source AKB15-S863 is missing');
if (!officialSource.claims.includes(claimId)) officialSource.claims.push(claimId);

const claimRow = {
  id: claimId,
  claim: '山本瑠香名義の投稿を保存したWACOCA頁（標示日期2017-08-13）稱，テレビ和歌山《瑠香のCAFE TRIP》7月分因和歌山高校野球轉播而延期，並於8月12日播出；頁面亦把這一段和岩出市一間華夫餅店的外景連結。WACOCA是第三方轉載頁，原始Instagram permalink及電視台獨立播後紀錄未取得，因此這是具名帳號所歸屬的延期／播出自述，不等同直接台方紀錄、節目逐字稿或玩家實際收看。',
  source_ids: ['AKB15-S863', sourceId],
  event_date: '2017-08-12',
  known_since: '2017-08-13',
  date_precision: 'The mirrored post is labelled August 13, 2017 and attributes the reported broadcast date to August 12. The original July schedule date, exact airtime, original social post URL, and independent station log remain unknown.',
  verification_status: 'official_notice_confirms_monthly_pretaped_corner_and_first_planned_date; third_party_mirror_of_member_attributed_post_reports_july_installment_delayed_by_high_school_baseball_and_aired_2017-08-12; broadcaster_confirmation_unknown',
  claim_type: 'TEAM8_WAKAYAMA_CAFE_TRIP_JULY_INSTALLMENT_ATTRIBUTED_POST',
  module: 'REGIONAL_MEDIA_EVENT',
  sensitivity: 'normal',
  rights_status: 'metadata_and_paraphrase_only',
  content_review_status: 'The initial April schedule is official pre-air evidence; the August post is a third-party mirror of an attributed public account post, not a direct broadcaster report or transcript.',
};

const memberRow = {
  id: 'akb15-member-h157-wakayama-cafe-trip-july-' + member.id.replace(/[^A-Za-z0-9-]/g, '-'),
  generation: null,
  cohort: 'チーム8',
  member_id: member.id,
  member_name_ja: '山本瑠香',
  event_date: '2017-08-12',
  known_since: '2017-08-13',
  kind: 'member_attributed_post_about_delayed_local_tv_cafe_corner',
  topic_group: topicGroup,
  related_event_id: eventId,
  source_ids: ['AKB15-S863', sourceId],
  claim_ids: [claimId],
  verification_status: 'A third-party mirror dated August 13 attributes the text to 山本瑠香 and reports an August 12 airing after a July delay; no original account URL or independent broadcaster confirmation was found. This is distinct from H152’s April first-installment viewer recollection.',
  content_sensitivity: 'public regional media work; paraphrased with attribution; no private motivation, personal fan contact, or audience consensus inferred',
  member_year_counted: true,
  research_target_tier: 'team8_attributed_regional_media_topic; no additional individual_highlight quota imposed',
  participation_role: '山本瑠香以Team 8和歌山代表身份參與月度咖啡探訪單元；官方公告只確認欄目安排，7月分延期與8月12日播出由第三方保存的具名帳號貼文自述。',
  playability: 'research_only; the source reports a local broadcast and a baseball-related delay, but station reception, exact airtime, original-post access, recording/replay, and player viewing are unknown; the player may follow baseball, wait, miss, or later hear about the cafe segment',
  date_precision: 'Event date is the August 12 broadcast date reported in a mirror dated August 13; the original planned July broadcast day is not stated.',
  scope_note: 'This is one July-installment topic distinct from the April first planned installment in H152. It records the attributed schedule disruption, not proof of a player’s reception, a verified television archive, or an extra personal highlight beyond the reported regional work.',
};

const eventRow = {
  id: eventId,
  generation: null,
  group_relation: '山本瑠香名義の公開投稿（由WACOCA轉載保存）回報，テレビ和歌山月度咖啡探訪欄目7月分受高校野球轉播影響延後，並稱於8月12日播出；官方Team 8公告只作欄目背景及首回預定日期。',
  member_ids: [member.id],
  member_names_ja: ['山本瑠香'],
  scheduled_member_ids: [],
  scheduled_member_names_ja: [],
  event_date: '2017-08-12',
  known_since: '2017-08-13',
  kind: 'team8_wakayama_local_tv_monthly_corner_airing_reported_by_member_attributed_post',
  source_ids: ['AKB15-S863', sourceId],
  claim_ids: [claimId],
  verification_status: 'The August 13 third-party mirror attributes the post to 山本瑠香 and reports that the July segment aired the previous day after a high-school baseball-related delay. The broadcaster’s own post-air record and the original social permalink are not available here.',
  actual_attendance: 'This is a reported television broadcast date, not proof that the player or any specific household watched.',
  playability: 'research_only; actual reception, exact airtime, original post access, recording/replay, and player exposure are unknown',
  scope_note: 'Link to the official March announcement for the monthly prerecorded segment and planned first installment, but keep it separate from this attributed August report and from H152’s April viewer recollection. The shift due to local high-school baseball can inform a later schedule-conflict encounter; do not claim viewer choice or reaction as fact.',
  related_event_ids: ['akb-2017-wakayama-cafe-trip-schedule', 'akb-2017-wakayama-cafe-trip-viewer-reported-20170415'],
};

const matrixRow = {
  id: 'H157',
  subject: '2017年テレビ和歌山《瑠香のCAFE TRIP》7月分の延期・播出自述',
  year_range: '2017',
  claim_ids: [claimId],
  claim_source: pack + '/claims.json',
  research_status: 'The official Team 8 notice supports the monthly prerecorded column and the planned April 15 first installment. A directly opened WACOCA mirror dated August 13 attributes a public post to 山本瑠香 and reports that the July segment was delayed by high-school baseball coverage and aired August 12. This is attributed secondary social evidence; no original permalink or broadcaster post-air page was found.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official April schedule separate from the July installment report. Label the August statement as a third-party mirror of a member-attributed public post, not direct TV Wakayama confirmation. One sourced candidate belongs to 山本瑠香 and is distinct from H152’s April viewer recollection; her 2017 member-year already exists, so do not increase the unique member-year count. Do not infer exact airtime, household reception, personal viewing, recording, replay, fan reaction, or an independent station result. All content remains research-only; runtime/save/replay and frozen 0.11 stay untouched.',
  evidence: [
    pack + '/sources.json#AKB15-S863',
    pack + '/sources.json#' + sourceId,
    pack + '/claims.json#' + claimId,
    pack + '/events.json#' + eventId,
    pack + '/member-events.json#' + memberRow.id,
    'docs/research/akb-2017-wakayama-cafe-trip-airdate-h157.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only regional media item. A member-attributed post mirror reports the delayed broadcast, but broadcaster confirmation and household exposure remain unknown.',
};

addExact(sources, sourceRow, 'source');
addExact(claims, claimRow, 'claim');
addExact(events, eventRow, 'group event');
addExact(memberEvents, memberRow, 'member event');
const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix && JSON.stringify(oldMatrix) !== JSON.stringify(matrixRow)) throw new Error('H157 exists with different contents');
if (!oldMatrix) {
  matrix.rows.push(matrixRow);
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
}

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h157-apply-summary.json', {
  batch: 'H157',
  source_added: sourceId,
  source_claim_link_updated: 'AKB15-S863',
  claim_added: claimId,
  group_event_added: eventId,
  member_event_added: memberRow.id,
  member_years_added: null,
  member_year_delta: 'pending coverage rebuild',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_rows: memberEvents.length,
  matrix_rows: matrix.counts.rows,
  matrix_checks: matrix.counts.checks,
  research_only: true,
  runtime_changed: false,
});
console.log(JSON.stringify({ batch: 'H157', sources: sources.length, claims: claims.length, group_events: events.length, member_event_rows: memberEvents.length, matrix: matrix.counts }));
