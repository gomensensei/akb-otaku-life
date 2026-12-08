import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const sourceRows = [
  {
    id: 'AKB15-S941',
    title: 'AKB48公式：週刊AKB DVD Vol.1產品資料與收錄內容',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=133',
    published_at: '2009-11-14',
    publication_date_status: 'Official discography page gives the product release date as 2009-11-14; the page publication timestamp is not displayed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_catalogued_product_release_and_feature_list',
    observed_via: 'Official AKB48 discography entry lists 週刊AKB DVD Vol.1 release on 2009-11-14; two discs and 238 minutes; listed price 4,743円 before tax; episodes #1–#6 with broadcast dates 2009-07-10 through 2009-08-14; making-of and DVD-exclusive feature titles including named member topics. The entry documents the product/catalog, not universal distribution, every buyer’s access, or the unreviewed feature contents.',
    content_sensitivity: 'official product metadata and short feature titles; no private dialogue or member reaction inferred',
    rights_status: 'metadata_and_brief_titles_only; no video, article, or image mirrored',
    claims: ['AKB15-C938'],
  },
  {
    id: 'AKB15-S942',
    title: 'ORICON：AKB48 2009年7月電視出演資料（週刊AKB初回記錄）',
    url: 'https://www.oricon.co.jp/prof/385015/tv/p/56/',
    published_at: null,
    publication_date_status: 'ORICON profile archive page; original listing publication timestamp is not shown. It credits broadcast-information provider Nihon Monitor.',
    retrieved_at: '2026-10-28',
    source_level: 'B_archival_broadcast_listing_not_original_station_schedule',
    observed_via: 'The ORICON/Nihon Monitor archival TV listing contains 2009-07-10 週刊AKB, テレビ東京系列 17:30–18:00. The listing is retrospective and does not establish all affiliate areas, household reception, player awareness, or the episode’s complete cast.',
    content_sensitivity: 'public broadcast metadata only',
    rights_status: 'metadata_only; no schedule page or article text mirrored',
    claims: ['AKB15-C939'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C938',
    claim: 'AKB48官方唱片目錄把《週刊AKB DVD Vol.1》發售日列為2009-11-14，記錄雙碟共238分鐘及未稅標價4,743円，收錄2009-07-10至08-14的六集，另列DVD專用幕後與特典項目。特典目錄列出大島優子×宮崎美穂對談、前田敦子、小野恵令奈及渡辺麻友的項目名稱；本批未觀看節目或特典本身，不推論內容、反應、全員參與或海外發售可得性。',
    source_ids: ['AKB15-S941'],
    event_date: '2009-11-14',
    known_since: '2009-11-14',
    date_precision: 'Official catalog product release date; feature recording dates are not specified.',
    verification_status: 'verified_official_catalog_metadata_and_release_date; programme_and_dvd_extra_content_not_watched',
    claim_type: 'WEEKLY_AKB_DVD_VOLUME_1_RELEASE_AND_FEATURE_INDEX',
    module: 'GROUP_EVENTS_AND_MEMBER_PUBLIC_MEDIA_TOPICS',
    sensitivity: 'public_product_metadata',
    rights_status: 'metadata_and_brief_titles_only',
    content_review_status: 'Do not infer dialogue, personal reaction, full cast, universal access, or the contents of unviewed extras from their catalog titles.',
  },
  {
    id: 'AKB15-C939',
    claim: 'ORICONのAKB48テレビ出演アーカイブは、2009-07-10の「週刊akb」をテレビ東京系列17:30–18:00として掲載する。公式DVD目錄亦把同日列為第1集的放送日。ORICON頁面屬後來整理的出演資料，不是原播出電視台的同期節目表；它不證明各都道府縣均可收看、玩家家中可接收訊號或完整出演名單。',
    source_ids: ['AKB15-S941', 'AKB15-S942'],
    event_date: '2009-07-10',
    known_since: '2009-07-10',
    date_precision: 'The official DVD catalog identifies the first episode broadcast date; time and network label come from the later ORICON/Nihon Monitor archive.',
    verification_status: 'broadcast_date_officially_catalogued; time_and_network_from_retrospective_tv_listing; local_distribution_unknown',
    claim_type: 'WEEKLY_AKB_FIRST_BROADCAST_DATE_AND_ARCHIVED_SLOT',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'public_broadcast_metadata',
    rights_status: 'metadata_only',
    content_review_status: 'Do not treat a network-level listing as proof of a local affiliate, household reception, player viewing, or complete episode cast.',
  },
];

const people = [
  { name: '大島優子', id: 'akb-person:1cf17106cc30', cohort: '2期', generation: 2, feature: '今週の対談「大島優子×宮崎美穂」', shared: 'A DVD-exclusive conversation feature named both members; the conversation itself was not reviewed.' },
  { name: '宮崎美穂', id: 'akb-person:10c4d382c1d4', cohort: '5期', generation: 5, feature: '今週の対談「大島優子×宮崎美穂」', shared: 'A DVD-exclusive conversation feature named both members; the conversation itself was not reviewed.' },
  { name: '前田敦子', id: 'akb-person:6df6b6046973', cohort: '1期', generation: 1, feature: '前田敦子100の激白', shared: 'A DVD-exclusive feature is listed under this title; its content was not reviewed.' },
  { name: '小野恵令奈', id: 'akb-person:d97b20b602bd', cohort: '2期', generation: 2, feature: 'えれぴょんの愛の物語', shared: 'A DVD-exclusive feature is listed under this title; its content was not reviewed.' },
  { name: '渡辺麻友', id: 'akb-candidate:g3-watanabe-mayu', cohort: '3期', generation: 3, feature: '渡辺麻友「ショックだけど快感!」', shared: 'The official catalog places this title in an unreleased short-prank compilation; do not infer an actual reaction or private response.' },
];

const groupEventRows = [
  {
    id: 'akb-2009-weekly-akb-first-broadcast',
    generation: null,
    group_relation: 'AKB48 regular television variety programme; first episode date is listed in the official DVD catalog, with time/network label supplied by a later ORICON/Nihon Monitor TV archive.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-07-10',
    known_since: '2009-07-10',
    kind: 'regular_variety_programme_first_broadcast_and_archived_slot',
    source_ids: ['AKB15-S941', 'AKB15-S942'],
    claim_ids: ['AKB15-C939'],
    verification_status: 'official_catalogue_supports_episode_date; network/time from later broadcast-information archive; local reception and complete cast unknown',
    actual_attendance: 'not_applicable; this is a broadcast event, not an in-person appearance. No player viewing is asserted.',
    playability: 'research_only; a fictional player might watch if their local station carried the programme and their household, school, work, and schedule allowed; other players may first hear about it later or not encounter it.',
    scope_note: 'ORICON labels the slot テレビ東京系列 17:30–18:00, but no affiliate-by-prefecture map, international distribution, audience count, or complete episode cast is established. Keep the archived listing separate from the official DVD catalog.',
  },
  {
    id: 'akb-2009-weekly-akb-vol1-dvd-release-and-catch-up',
    generation: null,
    group_relation: 'Official 週刊AKB DVD Vol.1 product catalog and later access route for the first six listed broadcasts.',
    member_ids: people.map((person) => person.id),
    member_names_ja: people.map((person) => person.name),
    event_date: '2009-11-14',
    known_since: '2009-11-14',
    kind: 'official_variety_dvd_release_with_named_special_features',
    source_ids: ['AKB15-S941'],
    claim_ids: ['AKB15-C938'],
    verification_status: 'official_discography_catalogue_confirms_product_date_format_price_and_feature_titles; recorded video contents not inspected',
    actual_attendance: 'not_applicable; cataloged home-video release, not a live event or proof that a player purchased, owned, or watched it.',
    playability: 'research_only; a player may remember the live time slot, defer viewing, or encounter the six-episode collection later only if local product access and personal budget permit; no purchase is required or assumed.',
    scope_note: 'The page lists a pre-tax price of 4,743円, two discs/238 minutes, six episode dates, and DVD-specific extras. It does not establish local or overseas availability, actual household ownership, complete cast, or the contents of unviewed features.',
  },
];

const memberEventRows = people.map((person, index) => ({
  id: `akb15-member-h181-weekly-akb-dvd1-${index + 1}-${person.id.replaceAll(':', '-')}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  event_date: '2009-11-14',
  known_since: '2009-11-14',
  kind: 'official_dvd_catalogued_named_member_feature',
  topic_group: '2009_weekly_akb_dvd_vol1_special_feature_catalog',
  related_event_id: 'akb-2009-weekly-akb-vol1-dvd-release-and-catch-up',
  source_ids: ['AKB15-S941'],
  claim_ids: ['AKB15-C938'],
  verification_status: `Official AKB48 catalog lists the feature title 「${person.feature}」; ${person.shared}`,
  content_sensitivity: 'public_media_feature_metadata; no dialogue, performance detail, or emotional reaction inferred',
  member_year_counted: true,
  research_target_tier: 'One source-backed public media-topic candidate for the verified 2009 member-year; shared group media is acceptable and does not require more personal anecdotes.',
  participation_role: `The official DVD catalog lists 「${person.feature}」 as a DVD-exclusive feature title. ${person.shared}`,
  playability: 'research_only; the feature is a later home-video route, not proof the player bought, borrowed, or watched the DVD; local access and means are conditional.',
  date_precision: 'Dated to official DVD product release/catalog availability on 2009-11-14; feature production date is unknown.',
  scope_note: `This records the official cataloged media feature only: ${person.shared} Do not extrapolate a real member's private personality, reaction to the player, or unseen dialogue.`,
}));

const historyRow = {
  id: 'H181',
  subject: '2009年《週刊AKB》首播與DVD後看路徑：放學、工時及地域電視接觸',
  year_range: '2009',
  claim_ids: ['AKB15-C938', 'AKB15-C939'],
  claim_source: `${pack}/claims.json`,
  research_status: 'The official AKB48 discography catalog dates DVD Vol.1 to 2009-11-14, lists the first six episode dates beginning 2009-07-10, two discs/238 minutes and a 4,743円 pre-tax price, and names five members in DVD-exclusive feature titles. ORICON/Nihon Monitor’s later TV archive lists the first date at 17:30–18:00 on テレビ東京系列. The local affiliate map, international access, full cast, and contents of unviewed features remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official DVD catalog evidence separate from the later ORICON/Nihon Monitor time-slot archive. Treat 2009-07-10 as the first episode date and 17:30–18:00 as an archived network-level listing, not proof every prefecture, household, or overseas player could receive it. The 2009-11-14 DVD catalog gives price, length, six listed episodes and special-feature titles, but does not prove sale in every region or that a player could afford, bought, or watched it. Named member rows record catalog titles only, not the contents of unseen extras or private reactions. Preserve the 2009 member-year topic candidates with verified identities or existing candidates; do not assert a complete broadcast cast, universal viewership, or new active-membership interval. Students, workers, caregivers, remote viewers, and people without access may watch later, hear about it, skip it, or never encounter it. No choice requires spending money or increases member affection. All player branches remain research-only until implemented and played.',
  evidence: [
    `${pack}/sources.json#AKB15-S941`,
    `${pack}/sources.json#AKB15-S942`,
    `${pack}/claims.json#AKB15-C938`,
    `${pack}/claims.json#AKB15-C939`,
    `${pack}/events.json#akb-2009-weekly-akb-first-broadcast`,
    `${pack}/events.json#akb-2009-weekly-akb-vol1-dvd-release-and-catch-up`,
    ...memberEventRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'docs/research/akb-2009-weekly-akb-broadcast-and-dvd-h181.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research/story design only. No runtime, save, replay, regional TV-affiliate map, product-distribution map, or player viewing outcome is implemented or tested.',
};

const expectedCounts = { sources: 940, claims: 937, events: 757, memberEvents: 2870 };
if (sources.length !== expectedCounts.sources || claims.length !== expectedCounts.claims || events.length !== expectedCounts.events || memberEvents.length !== expectedCounts.memberEvents) throw new Error('H181 base counts changed; re-audit before applying');
if (historyMatrix.rows.some((row) => row.id === 'H181')) throw new Error('H181 already exists; refusing to duplicate the research batch');
if (sourceRows.some((row) => sources.some((existing) => existing.id === row.id))) throw new Error('H181 source IDs already exist');
if (claimRows.some((row) => claims.some((existing) => existing.id === row.id))) throw new Error('H181 claim IDs already exist');
if (groupEventRows.some((row) => events.some((existing) => existing.id === row.id))) throw new Error('H181 group-event IDs already exist');
if (memberEventRows.some((row) => memberEvents.some((existing) => existing.id === row.id))) throw new Error('H181 member-event IDs already exist');

for (const person of people) {
  const identity = coverage.members.find((member) => member.id === person.id);
  const year = coverage.member_years.find((row) => row.id === `${person.id}@2009`);
  if (!identity || !identity.cohort_labels.includes(person.cohort) || !year) throw new Error(`H181 must reuse an existing cohort identity and verified 2009 member-year for ${person.name}`);
}

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...groupEventRows);
memberEvents.push(...memberEventRows);
historyMatrix.rows.push(historyRow);
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.id !== 'H19').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({
  batch: 'H181',
  sourcesAdded: sourceRows.length,
  claimsAdded: claimRows.length,
  groupEventsAdded: groupEventRows.length,
  memberEventCandidatesAdded: memberEventRows.length,
  distinctMemberYearsAdded: 0,
  memberFeatures: memberEventRows.map((row) => `${row.member_name_ja}: ${row.topic_group}`),
  totalSources: sources.length,
  totalClaims: claims.length,
  totalGroupEvents: events.length,
  totalMemberEventCandidates: memberEvents.length,
  historyMatrixRows: historyMatrix.counts.rows,
  historyMatrixChecks: historyMatrix.counts.checks,
}, null, 2));
