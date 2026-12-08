import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const chronologyPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const names = ['大江朝美', '駒谷仁美', '戸島花', '中西里菜', '成田梨紗'];
const sourceIds = ['AKB15-S338', 'AKB15-S339', 'AKB15-S340', 'AKB15-S341', 'AKB15-S342'];
const claimIds = ['AKB15-C327', 'AKB15-C328', 'AKB15-C329', 'AKB15-C330', 'AKB15-C331', 'AKB15-C332'];
const announcementEventId = 'akb-2008-five-first-generation-members-graduation-announced';
const finalStageEventId = 'akb-2008-five-first-generation-members-nhk-hall-final-stage';
const finalStageDate = '2008-11-23';
const intervalSourceIds = ['AKB15-S339', 'AKB15-S340'];

const sources = [
  {
    id: 'AKB15-S338',
    title: 'AKB48 Official Blog：「卒業発表」五人の卒業日程與本人訊息',
    url: 'https://ameblo.jp/akihabara48/entry-10148058474.html',
    published_at: '2008-10-06T15:55:11+09:00',
    publication_date_status: 'AKB48 official blog JSON-LD datePublished metadata; 2008-10-06 15:55:11 JST',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_announcement_and_member_statements',
    observed_via: 'Opened the full official blog post and checked its JSON-LD publication timestamp. It reports the five members announced the previous day that their last theater performance was planned for October 11 and their AKB48 graduation for the November 23 NHK Hall concert. It reproduces separate messages attributed to each member. These statements establish what was publicly communicated, not independently verified private motives or medical conclusions.',
    content_sensitivity: 'public_member_graduation_statements; health wording only as a member-attributed public statement',
    claims: ['AKB15-C327', 'AKB15-C329'],
  },
  {
    id: 'AKB15-S339',
    title: 'AKB48 Official Discography：2008-11-23 NHK HALL live DVD archive',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=85',
    published_at: null,
    publication_date_status: 'current official retrospective catalog; page lists the DVD release date as 2008-12-27 but does not show its own first-publication date',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_event_and_video_catalog',
    observed_via: 'Opened the official catalog page. It identifies the November 23, 2008 NHK Hall concert by title, says the five members had their last stage that day, lists the DVD release as December 27, and gives the concert and making-of disc lengths. The page does not name the five people in the body text.',
    content_sensitivity: 'public_event_archive; no individual purchase or viewing inferred',
    claims: ['AKB15-C328'],
  },
  {
    id: 'AKB15-S340',
    title: 'ORICON NEWS：AKB48 early launch members graduate at NHK Hall concert',
    url: 'https://www.oricon.co.jp/news/60383/full/',
    published_at: '2008-11-23T18:00:00+09:00',
    publication_date_status: 'contemporary report; page timestamp 2008-11-23 18:00 JST',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_report_with_named_members',
    observed_via: 'Opened the article. It names 戸島花、駒谷仁美、成田梨紗、中西里菜、大江朝美, says they graduated with the NHK Hall performance, and describes them as Team A/early launch members. The report separately says the hall was full with 3,000 fans; this is one contemporary outlet’s figure, not an audited attendance count.',
    content_sensitivity: 'public_member_event_and_reported_attendance; no universal fan reaction inferred',
    claims: ['AKB15-C328', 'AKB15-C330'],
  },
  {
    id: 'AKB15-S341',
    title: '日刊スポーツ：AKB48五人の卒業公演報道',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20081124-432948.html',
    published_at: '2008-11-24T07:57:00+09:00',
    publication_date_status: 'contemporary report; page timestamp 2008-11-24 07:57 JST',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_report_of_completed_event',
    observed_via: 'Opened the full article. It names all five, reports the November 23 NHK Hall performance, 33 songs, a graduation segment at the second encore, and approximately 3,800 tickets sold within minutes. That ticket figure and ORICON’s report of a full 3,000-person hall use different stated measures; neither is converted into a definitive actual attendance total.',
    content_sensitivity: 'public_event_and_media_estimates; figures remain source-attributed',
    claims: ['AKB15-C328', 'AKB15-C330'],
  },
  {
    id: 'AKB15-S342',
    title: 'Cinderella Story：2008-11-23 NHK Hall concert single-attendee report',
    url: 'https://uranokazumi.hatenadiary.jp/entry/20081123/p1',
    published_at: '2008-11-23',
    publication_date_status: 'first-person blog entry dated 2008-11-23; precise clock time is not established',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_first_person_attendee_account',
    observed_via: 'Opened the full post. The author identifies a fan-club ticket, records a personal setlist including「クラスメイト」performed by the five named members, and says a service-industry work shift on the holiday delayed arrival until about 18:20. This is one person’s account; it does not establish general work patterns, ticket-entry rules, or typical fan experience.',
    content_sensitivity: 'public_single_person_fan_account; employment and arrival story must remain attributed and nonrepresentative',
    claims: ['AKB15-C331', 'AKB15-C332'],
  },
];

const claims = [
  {
    id: 'AKB15-C327',
    claim: 'AKB48 Official Blog於2008-10-06 15:55:11 JST發布五人畢業消息，稱她們前一日於Team A公演公布：預定10月11日為最後劇場公演，並於11月23日NHK Hall演唱會畢業。10月11日是公告中的預定日期，本資料不把它單獨當成已完成的最後舞台或AKB48離隊生效日。',
    source_ids: ['AKB15-S338'],
    event_date: '2008-10-06/2008-11-23',
    known_since: '2008-10-06',
    date_precision: 'official blog JSON-LD timestamp to the second; October 11 is a planned last theater performance; November 23 is the announced graduation event date',
    verification_status: 'verified_official_public_announcement_and_planned_schedule; scheduled_theater_date_not_independently_confirmed_as_completed',
    scope: '公告日、預定最後劇場公演、正式告別場次分開記錄；不據此推個別粉絲知悉、抽票、交通或出席。',
  },
  {
    id: 'AKB15-C328',
    claim: 'AKB48官方影像目錄將2008-11-23東京NHK Hall演唱會列為五人的last stage；ORICON與日刊體育同期報道分別列出大江朝美、駒谷仁美、戸島花、中西里菜、成田梨紗，並報道她們隨該場演出畢業。',
    source_ids: ['AKB15-S339', 'AKB15-S340', 'AKB15-S341'],
    event_date: '2008-11-23',
    known_since: '2008-11-23',
    date_precision: 'official retrospective catalog and two contemporary reports agree on the event date and named five; formal accession dates remain unknown',
    verification_status: 'verified_official_event_archive_crosschecked_with_two_contemporary_named_reports',
    scope: '只建立五人的2008-11-23單日AKB48活動存在切片；不延伸為無中斷全年在籍或正式加入日期。',
  },
  {
    id: 'AKB15-C329',
    claim: '官方畢業公告刊出分別歸於五人的公開訊息：成田梨紗談獨立從事藝能活動，駒谷仁美談個人目標及其後舞台／DVD計劃，大江朝美談演員夢想，戸島花把20歲視為轉換時點，中西里菜在本人訊息中提到腰部狀況令她難以按理想方式演出。這些是官方頁面刊出的成員自述，不作外部醫療判定或對私人動機的推論。',
    source_ids: ['AKB15-S338'],
    event_date: '2008-10-06',
    known_since: '2008-10-06',
    date_precision: 'official blog publication timestamp; paraphrases each member-attributed message',
    verification_status: 'verified_attributed_public_member_statements_not_independently_generalized',
    scope: '故事可讓玩家讀到不同成員如何公開表述下一步；不可替她們添加對玩家的私下對話、情感、醫療細節或未刊出的反應。',
  },
  {
    id: 'AKB15-C330',
    claim: 'ORICON報道約3,000名觀眾滿場；日刊體育則報道約3,800張門票售出後數分鐘售罄。兩篇同期報道的數字和措辭不同，保留來源歸屬，不合併為精確實到人數。',
    source_ids: ['AKB15-S340', 'AKB15-S341'],
    event_date: '2008-11-23',
    known_since: '2008-11-23',
    date_precision: 'two contemporary article statements; one describes audience, one describes tickets sold',
    verification_status: 'verified_as_distinct_source_attributed_figures_not_audited_attendance',
    scope: '不把估計人數作玩家抽票率、歷史場館容量或普遍人氣校準。',
  },
  {
    id: 'AKB15-C331',
    claim: '一名同期觀眾在2008-11-23的個人網誌表示，自己於三連休中的服務業工作日未能準時抵達，約18:20才到NHK Hall。這是單一自述案例，不代表一般服務業工作者、門票入場規則或其他觀眾的經歷。',
    source_ids: ['AKB15-S342'],
    event_date: '2008-11-23',
    known_since: '2008-11-23',
    date_precision: 'first-person post dated the event day; arrival time is the author’s account',
    verification_status: 'verified_single_contemporary_attendee_testimony_not_representative',
    scope: '僅作「工時會改變能否準時參與」的故事設計線索，不提供工作類別機率或允許遲到入場的歷史規則。',
  },
  {
    id: 'AKB15-C332',
    claim: '同一位觀眾的現場筆記把「クラスメイト」記為大江朝美、駒谷仁美、戸島花、中西里菜、成田梨紗五人演出。這是個別觀覽紀錄；不另拆成五個獨立個人事件，也不據此推全場反應。',
    source_ids: ['AKB15-S342'],
    event_date: '2008-11-23',
    known_since: '2008-11-23',
    date_precision: 'single attendee setlist note dated 2008-11-23',
    verification_status: 'verified_single_contemporary_setlist_account_not_official_performance_roster',
    scope: '可作為有來源的具體演出畫面候選；不複製歌詞、不推定粉絲共識或任何個人玩家的實際聆聽。',
  },
];

const people = [...read(chronologyPath), ...read(`${dataDir}/member-discoveries.json`)];
const peopleByName = new Map(people.map((person) => [person.name_ja, person]));
const selectedPeople = names.map((name) => {
  const person = peopleByName.get(name);
  if (!person) throw new Error(`${name}: missing staged/discovered identity`);
  if (person.cohort !== '1期') throw new Error(`${name}: expected staged 1期 identity, found ${person.cohort}`);
  return person;
});
const memberIds = selectedPeople.map((person) => person.id);

const announcementEvent = {
  id: announcementEventId,
  generation: 1,
  member_ids: memberIds,
  member_names_ja: names,
  event_date: '2008-10-06',
  known_since: '2008-10-06',
  kind: 'five_member_graduation_announcement_and_public_statements',
  source_ids: ['AKB15-S338'],
  claim_ids: ['AKB15-C327', 'AKB15-C329'],
  verification_status: 'official_blog_announced_future_final_theater_date_and_nhk_hall_graduation; member_messages_are_attributed_public_statements',
  actual_attendance: 'announcement_not_a_live_fan_event; no player awareness or attendance inferred',
  scope_note: 'The official announcement distinguishes the planned October 11 last theater performance from the November 23 AKB48 graduation event. The date of the official message is supported by JSON-LD metadata. No individual player interest, travel, or knowledge is inferred.',
  playability: 'research_only_not_runtime_verified',
};

const finalStageEvent = {
  id: finalStageEventId,
  generation: 1,
  member_ids: memberIds,
  member_names_ja: names,
  event_date: finalStageDate,
  known_since: finalStageDate,
  kind: 'five_first_generation_members_final_akb48_stage_and_graduation',
  source_ids: ['AKB15-S339', 'AKB15-S340', 'AKB15-S341', 'AKB15-S342'],
  claim_ids: ['AKB15-C328', 'AKB15-C330', 'AKB15-C331', 'AKB15-C332'],
  verification_status: 'official_video_catalog_confirms_five_last_stage; two_contemporary_reports_name_graduates; attendance_and_setlist_details_remain_source_attributed',
  actual_attendance: 'not_claimed_for_player; one cited attendee report is not a proxy for general access or experience',
  scope_note: 'The event occurred at NHK Hall in Tokyo on 2008-11-23. Sources differ in how they state crowd/ticket figures; they are not collapsed into an actual attendance total. The October 11 date in the earlier official announcement is a planned last theater performance, not the graduation date and not independently verified here as completed.',
  playability: 'research_only_not_runtime_verified',
};

const presenceInterval = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: finalStageDate,
  interval_type: 'date-specific AKB48 final-stage and graduation presence confirmed by official catalog and contemporary named report; confirms active status on 2008-11-23 only, not formal accession or continuous membership',
  source_ids: intervalSourceIds,
  verification_status: 'verified_official_event_archive_and_contemporary_named_member_presence; full membership interval and accession date unresolved',
};
function addPresence(person) {
  const oldIntervals = person.membership_intervals_verified ?? [];
  const sameDay = oldIntervals.filter((row) => row.activity_presence_at === finalStageDate);
  const statusSuffix = `official catalog and contemporary named report confirm AKB48 final-stage presence on ${finalStageDate}; continuous interval and formal accession remain unresolved`;
  const baseStatus = String(person.verification_status ?? 'staged_identity').replaceAll(`; ${statusSuffix}`, '');
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), ...intervalSourceIds])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2008])].sort((a, b) => a - b),
    membership_intervals_verified: [
      ...oldIntervals.filter((row) => row.activity_presence_at !== finalStageDate),
      { ...presenceInterval, source_ids: [...new Set([...intervalSourceIds, ...sameDay.flatMap((row) => row.source_ids ?? [])])] },
    ],
    last_enrolled_at: finalStageDate,
    verification_status: `${baseStatus}; ${statusSuffix}`,
  };
}

const personIdSet = new Set(memberIds);
const updatedStaged = read(chronologyPath).map((person) => personIdSet.has(person.id) ? addPresence(person) : person);
const updatedDiscoveries = read(`${dataDir}/member-discoveries.json`).map((person) => personIdSet.has(person.id) ? addPresence(person) : person);

const memberDetails = selectedPeople.map((person) => {
  const generation = Number(person.cohort.match(/^(\d+)期$/)?.[1]);
  return {
    id: `akb15-member-2008-final-stage-${person.id.split(':')[1]}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: person.name_ja,
    event_date: finalStageDate,
    announcement_date: '2008-10-06',
    known_since: '2008-10-06',
    kind: 'named_member_final_akb48_stage_and_graduation_arc',
    topic_group: '2008-five-first-generation-members-graduation-arc',
    related_event_id: finalStageEventId,
    related_event_ids: [announcementEventId, finalStageEventId],
    source_ids: sourceIds,
    claim_ids: claimIds,
    verification_status: 'verified_official_announcement_and_final_stage; this shared farewell arc counts once per member-year',
    content_sensitivity: 'public_member_departure_and_attributed_public_statements; no invented personal interaction or universal fan reaction',
    member_year_counted: true,
    research_target_tier: person.research_priority_groups?.includes('historical_kami8')
      ? 'historical_kami8_priority_8_topics'
      : 'generation_1_to_7_5_topics',
    playability: 'research_only; no attendance, leave approval, ticket outcome, or later viewing implemented',
    date_precision: 'announcement published 2008-10-06; scheduled theater date 2008-10-11; completed final AKB48 stage 2008-11-23; accession date and continuous interval remain unknown',
    scope_note: 'Counts one distinct 2008 graduation arc per named member, not each announcement, song, article, or farewell segment as a separate topic. The October 11 theater date was scheduled in the announcement but is not independently verified here as completed. The November 23 event is the confirmed final AKB48 stage. Fan access and work/family/travel outcomes remain player-specific simulation design, not history.',
  };
});

const memberEvents = read(`${dataDir}/member-events.json`).map((row) => {
  if (row.kind !== 'departure_event_date_candidate' || !names.includes(row.member_name_ja)) return row;
  return {
    ...row,
    event_date: finalStageDate,
    announcement_date: '2008-10-06',
    known_since: '2008-10-06',
    source_ids: ['AKB15-S338', 'AKB15-S339', 'AKB15-S340'],
    verification_status: 'official_announcement_and_final_stage_archive_correct_departure_date_from_2008-10-11_scheduled_theater_date_to_2008-11-23_graduation; continuous_interval_not_established',
    scope_note: 'The earlier 2008-10-11 value was the announced planned last theater performance, not the AKB48 graduation date. Official announcement and final-stage archive support the 2008-11-23 graduation date. This chronology row is not an additional person-year topic.',
  };
});

write(`${dataDir}/sources.json`, upsert(read(`${dataDir}/sources.json`), sources));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), claims));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), [announcementEvent, finalStageEvent]));
write(`${dataDir}/member-events.json`, upsert(memberEvents, memberDetails));
write(chronologyPath, updatedStaged);
write(`${dataDir}/member-discoveries.json`, updatedDiscoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H36',
  subject: '2008 five first-generation members’ graduation announcement, final stage, and fan access',
  year_range: '2008',
  claim_ids: claimIds,
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'AKB48官方Blog JSON-LD核10月6日公告及五人的公開自述；公告把10月11日列為預定最後劇場公演、11月23日列為畢業場次，不能混為同一離隊日。官方影像目錄與ORICON／日刊體育同期報道核11月23日NHK Hall最後舞台及五人名單，為五人各加一個2008成員topic及單日活動存在切片，正式加入日與連續在籍仍unknown；更正舊departure候選。約3,000觀眾與約3,800張售罄門票保留各自來源口徑，不用作實到數或機率。單一觀眾工作遲到紀錄只作非代表性設計線索。需要實玩驗收：新飯／老飯、學生／輪班者／海外玩家均可略過、延後、查看公開消息或嘗試安排；休假不保證批准、交通與票不保證成功、不得捏造成員對玩家私下回應；後來DVD回看與海外可及性分開核實。所有分支仍research-only，未接runtime、未browser／舊檔replay。',
}]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_verified === true).length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  added_sources: sources.length,
  added_claims: claims.length,
  group_events: [announcementEvent.id, finalStageEvent.id],
  member_topic_candidates: memberDetails.map((row) => ({ name_ja: row.member_name_ja, generation: row.generation, topic_group: row.topic_group })),
  corrected_departure_rows: memberEvents.filter((row) => row.kind === 'departure_event_date_candidate' && names.includes(row.member_name_ja)).map(({ member_name_ja, event_date, announcement_date }) => ({ member_name_ja, event_date, announcement_date })),
  matrix: matrix.counts,
}, null, 2));
