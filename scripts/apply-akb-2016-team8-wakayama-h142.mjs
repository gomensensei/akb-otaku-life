import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const personId = (name) => `akb-person:${createHash('sha256').update(name).digest('hex').slice(0, 12)}`;

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const findPerson = (name) => {
  const person = stagedMembers.find((row) => row.name_ja === name);
  if (!person) throw new Error(`Missing canonical member identity: ${name}`);
  return person;
};

const cast = [
  '本田仁美','清水麻璃亜','髙橋彩音','吉川七瀬','小栗有以','小田えりな','佐藤栞','左伴彩佳',
  '永野芹佳','太田奈緒','山田菜々美','山本瑠香','大西桃香','濵咲友菜','中野郁海','谷口もか',
];
const helpers = ['谷優里'];
const allParticipants = [...cast, ...helpers];
const personIds = (names) => names.map((name) => findPerson(name).id);

const newSources = [
  {
    id: 'AKB15-S819',
    title: 'AKB48 Team 8官方：和歌山県公演完場回顧',
    url: 'https://www.akb48team8.jp/report/kansai/20160209-223275297443318.php',
    published_at: '2016-02-09',
    publication_date_status: 'Official post-event report dated February 9, 2016; directly opened and reviewed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_wakayama_tour_post_event_report_directly_opened',
    observed_via: 'The report confirms the January 30, 2016 Wakayama stop held daytime and night performances at 和歌山県民文化会館. It names 16 principal performers and separately lists 谷優里 as a helper appearing in part. The report describes the local representative 山本瑠香 opening with different songs in the two shows, group songs, skits, MC segments, a regional contest, the next Niigata stop announcement, and a public family-letter scene. The article headline uses 「初のセンター」, while the body does not define the scope of that phrase; the dataset therefore does not turn it into a formal single-selection center claim.',
    content_sensitivity: 'public_group_performance_and_summarized_public_family_letter; no letter text reproduced',
    claims: ['AKB15-C816', 'AKB15-C817'],
  },
  {
    id: 'AKB15-S820',
    title: 'AKB48 Team 8官方成員活動檔案：和歌山場兩個後續照片頁索引',
    url: 'https://www.akb48team8.jp/report/member/0040.php?p=2',
    published_at: null,
    publication_date_status: 'Maintained official member activity archive, page 2, directly reviewed on October 28, 2026. The archive lists two separate February 9, 2016 entries; individual article bodies were not retrievable in the web research interface.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_member_archive_listing_directly_reviewed_metadata_only',
    observed_via: 'The official archive lists, both dated 2016-02-09, 「全国ツアー 和歌山県公演中にメンバーが撮影した写真を公開中！」 and 「全国ツアー 和歌山県公演のオフショットを公開中！」 with distinct article links. This supports separate publication entries only; the image contents, photographer names, player access and player viewing are not asserted.',
    content_sensitivity: 'official_photo_publication_metadata_only; images not copied',
    claims: ['AKB15-C818'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C816',
    claim: 'AKB48 Team 8官方完場回顧確認2016年1月30日於和歌山県民文化會館舉行晝、夜兩場，列出16名主cast，並另註谷優里以協助成員身分部分出演。完場報告不證明個別玩家取得門票或實際到場。',
    source_ids: ['AKB15-S819'],
    event_date: '2016-01-30',
    known_since: '2016-02-09',
    date_precision: 'The post-event report states January 30, 2016 and confirms both daytime and night shows; its publication date sets the supported retrospective knowledge date.',
    verification_status: 'verified_official_post_event_report',
    claim_type: 'GROUP_PERFORMANCE_OUTCOME',
    module: 'GROUP_EVENTS',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'publisher_text_reviewed',
  },
  {
    id: 'AKB15-C817',
    claim: '官方回顧記錄和歌山代表山本瑠香在晝、夜前座分別演唱《右肩》及《夕陽を見ているか？》，並列關西成員歌曲、地域對決、ハマセリ短劇與兩場不同MC；正文亦記載下一站新潟的宣布及一段公開家書環節。文章標題使用「初のセンター」，但正文沒有交代此處Center的具體範圍，因此不當作已核實的單曲選拔或正式職位。',
    source_ids: ['AKB15-S819'],
    event_date: '2016-01-30',
    known_since: '2016-02-09',
    date_precision: 'Details are attributed to the dated official retrospective; exact in-show timings are not given.',
    verification_status: 'verified_official_reported_programme; headline_scope_ambiguous',
    claim_type: 'GROUP_PROGRAMME_AND_PUBLIC_STAGE_ROLES',
    module: 'GROUP_EVENTS',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'publisher_text_reviewed; no letter text copied',
  },
  {
    id: 'AKB15-C818',
    claim: 'AKB48 Team 8官方成員活動檔案列出兩篇和歌山県公演相關的照片發布入口，兩篇均標示2016年2月9日；一篇標題稱公演中成員拍攝的照片公開，另一篇標題稱公演後照公開。檔案索引不足以確認照片內容、攝影者、各地可及性或任何玩家實際看過。',
    source_ids: ['AKB15-S820'],
    event_date: '2016-02-09',
    known_since: '2016-02-09',
    date_precision: 'The official archive displays both entry dates as February 9, 2016; article body details were not independently reviewed.',
    verification_status: 'verified_official_archive_listing_metadata_only',
    claim_type: 'LATER_MEDIA_ACCESS_LISTING',
    module: 'GROUP_EVENTS',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'official_listing_titles_reviewed; linked article bodies unavailable',
  },
];

const event = (row) => ({ generation: null, playability: 'research_only', ...row });
const eventIds = [
  'akb-2016-team8-wakayama-tour-completed',
  'akb-2016-team8-wakayama-member-photo-entry-listed',
  'akb-2016-team8-wakayama-offshot-entry-listed',
];
const newEvents = [
  event({
    id: eventIds[0],
    group_relation: 'H140公布的和歌山站在官方完場報告中成為兩場地域主題演出，地方代表與多種舞台環節交織。',
    member_ids: personIds(allParticipants), member_names_ja: allParticipants,
    event_date: '2016-01-30', known_since: '2016-02-09',
    related_event_ids: ['akb-2015-team8-wakayama-tour-stop-announcement'],
    kind: 'completed_wakayama_two_show_tour_and_regional_programme',
    source_ids: ['AKB15-S819'], claim_ids: ['AKB15-C816', 'AKB15-C817'],
    verification_status: 'Official retrospective confirms the two completed shows and distinguishes 16 principal performers from 谷優里, listed separately as a helper.',
    actual_attendance: 'The official report describes 山本瑠香 opening with 「右肩」 at the matinee and 「夕陽を見ているか？」 at night with 太田奈緒 on piano; it also reports regional songs, different MC segments, a Kansai win in both regional contests, the ハマセリ comedy pair, and a public family-letter scene. The report’s headline says 「初のセンター」, but the body does not define that label.',
    scope_note: 'A completed public event is not proof that the player could obtain a ticket, attended, watched a later recap, or shared the reported emotional response. The headline’s Center wording is not expanded into a single-selection or official-role fact.',
  }),
  event({
    id: eventIds[1], group_relation: '官方成員檔案在和歌山公演後列出一篇成員拍攝照片的發布入口。',
    member_ids: [], member_names_ja: [], event_date: '2016-02-09', known_since: '2016-02-09',
    related_event_ids: [eventIds[0]], kind: 'wakayama_member_taken_photo_release_entry_listed',
    source_ids: ['AKB15-S820'], claim_ids: ['AKB15-C818'],
    verification_status: 'Official archive listing supports a separately titled dated article entry only; linked article body and image metadata were unavailable.',
    actual_attendance: 'This is an optional later information entry, not a new performance or proof that a player saw the photos.',
  }),
  event({
    id: eventIds[2], group_relation: '同日官方檔案另列和歌山公演後照發布入口，與成員拍攝照片頁分開保存。',
    member_ids: [], member_names_ja: [], event_date: '2016-02-09', known_since: '2016-02-09',
    related_event_ids: [eventIds[0]], kind: 'wakayama_offshot_release_entry_listed',
    source_ids: ['AKB15-S820'], claim_ids: ['AKB15-C818'],
    verification_status: 'Official archive listing supports a second separately titled dated article entry only; linked article body and image metadata were unavailable.',
    actual_attendance: 'The separate listing offers a possible retrospective encounter without implying access, image contents, or viewing.',
  }),
];

const roleNotes = {
  '太田奈緒': 'The official report names her piano accompaniment for the night opening and says she announced the next Niigata stop on behalf of Team 8.',
  '佐藤栞': 'The official report names her as the matinee solo MC host.',
  '小栗有以': 'The official report names her as the night solo MC host and describes a harmonica segment.',
  '永野芹佳': 'The official report identifies her and 濵咲友菜 as the ハマセリ comedy pair.',
  '濵咲友菜': 'The official report identifies her and 永野芹佳 as the ハマセリ comedy pair.',
  '山本瑠香': 'The official report identifies the Wakayama representative as opening both shows with different solo songs; the headline’s 「初のセンター」 scope is left unresolved.',
  '谷優里': 'The official report separately lists her as a helper who participated in part and read a public letter at the night show.',
};
const newMemberEvents = allParticipants.map((name) => {
  const person = findPerson(name);
  return {
    id: `akb15-member-h142-wakayama-${person.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: name,
    event_date: '2016-01-30', known_since: '2016-02-09',
    kind: 'official_named_member_topic_wakayama_team8_tour',
    topic_group: 'akb_2016_team8_wakayama_tour_shared_performance',
    related_event_id: eventIds[0], source_ids: ['AKB15-S819'], claim_ids: ['AKB15-C816', 'AKB15-C817'],
    verification_status: `H142 official post-event report names ${name} in the Wakayama event; ${roleNotes[name] ?? 'one shared group performance topic only; no independent personal highlight inferred'}`,
    content_sensitivity: 'public_group_performance_and_reported_public_stage_role',
    member_year_counted: true,
    research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; the player may attend a separately announced show if eligible, learn about it later, follow a documented public recap, defer 推し choice, choose another interest or skip',
    date_precision: 'The dated official post-event report supports this specific 2016 performance only; it does not establish formal accession, departure, or uninterrupted membership.',
    scope_note: `和歌山県公演. ${roleNotes[name] ?? 'A shared group-performance credit is not an independent personal highlight.'} This source-supported topic is not proof of player access, attendance or reaction.`,
  };
});

const oldSourceIds = new Set(sources.map((row) => row.id));
const oldClaimIds = new Set(claims.map((row) => row.id));
const oldEventIds = new Set(events.map((row) => row.id));
const oldMemberIds = new Set(memberEvents.map((row) => row.id));
const sourcesUpserted = upsert(sources, newSources);
const claimsUpserted = upsert(claims, newClaims);
const eventsUpserted = upsert(events, newEvents);
const memberEventsUpserted = upsert(memberEvents, newMemberEvents);
const unrelatedTourIndex = sourcesUpserted.find((row) => row.id === 'AKB15-S808');
if (unrelatedTourIndex) unrelatedTourIndex.claims = unrelatedTourIndex.claims.filter((id) => id !== 'AKB15-C816');
for (const row of newMemberEvents) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2016])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific official Team 8 performance; no formal accession or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H142 official report records ${row.member_name_ja} in a dated 2016 public performance; membership boundaries remain unknown.`,
    scope: 'This supports presence in the reported performance only; it does not establish accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h142 = {
  id: 'H142', subject: '2016年Team 8和歌山県巡演完場與官方後續照片入口', year_range: '2016',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'One directly opened official post-event report confirms both January 30 Wakayama shows, names 16 principal performers and separately lists one helper, and documents the public programme. A directly reviewed official member archive lists two separate February 9 photo-entry titles, but the linked photo pages were not readable in the research interface; only listing metadata is claimed. Seventeen member rows are shared cast credits, not 17 individual highlights. H140 announcement, completed event, and later information entries remain separate; tickets, player access, attendance and reactions are unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把H140於2015-10-03預告的和歌山站連到官方2016-01-30晝夜場完場回顧；保存16名主cast與另列協助的谷優里，依官方正文記錄舞台曲目、具名MC／短劇與地域對抗。標題「初のセンター」不擴寫成單曲選拔或正式職位。官方成員檔案另列2016-02-09兩篇照片入口，因連結正文無法讀取，只記日期、標題及入口存在，不猜影像內容／攝影者／可及性。新增17筆共享成員題材、3個團體時間線事件；活動出席、票務結果、媒體觸達與玩家情緒均unknown；全部research-only，runtime／存檔／replay不變。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2016-team8-wakayama-tour-h142.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. The dated retrospective establishes completion. Do not infer audience access or viewer behavior from the official report or archive listing.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H142'), h142];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sourcesUpserted);
write(`${pack}/claims.json`, claimsUpserted);
write(`${pack}/events.json`, eventsUpserted);
write(`${pack}/member-events.json`, memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h142-apply-summary.json', {
  batch: 'H142', sources_added: newSources.filter((row) => !oldSourceIds.has(row.id)).length,
  claims_added: newClaims.filter((row) => !oldClaimIds.has(row.id)).length,
  group_events_added: newEvents.filter((row) => !oldEventIds.has(row.id)).length,
  member_event_rows_added: newMemberEvents.filter((row) => !oldMemberIds.has(row.id)).length,
  distinct_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  member_year_pairs: [...new Set(newMemberEvents.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`))].length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H142', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h142_member_event_rows: newMemberEvents.length, identities: stagedMembers.length, matrix: matrix.counts }));
