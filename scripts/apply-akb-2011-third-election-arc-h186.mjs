import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const discoveries = read(`${pack}/member-discoveries.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const expected = { sources: 959, claims: 955, events: 774, memberEvents: 2875 };
if (Object.keys(expected).some((key) => before[key] !== expected[key])) throw new Error(`H186 base changed: ${JSON.stringify(before)}`);
if (matrix.rows.some((row) => row.id === 'H186')) throw new Error('H186 already exists; refusing to duplicate');
for (const id of ['AKB15-S960','AKB15-S961','AKB15-S962','AKB15-S963']) if (sources.some((row) => row.id === id)) throw new Error(`Source already exists: ${id}`);
for (const id of ['AKB15-C956','AKB15-C957','AKB15-C958','AKB15-C959']) if (claims.some((row) => row.id === id)) throw new Error(`Claim already exists: ${id}`);
const finalEventId = 'akb-3rd-senbatsu-election-result-2011-06-09';
const finalEvent = events.find((row) => row.id === finalEventId);
if (!finalEvent) throw new Error('Existing final election event missing');
const preliminaryEventId = 'akb-2011-senbatsu-election-preliminary-results-2011-05-25';
if (events.some((row) => row.id === preliminaryEventId)) throw new Error('Preliminary event already exists');

const preliminary = [
  [1,'大島優子',17156],[2,'前田敦子',16452],[3,'柏木由紀',12056],[4,'高橋みなみ',8833],[5,'渡辺麻友',8582],
  [6,'篠田麻里子',8016],[7,'指原莉乃',7357],[8,'板野友美',6596],[9,'松井玲奈',6559],[10,'小嶋陽菜',6534],
  [11,'宮澤佐江',5157],[12,'高城亜樹',5096],[13,'峯岸みなみ',3931],[14,'北原里英',3860],[15,'河西智美',3102],
  [16,'松井珠理奈',2843],[17,'横山由依',2753],[18,'佐藤亜美菜',2684],[19,'増田有華',2201],[20,'倉持明日香',1793],
  [21,'高柳明音',1761],[22,'仲川遥香',1571],[23,'秋元才加',1502],[24,'平嶋夏海',1484],[25,'山本彩',1444],
  [26,'梅田彩佳',1441],[27,'宮崎美穂',1378],[28,'須田亜香里',1139],[29,'多田愛佳',1129],[30,'秦佐和子',1118],
  [31,'木﨑ゆりあ',1053],[32,'大家志津香',904],[33,'大矢真那',885],[34,'渡辺美優紀',854],[35,'佐藤すみれ',852],
  [36,'松井咲子',814],[37,'大場美奈',811],[38,'小森美果',792],[39,'矢神久美',779],[40,'藤江れいな',778],
];
const final = [
  [1,'前田敦子',139892],[2,'大島優子',122843],[3,'柏木由紀',74252],[4,'篠田麻里子',60539],[5,'渡辺麻友',59118],
  [6,'小嶋陽菜',52920],[7,'高橋みなみ',52790],[8,'板野友美',50403],[9,'指原莉乃',45227],[10,'松井玲奈',36929],
  [11,'宮澤佐江',33500],[12,'高城亜樹',31009],[13,'北原里英',27957],[14,'松井珠理奈',27804],[15,'峯岸みなみ',26070],
  [16,'河西智美',22857],[17,'秋元才加',17154],[18,'佐藤亜美菜',16574],[19,'横山由依',16455],[20,'増田有華',14137],
  [21,'倉持明日香',12387],[22,'梅田彩佳',11860],[23,'高柳明音',11674],[24,'仲川遥香',10854],[25,'多田愛佳',9910],
  [26,'平嶋夏海',9742],[27,'宮崎美穂',9271],[28,'山本彩',8697],[29,'大家志津香',7264],[30,'大矢真那',6660],
  [31,'仁藤萌乃',6288],[32,'小森美果',6120],[33,'秦佐和子',6117],[34,'佐藤すみれ',5438],[35,'大場美奈',5411],
  [36,'須田亜香里',5343],[37,'前田亜美',5220],[38,'松井咲子',5020],[39,'市川美織',4928],[40,'藤江れいな',4698],
];
const allPeople = [...staged, ...discoveries];
const identityFor = (name) => allPeople.find((row) => row.name_ja === name) ?? null;
const toLabel = (person) => person.cohort ?? person.cohort_labels?.[0] ?? 'cohort_unresolved';
const generationFor = (person) => {
  if (Number.isFinite(person.generation)) return person.generation;
  const match = String(toLabel(person)).match(/^(\d+(?:\.\d+)?)期$/);
  return match ? Number(match[1]) : null;
};
const mappedPrelim = preliminary.map(([rank, name, votes]) => ({ rank, name, votes, person: identityFor(name) })).filter((row) => row.person);
const mappedFinal = final.map(([rank, name, votes]) => ({ rank, name, votes, person: identityFor(name) })).filter((row) => row.person);
const unresolvedPrelim = preliminary.filter(([, name]) => !identityFor(name)).map(([, name]) => name);
const unresolvedFinal = final.filter(([, name]) => !identityFor(name)).map(([, name]) => name);
if (mappedPrelim.length !== 35 || mappedFinal.length !== 35) throw new Error(`Expected 35 source-linked identities per snapshot; got prelim ${mappedPrelim.length}, final ${mappedFinal.length}`);
if (unresolvedPrelim.join('|') !== '松井玲奈|高柳明音|須田亜香里|秦佐和子|大矢真那' || unresolvedFinal.join('|') !== '松井玲奈|高柳明音|大矢真那|秦佐和子|須田亜香里') throw new Error('Identity-link gap changed; review before applying');

sources.push(
  {
    id: 'AKB15-S960', title: 'AKB48官方：第3回選抜総選挙速報1位至40位（2011-05-25）',
    url: 'https://www.akb48.co.jp/news/detailpage/4802', published_at: '2011-05-25',
    publication_date_status: 'Official notice is dated 2011-05-25 and labels this a May 25 vote-count snapshot, not the final result.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_preliminary_result_table',
    observed_via: 'Directly opened the AKB48 official notice. It publishes ranks 1–40 and ballot totals, explicitly dated to the May 25 tally. 大島優子 led this snapshot at 17,156; 前田敦子 followed at 16,452. These are preliminary ballot totals, not unique voters, a prediction, proof of attendance, or the final ranking.',
    content_sensitivity: 'public election snapshot and member metadata', rights_status: 'metadata_and_limited_factual_result_table_only', claims: ['AKB15-C956'],
  },
  {
    id: 'AKB15-S961', title: 'AKB48官方：第3回選抜総選挙日本武道館開票直播銀幕安排（2011-05-25公告）',
    url: 'https://www.akb48.co.jp/news/detailpage/4803', published_at: '2011-05-25',
    publication_date_status: 'Official notice is dated 2011-05-25; it announces a planned June 9 18:00 Japan-time cinema relay.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_live_relay_schedule',
    observed_via: 'Directly opened the official schedule notice. It states a June 9 18:00 planned start, 83 screens in Japan, and an additional Hong Kong relay. It directs readers to separate official/Livespire pages for venues and ticket purchase. It does not name Hong Kong venues, prices, seats, language, sales or attendance; H103 retains the separate BARKS venue schedule and its tentative HK$280 price.',
    content_sensitivity: 'public planned cinema relay schedule', rights_status: 'metadata_and_paraphrase_only', claims: ['AKB15-C568'],
  },
  {
    id: 'AKB15-S962', title: 'ORICON NEWS：第3回AKB48選抜総選挙最終結果與立候補者報道（2011-06-09）',
    url: 'https://www.oricon.co.jp/news/88632/full/', published_at: '2011-06-09T20:25:00+09:00',
    publication_date_status: 'Contemporaneous ORICON result report timestamped June 9, 2011 at 20:25 JST; page later shows a 2015 update.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_media_result_report',
    observed_via: 'Directly opened the full ORICON report. It says 150 members stood as candidates: 68 AKB48, 57 SKE48 and 25 NMB48; gives the complete top-40 result names, lists vote totals for ranks 1–21, and reports the same-day event and result shifts. The official April 11 announcement had listed 152 candidates (70 AKB48, 57 SKE48, 25 NMB48), so the dated counts differ by two; neither page explains the difference. Do not infer withdrawals or reconcile the counts by guess.',
    content_sensitivity: 'public election result and participant-count report', rights_status: 'metadata_and_limited_paraphrase_only; do not mirror article or photos', claims: ['AKB15-C957'],
  },
  {
    id: 'AKB15-S963', title: '日刊スポーツ：第3回選抜総選挙の後年アーカイブと「新たな神7」表現',
    url: 'https://www.nikkansports.com/entertainment/akb48/election04/result/result-03.html', published_at: null,
    publication_date_status: 'Later archive under the fourth-election feature; exact page publication timestamp is not displayed.',
    retrieved_at: '2026-10-29', source_level: 'B_retrospective_editorial_result_archive',
    observed_via: 'The directly accessed Nikkansports archive retrospectively says fans called the unchanged top seven from the first two elections 神7 and describes the 2011 result as a new 神7. This is a later media framing of fan vocabulary, not an official rule, contemporaneous proof that all fans used the term, or a claim that seven new people replaced all prior members.',
    content_sensitivity: 'retrospective media characterization of fan vocabulary', rights_status: 'metadata_and_paraphrase_only', claims: ['AKB15-C958'],
  },
);

const finalClaim = claims.find((row) => row.id === 'AKB15-C72');
if (!finalClaim) throw new Error('Existing final-result claim AKB15-C72 missing');
finalClaim.claim = 'AKB48官方2011-06-10結果頁完整列出第3回選抜総選挙第1至40位及票數，活動日期／會場由官方歷史頁交叉核對為2011-06-09日本武道館。同期ORICON在2011-06-09 20:25已刊出第1至40位名次（並列出前21位票數），所以前21名的名次與票數可由此時間戳支持；第22至40位的票數仍以官方6月10日結果頁為日期依據。ORICON另報150名立候補者；官方4月11日公告的候選數為152，差異原因未在兩來源交代。名次與票數只記公開結果，票數不等於獨立投票者，也不延伸成成員或粉絲的私人感受。';
finalClaim.source_ids = [...new Set([...(finalClaim.source_ids ?? []), 'AKB15-S962'])];
finalClaim.verification_status = 'official_contemporaneous_full_top_40_result_table_and_same_day_media_crosscheck; April announcement and event-day candidate totals differ and remain unreconciled';
finalClaim.scope = 'One shared June 9 final-results topic. The result page lists 40 names, but five names do not yet map to a canonical member identity in this chronology ledger: 松井玲奈, 高柳明音, 大矢真那, 秦佐和子, 須田亜香里. ORICON published ranks 1–40 and ballot totals through rank 21 at 20:25 JST on June 9; the official June 10 result page supports ballot totals for ranks 22–40. Do not infer the reason for the 152-versus-150 report difference, unique voters, player voting, attendance or universal reactions.';

const prelimClaim = {
  id: 'AKB15-C956',
  claim: 'AKB48官方於2011-05-25公布「AKB48 22ndシングル 選抜総選挙」速報第1至40位及當日集計票數。速報只是一個日期限定的中途榜：大島優子以17,156票暫列第1，前田敦子以16,452票暫列第2；後續最終結果另於6月9日開票，兩者不可混用。票數不是獨立投票者或粉絲人數，也不證明任何玩家投票或到場。',
  source_ids: ['AKB15-S960'], event_date: '2011-05-25', known_since: '2011-05-25',
  date_precision: 'Official notice dated May 25, 2011 and explicitly labels the table as the May 25 tally.',
  verification_status: 'official_contemporaneous_complete_top_40_preliminary_result_snapshot',
  claim_type: '2011_THIRD_ELECTION_PRELIMINARY_TOP_40', module: 'HISTORICAL_ELECTION_SNAPSHOT_AND_DELAYED_RESULT',
  sensitivity: 'public election snapshot and ballot totals', rights_status: 'metadata_and_limited_factual_result_table_only',
  content_review_status: 'Keep the snapshot and final outcome as separate dated topics; do not infer individual votes, voter counts, member presence, or a player response.',
};
const countClaim = {
  id: 'AKB15-C957',
  claim: '候選人母數須保留發布時點差異：AKB48官方2011-04-11規則公告列152名（AKB48 70、SKE48 57、NMB48 25）；ORICON於6月9日開票報道列實際立候補者150名（AKB48 68、SKE48 57、NMB48 25）。兩份來源的日期和分類口徑不同，均未解釋差額兩人的身份或變動原因；不可自行推定退選、排除或錯誤。',
  source_ids: ['AKB15-S62','AKB15-S962'], event_date: '2011-04-11/2011-06-09', known_since: '2011-06-09T20:25:00+09:00',
  date_precision: 'The two source snapshots are dated April 11 and June 9; reason for the difference is unknown.',
  verification_status: 'two_dated_sources_confirm_different_candidate_totals_and_group_breakdowns_reason_unknown',
  claim_type: '2011_THIRD_ELECTION_CANDIDATE_COUNT_SNAPSHOT_DIFFERENCE', module: 'HISTORICAL_EVENT_SCOPE_AND_DATA_QUALITY',
  sensitivity: 'public group participant counts', rights_status: 'metadata_and_paraphrase_only',
  content_review_status: 'Do not resolve the discrepancy by inference or convert candidate counts into member attendance or voter population.',
};
const kamiClaim = {
  id: 'AKB15-C958',
  claim: '日刊スポーツ後年選舉檔案把前兩屆維持不變的上位七人描述為粉絲稱呼的「神7」，並稱2011年出現「新たな神7」。這是該媒體的後設敘述；不是官方名額制度、同期所有粉絲共同用語，亦不表示七位成員全部換新。',
  source_ids: ['AKB15-S963'], event_date: '2011-06-09', known_since: null,
  date_precision: 'The retrospective page identifies the 2011 result date; its own publication timestamp is unknown.',
  verification_status: 'retrospective_media_attribution_of_fan_term; contemporaneous_population_usage_unknown',
  claim_type: '2011_KAMI7_RETROSPECTIVE_MEDIA_FRAMING', module: 'FAN_VOCABULARY_AND_RETROSPECTIVE_MEMORY',
  sensitivity: 'public retrospective characterization', rights_status: 'metadata_and_paraphrase_only',
  content_review_status: 'Attribute the term to this later media framing; preserve player-specific or community-specific use as memory, not a universal fact.',
};
const newFanClaim = {
  id: 'AKB15-C959',
  claim: 'AKB48官方2011-06-10結果頁の公開文面は、前回の総選挙後にAKB48を知ったファンにとって今回が初めての選抜総選挙参加となった可能性に触れている。これは新規ファン向けの参加を公式文面が想定した記録であり、個人が投票資格を持つ、投票した、会場・中継を見た、または同じ感想を抱いた証拠ではない。',
  source_ids: ['AKB15-S60'], event_date: '2011-06-10', known_since: '2011-06-10',
  date_precision: 'The official result page is dated June 10, one day after the June 9 count.',
  verification_status: 'official_post_result_text_explicitly_addresses_post_previous_election_newcomers; individual participation_unknown',
  claim_type: '2011_POST_RESULT_MESSAGE_TO_NEWER_FANS', module: 'PLAYER_ENTRY_COHORT_AND_FIRST_ELECTION_MEMORY',
  sensitivity: 'public official message about fans', rights_status: 'metadata_and_paraphrase_only',
  content_review_status: 'Use as a possible path for a character who became interested after the 2010 election; do not force every new fan to vote or learn the result.',
};
claims.push(prelimClaim, countClaim, kamiClaim, newFanClaim);

const relayClaim = claims.find((row) => row.id === 'AKB15-C568');
if (!relayClaim) throw new Error('Existing H103 relay claim AKB15-C568 missing');
relayClaim.source_ids = [...new Set([...(relayClaim.source_ids ?? []), 'AKB15-S961'])];
relayClaim.verification_status = 'official_schedule_confirms_83_japan_screens_plus_hong_kong; BARKS_names_three_HK_venues_and_tentative_price; final_local_price_and_attendance_unknown';
relayClaim.scope = 'The official schedule names Japan 83 screens plus Hong Kong, while the BARKS pre-event notice names three MCL venues and a tentative HK$280 price. Do not infer final price, ticket access, language/subtitles, completion, sellout, or attendance.';

const prelimEvent = {
  id: preliminaryEventId, generation: null,
  group_relation: 'Officially published May 25 preliminary snapshot for the 22nd-single election; a dated mid-campaign table distinct from the June 9 final count.',
  member_ids: mappedPrelim.map(({ person }) => person.id), member_names_ja: mappedPrelim.map(({ name }) => name),
  event_date: '2011-05-25', known_since: '2011-05-25', kind: 'third_selection_election_preliminary_top_40_result_snapshot',
  source_ids: ['AKB15-S960'], claim_ids: ['AKB15-C956'],
  verification_status: 'official_contemporaneous_notice_lists_preliminary_ranks_1_to_40_and_ballot_totals_for_that_date',
  actual_attendance: 'not_inferred; a published ranking is not proof that a ranked member was physically present at the announcement or that a player watched it.',
  playability: 'research_only; a character may learn the snapshot through a supported live/news/friend route, miss it and later see the final count, compare the two tables, or have no interest. No vote, venue attendance or result is guaranteed.',
  related_event_ids: [finalEventId, 'akb-22nd-single-election-rules-announced-2011-04-11'],
  scope_note: `This official snapshot lists ranks 1–40 and ballots, not voters. Thirty-five names map to existing staged/discovery identities; five result names remain unlinked in the identity ledger: ${unresolvedPrelim.join('、')}。Do not create identities or infer their full cohort histories from this event alone. Preliminary ranks are not final ranks; candidate/vote totals do not imply any player purchased a CD or voted.`,
};
events.push(prelimEvent);

finalEvent.member_ids = mappedFinal.map(({ person }) => person.id);
finalEvent.member_names_ja = mappedFinal.map(({ name }) => name);
finalEvent.source_ids = [...new Set([...(finalEvent.source_ids ?? []), 'AKB15-S961','AKB15-S962','AKB15-S963'])];
finalEvent.claim_ids = [...new Set([...(finalEvent.claim_ids ?? []), 'AKB15-C72','AKB15-C565','AKB15-C568','AKB15-C569','AKB15-C957','AKB15-C958','AKB15-C959'])];
finalEvent.verification_status = 'official_contemporaneous_full_top_40_result_and_official_relay_schedule; same-day media count crosscheck; later fan-term characterization separately attributed';
finalEvent.actual_attendance = 'not_inferred; result tables, relay schedules and public remarks do not prove any named member or player physically attended a particular venue.';
finalEvent.playability = 'research_only; keep live arena, Hong Kong/Japan cinema, next-day report, later archive and no-contact routes distinct. The June 10 Hong Kong local vote is separate; no player ballot, venue, result or universal fan reaction is inferred.';
finalEvent.scope_note = `${finalEvent.scope_note} H186 adds the official full 1–40 final table, links 35 mapped identities while leaving five names unmapped (${unresolvedFinal.join('、')}), and preserves the unexplained April 152 versus June 150 candidate-count difference. ORICON published ranks 1–40 and ballot totals through rank 21 at 20:25 JST on June 9; official June 10 table dates ballot totals for ranks 22–40. A later Nikkansports archive calls the 2011 top seven a “new 神7”; attribute that retrospective label, do not present it as official or universal. The official result page also addresses fans who learned of AKB after the previous election as possible first-time participants; this does not imply every new fan qualified, voted, or watched.`;

function unique(values) { return [...new Set(values)]; }
function addPresence(person, date, sourceId, name) {
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: date,
    interval_type: 'official election-result snapshot publicly names this member and group affiliation; date-specific listing only, not proof of physical attendance or continuous membership',
    source_ids: [sourceId],
    verification_status: `AKB48 official ${date} election result snapshot names ${name}; no continuous membership interval or physical attendance inferred`,
    scope: 'This source supports one dated result/group-affiliation slice only; it does not establish exact accession/departure dates or activity on other dates.',
  };
  person.membership_intervals_verified = (person.membership_intervals_verified ?? []).filter((row) => !(row.activity_presence_at === date && (row.source_ids ?? []).includes(sourceId)));
  person.membership_intervals_verified.push(presence);
  person.membership_years_verified = unique([...(person.membership_years_verified ?? []), 2011]).sort((a,b) => a-b);
  person.source_ids = unique([...(person.source_ids ?? []), sourceId]);
  const label = toLabel(person);
  const path = person.cohort_memberships?.find((row) => row.cohort_label === label);
  if (path) {
    path.membership_intervals_verified = (path.membership_intervals_verified ?? []).filter((row) => !(row.activity_presence_at === date && (row.source_ids ?? []).includes(sourceId)));
    path.membership_intervals_verified.push(presence);
    path.membership_years_verified = unique([...(path.membership_years_verified ?? []), 2011]).sort((a,b) => a-b);
    path.source_ids = unique([...(path.source_ids ?? []), sourceId]);
    const prior = Array.isArray(path.verification_status) ? path.verification_status : typeof path.verification_status === 'string' ? [path.verification_status] : [];
    path.verification_status = unique([...prior, `${name} has a date-specific 2011 election-result/group-affiliation slice; continuity not inferred`]);
  }
  const note = `H186 official ${date} result snapshot supports a dated activity/group-affiliation slice only`;
  if (!(person.verification_status ?? '').includes(note)) person.verification_status = `${person.verification_status ?? ''}${person.verification_status ? '; ' : ''}${note}`;
}
function upsertMemberResult({ rowData, date, sourceId, claimId, eventId, kind, topic, snapshot }) {
  const [rank, name, votes] = rowData;
  const person = identityFor(name);
  if (!person) return false;
  const generation = generationFor(person);
  const existing = memberEvents.find((row) => row.member_id === person.id && row.topic_group === topic);
  const suffix = person.id.replace(/^akb-(?:person|candidate):/, '').replace(/[^\p{L}\p{N}-]+/gu, '-');
  const id = existing?.id ?? `akb15-member-h186-sousenkyo-${snapshot}-${suffix}`;
  // ORICON's contemporaneous 20:25 JST report carries ranks and ballots through rank 21;
  // for ranks 22–40, the directly accessed official table dated June 10 is the dated source.
  const knownSince = date === '2011-06-09' && rank <= 21 ? '2011-06-09T20:25:00+09:00' : date;
  const rowSourceIds = [...(existing?.source_ids ?? []), sourceId];
  if (date === '2011-06-09' && rank <= 21) rowSourceIds.push('AKB15-S962');
  const row = {
    id, generation, cohort: toLabel(person), member_id: person.id, member_name_ja: name,
    event_date: date, known_since: knownSince, kind, topic_group: topic,
    related_event_id: eventId, source_ids: unique(rowSourceIds),
    claim_ids: unique([...(existing?.claim_ids ?? []), claimId]),
    verification_status: 'Official election result table names the member, published rank and ballot total for this dated snapshot; ranking is not proof of venue attendance.',
    content_sensitivity: 'public election result and member metadata; no private reaction inferred',
    member_year_counted: true,
    research_target_tier: 'One source-backed shared election-snapshot topic; annual reference targets are non-mandatory.',
    participation_role: `${snapshot === 'preliminary' ? 'Preliminary' : 'Final'} published rank ${rank}; ${votes.toLocaleString('en-US')} ballot${votes === 1 ? '' : 's'} in the official table. This does not establish physical attendance or who cast the ballots.`,
    playability: 'research_only; player eligibility, vote, result awareness, news access, event attendance and reaction remain conditional or unknown',
    date_precision: date === '2011-06-09' && rank <= 21
      ? 'ORICON contemporaneous report published 2011-06-09 20:25 JST lists the rank and ballot total; the official full table followed on June 10.'
      : date === '2011-06-09'
        ? 'ORICON contemporaneous report published 2011-06-09 20:25 JST lists the rank but not this ballot total; the official full table dated June 10 supports both.'
        : `Official result table dated ${date}; this is a snapshot of the election tally, not a continuous member interval.`,
    scope_note: `Record one shared ${snapshot} election snapshot for this identified member. Do not count individual ballot values as voters, personal support, player spend, or private member-player feeling; the preliminary and final tables are two separate dates.`,
  };
  const index = memberEvents.findIndex((row) => row.id === id);
  if (index < 0) memberEvents.push(row); else memberEvents[index] = row;
  addPresence(person, date, sourceId, name);
  return index < 0;
}
let preliminaryRowsAdded = 0;
let finalRowsAdded = 0;
let finalRowsUpdated = 0;
for (const row of preliminary) if (upsertMemberResult({ rowData: row, date: '2011-05-25', sourceId: 'AKB15-S960', claimId: 'AKB15-C956', eventId: preliminaryEventId, kind: 'member_preliminary_election_rank_candidate', topic: '2011_22nd_single_senbatsu_preliminary_result_snapshot', snapshot: 'preliminary' })) preliminaryRowsAdded++;
for (const row of final) {
  const existing = identityFor(row[1]) && memberEvents.some((item) => item.member_id === identityFor(row[1]).id && item.topic_group === '2011_22nd_single_senbatsu_election_results');
  if (upsertMemberResult({ rowData: row, date: '2011-06-09', sourceId: 'AKB15-S60', claimId: 'AKB15-C72', eventId: finalEventId, kind: 'member_final_election_rank_candidate', topic: '2011_22nd_single_senbatsu_election_results', snapshot: 'final' })) finalRowsAdded++;
  else if (existing) finalRowsUpdated++;
}

const historyRow = {
  id: 'H186', subject: '2011年第3回選抜総選挙：速報から最終40位、香港中繼與「神7」回顧用語', year_range: '2011',
  claim_ids: ['AKB15-C956','AKB15-C957','AKB15-C958','AKB15-C959'], claim_source: `${pack}/claims.json`,
  research_status: 'Official AKB48 notices directly provide the May 25 preliminary top 40/ballots and the June 10 full final top 40/ballots, plus a planned 83-screen Japan relay and Hong Kong relay. Official April candidate count is 152, while a same-day ORICON report says 150 stood; the two-count difference is unexplained. Nikkansports later labels the 2011 top seven a new 神7; this is retrospective media language. The final official page explicitly addresses fans who became aware after the previous election as possible first-time participants. Existing H102 covers the attributed Maeda post-result statement and H103 covers Hong Kong local ballot/venue reports; no duplicate speech or local-vote event is added.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the May 25 preliminary table and June 9 final table as different dated snapshots; store only the official published ranks/ballots and never convert ballots to people. Keep voting-right channels, concert lottery, Japanese result, planned cinema relay and June 10 Hong Kong local ballot distinct. Preserve the official 152-at-announcement versus ORICON 150-on-count-day difference with reason unknown. Link 35 source-named identities in each result snapshot; leave five names unlinked in this member chronology rather than inventing IDs or cohorts. Treat 神7 as one retrospective media label, not an official quota or universal fan language. A character may become a fan after the prior election and experience this as a first one, but eligibility, votes, live/news access and reactions remain conditional. Existing H102 speech and H103 Hong Kong local path are reused, not duplicated. All material remains research-only pending runtime/save/replay implementation and playthrough.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S960','data/research/2026-10-25-akb-milestones/sources.json#AKB15-S961','data/research/2026-10-25-akb-milestones/sources.json#AKB15-S962','data/research/2026-10-25-akb-milestones/sources.json#AKB15-S963','data/research/2026-10-25-akb-milestones/claims.json#AKB15-C72', ...['AKB15-C956','AKB15-C957','AKB15-C958','AKB15-C959'].map((id) => `${pack}/claims.json#${id}`), `data/research/2026-10-25-akb-milestones/events.json#${preliminaryEventId}`, `data/research/2026-10-25-akb-milestones/events.json#${finalEventId}`],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: `Research-only. Adds ${preliminaryRowsAdded} preliminary and ${finalRowsAdded} final member snapshots, updates ${finalRowsUpdated} existing final rows, and date-limits 2011 activity evidence; no runtime, save, replay, voting or cinema test. Five names remain unresolved in the identity ledger per snapshot.`,
};
matrix.rows.push(historyRow);
matrix.rows.sort((a,b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);
write(`${pack}/member-discoveries.json`, discoveries);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({
  batch: 'H186', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length },
  added: { sources: 4, claims: 4, groupEvents: 1, preliminaryMemberRows: preliminaryRowsAdded, finalMemberRows: finalRowsAdded },
  updated: { finalMemberRows: finalRowsUpdated, existingFinalEvent: 1, existingH103RelayClaim: 1, existingFinalResultClaim: 1 },
  mappedIdentities: 35, unmappedPreliminaryNames: unresolvedPrelim, unmappedFinalNames: unresolvedFinal,
  matrix: matrix.counts,
}, null, 2));
