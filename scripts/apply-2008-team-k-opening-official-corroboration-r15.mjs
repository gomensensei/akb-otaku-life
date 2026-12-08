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

const base = 'data/research/2026-10-25-akb-milestones';
const officialOpeningId = 'AKB15-S346';
const officialUmedaId = 'AKB15-S347';
const announcementClaimId = 'AKB15-C336';
const umedaClaimId = 'AKB15-C337';
const sources = [
  {
    id: officialOpeningId,
    title: 'AKB48 Official Blog「ついに明日は初日！！」',
    url: 'https://ameblo.jp/akihabara48/entry-10101499945.html',
    published_at: '2008-05-30T19:01:14+09:00',
    publication_date_status: 'official page JSON-LD datePublished 2008-05-30 19:01:14 JST',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_stage_announcement',
    observed_via: 'Read the complete official blog entry and its JSON-LD. It says Team K 4th Stage「最終ベルが鳴る」will open the following day after rehearsals. This establishes the announced plan, not by itself the completed performance or its cast.',
    content_sensitivity: 'public_group_performance_announcement',
    claims: [announcementClaimId],
  },
  {
    id: officialUmedaId,
    title: 'AKB48 Official Blog「梅田の出演に関してお知らせ」',
    url: 'https://ameblo.jp/akihabara48/entry-10101904030.html',
    published_at: '2008-05-31T23:47:55+09:00',
    publication_date_status: 'official page JSON-LD datePublished 2008-05-31 23:47:55 JST',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_named_performance_report',
    observed_via: 'Read the complete official blog entry and its JSON-LD. It states that Umeda Ayaka performed in every song at the day’s Team K 4th Stage opening performance, and that some future performances might be missed while attendance was gradually increased to avoid recurrence of injury. It does not quantify her prior absence or state a full attendance interval.',
    content_sensitivity: 'public_performance_and_official_injury_notice; no medical details beyond the official statement inferred',
    claims: [umedaClaimId],
  },
];

const claims = [
  {
    id: announcementClaimId,
    claim: 'AKB48 Official Blog於2008-05-30 19:01:14 JST公布，Team K 4th Stage「最終ベルが鳴る」將於翌日迎來初日。這是事前安排；完成演出及梅田彩佳出席另由2008-05-31官方回報確認。',
    source_ids: [officialOpeningId, 'AKB15-S343'],
    event_date: '2008-05-31',
    known_since: '2008-05-30',
    date_precision: 'The official blog JSON-LD gives 2008-05-30 19:01:14 JST; the official stage archive dates the performance period from 2008-05-31.',
    verification_status: 'verified_contemporaneous_official_announcement_of_next_day_opening; announcement alone is prospective',
    scope: 'The announcement identifies the plan and date. It does not name a first-day lineup, establish that any individual performed, or establish player access.',
  },
  {
    id: umedaClaimId,
    claim: 'AKB48 Official Blog於2008-05-31 23:47:55 JST回報，梅田彩佳在當日Team K 4th Stage初日的所有歌曲中出演；公告並稱為避免傷勢復發，之後會逐步適應公演，未來部分場次可能休演。這確認梅田在該場出演，不量化此前缺席時長、不建立連續在籍區間或預測玩家能否入場。',
    source_ids: [officialUmedaId, 'AKB15-S343'],
    event_date: '2008-05-31',
    known_since: '2008-05-31',
    date_precision: 'Official blog JSON-LD gives 2008-05-31 23:47:55 JST and refers to the same-day first-day performance; the official archive dates the stage-period start as 2008-05-31.',
    verification_status: 'verified_contemporaneous_official_named_member_participation_at_first_day_performance',
    scope: 'Supports Umeda Ayaka at this specific performance only. The official 16-member recording cast is not an opening-day lineup; the reported future absences do not give an exact attendance schedule or medical detail.',
  },
];

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));

const eventPath = `${base}/events.json`;
const events = read(eventPath);
const opening = events.find((row) => row.id === 'akb-2008-team-k-fourth-stage-opening-final-bell');
if (!opening) throw new Error('H37 opening event is missing');
Object.assign(opening, {
  member_ids: ['akb-person:bb56fd47f677'],
  member_names_ja: ['梅田彩佳'],
  source_ids: ['AKB15-S343', 'AKB15-S344', officialOpeningId, officialUmedaId],
  claim_ids: ['AKB15-C333', 'AKB15-C334', announcementClaimId, umedaClaimId],
  verification_status: 'official_archive_confirms_stage_period; contemporaneous_official_posts confirm next-day opening announcement and Umeda Ayaka performed every song on the first day; Kuramochi/Naruse details remain retrospective-only',
  scope_note: '「最終ベルが鳴る」公演期及初日安排由官方檔案與同期公告支持；官方2008-05-31回報確認梅田彩佳在初日所有歌曲出演。官方16人錄音名單不作首日名單。倉持明日香及成瀬理沙的初登Team K說法仍只見於後期索引回顧，未計數。未驗玩家入場、票務或完整首日名單。',
});
write(eventPath, events);

const memberEventPath = `${base}/member-events.json`;
const memberEvents = read(memberEventPath);
const umeda = memberEvents.find((row) => row.id === 'akb15-member-2008-k4-opening-bb56fd47f677');
if (!umeda) throw new Error('H37 Umeda member candidate is missing');
Object.assign(umeda, {
  kind: 'first_day_performance_all_songs_with_gradual_return_notice',
  source_ids: ['AKB15-S343', officialUmedaId],
  claim_ids: ['AKB15-C333', umedaClaimId],
  verification_status: 'verified_contemporaneous_official_statement_of_named_member_presence_at_this_performance; prior absence duration and complete membership interval remain unknown',
  member_year_counted: true,
  playability: 'research_only; no player attendance, ticket draw, leave approval, or runtime event implemented',
  date_precision: 'Official blog JSON-LD published 2008-05-31 23:47:55 JST; stage archive dates the period start to 2008-05-31.',
  scope_note: 'Counts one distinct 2008 public-performance topic for this named member. The official notice says she performed every song at the opening performance and says future appearances could be gradual to avoid injury recurrence; it does not establish the duration of her earlier absence, a continuous interval, or player access.',
});
for (const name of ['倉持明日香', '成瀬理沙']) {
  const row = memberEvents.find((event) => event.topic_group === '2008-team-k-fourth-stage-opening' && event.member_name_ja === name);
  if (!row) throw new Error(`H37 candidate missing: ${name}`);
  Object.assign(row, {
    verification_status: 'single_retrospective_indexed_summary_only; official opening date is verified but this individual first-team-stage appearance is not independently corroborated',
    member_year_counted: false,
    playability: 'research_only; unverified individual appearance candidate',
    scope_note: 'Retain as an uncounted candidate. The official opening announcement and Umeda report do not identify this individual as an opening-day performer; do not infer a Team K stage debut or active interval from the 16-person recording cast.',
  });
}
write(memberEventPath, memberEvents);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h37 = matrix.rows.find((row) => row.id === 'H37');
if (!h37) throw new Error('H37 history matrix row is missing');
h37.claim_ids = ['AKB15-C333', 'AKB15-C334', announcementClaimId, umedaClaimId];
h37.acceptance_contract = '官方Stage archive記載公演期2008-05-31至2009-04-04及16名錄音成員；2008-05-30官方公告初日預定翌日舉行，2008-05-31官方回報確認梅田彩佳於初日所有歌曲出演。梅田只計一個2008 topic；約一年半缺席時長仍未核，倉持明日香／成瀬理沙首次Team K舞台仍只有後期索引回顧且不計數。錄音cast不作初日名單。沒有票務、玩家入場或runtime分支驗收。';
write(matrixPath, matrix);

console.log(JSON.stringify({
  sources: sources.map((row) => ({ id: row.id, published_at: row.published_at })),
  claims: claims.map((row) => row.id),
  umedaCounted: umeda.member_year_counted,
  otherMemberCandidatesUncounted: ['倉持明日香', '成瀬理沙'],
}, null, 2));
