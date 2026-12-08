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
const writeJson = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H394-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H394 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.members));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H393' && sources.length === 1537 && claims.length === 1570
  && events.length === 1154 && memberEvents.length === 4176
  && matrix.counts.rows === 381 && matrix.counts.checks === 380 && matrix.counts.gap === 363
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null,
  'Expected the validated H393 baseline before H394.');

const sourceIds = ['AKB15-S1540', 'AKB15-S1541', 'AKB15-S1542'];
const claimIds = ['AKB15-C1571', 'AKB15-C1572', 'AKB15-C1573'];
const eventId = 'akb-2010-documentary-to-be-continued-trailer-photo-diary-presale';
const sourceUrls = [
  'https://www.akb48.co.jp/news/detailpage/5226',
  'https://www.oricon.co.jp/news/82235/full/',
  'https://navicon.jp/news/9958/',
];
need(!sources.some((row) => sourceIds.includes(row.id) || sourceUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => row.id === eventId)
  && !matrix.rows.some((row) => row.id === 'H394'),
  'An H394 source, claim, event, or matrix row is already present; inspect before reusing.');

sources.push({
  id: sourceIds[0], title: 'AKB48公式ニュース：初ドキュメンタリー映画の前売券と特典写真',
  url: sourceUrls[0], published_at: '2010-11-24',
  publication_date_status: 'The official AKB48 news page displays 2010-11-24.',
  retrieved_at: '2026-11-16', source_level: 'A_contemporaneous_official_announcement_directly_opened',
  observed_via: 'Directly opened the official AKB48 announcement. It says pre-sale tickets for the film announced for nationwide Japanese theatrical release on 2011-01-22 would go on sale from 2010-11-25 at participating screening-theater counters, at 1,500 yen. A private-clothes photo was offered with each ticket while limited stock lasted; the photo type could not be chosen, some theaters might not handle the ticket/photo item, and the notice directs readers to ask each theater about stock. It is an advance notice, not evidence of an individual purchase, remaining stock, overseas release, or actual screening.',
  content_sensitivity: 'public_film_ticket_price_and_limited_random_bonus_terms',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_official_announcement',
});
sources.push({
  id: sourceIds[1], title: 'ORICON同期報道：AKB48初ドキュメンタリー映画の制作・企画陣',
  url: sourceUrls[1], published_at: '2010-11-20T05:00:00+09:00',
  publication_date_status: 'The article displays 2010-11-20 05:00 JST.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_named_press_report_directly_opened',
  observed_via: 'Directly opened ORICON News. It reports that the first AKB48 documentary film was to open on 2011-01-22, describes it as following the group’s 2010 activities and says more than 1,000 recorded tapes formed the production material. It names producer 岩井俊二, director 寒竹ゆり and project planner 秋元康. These are film production credits and scope statements, not a full cast, independently audited tape count, complete account of the film’s contents, or proof the planned release occurred as announced.',
  content_sensitivity: 'public_group_documentary_production_and_release_announcement',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1]],
  retrieval_status: 'directly_opened_dated_contemporaneous_press_report',
});
sources.push({
  id: sourceIds[2], title: 'ナビコン同期報道：公式特報公開與「2010年の記録」日替わり写真',
  url: sourceUrls[2], published_at: '2010-11-19T17:27:00+09:00',
  publication_date_status: 'The article displays 2010-11-19 17:27 JST.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_named_press_report_directly_opened',
  observed_via: 'Directly opened Navicon News. It reports the release of a film teaser on AKB48 Official Channel, identifies the project credits, says the film was scheduled for national Japanese theatrical release on 2011-01-22, and reports that the renewed official film site’s 「AKB48/2010年の記録」 photo content was being updated daily. This documents the outlet’s dated announcement, not each day’s exact upload, later page availability, audience access, or an as-run film release.',
  content_sensitivity: 'public_official_trailer_and_photo_diary_schedule_reporting',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[2]],
  retrieval_status: 'directly_opened_dated_contemporaneous_press_report',
});

claims.push({
  id: claimIds[0],
  claim: 'AKB48官方於2010-11-24公告：電影預定2011-01-22在日本全國上映，預售票將於11月25日起在上映影院櫃檯發售，票價1,500日圓；每張票在限定數量內附一張不可自選的私服生写真，部分影院可能不經手該票／特典，特典售罄後只售電影票。這是票務公告，不代表玩家能到場、買到票、取得特典或在日本以外上映。',
  source_ids: [sourceIds[0]], event_date: '2010-11-24', known_since: '2010-11-24',
  date_precision: 'Exact official notice date; sale start and theatrical release are announced future dates, not as-run availability.',
  verification_status: 'direct_contemporaneous_official_advance_ticket_terms;_sale_stock_and_release_outcome_unknown',
  valid_from: null, valid_to: null, claim_type: 'AKB48_DOCUMENTARY_ADVANCE_TICKET_AND_RANDOM_PHOTO_NOTICE',
  module: 'AKB48_MEDIA_ACCESS_AND_FAN_MEMORY', sensitivity: 'normal',
  content_sensitivity: 'public_film_ticket_price_and_limited_random_bonus_terms',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official notice establishes the announced price, sale start, participating-theater counter route and limited non-selectable photo offer. It does not establish which theaters handled it, stock at any time, purchases, admissions, a completed theatrical opening, or availability outside Japan.',
  content_review_status: 'Fictional player access may depend on age/guardian rules, location, travel, available money and schedule, but those conditions are game assumptions. Keep the limited photo and ticket availability separate; allow waiting, checking a local theater, opting out or discovering the project later without assuming purchase or overseas screening.',
});
claims.push({
  id: claimIds[1],
  claim: 'ORICON於2010-11-20報道AKB48首部紀錄片預定2011-01-22上映，描述作品將回顧團體2010年的活動，製作資料來自超過1,000本攝影帶，並列岩井俊二為製作總指揮、寒竹ゆり為導演、秋元康參與企劃。這是同期報道對製作規模與定位的描述，不是完整片中場景／成員名單或獨立核實的素材清點。',
  source_ids: [sourceIds[1]], event_date: '2010-11-20', known_since: '2010-11-20',
  date_precision: 'Exact publication date; 2011-01-22 is a scheduled release date in the article.',
  verification_status: 'dated_contemporaneous_press_report_of_documentary_scope_and_credits;_announced_release_not_as_run',
  valid_from: null, valid_to: null, claim_type: 'AKB48_FIRST_DOCUMENTARY_FILM_2010_ACTIVITY_SCOPE',
  module: 'AKB48_GROUP_HISTORY_AND_FAN_RECOLLECTION', sensitivity: 'normal',
  content_sensitivity: 'public_documentary_production_scope_and_credits',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'This is a contemporaneous description of the documentary project and its credited production team. It does not enumerate each recorded scene, provide a complete named cast, confirm tape quantity through an audit, measure audience response, or establish the film opened in every territory.',
  content_review_status: 'Use the planned retrospective framing to support a later catch-up route only as a game possibility. Do not present movie footage as seen before release or backdate what a fictional player learns from it.',
});
claims.push({
  id: claimIds[2],
  claim: 'ナビコン於2010-11-19報道AKB48官方YouTube頻道公開首部紀錄片特報，電影預定2011-01-22在日本全國上映；同期報道並稱官方電影網站的「AKB48/2010年の記録」照片每天更新。報道支持特報與日更內容的宣傳安排，不證明每一天均成功更新、各地可瀏覽、玩家看過或電影最終按公告上映。',
  source_ids: [sourceIds[2]], event_date: '2010-11-19', known_since: '2010-11-19',
  date_precision: 'Exact article timestamp and reported teaser launch; individual daily photo publication times are not enumerated.',
  verification_status: 'dated_contemporaneous_media_report_of_trailer_and_daily_photo_feature;_individual_access_unknown',
  valid_from: null, valid_to: null, claim_type: 'AKB48_DOCUMENTARY_TRAILER_AND_DAILY_PHOTO_CAMPAIGN',
  module: 'AKB48_DIGITAL_MEDIA_ACCESS_AND_FAN_MEMORY', sensitivity: 'normal',
  content_sensitivity: 'public_official_trailer_and_photo_feature_announcement',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The source reports the teaser and daily photo feature as launched/planned at publication. It does not preserve the individual photos, confirm the complete daily run, territorial website access, individual views, or an as-run theatrical release.',
  content_review_status: 'Story access can branch through the teaser, reported photo diary, later press, or no contact. Any player encounter is fictional; do not infer a member appearing in a particular photo or a universal fan reaction from this group-level report.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2010-11-19', event_end_date: '2011-01-22', known_since: '2010-11-19',
  kind: 'akb48_first_documentary_trailer_photo_diary_and_advance_ticket_campaign',
  source_ids: sourceIds, claim_ids: claimIds,
  verification_status: 'Three contemporaneous sources document the teaser/photo feature report on 2010-11-19, film scope/credits reported on 11-20, and official advance-ticket notice on 11-24. The 11-25 sale start and 2011-01-22 nationwide Japanese theatrical release are announced future dates in this batch; theater stock, individual purchases, all photo updates, as-run release and non-Japanese exhibition are not established.',
  actual_attendance: 'No member cast, attendee or player access is established. The sources describe a group documentary campaign and announced theater sale/release routes only.',
  playability: 'research_only; a fictional viewer may encounter the official teaser or reported daily photo feature if their device, connection, region, time and interest permit; they may also read a later notice, wait for the announced film, miss it, or remain uninterested. The fictional player may consider a 1,500-yen advance ticket only if they can reach a participating Japanese theater, afford it and fit the schedule; random bonus stock is limited and outcomes unknown. Non-Japan screening, viewing rights, actual purchases and fan conversion must not be assumed.',
  scope_note: 'One group-level media campaign with no source-named individual members or scene-level cast. Keep the 2010 recording subject, 2010 teaser/photo campaign, 2010-11-24 ticket notice, announced 2010-11-25 counter sale and scheduled 2011-01-22 Japanese opening as distinct dated milestones. The reported “over 1,000 tapes” is a press description, not audited count. Do not reproduce film stills, photos or footage; metadata and paraphrase only.',
  campaign_milestones: [
    { date: '2010-11-19', type: 'reported_teaser_and_daily_photo_feature', source_id: sourceIds[2], status: 'contemporaneous_press_report' },
    { date: '2010-11-20', type: 'reported_film_scope_and_credits', source_id: sourceIds[1], status: 'contemporaneous_press_report' },
    { date: '2010-11-24', type: 'official_advance_ticket_notice', source_id: sourceIds[0], status: 'official_announcement' },
    { date: '2010-11-25', type: 'announced_counter_sale_start', source_id: sourceIds[0], status: 'scheduled_not_purchase_or_stock_evidence' },
    { date: '2011-01-22', type: 'announced_japan_nationwide_theatrical_release', source_id: sourceIds[0], status: 'scheduled_not_as_run_or_non_japan_access' },
  ],
  planned_release: { date: '2011-01-22', territory: 'Japan nationwide as announced', status: 'scheduled_in_2010_notice; actual_as_run_and_other_territories_unknown' },
  advance_ticket: { sale_start: '2010-11-25', announced_price_yen: 1500, channel: 'screening theater counters only as announced', bonus: 'one random non-selectable private-clothes photo while limited stock lasts', status: 'terms_announced; individual theater handling and stock unknown' },
  production_scope_reported: { year_covered: 2010, tape_count_phrase: 'more than 1,000 recorded tapes', source_id: sourceIds[1], metric_status: 'contemporaneous_press_description_not_independently_audited' },
  access_unknowns: ['participating theater locations and ticket stock over time', 'individual purchase/admission', 'actual opening and complete screening schedule', 'non-Japanese theatrical release or streaming', 'territorial website/YouTube access', 'daily photo publication completeness', 'which members or scenes appear in specific material', 'player exposure and fan conversion'],
});

matrix.rows.push({
  id: 'H394', subject: '首部紀錄片「DOCUMENTARY of AKB48 to be continued」：特報、日更照片與地域限定預售入口',
  year_range: 'Teaser/photo feature reported 2010-11-19; production scope reported 2010-11-20; official advance-ticket notice 2010-11-24; counter sale announced from 2010-11-25; Japanese theatrical release announced for 2011-01-22.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'AKB48 official news directly gives the announced 1,500-yen advance-ticket price, 2010-11-25 theater-counter sale start, limited random photo terms, and 2011-01-22 Japanese release plan. ORICON describes the first documentary as covering the group’s 2010 activity and says more than 1,000 tapes were used; Navicon reports the 11/19 YouTube teaser and daily 「AKB48/2010年の記録」 photo feature. No individually named cast, player contact, theater-level stock, full daily upload run, or overseas screening is supported.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the trailer/photo notice, press description, ticket-sale announcement, scheduled sale start and 2011 Japanese theatrical opening as separate milestones; do not turn scheduled dates into purchase, stock, attendance or as-run results. Preserve the random non-selectable photo as limited and theater-specific. A fictional player may watch, browse, save for later, wait for the film, ask family, travel only if feasible, skip, miss or discover the retrospective later; location, age/guardian policy, funds, work/school timetable and access are conditions, not guaranteed outcomes. No named member topics or personal response is added. Do not assume international release, subtitles, daily upload completion or fan conversion. Research-only; no runtime, save/replay or frozen-v0.11 change.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`),
    ...claimIds.map((id) => `${base}claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H394 adds three sources/claims, one group-only documentary-campaign record and one runtime-gap matrix row; no member candidate, identity, member-year or date-presence row is inferred.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 3; summary.claims += 3; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts, partial_mechanism: matrix.counts.partial_mechanism,
  gap: matrix.counts.gap, reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H394'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_research_batch_note = 'H394 records the first AKB48 documentary campaign: a reported 2010-11-19 teaser/daily photo feature, contemporaneous 2010 scope/credits report, and official 2010-11-24 advance-ticket terms. Japanese theater sale/opening dates were announced, not verified as-run; theater stock, overseas exhibition and player access remain unknown.';
summary.latest_batch = summary.latest_research_batch_note; summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_identities_added = 0; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_counts = { sources: 3, claims: 3, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 0, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.latest_batch_source_note = 'S1540 is the directly opened 2010-11-24 official advance-ticket notice. S1541 is ORICON’s 2010-11-20 contemporaneous production-scope/credits report. S1542 is Navicon’s 2010-11-19 report of the teaser and daily photo feature. Announced future dates, regional access and actual outcomes remain separate.';
summary.latest_batch_note = 'Group-only media campaign; no named member cast, ticket buyer, viewer, regional availability, or player encounter is inferred.';
summary.latest_batch_member_names = []; summary.latest_batch_member_year_pairs = [];
summary.latest_batch_member_event_rows = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = {}; summary.latest_batch_new_member_year_names = [];
summary.latest_batch_new_member_years = 0; summary.latest_batch_member_event_rows_promoted = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_existing_group_events_enriched = 0;
summary.latest_batch_existing_group_events_linked = 0; summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_duplicate_member_rows_removed = 0; summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0; summary.latest_batch_runtime_changes = 0;
summary.h394_sources_added = 3; summary.h394_claims_added = 3; summary.h394_group_events_added = 1;
summary.h394_member_event_candidates_added = 0; summary.h394_member_years_added = 0;
summary.h394_date_presence_facts_added = 0; summary.h394_date_evidence_facts_added = 0;
summary.h394_runtime_changed = false; summary.h394_matrix_rows_added = 1;

validator = validator.replaceAll("'H393'].includes(researchSummary.latest_research_batch)", "'H393','H394'].includes(researchSummary.latest_research_batch)");
need(validator.includes('historyMatrix.counts.rows===381&&historyMatrix.counts.checks===380&&historyMatrix.counts.gap===363&&sources.length===1537&&claims.length===1570&&groupEvents.length===1154'),
  'Cannot locate the H393 exact corpus assertion to make it cumulative.');
validator = validator.replace('historyMatrix.counts.rows===381&&historyMatrix.counts.checks===380&&historyMatrix.counts.gap===363&&sources.length===1537&&claims.length===1570&&groupEvents.length===1154',
  'historyMatrix.counts.rows>=381&&historyMatrix.counts.checks>=380&&historyMatrix.counts.gap>=363&&sources.length>=1537&&claims.length>=1570&&groupEvents.length>=1154');
const h394Check = `check('H394 separates the first documentary campaign, reported daily photos, and announced theater access',()=>{
  const ids=['AKB15-S1540','AKB15-S1541','AKB15-S1542'], claimIds=['AKB15-C1571','AKB15-C1572','AKB15-C1573'];
  const event=groupEvents.find(x=>x.id==='akb-2010-documentary-to-be-continued-trailer-photo-diary-presale'), row=historyMatrix.rows.find(x=>x.id==='H394');
  requireValue(ids.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H394 must retain the official ticket notice and both contemporaneous media reports.');
  requireValue(claims.find(x=>x.id===claimIds[0])?.claim.includes('1,500日圓')&&claims.find(x=>x.id===claimIds[0])?.claim.includes('不代表玩家能到場')&&claims.find(x=>x.id===claimIds[1])?.claim.includes('超過1,000本'),'H394 must preserve bounded ticket terms and attribute the reported tape count.');
  requireValue(event?.campaign_milestones.length===5&&event?.planned_release?.date==='2011-01-22'&&event?.advance_ticket?.announced_price_yen===1500&&event?.advance_ticket?.status.includes('stock unknown'),'H394 must keep campaign dates scheduled and theater stock unknown.');
  requireValue(event?.member_ids.length===0&&memberEvents.length===4176&&!memberEvents.some(x=>x.source_ids?.some(id=>ids.includes(id))),'H394 must remain group-only because no individual film cast is sourced.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===382&&historyMatrix.counts.checks===381&&historyMatrix.counts.gap===364&&sources.length===1540&&claims.length===1573&&groupEvents.length===1155&&researchSummary.latest_research_batch==='H394'&&researchSummary.latest_batch_runtime_changed===false,'H394 totals must reconcile as research-only with no runtime change.');
  requireValue(matrixCountsAreCoherent&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.unique_member_identity_records===421,'H394 must preserve canonical-member counts and coherent matrix aggregates.');
});
`;
need(!validator.includes("check('H394 separates the first documentary"), 'H394 validator case already exists.');
const h393Marker = "check('H393 distinguishes official YouTube";
need(validator.includes(h393Marker), 'Cannot locate H393 validator insertion point.');
validator = validator.replace(h393Marker, `${h394Check}\n${h393Marker}`);

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events);
writeJson(files.members, memberEvents); writeJson(files.summary, summary); writeJson(files.matrix, matrix);
writeFileSync(resolve(root, files.validator), validator, 'utf8');
console.log(JSON.stringify({ batch: 'H394', sourcesAdded: 3, claimsAdded: 3, groupEventsAdded: 1,
  memberCandidatesAdded: 0, memberYearsAdded: 0, dateFactsAdded: 0, matrix: matrix.counts,
  runtimeChanged: false, backupDir }, null, 2));
