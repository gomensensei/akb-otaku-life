import { readFileSync, writeFileSync } from 'node:fs';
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
const appendUnique = (rows, values) => [...new Set([...(rows ?? []), ...values])];

const rawNames = [
  '高橋みなみ', '小嶋陽菜', '松井珠理奈', '渡辺麻友', '前田敦子', '小野恵令奈', '大島優子',
  '仁藤萌乃', '仲川遥香', '宮崎美穂', '北原里英', '野口玲奈', '柏木由紀', '河西智美', '宮澤佐江',
  '倉持明日香', '増田有華', '片山陽加', '篠田麻里子', '小林香菜', '佐藤由加理', '川崎希', '多田愛佳',
  '指原莉乃', '奥真奈美', '平嶋夏海', '仲谷明香', '早野薫', '峯岸みなみ', '板野友美', '梅田彩佳',
  '高城亜樹', '藤江れいな', '佐藤亜美菜', '鈴木菜絵', '内田真由美', '中西優香', '大家志津香', '瓜屋茜',
  '藤本紗羅', '佐藤夏希', '佐伯美香', '中田ちさと', '松原夏海', '大島麻衣', '小原春香', '中塚智実',
  '成瀬理沙', '米沢瑠美', '田名部生来', '松井玲奈', '矢神久美', '大堀恵', '野呂佳代',
];
const sourceAlias = new Map([
  ['野口玲奈', '野口玲菜'],
  ['内田真由美', '内田眞由美'],
]);

const sourceRows = [
  {
    id: 'AKB15-S570',
    title: 'AKB48 Official Blog：号外！年忘れ感謝祭の開催発表',
    url: 'https://ameblo.jp/akihabara48/entry-10163449241.html',
    published_at: '2008-11-11T21:05:30+09:00',
    publication_date_status: 'Direct page metadata gives datePublished 2008-11-11 21:05:30 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_announcement_directly_accessed',
    observed_via: 'AKB48 Official Blog says the event was announced during an earlier Team K performance and gives Dec. 20, JCB Hall in Suidobashi, and the event title. It is an announcement, not proof of ticket access or later attendance.',
    content_sensitivity: 'public event announcement; paraphrase only',
    claims: ['AKB15-C561'],
  },
  {
    id: 'AKB15-S571',
    title: 'AKB48 Official Blog：JCBホールコンサート詳細決定!!',
    url: 'https://ameblo.jp/akihabara48/entry-10164357086.html',
    published_at: '2008-11-13T20:59:58+09:00',
    publication_date_status: 'Direct page metadata gives datePublished 2008-11-13 20:59:58 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_ticket_notice_directly_accessed',
    observed_via: 'The notice identifies AKB48 with SKE48, JCB Hall, Dec. 20, doors 17:00/start 18:00, reserved-seat price 6,300 yen, the fan-club advance reservation start, the Nov. 29 general-sale start, and a Nov. 14 theater signup window with stated fees and card conditions. It gives no lottery denominator, odds, remaining inventory, or guarantee of admission.',
    content_sensitivity: 'public schedule and ticket terms; preserve historical conditions; no inferred admission',
    claims: ['AKB15-C562'],
  },
  {
    id: 'AKB15-S572',
    title: 'NaKaMaism：年忘れ感謝祭 シャッフルするぜ、AKB！SKEもよろしくね in JCBホール',
    url: 'https://nakamaism.hatenablog.com/entry/2008/12/23/233000',
    published_at: '2008-12-23T23:30:00+09:00',
    publication_date_status: 'The page displays 2008-12-23 23:30; it is one attendee account posted three days after the event.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_single_attendee_account_directly_accessed',
    observed_via: 'The writer records a 17:00 door time, an observed start around 18:10, personal A660-series arena-stand entry, a partial setlist with named shuffled-unit lineups, and a 7期 research-student appearance estimated as roughly 18–19 people. These are one attendee’s notes, not official schedule changes, full cast, exact trainee count, or general audience consensus.',
    content_sensitivity: 'public performance notes; subjective reactions excluded from factual claims',
    claims: ['AKB15-C564'],
  },
  {
    id: 'AKB15-S573',
    title: 'AKB48 Official Discography：年忘れ感謝祭 シャッフルするぜ、AKB!SKEもよろしくね DVD',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=84',
    published_at: null,
    publication_date_status: 'The official catalog page gives the DVD release date as 2009-02-28; current page-publication time is not stated.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_product_catalog_directly_accessed',
    observed_via: 'Official catalog describes the Dec. 20 JCB Hall live as the 2008 final concert, mentions many shuffle units, lists the recorded track order, gives a two-disc 120-minute live disc plus 21-minute making-of disc, and lists a base price of 6,667 yen plus tax. The product is a later optional replay route, not proof that any player bought or watched it.',
    content_sensitivity: 'public product and track metadata; no copied video, lyrics, or artwork',
    claims: ['AKB15-C563'],
  },
];

const claims = [
  {
    id: 'AKB15-C561',
    claim: 'AKB48 Official Blog於2008-11-11公告：先前在Team K公演中宣布，AKB48將於12月20日在水道橋JCBホール舉行「年忘れ感謝祭 シャッフルするぜ、AKB！SKEもよろしくね」。公告確認活動名稱、日期和場地，不證明任何玩家看見公告、取得門票或到場。',
    source_ids: ['AKB15-S570'],
    event_date: '2008-12-20',
    known_since: '2008-11-11T21:05:30+09:00',
    date_precision: 'Announcement timestamp is directly available in the official blog page metadata; concert date is explicit.',
    verification_status: 'official_contemporaneous_event_announcement; schedule_only_until_performance_sources',
    scope: 'Announcement access depends on the fictional player’s actual media, club, friend, or local information route; do not infer universal coverage or guaranteed attendance.',
  },
  {
    id: 'AKB15-C562',
    claim: 'AKB48 Official Blog於2008-11-13列年忘れ感謝祭開場17:00、預定18:00開演、AKB48 with SKE48、JCBホール指定席6,300円；「柱の会」先行預約由11月15日12:00開始，一般發售11月29日開始。公告稱11月14日18:00–21:30可在AKB48劇場新入會，費用5,000円並即場收取會員證；申請先行時須在11月14日已收到會員證，當日劇場新入會者須依後續發送的電郵取得臨時登入資料。這只說明申請資格與預定發售，不給中籤率、剩票或入場保證。',
    source_ids: ['AKB15-S571'],
    event_date: '2008-12-20',
    known_since: '2008-11-13T20:59:58+09:00',
    date_precision: 'Direct official page metadata gives the notice time; the dates, price, and conditions are stated in its text.',
    verification_status: 'official_ticket_notice_with_fan_club_advance_and_general_sale_dates; odds_and_inventory_unknown',
    scope: 'Do not treat a fan-club card or application as a ticket. The new-member option requires a separate same-day trip and 5,000-yen fee; model only if the fictional player had the means, eligibility, information, and time.',
  },
  {
    id: 'AKB15-C563',
    claim: 'AKB48官方商品目錄列此場DVD於2009-02-28發售，底價6,667円另加稅，兩片共120分鐘演出及21分鐘making；收錄次序包含多首劇場unit曲、SKE版overture與SKE48曲目。此為後來可選回看商品，不能倒填成2008當下玩家已知或已購買。',
    source_ids: ['AKB15-S573'],
    event_date: '2008-12-20',
    known_since: '2009-02-28',
    date_precision: 'The catalog explicitly dates the performance to Dec. 20, 2008 and gives the DVD release date as Feb. 28, 2009.',
    verification_status: 'official_catalog_retroactively_documents_performance_and_later_replay_product',
    scope: 'The catalog track order does not identify every song’s complete performers. Replay access, household equipment, price affordability, and player purchase/viewing remain individual unknowns.',
  },
  {
    id: 'AKB15-C564',
    claim: '一位於2008-12-23發文的到場觀眾記錄12月20日JCBホール現場，記事原定18:00開演、作者觀察約18:10才開始影アナ；其個人setlist列出多組跨team unit成員，並將7期研究生登場估作約18–19人。它是單一觀眾的近同期記錄；人數為估計，不是完整cast、官方延遲公告、20人正式名冊或普遍觀眾感受。',
    source_ids: ['AKB15-S572'],
    event_date: '2008-12-20',
    known_since: '2008-12-23T23:30:00+09:00',
    date_precision: 'The page timestamp is Dec. 23 at 23:30; its 18:10 stage start and trainee count are explicitly the writer’s recollection/estimate.',
    verification_status: 'single_contemporaneous_attendee_account_of_partial_shuffle_unit_lineups_and_approximate_stage_start',
    scope: 'Names in the account support one shared performance topic, not separate member highlights. Do not infer unnamed Team A/K/B/SKE members or treat subjective commentary as a shared fan response. Two source spellings map to canonical identities; Saeki Mika’s currently staged cohort path and Matsui Rena identity are not promoted by this report alone.',
  },
];

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const memberEventPath = `${milestones}/member-events.json`;
const sources = read(sourcePath);
const claimsAll = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const priorSources = new Map(sources.map((row) => [row.id, row]));
for (const row of sourceRows) {
  const prior = priorSources.get(row.id);
  if (prior && prior.url !== row.url) throw new Error(`${row.id} already exists with a different URL.`);
}
const allClaims = upsert(claimsAll, claims);
const allSources = upsert(sources, sourceRows);
const topic = '2008-12-20_toshiwasure_shuffle_jcb_hall';
const eventId = 'akb-2008-toshiwasure-shuffle-jcb-hall';
const staged = read(`${chronology}/staged-members.json`);
const discoveriesPath = `${milestones}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const namesAndMembers = [];
const unresolved = [];
for (const sourceName of rawNames) {
  const canonicalName = sourceAlias.get(sourceName) ?? sourceName;
  const person = staged.find((row) => row.name_ja === canonicalName)
    ?? discoveries.find((row) => row.name_ja === canonicalName);
  if (!person) {
    unresolved.push({ source_name: sourceName, reason: 'no canonical identity in the current shared table' });
    continue;
  }
  const paths = person.cohort_memberships ?? [];
  const preExistingEventYearPaths = paths.filter((entry) => entry.membership_intervals_verified?.some((interval) =>
    interval.activity_presence_at?.startsWith('2008') && !interval.source_ids?.includes('AKB15-S572')));
  const path = preExistingEventYearPaths.length === 1
    ? preExistingEventYearPaths[0]
    : paths.find((entry) => entry.cohort_label === person.cohort) ?? paths[0];
  const cohort = path?.cohort_label ?? person.cohort;
  if (!cohort) {
    unresolved.push({ source_name: sourceName, reason: 'cohort path is not identified' });
    continue;
  }
  if (canonicalName === '佐伯美香' && cohort === 'バイトAKB') {
    unresolved.push({ source_name: sourceName, reason: 'current identity record only has a later Baito AKB path; do not attach this 2008 presence to it without cohort reconciliation' });
    continue;
  }
  if (namesAndMembers.some((entry) => entry.id === person.id)) continue;
  namesAndMembers.push({ source_name: sourceName, name: canonicalName, id: person.id, cohort, person, path });
}
const expectedUnresolved = ['佐伯美香', '松井玲奈'];
if (namesAndMembers.length !== 52 || unresolved.map((row) => row.source_name).sort().join('|') !== expectedUnresolved.sort().join('|')) {
  throw new Error(`Unexpected source-name resolution: ${namesAndMembers.length} linked, ${JSON.stringify(unresolved)}.`);
}

const newMemberEvents = [];
for (const identity of namesAndMembers) {
  const { name, id, cohort, person, path } = identity;
  const paths = person.cohort_memberships ?? [];
  const dateSlice = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2008-12-20',
    interval_type: 'date-specific named performance participant in one attendee’s partial shuffle-unit account; no continuous membership interval inferred',
    source_ids: ['AKB15-S572'],
    verification_status: 'one attendee report posted 2008-12-23 names this performer in a partial unit setlist; not a full cast or formal accession record',
  };
  person.membership_years_verified = appendUnique(person.membership_years_verified, [2008]).sort((a, b) => a - b);
  person.source_ids = appendUnique(person.source_ids, ['AKB15-S572']);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-12-20' && slice.source_ids?.includes('AKB15-S572'))) person.membership_intervals_verified.push(dateSlice);
  if (path) {
    path.membership_years_verified = appendUnique(path.membership_years_verified, [2008]).sort((a, b) => a - b);
    path.source_ids = appendUnique(path.source_ids, ['AKB15-S572']);
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-12-20' && slice.source_ids?.includes('AKB15-S572'))) path.membership_intervals_verified.push(dateSlice);
  }
  for (const otherPath of paths.filter((entry) => entry !== path)) {
    otherPath.membership_intervals_verified = (otherPath.membership_intervals_verified ?? []).filter((slice) => !(slice.activity_presence_at === '2008-12-20' && slice.source_ids?.includes('AKB15-S572')));
    otherPath.source_ids = (otherPath.source_ids ?? []).filter((sourceId) => sourceId !== 'AKB15-S572');
  }
  const gen = /^([1-9]\d*)期$/.exec(cohort)?.[1];
  const early = /^(?:[1-7]期|1\.5期)$/.test(cohort);
  const suffix = id.slice(id.indexOf(':') + 1);
  newMemberEvents.push({
    id: `akb15-member-2008-toshiwasure-shuffle-${suffix}`,
    generation: gen ? Number(gen) : null,
    cohort,
    member_id: id,
    member_name_ja: name,
    event_date: '2008-12-20',
    announcement_date: null,
    known_since: '2008-12-23T23:30:00+09:00',
    kind: 'contemporaneous_attendee_named_shuffle_unit_performance',
    topic_group: topic,
    related_event_id: eventId,
    related_event_ids: [eventId],
    source_ids: ['AKB15-S572'],
    claim_ids: ['AKB15-C564'],
    verification_status: 'one attendee’s partial 2008-12-23 setlist names this performer in the Dec. 20 event; not a complete lineup, formal interval, or independent personal highlight',
    content_sensitivity: 'public performance metadata; no invented dialogue, attitude, private relationship, or member-to-player response',
    member_year_counted: true,
    research_target_tier: early ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics',
    playability: 'research_only; attendance, media reach, and player awareness are not verified',
    date_precision: 'Event date is given by the official schedule and the attendee report; identity is mapped through the existing canonical cohort path, without inferring continuous membership.',
    scope_note: 'All linked performers share one concert topic; the source’s subjective unit reactions do not become member highlights. Partial member spellings are normalized only to the existing canonical identity; no complete cast is claimed.',
  });
}

const eventMemberIds = [...namesAndMembers.map((entry) => entry.id)];
const eventMemberNames = [...namesAndMembers.map((entry) => entry.name)];
const event = {
  id: eventId,
  generation: null,
  member_ids: eventMemberIds,
  member_names_ja: eventMemberNames,
  event_date: '2008-12-20',
  announcement_date: '2008-11-11',
  known_since: '2008-11-11T21:05:30+09:00',
  kind: 'year_end_cross_team_and_sister_group_shuffle_concert',
  source_ids: sourceRows.map((row) => row.id),
  claim_ids: claims.map((row) => row.id),
  verification_status: 'Official blog announcement and ticket notice, official 2009 DVD catalog, and one Dec. 23 attendee account establish the scheduled event, listed ticket terms, later recording, and a source-limited partial setlist. Official schedule says 18:00; the attendee recalls about 18:10. Full cast and ticket odds remain unknown.',
  actual_attendance: 'Historical event record only; does not assert any player bought a ticket, traveled, entered, watched, or attended.',
  scope_note: 'This is one group-level shared event topic for the 2008-12-20 JCB Hall show. Linked names are a partial subset of the named shuffle-unit performers in one attendee’s report, not the full AKB48/SKE48 cast or the 7期 roster. The attendee estimated roughly 18–19 trainees at the reveal; that number is not promoted. Source spelling variants 野口玲奈/野口玲菜 and 内田真由美/内田眞由美 resolve to existing identities. 佐伯美香 is not linked to a 2008 member-year because the current canonical row has only a later バイトAKB path; 松井玲奈 has no canonical identity row in this table and is not added here.',
  playability: 'research_only; branching story draft only; no runtime, save, or replay change',
};

write(sourcePath, allSources);
write(claimPath, allClaims);
write(eventPath, upsert(events, [event]));
write(`${chronology}/staged-members.json`, staged);
write(discoveriesPath, discoveries);
write(memberEventPath, upsert(memberEvents, newMemberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H101',
  title: '2008年末のAKB48／SKE48シャッフルライブ與票務入場路徑',
  year_range: '2008–2009',
  claim_ids: claims.map((row) => row.id),
  claim_source: `${milestones}/claims.json`,
  research_status: 'Official AKB48 blog announces the Dec. 20 JCB Hall show on Nov. 11 and details ticket conditions on Nov. 13. The official catalog retrospectively documents the 2009 DVD and track order. One Dec. 23 attendee account gives a partial shuffle-unit setlist and estimates the stage started around 18:10 despite the official 18:00 schedule; full cast, odds, inventory, and 7期 roster remain unknown. Fifty-two named participants with existing canonical IDs share one event topic. One named performer, 佐伯美香, remains unlinked until the conflict between the current later バイトAKB path and this 2008 presence is reconciled; 松井玲奈 has no canonical row here.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the official Nov. 11 announcement and Nov. 13 schedule separately from one attendee’s Dec. 23 account and the Feb. 28, 2009 DVD. Keep 17:00 doors/18:00 start as official plan and about 18:10 as one attendee’s observation, not a correction to the schedule. Ticket paths: 6,300-yen reserved seat; existing fan-club members required a received card by Nov. 14 for the Nov. 15 advance application; the Nov. 14 theater signup cost 5,000 yen and did not guarantee a ticket; general sales were announced for Nov. 29. Model time, distance, eligibility, household money, shift/school/care duties, no ticket, later DVD replay, no interest, and no exposure as optional branches. The 52 named rows share one group topic; do not make every member a solo highlight or infer the full cast. Do not promote the approximate 7期 appearance to an exact roster. Leave 佐伯美香 and 松井玲奈 without a new canonical member-year in this batch. Research-only; no runtime/save/replay change.',
  evidence: [
    ...sourceRows.map((row) => `${milestones}/sources.json#${row.id}`),
    ...claims.map((row) => `${milestones}/claims.json#${row.id}`),
    `${milestones}/events.json#${eventId}`,
    `${milestones}/member-events.json#akb15-member-2008-toshiwasure-shuffle-*`,
    'docs/research/akb-2008-toshiwasure-shuffle-h101.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: `Research-only: four sources and claims, one group event, ${newMemberEvents.length} named member rows sharing one topic, and an optional 2009 DVD catch-up; runtime unchanged. Entry lottery odds, capacity, sales completion, exact complete cast, 7期 roster, player reach, and the full 2008 identity interval remain unknown.`,
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const timelineRow = '| 2008-12-20／2009-02-28 | 年忘れ感謝祭於JCBホール舉行；官方公告把18:00列為預定開演，一位12月23日到場觀眾記作約18:10開始，並寫下shuffle unit與SKE48曲目；官方目錄記錄2009年2月的兩片DVD作後來回看。 | [AKB48官方11月11日活動公告](https://ameblo.jp/akihabara48/entry-10163449241.html)、[11月13日票務詳情](https://ameblo.jp/akihabara48/entry-10164357086.html)、[官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=84)、[單一到場觀眾筆記](https://nakamaism.hatenablog.com/entry/2008/12/23/233000) | 指定席6,300円；會員先行與11月14日新入會需分別檢查資格、時間與5,000円會費，不等於保證入場。52名可連既有canonical身份的unit表演者只共用一題；來源列出的完整隊伍、SKE與7期名冊仍不全，佐伯美香及松井玲奈不新增身份列。觀演筆記是單一主觀視角；DVD只作可選後來接觸。H101 research-only，見[研究稿](akb-2008-toshiwasure-shuffle-h101.md) |';
if (!timeline.includes('H101 research-only')) {
  const anchor = '| 2009-05-13–14／06-23–07-07';
  const index = timeline.indexOf(anchor);
  if (index < 0) throw new Error('Could not find the 2009 timeline boundary for the H101 insertion.');
  timeline = `${timeline.slice(0, index)}${timelineRow}\n${timeline.slice(index)}`;
}
writeFileSync(resolve(root, timelinePath), timeline, 'utf8');

const report = `# H101：年忘れ感謝祭、跨Team shuffle與可負擔的入場路徑

研究更新：2026-10-26。事件資料截止2026-10-23。**Research-only；未接入runtime、存檔或replay。**

## 先分開公告、當晚筆記與後來回看

- AKB48 Official Blog於2008-11-11 21:05宣布12月20日在水道橋JCBホール舉行「年忘れ感謝祭 シャッフルするぜ、AKB！SKEもよろしくね」。11月13日20:59的官方細節公告列AKB48 with SKE48、17:00開場、18:00預定開演、指定席6,300円，並說明「柱の会」先行與一般發售日期。[S570](https://ameblo.jp/akihabara48/entry-10163449241.html) [S571](https://ameblo.jp/akihabara48/entry-10164357086.html)
- 官方公告把新入會的短窗口放在11月14日18:00–21:30、地點為AKB48劇場，費用5,000円；先行抽選資格要求11月14日已收到會員證，當日劇場入會者須待電郵收到暫時登入資料。先行申請從11月15日12:00開始，一般發售預定11月29日。這些條款不表示抽選必定中選，也不提供中選率、剩票、售罄速度或一般發售的實際結果。
- 一位於12月23日23:30刊文的到場者寫下17:00開場、作者觀察約18:10開始影アナ、自己持A660段站立區票券與一段非完整unit名單。官方時間是預定18:00；18:10是作者的個人記錄，兩者並列，不用一則筆記改寫官方時刻。[S572](https://nakamaism.hatenablog.com/entry/2008/12/23/233000)
- AKB48官方目錄事後記錄DVD於2009-02-28發售，兩片包括120分鐘Live及21分鐘making，列出多首劇場unit曲和SKE版本曲目，底價6,667円另加稅。這為錯過現場、後來入坑或之後才有預算的人提供一條可選回看路徑，不是2008玩家已知或已購買。[S573](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=84)

## 成員共演與來源限制

到場筆記列出多首shuffle unit的具名表演者，包含AKB48不同Team、研究生，以及SKE相關曲目。52名可連到現有canonical identity的具名unit表演者各共用同一個2008-12-20團體topic；這不代表每人獨立名場面、完整演出名冊，或每人演完整場。筆記所寫7期研究生登場約18–19人，是作者估數，沒有被轉成正式7期人數或名單。

兩個報道姓名按現有身份表的既有拼寫變體連回同一人：野口玲奈→野口玲菜、内田真由美→内田眞由美。到場筆記也寫到佐伯美香及松井玲奈；目前的佐伯美香記錄只有後來バイトAKB路徑，松井玲奈亦未有此表中的canonical成員列，因此本批不替兩人創建2008 cohort或member-year。其他未具名Team/SKE出席者仍不從組別名單反推。

## 原創玩家遭遇草稿：年末想去，生活先攤開

以下是虛構的人生路徑，不是真實粉絲回憶。活動公布、買票、抽中、出席、看DVD是不同狀態；玩家可以沒有看過任何一則消息。

### 2008年11月至2009年2月

- **早已入會、會員證及時間都符合：**你可以在11月15日後申請會員先行。申請只是抽選入口；沒有保證中選。若抽不中，你可以看一般發售公告，也可以把預算留下來。
- **想趕上先行的新飯：**11月14日劇場新入會窗口很短，並需在秋葉原親身辦理與付5,000円。你住得遠、當日輪班、要返學或照顧家人，未必趕得到；即使趕到，先行申請仍不是門票。這個路徑不能自動扣交通費或當玩家已入會。
- **一般發售與生活預算：**指定席6,300円，另有交通、住宿或請假成本。你可以衡量後不買；一般發售的購票流程及餘票量沒有本批來源，遊戲不應捏造保證成功的購票方式。無法到場不是粉絲度下降。
- **當晚在場：**若角色已有有效票券，且交通、工作／課業、健康與照顧安排允許，才生成親歷回憶。官方排程18:00，某一位觀眾記為約18:10開始；敘述須標明來源視角，不能變成全場抱怨或正式延遲通知。
- **新飯與老飯看見不同焦點：**新飯可以只記得一首歌或第一次認出SKE48；熟悉劇場公演的人可能留意熟悉unit歌曲換了不同組合。兩者是玩家感受，不是成員對玩家作出私人回應，也不是粉絲共識。
- **後來才遇上：**2009年2月的官方DVD目錄可讓玩家選擇買、借、稍後看或略過。回看可形成後來的認識，不能把它寫成2008年親歷；沒有可用預算、設備、空閒時間或興趣亦自然合流。

在目前版本，票務資格有官方來源，但尚未實作抽選率、一般發售餘額、跨縣交通、班表變更、家計扣款、DVD可及性或延後回憶。以上是研究／敘事設計稿，不是可玩驗收結果。

## 入庫與未知

- 新增4個來源S570–S573、4項主張C561–C564與一個年末演出群體事件；52筆成員列共用一個topic。
- 為52位來源具名且身份可連的表演者增加12月20日日期切片；不推正式加入日期或連續在籍。四名來源具名成員新增2008已核人年，須以coverage builder輸出為準。
- 佐伯美香與松井玲奈沒有在本批新增身份／人年；約18–19名研究生只保留為單一觀眾的約數，沒有轉成名冊。抽票機率、容量、一般銷售結果、完整出演名單、每首歌全員表、玩家公告觸及與實際觀看仍未知。
- 本批不改engine、runtime members、存檔格式、回放記錄或既有0.11 frozen hashes。

## 來源

- [AKB48 Official Blog，2008-11-11活動宣布](https://ameblo.jp/akihabara48/entry-10163449241.html)
- [AKB48 Official Blog，2008-11-13票務詳情](https://ameblo.jp/akihabara48/entry-10164357086.html)
- [NaKaMaism，2008-12-23到場筆記](https://nakamaism.hatenablog.com/entry/2008/12/23/233000)
- [AKB48官方DVD目錄，2009-02-28發售](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=84)
`;
writeFileSync(resolve(root, 'docs/research/akb-2008-toshiwasure-shuffle-h101.md'), report, 'utf8');

console.log(JSON.stringify({
  batch: 'H101',
  sources_added: sourceRows.length,
  claims_added: claims.length,
  group_event: eventId,
  source_named_identity_rows: newMemberEvents.length,
  unresolved_source_names: unresolved,
  matrix_rows: matrix.rows.length,
  timeline_added: timeline.includes('H101 research-only'),
}, null, 2));
