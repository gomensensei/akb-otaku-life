import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronologyPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const sources = [
  {
    id: 'AKB15-S348',
    title: 'AKB48官方Chronicle搜尋索引：2008年倉持明日香／成瀬理沙Team K正式加入日期',
    url: 'https://www.akb48.co.jp/about/chronicle/index.php?year=2009',
    published_at: null,
    publication_date_status: 'Official current chronology page; search index displays the March 2008 entries; direct page returned 503 during this review, so only indexed text was inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_chronicle_search_index_text_direct_page_unavailable',
    observed_via: 'The official AKB48 Chronicle search result displays 2008-03-04 as research student 倉持明日香正式加入Team K and 2008-03-24 as research student 成瀬理沙正式加入Team K. Direct page access failed with 503; use only the visible indexed text, corroborated by two same-day contemporary posts. This does not give either person’s initial AKB48 accession or continuous enrollment interval.',
    content_sensitivity: 'public_member_timeline_metadata; no private details',
    claims: ['AKB15-C338'],
  },
  {
    id: 'AKB15-S349',
    title: 'KEN爺同期記事：倉持明日香「チームK入り発表」',
    url: 'https://ameblo.jp/kenjey-factory/entry-10077430586.html',
    published_at: '2008-03-04T13:52:28+09:00',
    publication_date_status: 'Ameba March 2008 archive/search index lists 2008-03-04 13:52:28 JST; full post body reviewed.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_fan_blog_about_public_team_assignment',
    observed_via: 'The post title reports 倉持明日香’s Team K entry announcement; the body offers the author’s congratulations and individual commentary. It corroborates that the assignment was public on that date, not a general measure of fan sentiment or proof of her initial AKB48 accession.',
    content_sensitivity: 'public_member_news_and_one_author_opinion; paraphrase only',
    claims: ['AKB15-C339'],
  },
  {
    id: 'AKB15-S350',
    title: 'KEN爺同期記事：成瀬理沙「チームK入り発表」',
    url: 'https://ameblo.jp/kenjey-factory/entry-10082677038.html',
    published_at: '2008-03-24T21:57:02+09:00',
    publication_date_status: 'Ameba March 2008 archive/search index lists 2008-03-24 21:57:02 JST; full post body reviewed.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_fan_blog_about_public_team_assignment',
    observed_via: 'The post title reports 成瀬理沙’s Team K entry announcement; the body offers the author’s congratulations and individual commentary about Team K’s lineup and a planned fourth stage. It is one author’s contemporaneous reaction, not a general fan consensus or proof of her initial AKB48 accession.',
    content_sensitivity: 'public_member_news_and_one_author_opinion; paraphrase only',
    claims: ['AKB15-C340'],
  },
  {
    id: 'AKB15-S351',
    title: 'AKB48＠メモリスト同期觀覽報告：2008-08-12 Team K 4th第57回雙生誕祭',
    url: 'https://akb48.blog.fc2.com/blog-entry-1389.html?photo=true&sp=',
    published_at: '2008-08-12T23:58:00+09:00',
    publication_date_status: 'Page displays 2008-08-12 23:58 JST; contemporaneous first-person performance report reviewed.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_named_eyewitness_performance_report',
    observed_via: 'The report identifies a completed evening Team K 4th Stage performance as its 57th, lists 15 Team K performers including 倉持明日香 and 成瀬理沙, and records one Team K absence. Its title frames the event as a joint birthday celebration for 宮澤佐江 and 成瀬理沙. It also names six research students in a unit/backdancer note; their cohort identities require separate reconciliation. This single observer’s report does not establish a regular cast, every show’s lineup, ticket rules, player access, or general audience response.',
    content_sensitivity: 'public_performance_metadata_and_member_names; paraphrase only',
    claims: ['AKB15-C341'],
  },
];

const claims = [
  {
    id: 'AKB15-C338',
    claim: 'AKB48官方Chronicle搜尋索引列出研究生倉持明日香於2008-03-04、研究生成瀬理沙於2008-03-24正式加入Team K；官方頁直取503，故保留為索引文字，並以兩篇同日同期報告交叉支持。這是Team K職務／分隊變動日期，不是兩人的AKB48首次加入日，也不推算完整連續在籍區間。',
    source_ids: ['AKB15-S348', 'AKB15-S349', 'AKB15-S350'],
    event_date: '2008-03-04/2008-03-24',
    known_since: null,
    date_precision: 'The official chronology index gives exact March dates; same-day contemporary posts corroborate the public announcements. The official page itself returned 503.',
    verification_status: 'official_index_text_with_same_day_contemporary_blog_corroboration; direct official page unavailable',
    scope: 'Two separate date-specific Team K assignment records. Do not equate assignment with first AKB48 accession or infer continuous enrollment.',
  },
  {
    id: 'AKB15-C339',
    claim: 'KEN爺的2008-03-04同期文章標題記錄倉持明日香Team K加入發表；文章內是作者個人祝賀及看法。它支持該消息在當日已進入公開討論，不代表普遍飯圈反應或倉持的AKB48初次加入日期。',
    source_ids: ['AKB15-S349', 'AKB15-S348'],
    event_date: '2008-03-04',
    known_since: '2008-03-04',
    date_precision: 'Same-day post timestamp 2008-03-04 13:52:28 JST, listed by the contemporary monthly archive/search index.',
    verification_status: 'verified_same_day_public_team_assignment_announcement_in_contemporary_fan_blog; official chronicle direct page unavailable',
    scope: 'One dated team-assignment topic; not initial accession, full membership interval, or a population-level fan reaction.',
  },
  {
    id: 'AKB15-C340',
    claim: 'KEN爺的2008-03-24同期文章標題記錄成瀬理沙Team K加入發表；內文是作者個人祝賀及對隊伍配置的看法。它支持該消息在當日已進入公開討論，不代表普遍飯圈反應或成瀬的AKB48初次加入日期。',
    source_ids: ['AKB15-S350', 'AKB15-S348'],
    event_date: '2008-03-24',
    known_since: '2008-03-24',
    date_precision: 'Same-day post timestamp 2008-03-24 21:57:02 JST, listed by the contemporary monthly archive/search index.',
    verification_status: 'verified_same_day_public_team_assignment_announcement_in_contemporary_fan_blog; official chronicle direct page unavailable',
    scope: 'One dated team-assignment topic; not initial accession, full membership interval, or a population-level fan reaction.',
  },
  {
    id: 'AKB15-C341',
    claim: 'AKB48＠メモリスト於2008-08-12 23:58 JST刊出的同期觀覽報告記錄Team K 4th Stage第57回夜場，列15位Team K出演者並具名包括倉持明日香與成瀬理沙；文章標題將之描述為宮澤佐江與成瀬理沙的雙生誕祭。單場報告只支持當晚具名出席切片；標題措辭屬該觀覽者的描述，不代表全體觀眾反應。',
    source_ids: ['AKB15-S351'],
    event_date: '2008-08-12',
    known_since: '2008-08-12',
    date_precision: 'Contemporaneous page timestamp 2008-08-12 23:58 JST and same-date evening performance.',
    verification_status: 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance',
    scope: 'Create a single date-specific presence slice for each of the 15 named Team K performers. The same report names six research students in a unit/backdancer note; their cohort mapping remains a separate open reconciliation item.',
  },
];

const stagedPath = chronologyPath;
const staged = read(stagedPath);
const discoveriesPath = `${base}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const allPeople = [...staged, ...discoveries];
const teamKNames = ['秋元才加', '梅田彩佳', '大島優子', '大堀恵', '奥真奈美', '小野恵令奈', '河西智美', '倉持明日香', '小林香菜', '成瀬理沙', '野呂佳代', '早野薫', '増田有華', '松原夏海', '宮澤佐江'];
const people = teamKNames.map((name) => {
  const matches = allPeople.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error(`${name}: expected one unified identity row, found ${matches.length}`);
  if (!/^[1-7]期$/.test(matches[0].cohort ?? '')) throw new Error(`${name}: expected a numbered 1–7期 cohort, got ${matches[0].cohort}`);
  return matches[0];
});
const personByName = new Map(people.map((person) => [person.name_ja, person]));

const groupEvents = [
  {
    id: 'akb-2008-kuramochi-team-k-assignment-announcement',
    generation: null,
    member_ids: [personByName.get('倉持明日香').id],
    member_names_ja: ['倉持明日香'],
    event_date: '2008-03-04',
    known_since: '2008-03-04',
    kind: 'dated_research_student_team_k_assignment_announcement',
    source_ids: ['AKB15-S348', 'AKB15-S349'],
    claim_ids: ['AKB15-C338', 'AKB15-C339'],
    verification_status: 'official_chronicle_index_date corroborated by same-day contemporary report; direct official page unavailable',
    actual_attendance: 'not_applicable_assignment_announcement; no player action inferred',
    scope_note: '2008-03-04倉持明日香Team K正式加入日期由官方年表索引文字與同日文章標題支持；不是她的AKB48初次加入日，亦不推出完整在籍區間。',
    playability: 'research_only_not_runtime_verified',
  },
  {
    id: 'akb-2008-naruse-team-k-assignment-announcement',
    generation: null,
    member_ids: [personByName.get('成瀬理沙').id],
    member_names_ja: ['成瀬理沙'],
    event_date: '2008-03-24',
    known_since: '2008-03-24',
    kind: 'dated_research_student_team_k_assignment_announcement',
    source_ids: ['AKB15-S348', 'AKB15-S350'],
    claim_ids: ['AKB15-C338', 'AKB15-C340'],
    verification_status: 'official_chronicle_index_date corroborated by same-day contemporary report; direct official page unavailable',
    actual_attendance: 'not_applicable_assignment_announcement; no player action inferred',
    scope_note: '2008-03-24成瀬理沙Team K正式加入日期由官方年表索引文字與同日文章標題支持；不是她的AKB48初次加入日，亦不推出完整在籍區間。',
    playability: 'research_only_not_runtime_verified',
  },
  {
    id: 'akb-2008-team-k-fourth-stage-57th-performance-double-birthday',
    generation: null,
    member_ids: people.map((person) => person.id),
    member_names_ja: teamKNames,
    event_date: '2008-08-12',
    known_since: '2008-08-12',
    kind: 'team_k_fourth_stage_57th_named_performance_reported_as_double_birthday_event',
    source_ids: ['AKB15-S351'],
    claim_ids: ['AKB15-C341'],
    verification_status: 'verified_contemporaneous_eyewitness_report lists 15 Team K performers and six named research students in a unit/backdancer note; trainee cohort identities need reconciliation',
    research_student_names_ja: ['大家志津香', '有馬優茄', '藤本紗羅', '内田眞由美', '畑山亜梨紗', '村中聡美'],
    actual_attendance: 'not_claimed_for_player; no ticket, access, or player presence inferred',
    scope_note: '同期觀覽報告列出15位Team K出演者（不含休演的佐藤夏希）及一段由六名研究生參與的unit/backdancer記錄。此批只對15位Team K具名出演者建立成員年度候選；研究生名單已記於事件原文範圍，待逐人／逐招募路徑核對後再計入成員矩陣。單一場次不代表固定陣容或普遍粉絲反應。',
    playability: 'research_only_not_runtime_verified',
  },
];

const memberEvents = [];
for (const [name, eventDate, eventId, claimId, sourceId, kind, topicGroup] of [
  ['倉持明日香', '2008-03-04', 'akb-2008-kuramochi-team-k-assignment-announcement', 'AKB15-C339', 'AKB15-S349', 'dated_team_k_assignment_announcement', '2008-kuramochi-team-k-assignment-announcement'],
  ['成瀬理沙', '2008-03-24', 'akb-2008-naruse-team-k-assignment-announcement', 'AKB15-C340', 'AKB15-S350', 'dated_team_k_assignment_announcement', '2008-naruse-team-k-assignment-announcement'],
]) {
  const person = personByName.get(name);
  memberEvents.push({
    id: `akb15-member-2008-team-k-assignment-${person.id.split(':')[1]}`,
    generation: Number(person.cohort.match(/^([1-7])期$/)[1]),
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: person.name_ja,
    event_date: eventDate,
    announcement_date: eventDate,
    known_since: eventDate,
    kind,
    topic_group: topicGroup,
    related_event_id: eventId,
    related_event_ids: [eventId],
    source_ids: ['AKB15-S348', sourceId],
    claim_ids: ['AKB15-C338', claimId],
    verification_status: 'verified dated Team K assignment announcement; does not establish initial AKB48 accession or continuous membership interval',
    content_sensitivity: 'public_member_timeline_metadata; no private details',
    member_year_counted: true,
    research_target_tier: person.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; no player attendance, ticket draw, or personal member response inferred',
    date_precision: `Same-day contemporary post and official chronology index date this Team K assignment to ${eventDate}; official page direct access failed.`,
    scope_note: 'Counts one distinct 2008 member-year topic for this dated team assignment. It is not an initial AKB48 accession, public debut, or proof of a full continuous membership interval.',
  });
}

for (const person of people) {
  const priority = person.research_priority_groups?.includes('historical_kami8');
  memberEvents.push({
    id: `akb15-member-2008-k4-57th-${person.id.split(':')[1]}`,
    generation: Number(person.cohort.match(/^([1-7])期$/)[1]),
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: person.name_ja,
    event_date: '2008-08-12',
    announcement_date: null,
    known_since: '2008-08-12',
    kind: 'named_member_presence_at_one_k4_57th_performance',
    topic_group: '2008-team-k-4th-stage-57th-performance-double-birthday',
    related_event_id: 'akb-2008-team-k-fourth-stage-57th-performance-double-birthday',
    related_event_ids: ['akb-2008-team-k-fourth-stage-57th-performance-double-birthday'],
    source_ids: ['AKB15-S351'],
    claim_ids: ['AKB15-C341'],
    verification_status: 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; not a regular cast or all-show attendance record',
    content_sensitivity: 'public_work_and_performance; no fictionalized member contact or private affect',
    member_year_counted: true,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; no player attendance, ticket draw, or leave approval implemented',
    date_precision: 'The report displays 2008-08-12 23:58 JST and identifies the same-date evening performance.',
    scope_note: 'Counts one shared 2008 topic for this named Team K performer. This date-specific appearance does not prove other shows, a regular cast, continuous membership, or player access. The source title’s birthday framing is the observer’s description, not a universal audience response.',
  });
}

function addPresence(person) {
  const prior = person.membership_intervals_verified ?? [];
  const sameDay = prior.filter((row) => row.activity_presence_at === '2008-08-12');
  const intervals = prior.filter((row) => row.activity_presence_at !== '2008-08-12');
  intervals.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2008-08-12',
    interval_type: 'date-specific named completed Team K performance presence in a contemporaneous eyewitness report; not a continuous enrollment interval',
    source_ids: [...new Set(['AKB15-S351', ...sameDay.flatMap((row) => row.source_ids ?? [])])],
    verification_status: 'verified_contemporaneous_named_performance_presence_for_one_date; broader membership interval remains unknown',
  });
  const suffix = 'contemporaneous named Team K performance report confirms date-specific presence on 2008-08-12; no longer interval inferred';
  const priorStatus = String(person.verification_status ?? 'staged identity candidate').replaceAll(`; ${suffix}`, '');
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), 'AKB15-S351'])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2008])].sort((a, b) => a - b),
    membership_intervals_verified: intervals,
    verification_status: `${priorStatus}; ${suffix}`,
  };
}

const teamKIds = new Set(people.map((person) => person.id));
const updatedStaged = staged.map((person) => teamKIds.has(person.id) ? addPresence(person) : person);
const updatedDiscoveries = discoveries.map((person) => teamKIds.has(person.id) ? addPresence(person) : person);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixUpsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, row);
  return [...byId.values()];
};
matrix.date = '2026-10-26';
matrix.rows = matrixUpsert(matrix.rows, [
  {
    ...matrix.rows.find((row) => row.id === 'H37'),
    acceptance_contract: '官方Stage archive記載公演期2008-05-31至2009-04-04及16名錄音成員；2008-05-30官方公告初日安排翌日舉行，2008-05-31官方回報確認梅田彩佳於初日所有歌曲出演。梅田只計一個5月31日topic；倉持明日香與成瀬理沙的同日同期Team K加入公告，以及兩人8月12日第57回出演，另列H39/H40。這些後續資料不證明她們於5月31日首日出演，因此H37首日名單仍只列梅田；錄音cast不作首日名單。未驗票務、玩家入場或runtime分支。',
  },
  {
    id: 'H39',
    subject: '2008 research-student Team K assignments: 倉持明日香 and 成瀬理沙',
    year_range: '2008',
    claim_ids: ['AKB15-C338', 'AKB15-C339', 'AKB15-C340'],
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: '官方Chronicle搜尋索引列出倉持明日香3月4日、成瀬理沙3月24日正式加入Team K；直頁503，兩篇同日同期個人網誌文章標題交叉支持當日消息。分別記兩個日期事件；不把分隊加入日當AKB48初次加入、初舞台、全期在籍或一般飯圈反應。史實未接runtime，無browser分支驗收。',
  },
  {
    id: 'H40',
    subject: '2008-08-12 Team K 4th Stage 57th performance and date-specific member slices',
    year_range: '2008',
    claim_ids: ['AKB15-C341'],
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: '同期觀覽報告記Team K 4th第57回夜場，列15位Team K出演者；為15位具名Team K成員各建立2008-08-12單日切片及一個共享topic。報告標題以宮澤佐江、成瀬理沙描述雙生誕祭，六名研究生另見unit/backdancer記錄；研究生身份與多重期別尚待成員矩陣核對，本批不計入該六人。單一觀覽者記錄不代表固定陣容、一般票務、普遍粉絲反應或玩家入場，亦未進runtime/browser驗收。',
  },
]);
matrix.counts = {
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'complete').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), groupEvents));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberEvents));
write(stagedPath, updatedStaged);
write(discoveriesPath, updatedDiscoveries);
write(matrixPath, matrix);
console.log(JSON.stringify({
  sources: sources.map((row) => row.id),
  claims: claims.map((row) => row.id),
  group_events: groupEvents.map((row) => row.id),
  member_event_candidates: memberEvents.length,
  team_k_performance_members: teamKNames,
  team_k_assignment_members: ['倉持明日香', '成瀬理沙'],
  research_student_names_held_for_cohort_reconciliation: groupEvents[2].research_student_names_ja,
  matrix: matrix.counts,
}, null, 2));
