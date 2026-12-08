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
const chronologyPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const sourcePremiereId = 'AKB15-S330';
const sourceInterviewId = 'AKB15-S331';
const claimPremiereId = 'AKB15-C320';
const claimInterviewId = 'AKB15-C321';
const premiereEventId = 'akb-2007-akb48-plus10-premiere';
const interviewEventId = 'akb-2017-third-generation-plus10-retrospective';

const sources = [
  {
    id: sourcePremiereId,
    title: 'エンタ!959公式番組アーカイブ：AKB48＋10! #1',
    url: 'https://www.cs959.com/akb10/10000303_1.html',
    published_at: null,
    publication_date_status: 'official channel archive page; original page publication date unknown; page lists original 2007-10 broadcast schedule and later October repeat slots',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_channel_program_archive_and_broadcast_schedule',
    observed_via: 'Fetched and read the current official CS959/Enta archive page. It labels the episode AKB48＋10! #1 and lists broadcasts on 2007-10-02 21:00, 10-07 16:00, 10-09 21:00, 10-14 16:00, 10-19 14:00, and 10-26 14:00 JST. Its description says the Team B members were preparing for a new stage, filming backstage/off-shot material, and proposing ideas for the programme. The page does not list each individual appearing member, subscription eligibility by region, or an original page publication date.',
    content_sensitivity: 'public_broadcast_metadata; no programme footage mirrored',
    claims: [claimPremiereId],
  },
  {
    id: sourceInterviewId,
    title: '週プレNEWS：渡辺麻友・柏木由紀 3期生デビュー10周年対談',
    url: 'https://wpb.shueisha.co.jp/gravure/news/20170410-82868/',
    published_at: '2017-04-10',
    publication_date_status: 'publisher page displays 2017-04-10 10:00 update; retrospective statements describe earlier memories and are not 2007 contemporaneous audience evidence',
    retrieved_at: '2026-10-26',
    source_level: 'A_publisher_interview_with_named_members_and_retrospective_memories',
    observed_via: 'Read the Weekly Playboy/週プレNEWS article. It identifies 渡辺麻友 and 柏木由紀 as current AKB48 Team B members and interviews them for the tenth anniversary of their 2007 debut. The pair discuss the Team B-centred programme AKB48＋10!, including that not all members appeared in each episode and that participants were announced for recordings. This is a 2017 recollection by the named interviewees, not a dated 2007 selection notice or a survey of all members.',
    content_sensitivity: 'public_named_interview; paraphrase only in game copy',
    claims: [claimInterviewId],
  },
];

const claims = [
  {
    id: claimPremiereId,
    claim: 'エンタ!959官方檔案把「AKB48＋10! #1」的播出列為2007-10-02 21:00 JST，並列出同月多個重播時段。節目介紹描述Team B正為新公演排練、拍攝幕後／off-shot內容，並由Team B成員提出節目企劃；頁面沒有列明每位實際出鏡者，原始頁面發表日期及各地收看資格未知。',
    source_ids: [sourcePremiereId],
    event_date: '2007-10-02',
    known_since: null,
    date_precision: 'Official archive lists the broadcast schedule; archive page publication/advance-announcement date is unknown.',
    verification_status: 'verified_official_channel_archive_broadcast_schedule_and_episode_description; named individual lineup and regional eligibility unknown',
    scope: '可作Team B新公演排練、幕後影像與成員參與企劃的群體題材；不能推定每位Team B成員都出鏡、海外家庭可收看或玩家已訂閱。重播時段是該頁所列播出安排，玩家選擇哪一時段仍屬模擬條件。',
  },
  {
    id: claimInterviewId,
    claim: '週プレNEWS於2017-04-10 10:00刊出渡辺麻友與柏木由紀的3期生出道十周年對談，將兩人介紹為現役AKB48 Team B成員。兩人回憶AKB48＋10!是以Team B為中心的節目，並提及每集並非全員參加、錄影名單會另行公布；這是兩位受訪者在2017年的個人回憶，不證明2007每集的實際名單或所有成員的共同感受。',
    source_ids: [sourceInterviewId],
    event_date: '2017-04-10',
    known_since: '2017-04-10',
    date_precision: 'Publisher page gives 2017-04-10 10:00 update; prior programme memories are retrospective.',
    verification_status: 'verified_dated_publisher_interview_and_two_named_current_member_presence_slices; recollection is attributed, not generalized',
    scope: '建立柏木由紀與渡辺麻友在2017-04-10的具名活動存在切片及一個共同訪談topic；不由此反推完整2017年在籍區間，也不把訪談內不同回憶拆成多個topic。',
  },
];

const peoplePaths = [chronologyPath, `${dataDir}/member-discoveries.json`];
const peopleByPath = peoplePaths.map((path) => ({ path, rows: read(path) }));
const allPeople = peopleByPath.flatMap(({ path, rows }) => rows.map((person) => ({ path, person })));
const namedPeople = ['渡辺麻友', '柏木由紀'].map((name) => {
  const matches = allPeople.filter(({ person }) => person.name_ja === name && person.cohort === '3期');
  if (matches.length !== 1) throw new Error(`${name}: expected exactly one 3期 identity row; found ${matches.length}`);
  return matches[0];
});
const activityDate = '2017-04-10';
const updatedRows = new Map(peopleByPath.map(({ path, rows }) => [path, rows]));
for (const { path, person: original } of namedPeople) {
  const interval = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: activityDate,
    interval_type: 'date-specific current AKB48 member presence in a named public anniversary interview; no full-year interval or formal accession date inferred',
    source_ids: [sourceInterviewId],
    verification_status: 'verified_named_current_member_presence_on_2017-04-10; broader active interval and formal accession date remain unknown',
  };
  const intervals = original.membership_intervals_verified ?? [];
  const updated = {
    ...original,
    source_ids: [...new Set([...(original.source_ids ?? []), sourceInterviewId])],
    membership_years_verified: [...new Set([...(original.membership_years_verified ?? []), 2017])].sort((a, b) => a - b),
    membership_intervals_verified: [...intervals.filter((row) => row.activity_presence_at !== activityDate), interval],
    verification_status: `${original.verification_status ?? 'source-supported identity candidate'}; interview confirms named current AKB48 presence on 2017-04-10 only; no continuous 2017 interval inferred`,
  };
  const rows = updatedRows.get(path);
  updatedRows.set(path, rows.map((person) => person.id === original.id ? updated : person));
}

const peopleMap = new Map(allPeople.map(({ person }) => [person.id, person]));
const interviewMembers = namedPeople.map(({ person }) => peopleMap.get(person.id));
const premiereEvent = {
  id: premiereEventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-10-02',
  known_since: null,
  kind: 'team_b_plus10_program_premiere_and_backstage_planning',
  source_ids: [sourcePremiereId],
  claim_ids: [claimPremiereId],
  verification_status: 'verified_official_channel_episode_archive_and_broadcast_schedule; no named individual lineup or contemporaneous announcement date',
  actual_attendance: 'not_applicable_to_player; household access, regional availability, and player viewing are not inferred',
  scope_note: 'Official archive lists the first episode and several October 2007 broadcast slots. The episode description says Team B was preparing for a new stage, includes backstage/off-shot material, and asks the group for programme ideas. It does not name individual appearances.',
  playability: 'research_only_not_runtime_verified',
};
const interviewEvent = {
  id: interviewEventId,
  generation: null,
  member_ids: interviewMembers.map((person) => person.id),
  member_names_ja: ['渡辺麻友', '柏木由紀'],
  event_date: activityDate,
  known_since: activityDate,
  kind: 'third_generation_tenth_anniversary_interview_and_plus10_memories',
  source_ids: [sourceInterviewId],
  claim_ids: [claimInterviewId],
  verification_status: 'verified_dated_publisher_interview with two named current Team B members; memories are retrospective and individually attributed',
  actual_attendance: 'not_applicable_to_player; the article is public, but readership and access are not assumed',
  scope_note: 'One shared 2017 interview topic and two date-specific current-member presence slices. The article recalls Team B programme participation and member selection; it is not evidence of a 2007 episode cast or a universal member/fan reaction.',
  playability: 'research_only_not_runtime_verified',
};
const memberDetails = namedPeople.map(({ person }) => ({
  id: `akb15-member-plus10-retrospective-${person.id.split(':')[1]}`,
  generation: 3,
  cohort: '3期',
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: activityDate,
  known_since: activityDate,
  kind: 'named_member_2017_public_retrospective_interview',
  topic_group: '2017_team_b_plus10_10th_anniversary_interview',
  related_event_id: interviewEventId,
  source_ids: [sourceInterviewId],
  claim_ids: [claimInterviewId],
  verification_status: 'verified_named_current_member_interview_presence; shared retrospective topic, no full-year interval inferred',
  content_sensitivity: 'public_named_interview; paraphrase only in game copy',
  member_year_counted: true,
  research_target_tier: 'historical_kami8_priority_8_topics',
  playability: 'research_only; no fictional private response, player attendance, or universal reaction implemented',
  date_precision: 'single dated public interview on 2017-04-10; broader active interval remains unknown',
  scope_note: 'Counts one shared 2017 public interview topic for this named current Team B member. Statements about AKB48＋10! are the interviewee’s retrospective memory and must remain attributed; no other 2007 episode or member response is inferred.',
}));

write(`${dataDir}/sources.json`, upsert(read(`${dataDir}/sources.json`), sources));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), claims));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), [premiereEvent, interviewEvent]));
write(`${dataDir}/member-events.json`, upsert(read(`${dataDir}/member-events.json`), memberDetails));
for (const [path, rows] of updatedRows) write(path, rows);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptances = [
  {
    id: 'H32',
    subject: 'AKB48＋10! first episode, Team B backstage preparation and repeat schedule',
    year_range: '2007',
    claim_ids: [claimPremiereId],
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: 'エンタ!959官方節目檔案列AKB48＋10! #1於2007-10-02首播及10月重播時段，描述Team B為新公演排練、幕後拍攝及由成員提出企劃。原頁公開日期、個別出鏡名單、玩家家庭訂閱／地區可及性未知；不能把Team B共同節目內容灌為每位成員個人年度topic。生活模擬可提供已訂閱、看重播、問友人、稍後了解或略過等推演，分支與可及性仍須runtime實玩驗收。',
  },
  {
    id: 'H33',
    subject: '2017 third-generation anniversary interview and attributed memories of AKB48＋10!',
    year_range: '2017',
    claim_ids: [claimInterviewId],
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: '週プレNEWS頁面核2017-04-10對談發布時間、渡辺麻友與柏木由紀具名現役成員身份，以及她們對AKB48＋10!的個人回憶。只建立兩個同日活動存在切片及一個共享topic，不延伸為整年在籍、不推2007各集實際出演名單，也不把受訪者回憶推廣為全員感受。回坑者／新飯的後見接觸草稿尚未接runtime或browser驗收。',
  },
];
matrix.rows = upsert(matrix.rows, acceptances);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sources: sources.map((row) => row.id), claims: claims.map((row) => row.id), events: [premiereEvent.id, interviewEvent.id], member_candidates: memberDetails.map(({ member_name_ja }) => member_name_ja), acceptances: acceptances.map(({ id }) => id) }, null, 2));
