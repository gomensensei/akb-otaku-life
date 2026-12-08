import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H519-2026-11-19-preapply-retry1');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};

if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const [key, relative] of Object.entries(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}

const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const uniqueAppend = (target, rows, key, label) => {
  for (const row of rows) {
    if (target.some((existing) => existing[key] === row[key])) throw new Error(`Duplicate ${label}: ${row[key]}`);
    target.push(row);
  }
};

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);

if (summary.latest_research_batch !== 'H518' || sources.length !== 2087 || claims.length !== 2202 || events.length !== 1564 || memberEvents.length !== 5434 || roster.date_evidence.length !== 3634 || matrix.counts.rows !== 503) {
  throw new Error('Unexpected H519 pre-apply baseline; inspect current state before applying.');
}

const memberSpec = [
  { name: '板野友美', id: 'akb-person:58aae5951bd8', cohort: '1期', before2006: 7, before2007: 7, target: 'historical_kami8_priority_8_topics' },
  { name: '増山加弥乃', id: 'akb-person:95d928ce4da2', cohort: '1期', before2006: 2, before2007: 2, target: 'generation_1_to_7_5_topics' },
  { name: '小野恵令奈', id: 'akb-person:d97b20b602bd', cohort: '2期', before2006: 9, before2007: 6, target: 'generation_1_to_7_5_topics' },
  { name: '奥真奈美', id: 'akb-person:3aff7e2c8c8d', cohort: '2期', before2006: 6, before2007: 4, target: 'generation_1_to_7_5_topics' },
];
const topics = {
  2006: 'honegumi_kodomo_program_2006_shared_unit_tv_appearance',
  2007: 'honegumi_honehone_waltz_unit_products_2007',
};
const eventIds = {
  2006: 'akb-2006-honegumi-kodomo-program-fan-documented-appearance',
  2007: 'akb-2007-honegumi-honehone-waltz-cd-and-dvd-release',
};

const newSources = [
  {
    id: 'AKB15-S2092',
    title: 'AKB48 Official Blog：「BIG NEWS！／ほねほねワルツ」',
    url: 'https://ameblo.jp/akihabara48/entry-10018529930.html',
    published_at: null,
    publication_date_status: 'The directly opened archived post has no original publication timestamp visible in its captured body. It describes a planned broadcast start in late November, not an as-run log.',
    retrieval_status: 'Directly opened AKB48 official blog post; original publication date and as-run program transmission are not displayed in the captured page text.',
    retrieved_at: '2026-11-19',
    source_level: 'A_official_contemporaneous_media_announcement',
    observed_via: 'The official post announces the collaboration 「ほねほねワルツ」 with NHK Educational TV program 「からだであそぼ」, names 板野友美、増山加弥乃、小野恵令奈、奥真奈美 as the four AKB48 unit members, describes the program as a children’s movement/body-awareness show, lists the weekday schedule 07:10–07:25 and same-day replay 17:15–17:30, and says broadcast was planned from late November. The article body supplies no exact publication date, first-air date, audience count, regional reception evidence, or evidence that any particular viewer watched.',
    content_sensitivity: 'public_group_media_announcement_and_member_unit_lineup',
    rights_status: 'Metadata and concise paraphrase only; no images, lyrics, or video copied.',
    claims: ['AKB15-C2211'],
  },
  {
    id: 'AKB15-S2093',
    title: 'ツインテールの夜明け：2006-11-20「ほねほねワルツ」觀眾日記',
    url: 'https://kiotama.hatenadiary.org/entry/20061120/1163991210',
    published_at: '2006-11-20T11:53:00+09:00',
    publication_date_status: 'The opened Hatena page displays 2006-11-20 and the author timestamp 11:53; this is the diary publication/viewer account date, not an NHK transmission log.',
    retrieval_status: 'Directly opened contemporaneous individual fan diary; one viewer describes watching a recording and names four performers.',
    retrieved_at: '2026-11-19',
    source_level: 'C_contemporaneous_single_fan_viewing_diary',
    observed_via: 'The dated entry says the author watched a recording of 「からだであそぼ」 on 2006-11-20 and names 板野友美、増山加弥乃、小野恵令奈、奥真奈美 in 「ほねほねワルツ」. It gives the same 07:10 and 17:15 schedule and includes individual subjective commentary, which is excluded from member facts. This is one person’s reported viewing and does not prove the exact premiere date, general audience reach, reception in other regions, or another player’s access.',
    content_sensitivity: 'single_author_public_viewing_note; exclude subjective member commentary',
    rights_status: 'Metadata and concise paraphrase only; no lyrics, images, or video copied.',
    claims: ['AKB15-C2212'],
  },
  {
    id: 'AKB15-S2094',
    title: 'AKB48 official discography：「ほねほねワルツ」初回仕様限定盤',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=48',
    published_at: null,
    publication_date_status: 'Current official discography page; publication date unknown. The product page explicitly states RELEASE : 2007.02.21.',
    retrieval_status: 'Directly opened official AKB48 discography product page.',
    retrieved_at: '2026-11-19',
    source_level: 'A_official_discography_product_metadata',
    observed_via: 'The official page lists 「ほねほねワルツ」 with release date 2007-02-21 and records 「くじらのバス」 on the same product. The product is presented under the ほね組 unit context; the page does not provide per-member recording credits, sales totals, or proof that a player bought or heard it.',
    content_sensitivity: 'public_unit_discography_metadata',
    rights_status: 'Metadata and concise paraphrase only; no audio or cover art copied.',
    claims: ['AKB15-C2213'],
  },
  {
    id: 'AKB15-S2095',
    title: 'Neowing AKB48 product catalogue：ほねほねワルツ・パーフェクトバージョン ～骨ごと まるごと～',
    url: 'https://www.neowing.co.jp/rcms/jpop/akiba_48.html',
    published_at: null,
    publication_date_status: 'Retail catalogue’s original page publication date is not established; product record lists DVD release 2007-04-18.',
    retrieval_status: 'Directly opened retailer catalogue page; records product date and concise listed contents, not household purchase or viewing.',
    retrieved_at: '2026-11-19',
    source_level: 'B_retailer_catalog_product_metadata',
    observed_via: 'The opened catalogue lists the ほね組 DVD 「ほねほねワルツ・パーフェクトバージョン ～骨ごと まるごと～」 for 2007-04-18 and describes five aired versions, an unbroadcast full-size version, and making footage from rehearsal to production. This is product metadata, not evidence of sales, audience response, an as-run broadcast log, or individual player access.',
    content_sensitivity: 'public_product_metadata',
    rights_status: 'Metadata and concise paraphrase only; no images, lyrics, or video copied.',
    claims: ['AKB15-C2214'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C2211',
    claim: 'AKB48官方Blog公布與NHK教育節目「からだであそぼ」合作的體操舞蹈「ほねほねワルツ」，列出板野友美、増山加弥乃、小野恵令奈、奥真奈美為四人單位，並稱節目原定於11月下旬開始播出。公告介紹節目時段為平日07:10–07:25及同日17:15–17:30重播。原文頁面時間未顯示；時段及預定日期並非實際播出紀錄，也不證明任何家庭或玩家能收看。',
    source_ids: ['AKB15-S2092'],
    event_date: '2006-11',
    known_since: null,
    date_precision: 'The post body has no visible original publication timestamp. 「Late November」 is a planned broadcast window only.',
    verification_status: 'Direct official announcement names the unit and planned schedule; exact publication and as-run transmission dates are not shown.',
    claim_type: 'HONEGUMI_KODOMO_PROGRAM_OFFICIAL_ANNOUNCEMENT',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_children_program_unit_announcement',
    rights_status: 'Concise paraphrase only.',
    content_review_status: 'Keep the official planned window distinct from the fan-witnessed November 20 viewing date. The program’s child audience is the broadcaster’s stated design, not proof that all children watched or became fans.',
  },
  {
    id: 'AKB15-C2212',
    claim: '一位粉絲於2006-11-20 11:53發表的日記稱自己看了錄影的「からだであそぼ」，並記述當日見到板野友美、増山加弥乃、小野恵令奈、奥真奈美演出「ほねほねワルツ」。官方公告稱原定11月下旬播出，但這個日記日期（11月20日）早於公告所述預定窗口，前後關係未能調和；公告原頁時間亦未顯示。因此本批只記錄一位觀眾在日記中聲稱的收看日期，不把它當成NHK官方首播日或確定播出日，也不推定收視普遍程度。',
    source_ids: ['AKB15-S2093'],
    event_date: '2006-11-20',
    known_since: '2006-11-20',
    date_precision: 'Exact date/time printed on one contemporary diary; supports that author’s reported viewing only, not the official premiere schedule.',
    verification_status: 'One directly opened contemporaneous viewer note names all four members and a same-day recorded viewing. Its November 20 date predates the official notice’s planned late-November window; the chronology is unresolved, and no NHK as-run log was found.',
    claim_type: 'HONEGUMI_SINGLE_VIEWER_DIARY_2006_11_20',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'single_public_viewer_diary',
    rights_status: 'Concise paraphrase only; no lyrics or screen captures reproduced.',
    content_review_status: 'Do not turn the author’s aesthetic opinions into member facts or representative fan sentiment. Do not infer the player had a recorder, channel access, or the same viewing experience.',
  },
  {
    id: 'AKB15-C2213',
    claim: 'AKB48官方唱片目錄列出「ほねほねワルツ」初回仕様限定盤於2007-02-21發售，並列有歌曲「くじらのバス」。目錄可確認產品名稱、曲目與發行日；它本身沒有提供銷量、每位成員錄音credit或任何玩家購買／收聽證據。',
    source_ids: ['AKB15-S2094'],
    event_date: '2007-02-21',
    known_since: '2007-02-21',
    date_precision: 'Exact release date printed on the official discography page.',
    verification_status: 'Direct official product metadata confirms the release date and listed tracks.',
    claim_type: 'HONEGUMI_HONEHONE_WALTZ_CD_RELEASE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_unit_discography_metadata',
    rights_status: 'Concise metadata only.',
    content_review_status: 'Attribute the product to the unit; do not infer individual studio credits, sales scale, or player exposure.',
  },
  {
    id: 'AKB15-C2214',
    claim: 'Neowing零售目錄把「ほねほねワルツ・パーフェクトバージョン ～骨ごと まるごと～」列為ほね組 from AKB48 DVD，發行日2007-04-18，並描述五個電視短版、未播出的完整版及排練至製作現場的making內容。這是商品目錄所列的影碟內容，不證明每個家庭購買或播放，也不證明所列內容均在NHK播出。',
    source_ids: ['AKB15-S2095'],
    event_date: '2007-04-18',
    known_since: '2007-04-18',
    date_precision: 'Exact release date printed in the retailer product catalogue.',
    verification_status: 'Directly opened retailer product entry lists the date and described DVD contents; no independent sales or audience record located.',
    claim_type: 'HONEGUMI_HONEHONE_WALTZ_DVD_RELEASE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_unit_product_metadata',
    rights_status: 'Concise metadata only.',
    content_review_status: 'Keep DVD-only full version and making content separate from the TV broadcast. No member’s private response or personal fan relationship is inferred.',
  },
];

const idsByName = Object.fromEntries(memberSpec.map((row) => [row.name, row.id]));
const lineup = ['板野友美', '増山加弥乃', '小野恵令奈', '奥真奈美'];
const newEvents = [
  {
    id: eventIds[2006], generation: null,
    member_ids: lineup.map((name) => idsByName[name]), member_names_ja: lineup,
    event_date: '2006-11-20', known_since: '2006-11-20',
    kind: 'contemporary_fan_witnessed_childrens_educational_tv_unit_appearance',
    source_ids: ['AKB15-S2092', 'AKB15-S2093'], claim_ids: ['AKB15-C2211', 'AKB15-C2212'],
    verification_status: 'Official notice names four members and plans a late-November start; one fan diary dated Nov 20 reports a recorded viewing, earlier than that planned window. The date discrepancy is unresolved; the diary is not an official premiere/as-run log.',
    actual_attendance: 'No venue audience applies. One author reports viewing a recording; total viewers, other households, regional carriage and player exposure are unknown.',
    event_access: 'Official notice lists weekday 07:10 and 17:15 repeat windows. The source set does not establish player household television, local reception, school routine, recording access, or an overseas feed.',
    scope_note: 'Use 2006-11-20 only as the date attached to one fan-reported viewing. It predates the official notice’s planned “late November” window; the discrepancy is unresolved and the official post has no visible publication timestamp. Do not generalize the diary or infer any member’s private attitude.',
    playability: 'research_only; future story conditions could include a household already tuned to the program, a parent/sibling choosing the TV, a child noticing the dance, an older AKB fan recognizing a member, later learning about it, or missing/skipping it. These routes are fictional and no audience rates or runtime effects are implemented.',
  },
  {
    id: eventIds[2007], generation: null,
    member_ids: lineup.map((name) => idsByName[name]), member_names_ja: lineup,
    event_date: '2007-02-21/2007-04-18', known_since: '2007-02-21',
    kind: 'unit_cd_and_home_video_release',
    source_ids: ['AKB15-S2092', 'AKB15-S2094', 'AKB15-S2095'], claim_ids: ['AKB15-C2211', 'AKB15-C2213', 'AKB15-C2214'],
    verification_status: 'Official discography confirms the unit CD date; a directly opened retailer catalogue lists the later DVD date and product contents. Neither source establishes sales, individual vocal credits, or audience reach.',
    actual_attendance: 'Not a live event. Product availability is documented; household purchase, lending, viewing or replay are not.',
    event_access: 'CD release is 2007-02-21 and DVD release is 2007-04-18. Retail availability by region, stock, family spending permission, and player purchase or use remain unverified.',
    scope_note: 'One shared 2007 ほね組 unit-product topic spanning two release dates, not two counted member topics. Attribute the catalogued content to the unit; do not assign individual recording credits or claim the DVD-only full version/making footage was broadcast.',
    playability: 'research_only; a player may hear a schoolmate mention the unit, notice a store display, borrow the product, see only the TV segment, defer purchase, or never encounter it. These are fictional access routes; no runtime choice or sales response is implemented.',
  },
];

const newMemberRows = [];
for (const person of memberSpec) {
  for (const year of [2006, 2007]) {
    const isTv = year === 2006;
    const topicGroup = topics[year];
    newMemberRows.push({
      id: `akb15-member-h519-honegumi-${year}-${person.id.split(':')[1]}`,
      generation: person.cohort === '1期' ? 1 : 2,
      cohort: person.cohort,
      member_id: person.id,
      member_name_ja: person.name,
      event_date: isTv ? '2006-11-20' : '2007-02-21/2007-04-18',
      announcement_date: null,
      known_since: isTv ? '2006-11-20' : '2007-02-21',
      kind: isTv ? 'member_named_in_single_witnessed_childrens_tv_unit_appearance' : 'member_associated_with_unit_credited_cd_and_dvd_product',
      topic_group: topicGroup,
      related_event_id: eventIds[year],
      source_ids: isTv ? ['AKB15-S2092', 'AKB15-S2093'] : ['AKB15-S2092', 'AKB15-S2094', 'AKB15-S2095'],
      claim_ids: isTv ? ['AKB15-C2211', 'AKB15-C2212'] : ['AKB15-C2211', 'AKB15-C2213', 'AKB15-C2214'],
      verification_status: isTv
        ? 'The official notice names the four-member unit and plans a late-November start; one contemporary diary reports seeing these members on a recording dated 2006-11-20, earlier than that window. This discrepancy is unresolved; not an official as-run log or premiere date.'
        : 'The official notice identifies the member as part of the unit and official/retailer metadata lists CD/DVD products under that unit. Individual recording credits are not provided in these source captures.',
      content_sensitivity: 'public_unit_media_or_product_metadata; no private motive, health state, authentic dialogue or audience consensus inferred',
      member_year_counted: true,
      research_target_tier: person.target,
      playability: 'research_only; fictional viewer access/awareness/choice is not implemented and is not implied by member participation.',
      date_precision: isTv ? 'One fan-witnessed viewing entry date; official announcement gives a planned late-November window only.' : 'Unit product dates are 2007-02-21 and 2007-04-18; member-specific studio credits are not established.',
      scope_note: isTv
        ? 'One shared 2006 unit-TV topic for a source-named member; the 2006-11-20 date belongs to one fan diary and predates the official planned late-November window. This discrepancy remains unresolved and does not imply continuous membership or any player exposure.'
        : 'One shared 2007 unit-product topic for a source-named member; CD and DVD are two dated products inside one annual topic, not two independent personal highlights.',
    });
  }
}

const newDateFacts = memberSpec.map((person) => ({
  member_id: person.id,
  cohort_label: person.cohort,
  cohort_path_labels: [person.cohort],
  fact_type: 'date_specific_public_activity_presence',
  date_value: '2006-11-20',
  date_precision: 'day',
  source_ids: ['AKB15-S2093'],
  status: 'One contemporaneous fan diary names this member in a recorded ほねほねワルツ segment reportedly viewed on 2006-11-20; that date predates the official planned late-November window, so chronology is unresolved. Not an official as-run log or continuous membership interval.',
  interpretation: 'One fan-reported viewing date only; it does not establish an actual broadcast/premiere date, year-round activity interval, other viewers, or player exposure.',
}));

const matrixRow = {
  id: 'H519',
  subject: 'ほね組 from AKB48：兒童節目接觸與2007年CD／DVD延伸',
  year_range: '2006-11-20 fan-witnessed viewing; 2007-02-21 CD / 2007-04-18 DVD',
  claim_ids: ['AKB15-C2211', 'AKB15-C2212', 'AKB15-C2213', 'AKB15-C2214'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '保留官方公告的四名單位成員、兒童節目預定時段及「11月下旬」，並與一位粉絲日記標示2006-11-20觀看錄影的日期分開；11月20日早於公告所述預定窗口，矛盾未解，不得改寫為NHK官方首播／as-run日期、普遍收看或玩家必然接觸。官方唱片目錄證明2007-02-21 CD，零售目錄記錄2007-04-18 DVD及其商品內容；不宣稱銷量、個別錄音credit、購買或收視。四位成員各新增一個2006共同電視題材及一個2007共同單位商品題材；新增4筆來源受限的2006-11-20日記日期presence，不新增身份／人年。玩家路線只能是research-only假設，可有家庭收看、同學提及、後來借看、錯過或略過；runtime／存檔／replay／凍結v0.11不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2092',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2093',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2094',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2095',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2211–C2214',
    `data/research/2026-10-25-akb-milestones/events.json#${eventIds[2006]}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventIds[2007]}`,
    'data/research/2026-10-25-akb-milestones/member-events.json#shared-2006-and-2007-unit-topics',
    'data/research/2026-10-25-member-chronology/member-roster-register.json#2006-11-20-reported-presence',
    'docs/research/akb-2006-honegumi-kodomo-tv-and-2007-products-h519.md',
  ],
  research_status: 'H519 links a directly opened official unit/schedule announcement and official discography with one contemporary viewer diary and a directly opened retail DVD entry. The diary date 2006-11-20 predates the official planned late-November window; the chronology is unresolved. It remains a one-viewer record, not an NHK-verified broadcast date; player access and all playability are unverified.',
};

uniqueAppend(sources, newSources, 'id', 'source ID');
uniqueAppend(claims, newClaims, 'id', 'claim ID');
uniqueAppend(events, newEvents, 'id', 'group event ID');
uniqueAppend(memberEvents, newMemberRows, 'id', 'member event ID');
matrix.rows.push(matrixRow);

for (const person of memberSpec) {
  const member = coverage.members.find((row) => row.id === person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  if (!member || !cohort || !Array.isArray(member.member_event_candidates)) throw new Error(`H519 member/cohort link missing for ${person.name}`);
  for (const yearNumber of [2006, 2007]) {
    const event = newMemberRows.find((row) => row.member_id === person.id && row.event_date.includes(String(yearNumber)));
    const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === yearNumber);
    const before = yearNumber === 2006 ? person.before2006 : person.before2007;
    if (!event || !year || year.counted_topic_count !== before || year.counted_topic_ids.includes(event.topic_group)) throw new Error(`Unexpected H519 ${yearNumber} topic baseline for ${person.name}`);
    year.counted_topic_ids.push(event.topic_group);
    year.counted_topic_count = year.counted_topic_ids.length;
    year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    if (yearNumber === 2006) {
      if (!year.supporting_date_facts.some((fact) => fact.date_value === '2006-11-20' && fact.source_ids.includes('AKB15-S2093'))) {
        year.supporting_date_facts.push({
          fact_type: 'date_specific_public_activity_presence',
          date_value: '2006-11-20',
          source_ids: ['AKB15-S2093'],
          status: 'One contemporaneous fan diary names this member in a recorded ほねほねワルツ segment reportedly viewed on 2006-11-20; that date predates the official planned late-November window, so chronology is unresolved. Not an official as-run log or continuous membership interval.',
          interpretation: 'One fan-reported viewing date only; it does not establish an actual broadcast/premiere date, year-round activity interval, other viewers, or player exposure.',
        });
      }
      if (!year.interval_source_ids.includes('AKB15-S2093')) year.interval_source_ids.push('AKB15-S2093');
    }
    member.member_event_candidates.push({
      id: event.id,
      event_date: event.event_date,
      event_year: yearNumber,
      kind: event.kind,
      topic_group: event.topic_group,
      source_ids: event.source_ids,
      verification_status: event.verification_status,
      counted_toward_member_year_target: true,
    });
    member.event_count_by_verified_year[String(yearNumber)] = (member.event_count_by_verified_year[String(yearNumber)] ?? 0) + 1;
    cohort.member_event_candidate_record_count += 1;
    cohort.member_event_candidate_ids.push(event.id);
  }
}

for (const fact of newDateFacts) {
  const duplicate = roster.date_evidence.some((existing) => existing.member_id === fact.member_id &&
    existing.date_value === fact.date_value && (existing.source_ids ?? []).includes('AKB15-S2093'));
  if (duplicate) throw new Error(`Duplicate H519 point-presence fact: ${fact.member_id}@${fact.date_value}/AKB15-S2093`);
  roster.date_evidence.push(fact);
}
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += newDateFacts.length;

coverage.counts.source_member_event_candidate_rows += newMemberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.latest_research_batch = 'H519';
summary.latest_research_batch_runtime_changed = false;
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = coverage.counts.verified_member_year_denominator;
summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_member_event_rows = newMemberRows.length;
summary.latest_batch_member_event_rows_added = newMemberRows.length;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_new_member_names = [];
summary.latest_batch_member_year_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_member_topic_names = memberSpec.map((row) => row.name);
summary.latest_batch_existing_member_topic_year_pairs = memberSpec.flatMap((row) => [`${row.name}@2006`, `${row.name}@2007`]);
summary.latest_batch_sources_added = newSources.length;
summary.latest_batch_claims_added = newClaims.length;
summary.latest_batch_group_events_added = newEvents.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_completed_member_topics = 2;
summary.latest_batch_member_topic_groups_added = 2;
summary.latest_batch_topic_counts = Object.fromEntries(memberSpec.flatMap((row) => [[`${row.name}@2006`, row.before2006 + 1], [`${row.name}@2007`, row.before2007 + 1]]));
summary.latest_research_batch_counts = { sources: newSources.length, claims: newClaims.length, group_events_added: newEvents.length, group_events_updated: 0, member_event_candidates_added: newMemberRows.length, shared_member_topic_groups: 2, member_years_added: 0, identities_added: 0, date_evidence_facts_added: newDateFacts.length, runtime_changed: false };
summary.latest_research_batch_note = 'H519 adds the source-limited ほね組 from AKB48 children’s-program route: an official late-November broadcast announcement, one fan-diary viewing note dated 2006-11-20, the official 2007 CD date, and a retailer-listed 2007 DVD date/content. The diary date predates the official planned window and the chronology remains unresolved. Four members share one topic in each year; 4 single-source date-presence facts are added for 2006-11-20. No official as-run log, audience reach, sales or player access is established; no runtime/save/replay change.';
Object.assign(summary, {
  h519_sources_added: newSources.length,
  h519_claims_added: newClaims.length,
  h519_group_events_added: newEvents.length,
  h519_member_event_candidates_added: newMemberRows.length,
  h519_shared_member_topic_groups_added: 2,
  h519_member_years_added: 0,
  h519_date_evidence_facts_added: newDateFacts.length,
  h519_identity_records_added: 0,
  h519_runtime_changed: false,
  h519_validated: false,
  h519_validation_passed: null,
  h519_validation_failed: null,
  h519_validation_scope: 'R15 research-data integrity, attribution, shared member topics, dated presence, matrix and frozen-version checks; not simulation or browser playthrough',
});
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  latest_batch_member_event_rows: newMemberRows.length,
  latest_batch_new_member_years: 0,
  latest_batch_member_year_names: [],
  latest_batch_member_topic_names: memberSpec.map((row) => row.name),
};
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.distinct_counted_member_topic_groups = new Set(memberEvents.filter((row) => row.member_year_counted).map((row) => row.topic_group)).size;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.roster, roster);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);

console.log(JSON.stringify({
  batch: 'H519', backup,
  additions: { sources: newSources.length, claims: newClaims.length, groupEvents: newEvents.length, memberCandidates: newMemberRows.length, sharedMemberTopicGroups: 2, memberYears: 0, dateEvidenceFacts: newDateFacts.length, identities: 0 },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.date_evidence.length, denominator: coverage.counts.verified_member_year_denominator },
  coverage: { meetsAssignedTarget: coverage.counts.member_years_meeting_assigned_topic_target, belowAssignedTarget: coverage.counts.member_years_below_assigned_topic_target, atLeastTwoTopics: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline },
  matrix: matrix.counts,
}, null, 2));
