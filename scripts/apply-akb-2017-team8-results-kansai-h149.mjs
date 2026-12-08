import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const findPerson = (name) => {
  const matches = stagedMembers.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error('Expected one canonical identity for ' + name + '; found ' + matches.length);
  return matches[0];
};
const memberNames = ['永野芹佳', '太田奈緒', '山田菜々美', '山本瑠香', '大西桃香', '濵咲友菜'];
const scheduledIds = memberNames.map((name) => findPerson(name).id);
const oldIds = {
  sources: new Set(sources.map((row) => row.id)), claims: new Set(claims.map((row) => row.id)),
  events: new Set(events.map((row) => row.id)), members: new Set(memberEvents.map((row) => row.id)),
};

const newSources = [
  {
    id: 'AKB15-S850', title: '日本テレビ：Team 8贏得AKBINGO!三番勝負、オードリー接任MC',
    url: 'https://www.ntv.co.jp/AKBINGO/onair/2017/06/27/', published_at: '2017-06-27',
    publication_date_status: 'Official NTV on-air archive page directly opened; dated June 27, 2017.', retrieved_at: '2026-10-28',
    source_level: 'A_official_onair_result_directly_opened',
    observed_via: 'The page labeled June 27 says Team 8 won a three-round contest against AKBINGO! and that オードリー appeared as AKBINGO! hosts. It also says 若林’s推しメン was decided but does not identify that member. A March 28 NTV preview describes a three-round contest with a possible MC change; the two pages do not explain the date gap or establish whether the June item was delayed, repeated, or otherwise related.',
    content_sensitivity: 'official broadcast summary and public MC change; unnamed member choice remains unnamed', claims: ['AKB15-C850'],
  },
  {
    id: 'AKB15-S851', title: 'AKB48 Team 8官方：關西首個分區冠名節目公布及六位成員公開意氣',
    url: 'https://www.akb48team8.jp/news/kansai/20170223-263116116859709.php', published_at: '2017-02-23',
    publication_date_status: 'Official Team 8 notice dated February 23, 2017; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_area_show_announcement_and_attributed_member_statements_directly_opened',
    observed_via: 'The notice calls 「AKB48チーム8のKANSAI白書 こっそりナンバーワン宣言やで！」 Team 8’s first area-specific crown program, scheduled to begin on KawaiianTV on March 6 at 19:00 and continue every other Monday. It lists six prefectural representatives—永野芹佳（大阪府）、太田奈緒（京都府）、山田菜々美（兵庫県）、山本瑠香（和歌山県）、大西桃香（奈良県）、濵咲友菜（滋賀県）—and MC ミキ. The same page publishes each member’s own aspiration for the show. The announcement is not a completion report or proof of a viewer’s access.',
    content_sensitivity: 'public programme announcement and attributed public member statements; paraphrase only', claims: ['AKB15-C851'],
  },
  {
    id: 'AKB15-S852', title: 'AKB48 Team 8官方：KANSAI白書第5集預告與預定出演名單',
    url: 'https://www.akb48team8.jp/news/kansai/20170426-657585409789699.php', published_at: '2017-04-26',
    publication_date_status: 'Official Team 8 notice dated April 26, 2017; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_regional_episode_preview_directly_opened',
    observed_via: 'The notice schedules episode #5 for May 1 at 19:00 and lists the same six Kansai members and MC ミキ. Its preview describes a rubber-band reaction rehearsal and a 「こっそり－1グランプリ」 theme about which prefecture can remain the most expressionless. It describes a one-hour, uncut/unedited programme. The page is a pre-air preview; no episode outcome or completed broadcast is asserted here.',
    content_sensitivity: 'official regional programme schedule and promotional segment descriptions; completion unknown', claims: ['AKB15-C852'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C850', claim: '日本テレビ官方「AKBINGO!」2017年6月27日節目頁稱，AKBINGO!與「AKB チーム8の ブンブン！エイト大放送」的三番勝負由Team 8獲勝，オードリー以新主持身份出現；頁面另說若林的推しメン已決定，但沒有公布姓名。本頁可確認六月二十七日節目頁報道的結果，不能據此判定三月二十八日預告與六月節目之間是延播、重賽或其他編排，也不補出未具名推しメン。',
    source_ids: ['AKB15-S850'], event_date: '2017-06-27', known_since: '2017-06-27', date_precision: 'The official page is labeled June 27, 2017 and reports the contest result; the relationship to the March 28 preview is unresolved.',
    verification_status: 'verified_official_june_27_episode_result; relationship_to_march_28_preview_unresolved; unnamed_favorite_not_identified', claim_type: 'TEAM8_CROSSOVER_CONTEST_REPORTED_RESULT', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official programme summary paraphrased; no invented member identity',
  },
  {
    id: 'AKB15-C851', claim: 'AKB48 Team 8官方於2017年2月23日宣布其首個分區冠名節目「AKB48チーム8のKANSAI白書 こっそりナンバーワン宣言やで！」排定3月6日19:00在KawaiianTV開播，之後隔週星期一播出。公告列六位關西府縣代表永野芹佳（大阪）、太田奈緒（京都）、山田菜々美（兵庫）、山本瑠香（和歌山）、大西桃香（奈良）、濵咲友菜（滋賀），主持為ミキ，並逐一刊出六人對新節目的公開期望。排期不等於已核對完播；各地收視、服務資格及觀眾存取仍未知。',
    source_ids: ['AKB15-S851'], event_date: '2017-02-23', scheduled_event_date: '2017-03-06 19:00; every other Monday thereafter', known_since: '2017-02-23', date_precision: 'Official announcement date; March 6 start and later cadence are scheduled, not independently confirmed as completed.',
    verification_status: 'verified_official_first_area_specific_show_announcement_and_six_attributed_public_aspirations; airing_and_viewer_access_unverified', claim_type: 'TEAM8_KANSAI_REGIONAL_SHOW_ANNOUNCEMENT', module: 'REGIONAL_MEDIA_AND_MEMBER_PUBLIC_ACTIVITY', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'public statements paraphrased; no full quote reproduced',
  },
  {
    id: 'AKB15-C852', claim: 'AKB48 Team 8官方於2017年4月26日預告「KANSAI白書」第5集於5月1日19:00播出，列永野芹佳、太田奈緒、山田菜々美、山本瑠香、大西桃香、濵咲友菜及主持ミキ為預定出演者；預告內容包括橡筋彈臉反應練習和「一番ノーリアクション府県グランプリ」。這是播出前節目介紹，未核實實際播出、成員當集出席、比賽結果或觀眾觀看。',
    source_ids: ['AKB15-S852'], event_date: '2017-04-26', scheduled_event_date: '2017-05-01 19:00', known_since: '2017-04-26', date_precision: 'Official episode preview dated April 26; May 1 is the scheduled broadcast.',
    verification_status: 'verified_official_episode_5_preview_and_scheduled_cast_only; outcome_and_completion_unverified', claim_type: 'KANSAI_REGIONAL_SHOW_EPISODE_PREVIEW', module: 'REGIONAL_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'promotional description paraphrased; no outcome inferred',
  },
];

const ev = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  ev({
    id: 'akb-2017-akbingo-team8-bunbun-contest-result', group_relation: '日本テレビ6月27日節目頁報道Team 8贏得與AKBINGO!的三番勝負，オードリー接任主持。',
    member_ids: [], member_names_ja: [], event_date: '2017-06-27', known_since: '2017-06-27', kind: 'akbingo_team8_bunbun_three_round_contest_reported_result',
    source_ids: ['AKB15-S850'], claim_ids: ['AKB15-C850'], verification_status: 'Directly opened official NTV page labeled June 27 reports Team 8’s win and オードリー as hosts. It does not name 若林’s selected 推しメン.',
    actual_attendance: 'The archive page reports an on-air result; it does not prove any individual player watched the programme.',
    scope_note: 'Related in subject to the March 28 NTV preview, but the sources do not explain the date gap or establish delay, repeat, or exact contest chronology. Do not add a player member choice.',
    related_event_ids: ['akb-2017-akbingo-vs-team8-bunbun-episode-index'],
  }),
  ev({
    id: 'akb-2017-team8-kansai-hakusho-announcement', group_relation: 'Team 8首次分區冠名節目「KANSAI白書」的官方發布公告、六位地方代表公開意氣及首播排期。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: scheduledIds, scheduled_member_names_ja: memberNames,
    event_date: '2017-02-23', known_since: '2017-02-23', scheduled_event_date: '2017-03-06 19:00', kind: 'team8_first_area_specific_crown_program_announcement',
    source_ids: ['AKB15-S851'], claim_ids: ['AKB15-C851'], verification_status: 'Official announcement names the first area-specific crown program, six prefectural representatives, MC ミキ, planned start and every-other-week cadence; it also publishes six attributed aspirations.',
    actual_attendance: 'The dated announcement confirms publication of six public statements. It is not evidence that the programme began on schedule, every listed member appeared in all episodes, or a player could receive KawaiianTV.',
    scope_note: 'The six dated member rows refer to published public aspirations on this page, not to episode-by-episode cast or actual outcome. TV access conditions and regional availability are not established.',
  }),
  ev({
    id: 'akb-2017-team8-kansai-hakusho-episode-5-preview', group_relation: '官方預告「KANSAI白書」第5集的企劃、預定出演者及播出時間。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: scheduledIds, scheduled_member_names_ja: memberNames,
    event_date: '2017-04-26', known_since: '2017-04-26', scheduled_event_date: '2017-05-01 19:00', kind: 'team8_kansai_hakusho_episode_5_schedule_preview',
    source_ids: ['AKB15-S852'], claim_ids: ['AKB15-C852'], verification_status: 'Official pre-air notice describes planned episode #5, one-hour format, segments and six-member lineup; no post-air result was reviewed.',
    actual_attendance: 'Scheduled cast only; transmission, individual appearance, segment result, regional reception and player viewing are not confirmed by this preview.',
    scope_note: 'Keep all six listed names under scheduled_member_names_ja / scheduled_member_ids. The rubber-band reaction and no-reaction contest are advertised segments, not verified results.',
    related_event_ids: ['akb-2017-team8-kansai-hakusho-announcement'],
  }),
];

const publicStatements = new Map([
  ['永野芹佳', ['public_kansai_show_aspiration_self_individuality', 'The official announcement attributes to 永野芹佳 a wish to show her individuality and contribute to the new show. This is a public aspiration, not a verified later outcome.']],
  ['太田奈緒', ['public_kansai_show_aspiration_variety_skills', 'The official announcement attributes to 太田奈緒 a wish to develop variety skills and learn from the hosts. This is a public aspiration, not a private motive or verified later outcome.']],
  ['山田菜々美', ['public_kansai_show_aspiration_prefectural_representation', 'The official announcement attributes to 山田菜々美 happiness about working with the six Kansai members and an intention to represent Hyogo. This is a public aspiration, not an objective personality assessment.']],
  ['山本瑠香', ['public_kansai_show_aspiration_group_chemistry', 'The official announcement attributes to 山本瑠香 a wish for viewers to see the Kansai members’ teamwork and for her to learn comedy through the show. This is a public aspiration, not a claim about all viewers.']],
  ['大西桃香', ['public_kansai_show_aspiration_long_running_program', 'The official announcement attributes to 大西桃香 an aspiration to build an enduring programme together with the other members and ミキ. The aspiration is not evidence of the show’s later duration.']],
  ['濵咲友菜', ['public_kansai_show_aspiration_variety_growth', 'The official announcement attributes to 濵咲友菜 a wish to improve in variety work and learn from ミキ. This is a public aspiration, not evidence of an episode outcome.']],
]);
const newMemberEvents = memberNames.map((name) => {
  const person = findPerson(name);
  const [kind, note] = publicStatements.get(name);
  return {
    id: 'akb15-member-h149-kansai-public-aspiration-' + person.id.split(':')[1], generation: null, cohort: 'チーム8',
    member_id: person.id, member_name_ja: name, event_date: '2017-02-23', known_since: '2017-02-23', kind,
    topic_group: 'akb_2017_team8_kansai_hakusho_launch_public_comments',
    related_event_id: 'akb-2017-team8-kansai-hakusho-announcement', source_ids: ['AKB15-S851'], claim_ids: ['AKB15-C851'],
    verification_status: 'Official Team 8 announcement dated 2017-02-23 publishes this attributed public aspiration by ' + name + '. ' + note,
    content_sensitivity: 'public_media_statement; paraphrased and attributed; no private motive, audience consensus or player relationship inferred',
    member_year_counted: true, research_target_tier: 'team8_shared_public_interview_topic; no additional individual-highlight target imposed',
    playability: 'research_only; the player may encounter the regional show through local media, a later clip or a friend, have no access or interest, follow another member, defer or skip; no route is mandatory',
    date_precision: '2017-02-23 is the official announcement/publication date; it is not a broadcast or personal viewing date.',
    scope_note: note,
  };
});

const sourcesNext = upsert(sources, newSources);
const claimsNext = upsert(claims, newClaims);
const eventsNext = upsert(events, newEvents);
const memberEventsNext = upsert(memberEvents, newMemberEvents);
for (const row of newMemberEvents) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific official Team 8 regional programme announcement/public statement; no formal accession, departure or continuous interval inferred',
    source_ids: row.source_ids, verification_status: row.verification_status,
    scope: 'This official page supports this member’s public statement published on this 2017 date only; it does not establish a broadcast appearance, exact joining date or uninterrupted membership interval.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H149'), {
  id: 'H149', subject: '2017年Team 8《AKBINGO!》三番勝負映後結果與關西分區冠名節目', year_range: '2017',
  claim_ids: newClaims.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Three sources cover an official June 27 NTV page reporting Team 8’s win and オードリー as AKBINGO! MCs, the first area-specific Team 8 Kansai crown-show announcement with six attributed public aspirations, and the #5 episode preview. The March 28 NTV preview and June 27 result page both mention a three-round contest / MC stakes, but do not explain their date relationship; 若林’s selected member remains unnamed. The May #5 cast and segments remain scheduled-only. Regional reception, KawaiianTV eligibility, completed viewing and player exposure remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保留AKB15-S850–S852／C850–C852及三項團體事件。6月27日NTV頁明載Team 8勝出與オードリー接任MC；同頁說若林推しメン已決定但未命名。3月28日預告與6月27日結果的編排關係未知，不得推為延期、重賽或同一場確切日期。2月23日Team 8官方公告的關西節目首播與隔週頻率屬排期；六位成員各一筆共享的公開意氣題材，僅支持公告日活動切片，不推入團／離隊或實際出演。5月1日第5集六人名單、橡筋反應和府縣對決均屬預告。KawaiianTV／各地訊號、家庭收視、班表、觀看及回看unknown。全部research-only，不接runtime／存檔／replay。',
  evidence: [pack + '/sources.json', pack + '/claims.json', pack + '/events.json', pack + '/member-events.json', 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2017-team8-bunbun-results-and-kansai-h149.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. NTV outcome, NTV preview, regional show announcement, individual public aspirations, and planned episode cast are separate evidence states. Six Kansai members share one announcement-topic, while the May episode lineup remains scheduled-only.',
}];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(pack + '/sources.json', sourcesNext); write(pack + '/claims.json', claimsNext); write(pack + '/events.json', eventsNext);
write(pack + '/member-events.json', memberEventsNext); write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h149-apply-summary.json', {
  batch: 'H149', sources_added: newSources.length, claims_added: newClaims.length, group_events_added: newEvents.length,
  member_event_rows_added: newMemberEvents.length, sources_inserted_this_run: newSources.filter((row) => !oldIds.sources.has(row.id)).length,
  claims_inserted_this_run: newClaims.filter((row) => !oldIds.claims.has(row.id)).length,
  group_events_inserted_this_run: newEvents.filter((row) => !oldIds.events.has(row.id)).length,
  member_event_rows_inserted_this_run: newMemberEvents.filter((row) => !oldIds.members.has(row.id)).length,
  counted_member_rows: newMemberEvents.filter((row) => row.member_year_counted).length,
  distinct_counted_members: new Set(newMemberEvents.filter((row) => row.member_year_counted).map((row) => row.member_id)).size,
  counted_member_names: memberNames, scheduled_episode_5_roster_count: memberNames.length,
  batch_member_year_pairs: new Set(newMemberEvents.filter((row) => row.member_year_counted).map((row) => row.member_id + ':2017')).size,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H149', sources: sourcesNext.length, claims: claimsNext.length, group_events: eventsNext.length, member_events: memberEventsNext.length, new_member_rows: newMemberEvents.length, counted_members: memberNames, matrix: matrix.counts }));
