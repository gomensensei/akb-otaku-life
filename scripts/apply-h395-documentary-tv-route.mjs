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
const backupDir = resolve(root, 'output/r15/backups/H395-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H395 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.members));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H394' && sources.length === 1540 && claims.length === 1573
  && events.length === 1155 && memberEvents.length === 4176
  && matrix.counts.rows === 382 && matrix.counts.checks === 381 && matrix.counts.gap === 364
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null,
  'Expected the validated H394 baseline before H395.');

const sourceIds = ['AKB15-S1543', 'AKB15-S1544', 'AKB15-S1545'];
const officialDiscographySourceId = 'AKB15-S120';
const claimIds = ['AKB15-C1574', 'AKB15-C1575', 'AKB15-C1576'];
const eventId = 'akb-2011-documentary-one-millimeter-nhk-and-dvd-catch-up';
const sourceUrls = [
  'https://eiga-chirashi.jp/110126/110126000028.pdf',
  'https://www.oricon.co.jp/prof/385015/tv/p/46/',
  'https://www.akb48.co.jp/news/detailpage/5043',
];
need(!sources.some((row) => sourceIds.includes(row.id) || sourceUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => row.id === eventId)
  && !matrix.rows.some((row) => row.id === 'H395'),
  'An H395 source, claim, event, or matrix row is already present; inspect before reusing.');

sources.push({
  id: sourceIds[0], title: '「DOCUMENTARY of AKB48」電影宣傳單：NHK「1ミリ先の未来」預定播出時刻',
  url: sourceUrls[0], published_at: null,
  publication_date_status: 'The archived promotional flyer has no visible publication date in the opened PDF; its own schedule says 2011-01-08 at 24:00 on NHK General.',
  retrieved_at: '2026-11-16', source_level: 'A_film_committee_promotional_leaflet_archived_as_original_artifact_directly_opened',
  observed_via: 'Directly opened the film promotional leaflet PDF. Its production credits name AKS, Toho and NHK Enterprises, describe 「1ミリ先の未来」 as another AKB48 documentary, and schedule it for 2011-01-08 at 24:00 on NHK General. It also describes the theatrical documentary and uses the “over 1,000 recorded tapes” phrase. The leaflet is an advance promotional item, not a broadcaster as-run log, television reception test, or viewer testimony.',
  content_sensitivity: 'public_broadcast_schedule_and_documentary_promotion',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_original_promotional_leaflet_pdf',
});
sources.push({
  id: sourceIds[1], title: 'ORICON／ニホンモニター：AKB48 2011年1月電視節目索引',
  url: sourceUrls[1], published_at: null,
  publication_date_status: 'Current ORICON TV appearance archive page does not expose its original publication/update date; retrieved directly on 2026-11-16.',
  retrieved_at: '2026-11-16', source_level: 'B_named_media_monitoring_tv_listing_archive_directly_opened',
  observed_via: 'Directly opened ORICON’s AKB48 TV archive, which credits Nihon Monitor as its information provider. Under 2011-01-08 it lists 「DOCUMENTARY of AKB48 1ミリ先の未来」 on NHK, 24:00–24:45. This is an archived schedule listing, not a station transmission log or proof of regional reception or viewing.',
  content_sensitivity: 'public_television_schedule_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_oricon_tv_listing_archive',
});
sources.push({
  id: sourceIds[2], title: 'AKB48公式ニュース：紀錄片DVD發行與「1ミリ先の未来」導演剪輯版',
  url: sourceUrls[2], published_at: '2011-02-19',
  publication_date_status: 'The official AKB48 news page displays 2011-02-19.',
  retrieved_at: '2026-11-16', source_level: 'A_contemporaneous_official_home_video_announcement_directly_opened',
  observed_via: 'Directly opened the official AKB48 DVD announcement. It says the film had been released nationwide from 2011-01-22, and describes two DVD editions: an official-shop-only four-disc complete box at 12,600 yen and a two-disc special edition at 5,040 yen. Both include a director’s-cut version of 「DOCUMENTARY of AKB48 1ミリ先の未来」; the notice says advance reservations began on 2011-02-19 and lists an April 22 release plan elsewhere in the official catalogue. This page supports the DVD editions and prices; it does not confirm the film’s theatrical opening or NHK as-run status.',
  content_sensitivity: 'public_home_video_release_and_documentary_catalogue_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1], claimIds[2]],
  retrieval_status: 'directly_opened_official_announcement',
});
const officialDiscography = sources.find((x) => x.id === officialDiscographySourceId);
need(officialDiscography?.url === 'https://www.akb48.co.jp/about/discography/?category=1', 'Existing official discography source S120 must resolve before reuse.');
officialDiscography.retrieved_at = '2026-11-16';
officialDiscography.observed_via += ' The current official archive was directly reopened on 2026-11-16 and its 2011 section also lists 「DOCUMENTARY of AKB48 to be continued」 on 2011-04-22; this supports the catalogue date, not stock, regional availability, a particular purchase, or viewing.';
officialDiscography.claims = [...new Set([...officialDiscography.claims, claimIds[1]])];

claims.push({
  id: claimIds[0],
  claim: '電影宣傳單把「DOCUMENTARY of AKB48 1ミリ先の未来」列為另一部AKB48紀錄片，預定2011-01-08 24:00在NHK総合播出；ORICON／ニホンモニター現存電視索引亦列2011-01-08、NHK、24:00–24:45。午夜時刻按民用日期落在2011-01-09凌晨；兩份資料支持預定／節目表列載，不是實際播出記錄、各地接收或觀眾收看證明。',
  source_ids: [sourceIds[0], sourceIds[1]], event_date: '2011-01-08', known_since: null,
  date_precision: 'The leaflet prints 2011-01-08 24:00; ORICON archive lists 24:00–24:45 under 2011-01-08. By civil clock this begins 2011-01-09 00:00 JST. Original notice publication date and actual as-run status are unknown.',
  verification_status: 'original_film_leaflet_and_current_tv_archive_support_scheduled_listing;_as_run_and_reception_unknown',
  valid_from: null, valid_to: null, claim_type: 'DOCUMENTARY_OF_AKB48_1MM_NHK_GENERAL_BROADCAST_LISTING',
  module: 'AKB48_REGIONAL_MEDIA_ACCESS_AND_LATE_ENTRY', sensitivity: 'normal',
  content_sensitivity: 'public_group_documentary_broadcast_schedule',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'This establishes that contemporary film promotion and an ORICON/Nihon Monitor archive list a planned NHK General slot; the original flyer date is unknown, and the listing archive has no exposed update date. It does not establish that the program aired as listed, what each regional station carried, household reception, recording, individual viewing, subtitles, or overseas access.',
  content_review_status: 'A fictional player can try to stay up, watch if their receiving setup allows, arrange a recording if they own suitable equipment, sleep/work and miss it, or later choose the DVD. These are game possibilities, not audience evidence. Do not imply terrestrial reception was universal, cost-free, available in Hong Kong, or seen by a particular member/fan.',
});
claims.push({
  id: claimIds[1],
  claim: 'AKB48官方於2011-02-19宣布紀錄片DVD：4碟Complete Box（官方店限定）12,600日圓，及2碟Special Edition 5,040日圓；兩版均收錄「1ミリ先の未来」導演剪輯版。官方現行片目把DVD列於2011-04-22。這提供電視節目／紀錄片系列的延後回看商品入口，但沒有證明玩家買碟、可於所有地區取得或觀看。',
  source_ids: [sourceIds[2], officialDiscographySourceId], event_date: '2011-04-22', known_since: '2011-02-19',
  date_precision: 'Official DVD announcement dated 2011-02-19; current official discography lists 2011-04-22 as the product date.',
  verification_status: 'direct_official_dvd_edition_notice_and_current_catalogue_date;_inventory_and_viewing_unknown',
  valid_from: null, valid_to: null, claim_type: 'DOCUMENTARY_OF_AKB48_1MM_HOME_VIDEO_CATCH_UP_ROUTE',
  module: 'AKB48_HOME_VIDEO_ACCESS_AND_RECOLLECTION', sensitivity: 'normal',
  content_sensitivity: 'public_dvd_price_edition_and_contents_metadata',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official notice describes two DVD editions and their contents/prices; the official discography lists 2011-04-22. It does not establish local stock, later resale, player purchase, a household copy, viewing completion, subtitles, or non-Japanese distribution.',
  content_review_status: 'Preserve different price and distribution routes: the expensive four-disc box is official-shop-only, while the two-disc edition is listed for general DVD retailers. A player may wait, save, borrow as a fictional option, buy neither, or watch a later version; the random photo is not a guaranteed chosen member reward.',
});
claims.push({
  id: claimIds[2],
  claim: 'H394官方預售公告把「DOCUMENTARY of AKB48 to be continued」列為預定2011-01-22日本全國上映；本批的DVD公告與現行片目不能單獨證明上映完成，故先維持「公告預定」狀態，待同期上映報道另行核對。',
  source_ids: ['AKB15-S1542'], event_date: '2011-01-22', known_since: '2010-11-24',
  date_precision: 'Retrospective statement in a directly opened official notice published 2011-02-19; no theater-by-theater screening log is provided.',
  verification_status: 'advance_release_announcement_only;_completion_unverified_in_this_initial_import',
  valid_from: null, valid_to: null, claim_type: 'DOCUMENTARY_OF_AKB48_JAPANESE_THEATRICAL_RELEASE_RETROSPECTIVE',
  module: 'AKB48_MEDIA_RELEASE_HISTORY', sensitivity: 'normal',
  content_sensitivity: 'public_official_release_confirmation',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official later notice says the film had been released nationwide from 2011-01-22. It does not establish every cinema’s individual opening, duration, attendance, overseas release or access.',
  content_review_status: 'Use as a later confirmation of the Japan release, while keeping the original 2010 notice as an advance schedule. Do not infer the player saw the film or that it was released outside Japan.',
});

const filmEvent = events.find((x) => x.id === 'akb-2010-documentary-to-be-continued-trailer-photo-diary-presale');
need(filmEvent && filmEvent.planned_release?.date === '2011-01-22', 'H394 film-campaign record is required for this related timeline update.');
filmEvent.source_ids.push(sourceIds[2]);
filmEvent.claim_ids.push(claimIds[2]);
filmEvent.planned_release.status = 'H394 official notice announced a 2011-01-22 Japan release; this initial H395 import does not yet assert that the release occurred.';
filmEvent.scope_note += ' H395 initial import retains the announced 2011-01-22 date; a later same-day report is required before recording completed release.';
const h394Row = matrix.rows.find((x) => x.id === 'H394');
need(h394Row, 'H394 matrix row must exist for release-status enrichment.');
h394Row.claim_ids.push(claimIds[2]);
h394Row.evidence.push(`${base}sources.json#${sourceIds[2]}`, `${base}claims.json#${claimIds[2]}`,
  `data/research/2026-10-25-akb-milestones/events.json#${filmEvent.id}`);
h394Row.research_status += ' A later 2011-02-19 official notice retrospectively confirms the film was released nationwide in Japan from 2011-01-22; venue-by-venue showings and attendance remain unknown.';
h394Row.acceptance_contract = h394Row.acceptance_contract.replace('and 2011 Japanese theatrical opening as separate milestones', 'and 2011 Japanese theatrical opening as separate milestones; the opening remains announcement-only until a contemporaneous outcome source is ingested');
h394Row.note += ' H395 adds the later official Japanese release confirmation without inferring attendance.';

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2011-01-08', event_end_date: '2011-04-22', known_since: null,
  kind: 'documentary_of_akb48_one_millimeter_future_nhk_listing_and_home_video_catch_up',
  source_ids: [...sourceIds, officialDiscographySourceId], claim_ids: claimIds,
  verification_status: 'A film-committee promotional leaflet schedules 「1ミリ先の未来」 on NHK General at 2011-01-08 24:00; the ORICON/Nihon Monitor archive lists 24:00–24:45. The official film DVD notice and discography establish the later April home-video route and retrospectively confirm the main film opened in Japan from 2011-01-22. Actual NHK as-run status, household reception, viewers, later stock and overseas access are not established.',
  actual_attendance: 'No in-person attendance or named broadcast cast is documented in this event record. A scheduled broadcast is not evidence that a player watched it.',
  playability: 'research_only; a fictional player may try to watch the late-night NHK slot if the household has reception and the player can stay up; they may sleep before midnight, have work/school the next morning, miss or skip it, and later consider the 2011-04-22 DVD route if affordable and available. The DVD official notice distinguishes the 5,040-yen two-disc edition from a 12,600-yen official-shop-only box. A random photo is not a chosen member interaction. All player contact, recording and access are game assumptions; no viewing is guaranteed.',
  scope_note: 'This is a group-level broadcast/catch-up route for 「DOCUMENTARY of AKB48 1ミリ先の未来」, distinct from the theatrical film release. Preserve the program’s 2011-01-08 24:00 billing label and civil-date rollover to 2011-01-09 00:00; ORICON listing ends 24:45 but no actual as-run log was found. No member-specific story or regional reception is inferred.',
  broadcast_schedule: { billing_date: '2011-01-08', start: '24:00 JST (civil date 2011-01-09 00:00)', end_as_listed: '24:45 JST (civil date 2011-01-09 00:45)', network: 'NHK総合', status: 'scheduled in leaflet and ORICON TV archive; as-run unknown', sources: [sourceIds[0], sourceIds[1]] },
  film_release: { date: '2011-01-22', status: 'official retrospective confirms nationwide Japan release from this date; venue-level showings unknown', source_id: sourceIds[2] },
  home_video_route: { release_date: '2011-04-22', source_id: officialDiscographySourceId, editions: [
    { name: 'Special Edition', discs: 2, price_yen: 5040, distribution: 'general DVD retailers as announced', includes: '「1ミリ先の未来」director’s cut' },
    { name: 'Complete Box', discs: 4, price_yen: 12600, distribution: 'AKB48 official shop only as announced', includes: '「1ミリ先の未来」director’s cut; 80-page booklet; five random photos' },
  ] },
  access_unknowns: ['NHK regional affiliate carriage and signal at each household', 'actual as-run program and exact final duration', 'individual household viewing or recording', 'subtitles and non-Japanese transmission', 'DVD stock, resale, lending and regional availability', 'which individuals appear in which specific scenes'],
});

matrix.rows.push({
  id: 'H395', subject: 'NHK紀錄片「1ミリ先の未来」：深夜播映表與DVD延後回看',
  year_range: 'Film leaflet and ORICON TV archive list a 2011-01-08 24:00 NHK General slot; the civil clock rolls to 2011-01-09. Official later notice confirms the main film opened nationwide in Japan from 2011-01-22; official discography lists DVD release 2011-04-22.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'The archived film leaflet and ORICON/Nihon Monitor TV index agree on the planned NHK General slot; the index gives an end time of 24:45. Official AKB48 DVD notice dated 2011-02-19 retrospectively says the main film had opened nationwide in Japan from 1/22 and describes two editions carrying the TV documentary director’s cut; the current official discography lists 4/22. No direct NHK as-run log, reception study, named cast, or individual viewer evidence was located.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep 2011-01-08 24:00 as the program/billing label and explain that civil local date begins 2011-01-09 00:00 JST. The schedule is a listing, not an as-run log. Keep the later 2011-04-22 DVD and its distinct prices/distribution routes separate from broadcast access; preserve the official retrospective confirmation of the theatrical film’s Japan release without claiming every cinema. A fictional player may stay up, have a work/school conflict, miss/skip, later buy neither, or choose a DVD edition if funds and stock allow. Never infer a named member’s narration or scene presence without direct cast evidence, regional reception, subtitles, overseas access or player viewing. Research-only; no runtime, saves, replay or frozen-v0.11 change.',
  evidence: [
    ...[...sourceIds, officialDiscographySourceId].map((id) => `${base}sources.json#${id}`),
    ...claimIds.map((id) => `${base}claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    `data/research/2026-10-25-akb-milestones/events.json#akb-2010-documentary-to-be-continued-trailer-photo-diary-presale`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H395 initial import adds three sources, three claims and one group-only companion-TV/home-video route. H394’s theatrical release remains announcement-only at this checkpoint; the later premiere refinement adds same-day outcome evidence and shared member work. Existing official discography source S120 is reused.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 3; summary.claims += 3; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts, partial_mechanism: matrix.counts.partial_mechanism,
  gap: matrix.counts.gap, reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H395'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_research_batch_note = 'H395 initial import adds the scheduled NHK General companion documentary 「1ミリ先の未来」 and the official DVD catch-up route; actual NHK as-run, theatrical opening outcome and viewing remain unknown pending outcome evidence.';
summary.latest_batch = summary.latest_research_batch_note; summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_identities_added = 0; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_counts = { sources: 3, claims: 3, group_events_added: 1, group_events_updated: 1,
  member_event_candidates_added: 0, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.latest_batch_source_note = 'S1543 is the directly opened film-promotion leaflet with the NHK slot; S1544 is the directly opened ORICON/Nihon Monitor television archive; S1545 is the official 2011-02-19 DVD notice and retrospective theatrical-release confirmation. Existing official discography source S120 was reopened and reused for the 2011-04-22 DVD date.';
summary.latest_batch_note = 'Group-only scheduled media and later home-video access; no named cast, broadcast viewer, household reception or player encounter inferred.';
summary.latest_batch_member_names = []; summary.latest_batch_member_year_pairs = [];
summary.latest_batch_member_event_rows = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = {}; summary.latest_batch_new_member_year_names = [];
summary.latest_batch_new_member_years = 0; summary.latest_batch_member_event_rows_promoted = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_existing_group_events_enriched = 1;
summary.latest_batch_existing_group_events_linked = 0; summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_duplicate_member_rows_removed = 0; summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0; summary.latest_batch_runtime_changes = 0;
summary.h395_sources_added = 3; summary.h395_claims_added = 3; summary.h395_group_events_added = 1;
summary.h395_existing_group_events_updated = 1; summary.h395_member_event_candidates_added = 0;
summary.h395_member_years_added = 0; summary.h395_date_presence_facts_added = 0;
summary.h395_date_evidence_facts_added = 0; summary.h395_runtime_changed = false; summary.h395_matrix_rows_added = 1;

validator = validator.replaceAll(",'H394'].includes(researchSummary.latest_research_batch)", ",'H394','H395'].includes(researchSummary.latest_research_batch)");
need(validator.includes('historyMatrix.counts.rows===382&&historyMatrix.counts.checks===381&&historyMatrix.counts.gap===364&&sources.length===1540&&claims.length===1573&&groupEvents.length===1155'),
  'Cannot locate the H394 exact corpus assertion to make it cumulative.');
validator = validator.replace('historyMatrix.counts.rows===382&&historyMatrix.counts.checks===381&&historyMatrix.counts.gap===364&&sources.length===1540&&claims.length===1573&&groupEvents.length===1155',
  'historyMatrix.counts.rows>=382&&historyMatrix.counts.checks>=381&&historyMatrix.counts.gap>=364&&sources.length>=1540&&claims.length>=1573&&groupEvents.length>=1155');
validator = validator.replace("researchSummary.latest_research_batch==='H394'", "['H394','H395'].includes(researchSummary.latest_research_batch)");
const h395Check = `check('H395 separates the listed NHK late-night slot, later DVD access, and confirmed Japanese theatrical opening',()=>{
  const ids=['AKB15-S1543','AKB15-S1544','AKB15-S1545'], claimIds=['AKB15-C1574','AKB15-C1575','AKB15-C1576'];
  const event=groupEvents.find(x=>x.id==='akb-2011-documentary-one-millimeter-nhk-and-dvd-catch-up'), row=historyMatrix.rows.find(x=>x.id==='H395');
  const film=groupEvents.find(x=>x.id==='akb-2010-documentary-to-be-continued-trailer-photo-diary-presale');
  requireValue(ids.every(id=>sources.some(x=>x.id===id))&&sources.some(x=>x.id==='AKB15-S120'&&x.claims.includes(claimIds[1]))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H395 must retain the leaflet, listing, official DVD notice and reused official discography.');
  requireValue(event?.broadcast_schedule?.billing_date==='2011-01-08'&&event?.broadcast_schedule?.start.includes('2011-01-09 00:00')&&event?.broadcast_schedule?.status.includes('as-run unknown'),'H395 must preserve the midnight billing date and scheduled-only status.');
  requireValue(event?.home_video_route?.editions.length===2&&event?.home_video_route?.editions[0].price_yen===5040&&event?.home_video_route?.editions[1].distribution.includes('official shop only'),'H395 must preserve the two distinct DVD access/price routes.');
  requireValue(film?.planned_release?.status.includes('retrospectively confirms')&&claims.find(x=>x.id===claimIds[2])?.source_ids.includes('AKB15-S1545'),'H395 must update H394 with the later official release confirmation.');
  requireValue(event?.member_ids.length===0&&memberEvents.length===4176&&!memberEvents.some(x=>x.source_ids?.some(id=>ids.includes(id))),'H395 must remain group-only because its direct sources do not establish a named broadcast cast.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===383&&historyMatrix.counts.checks===382&&historyMatrix.counts.gap===365&&sources.length===1543&&claims.length===1576&&groupEvents.length===1156&&researchSummary.latest_research_batch==='H395'&&researchSummary.latest_batch_runtime_changed===false,'H395 totals must reconcile as research-only with no runtime change.');
  requireValue(matrixCountsAreCoherent&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.unique_member_identity_records===421,'H395 must preserve canonical-member counts and coherent matrix aggregates.');
});
`;
need(!validator.includes("check('H395 separates the listed NHK"), 'H395 validator case already exists.');
const h394Marker = "check('H394 separates the first documentary";
need(validator.includes(h394Marker), 'Cannot locate H394 validator insertion point.');
validator = validator.replace(h394Marker, `${h395Check}\n${h394Marker}`);

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events);
writeJson(files.members, memberEvents); writeJson(files.summary, summary); writeJson(files.matrix, matrix);
writeFileSync(resolve(root, files.validator), validator, 'utf8');
console.log(JSON.stringify({ batch: 'H395', sourcesAdded: 3, claimsAdded: 3,
  groupEventsAdded: 1, groupEventsUpdated: 1, memberCandidatesAdded: 0,
  memberYearsAdded: 0, dateFactsAdded: 0, matrix: matrix.counts,
  runtimeChanged: false, backupDir }, null, 2));
