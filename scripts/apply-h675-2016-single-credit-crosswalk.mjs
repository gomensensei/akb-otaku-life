import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const normalizeName = (value) => String(value ?? '').replace(/[\s　]/g, '');
const sha = (value) => createHash('sha256').update(value).digest('hex').slice(0, 12);

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  overrides: 'data/research/2026-10-25-member-chronology/member-year-evidence-overrides.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  manifest: 'data/research/2026-10-25-member-chronology/member-year-2016-single-credit-crosswalk-h675.json',
};

const singles = [
  {
    number: 44,
    title: '翼はいらない',
    date: '2016-06-01',
    eventId: 'akb-2016-44th-single-release-catalogue',
    topic: '2016_44th_tsubasa_wa_iranai_title_track_shared_credit',
    sourceIds: ['AKB15-S2313', 'AKB15-S2178'],
    claimId: 'AKB15-C2306',
    line: 'All Stars title-track vocal roster printed on the official KING RECORDS Type A product page; product credit only.',
    names: ['入山杏奈', '大島涼花', '大家志津香', '岡田奈々', '柏木由紀', '加藤美南', '加藤玲奈', '川本紗矢', '木﨑ゆりあ', '北川綾巴', '北原里英', '小嶋陽菜', '小嶋真子', '兒玉遥', '後藤楽々', '指原莉乃', '島崎遥香', '白間美瑠', '須藤凜々花', '高倉萌香', '高橋朱里', '樋渡結依', '松井珠理奈', '峯岸みなみ', '宮崎美穂', '宮脇咲良', '向井地美音', '武藤十夢', '山田菜々美', '山本彩', '横山由依', '渡辺麻友'],
  },
  {
    number: 45,
    title: 'LOVE TRIP / しあわせを分けなさい',
    date: '2016-08-31',
    eventId: 'akb-2016-45th-single-love-trip-release-tiein-catalogue',
    topic: '2016_45th_love_trip_title_track_shared_credit',
    sourceIds: ['AKB15-S1697'],
    claimId: 'AKB15-C2307',
    line: 'Official KING RECORDS theatre-edition page lists the 45th title-song senbatsu (1st–16th) and 2016-08-31 release. The separate baseball song roster is excluded from this topic.',
    names: ['指原莉乃', '渡辺麻友', '松井珠理奈', '山本彩', '柏木由紀', '宮脇咲良', '須田亜香里', '島崎遥香', '兒玉遥', '武藤十夢', '横山由依', '北原里英', '向井地美音', '岡田奈々', '高橋朱里', '小嶋陽菜'],
  },
  {
    number: 46,
    title: 'ハイテンション',
    date: '2016-11-16',
    eventId: 'akb-2016-46th-hai-tension-release',
    topic: '2016_46th_hai_tension_title_track_shared_credit',
    previousTopic: 'akb_2016_shimazaki_final_center_single',
    sourceIds: ['AKB15-S2314', 'AKB15-S1679', 'AKB15-S1680'],
    claimId: 'AKB15-C2308',
    line: 'The official KING RECORDS Type D product page lists 22 title-track vocalists and labels 島崎遥香 as Center; the contemporaneous report separately supplies the final-single context.',
    names: ['入山杏奈', '岡田奈々', '小栗有以', '柏木由紀', '加藤玲奈', '川本紗矢', '木﨑ゆりあ', '小嶋陽菜', '小嶋真子', '兒玉遥', '込山榛香', '指原莉乃', '島崎遥香', '高橋朱里', '中井りか', '松井珠理奈', '松岡はな', '宮脇咲良', '向井地美音', '山本彩', '横山由依', '渡辺麻友'],
  },
];

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const overrides = read(paths.overrides);
const coverage = read(paths.coverage);
const maxNumericSuffix = (rows, prefix) => Math.max(0, ...rows.map((row) => Number(String(row.id).match(new RegExp(`${prefix}(\\d+)$`))?.[1] ?? 0)));

if (maxNumericSuffix(sources, 'AKB15-S') !== 2312 || maxNumericSuffix(claims, 'AKB15-C') !== 2305) {
  throw new Error('Source/claim IDs changed from the reviewed H674 baseline; stop and re-index.');
}
for (const single of singles) {
  if (new Set(single.names.map(normalizeName)).size !== single.names.length) throw new Error(`Duplicate product name in ${single.number}th list.`);
  if (!events.some((row) => row.id === single.eventId)) throw new Error(`Missing event ${single.eventId}.`);
}
if (sources.some((row) => ['AKB15-S2313', 'AKB15-S2314'].includes(row.id))
  || claims.some((row) => ['AKB15-C2306', 'AKB15-C2307', 'AKB15-C2308'].includes(row.id))) {
  throw new Error('H675 IDs already exist; inspect current rows before applying.');
}

const peopleByName = new Map();
for (const person of coverage.members) {
  const key = normalizeName(person.name_ja);
  const rows = peopleByName.get(key) ?? [];
  rows.push(person);
  peopleByName.set(key, rows);
}
const resolvePerson = (name) => {
  const matches = peopleByName.get(normalizeName(name)) ?? [];
  return matches.length === 1 ? matches[0] : null;
};
const identityResolution = singles.map((single) => ({
  number: single.number,
  listed_name_count: single.names.length,
  members: single.names.map((listedName) => {
    const person = resolvePerson(listedName);
    return { listed_name_ja: listedName, canonical_member_id: person?.id ?? null, canonical_name_ja: person?.name_ja ?? normalizeName(listedName), cohort_labels: person?.cohort_labels ?? [], resolution_status: person ? 'unique_exact_name_match_in_current_identity_ledger' : 'unresolved_no_unique_identity_match_name_only' };
  }),
}));
for (const group of identityResolution) {
  const unresolved = group.members.filter((row) => !row.canonical_member_id);
  if (unresolved.some((row) => !row.listed_name_ja)) throw new Error('Blank unresolved credit name.');
}

const findEvent = (id) => events.find((row) => row.id === id);
const existingShimazaki = memberEvents.find((row) => row.member_id === 'akb-person:952eeb36702b'
  && row.event_date === '2016-11-16' && row.topic_group === 'akb_2016_shimazaki_final_center_single');
if (!existingShimazaki) throw new Error('Expected H673 Shimazaki 46th-single row was not found.');
const shimazakiOverride = overrides.records.find((row) => row.member_id === existingShimazaki.member_id && row.year === 2016);
if (!shimazakiOverride?.counted_topic_ids.includes(singles[2].previousTopic)) throw new Error('Expected prior 46th-single counted topic is absent from the 2016 override.');

const backupDir = resolve(root, 'output/r15/backups/H675-2026-11-22-preapply');
mkdirSync(backupDir, { recursive: true });
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'overrides', 'coverage']) {
  const fullPath = resolve(root, paths[key]);
  const backupPath = resolve(backupDir, paths[key].replaceAll('/', '__'));
  if (!existsSync(backupPath)) copyFileSync(fullPath, backupPath);
}

const sourceRows = [
  {
    id: 'AKB15-S2313', title: 'KING RECORDS官方：AKB48 44th單曲「翼はいらない」Type A表題曲歌唱名單',
    url: 'https://www.kingrecords.co.jp/cs/g/gKIZM-429/', published_at: null,
    publication_date_status: 'Official catalogue lists the product release date 2016-06-01; the page does not show its original publication date.',
    retrieved_at: '2026-11-22', retrieval_status: 'directly_opened_official_label_type_a_product_page_and_title_track_vocal_roster',
    source_level: 'A_official_label_catalogue_and_track_credit_listing',
    observed_via: 'Directly opened the official KING RECORDS Type A page. It lists 「翼はいらない」, its 2016-06-01 release date and 32 named All Stars title-track vocalists. The same page separately lists Team A and Team B coupling-song performers; those are not included in the 44th title-track roster. Product-credit metadata does not establish recording attendance, purchase, listening, or continuous membership.',
    content_sensitivity: 'public_product_release_and_named_title_track_credit_metadata',
    rights_status: 'Factual metadata and concise paraphrase only; no product art, lyrics, audio, video, or full page text copied.', claims: ['AKB15-C2306'],
  },
  {
    id: 'AKB15-S2314', title: 'KING RECORDS官方：AKB48 46th單曲「ハイテンション」Type D表題曲歌唱名單',
    url: 'https://www.kingrecords.co.jp/cs/g/gKIZM-461/', published_at: null,
    publication_date_status: 'Official catalogue lists the product release date 2016-11-16; the page does not show its original publication date.',
    retrieved_at: '2026-11-22', retrieval_status: 'directly_opened_official_label_type_d_product_page_and_title_track_vocal_roster',
    source_level: 'A_official_label_catalogue_and_track_credit_listing',
    observed_via: 'Directly opened the official KING RECORDS Type D page. It lists 「ハイテンション」, its 2016-11-16 release date, 22 title-track vocalists, and marks 島崎遥香 as Center. Separate coupling tracks list different units and members, which are excluded from this title-track roster. Product credit does not establish recording attendance, purchase, listening, or continuous membership.',
    content_sensitivity: 'public_product_release_and_named_title_track_credit_metadata',
    rights_status: 'Factual metadata and concise paraphrase only; no product art, lyrics, audio, video, or full page text copied.', claims: ['AKB15-C2308'],
  },
];
const claimRows = [
  {
    id: 'AKB15-C2306', claim: 'KING RECORDS官方Type A產品頁將AKB48第44張單曲「翼はいらない」列為2016-06-01發售，並列32位All Stars為同名表題曲歌唱者；頁面另列的Team A、Team B coupling歌唱者不納入此名單。此項只確認唱片credit，不推錄音日、出席、購買、聆聽或連續在籍。',
    source_ids: ['AKB15-S2313', 'AKB15-S2178'], event_date: '2016-06-01', known_since: '2016-06-01',
    date_precision: 'official label product release date; original page publication date not shown', verification_status: 'directly_opened_official_label_product_credit_crosschecked_with_official_discography',
    claim_type: 'AKB48_SINGLE_TITLE_TRACK_VOCALIST_CREDIT', module: 'GROUP_DISCOGRAPHY_AND_MEMBER_PUBLIC_WORK', sensitivity: 'normal',
    content_sensitivity: 'Public release and named product-credit metadata.', rights_status: 'Facts and concise paraphrase only; no protected product assets copied.',
    scope: 'Thirty-two named title-track credits only. Do not infer recording attendance, purchase, listening, public exposure, ticket eligibility, or continuous membership. Names without a unique current identity match remain name-only and do not create a member-year row.', valid_from: null, valid_to: null,
  },
  {
    id: 'AKB15-C2307', claim: 'KING RECORDS官方劇場盤產品頁將AKB48第45張單曲「LOVE TRIP / しあわせを分けなさい」列為2016-08-31發售，並在「45th表題曲選拔成員」欄列出16人。另列的「光と影の日々」棒球應援曲是另一組16人，本項只把表題曲選拔名單作一個共享單曲topic，不拆成兩個表題曲事件。產品credit不證明購買、收聽、錄音出席或連續在籍。',
    source_ids: ['AKB15-S1697'], event_date: '2016-08-31', known_since: '2016-08-31',
    date_precision: 'official label product release date and title-song selection list; original page publication date not shown', verification_status: 'directly_opened_official_label_product_page',
    claim_type: 'AKB48_SINGLE_TITLE_TRACK_VOCALIST_CREDIT', module: 'GROUP_DISCOGRAPHY_AND_MEMBER_PUBLIC_WORK', sensitivity: 'normal',
    content_sensitivity: 'Public release and named product-credit metadata.', rights_status: 'Facts and concise paraphrase only; no protected product assets copied.',
    scope: 'Theatre-edition page names 16 title-track senbatsu members; the separately listed baseball-song roster is not duplicated as another title-track topic. Do not infer purchase, listening, attendance, or continuous membership.', valid_from: null, valid_to: null,
  },
  {
    id: 'AKB15-C2308', claim: 'KING RECORDS官方Type D產品頁將AKB48第46張單曲「ハイテンション」列為2016-11-16發售，並列22位表題曲歌唱者，標明島崎遥香為Center。與「最後のCenter單曲」及10月初披露相關的脈絡另由既有同期報道支持；此項只確認產品credit，不推錄音日、出席、購買、聆聽或連續在籍。',
    source_ids: ['AKB15-S2314'], event_date: '2016-11-16', known_since: '2016-11-16',
    date_precision: 'official label product release date; original page publication date not shown', verification_status: 'directly_opened_official_label_product_credit_and_center_listing',
    claim_type: 'AKB48_SINGLE_TITLE_TRACK_VOCALIST_CREDIT', module: 'GROUP_DISCOGRAPHY_AND_MEMBER_PUBLIC_WORK', sensitivity: 'normal',
    content_sensitivity: 'Public release, performer credit, and Center metadata.', rights_status: 'Facts and concise paraphrase only; no protected product assets copied.',
    scope: 'Twenty-two named title-track credits only. Coupling-unit rosters are separate and excluded. No attendance, player exposure, purchase, or continuous membership inferred.', valid_from: null, valid_to: null,
  },
];

for (const source of sourceRows) sources.push(source);
for (const claim of claimRows) claims.push(claim);
for (const single of singles) {
  for (const sourceId of single.sourceIds) {
    const source = sources.find((row) => row.id === sourceId);
    if (!source) throw new Error(`Missing source ${sourceId}.`);
    const claimId = single.claimId;
    if (!source.claims.includes(claimId)) source.claims.push(claimId);
  }
  const event = findEvent(single.eventId);
  event.source_ids = [...new Set([...(event.source_ids ?? []), ...single.sourceIds])];
  event.claim_ids = [...new Set([...(event.claim_ids ?? []), single.claimId])];
  if (single.number === 44) {
    event.title = '44th Single「翼はいらない」發售日';
    event.title_track_credit = { title_ja: single.title, named_vocalist_count: single.names.length, member_names_ja: single.names.map(normalizeName), source_claim_id: single.claimId, scope: 'Official product title-track credit; no attendance, purchase, or listening inferred.' };
  } else if (single.number === 45) {
    event.title_track_credit = { title_ja: 'LOVE TRIP / しあわせを分けなさい', named_senbatsu_count: single.names.length, member_names_ja: single.names.map(normalizeName), source_claim_id: single.claimId, scope: 'One 45th single title-track selection topic; the separate baseball-song roster is excluded.' };
  } else {
    event.release.title_track_vocalists = single.names.map(normalizeName);
    event.release.title_track_vocalist_count = single.names.length;
  }
}

const memberRowsBefore = memberEvents.length;
const createdEventIds = [];
const unresolved = [];
const countedAssignments = [];
const overrideBefore = overrides.records.length;
const newYearRows = [];
const priorCoverageByIdYear = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));

for (const single of singles) {
  const roster = identityResolution.find((row) => row.number === single.number).members;
  for (const personEntry of roster) {
    const person = personEntry.canonical_member_id ? coverage.members.find((row) => row.id === personEntry.canonical_member_id) : null;
    const canonicalName = person?.name_ja ?? normalizeName(personEntry.listed_name_ja);
    const eventKey = personEntry.canonical_member_id ?? `name-only:${normalizeName(canonicalName)}`;
    const rowId = `akb15-member-h675-2016-${single.number}-${sha(eventKey)}`;
    const prior = memberEvents.find((row) => row.id === rowId);
    const groupSourceIds = single.sourceIds;
    const verification = person
      ? `Official KING RECORDS product page lists ${canonicalName} in the ${single.number}th single title-track credit roster; release-day product credit only. No recording session, attendance, listening, purchase, player exposure, or continuous AKB48 membership inferred.`
      : `Official KING RECORDS product page lists the name 「${canonicalName}」 in the ${single.number}th single title-track credit roster; no unique canonical identity exists in the current member ledger, so this remains name-only and creates no member-year assignment.`;
    const cohortLabel = person?.cohort_labels?.[0] ?? null;
    const numericLabel = cohortLabel?.match(/^(\d+(?:\.\d+)?)期$/);
    const previousEvent = person ? memberEvents.find((row) => row.member_id === person.id && row.cohort) : null;
    const generation = numericLabel ? Number(numericLabel[1]) : (previousEvent?.generation ?? null);
    const baseEvent = {
      id: rowId, generation, cohort: cohortLabel, member_id: person?.id ?? null, member_name_ja: canonicalName,
      event_date: single.date, known_since: single.date, kind: person ? 'official_numbered_single_title_track_product_credit' : 'name_only_official_single_title_track_credit_unresolved_identity',
      topic_group: single.topic, related_event_id: single.eventId, source_ids: groupSourceIds, claim_ids: [single.claimId],
      verification_status: verification, content_sensitivity: 'public_product_credit_metadata',
      member_year_counted: Boolean(person),
      member_year_count_reason: person ? 'A date-specific official product credit supports this person-year only; it does not establish an active membership interval.' : 'Not counted because the current identity ledger has no unique canonical match for this listed name.',
      participation_role: `Named in the official ${single.number}th single title-track credit list; product credit is shared as one topic across the listed roster.`,
      playability: 'research_only; no player exposure, purchase, listening, attendance, voting, access, or member response is implemented',
      research_target_tier: 'historical_member_topic_reference_non_mandatory',
      date_precision: `Official product release date ${single.date}; page publication/announcement date unknown.`,
      scope_note: `${single.line} One member×year×single topic only. A product credit is not proof of continuous AKB48 membership, recording or stage attendance, or player exposure.`,
      identity_resolution_status: person ? 'unique_exact_name_match_in_current_identity_ledger' : 'unresolved_no_unique_identity_match_name_only',
    };
    if (single.number === 46 && person?.id === existingShimazaki.member_id) {
      existingShimazaki.topic_group = single.topic;
      existingShimazaki.kind = 'final_center_single_public_work_candidate';
      existingShimazaki.source_ids = [...new Set([...(existingShimazaki.source_ids ?? []), ...groupSourceIds])];
      existingShimazaki.claim_ids = [...new Set([...(existingShimazaki.claim_ids ?? []), single.claimId])];
      existingShimazaki.verification_status = `${existingShimazaki.verification_status} Official KING RECORDS Type D page also lists 島崎遥香 as Center among 22 title-track vocalists.`;
      existingShimazaki.scope_note = 'Count once as the shared 46th title-track credit topic. Her Center/final-single context remains specific to 島崎遥香; the same source-backed title-track work is shared by the other named vocalists. No recording or player attendance inferred.';
      existingShimazaki.participation_role = 'Named title-track vocalist and Center in the official product page; contemporaneous report additionally identifies this as her final single.';
    } else if (prior) {
      Object.assign(prior, baseEvent);
    } else {
      memberEvents.push(baseEvent);
      createdEventIds.push(rowId);
    }
    if (!person) {
      unresolved.push({ single_number: single.number, listed_name_ja: normalizeName(canonicalName), event_id: rowId });
      continue;
    }
    countedAssignments.push({ member_id: person.id, member_name_ja: canonicalName, year: 2016, single_number: single.number, topic_group: single.topic });

    const overrideId = `${person.id}@2016`;
    let override = overrides.records.find((row) => row.id === overrideId);
    const existingYearRow = priorCoverageByIdYear.get(`${person.id}@2016`);
    if (!override && !existingYearRow) {
      override = {
        id: overrideId, member_id: person.id, name_ja: canonicalName, year: 2016,
        cohort_label: cohortLabel ?? '未解決', coverage_status: 'source_supported_date_specific_public_work_year; no continuous interval inferred',
        source_ids: [], membership_intervals_verified: [], counted_topic_ids: [], supporting_date_facts: [],
        path_source_ids: [], membership_year_support: null, preserved_from: 'H675 dated official product-credit row', continuity_inference: false,
        recovery_status: 'source_backed_point_year_only_no_membership_interval_inferred',
      };
      overrides.records.push(override);
      newYearRows.push({ member_id: person.id, name_ja: canonicalName, year: 2016 });
    } else if (!override && existingYearRow) {
      override = {
        id: overrideId, member_id: person.id, name_ja: canonicalName, year: 2016,
        cohort_label: existingYearRow.cohort_label ?? cohortLabel ?? '未解決', coverage_status: existingYearRow.coverage_status ?? 'source_supported_date_specific_public_work_year; no continuous interval inferred',
        source_ids: [...(existingYearRow.interval_source_ids ?? [])], membership_intervals_verified: [],
        counted_topic_ids: [...(existingYearRow.counted_topic_ids ?? [])], supporting_date_facts: [...(existingYearRow.supporting_date_facts ?? [])],
        path_source_ids: [], membership_year_support: null, preserved_from: 'H675 date-credit addition to existing sourced person-year', continuity_inference: false,
        recovery_status: 'source_backed_point_year_only_no_membership_interval_inferred',
      };
      overrides.records.push(override);
    }
    override.source_ids = [...new Set([...(override.source_ids ?? []), ...groupSourceIds])];
    override.counted_topic_ids ??= [];
    if (!override.counted_topic_ids.includes(single.topic)) override.counted_topic_ids.push(single.topic);
    override.supporting_date_facts ??= [];
    const factKey = `${single.date}|${single.topic}`;
    if (!override.supporting_date_facts.some((fact) => fact.fact_key === factKey || (fact.date_value === single.date && fact.topic_group === single.topic))) {
      override.supporting_date_facts.push({
        fact_type: 'date_specific_public_product_credit', date_value: single.date, topic_group: single.topic,
        source_ids: groupSourceIds, claim_ids: [single.claimId],
        status: `Official product page names ${canonicalName} in the ${single.number}th single title-track credit roster; this is product metadata only.`,
        interpretation: 'One shared title-track product-credit topic on this release date; no recording attendance or continuous membership interval inferred.', fact_key: factKey,
      });
    }
    override.continuity_inference = false;
  }
}

const replaceTopicInOverride = (override) => {
  override.counted_topic_ids = [...new Set((override.counted_topic_ids ?? []).map((topic) => topic === singles[2].previousTopic ? singles[2].topic : topic))];
  for (const fact of override.supporting_date_facts ?? []) {
    if (fact.topic_group === singles[2].previousTopic) fact.topic_group = singles[2].topic;
    if (fact.fact_key?.endsWith(`|${singles[2].previousTopic}`)) fact.fact_key = fact.fact_key.replace(singles[2].previousTopic, singles[2].topic);
  }
};
for (const row of overrides.records.filter((row) => row.year === 2016 && row.member_id === existingShimazaki.member_id)) replaceTopicInOverride(row);
overrides.records = [...new Map(overrides.records.map((row) => [row.id, row])).values()];
overrides.counts.preserved_member_year_slices = overrides.records.length;
overrides.updated_at = '2026-11-22';

const uniqueTopicRows = new Map();
for (const row of memberEvents.filter((row) => row.member_year_counted === true && row.event_date?.startsWith('2016-') && singles.some((single) => single.topic === row.topic_group))) {
  uniqueTopicRows.set(`${row.member_id}@2016@${row.topic_group}`, row);
}
const summary = {
  schema: 1, id: 'H675-2016-single-title-track-credit-crosswalk', created_at: '2026-11-22',
  status: 'research_only_official_product_credits_point_year_only_runtime_unverified', runtime_verified: false,
  source_claims: { sources_added: ['AKB15-S2313', 'AKB15-S2314'], claims_added: ['AKB15-C2306', 'AKB15-C2307', 'AKB15-C2308'] },
  releases: singles.map((single) => ({ single_number: single.number, title_ja: single.title, release_date: single.date, event_id: single.eventId, topic_group: single.topic, listed_name_count: single.names.length, canonical_identity_match_count: identityResolution.find((row) => row.number === single.number).members.filter((row) => row.canonical_member_id).length, unresolved_name_count: identityResolution.find((row) => row.number === single.number).members.filter((row) => !row.canonical_member_id).length, member_credit_event_ids: memberEvents.filter((row) => row.event_date === single.date && row.topic_group === single.topic).map((row) => row.id) })),
  totals: {
    listed_member_credit_occurrences: singles.reduce((sum, single) => sum + single.names.length, 0),
    canonical_counted_member_year_topic_assignments: uniqueTopicRows.size,
    unresolved_name_only_rows: unresolved.length,
    new_override_records: overrides.records.length - overrideBefore,
    member_event_rows_before: memberRowsBefore,
    member_event_rows_after: memberEvents.length,
    unique_resolved_people_across_three_releases: new Set(countedAssignments.map((row) => row.member_id)).size,
    full_member_year_denominator: null,
  },
  identity_matches: identityResolution,
  unresolved_identity_rows: unresolved,
  point_year_assignments: countedAssignments,
  method: [
    'The official title-track product roster is a shared event family for the named members of each numbered single; different singles remain different topics.',
    'Only a unique exact normalized name match to the current central identity ledger creates a counted member-year assignment. Unmatched names remain source-backed name-only credit rows with member_year_counted=false.',
    'Each counted assignment is a release-date product credit only. No recording session, membership interval, attendance, purchase, listening, or player exposure is inferred.',
    'For 45th single, the separately listed 「光と影の日々」 baseball-theme vocal roster is excluded from title-track credit and is not double-counted as another topic.',
    'The 46th single credit joins Shimazaki Haruka’s pre-existing final-center-single topic family; her Center/final-single context remains member-specific, while the product-credit topic is shared.',
    'Research ledger only. No runtime moment/member/catalogue version, save, replay, or gameplay route was changed.',
  ],
};

const shimazakiOverrideFinal = overrides.records.find((row) => row.member_id === existingShimazaki.member_id && row.year === 2016);
if (memberEvents.filter((row) => row.topic_group === singles[2].topic && row.member_year_counted === true).length !== new Set(memberEvents.filter((row) => row.topic_group === singles[2].topic && row.member_year_counted === true).map((row) => row.member_id)).size) throw new Error('Duplicate 46th title-track person-topic assignment.');
if (shimazakiOverrideFinal.counted_topic_ids.includes(singles[2].previousTopic)) throw new Error('Shimazaki prior 46th topic ID was not normalized.');

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.overrides, overrides);
write(paths.manifest, summary);
console.log(JSON.stringify({
  mode: 'apply', listed: summary.totals.listed_member_credit_occurrences, counted_assignments: summary.totals.canonical_counted_member_year_topic_assignments,
  unresolved_name_only_rows: unresolved.length, new_override_records: summary.totals.new_override_records,
  by_single: summary.releases.map(({ single_number, listed_name_count, canonical_identity_match_count, unresolved_name_count }) => ({ single_number, listed_name_count, canonical_identity_match_count, unresolved_name_count })),
  backup_dir: backupDir,
}, null, 2));
