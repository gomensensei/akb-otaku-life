import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const personId = (name) => `akb-person:${createHash('sha256').update(name).digest('hex').slice(0, 12)}`;

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const findPerson = (name) => stagedMembers.find((row) => row.name_ja === name);

const newSources = [
  {
    id: 'AKB15-S805', title: 'AKB48 Team 8官方：長野県巡演完場回顧與觀眾猜拳',
    url: 'https://www.akb48team8.jp/report/chubu/20151007-370955918832992.php', published_at: '2015-10-07',
    publication_date_status: 'Official Team 8 post-event report is dated October 7, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_nagano_tour_post_event_report_directly_opened',
    observed_via: 'The official report confirms the September 23 Nagano tour stop in Matsumoto, the two shows and 16 named main performers, with 中野郁海 separately listed as a partial helper. Before each show, an audience janken contest selected three unnamed winners to join a group photo on stage. It also reports named stage challenges and a letter from 近藤萌恵里’s mother read by 北玲名. The page does not give the ticket-entry route, the contest eligibility rules or the identities of the three winners.',
    content_sensitivity: 'public_group_stage_and_family_letter_summary; letter text and audience identities are not reproduced', claims: ['AKB15-C803'],
  },
  {
    id: 'AKB15-S806', title: 'AKB48 Team 8官方：滋賀県巡演完場回顧、區域對決與公開手紙',
    url: 'https://www.akb48team8.jp/report/kansai/20151009-808653761470216.php', published_at: '2015-10-09',
    publication_date_status: 'Official Team 8 post-event report is dated October 9, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_shiga_tour_post_event_report_directly_opened',
    observed_via: 'The official report confirms two Shiga performances on October 3 and names 16 main performers; 本田仁美 is separately listed as a partial helper. It records the Kansai versus Kyushu pedometer contests in both shows, the results and the announced on-stage send-off for the losing Kyushu members. It also describes 濵咲友菜’s opening performance, a letter to the Kansai members that revealed the Wakayama stop, and a separate letter from her father read during the night show. The text of either family letter is not reproduced.',
    content_sensitivity: 'public_stage_roles_and_family_letter_summary; no private family correspondence is inferred', claims: ['AKB15-C804', 'AKB15-C805'],
  },
  {
    id: 'AKB15-S807', title: 'AKB48 Team 8官方：和歌山県巡演站公開宣布',
    url: 'https://www.akb48team8.jp/news/kansai/20151003-211995289733129.php', published_at: '2015-10-03',
    publication_date_status: 'Official archive announcement is dated October 3, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_future_wakayama_tour_announcement_directly_opened',
    observed_via: 'The official notice says the Wakayama tour stop was announced at the end of the Shiga matinee on October 3, through a message from 濵咲友菜 to 和歌山県 representative 山本瑠香. It gives January 30, 2016 and 和歌山県民文化会館 in Wakayama City as the planned date and venue, with further details to follow. This notice proves the public announcement, not that the planned show was later completed or that a player could obtain a ticket.',
    content_sensitivity: 'public_future_schedule_announcement; planned date is not a completion record', claims: ['AKB15-C805'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C803', claim: 'AKB48 Team 8官方完場回顧確認長野県公演於2015年9月23日在松本市キッセイ文化ホール舉行晝、夜兩場，列16名主出演者並把中野郁海另列為部分出演的協助成員。每場前均有觀眾猜拳，三名勝出者可在演出最後登上舞台參與成員合照，但報告沒有具名三名勝出者或提供參加資格規則。夜場最後，北玲名代讀近藤萌恵里母親的手紙；不引用手紙內容或推演玩家家人反應。', source_ids: ['AKB15-S805'], event_date: '2015-09-23', known_since: '2015-10-07', date_precision: 'Official completed report states the event date and reports both shows.',
    verification_status: 'official post-event report; 16 main performers, one helper and unnamed audience contest winners kept distinct',
    scope: 'Three photo participants are unnamed audience winners; do not assign the player a win. The source does not state a ticketing route or contest eligibility rules. The letter is summarized without reproducing its text.',
  },
  {
    id: 'AKB15-C804', claim: 'Team 8官方回顧確認滋賀県公演於2015年10月3日在守山市民ホール舉行兩場，列16名出演者及另行部分出演的本田仁美。兩場都安排關西與九州成員的全身計步器對決，報道稱關西組兩場勝出，九州成員在終演後戴變裝物件送客。濵咲友菜於晝場朗讀寫給關西成員的手紙；夜場則有其父親來信被朗讀的場面。節目描述、公開手紙與報道所述反應均不延伸為私人玩家互動。', source_ids: ['AKB15-S806'], event_date: '2015-10-03', known_since: '2015-10-09', date_precision: 'Official completed report dates the two shows and names the main cast and separate helper.',
    verification_status: 'official post-event report; named public roles and two-show results are source-attributed',
    scope: 'The article does not identify all participants in each regional contest beyond the named pairings or establish a player ticket, attendance or personal response. Family letters are not reproduced.',
  },
  {
    id: 'AKB15-C805', claim: '官方於2015年10月3日公布Team 8將於2016年1月30日在和歌山県民文化会館舉行和歌山県巡演站；消息在滋賀縣公演晝場結束時，由濵咲友菜透過寫給關西成員的手紙、向山本瑠香傳達後公開。公告表示詳細安排稍後發布；本主張只記公開宣布及計劃日程，不視為和歌山演出已完成。', source_ids: ['AKB15-S807', 'AKB15-S806'], event_date: '2015-10-03', known_since: '2015-10-03', date_precision: 'The announcement is dated October 3, 2015 and identifies the future planned date as January 30, 2016.',
    verification_status: 'official future-event announcement linked to a completed Shiga performance report; later completion not established here',
    scope: 'The announcement may create an optional planning or later-news opportunity for a player, but does not prove ticket access, travel, attendance or the eventual event outcome.',
  },
];

const naganoNames = ['谷川聖','髙橋彩音','吉川七瀬','小栗有以','小田えりな','藤村菜月','横道侑里','服部有菜','山本亜依','橋本陽菜','北玲名','長久玲奈','近藤萌恵里','人見古都音','谷優里','濵松里緒菜'];
const shigaNames = ['坂口渚沙','佐藤栞','永野芹佳','太田奈緒','山田菜々美','山本瑠香','大西桃香','濵咲友菜','吉田華恋','福地礼奈','岩﨑萌花','倉野尾成美','吉野未優','谷口もか','下青木香鈴','宮里莉羅'];
const naganoRoles = {
  '近藤萌恵里': 'The official report identifies her as the Nagano representative and records the night-show letter from her mother.',
  '北玲名': 'The official report says she read the public letter addressed to 近藤萌恵里.',
  '中野郁海': 'The official report lists her separately as a partial helper and describes her role in the audience janken contest.',
  '藤村菜月': 'The report names her as the daytime winner of the paper-note challenge.',
  '橋本陽菜': 'The report names her as the night-show winner of the paper-note challenge.',
  '長久玲奈': 'The official set list credits her guitar part in the two-show closing-song variants.',
};
const shigaRoles = {
  '濵咲友菜': 'The report describes her hometown opening, solo performance, public letter to Kansai members and a separate father-letter segment in the night show.',
  '山本瑠香': 'The report identifies her as the Wakayama representative addressed by the future-tour announcement.',
  '永野芹佳': 'The report names her in the 「ハマセリ」 comedy partnership with 濵咲友菜.',
  '太田奈緒': 'The report credits her keyboard performance in the closing songs.',
  '本田仁美': 'The report lists her separately as a partial helper, outside the 16-name principal cast.',
};
for (const name of [...naganoNames, '中野郁海', ...shigaNames, '本田仁美']) {
  if (!findPerson(name)) throw new Error(`Missing unified Team 8 identity for H140: ${name}`);
}

const newEvents = [
  {
    id: 'akb-2015-team8-national-tour-nagano-janken-and-mother-letter', generation: null,
    group_relation: '長野県代表的家鄉公演同時安排兩場前的觀眾猜拳、勝出者舞台合照及夜場公開讀信。',
    member_ids: [...naganoNames, '中野郁海'].map(personId), member_names_ja: [...naganoNames, '中野郁海'], event_date: '2015-09-23', known_since: '2015-10-07',
    kind: 'completed_nagano_tour_two_shows_audience_janken_and_public_letter', source_ids: ['AKB15-S805'], claim_ids: ['AKB15-C803'],
    verification_status: 'Official post-event report confirms two shows, a 16-member main cast, separate helper participation and the described contests; winners are unnamed.',
    actual_attendance: 'The report describes both daytime and night performances, a janken contest before each, three unnamed winners eligible to join the final stage group photo, a hometown stage role for 近藤萌恵里 and a public letter from her mother read by 北玲名. The three audience participants are not identified.',
    playability: 'research_only; a player might see one show, hear the contest result later, or follow another regional or at-home route; no ticket access, contest eligibility or win is assumed',
    scope_note: 'The official report does not provide ticket route, contest entry terms, winner names or the letter text. Publicly reported emotion is not generalized to all attendees.',
    related_event_ids: ['akb-2015-team8-national-tour-miyazaki-festival', 'akb-2015-team8-national-tour-shiga-two-show-regional-match'],
  },
  {
    id: 'akb-2015-team8-national-tour-shiga-two-show-regional-match', generation: null,
    group_relation: '滋賀県站把家鄉成員前座、關西與九州跨地區對決及兩場不同內容放在同一日程。',
    member_ids: [...shigaNames, '本田仁美'].map(personId), member_names_ja: [...shigaNames, '本田仁美'], event_date: '2015-10-03', known_since: '2015-10-09',
    kind: 'completed_shiga_tour_two_shows_regional_match_and_public_letters', source_ids: ['AKB15-S806'], claim_ids: ['AKB15-C804'],
    verification_status: 'Official post-event report confirms two completed shows and a 16-member cast; 本田仁美 is separately identified as a partial helper.',
    actual_attendance: 'The official report describes a daytime comedy skit and a night short comedy, regional songs and a full-body pedometer contest in each show. It reports Kansai won both, and Kyushu performers wearing disguise items to see off the audience after the shows. It also summarizes 濵咲友菜’s public letter and a separate father-letter scene without reproducing either letter.',
    playability: 'research_only; a player may only follow one show, hear the announced Wakayama stop later, or miss the event; no particular fan reaction or member-player exchange is inferred',
    scope_note: 'Do not infer full fan consensus, private family details, ticket outcomes or that a player saw both performances. The article names the 16 main cast and one helper.',
    related_event_ids: ['akb-2015-team8-national-tour-nagano-janken-and-mother-letter', 'akb-2015-team8-wakayama-tour-stop-announcement'],
  },
  {
    id: 'akb-2015-team8-wakayama-tour-stop-announcement', generation: null,
    group_relation: '滋賀晝場的手紙公開把關西成員的地方巡演承諾接到預定中的和歌山站。',
    member_ids: ['濵咲友菜','山本瑠香'].map(personId), member_names_ja: ['濵咲友菜','山本瑠香'], event_date: '2015-10-03', known_since: '2015-10-03', scheduled_event_date: '2016-01-30',
    kind: 'future_wakayama_tour_stop_announced_at_shiga_show', source_ids: ['AKB15-S807', 'AKB15-S806'], claim_ids: ['AKB15-C805'],
    verification_status: 'Official announcement confirms the public reveal and planned 2016 date/venue; later event completion is not asserted.',
    actual_attendance: 'During the Shiga matinee, the official announcement says 濵咲友菜’s message to the Kansai members revealed a planned January 30, 2016 show at 和歌山県民文化会館 and addressed 和歌山県 representative 山本瑠香.',
    playability: 'research_only; a local player might save the date, wait for ticket details, discover the stop through later news, or skip it; no ticket or completed performance is assumed',
    scope_note: 'This record is the 2015 announcement, not the 2016 performance. The linked notice says details would follow.',
    related_event_ids: ['akb-2015-team8-national-tour-shiga-two-show-regional-match'],
  },
];

const makeRows = (names, type, eventId, date, knownSince, sourceId, claimId, topicGroup, title, roles) => names.map((name) => {
  const person = findPerson(name);
  const role = roles[name];
  return {
    id: `akb15-member-h140-${type}-${person.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: name,
    event_date: date, announcement_date: knownSince, known_since: knownSince,
    kind: `official_named_member_topic_${type}`, topic_group: topicGroup,
    related_event_id: eventId, source_ids: [sourceId], claim_ids: [claimId],
    verification_status: `H140 official report names ${name} in this dated group activity; ${role ?? 'one shared performance topic only; no independent personal highlight inferred'}`,
    content_sensitivity: 'public_group_performance_and_reported_stage_role', member_year_counted: true,
    research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; the player may be present only on a supported access path, follow one part later, choose another interest, defer 推し choice or skip',
    date_precision: 'The official post-event report identifies this public activity date only; it does not establish formal accession or uninterrupted membership.',
    scope_note: `${title}. ${role ?? 'Shared group performance topic only; no private exchange is claimed.'} Player access and reaction are unknown.`,
  };
});
const newMemberEvents = [
  ...makeRows([...naganoNames, '中野郁海'], 'nagano-tour', 'akb-2015-team8-national-tour-nagano-janken-and-mother-letter', '2015-09-23', '2015-10-07', 'AKB15-S805', 'AKB15-C803', 'akb_2015_team8_nagano_tour_shared_performance_and_contest', '長野県公演', naganoRoles),
  ...makeRows([...shigaNames, '本田仁美'], 'shiga-tour', 'akb-2015-team8-national-tour-shiga-two-show-regional-match', '2015-10-03', '2015-10-09', 'AKB15-S806', 'AKB15-C804', 'akb_2015_team8_shiga_tour_shared_performance_and_regional_match', '滋賀県公演', shigaRoles),
];

const oldSourceIds = new Set(sources.map((row) => row.id));
const oldClaimIds = new Set(claims.map((row) => row.id));
const oldEventIds = new Set(events.map((row) => row.id));
const oldMemberIds = new Set(memberEvents.map((row) => row.id));
const sourcesUpserted = upsert(sources, newSources);
const claimsUpserted = upsert(claims, newClaims);
const eventsUpserted = upsert(events, newEvents);
const memberEventsUpserted = upsert(memberEvents, newMemberEvents);
for (const row of newMemberEvents) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2015])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific official Team 8 group activity; no formal accession or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H140 official report records ${row.member_name_ja} in a dated 2015 public event; membership boundaries remain unknown.`,
    scope: 'This dated event supports presence in the reported activity only; it does not establish accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h140 = {
  id: 'H140', subject: '2015 Team 8長野、滋賀巡演與和歌山站公開宣布', year_range: '2015–2016',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Three directly opened official sources verify the September 23 Nagano two-show performance, its audience janken/photo opportunity and public letter report; the October 3 Shiga two-show regional contest and letter report; and the announcement of a planned January 30, 2016 Wakayama stop. Each completed show has a named 16-person cast plus one separately identified helper. Three audience janken winners remain unnamed. The future Wakayama performance is scheduled-only in this batch. Thirty-four rows record shared sourced group-work topics, not 34 independent personal highlights.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '按官方來源分開9月23日長野晝／夜場、16人主cast及中野郁海協助；每場前觀眾猜拳的三位未具名合照得獎者；近藤萌恵里家書由北玲名代讀的公開報道；10月3日滋賀兩場16人主cast與本田仁美協助、關西／九州全身計步器對決及兩場結果；及10月3日宣布預定2016年1月30日和歌山巡演站。演出完成、公開宣布、未來排程及玩家購票／出席分開。手紙內容不重述；不推測玩家中選或全體粉絲反應。34筆成員列為有來源的共享團體題材，不宣稱個人highlight；全批research-only，0.11 runtime／存檔／replay不變。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2015-team8-nagano-shiga-and-wakayama-h140.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Named main casts are separated from helpers; anonymous audience winners stay unnamed. The 2016 Wakayama stop is a planned future event in this batch, not a completed show. Ticket access and player outcomes remain unknown.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H140'), h140];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sourcesUpserted);
write(`${pack}/claims.json`, claimsUpserted);
write(`${pack}/events.json`, eventsUpserted);
write(`${pack}/member-events.json`, memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h140-apply-summary.json', {
  batch: 'H140', sources_added: newSources.filter((row) => !oldSourceIds.has(row.id)).length,
  claims_added: newClaims.filter((row) => !oldClaimIds.has(row.id)).length,
  group_events_added: newEvents.filter((row) => !oldEventIds.has(row.id)).length,
  member_event_rows_added: newMemberEvents.filter((row) => !oldMemberIds.has(row.id)).length,
  distinct_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  member_year_pairs: [...new Set(newMemberEvents.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`))].length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H140', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h140_member_event_rows: newMemberEvents.length, identities: stagedMembers.length, matrix: matrix.counts }));
