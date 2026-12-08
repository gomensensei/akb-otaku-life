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
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const ids = {
  sources: ['AKB15-S934', 'AKB15-S935', 'AKB15-S936', 'AKB15-S937', 'AKB15-S938', 'AKB15-S939', 'AKB15-S940'],
  claims: ['AKB15-C934', 'AKB15-C935', 'AKB15-C936', 'AKB15-C937'],
};
const eventIds = {
  announced: 'akb-2007-kohaku-first-selection-announcement',
  appearance: 'akb-2007-kohaku-first-broadcast-appearance',
  omitted: 'akb-2008-kohaku-not-listed',
  return: 'akb-2009-kohaku-return-selection',
};
const maeda = stagedMembers.find((member) => member.name_ja === '前田敦子');
if (!maeda || maeda.id !== 'akb-person:6df6b6046973' || maeda.cohort !== '1期') {
  throw new Error('Expected existing canonical 1期 identity for 前田敦子');
}
if (historyMatrix.rows.some((row) => row.id === 'H179')) throw new Error('H179 already exists; refusing to replace an existing research batch');
if (sources.some((row) => ids.sources.includes(row.id)) || claims.some((row) => ids.claims.includes(row.id))) {
  throw new Error('H179 source or claim IDs already exist; inspect before applying');
}

const sourceRows = [
  {
    id: ids.sources[0],
    title: 'Sony Music官方AKB48簡介：第58回NHK紅白歌合戦出場紀錄',
    url: 'https://www.sonymusic.co.jp/artist/Akb48/profile/',
    published_at: null,
    publication_date_status: 'Official retrospective artist profile; page does not show a publication date. Its roster description is explicitly as of 2008-01-20.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_retrospective_artist_profile_confirms_2007_kohaku_appearance',
    observed_via: 'The official Sony Music profile states that AKB48 appeared at the 58th NHK Kohaku Uta Gassen on 2007-12-31. The same page describes the team counts as of 2008-01-20; this batch does not use those counts as the 2007 performance roster or infer which members appeared.',
    content_sensitivity: 'public group-level event metadata; no individual performance roster inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no profile text, image, audio, or video mirrored',
    claims: [ids.claims[0], ids.claims[1]],
  },
  {
    id: ids.sources[1],
    title: '日刊スポーツ：第58回紅白歌合戦出場歌手の正式発表',
    url: 'https://www.nikkansports.com/entertainment/f-et-tp0-20071204-291339.html',
    published_at: '2007-12-04',
    publication_date_status: 'Contemporaneous report dated 2007-12-04 19:27, reporting the official NHK announcement that day.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_report_of_official_2007_kohaku_artist_announcement',
    observed_via: 'The report says NHK announced 56 acts for the 58th Kohaku and lists AKB48 among the first-time appearances. It quotes NHK describing a selection standard that considered communication/presentation as well as performance under the program theme. It does not provide a complete AKB48 performance roster or individual member access.',
    content_sensitivity: 'public group-level selection announcement; no player exposure or member attendance inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no full article or photograph mirrored',
    claims: [ids.claims[0]],
  },
  {
    id: ids.sources[2],
    title: '日刊スポーツ：AKB48、中川翔子及リア・ディゾンの「アキバ枠」初報',
    url: 'https://www.nikkansports.com/entertainment/p-et-tp0-20071125-287476.html',
    published_at: '2007-11-25',
    publication_date_status: 'Contemporaneous article published before NHK’s formal 2007-12-04 artist announcement; it reports the selection as already learned and describes an Akiba-themed plan.',
    retrieved_at: '2026-10-28',
    source_level: 'B_preannouncement_contemporaneous_media_framing_not_official_program_classification',
    observed_via: 'The article groups AKB48, 中川翔子 and リア・ディゾン under the press label “アキバ枠” and says an Akiba-culture segment was being considered. Because it predates the formal announcement, it is evidence of contemporary media framing, not an NHK-issued formal category or final running order.',
    content_sensitivity: 'contemporary public media framing; not generalized as consensus',
    rights_status: 'metadata_and_limited_paraphrase_only; no full article or photograph mirrored',
    claims: [ids.claims[1]],
  },
  {
    id: ids.sources[3],
    title: '日刊スポーツ：2007紅白曲順及び三組聯袂演出預告',
    url: 'https://www.nikkansports.com/entertainment/p-et-tp0-20071228-300654.html',
    published_at: '2007-12-28',
    publication_date_status: 'Contemporaneous report dated 2007-12-28 09:27; describes the planned running order announced on Dec 27.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_prebroadcast_running_order_and_joint_segment_report',
    observed_via: 'The report describes AKB48, リア・ディゾン and 中川翔子 as a three-act medley segment framed by the reporter as “アキバ系”. It is a pre-broadcast schedule report; it does not establish individual members’ completed stage attendance, a full group roster, or that the segment was an anime-song category.',
    content_sensitivity: 'public schedule and contemporary reporter framing; no individual attendance inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no full article or photograph mirrored',
    claims: [ids.claims[1]],
  },
  {
    id: ids.sources[4],
    title: '日刊スポーツ第58回紅白歌手・曲目アーカイブ',
    url: 'https://www.nikkansports.com/entertainment/kouhaku/2007/top-kouhaku.html',
    published_at: null,
    publication_date_status: 'Contemporaneous NHK-program coverage/archive page; the page view does not expose a reliable publication timestamp.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_program_artist_and_scheduled_song_listing',
    observed_via: 'The 58th Kohaku table lists AKB48 as a first appearance with “会いたかった”. It supports the listed/scheduled song, not individual performer identity or proof that every planned detail occurred as printed.',
    content_sensitivity: 'public song and group metadata; no member-by-member cast inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no full page content mirrored',
    claims: [ids.claims[1]],
  },
  {
    id: ids.sources[5],
    title: 'ORICON：第59回NHK紅白歌合戦完整曲順表',
    url: 'https://www.oricon.co.jp/news/61566/full/',
    published_at: '2008-12-26',
    publication_date_status: 'Contemporaneous ORICON article dated 2008-12-26, reproducing the announced complete 59th Kohaku song order.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_complete_final_program_song_order',
    observed_via: 'The article lists the red- and white-team program numbers and songs for the 59th Kohaku. AKB48 is absent from the complete lineup. This establishes no AKB48 appearance in the 2008 program; it does not establish NHK’s internal reasoning, a fan consensus, or how any individual player learned the news.',
    content_sensitivity: 'public program roster; no audience response inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no full article or images mirrored',
    claims: [ids.claims[2]],
  },
  {
    id: ids.sources[6],
    title: 'ORICON：2009年第60回NHK紅白出場者及前田敦子公開回應',
    url: 'https://www.oricon.co.jp/news/70930/full/',
    published_at: '2009-11-23',
    publication_date_status: 'Contemporaneous ORICON report dated 2009-11-23 15:40, on the official line-up announcement.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_return_selection_announcement_and_attributed_member_comment',
    observed_via: 'The article lists AKB48 for its second Kohaku appearance after the 2008 gap and reports a public comment attributed to 前田敦子, expressing happiness about returning and asking viewers to see the group’s growth. The article is dated to the selection announcement; it does not itself prove the Dec 31 broadcast was viewed by a player, that Maeda attended the press conference, or what song was performed.',
    content_sensitivity: 'attributed public comment by a named member; no private feelings or fan consensus inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; quote paraphrased, no article or image mirrored',
    claims: [ids.claims[3]],
  },
];

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'AKB48列入第58回NHK紅白歌合戦初出場名單的正式發表日為2007-12-04，並於該年12月31日首次出場；Sony Music官方回顧確認12月31日實際出場。新聞所載節目時段屬整體預定播出時間，並不證明每名成員或玩家能收看、留到節目結束或有空參與。',
    source_ids: [ids.sources[0], ids.sources[1]],
    event_date: '2007-12-04/2007-12-31',
    known_since: '2007-12-04',
    date_precision: 'The official artist announcement was reported on Dec 4; the official retrospective profile identifies the actual group appearance date as Dec 31.',
    verification_status: 'verified_contemporaneous_announcement_and_official_retrospective_group_appearance',
    claim_type: 'AKB48_FIRST_KOUHAKU_SELECTION_AND_APPEARANCE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Group-level entry only; exact member roster, individual broadcast access, viewer reactions and player attendance remain unknown.',
  },
  {
    id: ids.claims[1],
    claim: '2007年12月27日公布的紅白曲順，被日刊スポーツ描述為AKB48、リア・ディゾン與中川翔子三組連續的「アキバ系」聯袂medley；日刊的節目表另把AKB48列為初出場並指定「会いたかった」。這支持當時媒體所見的共同段落，不等同NHK正式設立的「動漫歌曲環節」；現有資料也沒有列出AKB48完整實際出演名單。',
    source_ids: [ids.sources[2], ids.sources[3], ids.sources[4]],
    event_date: '2007-12-27/2007-12-31',
    known_since: '2007-12-27',
    date_precision: 'Dec 28 newspaper report describes the Dec 27 schedule announcement; the table lists the scheduled song for the Dec 31 program.',
    verification_status: 'verified_contemporaneous_press_framing_and_scheduled_song; no_official_anime_segment_label_or_full_cast',
    claim_type: 'KOUHAKU_2007_AKIBA_FRAME_AND_SCHEDULED_AK48_SONG',
    module: 'PUBLIC_MEDIA_FRAMING_AND_GROUP_WORK',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: '“アキバ系” is attributed to period media; do not rewrite as NHK’s formal genre classification or an anime-song-only segment.',
  },
  {
    id: ids.claims[2],
    claim: 'ORICON於2008-12-26刊出的第59回NHK紅白完整曲順表沒有AKB48；因此AKB48沒有參加該年節目。來源支持結果，不支持NHK內部選考理由、成員或粉絲共同失望、以及任何玩家當時已關注AKB48。',
    source_ids: [ids.sources[5]],
    event_date: '2008-12-26/2008-12-31',
    known_since: '2008-12-26',
    date_precision: 'The complete announced running order was published Dec 26 for the Dec 31 program; the source is used to establish absence from that final program list.',
    verification_status: 'verified_contemporaneous_complete_lineup_omits_akb48; selection_motive_unknown',
    claim_type: 'KOUHAKU_2008_AKB48_NOT_IN_FINAL_LINEUP',
    module: 'GROUP_EVENTS_AND_NON_SELECTION',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Non-selection is a group-level program fact; individual emotions and subsequent causal effects are not facts.',
  },
  {
    id: ids.claims[3],
    claim: 'ORICON於2009-11-23報道AKB48再列第60回NHK紅白出場名單，並將其列作第2次出場；文章轉述前田敦子希望觀眾看到團體的成長。這是出場名單公布當日的公開說法，不證明前田敦子出席記者會，也不確認12月31日玩家收看或舞台曲目。',
    source_ids: [ids.sources[6]],
    event_date: '2009-11-23',
    known_since: '2009-11-23',
    date_precision: 'Contemporaneous report and selection announcement dated Nov 23; this row is the public announcement/comment, not the later broadcast itself.',
    verification_status: 'verified_contemporaneous_return_selection_and_attributed_public_member_comment',
    claim_type: 'KOUHAKU_2009_SECOND_APPEARANCE_ANNOUNCEMENT_AND_MAEDA_COMMENT',
    module: 'GROUP_EVENTS_AND_PUBLIC_MEMBER_STATEMENTS',
    sensitivity: 'public_member_statement',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Paraphrase the attributed public remark; do not infer a private relationship, universal fan response, or physical press-conference presence.',
  },
];

const groupEventRows = [
  {
    id: eventIds.announced,
    generation: null,
    playability: 'research_only',
    group_relation: 'AKB48首次獲選出演NHK紅白的消息在2007年12月4日公布，年末安排亦使劇場熟客、一般電視觀眾及尚未接觸AKB的人有不同可能入口。選擇是否留意節目取決於當時資訊、家庭電視、年齡、工作／學校與可用媒體，不是團體事實的改變。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2007-12-04', known_since: '2007-12-04', kind: 'first_kohaku_selection_announcement',
    source_ids: [ids.sources[1]], claim_ids: [ids.claims[0]],
    verification_status: 'Contemporaneous report records the formal announcement date and first-time selection; the complete live member roster is not established.',
    actual_attendance: 'This is a selection announcement, not proof of a live performance, an individual member’s stage presence, or a player’s exposure.',
    scope_note: 'The announcement makes an event possible to encounter; it is not universal news exposure. Do not assign all 2007 AKB members to the broadcast without a sourced cast.',
    related_event_ids: [eventIds.appearance],
  },
  {
    id: eventIds.appearance,
    generation: null,
    playability: 'research_only',
    group_relation: '2007年12月31日AKB48首次出場紅白。節目表列「会いたかった」，同時期報道描述與リア・ディゾン、中川翔子相鄰的「アキバ系」三組medley段落。玩家可有家庭電視的年末記憶、只聽到歌曲、因夜班／作業錯過，或當時完全不知道這個團體；日後看片段是回顧，不是當年親歷。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2007-12-31', known_since: '2007-12-04', kind: 'first_nhk_kohaku_group_appearance',
    source_ids: [ids.sources[0], ids.sources[2], ids.sources[3], ids.sources[4]], claim_ids: [ids.claims[0], ids.claims[1]],
    verification_status: 'Official retrospective confirms the group appeared; contemporary reports describe the planned segment and listed song. Exact individual AKB48 cast remains unknown in this batch.',
    actual_attendance: 'The group appearance is confirmed at group level. The pre-broadcast segment report and artist listing do not establish the complete actual stage roster or any player’s viewing.',
    scope_note: 'Contemporary media called the joint segment “アキバ系”; do not label the whole segment an anime-song program. Japan broadcast schedule does not establish overseas carriage or any player’s access.',
    related_event_ids: [eventIds.announced, eventIds.omitted],
  },
  {
    id: eventIds.omitted,
    generation: null,
    playability: 'research_only',
    group_relation: '2008年末の第59回紅白最終曲順にAKB48は載っていない。既に追っていたプレイヤーなら新聞や友人から気づくこともあるが、落選を知らない、深く気にしない、別の興味へ進む分岐も成立する。2008年の不選出理由とファン全体の反応は分からない。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2008-12-26', known_since: '2008-12-26', kind: 'group_not_listed_in_final_kohaku_lineup',
    source_ids: [ids.sources[5]], claim_ids: [ids.claims[2]],
    verification_status: 'Contemporaneous complete program order establishes no AKB48 slot in the 2008 show; selection reasoning remains unknown.',
    actual_attendance: 'AKB48 did not appear in the 2008 final program lineup. No member-specific emotion, player awareness, or fan consensus is asserted.',
    scope_note: 'Treat this as a possible news encounter, not a mandatory setback or a causal explanation of later growth. A player who did not know AKB48 cannot have a personal 2008 disappointment.',
    related_event_ids: [eventIds.appearance, eventIds.return],
  },
  {
    id: eventIds.return,
    generation: null,
    playability: 'research_only',
    group_relation: '2009年11月23日的出場者名單把AKB48列為第2次紅白出演。這個公布點可讓已入坑者留意回歸、讓新飯只由新聞初識、讓忙碌的人稍後才補看，亦可完全略過。前田敦子的公開回應是她個人的媒體引述，不能代替每位成員或粉絲的感受。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2009-11-23', known_since: '2009-11-23', kind: 'second_kohaku_selection_announcement_after_one_year_gap',
    source_ids: [ids.sources[6]], claim_ids: [ids.claims[3]],
    verification_status: 'Contemporaneous selection announcement identifies the return as AKB48’s second appearance and reports one attributed public member comment; broadcast viewing remains unverified.',
    actual_attendance: 'This is the announcement event. The article names AKB48 in the 2009 lineup and reports Maeda’s comment but does not establish her physical presence at the press conference or player attendance on Dec 31.',
    scope_note: 'Do not infer that 2008 absence caused 2009 success; keep the dates linked as a timeline and let player memory/interpretation vary. The scheduled program and final song are outside this announcement claim.',
    related_event_ids: [eventIds.omitted, eventIds.appearance],
  },
];

const memberRow = {
  id: `akb15-member-h179-maeda-2009-kohaku-comment-${maeda.id.split(':')[1]}`,
  generation: null,
  cohort: maeda.cohort,
  member_id: maeda.id,
  member_name_ja: maeda.name_ja,
  event_date: '2009-11-23',
  known_since: '2009-11-23',
  kind: 'public_media_comment_on_group_kohaku_selection',
  topic_group: 'maeda_2009_kohaku_return_selection_public_comment',
  related_event_id: eventIds.return,
  source_ids: [ids.sources[6]],
  claim_ids: [ids.claims[3]],
  verification_status: 'Contemporaneous ORICON report attributes a public return-selection comment to 前田敦子; no physical press-conference attendance is inferred.',
  content_sensitivity: 'public_member_statement; no private response or fan consensus inferred',
  member_year_counted: true,
  research_target_tier: 'One attributable public statement within the shared group return topic; not an individual scene requirement or invented reaction.',
  participation_role: 'The report quotes a public comment about the announced 2009 return and the group’s growth; it does not establish physical presence at the announcement venue.',
  playability: 'research_only; exposure requires the player to encounter the announcement/report; no real member-to-player dialogue or private affection inferred',
  date_precision: 'Publication and lineup-announcement date; no actual event/press-conference attendance asserted.',
  scope_note: 'One canonical 1期 identity. The statement is her attributed public comment, not the view of every member or fan; existing dated membership interval covers 2009.',
};

function upsert(rows, row, key, label) {
  const matches = rows.map((item, index) => ({ item, index })).filter(({ item }) => item[key] === row[key]);
  if (matches.length > 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
  if (!matches.length) rows.push(row);
  else rows[matches[0].index] = row;
}

for (const row of sourceRows) upsert(sources, row, 'id', 'source');
for (const row of claimRows) upsert(claims, row, 'id', 'claim');
for (const row of groupEventRows) upsert(events, row, 'id', 'group event');
upsert(memberEvents, memberRow, 'id', 'member event');

const matrixRow = {
  id: 'H179',
  subject: '2007首次登上紅白、2008未列名及2009再度獲選：AKB48的年末媒體弧',
  year_range: '2007–2009',
  claim_ids: ids.claims,
  claim_source: `${pack}/claims.json`,
  research_status: 'Contemporaneous reporting and official retrospective establish the 2007 first appearance, the press-described joint “アキバ系” segment and listed song, AKB48’s absence from the complete 2008 program order, and the 2009 second-selection announcement with one attributed 前田敦子 public comment. The 2008 selection rationale, full 2007 cast, player exposure, and audience consensus remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep 2007 selection announcement (Dec 4), broadcast appearance (Dec 31), 2008 final-lineup omission (Dec 26 publication), and 2009 return-selection announcement (Nov 23) as distinct dated events. Attribute “アキバ系” to contemporaneous press; do not label the joint segment an NHK anime-song category. Keep scheduled song/segment separate from complete actual member roster. Permit: family TV with limited bedtime; homework or shift-work conflict; hearing only the song; no interest or no awareness; domestic access dependent on actual local channels; overseas access only when the fictional person’s source/rights path supports it; later archive/report discovery as retrospective memory, not past attendance. The 2008 omission may be noticed or never known; do not impose disappointment or use it as a causal explanation for 2009. The 2009 Maeda comment is attributed public speech and must not become invented dialogue, universal sentiment, or proof of press-conference attendance. No spending, vote, member affection or fixed fan-conversion reward. All authored branches are research-only until connected to runtime/save/replay and actually played.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...groupEventRows.map((row) => `${pack}/events.json#${row.id}`),
    `${pack}/member-events.json#${memberRow.id}`,
    'docs/research/akb-2007-2009-kohaku-return-arc-h179.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Sourced history and original player-life design only. No runtime, save, replay, broadcast-access model, or player branch is implemented or played through; full 1–22 cohort/year denominator remains unknown.',
};
upsert(historyMatrix.rows, matrixRow, 'id', 'history matrix row');
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.id !== 'H19').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', historyMatrix);

console.log(JSON.stringify({
  batch: 'H179',
  addedSources: sourceRows.length,
  addedClaims: claimRows.length,
  addedGroupEvents: groupEventRows.length,
  addedMemberEventCandidates: 1,
  totalSources: sources.length,
  totalClaims: claims.length,
  totalGroupEvents: events.length,
  totalMemberEventCandidates: memberEvents.length,
  historyMatrixRows: historyMatrix.counts.rows,
  historyMatrixChecks: historyMatrix.counts.checks,
}, null, 2));
