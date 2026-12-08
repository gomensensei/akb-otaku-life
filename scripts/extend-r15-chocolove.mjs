import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const load = (name) => JSON.parse(readFileSync(resolve(root, base + name), 'utf8'));
const save = (name, data) => writeFileSync(resolve(root, base + name), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
function appendUnique(rows, additions) {
  const ids = new Set(rows.map((row) => row.id));
  for (const row of additions) if (!ids.has(row.id)) { rows.push(row); ids.add(row.id); }
}

const sources = load('sources.json');
appendUnique(sources, [
  {
    id: 'AKB15-S25', title: 'AKB48 Official Blog：女性限定公演與Chocolove劇場初披露',
    url: 'https://ameblo.jp/akihabara48/entry-10035649869.html', published_at: '2007-06-04',
    publication_date_status: 'blog post is dated 2007-06-04 and calls the prior day the event date',
    retrieved_at: '2026-10-25', source_level: 'A_official_contemporary_blog',
    observed_via: 'official blog page opened; it reports the first women-only performance on the previous day, a post-performance high-touch, call/mix guidance arranged by fan organizers, and a Chocolove song first presentation after a regular performance; the text does not provide an individual stage roster',
    claims: ['The AKB48 official blog dated 2007-06-04 reports a women-only theater performance on 2007-06-03, post-performance high-touch for attendees, and a separate Chocolove song first presentation after a regular performance; the post does not enumerate individual performers or player eligibility.'],
  },
  {
    id: 'AKB15-S26', title: 'RBB TODAY：Chocolove from AKB48出道曲免費網上播放報道',
    url: 'https://www.rbbtoday.com/article/2007/06/06/42463.html', published_at: '2007-06-06',
    publication_date_status: 'contemporary report is timestamped 2007-06-06 16:04 JST',
    retrieved_at: '2026-10-25', source_level: 'B_contemporary_digital_media_report',
    observed_via: 'contemporary RBB TODAY article opened; it names the three unit members, says Yahoo! video began free full-song streaming through July 5, and notes the song was used as the Skull Man anime ending theme; article mentions Windows Media Player and two bandwidth options',
    claims: ['RBB TODAY reported on 2007-06-06 that Yahoo!動画 began full free streaming of Chocolove from AKB48’s debut song through July 5; it names 中西里菜、秋元才加、宮澤佐江 as the unit and identifies the song as an ending theme for スカルマン.'],
  },
]);
const chronology = sources.find((row) => row.id === 'AKB15-S01');
chronology.claims = [...new Set([...(chronology.claims ?? []), '2007-06-03首次女性限定公演及6月6日Chocolove出道單曲日期依官方Chronicle索引摘錄；原頁直接取用503，另以同期AKB官方Blog與RBB報道核對活動／媒體細節'])];
save('sources.json', sources);

const claims = load('claims.json');
appendUnique(claims, [
  {
    id: 'AKB15-C35', claim: 'AKB48官方Blog於2007-06-04記錄前一天（6月3日）的首次女性限定公演，文中提到參加者公演後的ハイタッチ、粉絲事前準備的サイリウム／mix指引；另說Chocolove歌曲在通常公演後首次於劇場披露。文章沒有列個別演出名單或一般入場資格。',
    source_ids: ['AKB15-S25'], event_date: '2007-06-03', known_since: '2007-06-04',
    date_precision: 'the official blog is dated June 4 and describes the event as the previous day',
    verification_status: 'verified_contemporary_official_blog_report',
    scope: 'Post-event account; high-touch applies to attendees of that event. It does not establish individual cast, player identity, or eligibility.',
  },
  {
    id: 'AKB15-C36', claim: 'RBB TODAY於2007-06-06報道Yahoo!動画開始免費全曲播放Chocolove from AKB48出道曲，期間至7月5日；文章列出中西里菜、秋元才加、宮澤佐江為組合成員，並記歌曲是動畫《スカルマン》的片尾曲。',
    source_ids: ['AKB15-S26'], event_date: '2007-06-06', known_since: '2007-06-06',
    date_precision: 'contemporary report timestamped June 6; streaming end date reported as July 5',
    verification_status: 'verified_contemporary_digital_media_report',
    scope: 'The source documents a free online option and its historical platform requirements; it does not establish that every region, device, or household could access it.',
  },
  {
    id: 'AKB15-C37', claim: 'AKB48官方Chronicle索引把2007-06-03列作首次女性限定公演日，並把Chocolove from AKB48《明日は明日の君が生まれる》發售日列為2007-06-06；官方原頁直接取用回503，索引的回顧發布日未知。',
    source_ids: ['AKB15-S01'], event_date: '2007-06-03/2007-06-06', known_since: null,
    date_precision: 'official chronicle search-index excerpt; direct page retrieval returned 503',
    verification_status: 'official_retrospective_index_excerpt_with_direct_page_unavailable',
    scope: 'Used only to cross-check dates; do not treat as contemporaneous notice or infer when a player first knew.',
  },
]);
save('claims.json', claims);

const events = load('events.json');
appendUnique(events, [
  {
    id: 'akb-women-only-theater-performance-2007-06-03', generation: null,
    member_ids: [], member_names_ja: [], event_date: '2007-06-03', known_since: '2007-06-04',
    kind: 'first_women_only_theater_performance', source_ids: ['AKB15-S01', 'AKB15-S25'],
    verification_status: 'date_crosschecked_official_chronicle_index_and_contemporary_official_blog',
    actual_attendance: 'not_assumed', playability: 'optional_public_group_news_candidate',
    scope_note: 'The post-event official blog describes the women-only theater event, attendee high-touch, and fan-prepared call/mix guidance. It does not list the individual stage cast; access eligibility is not inferred.',
  },
  {
    id: 'akb-chocolove-debut-song-online-stream-2007-06-06', generation: null,
    member_ids: ['akb-person:34c54e5ca901', 'akb-person:b264a34e48ed', 'akb-person:6e30a19da54e'],
    member_names_ja: ['中西里菜', '秋元才加', '宮澤佐江'], event_date: '2007-06-06', known_since: '2007-06-06',
    kind: 'unit_debut_single_and_free_online_full_song_stream', source_ids: ['AKB15-S01', 'AKB15-S26'],
    verification_status: 'release_date_official_chronicle_index; unit_names_and_streaming_contemporary_press',
    actual_attendance: 'not_applicable', playability: 'optional_free_media_or_paid_physical_media_or_ignore',
    scope_note: 'RBB reported free full-song Yahoo!動画 streaming through July 5 and named the unit members. Access depends on historical region, connection, and Windows Media Player/device compatibility; no universal access is assumed.',
  },
]);
save('events.json', events);

const coverage = JSON.parse(readFileSync(resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8'));
const memberRows = [];
for (const [name, generation, memberId, topic] of [
  ['中西里菜', 1, 'akb-person:34c54e5ca901', 'women_only_theater_and_unit_release_campaign'],
  ['秋元才加', 2, 'akb-person:b264a34e48ed', 'women_only_theater_and_unit_release_campaign'],
  ['宮澤佐江', 2, 'akb-person:6e30a19da54e', 'women_only_theater_and_unit_release_campaign'],
]) {
  for (const [suffix, eventDate, knownSince, kind, sourceIds, note] of [
    ['women-show', '2007-06-03', '2007-06-04', 'chocolove_release_context_and_women_only_theater_report_candidate', ['AKB15-S25', 'AKB15-S26'], 'The official blog does not enumerate the individual stage cast; the member association is provisional and must not be read as proof of that person’s attendance.'],
    ['online-stream', '2007-06-06', '2007-06-06', 'chocolove_debut_song_free_online_stream_candidate', ['AKB15-S26'], 'This is a member-associated unit release/media topic, not an individual performance or personal appearance.'],
  ]) {
    memberRows.push({
      id: `akb15-member-chocolove-${suffix}-${memberId.split(':')[1]}`,
      generation, member_id: memberId, member_name_ja: name, event_date: eventDate, known_since: knownSince,
      kind, topic_group: topic, source_ids: sourceIds,
      verification_status: 'unit_topic_and_member_names_source_checked; cohort_identity_and_full_active_interval_remain_staged',
      content_sensitivity: 'public_member_metadata', member_year_counted: false,
      playability: 'research_only_until_member_cohort_and_active_interval_are_crosschecked',
      date_precision: 'event/report dates are supported by the official blog, official retrospective index, and/or contemporary RBB report',
      scope_note: `${note} The generation is inherited from the provisional name ledger and is not yet verified as a complete roster identity.`,
    });
  }
}
const memberEvents = load('member-events.json');
appendUnique(memberEvents, memberRows);
save('member-events.json', memberEvents);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, newMemberRows: memberRows.length }, null, 2));
