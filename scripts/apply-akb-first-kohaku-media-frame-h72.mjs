import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S491',
    title: '日刊スポーツ同期記事：AKB48、中川翔子、リア・ディゾン紅白初出場與「アキバ枠」媒體 framing',
    url: 'https://www.nikkansports.com/entertainment/p-et-tp0-20071125-287476.html',
    published_at: '2007-11-25',
    publication_date_status: 'The archived article page displays 2007-11-25 08:26; it reports the prior-day selection news.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press',
    observed_via: 'The article reports AKB48, 中川翔子 and リア・ディゾン as first-time NHK Kōhaku participants and frames them as an 「アキバ枠」. Its wording says NHK appears to have selected them this way and that an Akiba-culture corner was under consideration. This is contemporaneous press framing and inference, not an official NHK segment label, confirmed final rundown, or evidence that every member or fan felt the same way.',
    content_sensitivity: 'contemporaneous_media_framing; tentative_report_not_official_program_taxonomy',
    claims: ['AKB15-C477'],
  },
  {
    id: 'AKB15-S492',
    title: '日刊スポーツ第58回紅白出場歌手一覧：AKB48首次出場與《会いたかった》',
    url: 'https://www.nikkansports.com/entertainment/kouhaku/2007/top-kouhaku.html',
    published_at: null,
    publication_date_status: 'The page states the 56 participating acts were decided on December 4, 2007; the original page publication timestamp is not displayed in the current archived page.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_programme_list',
    observed_via: 'The 2007 Kōhaku list identifies AKB48 as a first-time participant and lists 「会いたかった」. This is a contemporaneous newspaper-hosted programme list, not the original NHK broadcast recording or proof of a viewer’s access.',
    content_sensitivity: 'contemporaneous_programme_listing; broadcast_access_by_household_unknown',
    claims: ['AKB15-C478'],
  },
  {
    id: 'AKB15-S493',
    title: '日刊スポーツ2007-12-28紅白流程預告：三組歌手預定合演メドレー',
    url: 'https://www.nikkansports.com/entertainment/p-et-tp0-20071228-300654.html',
    published_at: '2007-12-28',
    publication_date_status: 'The archived article is dated 2007-12-28 and describes the announced order and planned staging.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_programme_preview',
    observed_via: 'The preview says AKB48, リア・ディゾン and 中川翔子 were planned as a three-act medley show. It establishes what the press preview said before broadcast, not that every planned detail aired exactly as described.',
    content_sensitivity: 'pre_broadcast_programme_preview; planned_not_verified_as_aired',
    claims: ['AKB15-C479'],
  },
  {
    id: 'AKB15-S494',
    title: '文春オンライン2025年紅白回顧：高橋みなみ與宮澤佐江對2007年初出場的不同回憶',
    url: 'https://bunshun.jp/articles/-/84906',
    published_at: '2025-12-31',
    publication_date_status: 'The article displays 2025-12-31. It retrospectively attributes Takahashi’s recollection to a 2011 book and Miyazawa’s to a 2015 magazine issue; those underlying publications were not directly retrieved in this batch.',
    retrieved_at: '2026-10-26',
    source_level: 'B_named_editorial_retrospective_citing_member_accounts',
    observed_via: 'The retrospective presents 高橋みなみ’s account of feeling that the group and its theater fans were flattened by the 「アキバ」 frame, alongside 宮澤佐江’s different recollection that members were excited to appear and she did not remember the members being upset by that framing. These are attributed retrospective memories, not a consensus, contemporaneous transcript, or evidence about all members or fans.',
    content_sensitivity: 'attributed_member_retrospections; underlying_2011_and_2015_sources_not_directly_reviewed; avoid_generalization',
    claims: ['AKB15-C480'],
  },
  {
    id: 'AKB15-S495',
    title: '日刊スポーツ同期正式名單報道：第58回紅白56組歌手於12月4日公布',
    url: 'https://www.nikkansports.com/entertainment/f-et-tp0-20071204-291339.html',
    published_at: '2007-12-04T19:27:00+09:00',
    publication_date_status: 'The archived Nikkansports article displays 2007-12-04 19:27 and reports the official announcement of 56 participating acts.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_official_lineup_announcement',
    observed_via: 'The report says NHK announced the 56 participating acts on Dec 4, including AKB48 among the first-time participants. It provides a firm public-availability date for the lineup announcement; the associated retained list separately names 「会いたかった」 as AKB48’s song.',
    content_sensitivity: 'contemporaneous_official_lineup_announcement_report; does_not_prove_household_viewing',
    claims: ['AKB15-C478'],
  },
];

const claims = [
  {
    id: 'AKB15-C477',
    claim: '日刊スポーツ於2007-11-25同期報道AKB48、中川翔子及リア・ディゾン將首次參加第58回NHK紅白，並以「アキバ枠」描述三組；內文使用「選んだようだ」等推測措辭，另稱相關主題企劃仍在檢討。這證明當時媒體使用該框架，不證明NHK正式以此命名節目分區、最終播出內容已確定，亦不支持「アニソン環節」說法。',
    source_ids: ['AKB15-S491'],
    event_date: '2007-11-25',
    known_since: '2007-11-25',
    date_precision: 'Contemporaneous article date. The reported selection occurred the previous day; no exact announcement time or player exposure is implied.',
    verification_status: 'contemporaneous_press_confirms_media_outlet_used_akiba_waku_frame; NHK_official_segment_label_and_anison_claim_not_verified',
    scope: 'Can inform a 2007 player-facing newspaper or entertainment-news encounter only where that outlet and exposure path are plausible; do not present the phrase as NHK’s official category.',
  },
  {
    id: 'AKB15-C478',
    claim: '日刊スポーツ保存的2007年第58回紅白出場歌手表列出AKB48為首次出場，曲目為《会いたかった》；記事說56組於12月4日確定。Sony Music官方媒體存檔亦回顧AKB48於2007-12-31首次參加。日期及曲目有同期名單與官方回顧支持；該年原始NHK影音、實際各戶收看及地方接收狀況未由此批證明。',
    source_ids: ['AKB15-S10', 'AKB15-S492', 'AKB15-S495'],
    event_date: '2007-12-31',
    known_since: '2007-12-04',
    date_precision: 'Nikkansports contemporaneous news dated Dec 4 19:27 reports the lineup announcement. A separate retained list names the song but has no visible original timestamp. Sony official archive retrospectively supports first participation on December 31.',
    verification_status: 'dated_contemporaneous_press_reports_official_lineup_announcement; contemporaneous_retained_list_names_first_participation_and_song; official_label_archive_confirms_first_appearance; broadcast_recording_not_reviewed',
    scope: 'Supports the group’s appearance date and listed song, not a particular fan’s live viewing, stage details, audience size, or individual member attendance.',
  },
  {
    id: 'AKB15-C479',
    claim: '日刊スポーツ於2007-12-28的紅白預告稱AKB48、リア・ディゾン及中川翔子會以三組合成一段メドレーショー。這是播出前對預定演出的報道；本批未取得NHK完整錄影或最終流程逐項核對，故不把預定形式提升為已驗證的完整播出內容。',
    source_ids: ['AKB15-S493'],
    event_date: '2007-12-28 preview of 2007-12-31 broadcast',
    known_since: '2007-12-28',
    date_precision: 'Preview is dated December 28 and refers to the December 31 programme.',
    verification_status: 'contemporaneous_preview_reports_planned_three_act_medley; exact_as_aired_run_of_show_not_independently_checked',
    scope: 'A player could encounter the preview if their media path reached it. Never write the preview as a guaranteed live attendance or fully verified broadcast sequence.',
  },
  {
    id: 'AKB15-C480',
    claim: '文春オンライン於2025-12-31回顧2007年紅白，將高橋みなみ對「アキバ」標籤感到受傷／不服氣的回憶，歸因於2011年出版物；同文亦引用宮澤佐江在2015年雜誌訪問中對團員當時興奮、自己不記得有人因「アキバ枠」而不滿的另一段回憶。本文沒有直接取得兩份底層出版物，也沒有推出所有成員具有同一感受。玩家只可自2025-12-31所見該回顧起獲得這個整理，不能倒填為2007年的已知資訊。',
    source_ids: ['AKB15-S494'],
    event_date: '2007-12-31',
    known_since: '2025-12-31',
    date_precision: 'The 2007 stage is the recalled event; the currently verified secondary article is dated 2025-12-31. It cites earlier publications that were not directly reviewed here.',
    verification_status: '2025_editorial_attributes_two_different_member_retrospections_to_2011_and_2015_sources; underlying_publications_not_directly_retrieved; not_member_consensus',
    scope: 'Supports a delayed retrospective encounter and two attributed perspectives only. It does not support fictional private dialogue, universal member sentiment, or a player’s automatic change of mind.',
  },
];

const groupEvents = [{
  id: 'akb-2025-first-kohaku-member-recollections-retrospective',
  generation: null, member_ids: [], member_names_ja: [], event_date: '2025-12-31', known_since: '2025-12-31',
  kind: 'later_editorial_revisits_first_kohaku_with_differing_member_recollections',
  source_ids: ['AKB15-S494'], claim_ids: ['AKB15-C480'],
  verification_status: '2025 secondary article presents separately attributed Takahashi and Miyazawa recollections; underlying 2011 and 2015 publications were not directly retrieved. Does not establish a universal member reaction.',
  actual_attendance: 'not_applicable; this is a later public retrospective, not the 2007 event or a player’s recorded viewing.',
  playability: 'research_only; a player may encounter the retrospective after 2025-12-31 if the relevant media path is available; whether they remember or revisit the 2007 broadcast is player-specific.',
  scope_note: 'Preserve the distinct attributed accounts and their public availability dates; do not backdate knowledge, invent a member-to-player reply, or imply that the retrospective reconciles everyone’s feelings.',
}];

const memberEvents = [
  {
    id: 'akb15-member-first-kohaku-2007-takahashi-retrospective', generation: 1,
    member_id: 'akb-person:b74d55ad9b06', member_name_ja: '高橋みなみ',
    event_date: '2007-12-31', announcement_date: null, known_since: '2025-12-31',
    kind: 'named_member_later_recollection_of_first_kohaku_media_framing',
    topic_group: '2007_first_kohaku_and_member_recollections',
    source_ids: ['AKB15-S494'],
    verification_status: '2025_secondary_article_attributes_this_recollection_to_a_2011_book; underlying_book_not_directly_retrieved; member and 2007 event identity corroborated at secondary-source level',
    content_sensitivity: 'public_member_retrospective; paraphrase_only; no_player_relationship',
    member_year_counted: true,
    playability: 'research_only; delayed public recollection is not knowledge available to the 2007 player',
    scope_note: 'Paraphrase only: the source says Takahashi later described feeling upset that the group and its theater fans were grouped under an Akiba image. Do not quote or dramatize her speaking to the player; do not generalize to all members.',
  },
  {
    id: 'akb15-member-first-kohaku-2007-miyazawa-retrospective', generation: 2,
    member_id: 'akb-person:6e30a19da54e', member_name_ja: '宮澤佐江',
    event_date: '2007-12-31', announcement_date: null, known_since: '2025-12-31',
    kind: 'named_member_later_recollection_of_first_kohaku_media_framing',
    topic_group: '2007_first_kohaku_and_member_recollections',
    source_ids: ['AKB15-S494'],
    verification_status: '2025_secondary article attributes this recollection to a 2015 magazine issue; underlying issue not directly retrieved; member and 2007 event identity corroborated at secondary-source level',
    content_sensitivity: 'public_member_retrospective; paraphrase_only; no_player_relationship',
    member_year_counted: true,
    playability: 'research_only; delayed public recollection is not knowledge available to the 2007 player',
    scope_note: 'Paraphrase only: the source reports that Miyazawa recalled excitement about the first appearance and did not remember members resenting the Akiba framing. This is her attributed memory, not proof everyone shared it.',
  },
];

const sourcePath = `${pack}/sources.json`;
const savedSources = upsert(read(sourcePath), sources);
const source1 = savedSources.find((row) => row.id === 'AKB15-S10');
if (source1) source1.claims = [...new Set([...(source1.claims ?? []), 'AKB15-C478'])];
write(sourcePath, savedSources);
write(`${pack}/claims.json`, upsert(read(`${pack}/claims.json`), claims));

const eventPath = `${pack}/events.json`;
const savedEvents = upsert(read(eventPath), groupEvents);
const firstKohaku = savedEvents.find((row) => row.id === 'akb-first-kohaku');
if (!firstKohaku) throw new Error('existing first-kohaku group event missing');
firstKohaku.source_ids = [...new Set([...(firstKohaku.source_ids ?? []), 'AKB15-S491', 'AKB15-S492', 'AKB15-S493'])];
firstKohaku.claim_ids = [...new Set([...(firstKohaku.claim_ids ?? []), 'AKB15-C477', 'AKB15-C478', 'AKB15-C479'])];
firstKohaku.verification_status = 'Sony Music official media archive retrospectively confirms the first appearance. Contemporary Nikkansports coverage labels the trio as an Akiba frame, while the Dec 28 programme preview describes a planned three-act medley; the "Akiba" label is press framing, and the planned details are not independently checked against a full broadcast recording.';
firstKohaku.scope_note = 'No supported claim that this was an anison segment. Preserve the distinction between Nov 25 tentative press framing, the Dec 4 participant/song list, the Dec 28 planned medley preview, the Dec 31 broadcast date, and later member recollections known through dated retrospectives.';
write(eventPath, savedEvents);
write(`${pack}/member-events.json`, upsert(read(`${pack}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H72',
  title: '2007年初登紅白：同期「アキバ枠」媒體框架、預定流程與後見成員回憶',
  year_range: '2007–2025',
  claim_ids: ['AKB15-C477', 'AKB15-C478', 'AKB15-C479', 'AKB15-C480'],
  research_status: 'Contemporaneous Nikkansports coverage on Nov 25 used 「アキバ枠」 with tentative language; a Dec 4 list names AKB48 as a first-time participant and lists 「会いたかった」; a Dec 28 preview describes a planned three-act medley but is not a verified as-aired recording. A 2025 retrospective attributes different memories to Takahashi Minami and Miyazawa Sae, citing 2011 and 2015 publications not directly retrieved here. The "anison segment" claim is unsupported by this evidence.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '分開2007年11月25日同期媒體推測性「アキバ枠」標籤、12月4日所列出場歌手／《会いたかった》、12月28日播前預告中的計劃メドレー、12月31日實際節目日期，以及2025年回顧整理出的兩種成員回憶。不得稱「アキバ枠」為NHK正式分區，不得寫成アニソン環節，不把播前計劃冒充完整錄影驗證；高橋みなみ與宮澤佐江的回憶各自歸因，不合併成全體成員看法。玩家可因學業、家庭、輪班、地區及電視可及性觀看、錯過、稍後看新聞或在2025年才重新理解；這些路徑尚未加入runtime。新增2名成員候選都計在其2007在籍年，知識日期保持2025-12-31；底層2011／2015出版物未直接取回。',
  evidence: [
    `${pack}/sources.json#AKB15-S491`,
    `${pack}/sources.json#AKB15-S492`,
    `${pack}/sources.json#AKB15-S493`,
    `${pack}/sources.json#AKB15-S494`,
    `${pack}/sources.json#AKB15-S495`,
    `${pack}/sources.json#AKB15-S10`,
    'docs/research/akb-2007-kohaku-media-frame-and-member-recollections.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds two source-supported 2007 member-topic candidates for 高橋みなみ and 宮澤佐江. It does not extend or test the existing optional 2007 broadcast runtime encounter.',
}]);
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'complete' && row.runtime_verified === true).length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sourcesAdded: sources.length, claimsAdded: claims.length, groupEventsAdded: 1, existingGroupEventEnriched: true, memberEventsAdded: memberEvents.length, matrixRows: matrix.rows.length, matrixCounts: matrix.counts }, null, 2));
