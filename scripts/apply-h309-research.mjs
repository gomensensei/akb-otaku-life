import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`,
  claims: `${base}/claims.json`,
  events: `${base}/events.json`,
  members: `${base}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md',
};
const read = (name) => JSON.parse(readFileSync(resolve(root, name), 'utf8'));
const write = (name, value) => writeFileSync(resolve(root, name), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const members = read(paths.members);
const matrix = read(paths.matrix);
const coverage = read(paths.coverage);
const summary = read(paths.summary);
const validation = read(paths.validation);
const expected = { sources: 1350, claims: 1362, events: 1065, members: 3944, rows: 297, checks: 296, gap: 280, validation: 310 };
if (
  sources.length !== expected.sources || claims.length !== expected.claims || events.length !== expected.events ||
  members.length !== expected.members || matrix.counts.rows !== expected.rows || matrix.counts.checks !== expected.checks ||
  matrix.counts.gap !== expected.gap || coverage.counts.source_member_event_candidate_rows !== expected.members ||
  coverage.counts.verified_member_year_denominator !== null || validation.passed !== expected.validation || validation.failed !== 0
) throw new Error('H308 baseline changed or not validated; refusing H309 apply.');
if (summary.verified_member_year_denominator !== null) throw new Error('Member-year denominator must remain unknown.');

const sourceId = 'AKB15-S1352';
const claimId = 'AKB15-C1363';
const eventId = 'akb-2009-03-08-bomber-e-studio-recording-shinoda-mc-lottery';
const memberRowId = 'akb15-member-h309-bomber-e-shinoda-20090308';
const url = 'https://wmg.jp/tsuru/news/12717';
if (sources.some((row) => row.id === sourceId || row.url === url) || claims.some((row) => row.id === claimId) ||
  events.some((row) => row.id === eventId) || members.some((row) => row.id === memberRowId) || matrix.rows.some((row) => row.id === 'H309')) {
  throw new Error('H309 already exists; refusing duplicate apply.');
}

const backup = resolve(root, 'output/r15/backups/h309-before-apply');
mkdirSync(backup, { recursive: false });
for (const name of Object.values(paths)) {
  const from = resolve(root, name);
  const to = resolve(backup, name);
  mkdirSync(resolve(to, '..'), { recursive: true });
  if (existsSync(to)) throw new Error(`Backup already exists: ${to}`);
  copyFileSync(from, to);
}

const source = {
  id: sourceId,
  title: '鶴 official artist site：メ～テレBOMBER-E studio recording viewer recruitment notice',
  url,
  published_at: '2009-02-14',
  publication_date_status: 'The search-index excerpt displays 2009.02.14. The original page could not be directly opened in this review.',
  retrieved_at: '2026-11-15',
  source_level: 'A_contemporaneous_official_artist_schedule_search_excerpt_direct_page_unavailable',
  observed_via: 'Search result excerpt for the official Warner Music Japan 鶴 page titled 「鶴出演決定！メ～テレＢＯＭＢＥＲ－Ｅスタジオ観覧募集！！！」, displayed as published 2009.02.14. The excerpt gives a planned 2009-03-08 17:30–19:10 recording at メ～テレBスタジオ; artists nobodyknows+、鶴、twenty4-7; MC 黒岩唯一、篠田麻里子（AKB48）、齋藤寿幸; an invitation for 100 pairs/200 people; application through the メ～テレ mobile site from 2009-02-13 18:00 to 2009-03-02 23:59; winner notification on March 3; and planned broadcast on March 24 at 25:20–25:50. Direct open returned cache miss, so these details remain attributed to the indexed first-party excerpt. It does not prove the recording, final lineup, selection result or broadcast occurred.',
  content_sensitivity: 'Public programme and application announcement; no private information.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only',
  claims: [claimId],
  retrieval_status: 'Search-index excerpt exposes the dated official artist-side notice; direct page open returned cache miss. Treat the schedule, MC listing and invitation capacity as announced plans only; no as-run recording or broadcast evidence was found.',
};
const claim = {
  id: claimId,
  claim: '鶴のWarner Music Japan官方藝人頁搜尋索引摘錄（顯示2009-02-14）預告3月8日17:30–19:10在メ～テレBスタジオ錄製《BOMBER-E》，並列nobodyknows+、鶴、twenty4-7及司會者篠田麻里子（AKB48）等人；公告招募100組200名，經メ～テレ手機網站応募，列2月13日至3月2日受付、3月3日通知與3月24日25:20–25:50放送。這只證明索引可見的官方預定公告，原頁本輪直開cache miss；實際錄影、最終出演、抽選結果與實播均未另獲確認。',
  source_ids: [sourceId],
  event_date: '2009-03-08',
  known_since: '2009-02-14',
  valid_from: null,
  valid_to: null,
  date_precision: 'The indexed notice displays its own 2009-02-14 publication date and announces the planned studio recording for 2009-03-08; the separately listed broadcast notation is March 24 at 25:20–25:50. The original page was unavailable for direct opening.',
  verification_status: 'Contemporaneous first-party artist-site schedule observed only as a search-index excerpt after direct-open cache miss. The notice verifies what was announced, not that the recording, final cast, invitation selection or broadcast occurred.',
  claim_type: '2009_NAGOYA_LOCAL_TV_STUDIO_RECORDING_MC_SCHEDULE_AND_VIEWER_LOTTERY',
  module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public scheduled studio programme and recruitment details.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'One announced BOMBER-E studio recording in Nagoya. The notice’s 100 pairs/200 invitees is an announced invitation count, not total applicants, actual attendance or viewing odds. It does not establish eligibility, application fees, device requirements beyond the mobile-site route, the recording as completed, final MC/artist attendance or that the scheduled broadcast aired.',
  content_review_status: 'Research-only player routes may include discovering the mobile-site invitation, applying if the fictional player can access the notice and application route, choosing not to enter, missing the deadline, or watching for the announced later broadcast. Do not set a draw probability from 100 pairs; do not assume selection, travel, attendance, broadcast reception, or completed personal MC work.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  group_relation: 'メ～テレ在名古屋Bスタジオ的一次預定錄影公告將AKB48的篠田麻里子列為《BOMBER-E》司會之一，並透過手機網站招募觀眾；公告沒有證明篠田最終出席或節目實播。',
  event_date: '2009-03-08',
  known_since: '2009-02-14',
  kind: 'bomber_e_nagoya_studio_recording_scheduled_mc_and_viewer_lottery',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'A contemporaneous official artist-side announcement is available as a search-index excerpt; direct open returned cache miss. Only the planned recording, advertised hosts/artists, invitation count and planned broadcast are supported. No completed recording, final attendance or as-aired proof was located.',
  actual_attendance: 'Not verified. The source announces invitations for 100 pairs/200 people but reports no entrants, draw results or attendance.',
  playability: 'research_only; a Nagoya-area fictional player may see the mobile-site recruitment, apply or skip, balance the Sunday studio time against work, school, family and travel, and later look for the announced broadcast. No eligibility, draw odds, winner, attendance, broadcast reception or saved player branch is implemented.',
  scope_note: 'The only source is a search-index excerpt of a first-party artist page whose direct URL returned cache miss. Keep the MC name as scheduled-only, do not add her to event.member_ids or claim a completed 2009 personal appearance. The 100-pair invitation is not a 200-person headcount or a lottery probability. Application fee and detailed eligibility are unknown. Broadcast time remains the announcement’s 25:20–25:50 notation and is not as-run evidence.',
  status_timeline: [
    {
      status: 'scheduled_recording_and_viewer_invitation_announced',
      date: '2009-02-14',
      source_ids: [sourceId],
      note: 'The first-party artist-site excerpt announces the planned March 8 recording, host list, 100-pair invitation and mobile-site application route; none of the later outcomes are verified.',
    },
  ],
  related_event_ids: [],
};
const memberCandidate = {
  id: memberRowId,
  generation: 1.5,
  cohort: '1.5期',
  member_id: 'akb-person:fa184c895afe',
  member_name_ja: '篠田麻里子',
  event_date: '2009-03-08',
  announcement_date: '2009-02-14',
  known_since: '2009-02-14',
  kind: 'officially_announced_bomber_e_studio_mc_scheduled_only',
  topic_group: 'akb_2009_bomber_e_nagoya_studio_mc_scheduled_topic',
  related_event_id: eventId,
  related_event_ids: [eventId],
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'The first-party artist-site search excerpt names 篠田麻里子（AKB48）as an MC for a planned studio recording. The page could not be opened directly; no post-event source confirming her actual appearance was found. Scheduled candidate only.',
  content_sensitivity: 'Publicly announced planned work; no private relationship or individual audience response inferred.',
  member_year_counted: false,
  member_year_count_reason: 'The evidence is an indexed planned-work announcement only; no completed individual appearance is verified in this batch.',
  research_target_tier: 'scheduled_only_candidate_non_mandatory',
  participation_role: 'Named as one of three scheduled MCs; the announcement is not proof of final personal attendance.',
  playability: 'research_only; no mobile-site entry, lottery result, trip, studio access, viewing or later broadcast exposure is implemented.',
  date_precision: 'The indexed notice was published 2009-02-14 and schedules the recording for 2009-03-08; final recording date and personal attendance are not independently confirmed.',
  scope_note: 'One shared public-work candidate; do not count a scheduled MC listing as a completed member topic or member-year fact. The announced invitation for 100 pairs is not a draw probability or proof of 200 actual attendees.',
};
const row = {
  id: 'H309',
  subject: '2009名古屋《BOMBER-E》棚內錄影觀眾抽選與篠田麻里子預定司會',
  year_range: '2009-02-14 announcement / 2009-03-08 planned recording / 2009-03-24 planned broadcast 25:20–25:50',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '鶴的Warner Music Japan官方藝人頁搜尋索引摘錄列名古屋Bスタジオ、篠田麻里子為預定司會、手機網站招募100組200名及預定深夜放送；原頁直開cache miss。沒有實際錄影、抽選／到場或實播證據。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '以名古屋本地台棚內錄影及手機網站抽選展示非劇場的接觸路徑。玩家可看到公告後応募、略過、錯過期限、因工作／上學／照顧責任／交通而不赴場，或等待預告播出；不把100組200名換成申請人數／中選率，不假設申請費、地域資格、手機型號或節目實播。篠田麻里子只記一筆預定司會候選，未核實實際出席，不計completed topic、人年或個人履歷日期。research-only，沒有runtime、存檔或replay驗收。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${memberRowId}`,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增1來源／1主張／1個group event及1名 scheduled-only 篠田麻里子候選；新增0個已完成成員topic、人年、身份或日期履歷事實。H309 research-only。',
};
const reportText = `# H309｜名古屋《BOMBER-E》棚內錄影與觀眾抽選公告

## 證據層級

- Warner Music Japan的鶴官方藝人頁搜尋索引顯示2009-02-14，標題為《鶴出演決定！メ～テレＢＯＭＢＥＲ－Ｅスタジオ観覧募集！！！》。這是出演藝人一方的同期公告；本輪直接開啟原頁回報cache miss，因此保存索引摘錄狀態，不稱為原文直讀。
- 摘錄列2009-03-08（日）17:30–19:10預定在メ～テレBスタジオ錄影，藝人為nobodyknows+、鶴、twenty4-7；司會列黒岩唯一、篠田麻里子（AKB48）、齋藤寿幸。這只證明公告上的計劃與主持名單，沒有事後核實最終錄影／主持人。
- 預告招募100組200名，經メ～テレ手機網站申請，受付期為2009-02-13 18:00至03-02 23:59、03-03通知中選；公告並列03-24（火）25:20–25:50預定放送。未找到申請者數、資格細則、費用、中選結果、入場名冊或實播紀錄。100組200名是邀請規模，不是中選率或實際觀眾數。

## 可轉化的玩家路徑（未實作）

這筆材料補上一條名古屋在地電視棚錄影路徑：收到手機網站招募資訊後，玩家可以申請、略過、錯過截止時間，或在星期日的工作、上學、照顧安排與交通之間作取捨；未中選或沒申請的人，仍可留意預定播出，但其實際播出及接收地域尚未核實。不得推算抽選機率、預設所有人可申請、保證篠田最終出席或把應募行為當成粉絲忠誠指標。這些原創路徑都只是research-only。

## 入庫與驗收

新增來源AKB15-S1352、主張AKB15-C1363、1個預定棚錄group event及1名篠田麻里子scheduled-only候選；0個完成個人成員topic、新身份、人年或履歷日期事實。新增H309 matrix runtime gap；完整人年分母仍unknown。指定研究validator完成前，本稿不代表玩法已實作。
`;
writeFileSync(resolve(root, 'docs/research/akb-2009-03-08-bomber-e-studio-lottery-shinoda-mc-h309.md'), reportText, 'utf8');

sources.push(source);
claims.push(claim);
events.push(event);
members.push(memberCandidate);
matrix.rows.push(row);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((item) => item.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((item) => item.runtime_status === 'gap').length) {
  throw new Error('H309 history matrix totals did not reconcile.');
}

Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: members.length,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H309',
  latest_research_batch: 'H309',
  latest_batch_runtime_changed: false,
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 1,
  latest_batch_member_event_candidates_added: 1,
  latest_batch_new_member_years_added: 0,
  latest_batch_identity_records_added: 0,
  latest_batch_member_names: ['篠田麻里子'],
  latest_batch_member_year_pairs: [],
  latest_batch_completed_member_topics: 0,
  latest_batch_topic_counts: {},
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 1, member_years_added: 0, identities_added: 0 },
  latest_research_batch_note: 'H309: a contemporaneous first-party artist-site search excerpt announces a Nagoya BOMBER-E studio recording, 篠田麻里子 as scheduled MC, and a 100-pair mobile-site viewer invitation. Direct open failed; completed recording, final MC, draw outcomes and broadcast remain unverified. One scheduled-only candidate; research-only.',
  latest_batch_note: 'H309: Nagoya BOMBER-E studio recording and mobile-site viewer invitation; scheduled-only, no completed recording or broadcast evidence.',
  h309_sources_added: 1,
  h309_claims_added: 1,
  h309_group_events_added: 1,
  h309_member_event_candidates_added: 1,
  h309_new_member_years_added: 0,
  h309_runtime_changed: false,
  verified_member_year_denominator: null,
  member_year_coverage: {
    ...summary.member_year_coverage,
    source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows + 1,
    known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
    verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  },
});

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.members, members);
write(paths.matrix, matrix);
coverage.counts.source_member_event_candidate_rows = members.length;
write(paths.coverage, coverage);
write(paths.summary, summary);

console.log(JSON.stringify({ batch: 'H309', source: sourceId, claim: claimId, event: eventId, memberCandidate: memberRowId, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: members.length, matrix: matrix.counts }, backup }, null, 2));
