import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dir = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const source = {
  id: 'AKB15-S320',
  title: 'livedoorニュース：同期活動報道「軽蔑していた愛情」發售握手會',
  url: 'https://news.livedoor.com/article/detail/3126354/',
  published_at: '2007-04-19',
  publication_date_status: 'dated contemporary report; page timestamp 2007-04-19 12:15',
  retrieved_at: '2026-10-25',
  source_level: 'B_contemporary_event_report',
  observed_via: 'Opened and read the contemporary report. It states that the 2007-04-17 and 2007-04-18 CD-purchase-targeted handshake events had taken place, names participants by session, describes rain and an estimated 1,000 attendees at the 18th event, and attributes a brief public comment to 秋元才加. It also lists later 2007-04-19 through 2007-04-22 sessions; those remain scheduled in this source and are not treated as completed attendance.',
  content_sensitivity: 'public_group_event_history',
  claims: ['AKB15-C311'],
};

const day17 = ['前田敦子', '小嶋陽菜', '中西里菜', '増山加弥乃', '佐藤由加理', '宮澤佐江', '佐藤夏希', '奥真奈美', '篠田麻里子', '高橋みなみ', '板野友美', '大島麻衣', '戸島花', '増田有華', '小林香菜', '大堀恵'];
const day18 = ['大島優子', '河西智美', '増田有華', '佐藤夏希', '野呂佳代', '早野薫', '小野恵令奈', '小林香菜', '秋元才加', '宮澤佐江', '松原夏海', '高田彩奈'];
const names = [...new Set([...day17, ...day18])];
const completedNames = new Set(names);
const normalizePresenceStatus = (person, intervals, fallback, extra) => {
  const knownNotes = [
    '; contemporaneous report verifies AKB48 member presence on 2006-02-19 only; formal accession and continuous interval remain unknown',
    '; contemporaneous report verifies named participation in the completed AKB48 stage on 2006-10-25 only; formal accession and continuous interval remain unknown',
    '; contemporary report verifies named participation in completed 2007-04-17/18 single-release handshake session(s) only; formal accession and continuous interval remain separate',
  ];
  let status = String(person.verification_status ?? fallback);
  for (const note of knownNotes) status = status.replaceAll(note, '');
  const dates = new Set(intervals.map((row) => row.activity_presence_at));
  if (dates.has('2006-02-19')) status += knownNotes[0];
  if (dates.has('2006-10-25')) status += knownNotes[1];
  if (dates.has('2007-04-17') || dates.has('2007-04-18')) status += knownNotes[2];
  return `${status}${extra ?? ''}`;
};

const claim = {
  id: 'AKB15-C311',
  claim: 'livedoor於2007-04-19報道AKB48第3張單曲「軽蔑していた愛情」發售期的CD購買對象握手活動：4月17及18日場次已舉行，報道分時段列出具名參加者；18日秋葉原ヤマギワソフト場在雨中約有1,000名粉絲（報道估算）。文章另列4月19至22日後續時段，該部分在刊出時仍是行程安排，不能當作已完成出席。',
  source_ids: ['AKB15-S320'],
  event_date: '2007-04-17/2007-04-22',
  known_since: '2007-04-19',
  date_precision: 'contemporary report published 2007-04-19 12:15; completed and scheduled dates separated',
  verification_status: 'verified_contemporary_report_of_completed_april_17_18_sessions_and_separately_listed_future_schedule',
  scope: '可支援單曲、購買門檻、秋葉原交通、雨天及輪班／上課時間交錯的玩家遭遇草稿；不推定玩家購買、入場、抽選資格、成員對玩家的私人回應或未來場次實際舉行。',
};

const chronology = [
  ...read('data/research/2026-10-25-member-chronology/staged-members.json'),
  ...read(`${dir}/member-discoveries.json`),
];
const byName = new Map(chronology.map((person) => [person.name_ja, person]));
const event = {
  id: 'akb-2007-keibetsu-single-april-handshake-events',
  member_names_ja: names,
  event_date: '2007-04-17/2007-04-22',
  known_since: '2007-04-19',
  kind: 'third_single_release_handshake_campaign_completed_and_scheduled_sessions',
  source_ids: ['AKB15-S320'],
  claim_ids: ['AKB15-C311'],
  verification_status: 'contemporary_report_confirms_april_17_18_completed_named_sessions_and_separately_lists_april_19_22_schedule',
  actual_attendance: 'The report describes April 17 and 18 as completed and names participants. It estimates about 1,000 people at the April 18 venue; this is the report estimate, not an audited count. No player attendance is inferred.',
  scope_note: 'The report lists later sessions through April 22 as upcoming at publication time; preserve them as scheduled only. Exact CD-ticket allocation and admission rules are not established by this article.',
  playability: 'research_only_not_runtime_verified',
};

const memberEvents = names.map((name) => {
  const person = byName.get(name);
  if (!person) throw new Error(`Missing staged/discovered person: ${name}`);
  const hasCohortPath = Boolean(person.cohort || person.cohort_labels?.length || person.cohort_memberships?.length);
  const dates = [day17.includes(name) ? '2007-04-17' : null, day18.includes(name) ? '2007-04-18' : null].filter(Boolean);
  const generation = Number(String(person.cohort).match(/^[\d.]+/)?.[0] ?? 0);
  return {
    id: `akb15-member-keibetsu-april-2007-${name}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: name,
    event_date: dates.join('/'),
    known_since: '2007-04-19',
    kind: 'named_member_completed_single_release_handshake_session',
    topic_group: 'third_single_keibetsu_release_handshake_campaign',
    related_event_id: event.id,
    source_ids: ['AKB15-S320'],
    claim_ids: ['AKB15-C311'],
    verification_status: 'verified_contemporary_named_completed_event_presence_on_specific_date_only; formal accession and continuous interval not inferred',
    content_sensitivity: 'public_member_event_metadata; no private relationship inferred',
    member_year_counted: hasCohortPath,
    playability: 'research_only; no runtime choice or player participation implemented',
    date_precision: 'report published 2007-04-19; event presence is limited to the named completed session date(s)',
    scope_note: `The report names ${name} in completed ${dates.join(' and ')} session(s). It describes the event as CD-purchase-targeted, but this report does not establish exact ticket allocation, guaranteed admission, player purchase, or player attendance.`,
  };
});

const sourceIds = ['AKB15-S320'];
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json').map((person) => {
  if (!completedNames.has(person.name_ja) || !(person.cohort || person.cohort_labels?.length || person.cohort_memberships?.length)) return person;
  const dates = [day17.includes(person.name_ja) ? '2007-04-17' : null, day18.includes(person.name_ja) ? '2007-04-18' : null].filter(Boolean);
  const intervals = (person.membership_intervals_verified ?? []).filter((row) => !dates.includes(row.activity_presence_at));
  for (const date of dates) intervals.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: date,
    interval_type: 'date-specific completed public event presence; confirms named AKB48 member status on this date only, not formal accession or continuous membership',
    source_ids: sourceIds,
    verification_status: 'verified_contemporary_named_completed_member_event_presence',
  });
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), ...sourceIds])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2007])].sort(),
    membership_intervals_verified: intervals,
    verification_status: normalizePresenceStatus(person, intervals, 'staged_name'),
    next_action: 'verify formal accession and full membership interval separately; this 2007 date-specific presence slice does not establish other active years',
  };
});
const discoveries = read(`${dir}/member-discoveries.json`).map((person) => {
  if (!completedNames.has(person.name_ja) || !(person.cohort || person.cohort_labels?.length || person.cohort_memberships?.length)) return person;
  const dates = [day17.includes(person.name_ja) ? '2007-04-17' : null, day18.includes(person.name_ja) ? '2007-04-18' : null].filter(Boolean);
  const intervals = (person.membership_intervals_verified ?? []).filter((row) => !dates.includes(row.activity_presence_at));
  for (const date of dates) intervals.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: date,
    interval_type: 'date-specific completed public event presence; confirms named AKB48 member status on this date only, not formal accession or continuous membership',
    source_ids: sourceIds,
    verification_status: 'verified_contemporary_named_completed_member_event_presence',
  });
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), ...sourceIds])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2007])].sort(),
    membership_intervals_verified: intervals,
    verification_status: normalizePresenceStatus(person, intervals, 'source_discovered_candidate'),
    next_action: 'verify identity, formal accession and full membership interval separately; this 2007 date-specific presence slice does not establish other active years',
  };
});

const sources = read(`${dir}/sources.json`);
const claims = read(`${dir}/claims.json`);
const events = read(`${dir}/events.json`);
const allMemberEvents = read(`${dir}/member-events.json`);
write(`${dir}/sources.json`, upsert(sources, [source]));
write(`${dir}/claims.json`, upsert(claims, [claim]));
write(`${dir}/events.json`, upsert(events, [{
  ...event,
  generation: 1,
  member_ids: names.flatMap((name) => byName.get(name)?.id ?? []),
}]));
write(`${dir}/member-events.json`, upsert(allMemberEvents, memberEvents));
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);
write(`${dir}/member-discoveries.json`, discoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H26',
  subject: '2007 third-single release and named completed handshake sessions',
  year_range: '2007',
  claim_ids: ['AKB15-C311'],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '同期livedoor報道支持「軽蔑していた愛情」發售期4月17及18日已完成的具名握手活動及18日雨天人流報道估算；4月19至22日只作刊出時的後續行程，不能推定完成或玩家到場。購買對象活動不等於已核明確券務／保證入場。只有完成場次報道具名者建立日期限定成員存在切片；不推正式加入日或連續在籍區間。玩家遭遇草稿依年齡、地域、預算、交通及學業／輪班時間分流，仍未接runtime或browser驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ source: source.id, claim: claim.id, group_event: event.id, member_candidates: memberEvents.length, shared_member_path_presence_slices: new Set([...staged, ...discoveries].filter((person) => completedNames.has(person.name_ja) && (person.cohort || person.cohort_labels?.length || person.cohort_memberships?.length) && person.membership_years_verified?.includes(2007)).map((person) => person.name_ja)).size, acceptance: acceptance.id }, null, 2));
