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
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const ids = {
  sony: 'AKB15-S315',
  radioReport: 'AKB15-S521',
  indexedLiveReport: 'AKB15-S522',
  regionalTv: 'AKB15-C503',
  asadesu: 'AKB15-C504',
  radio: 'AKB15-C505',
  canalCityLead: 'AKB15-C506',
};
const events = {
  regionalTv: 'akb-2007-regional-tv-story-vol2-schedule',
  asadesu: 'akb-2007-kbc-asadesu-campaign-followup-schedule',
  radio: 'akb-2007-kbc-radio-festa-daimaru-public-broadcast',
  canalCityLead: 'akb-2007-kbc-canal-city-campaign-live-index-lead',
};

const sources = [
  {
    id: ids.radioReport,
    title: 'AKB48＠メモリスト：福岡イベント（8/4）その2 ラジオトーク',
    url: 'https://akb48.blog.fc2.com/blog-entry-663.html',
    published_at: '2007-08-08T23:34:00+09:00',
    publication_date_status: 'The contemporaneous page displays 2007-08-08 23:34 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_attendee_contributor_report',
    observed_via: 'The page was directly opened in an earlier retrieval. The blog says the radio account was contributed by a Fukuoka friend who had attended the theater three times. It identifies the 2007-08-04 KBC radio-festa Water and Green special at Daimaru Passage Plaza, names 梅田彩佳, 渡辺麻友, 小野恵令奈 and 高橋みなみ as guests, and gives a 12:35–12:55 segment heading. This is one contributor account, not a station log or audience count. A separate same-day report index gives a different end time; preserve the discrepancy. A fresh direct recheck on 2026-10-26 returned HTTP 403; the saved earlier direct-reading summary is retained, and partial search-index excerpts remain accessible.',
    content_sensitivity: 'public_professional_event_and_attributed_fan_observation; no member-private claims',
    claims: [ids.radio],
  },
  {
    id: ids.indexedLiveReport,
    title: 'AKB48＠メモリスト：福岡イベント（8/4）その3 イベント全体',
    url: 'https://akb48.blog.fc2.com/blog-entry-665.html',
    published_at: '2007-08-09T23:16:00+09:00',
    publication_date_status: 'Date/time is visible in search-index excerpts; the original page returned HTTP 403 on direct retrieval in this run, so the timestamp and text remain provisional until the source page can be reviewed.',
    retrieved_at: '2026-10-26',
    source_level: 'C_search_index_excerpt_of_contemporaneous_attendee_submission_not_directly_retrieved',
    observed_via: 'The direct page request returned HTTP 403. Search-index excerpts identify the article as a report by an 18-year-old Fukuoka high-school student who had not yet visited the AKB48 theater, and show a 14-name event roster plus a program outline for the 2007-08-04 KBC Water and Green campaign at Canal City Hakata. Two roster spellings do not safely resolve to canonical member names (「中里里菜」 and 「峰岸みなみ」); do not normalize them silently. This is a research lead, not verified lineup evidence.',
    content_sensitivity: 'public_event_search_index_excerpt; contributor is not named here; no private fan data retained',
    claims: [ids.canalCityLead],
  },
];

const claims = [
  {
    id: ids.regionalTv,
    claim: 'Sony Music Online Japanの公式AKB48メディア案内ページは「AKB48物語 Vol.2～東京・秋葉原から全国へ。ウワサの少女たちが目指す場所。～」について、東京MX、千葉テレビ、テレビ神奈川、テレビ埼玉、札幌テレビ、宮城テレビ、中部日本放送、毎日放送、新潟総合テレビ、静岡放送、山陽放送、広島テレビ、福岡放送の13局と地域別放送枠を列記する。枠は2007-01-27から02-04にまたがる。ページの元の公開／更新日は不明で、欄末に番組休止・時間変更の可能性も明記されているため、放送完了や視聴可能性の証明とはしない。',
    source_ids: [ids.sony],
    event_date: '2007-01-27/2007-02-04',
    known_since: null,
    date_precision: 'Archived official media schedule lists regional slots; original posting/update time unknown; slot dates are not verified completion dates.',
    verification_status: 'verified_archived_official_regional_tv_schedule_13_listed_stations; original_announcement_time_and_broadcast_completion_unknown',
    scope: 'Use as evidence that the label page listed region-specific potential discovery routes, not that all Japan was covered or that a specific household could receive/watch the programme. Preserve each station/date and the schedule-change caveat. Do not add member candidates because this schedule entry gives no named programme lineup.',
  },
  {
    id: ids.asadesu,
    claim: 'Sony Music Online JapanのAKB48メディア案内ページは2007-08-08 6:25–8:00のKBC「アサデス。」欄に「AKB水と緑のキャンペーンの模様などオンエアー。梅田がリポーターとして出演」と記す。これは公式メディアページ上の放送予定／案内であり、ページの元の公開日も実際の放送完了もこの記載だけでは確定しない。',
    source_ids: [ids.sony],
    event_date: '2007-08-08',
    known_since: null,
    date_precision: 'Official media listing gives broadcast date/time; original listing publication/update time and completed airing are unknown.',
    verification_status: 'verified_archived_official_local_tv_listing_for_umeda_reporter; announcement_time_and_airing_completion_unknown',
    scope: 'Keep separate from the 2007-08-04 radio appearance. It is a KBC programme listing naming 梅田彩佳 as reporter; do not treat as proof of completed broadcast, the report contents, all-region carriage, or player access.',
  },
  {
    id: ids.radio,
    claim: '2007-08-08 23:34 JST公開の記事は、執筆者の友人による2007-08-04のKBCラジオフェスタ「水と緑のキャンペーン」公開トーク報告を掲載する。本文は大丸パサージュ広場と梅田彩佳・渡辺麻友・小野恵令奈・高橋みなみを記し、イベント見出しの終了時刻は12:55としている。記事は一人の寄稿者による同時期の観覧記録であり、KBCの公式放送記録や全出演者一覧ではない。',
    source_ids: [ids.radioReport],
    event_date: '2007-08-04',
    known_since: '2007-08-08',
    date_precision: 'Event date is stated in the contemporaneous report title/body; article timestamp is 2007-08-08 23:34 JST.',
    verification_status: 'one_contemporaneous_contributor_attendee_report_names_four_radio_guests_and_daimaru_venue; no_independent_station_log',
    scope: 'Count one shared 2007 campaign/radio topic per named person. Keep the eyewitness attribution and event time limits. The same-day event overview search excerpt gives a 12:50 end time; do not resolve the 12:50/12:55 difference without retrieving that page.',
  },
  {
    id: ids.canalCityLead,
    claim: '検索インデックスに残る2007-08-09付「福岡イベント（8/4）その3」の抜粋は、福岡の18歳高校生寄稿者（劇場未訪問）による、2007-08-04キャナルシティ博多のKBC「水と緑のキャンペーン」報告と14名の参加者一覧を示す。ただし元ページは今回HTTP 403で直接確認できず、一覧に「中里里菜」「峰岸みなみ」というcanonical名簿へ安全に照合できない表記がある。これは地域の新規ファン経路を調べるための未照合手掛かりであり、実施記録・完全出演者名簿・個人題材の根拠にはまだ使わない。',
    source_ids: [ids.indexedLiveReport],
    event_date: '2007-08-04',
    known_since: null,
    date_precision: 'Search-index excerpt only; event date and report timestamp await direct-page recovery.',
    verification_status: 'provisional_search_index_excerpt_direct_fetch_403_roster_and_event_unreconciled',
    scope: 'Keep the Fukuoka high-school story as a research lead, not a population pattern. Do not infer free entry, the whole live cast, ticket rules, attendance totals, member reactions, or that a player could attend. Keep the two unresolved spellings out of canonical member IDs and counted topics.',
  },
];

const people = [
  ...read(`${chronologyDir}/staged-members.json`),
  ...read(`${dataDir}/member-discoveries.json`),
];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const radioNames = ['梅田彩佳', '渡辺麻友', '小野恵令奈', '高橋みなみ'];
const provisionalNames = ['大島優子', '秋元才加', '大島麻衣', '篠田麻里子', '板野友美', '河西智美', '宮澤佐江', '増田有華'];
for (const name of [...radioNames, ...provisionalNames]) {
  if (!byName.has(name)) throw new Error(`Missing canonical/exploratory identity for H81 name ${name}`);
}
const generationOf = (person) => Number(String(person.cohort).match(/^([\d.]+)期$/)?.[1] ?? 0);
const topic = 'kbc_water_green_fukuoka_campaign_2007-08-04';
const candidate = (person, { idSuffix, kind, sourceIds, claimIds, relatedEventId, knownSince, counted, verification, scope, eventDate = '2007-08-04', datePrecision }) => {
  const generation = generationOf(person);
  if (!generation) throw new Error(`No numeric cohort identity for H81 member ${person.name_ja}`);
  const priority = (person.research_priority_groups ?? []).includes('historical_kami8');
  return {
    id: `akb15-member-2007-kbc-${idSuffix}-${person.id.split(':')[1]}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: person.name_ja,
    event_date: eventDate,
    known_since: knownSince,
    kind,
    topic_group: topic,
    related_event_id: relatedEventId,
    source_ids: sourceIds,
    claim_ids: claimIds,
    verification_status: verification,
    content_sensitivity: 'public_professional_event_and_attributed_fan_access; no private member-player relationship inferred',
    member_year_counted: counted,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
    playability: 'research_only; no runtime trigger, player eligibility, entry rule, signal reach or attendance is verified',
    date_precision: datePrecision ?? (counted ? '2007-08-04 event date reported in the contemporaneous guest-account article; this is a one-date presence slice only' : '2007-08-04 date appears only in an indexed excerpt whose original page was not directly retrieved; do not count as verified member-year evidence'),
    scope_note: scope,
  };
};

const memberEvents = radioNames.map((name) => candidate(byName.get(name), {
  idSuffix: 'radio',
  kind: 'member_named_in_contemporaneous_fukuoka_radio_event_report',
  sourceIds: [ids.radioReport],
  claimIds: [ids.radio],
  relatedEventId: events.radio,
  knownSince: '2007-08-08',
  counted: true,
  verification: 'one_contemporaneous_contributor_report_names_member_as_radio_guest_at_daimaru_passage_plaza; no_station_log_added',
  scope: 'One shared local campaign/radio topic for this member-year. Count only the named public radio appearance reported by the contributor. Do not infer travel from another prefecture, live-show participation at Canal City, player attendance, or any private interaction.',
}));
memberEvents.push(...provisionalNames.map((name) => candidate(byName.get(name), {
  idSuffix: 'indexed-live-lead',
  kind: 'unverified_member_name_in_search_index_only_campaign_roster_candidate',
  sourceIds: [ids.indexedLiveReport],
  claimIds: [ids.canalCityLead],
  relatedEventId: events.canalCityLead,
  knownSince: null,
  counted: false,
  verification: 'search_index_excerpt_only_source_page_returned_403_not_counted_pending_direct_review',
  scope: 'Provisional name association from the indexed roster excerpt only. Do not add to annual topic coverage, event triggers, cast lists, or story facts until the original page and spelling are reviewed.',
})));
const umeda = byName.get('梅田彩佳');
memberEvents.push(candidate(umeda, {
  idSuffix: 'asadesu-scheduled-followup',
  kind: 'member_named_in_archived_official_local_tv_schedule_candidate',
  sourceIds: [ids.sony],
  claimIds: [ids.asadesu],
  relatedEventId: events.asadesu,
  knownSince: null,
  counted: false,
  eventDate: '2007-08-08',
  datePrecision: '2007-08-08 6:25–8:00 is a scheduled KBC broadcast slot in the archived official media listing; listing date and completed airing are unknown; no member-year count or date-specific presence slice is asserted',
  verification: 'archived_official_media_page_lists_umeda_as_reporter_for_scheduled_kbc_program; listing_publication_date_and_airing_completion_unknown',
  scope: 'This is a separately scheduled TV follow-up, not another confirmed appearance or an additional counted campaign topic. The page does not establish when players could first know the listing or whether the broadcast completed.',
}));

const groupEvents = [
  {
    id: events.regionalTv,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-01-27/2007-02-04',
    known_since: null,
    kind: 'regional_tv_documentary_schedule',
    source_ids: [ids.sony],
    claim_ids: [ids.regionalTv],
    verification_status: 'official_artist_media_page_lists_13_local_station_slots; original_announcement_date_and_completed_airings_unknown',
    actual_attendance: 'No viewer or broadcast completion ledger. The row records the official media-page schedule only.',
    scope_note: 'The 13 named stations are only the stations listed on the page, not a complete national coverage map. Preserve each market’s scheduled date/time and the page warning that slots may change.',
    playability: 'research_only; regional discovery route, age fit, reception, actual airing and player knowledge are not calibrated or implemented',
  },
  {
    id: events.asadesu,
    generation: 2,
    member_ids: [umeda.id],
    member_names_ja: ['梅田彩佳'],
    event_date: '2007-08-08',
    known_since: null,
    kind: 'kbc_asadesu_campaign_report_schedule',
    source_ids: [ids.sony],
    claim_ids: [ids.asadesu],
    verification_status: 'archived_official_media_page_schedule_names_umeda_as_reporter; publication_time_and_completion_unknown',
    actual_attendance: 'A programme listing says KBC Asadesu would cover campaign material and name 梅田 as reporter; completed airing is unverified.',
    scope_note: 'A local TV follow-up listing, kept distinct from the Aug. 4 radio appearance. The original schedule publication date and the exact material aired are unknown.',
    playability: 'research_only; do not trigger before a verified player knowledge window or imply every Fukuoka household watched',
  },
  {
    id: events.radio,
    generation: null,
    member_ids: radioNames.map((name) => byName.get(name).id),
    member_names_ja: radioNames,
    event_date: '2007-08-04',
    known_since: '2007-08-08',
    kind: 'kbc_radio_festa_water_green_public_talk',
    source_ids: [ids.radioReport, ids.indexedLiveReport],
    claim_ids: [ids.radio, ids.canalCityLead],
    verification_status: 'one_direct_contemporaneous_contributor_report_names_four_radio_guests; separate_indexed_same_day_overview_has_time_discrepancy_and_is_unretrieved',
    actual_attendance: 'A contributor’s report places four named guests at Daimaru Passage Plaza for the KBC radio-festa Water and Green special. The article heading gives 12:35–12:55; a separate indexed overview gives 12:35–12:50. Keep the end time unresolved and do not treat either report as an audited schedule.',
    scope_note: 'The event is at Daimaru Passage Plaza in Fukuoka city, not the reported Canal City Hakata live stage. The four-person appearance is supported by the directly opened contributor report; any broader campaign programme or audience estimates remain excluded.',
    playability: 'research_only; possible local radio/public-event contact is a design lead, not a verified access right or player attendance',
  },
  {
    id: events.canalCityLead,
    generation: null,
    member_ids: [...radioNames, ...provisionalNames].map((name) => byName.get(name).id),
    member_names_ja: [...radioNames, ...provisionalNames],
    event_date: '2007-08-04',
    known_since: null,
    kind: 'provisional_kbc_campaign_live_from_search_index_excerpt',
    source_ids: [ids.indexedLiveReport],
    claim_ids: [ids.canalCityLead],
    verification_status: 'provisional_search_index_excerpt; direct page fetch returned 403; 14-name list includes two unresolved spellings; not accepted as complete lineup',
    actual_attendance: 'The search-index excerpt says a local high-school contributor described a Canal City Hakata campaign event. The source page was not directly retrieved; event details, roster and completion remain provisional.',
    scope_note: 'The excerpt is a lead to recover the original report. Do not merge this provisional Canal City list with the separately reported Daimaru radio guests, treat 12 mapped names as a complete cast, or claim the student story represents Fukuoka fans generally.',
    playability: 'research_only; keep all associated names uncounted until the source page is directly reviewed and spellings are resolved',
  },
];

const presence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2007-08-04',
  interval_type: 'date-specific public radio guest appearance reported by one contemporaneous contributor; no continuous interval inferred',
  source_ids: [ids.radioReport],
  verification_status: 'one_contemporaneous_contributor_names_member_at_the_2007-08-04_KBC_radio_event; no station log or continuous membership interval inferred',
  scope: 'This records one reported public appearance on 2007-08-04 only. It does not establish formal accession, the Canal City live lineup, travel origin, or attendance by a player.',
};
const mergePresence = (intervals, addition) => {
  const prior = intervals.filter((row) => row.activity_presence_at === addition.activity_presence_at);
  if (!prior.length) return [...intervals, addition];
  const merged = {
    ...prior[0],
    source_ids: [...new Set([...prior.flatMap((row) => row.source_ids ?? []), ...addition.source_ids])],
    verification_status: [...new Set([...prior.map((row) => row.verification_status).filter(Boolean), addition.verification_status])].join('; '),
    scope: [...new Set([...prior.map((row) => row.scope).filter(Boolean), addition.scope])].join('; '),
  };
  return [...intervals.filter((row) => row.activity_presence_at !== addition.activity_presence_at), merged];
};
const staged = read(`${chronologyDir}/staged-members.json`);
const discoveries = read(`${dataDir}/member-discoveries.json`);
for (const name of radioNames) {
  const person = staged.find((row) => row.name_ja === name) ?? discoveries.find((row) => row.name_ja === name);
  if (!person) throw new Error(`No shared roster row for radio guest ${name}`);
  person.membership_intervals_verified = mergePresence(person.membership_intervals_verified ?? [], presence);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ids.radioReport])];
  person.verification_status = [...new Set([person.verification_status, 'H81 one contemporaneous KBC radio-event contributor names a date-specific appearance; no continuous interval inferred'].filter(Boolean))].join('; ');
  for (const path of person.cohort_memberships ?? []) {
    if (path.cohort_label !== person.cohort) continue;
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2007])].sort((a, b) => a - b);
    path.membership_intervals_verified = mergePresence(path.membership_intervals_verified ?? [], presence);
    path.source_ids = [...new Set([...(path.source_ids ?? []), ids.radioReport])];
    path.verification_status = [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : path.verification_status ? [path.verification_status] : []), 'H81 date-specific public radio event presence; no continuous interval inferred'])];
  }
}

const sourceRows = read(`${dataDir}/sources.json`);
const sony = sourceRows.find((row) => row.id === ids.sony);
if (!sony) throw new Error('H81 expects the existing Sony Music official media page source S315.');
sony.claims = [...new Set([...(sony.claims ?? []), ids.regionalTv, ids.asadesu])];
write(`${chronologyDir}/staged-members.json`, staged);
write(`${dataDir}/member-discoveries.json`, discoveries);
write(`${dataDir}/sources.json`, upsert(sourceRows, sources));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), claims));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), groupEvents));
write(`${dataDir}/member-events.json`, upsert(read(`${dataDir}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H81',
  title: '2007 regional broadcast, Fukuoka radio access and provisional local live report',
  year_range: '2007',
  claim_ids: Object.values(ids).filter((id) => id.startsWith('AKB15-C')),
  research_status: 'The Sony Music official media page lists 13 regional station slots for AKB48物語 Vol.2 across Jan. 27–Feb. 4, with original posting time and completed airings unknown. It also lists an Aug. 8 KBC Asadesu segment naming 梅田彩佳 as reporter, without proving completion. A contemporaneous contributor report was directly opened in an earlier retrieval and names 梅田彩佳, 渡辺麻友, 小野恵令奈 and 高橋みなみ at a KBC radio segment in Daimaru Passage Plaza on Aug. 4; a fresh direct recheck returned 403 and only partial search-index excerpts remain accessible. Another report index offers a local high-school student perspective and Canal City lineup, but its page returned 403 and two spellings remain unresolved. H81 counts only the four directly named radio guests; the other names are uncounted leads.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Distinguish the scheduled regional television slots, the Aug. 8 KBC media-page listing, the Aug. 4 radio report and the unretrieved Canal City report excerpt. Preserve the 12:50/12:55 end-time discrepancy. Four radio guest names add one shared KBC campaign topic each and date-specific Aug. 4 presence slices; the eight other mapped names from the indexed roster remain uncounted, the two unresolved spellings receive no canonical identity, and the separate Umeda TV listing is scheduled-only. A local student/high-school perspective is one reported account, not a population pattern. Do not infer free entry, ticket rules, full cast, completed TV broadcast, signal coverage, player attendance or universal fan reaction. All content is research-only.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S521',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S522',
    'docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. This adds a sourced regional-media route and four named radio-guest topics, not a playable event or complete nationwide coverage map.',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length - 1;
matrix.counts.rows = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  sources_added: sources.map((row) => row.id),
  claims_added: claims.map((row) => row.id),
  group_events_added: groupEvents.map((row) => row.id),
  member_event_candidate_rows_added: memberEvents.length,
  counted_member_topics_added: memberEvents.filter((row) => row.member_year_counted).length,
  date_presence_slices_added: radioNames.length,
  unresolved_index_only_names: ['中里里菜', '峰岸みなみ'],
  acceptance: acceptance.id,
}, null, 2));
