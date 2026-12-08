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
    id: 'AKB15-S801', title: 'AKB48 Team 8官方：ネ申テレビ「チーム8合宿2015夏」播出預告',
    url: 'https://www.akb48team8.jp/news/list/20150911-918529759187295.php', published_at: '2015-09-11',
    publication_date_status: 'Official Team 8 announcement is dated September 11, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_team8_camp_broadcast_announcement_directly_opened',
    observed_via: 'The official announcement says the camp took place in Nagano and aimed to determine 16 starters for the September 5 「会いたかった」 stage opening. It announced three planned Family Gekijo broadcast slots on September 13, 20 and 27, 2015 at 18:00. This pre-broadcast notice does not prove each episode aired or provide a full physical camp roster.',
    content_sensitivity: 'public_variety_program_promotion_and_stage-selection_format; press framing is not treated as member private sentiment', claims: ['AKB15-C799'],
  },
  {
    id: 'AKB15-S802', title: 'AKB48 Team 8官方：2nd Stage「会いたかった」初日與16人出演名單',
    url: 'https://www.akb48team8.jp/news/list/20150905-akb488_2nd_stage.php', published_at: '2015-09-05',
    publication_date_status: 'Official stage-opening notice is dated September 5, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_completed_stage_opening_notice_directly_opened',
    observed_via: 'The official notice confirms the Team 8 「会いたかった」 2nd Stage first show began at 18:00 on September 5, and names all 16 performers. It identifies 熊本代表 倉野尾成美 as the center. It says the camp programme would begin broadcasting September 13; the post is not a ticketing rule or proof that a particular fan attended.',
    content_sensitivity: 'public_stage_cast_and_center_role; no individual audience access inferred', claims: ['AKB15-C800'],
  },
  {
    id: 'AKB15-S803', title: 'ファミリー劇場官方：ネ申テレビ Season 19「チーム8合宿2015夏」集數資料',
    url: 'https://www.fami-geki.com/nemousu/season/index.html?nemousu_season_id=20', published_at: null,
    publication_date_status: 'Current official broadcaster catalog was directly opened; page/version publication date is not exposed, so its detailed roster is only known from this retrieval.', retrieved_at: '2026-10-27',
    source_level: 'A_official_broadcaster_current_episode_catalog_directly_opened_publication_date_unknown',
    observed_via: 'The current Family Gekijo Season 19 listing contains 「チーム8合宿2015夏」前編／後編／完結編, describes the camp as taking place at 菅平 in Nagano and lists 44 Team 8 member names for each related episode. The page says one extra episode was added because two episodes could not contain the content. The catalog does not expose its own publication/update date, individual episode-specific appearances, or proof that all 44 physically attended camp.',
    content_sensitivity: 'current_official_program_catalog; list is not treated as full attendance, individual edit time, or 2015 fan knowledge', claims: ['AKB15-C801'],
  },
  {
    id: 'AKB15-S804', title: 'AKB48官方：ネ申テレビ Season 19＆20藍光收錄內容與發售日',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=314&po=1', published_at: '2016-10-20',
    publication_date_status: 'Official AKB48 discography lists the Blu-ray box release date as October 20, 2016 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_blu_ray_product_discography_directly_opened',
    observed_via: 'The official product page lists a five-disc Blu-ray box at 16,000 yen before tax, confirms there was no DVD edition, and includes season 19 vol.10–12 「チーム8合宿2015夏」前編／後編／完結編. It establishes the later retail release and listed format, not a player purchase, borrowing, viewing, or regional playback availability.',
    content_sensitivity: 'public_product_metadata_and_later_replay_route; no personal purchase or access inferred', claims: ['AKB15-C802'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C799', claim: 'Team 8官方2015年9月11日預告稱，長野縣合宿以決定9月5日「会いたかった」初日16名出演者為目的，並預告ネ申テレビ於9月13、20、27日18時分三週播出。這是播出排程和企劃說明，不單獨證明三集各自實際播出、玩家可收看或44人均到過合宿。',
    source_ids: ['AKB15-S801'], event_date: '2015', known_since: '2015-09-11', date_precision: 'The source provides only a 2015 camp season/location and a September 5 performance anchor; exact camp dates are not given.',
    verification_status: 'official pre-broadcast announcement; camp date and completed episode airing status remain unknown in this source',
    scope: 'Promotional language about effort, rivalry and selection is attributed to the programme description; it does not define every member’s private feelings or the player’s reaction.',
  },
  {
    id: 'AKB15-C800', claim: 'AKB48 Team 8官方確認2nd Stage「会いたかった」於2015年9月5日18時在AKB48劇場迎來初日，並列出16位實際出演成員；熊本代表倉野尾成美擔任center。該來源不提供一般觀眾購票或入場結果。',
    source_ids: ['AKB15-S802'], event_date: '2015-09-05', known_since: '2015-09-05', date_precision: 'Official opening announcement dates the completed stage and names its cast and center.',
    verification_status: 'official completed performance notice with complete 16-member opening cast',
    scope: 'The 16 are the performers for this opening show, not necessarily every later performance. Player attendance, ticket route and full season programme are not inferred.',
  },
  {
    id: 'AKB15-C801', claim: 'ファミリー劇場現行官方節目目錄將「チーム8合宿2015夏」列為ネ申テレビ Season 19連續三集（前編、後編、完結編），指出合宿場地為長野縣菅平，並在三集各自的節目資料下列出同一組44名Team 8成員。目錄未公開逐集出鏡差異、44人是否為實際到場全名單，或該頁更新日期；此名單僅按本次現行頁讀取記錄，不能倒填為2015年即時公開資訊。',
    source_ids: ['AKB15-S803'], event_date: '2015', known_since: '2026-10-27', date_precision: 'The program is identified as a 2015 camp series, but catalog publication date and exact camp/filming dates are unknown.',
    verification_status: 'official broadcaster episode catalog; current page version and complete on-site roster are unknown',
    scope: 'The 44 names are a shared series-catalog topic, not 44 independently sourced personal highlights or proof of all members’ physical camp presence.',
  },
  {
    id: 'AKB15-C802', claim: 'AKB48官方唱片目錄記錄「AKB48 ネ申テレビシーズン19＆シーズン20」5枚組Blu-ray Box於2016年10月20日發售，定價16,000円未稅，沒有DVD版；當中收錄Season 19 vol.10至12的「チーム8合宿2015夏」前編、後編、完結編。這證明一條後來實體補看路徑，不證明玩家購買、借閱或能在所在地播放。',
    source_ids: ['AKB15-S804'], event_date: '2016-10-20', known_since: '2016-10-20', date_precision: 'Official discography provides a date-specific product release.',
    verification_status: 'official product release and contents; no purchaser-level access claim',
    scope: 'Later replay can be optional and budget-dependent in a player story. The Blu-ray listing does not establish anyone’s viewing or ownership.',
  },
];

const campNames = ['岩﨑萌花','太田奈緒','大西桃香','岡部麟','小栗有以','小田えりな','北玲名','行天優莉奈','倉野尾成美','近藤萌恵里','坂口渚沙','佐藤朱','佐藤栞','佐藤七海','下尾みう','清水麻璃亜','下青木香鈴','高岡薫','髙橋彩音','谷川聖','谷優里','長久玲奈','中野郁海','永野芹佳','服部有菜','濵咲友菜','濵松里緒菜','早坂つむぎ','左伴彩佳','人見古都音','廣瀬なつき','福地礼奈','藤村菜月','本田仁美','宮里莉羅','舞木香純','谷口もか','山本亜依','山本瑠香','横道侑里','横山結衣','吉川七瀬','吉田華恋','吉野未優'];
const stageNames = ['横山結衣','佐藤七海','早坂つむぎ','本田仁美','清水麻璃亜','髙橋彩音','吉川七瀬','横道侑里','近藤萌恵里','太田奈緒','大西桃香','廣瀬なつき','福地礼奈','倉野尾成美','谷口もか','下青木香鈴'];
for (const name of [...campNames, ...stageNames]) if (!findPerson(name)) throw new Error(`Missing unified Team 8 identity for H139: ${name}`);

const newEvents = [
  {
    id: 'akb-2015-team8-nemousu-summer-camp-broadcast-announcement', generation: null,
    group_relation: '2015年9月11日的官方節目預告回顧已於9月5日舉行的「会いたかった」初日選拔合宿，並預告其後三週播出。',
    member_ids: [], member_names_ja: [], event_date: '2015-09-11', known_since: '2015-09-11',
    kind: 'team8_camp_broadcast_schedule_announcement', source_ids: ['AKB15-S801'], claim_ids: ['AKB15-C799'],
    verification_status: 'Contemporaneous official notice dated September 11 retrospectively describes the camp and advertises planned September 13, 20 and 27 broadcasts; it does not prove all three transmissions completed.',
    actual_attendance: 'The announcement describes a Nagano camp to select 16 starters for the September 5 stage, then advertises three future broadcast slots at 18:00.',
    playability: 'research_only; after this dated notice a player may note the announced television slots, have no access, follow other news or learn about the episodes later',
    scope_note: 'This is a September 11 broadcast notice, not evidence of the first public stage announcement or ticket-sale window. It was published after the September 5 opening and cannot by itself establish what a fan knew beforehand.',
    related_event_ids: ['akb-2015-team8-second-stage-ai-takatta-opening', 'akb-2015-team8-nemousu-summer-camp-catalog'],
  },
  {
    id: 'akb-2015-team8-nemousu-summer-camp-catalog', generation: null,
    group_relation: '現行ファミリー劇場目錄把「チーム8合宿2015夏」列為三集，並在節目資料中列出44個成員名字；只作後來可查到的節目目錄紀錄。',
    member_ids: campNames.map(personId), member_names_ja: campNames, event_date: '2015', known_since: '2026-10-27',
    kind: 'retrospective_official_tv_catalog_member_credit', source_ids: ['AKB15-S803'], claim_ids: ['AKB15-C801'],
    verification_status: 'Current official broadcaster catalog names 44 members across the three episode descriptions; the page’s publication/update date and full on-site roster are unknown.',
    actual_attendance: 'The current catalog lists vol.10, vol.11 and vol.12, describing the 2015 camp and repeating a 44-name list. This is catalogue credit, not proof of every person’s physical attendance or appearance in every part.',
    playability: 'research_only; a later player may discover the official catalog, compare the selected stage cast or leave the programme unwatched',
    scope_note: 'Observed on 2026-10-27; the catalog’s own publication/update date is not exposed. Do not backdate its 44 names to 2015 player knowledge or treat them as a complete on-site roster.',
    related_event_ids: ['akb-2015-team8-nemousu-summer-camp-broadcast-announcement', 'akb-2015-team8-second-stage-ai-takatta-opening', 'akb-2016-nemousu-s19-s20-team8-camp-bluray-release'],
  },
  {
    id: 'akb-2015-team8-second-stage-ai-takatta-opening', generation: null,
    group_relation: '合宿選拔最後連到可確認的9月5日劇場初日：16位演出名單與倉野尾成美center由官方公告公開。',
    member_ids: stageNames.map(personId), member_names_ja: stageNames, event_date: '2015-09-05', known_since: '2015-09-05',
    kind: 'completed_team8_second_stage_opening_cast', source_ids: ['AKB15-S802'], claim_ids: ['AKB15-C800'],
    verification_status: 'Official stage-opening notice confirms 18:00 opening and all 16 performers; 倉野尾成美 was the named center.',
    actual_attendance: '「会いたかった」 Team 8 2nd Stage opened at AKB48劇場 on September 5 at 18:00; the notice identifies 倉野尾成美 as center and lists 16 performers.',
    playability: 'research_only; the player may have had a theater path, only read the cast announcement, follow one selected member, or catch up through a later medium if separately available',
    scope_note: 'A completed performance and public cast list do not establish a player ticket, admission or access to the announced recording.',
    related_event_ids: ['akb-2015-team8-nemousu-summer-camp-broadcast-announcement', 'akb-2015-team8-nemousu-summer-camp-catalog'],
  },
  {
    id: 'akb-2016-nemousu-s19-s20-team8-camp-bluray-release', generation: null,
    group_relation: '2016官方Blu-ray把三集合宿回顧整理成後來的實體補看路徑，且只列Blu-ray而無DVD版。',
    member_ids: [], member_names_ja: [], event_date: '2016-10-20', known_since: '2016-10-20',
    kind: 'official_bluray_catchup_release_for_team8_camp', source_ids: ['AKB15-S804'], claim_ids: ['AKB15-C802'],
    verification_status: 'Official discography confirms release date, 16,000-yen pre-tax price, no DVD edition, and all three camp episodes in the box.',
    actual_attendance: 'The five-disc Blu-ray Box was released on October 20, 2016 and included the camp episodes; no individual purchase or viewing is recorded.',
    playability: 'research_only; a later viewer can budget, borrow only if the simulation models borrowing, wait or skip; purchase is never assumed or required',
    scope_note: 'Product metadata provides a potential catch-up route, not guaranteed ownership, compatibility or viewing for any player.',
    related_event_ids: ['akb-2015-team8-nemousu-summer-camp-broadcast-announcement', 'akb-2015-team8-nemousu-summer-camp-catalog', 'akb-2015-team8-second-stage-ai-takatta-opening'],
  },
];

const makeMemberRows = (names, type, eventId, eventDate, knownSince, sourceIds, claimIds, topicGroup, title, roleByName = {}) => names.map((name) => {
  const person = findPerson(name);
  const note = roleByName[name];
  return {
    id: `akb15-member-h139-${type}-${person.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: name,
    event_date: eventDate, announcement_date: knownSince, known_since: knownSince,
    kind: `official_named_member_topic_${type}`, topic_group: topicGroup,
    related_event_id: eventId, source_ids: sourceIds, claim_ids: claimIds,
    verification_status: `H139 official source names ${name}; ${note ?? 'one shared group/cast topic only; no separate personal story inferred'}`,
    content_sensitivity: 'public_member_catalog_or_stage_cast_metadata', member_year_counted: true,
    research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; the player can choose to watch, read the cast later, follow another interest, wait for home media or skip without locking an ending',
    date_precision: type === 'camp-catalog' ? 'The broadcaster’s current catalog identifies a 2015 series and names this member in its program roster; exact filming date and physical camp presence are not established.' : 'The official stage notice dates the September 5, 2015 opening and names the performer; it does not infer formal accession or continuous membership.',
    scope_note: type === 'camp-catalog' ? 'Catalog member credit is one shared series topic; episode-by-episode appearance and physical camp attendance are unknown.' : `${title}. ${note ?? 'Shared public performance topic only.'} Player access and reaction are unknown.`,
  };
});
const stageRoles = { '倉野尾成美': 'The official first-day notice names her as the center.' };
const newMemberEvents = [
  ...makeMemberRows(campNames, 'camp-catalog', 'akb-2015-team8-nemousu-summer-camp-catalog', '2015', '2026-10-27', ['AKB15-S803'], ['AKB15-C801'], 'akb_2015_team8_nemousu_summer_camp_catalogued_roster', 'ネ申テレビ Season 19合宿目錄'),
  ...makeMemberRows(stageNames, '2nd-stage-opening', 'akb-2015-team8-second-stage-ai-takatta-opening', '2015-09-05', '2015-09-05', ['AKB15-S802'], ['AKB15-C800'], 'akb_2015_team8_ai_takatta_2nd_stage_opening_cast', '「会いたかった」初日公演', stageRoles),
];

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
    interval_type: row.kind === 'official_named_member_topic_camp-catalog' ? '2015 official series-catalog member credit; no exact filming or physical camp date inferred' : 'date-specific official stage performance; no formal accession or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H139 official source records ${row.member_name_ja} as a 2015 catalogue member or dated stage performer; continuous membership remains unknown.`,
    scope: row.kind === 'official_named_member_topic_camp-catalog' ? 'A year-level TV-series catalog credit does not prove physical camp attendance or presence in every episode.' : 'This dated stage supports presence at the September 5 performance only; it does not establish a formal membership interval.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h139 = {
  id: 'H139', subject: '2015 Team 8長野合宿、2nd Stage「会いたかった」初日與後來Blu-ray回看', year_range: '2015–2016',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Four official sources establish a September 11 broadcast announcement, the completed September 5 stage opening and its 16-person cast/倉野尾成美 center, the broadcaster’s currently observed three-episode/44-name catalog, and the 2016 Blu-ray release. The broadcaster catalog does not expose its update date or prove the 44 names are the complete physical camp roster; exact filming dates and individual episode coverage remain unknown. Sixty member-topic rows consist of 44 shared current-catalog member credits and 16 dated opening performers; these are not 60 distinct personal highlights.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '合宿活動日期保留年／季節精度，2015年9月11日官方宣傳只證明目的、地點為長野及9月5日初日選拔，不推定拍攝日或全部44人親身出席。現行ファミリー劇場資料列三集、菅平與44個成員名稱，但版本日期未知且不證明逐集出演；不倒填成2015玩家已知或完整camp名單。官方另確認9月5日18:00「会いたかった」初日實演、16名cast和倉野尾成美center。2016年Blu-ray列三集、16,000円未稅及無DVD版，僅為後看可能路徑，不假定購買、借閱、觀看或所在地可用。所有玩家故事仍research-only，保留接觸／錯過／延後及略過。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2015-team8-summer-camp-and-aitakatta-opening-h139.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. The September 11 broadcast notice is dated after the September 5 opening. The 44-name list comes from the current broadcaster catalog as observed on 2026-10-27; its own version date is unknown. Stage opening and center are direct 2015 facts. Blu-ray is optional catch-up, not evidence of player ownership.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H139'), h139];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.date = '2026-10-27';

write(`${pack}/sources.json`, sourcesUpserted);
write(`${pack}/claims.json`, claimsUpserted);
write(`${pack}/events.json`, eventsUpserted);
write(`${pack}/member-events.json`, memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h139-apply-summary.json', {
  batch: 'H139', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
  camp_catalog_member_rows: campNames.length, stage_opening_performer_rows: stageNames.length,
  member_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H139', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h139_member_event_rows: newMemberEvents.length, identities: stagedMembers.length, matrix: matrix.counts }));
