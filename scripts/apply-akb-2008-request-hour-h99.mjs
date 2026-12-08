import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};

const participants = [
  ['板野友美', 'akb-person:58aae5951bd8'], ['大島麻衣', 'akb-person:69638ebca3fb'],
  ['川崎希', 'akb-person:b733bfa0fe2a'], ['小嶋陽菜', 'akb-person:d49b6f930135'],
  ['駒谷仁美', 'akb-person:7a61c70a02ec'], ['佐藤由加理', 'akb-person:16959b5a09f3'],
  ['篠田麻里子', 'akb-person:fa184c895afe'], ['高橋みなみ', 'akb-person:b74d55ad9b06'],
  ['戸島花', 'akb-person:820d7e3ac64d'], ['中西里菜', 'akb-person:34c54e5ca901'],
  ['成田梨紗', 'akb-person:f14b013cfcf1'], ['前田敦子', 'akb-person:6df6b6046973'],
  ['峯岸みなみ', 'akb-person:268d09987699'], ['秋元才加', 'akb-person:b264a34e48ed'],
  ['梅田彩佳', 'akb-person:bb56fd47f677'], ['大島優子', 'akb-person:1cf17106cc30'],
  ['大堀恵', 'akb-person:96578de08477'], ['奥真奈美', 'akb-person:3aff7e2c8c8d'],
  ['小野恵令奈', 'akb-person:d97b20b602bd'], ['河西智美', 'akb-person:893bd299b707'],
  ['小林香菜', 'akb-person:5f82c6a406b1'], ['佐藤夏希', 'akb-person:1db386f46abf'],
  ['野呂佳代', 'akb-person:956c0ecc3696'], ['早野薫', 'akb-person:2ab712e3e3dd'],
  ['増田有華', 'akb-candidate:2ki-masuda-yuka'], ['松原夏海', 'akb-person:b112fb4e7fb7'],
  ['宮澤佐江', 'akb-person:6e30a19da54e'], ['井上奈瑠', 'akb-person:9c9a05fc7050'],
  ['浦野一美', 'akb-person:5b8b5d01ccba'], ['多田愛佳', 'akb-person:e339e66c49e4'],
  ['柏木由紀', 'akb-person:d05fc2cc24fd'], ['片山陽加', 'akb-person:f1ddb5551ebd'],
  ['菊地彩香', 'akb-candidate:g3-kikuchi-ayaka'], ['早乙女美樹', 'akb-person:4f08340fc3c6'],
  ['田名部生来', 'akb-person:46bb449f25c1'], ['仲川遥香', 'akb-person:d1345d339665'],
  ['仲谷明香', 'akb-person:fcb20afe6315'], ['野口玲菜', 'akb-person:faa9bdd8be7b'],
  ['平嶋夏海', 'akb-person:4d0591b9bcdb'], ['松岡由紀', 'akb-person:c04e8fb0f5f1'],
  ['米沢瑠美', 'akb-person:a899b22c255e'], ['渡辺麻友', 'akb-candidate:g3-watanabe-mayu'],
  ['瓜屋茜', 'akb-person:cd8640d9d5ad'], ['倉持明日香', 'akb-person:341d41227184'],
  ['小原春香', 'akb-person:c468b55668cd'], ['佐藤亜美菜', 'akb-person:4be98a066377'],
  ['近野莉菜', 'akb-person:ba0207174e40'], ['中田ちさと', 'akb-person:f000fa7cb0c4'],
  ['成瀬理沙', 'akb-person:4c2e95c5fd27'], ['藤江れいな', 'akb-person:e61474d7bdcf'],
  ['宮崎美穂', 'akb-person:10c4d382c1d4'],
];
if (participants.length !== 51 || new Set(participants.map(([name]) => name)).size !== 51) {
  throw new Error('Expected 51 unique names in the single observer’s Jan. 24 participant list.');
}

const ids = {
  sources: ['AKB15-S565', 'AKB15-S566', 'AKB15-S567', 'AKB15-S568'],
  claims: ['AKB15-C555', 'AKB15-C556', 'AKB15-C557', 'AKB15-C558'],
  event: 'akb-2008-request-hour-first-four-night-event',
  product: 'akb-2008-request-hour-dvd-photo-book-preorder',
  topic: '2008-01-24_request_hour_first_event_final_night',
};

const sources = [
  {
    id: 'AKB15-S565',
    title: '同期觀演者：AKB48リクエストアワー セットリスト ベスト100（最終日）',
    url: 'https://uranokazumi.hatenadiary.jp/entry/20080124/p1',
    published_at: '2008-01-24',
    publication_date_status: 'The directly accessed post is dated 2008-01-24; no posting time is used.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_attendee_personal_report_directly_accessed',
    observed_via: 'The author gives a final-day SHIBUYA-AX schedule of 18:45–21:00, lists ranks 25–1 and a participant list by team/research-student labels, and describes attending two of four days. The author says the floor felt crowded and gives personal reactions to songs/ranks. It is one attendee’s account, not an official complete lineup, venue-capacity measure, general fan reaction, ballot rule, or ticketing record.',
    content_sensitivity: 'public personal event account; paraphrase only; subjective comments attributed to the author',
    claims: ['AKB15-C555', 'AKB15-C556'],
  },
  {
    id: 'AKB15-S566',
    title: 'AKB48 Official Blog：『リクエストアワー セットリスト ベスト100』DVD・写真集預約與商品資訊',
    url: 'https://ameblo.jp/akihabara48/entry-10112853630.html',
    published_at: '2008-07-04',
    publication_date_status: 'The post body identifies the 2008-07-04 web preorder opening; the page is a contemporaneous official product announcement.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_product_notice_directly_accessed',
    observed_via: 'The notice says the DVD contains all 100 songs from the Jan. 21–24 SHIBUYA-AX event, runs about 370 minutes over three discs, and includes commentary/making-of. It advertises the DVD at ¥16,800, photo book at ¥3,000 and box at ¥19,800, with an early box offer at ¥16,800 through July 21; online shipping and COD fees are listed. It calls July 25 the planned release date and schedules web/theater advance reservations. No purchaser, shipment, viewing or overseas eligibility is established.',
    content_sensitivity: 'public commercial product and event metadata; paraphrase only',
    claims: ['AKB15-C555', 'AKB15-C558'],
  },
  {
    id: 'AKB15-S567',
    title: 'ORICON NEWS：2014 Request Hour 回顧及歷代第一名',
    url: 'https://www.oricon.co.jp/special/913/4/',
    published_at: '2014-01-23T00:00:00+09:00',
    publication_date_status: 'Directly accessed page displays publication date 2014-01-23 and later update 2016-07-05.',
    retrieved_at: '2026-10-26',
    source_level: 'B_retrospective_event_report_directly_accessed',
    observed_via: 'ORICON describes Request Hour as a fan-voted ranking/live format, says the first event was in 2008, and identifies 「桜の花びらたち」 as the 2008 first-place song. This is a 2014 retrospective, not a 2008 ballot notice or source for 2008 voting eligibility/counting rules.',
    content_sensitivity: 'public retrospective event reporting; paraphrase only',
    claims: ['AKB15-C556', 'AKB15-C557'],
  },
  {
    id: 'AKB15-S568',
    title: 'AKB48官方Discography索引：Request Hour Best 100 2008 DVD商品日期',
    url: 'https://cdn.akb48.co.jp/about/discography',
    published_at: null,
    publication_date_status: 'Current official catalogue index; publication/update date unknown. Search-index entry says 2008-07-26; opening the page returned only a shell line, so the item is index-only for this date.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_catalog_search_index_only_direct_page_unavailable',
    observed_via: 'The official discography search-index listing shows a 2008-07-26 product date, while the directly accessed contemporaneous official blog calls July 25 the release date. The discrepancy is preserved without choosing a date.',
    content_sensitivity: 'public catalogue metadata; search-index-only date is provisional',
    claims: ['AKB15-C558'],
  },
];

const claims = [
  {
    id: 'AKB15-C555',
    claim: 'AKB48官方2008年商品公告回顧「リクエストアワー セットリスト ベスト100」於1月21日至24日在SHIBUYA-AX舉行，並稱DVD完整收錄100首歌；一位1月24日觀演者的當日記錄列出最後一夜18:45–21:00的場次。這核對四日活動與當晚個人觀演範圍，不代表官方完整日程或玩家出席。',
    source_ids: ['AKB15-S565', 'AKB15-S566'],
    event_date: '2008-01-21/2008-01-24',
    known_since: '2008-01-24',
    date_precision: 'The contemporaneous personal report is dated Jan. 24; the later official product notice retrospectively specifies Jan. 21–24 and the venue. Only the observed final-night schedule has a time.',
    verification_status: 'official_contemporaneous_product_notice_confirms_four_event_dates_and_100_song_recording; one_same_day_observer_reports_final_night_schedule',
    scope: 'Do not infer 25 songs on each night, ticket application/eligibility/odds, crowd size, all-night attendance, a full cast, or the player’s exposure. The final-night time is one observer’s report.',
  },
  {
    id: 'AKB15-C556',
    claim: '一位2008-01-24觀演者列出最終夜第25至第1位，將「桜の花びらたち」列為第1位，並列出51名「參加メンバー」；作者自述只看了四日中的首日與最終日，對部分歌曲排名有自己的喜惡。名次與51名均限定為該篇當日記錄，不能當作官方完整cast、每晚演出名單或普遍粉絲感受。',
    source_ids: ['AKB15-S565'],
    event_date: '2008-01-24',
    known_since: '2008-01-24',
    date_precision: 'The observer’s dated post gives a final-night list and participant labels; it does not establish the complete four-day cast.',
    verification_status: 'same_day_attendee_report_lists_final_night_positions_and_51_named_participants; non_official_and_day_limited',
    scope: 'Only the 51 names actually listed receive one source-limited Jan. 24 presence candidate. This is one shared event topic, not 51 independent highlights. The author’s crowd description and subjective ranking reactions remain personal testimony.',
  },
  {
    id: 'AKB15-C557',
    claim: 'ORICON於2014年回顧該系列時，將Request Hour描述為粉絲投票歌曲排名演唱會，並指首次舉辦於2008年、當年第一名為「桜の花びらたち」。這是活動六年後的回顧；2008年的投票期限、對象曲範圍、投票資格、計票方式、票數及玩家能否投票仍未知。',
    source_ids: ['AKB15-S567'],
    event_date: '2008-01-21/2008-01-24',
    known_since: '2014-01-23',
    date_precision: 'Retrospective knowledge is dateable to the ORICON article, not automatically to each player in 2008.',
    verification_status: 'retrospective_media_report_confirms_first_2008_event_and_winner; contemporaneous_ballot_mechanics_not_researched',
    scope: 'Use the fan-ranking identity only as a later, attributable description; do not retrofit modern or later ballot rules into the 2008 simulation.',
  },
  {
    id: 'AKB15-C558',
    claim: 'AKB官方於2008-07-04公告三層DVD、写真集及BOX預約：DVD約370分鐘、三片裝、全100曲，標價16,800円；写真集68頁、3,000円；BOX原價19,800円，按公告條件於7月21日前預約可用16,800円購買，網上另列630円運費及420円代引手數料。該Blog把發售日列為7月25日；官方商品索引搜尋結果列7月26日，但目錄頁本次未能直接讀取，故日期衝突保留。',
    source_ids: ['AKB15-S566', 'AKB15-S568'],
    event_date: '2008-07-04/2008-07-26',
    known_since: '2008-07-04',
    date_precision: 'The reservation announcement and discount deadline are printed in the contemporaneous post; release date differs between the directly accessed post and an official search-index result.',
    verification_status: 'direct_contemporaneous_official_product_notice_with_conflicting_official_catalog_search_index_date',
    scope: 'Prices and terms are the advertised 2008 offer, not current prices or proof of stock, order fulfillment, audience purchase, overseas eligibility, or viewing. Preserve the release-date discrepancy.',
  },
];

const event = {
  id: ids.event,
  generation: null,
  member_ids: participants.map(([, id]) => id),
  member_names_ja: participants.map(([name]) => name),
  event_date: '2008-01-21/2008-01-24',
  known_since: '2008-01-24',
  kind: 'first_request_hour_four_night_song_ranking_live_and_final_night',
  source_ids: ids.sources.slice(0, 3),
  claim_ids: ['AKB15-C555', 'AKB15-C556', 'AKB15-C557'],
  verification_status: 'official product notice retrospectively gives four dates, venue and 100-song recording; one same-day observer reports final-night positions and 51 participant names; ORICON later identifies the first 2008 winner; full four-night cast and contemporaneous ballot rules unknown',
  actual_attendance: 'The event and final-night observation are documented; no player ticket, attendance, viewing, vote, or fan reaction is inferred.',
  scope_note: 'The 51 names are only those the observer listed as final-night participants; the post is not an official complete cast or proof of all four nights’ attendance. One shared 2008 Request Hour topic is attached to each source-listed name, not 51 separate highlights. 「桜の花びらたち」 as the winner is supported by the participant’s same-day list and a 2014 ORICON retrospective. Exact 2008 voting rules remain unknown.',
  playability: 'research_only; event/choice design draft only; no runtime, save, or replay change',
};

const productEvent = {
  id: ids.product,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-07-04/2008-07-26',
  known_since: '2008-07-04',
  kind: 'request_hour_dvd_photo_book_advance_order_and_later_replay_option',
  source_ids: ['AKB15-S566', 'AKB15-S568'],
  claim_ids: ['AKB15-C558'],
  verification_status: 'direct official notice documents 2008 product options, prices and booking window; the notice’s July 25 release date conflicts with an official search-index catalogue date of July 26',
  actual_attendance: 'Not an event attendance record; a product offer only. Player purchase, delivery and viewing are unknown.',
  scope_note: 'The DVD offers a later full-concert route, not a rewrite of the player as a Jan. 2008 attendee. Product costs and shipping can affect a fictional player budget; no purchase is required. No overseas delivery or stock assumption.',
  playability: 'research_only; conditional later-contact option, no ownership/inventory state implemented',
};

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const memberEventPath = `${milestones}/member-events.json`;
const sourcesAll = upsert(read(sourcePath), sources);
const claimsAll = upsert(read(claimPath), claims);
const eventsAll = upsert(read(eventPath), [event, productEvent]);
write(sourcePath, sourcesAll);
write(claimPath, claimsAll);
write(eventPath, eventsAll);

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const discoveriesPath = `${milestones}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const currentMemberEvents = read(memberEventPath);
const newMemberEvents = [];
const dateSlices = [];
for (const [name, id] of participants) {
  const person = staged.find((row) => row.id === id && row.name_ja === name)
    ?? discoveries.find((row) => row.id === id && row.name_ja === name);
  if (!person) throw new Error(`No existing unified member identity matches ${name} / ${id}.`);
  const cohort = person.cohort ?? person.cohort_memberships?.find((path) => path.cohort_label)?.cohort_label ?? null;
  const numericMatch = cohort?.match(/^(\d+)期$/);
  const generation = numericMatch ? Number(numericMatch[1]) : null;
  if (!cohort) throw new Error(`Missing cohort path for ${name}.`);
  const dateSlice = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2008-01-24',
    interval_type: 'one contemporaneous attendee personal report lists participant for Request Hour final night; this date-specific slice is not a complete cast or continuous membership interval',
    source_ids: ['AKB15-S565'],
    verification_status: 'source_limited_named_final_night_participant; non_official attendee account; full cast unknown',
  };
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), 'AKB15-S565'])];
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-01-24' && slice.source_ids?.includes('AKB15-S565'))) {
    person.membership_intervals_verified.push(dateSlice);
  }
  const statusNote = 'one same-day personal attendee report lists this person among the 2008-01-24 Request Hour final-night participants; source-limited presence only, not a complete cast or continuous membership interval';
  if (!String(person.verification_status ?? '').includes(statusNote)) {
    person.verification_status = `${person.verification_status ?? ''}; ${statusNote}`.replace(/^; /, '');
  }
  const paths = person.cohort_memberships ?? [];
  if (paths.length && !paths.some((path) => path.cohort_label === cohort)) {
    throw new Error(`No matching unified cohort path for ${name} / ${cohort}.`);
  }
  for (const path of paths.filter((item) => item.cohort_label === cohort)) {
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
    path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S565'])];
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-01-24' && slice.source_ids?.includes('AKB15-S565'))) {
      path.membership_intervals_verified.push(dateSlice);
    }
  }
  const suffix = id.slice(id.indexOf(':') + 1);
  const earlyCohort = /^(?:[1-7]期|1\.5期)$/.test(cohort);
  newMemberEvents.push({
    id: `akb15-member-2008-request-hour-${suffix}`,
    generation,
    cohort,
    member_id: id,
    member_name_ja: name,
    event_date: '2008-01-24',
    announcement_date: null,
    known_since: '2008-01-24',
    kind: 'observer_listed_request_hour_final_night_participant',
    topic_group: ids.topic,
    related_event_id: ids.event,
    related_event_ids: [ids.event],
    source_ids: ['AKB15-S565'],
    claim_ids: ['AKB15-C556'],
    verification_status: 'one contemporaneous attendee report lists this person as a final-night participant; non-official and not a complete four-night cast',
    content_sensitivity: 'public_performance_metadata; no invented member dialogue, individual attitude, or private relationship',
    member_year_counted: true,
    research_target_tier: earlyCohort ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics',
    playability: 'research_only; source-reported presence does not establish player exposure or member interaction',
    date_precision: 'The attendee post is dated 2008-01-24 and lists final-night participants only; this presence date does not establish formal accession or uninterrupted membership.',
    scope_note: 'One shared Request Hour topic per named final-night participant. The observer list is not official or complete, is not a per-member highlight, and does not establish participation on other nights.',
  });
  dateSlices.push({ name, id, cohort });
}
write(stagedPath, staged);
write(discoveriesPath, discoveries);
write(memberEventPath, upsert(currentMemberEvents, newMemberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H99',
  title: '2008 Request Hour 首屆四晚排名、最終夜觀演記錄與DVD回看入口',
  year_range: '2008',
  claim_ids: ids.claims,
  claim_source: `${milestones}/claims.json`,
  research_status: 'The official contemporaneous July notice retrospectively dates the four-night Jan. 21–24 SHIBUYA-AX event and says the three-disc DVD carries all 100 songs. A same-day Jan. 24 observer lists the final-night No. 25–1 ranking, 「桜の花びらたち」 at No. 1 and 51 names as participants; the author says they attended two of four nights and records personal reactions. ORICON’s 2014 retrospective calls the format fan-voted and confirms 2008 as the first event and the same No. 1 song. The 51-name list is observer-limited, not an official full cast; 2008 ballot rules remain unknown. An official product post advertises the DVD/book prices and booking terms; its July 25 release date conflicts with an official catalogue search-index date of July 26.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the event itself (Jan. 21–24) separate from one observer’s Jan. 24 final-night time, ranks, participant names, two-day attendance and subjective reactions. The 51 names are only one attendee’s list and create one shared topic, not a full cast or 51 independent highlights; do not infer other nights’ members, ticket eligibility, odds, crowd totals, participation in voting, or 2008 ballot rules. The 2014 ORICON retrospective is a later knowledge date, not proof that every player knew the format/winner in 2008. Model only conditional access: a player already holding a valid ticket may fit one night around distance, work, school or care; other players may hear a report, remain uninterested, miss the event, or encounter an official DVD offer later. The 2008 DVD price/box discount/photo-book and web shipping terms can shape a fictional budget choice but do not force purchase, ownership, delivery, viewing, overseas eligibility or fan-score gain. Preserve July 25 versus July 26 release-date source conflict. Do not create a vote mechanic or probability until 2008 rules are sourced. Re-contact may create a later memory only; it cannot rewrite a missed concert as firsthand attendance. Group-level shared member topic only. Research-only; no runtime/save/replay change.',
  evidence: [
    ...ids.sources.map((id) => `${milestones}/sources.json#${id}`),
    ...ids.claims.map((id) => `${milestones}/claims.json#${id}`),
    `${milestones}/events.json#${ids.event}`,
    `${milestones}/events.json#${ids.product}`,
    'docs/research/akb-2008-request-hour-h99.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: `Research-only: four sources including one direct contemporary official notice, one same-day observer, one direct later ORICON retrospective and one official catalogue search-index discrepancy; four claims, two group events, 51 date-limited member candidates sharing one topic, no runtime change. Exact 2008 ballot rules, full four-night lineup, player exposure and playability remain unknown.`,
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((item) => item.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((item) => item.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified === true).length,
};
write(matrixPath, matrix);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const newTimelineRows = [
  '| 2008-01-21–24／01-24 | 「リクエストアワー セットリスト ベスト100」四晚於SHIBUYA-AX舉行；一位最終夜觀眾列第25至第1位，將「桜の花びらたち」列第1，並記下51名當晚參與者。2014年ORICON回顧指2008為首屆 | [AKB官方商品公告](https://ameblo.jp/akihabara48/entry-10112853630.html)回顧日期／場地及全100曲DVD；[2008-01-24觀演記](https://uranokazumi.hatenadiary.jp/entry/20080124/p1)只支持作者當晚觀察、名次與列名參與者；[ORICON 2014回顧](https://www.oricon.co.jp/special/913/4/)後見支持首屆與第1名 | 51人名單是單一觀演者列出的最後夜參與者，不是官方全cast；作者只自述看兩晚，個人擁擠感受及歌曲排名反應不泛化。2008投票期限、資格、対象曲及票數未知；不推玩家投票、入場或聽聞。H99 research-only，見[研究稿](akb-2008-request-hour-h99.md) |',
  '| 2008-07-04–21／07-25–26 | 官方公告Request Hour三片裝DVD、68頁写真集與BOX預約：DVD 16,800円、写真集3,000円、BOX可按條件以16,800円預約；網購另有運費與代引費 | [AKB官方Blog](https://ameblo.jp/akihabara48/entry-10112853630.html)直讀；[AKB官方Discography索引](https://cdn.akb48.co.jp/about/discography)只於搜尋索引列DVD日期2008-07-26，頁面目前未能直接讀取 | Blog列發售7月25日、商品索引列7月26日，保留日期衝突。商品提供後來回看路徑；不假設存貨、付款、運送、海外資格或實際觀看。H99 research-only |',
];
if (!timeline.includes('akb-2008-request-hour')) {
  const insertAt = timeline.indexOf('| 2008-01-24／');
  if (insertAt < 0) throw new Error('Could not locate the 2008 section in the early timeline.');
  timeline = `${timeline.slice(0, insertAt)}${newTimelineRows.join('\n')}\n${timeline.slice(insertAt)}`;
}
writeFileSync(resolve(root, timelinePath), timeline, 'utf8');

const report = `# H99：2008 Request Hour 首屆四晚、最後一夜與後來回看

研究更新：2026-10-26。2008年現場、個人觀演、2014年回顧與後來DVD入口分層保存。**Research-only；未接入runtime或存檔。**

## 四晚現場與第一名

[AKB48 Official Blog於2008年7月發布的商品公告](https://ameblo.jp/akihabara48/entry-10112853630.html)回顧「リクエストアワー セットリスト ベスト100」在2008年1月21日至24日於SHIBUYA-AX舉行，並說DVD收錄全100曲。公告不是現場票務指南：現存材料沒有核實2008年的投票期限、対象曲範圍、會員／一般觀眾資格、海外投票、票數或計票方法。

一位觀演者在[2008年1月24日當日文章](https://uranokazumi.hatenadiary.jp/entry/20080124/p1)把最後夜時間列為18:45–21:00，排列第25至第1位，第一名為「桜の花びらたち」。文章列出51名「參加メンバー」，作者自述自己看了四晚中的首日與最後一日，並對幾首歌的排名表達個人喜惡。這是單一觀眾的同日名單與反應，不是官方完整cast、四晚共同出演名冊、場館容量統計或粉絲普遍感受。

[ORICON於2014年回顧](https://www.oricon.co.jp/special/913/4/)描述此系列是粉絲投票歌曲排名演唱會，並列2008為首屆、「桜の花びらたち」為當年第一名。這提供了後見交叉核對，但在模擬中要把「2014年可從此回顧得知」與「玩家2008年是否知道」分開；不能把後來規則倒套到首屆。

## 從現場走到家庭回看

2008年7月的[官方預約公告](https://ameblo.jp/akihabara48/entry-10112853630.html)列出三片DVD約370分鐘、全100曲與成員副聲道評論、約20分鐘特典映像；DVD標價16,800円，68頁写真集3,000円，BOX標價19,800円。公告列出條件式BOX早鳥價16,800円（2008年7月21日前網上預約，或劇場預約購買），網上另列630円運費與420円代引手數料。當年公告把發售日寫作7月25日；官方商品目錄搜尋索引則列2008年7月26日，原頁本次未能直接讀取，故保留一天差異，不擅自裁定。

這是一條可能的後來接觸路徑，不代表玩家曾到場或一定能預約、收貨、付運費或觀看。沒有來源證明海外配送，也不把購買視為粉絲忠誠門檻。

## 原創玩家故事草稿：一首歌的名次，和你能留下的時間

### 2008年1月：四晚之中只趕得上一晚

你在同學／同事談話、公開消息或現場回報中第一次聽到「Request Hour」。你已經有喜歡的公演歌，但不知道心頭好會排第幾。這些日常接觸是虛構入口，不聲稱任何特定學校、職場或地區曾普遍討論此活動。

- **A｜若你已有有效入場資格、交通也能安排，挑一晚去看。** 可按當年的工作／上課表、路程、家庭責任與可支配時間分配；不假設能買到票或知道申請機率。只看一晚也形成完整的個人回憶，不要求連追四日。
- **B｜趕不上現場，先記住自己想聽到哪一首。** 可免費和熟人聊、看得到的公開報導，或完全不追排名；不需要付費投票，也不會因沒有投票而失去粉絲身份。2008年的具體投票辦法仍未知。
- **C｜看到最後一夜的榜單後，你對名次有感。** 若最愛的歌靠前，可以把那個晚上記成「等到它被叫出名字」；若名次不合心意，也可以像那篇觀演記錄的作者一樣有自己的反應，或覺得排名無所謂。這些只改寫玩家對歌曲的記憶，不改變史實或成員對玩家的私人感情。
- **D｜當時不認識AKB48或完全沒興趣。** 活動可以略過；日後才由CD、朋友或回顧接觸，不倒填為2008年親歷。

### 2008年7月：三片DVD要不要佔用生活預算

你看到官方的三片DVD、写真集與BOX方案。對學生可能是幾個月零用錢，對有收入但需支援家庭的人亦要與交通、生活費競爭；實際玩家資源依人生資料計算，不能把價格寫成人人買不起或人人必買。

- **A｜只買写真集（公告價3,000円）。** 選擇照片與現場氛圍，不取得完整演出錄影。
- **B｜選DVD（公告價16,800円），或在符合公告條件時預約BOX早鳥價16,800円。** 先核當時玩家現金、家庭預算、付款與網路／劇場可及性；網購另有公告所列運費及代引費。付款不足可以放棄。
- **C｜等朋友轉述、先不買或日後再看。** 不記為即時觀看，也不保證商品仍有庫存或將來有重播／其他平台。

如果後來才看見「桜の花びらたち」名列第一，可形成新的「回看後才知道」記憶；它不會抹去當年缺席，也不自動讓玩家粉絲度上升。可以喜歡歌曲但不喜歡排名、喜歡節目形式但不喜歡AKB，或日後才入坑。

## 共享成員題材與日期規則

觀演者在最後夜名單中列出51人，現有共用成員主檔均可對應到既有canonical身份／期別路徑。只為這51人加入2008-01-24的來源限定presence slice及一個共享Request Hour topic；一人一列不表示51個個人名場面。名單的來源層級仍是單一觀演者的個人文章，其他三晚完整演出名單、個別缺席、正式在籍起止日期皆不由這場名單推定。1.5期篠田麻里子沿用共同成員表與同一研究參考線。

## 本批驗收邊界

新增4來源、4主張、2團體事件、51個最後夜成員候選；沒有創建新成員身份，也沒有新增獨立成員名場面。預計只有此前尚無2008年日期來源的姓名會增加已核人年，實際去重數於覆蓋產生器後記錄。首屆投票機制、票務條件、四晚完整名單、玩家所在地資訊渠道、商品實際發售／庫存／寄送及玩家觀看均未由本批證明。全為研究草案，未接runtime／存檔／舊版replay。
`;
writeFileSync(resolve(root, 'docs/research/akb-2008-request-hour-h99.md'), `${report}\n`, 'utf8');

const summary = read('output/r15-summary.json');
summary.implementation.latest_batch = 'H99: 2008 Request Hour first four-night event, source-limited final-night list, and later official DVD option; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.implementation.sources = sourcesAll.length;
summary.implementation.claims = claimsAll.length;
summary.implementation.group_event_research_rows = eventsAll.length;
summary.implementation.member_event_candidates = upsert(currentMemberEvents, newMemberEvents).length;
summary.implementation.history_matrix_rows = matrix.counts.rows;
summary.implementation.history_matrix_checks = matrix.counts.checks;
summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_gap = matrix.counts.gap;
summary.implementation.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.implementation.member_years_before_rebuild = read(`${chronology}/member-year-coverage.json`).counts.known_verified_member_year_records;
summary.implementation.latest_batch_member_event_rows = newMemberEvents.length;
summary.implementation.latest_batch_new_member_years = null;
summary.implementation.h99_sources_added = 4;
summary.implementation.h99_claims_added = 4;
summary.implementation.h99_group_events_added = 2;
summary.implementation.h99_member_event_candidates_added = newMemberEvents.length;
summary.implementation.h99_runtime_changed = false;
write('output/r15-summary.json', summary);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
console.log(JSON.stringify({
  sources_added: ids.sources,
  claims_added: ids.claims,
  group_events_added: [ids.event, ids.product],
  member_event_rows_added: newMemberEvents.length,
  source_limited_date_slices: dateSlices.length,
  matrix: matrix.counts,
  known_member_years_before_build: summary.implementation.member_years_before_rebuild,
}, null, 2));
