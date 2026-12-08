import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';

const source = {
  id: 'AKB15-S551',
  title: 'AKB48＠メモリスト：Team K「PARTYが始まるよ」千秋楽の同日觀演記',
  url: 'https://akb48.blog.fc2.com/blog-entry-179.html',
  published_at: '2006-07-05T23:43:00+09:00',
  publication_date_status: 'Directly accessed page displays 2006/07/05 23:43; article header identifies the July 5 Team K performance.',
  retrieved_at: '2026-10-26',
  source_level: 'C_contemporaneous_attendee_report_directly_retrieved',
  observed_via: 'Direct same-day article describes one attendee’s ticket-reservation and entry-draw experience, the Team K first-stage finale, an after-performance surprise involving 36 members, and a final performer list naming 16 Team K members. Its queue, ticket numbers, lottery result, sightline, audience calls, recollected remarks and attendance details are one observer’s record, not an official log or fan-wide measure.',
  content_sensitivity: 'public_group_performance_and_single_observer_fan-experience; paraphrase only; do not infer universal ticket rules or consensus',
  claims: ['AKB15-C539', 'AKB15-C540'],
};
const claims = [
  {
    id: 'AKB15-C539',
    claim: '一篇刊於2006-07-05晚間的同期觀演記把當日Team K「PARTYが始まるよ」公演稱為千秋樂，列出16位Team K出演者，並記述演後出現由36名成員合唱《桜の花びらたち》的驚喜環節。這是單一觀眾的同日記錄；AKB官方stage archive只另行支持該公演期為4月1日至7月5日及錄音名單，不是當晚官方出勤簿。',
    source_ids: ['AKB15-S551', 'AKB15-S548'],
    event_date: '2006-07-05',
    known_since: '2006-07-05',
    date_precision: 'The directly accessed attendee post displays 2006-07-05 23:43 JST. It reports the July 5 performance and names 16 Team K performers; the 36-person finale is the reporter’s account.',
    verification_status: 'same-day contemporary attendee report directly read; official archive corroborates the first-stage period but not that night’s full cast or finale details',
    scope: 'Use as one shared Team K first-stage finale topic for the 16 named performers. Keep the surprise and audience observations attributed to the reporter. Do not infer every Team A participant by name, ticket rules, total attendance, or that all fans attended or reacted alike.',
  },
  {
    id: 'AKB15-C540',
    claim: '同一觀演者記錄自己在千秋樂前夜留宿網咖、早晨領取購票預約券、當晚抽選後於第14巡入場且視線受柱影響，並表示因其所理解的下期票價上升與時間、金錢因素，打算降低往後觀劇頻率。此為作者的個人經歷及當時計劃，不能當作全體票務政策、一般入場機率或已實現的後續行為。',
    source_ids: ['AKB15-S551'],
    event_date: '2006-07-05',
    known_since: '2006-07-05',
    date_precision: 'Direct same-day post dated 2006-07-05; it narrates the author’s own queue, entry draw and future intention.',
    verification_status: 'directly read contemporaneous first-person account; one person’s access and attendance cadence only',
    scope: 'May inspire optional player scheduling and budget trade-offs, including not going, attempting one show, or choosing a sustainable cadence. Do not copy the author’s overnight wait as a recommended route or universal rule; no health, spending or attendance reward.',
  },
];
const event = {
  id: 'akb-2006-team-k-party-first-stage-senshuraku',
  generation: 2,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-07-05',
  known_since: '2006-07-05',
  kind: 'team_k_first_stage_finale_and_contemporaneous_attendee_observation',
  source_ids: ['AKB15-S551', 'AKB15-S548'],
  claim_ids: ['AKB15-C539', 'AKB15-C540'],
  verification_status: 'same-day named attendee account; official archive confirms 2006-04-01 to 2006-07-05 first-stage period, not the complete night cast',
  actual_attendance: 'One attendee report says the author obtained a ticket and watched the July 5 show. The article names 16 Team K performers and describes a 36-member surprise at the close. These are not official attendance records.',
  playability: 'research_only; no ticket draw, seat, work leave, price, travel or performance attendance mechanic implemented',
  scope_note: 'Record the finale as one shared member topic. The reporter’s queue, late-night stay, lottery result, obstructed view, calls and cadence decision remain one person’s account. A player can attend only if their own time, money and access permit, read later, follow the next stage, reduce visits, or skip. Do not infer all fans’ access or reactions.',
};

const members = [
  ['秋元才加', 'akb-person:b264a34e48ed'],
  ['今井優', 'akb-person:696e6351652c'],
  ['梅田彩佳', 'akb-person:bb56fd47f677'],
  ['大島優子', 'akb-person:1cf17106cc30'],
  ['大堀恵', 'akb-person:96578de08477'],
  ['奥真奈美', 'akb-person:3aff7e2c8c8d'],
  ['小野恵令奈', 'akb-person:d97b20b602bd'],
  ['河西智美', 'akb-person:893bd299b707'],
  ['小林香菜', 'akb-person:5f82c6a406b1'],
  ['佐藤夏希', 'akb-person:1db386f46abf'],
  ['高田彩奈', 'akb-person:cbd034da0b0a'],
  ['野呂佳代', 'akb-person:956c0ecc3696'],
  ['早野薫', 'akb-person:2ab712e3e3dd'],
  ['増田有華', 'akb-candidate:2ki-masuda-yuka'],
  ['松原夏海', 'akb-person:b112fb4e7fb7'],
  ['宮澤佐江', 'akb-person:6e30a19da54e'],
];

const staged = readJson(chronology + 'staged-members.json');
const discoveries = readJson(base + 'member-discoveries.json');
const byId = new Map([...staged, ...discoveries].map((person) => [person.id, person]));
const memberEventRows = members.map(([name, id]) => {
  const person = byId.get(id);
  if (!person || person.name_ja !== name || person.cohort !== '2期') throw new Error('Missing shared 2期 identity for ' + name + ' (' + id + ').');
  const priority = (person.research_priority_groups ?? []).includes('historical_kami8');
  return {
    id: 'akb15-member-2006-h92-team-k-finale-' + id.split(':')[1],
    generation: 2,
    cohort: '2期',
    member_id: id,
    member_name_ja: name,
    event_date: '2006-07-05',
    announcement_date: null,
    known_since: '2006-07-05',
    kind: 'named_performer_at_team_k_first_stage_finale',
    topic_group: '2006_team_k_party_first_stage_senshuraku',
    related_event_id: event.id,
    source_ids: ['AKB15-S551', 'AKB15-S548'],
    claim_ids: ['AKB15-C539'],
    verification_status: 'one shared member topic; a same-day attendee report lists this performer; official archive period is corroborating context, not a night-specific cast list',
    content_sensitivity: 'public_group_performance; no private member-player relation or universal fan reaction inferred',
    member_year_counted: true,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; date-specific performer evidence is not player access or a playable event',
    date_precision: 'The attendee report is dated 2006-07-05 23:43 JST and lists the performer under that night’s出演メンバー. This establishes one reported performance presence, not a formal joining date or continuous membership interval.',
    scope_note: 'Count this as one shared 2006 Team K first-stage finale topic for this named performer. The report’s recollected dialogue and audience reactions are not reproduced as verified verbatim dialogue or universal sentiment.',
  };
});
event.member_ids = memberEventRows.map((row) => row.member_id);
event.member_names_ja = memberEventRows.map((row) => row.member_name_ja);

const presence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2006-07-05',
  interval_type: 'one date-specific Team K public performance presence listed by a same-day attendee report; no continuous membership interval inferred',
  source_ids: ['AKB15-S551'],
  verification_status: 'same-day attendee report lists the named performer for the July 5 finale; not an official roster or formal membership start/end',
  scope: 'One reported performance-presence slice only. Do not infer a formal joining date, departure date, other performances, or uninterrupted membership.',
};
const mergePresence = (intervals, addition) => {
  const sameDate = intervals.filter((row) => row.activity_presence_at === addition.activity_presence_at);
  if (sameDate.length === 0) return [...intervals, addition];
  const merged = {
    ...sameDate[0],
    source_ids: [...new Set([...sameDate.flatMap((row) => row.source_ids ?? []), ...addition.source_ids])],
    verification_status: [...new Set([...sameDate.map((row) => row.verification_status).filter(Boolean), addition.verification_status])].join('; '),
    scope: [...new Set([...sameDate.map((row) => row.scope).filter(Boolean), addition.scope])].join('; '),
  };
  return [...intervals.filter((row) => row.activity_presence_at !== addition.activity_presence_at), merged];
};
for (const row of memberEventRows) {
  const person = byId.get(row.member_id);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  person.membership_intervals_verified = mergePresence(person.membership_intervals_verified ?? [], presence);
  person.source_ids = [...new Set([...(person.source_ids ?? []), 'AKB15-S551', 'AKB15-S548'])];
  person.verification_status = [...new Set([person.verification_status, 'H92 same-day report identifies a Team K 2006-07-05 finale performer; date-specific presence only, no continuous interval inferred'].filter(Boolean))].join('; ');
  for (const path of person.cohort_memberships ?? []) {
    if (path.cohort_label !== '2期') continue;
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
    path.membership_intervals_verified = mergePresence(path.membership_intervals_verified ?? [], presence);
    path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S551', 'AKB15-S548'])];
  }
}

const pack = Object.fromEntries(['sources.json', 'claims.json', 'events.json', 'member-events.json'].map((name) => [name, readJson(base + name)]));
pack['sources.json'] = upsert(pack['sources.json'], [source]);
pack['claims.json'] = upsert(pack['claims.json'], claims);
pack['events.json'] = upsert(pack['events.json'], [event]);
pack['member-events.json'] = upsert(pack['member-events.json'], memberEventRows);
for (const [name, rows] of Object.entries(pack)) writeJson(base + name, rows);
writeJson(chronology + 'staged-members.json', staged);
writeJson(base + 'member-discoveries.json', discoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
const h92 = {
  id: 'H92',
  title: '2006 Team K first-stage finale, named performers and one attendee’s schedule trade-off',
  year_range: '2006',
  claim_ids: ['AKB15-C539', 'AKB15-C540'],
  research_status: 'A directly read, same-day attendee report published 2006-07-05 at 23:43 JST describes Team K’s first-stage finale, lists 16 named performers and recounts one attendee’s ticket queue, entry draw, obstructed sightline and intention to reduce future visits because of time and cost. The current AKB official stage archive corroborates the first-stage date range, not that night’s official cast or queue rules. The report also describes a 36-member surprise finale; treat that detail as this observer’s record. One shared topic per named Team K member-year is counted; the anecdote is not a universal policy or fan response.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the source as a single contemporaneous attendee account. Add one shared 2006-07-05 Team K finale topic and a date-specific presence slice for each of the 16 names in the report, using existing 2期 identities including the source-discovered 増田有華 record. Do not infer formal joining dates, continuous service, an official full-night roster, universal ticketing rules, attendance totals, fan consensus, or player access. The author’s queue, lottery, view, ticket-price understanding and attendance plan are personal testimony. A research-only story may branch by work, school, distance, time, budget, looking back, following the next stage, lowering cadence or skipping. Do not copy long quotations or alter runtime, saves, replay or browser behavior.',
  evidence: [
    base + 'sources.json#AKB15-S551',
    base + 'sources.json#AKB15-S548',
    base + 'claims.json#AKB15-C539',
    base + 'claims.json#AKB15-C540',
    base + 'events.json#' + event.id,
    ...memberEventRows.map((row) => base + 'member-events.json#' + row.id),
    'docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. One attendee report, one official period reference, two claims, one group event, 16 named-performer topic rows and 16 date-specific presence slices. The 16 rows share one topic and do not imply 16 independent events. No runtime or saved-play changes.',
};
matrix.rows = upsert(matrix.rows, [h92]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
writeJson(matrixPath, matrix);

const report = [
  '# H92：2006年Team K首期公演千秋樂與一位觀眾的追場取捨',
  '',
  '## 研究焦點',
  '',
  'H91的退出公告讓研究回到成員的實際演出與粉絲生活限制。這次找到一篇演出當晚發布的觀演記：既有Team K首期公演的結束，也有一位觀眾如何取得預約券、抽到較後入場巡次、視線受柱影響，以及打算因時間與票價降低後續觀劇頻率。這些細節可作玩家生活故事的靈感，但全部只代表該作者。',
  '',
  '## 可核事實及來源層級',
  '',
  '- 《チームＫパーティが始まるよ公演千秋楽＆パーティ公演オーラスということで・・・》頁面標示2006-07-05 23:43，描述當日Team K「PARTYが始まるよ」千秋樂，並在出演者欄列出16名Team K成員。[同期觀演記](https://akb48.blog.fc2.com/blog-entry-179.html)',
  '- 同一觀演者說演後有36名成員出現並合唱《桜の花びらたち》。此為作者當晚所見的描述；完整出演名單只明列16位Team K成員，其餘成員姓名不從本文補推。',
  '- AKB官方現行stage archive另列Team K首期的日期範圍為2006-04-01至2006-07-05及16人收錄成員。這只能交叉核對公演期與收錄資料，不是千秋樂當晚官方簽到表。[官方stage archive](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6)',
  '- 作者個人描述前一晚住網咖、清晨領取購票預約券、抽選後於第14巡入場和被柱遮擋視線，並表示考慮時間與金錢因素，之後預計降低觀劇頻率。這是單一觀眾的經歷與當時打算，並非正式票務規則、普遍入場機率或確實採用的新頻率。',
  '',
  '## 玩家故事草稿（research-only）',
  '',
  '**住在東京、時間較有彈性的玩家**：千秋樂消息讓你考慮去一次；即使嘗試，也可能抽到較後入場次序、看不清某些位置，或發現這場的花費和等候時間不適合每週重複。你可以保留月度觀劇節奏、只追自己有空的一場，或回家看觀眾筆記。',
  '',
  '**學生、輪班者、照顧家人者或外地玩家**：若當晚要上課、值夜班、末班交通不合或需要先安排旅費，無需硬追千秋樂。你可以只記下「第一期公演要結束了」，稍後再從下一期舞台重新接觸，亦可因生活優先而略過。情境不預設玩家能看網頁、抽中門票或身在東京。',
  '',
  '**後來才入坑或回坑的玩家**：多年後讀到這位觀眾說自己由最初偶爾觀看，逐漸想再看一場，最後又因時間和金錢重排頻率，可以把它聯想到自己的追場節奏。這段第一人稱記錄不代表所有早期粉絲，也不要求玩家追完整季。',
  '',
  '## 成員年度與驗收',
  '',
  '同期報告列出的16名Team K出演者全部以既有2期 canonical／candidate ID掛入同一成員矩陣；其中大島優子沿用她既有historical_kami8優先層。每人只新增一個共享topic group（千秋樂出演），不把同晚MC、觀眾呼喊、燈棒或驚喜串場拆成多題。每筆在籍證據只記2006-07-05的公開出演切片，沒有推出加入日、離隊日或連續在籍。',
  '',
  '新增1來源、2主張、1個團體事件、16個成員題材及16個日期限定出演切片；沒有新增已知人年，完整期別名冊與人年分母仍unknown。研究validator需通過；本批未接runtime、未改存檔或舊版replay。',
].join('\n');
writeFileSync(resolve(root, 'docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md'), report + '\n', 'utf8');

const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
let timeline = readFileSync(timelinePath, 'utf8');
if (!timeline.includes('H92 research-only')) {
  const line = '| 2006-07-05 | Team K「PARTYが始まるよ」首期公演千秋樂；同期觀演者列出16名出演者並記一位觀眾的排隊、抽選及後續追場取捨 | [同期觀演記](https://akb48.blog.fc2.com/blog-entry-179.html)、[AKB官方stage archive](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6) | 觀眾個人票務與視線經驗不等於通用規則；官方目錄只交叉支持公演期及錄音名單，不是當晚簽到表。H92 research-only，見[研究稿](akb-2006-team-k-senshuraku-attendee-report-h92.md) |';
  const rows = timeline.split(/\r?\n/);
  const index = rows.findIndex((line) => line.includes('H91 research-only'));
  if (index < 0) throw new Error('Could not position H92 after H91 in the early timeline.');
  rows.splice(index + 1, 0, line);
  timeline = rows.join(timeline.includes('\r\n') ? '\r\n' : '\n');
  writeFileSync(timelinePath, timeline, 'utf8');
}

console.log(JSON.stringify({
  batch: 'H92 research-only',
  sources_added: 1,
  claims_added: 2,
  group_events_added: 1,
  counted_member_topics_added: memberEventRows.length,
  date_specific_presence_slices_added: memberEventRows.length,
  new_member_years: 0,
  runtime_changed: false,
}, null, 2));
