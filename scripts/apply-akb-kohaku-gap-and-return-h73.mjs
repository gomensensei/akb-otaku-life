import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S496',
    title: '日刊スポーツ同期報道：第59回紅白53組名單於2008-11-25公布',
    url: 'https://www.nikkansports.com/entertainment/news/f-et-tp0-20081125-433346.html',
    published_at: '2008-11-25T19:46:00+09:00',
    publication_date_status: 'The archived article displays 2008-11-25 19:46 JST and says the 53-act participant list had been decided that day.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_official_lineup_announcement_report',
    observed_via: 'The report dates the announcement of 53 acts for the 59th Kōhaku. It does not enumerate the complete roster in the retrieved article body; use the separately dated Mynavi list for the absence comparison. It gives no reason for any act’s omission.',
    content_sensitivity: 'contemporaneous_lineup_announcement; no_selection_reason_or_group_sentiment_inferred',
    claims: ['AKB15-C481'],
  },
  {
    id: 'AKB15-S497',
    title: 'マイナビニュース同期第59回紅白53組完整名單',
    url: 'https://news.mynavi.jp/article/20081126-a026/',
    published_at: '2008-11-26T17:01:00+09:00',
    publication_date_status: 'The page displays 2008-11-26 17:01; its article says NHK held the participant announcement press conference on Nov 25.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_complete_lineup_list',
    observed_via: 'The page gives a two-column Red/White list of all 53 acts announced for the 59th Kōhaku. AKB48 does not appear in that published list. This establishes absence from the published participant roster, not why the group was absent, what NHK privately decided, or what members/fans felt.',
    content_sensitivity: 'contemporaneous_complete_public_roster; absence_only; no_rejection_cause_or_consensus',
    claims: ['AKB15-C481'],
  },
  {
    id: 'AKB15-S498',
    title: 'ORICON同期報道：2009年第60回紅白出場名單及前田敦子公開留言',
    url: 'https://www.oricon.co.jp/news/70930/full/',
    published_at: '2009-11-23T15:40:00+09:00',
    publication_date_status: 'The article displays 2009-11-23 15:40 and says NHK announced the participant list that day.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_entertainment_press_announcement_and_attributed_member_comment',
    observed_via: 'ORICON lists AKB48 among the 50 acts and calls it a returning act; it reports 前田敦子’s issued comment welcoming the second Kōhaku appearance and thanking supporters. This is a public comment attributed by the outlet, not private dialogue or evidence of a uniform fan response.',
    content_sensitivity: 'contemporaneous_lineup; attributed_public_member_comment; paraphrase_only',
    claims: ['AKB15-C482', 'AKB15-C484'],
  },
  {
    id: 'AKB15-S499',
    title: 'AKB48官方網站：9期研究生高松恵理於2010元旦回述紅白演出',
    url: 'https://www.akb48.co.jp/news/detailpage/6181',
    published_at: '2010-01-01',
    publication_date_status: 'The official AKB48 page displays 2010.01.01. It is a New Year post authored as 9期研究生☆高松恵理; no time of day is displayed.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_group_site_member_authored_post',
    observed_via: 'The official page asks readers about AKB48’s 「RIVERサプライズ！紅白Remix」 and says research students also participated in 「涙サプライズ」. It confirms the group performance as recalled in a member-authored official post and identifies the post author as a 9期 research student; it does not name the complete performing cast or establish that every research student was on stage.',
    content_sensitivity: 'official_member_authored_public_post; group_performance_recollection; incomplete_cast',
    claims: ['AKB15-C483'],
  },
];

const claims = [
  {
    id: 'AKB15-C481',
    claim: '第59回NHK紅白歌合戦於2008-11-25公布53組名單；マイナビニュース翌日刊出完整兩組名單，其中沒有AKB48。此證明AKB48不在該屆公開出場名單，不提供未入選原因、NHK內部判斷、成員情緒或粉絲普遍反應。',
    source_ids: ['AKB15-S496', 'AKB15-S497'],
    event_date: '2008-11-25',
    known_since: '2008-11-25',
    date_precision: 'Nikkansports dates the announcement at 2008-11-25 19:46 JST; the complete list was published by Mynavi on 2008-11-26 17:01 JST.',
    verification_status: 'contemporaneous_press_dates_53_act_announcement; contemporaneous_complete_published_list_omits_AKB48; no_reason_or_reaction_verified',
    scope: 'A player may learn this only if their information path reaches the lineup; the absence is a roster fact, not a predetermined emotional response or a statement that the group was formally rejected.',
  },
  {
    id: 'AKB15-C482',
    claim: 'ORICON於2009-11-23報道第60回紅白公布50組名單，AKB48列於紅組並稱為再次出場的組合；記事稱這是AKB48第二次紅白出場。這是當日公布的未來節目名單，不單獨證明任何玩家看見公告或能接收當晚節目。',
    source_ids: ['AKB15-S498'],
    event_date: '2009-11-23',
    known_since: '2009-11-23',
    date_precision: 'ORICON page displays 2009-11-23 15:40 JST and attributes the announcement to NHK that day.',
    verification_status: 'dated_contemporaneous_press_reports_AKB48_in_second_appearance_lineup; player_exposure_not_verified',
    scope: 'Supports a return-to-lineup news encounter; 2007 familiarity is optional. A 2009 first-time player can discover AKB48 here without a forced古參 history.',
  },
  {
    id: 'AKB15-C483',
    claim: 'AKB48官方網站於2010-01-01刊出9期研究生高松恵理署名的新年網誌，回述2009年最後一天的紅白舞台，提到AKB48的《RIVERサプライズ！紅白Remix》並稱研究生亦參與《涙サプライズ》。這是演出後的官方成員網誌證據；沒有完整出演名單，也不能推論所有研究生逐一上台。',
    source_ids: ['AKB15-S499'],
    event_date: '2009-12-31',
    known_since: '2010-01-01',
    date_precision: 'The post identifies the performance as the last day of 2009 and is displayed as published 2010-01-01; no original time is shown.',
    verification_status: 'official_group_page_member_authored_post_confirms_group_performance_and_named_songs; complete_stage_cast_not_provided',
    scope: 'A later viewer might encounter a member-authored New Year message. It is not proof that the player watched live, that all research students performed, or that the listed media was accessible in every region.',
  },
  {
    id: 'AKB15-C484',
    claim: 'ORICON於2009-11-23把前田敦子對第二次紅白出場的公開留言歸因於本人，內容表達高興、感謝支持者及希望觀眾看見成長中的AKB48。這是媒體報道的公開發言，適合摘要歸因；不可改寫成她對玩家私下說話。',
    source_ids: ['AKB15-S498'],
    event_date: '2009-11-23',
    known_since: '2009-11-23',
    date_precision: 'Published in the 2009-11-23 15:40 JST report announcing the lineup.',
    verification_status: 'contemporaneous_press_attributes_issued_public_comment_to_Maeda_Atsuko; paraphrase_only',
    scope: 'Supports one named member-topic for the announcement year; do not infer private affection, all-member sentiment, or an individual player relationship.',
  },
];

const groupEvents = [
  {
    id: 'akb-2008-kohaku-absence-from-published-lineup', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2008-11-25', known_since: '2008-11-25', kind: 'akb48_absent_from_published_59th_kohaku_lineup',
    source_ids: ['AKB15-S496', 'AKB15-S497'], claim_ids: ['AKB15-C481'],
    verification_status: 'The dated complete contemporaneous 53-act list does not include AKB48. No omission reason or shared reaction is verified.',
    actual_attendance: 'not_applicable; this record concerns a published participant list, not an event the player attended.',
    playability: 'research_only; a player who encounters the list may react, ignore it, or remain unaware. No forced disappointment or fixed explanation.',
    scope_note: 'Do not label the group as privately rejected or invent a reason. Learning requires plausible access to the announcement; the player may not yet be an AKB48 fan.',
  },
  {
    id: 'akb-2009-kohaku-second-appearance-announcement', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-11-23', known_since: '2009-11-23', kind: 'akb48_named_in_60th_kohaku_lineup_for_second_appearance',
    source_ids: ['AKB15-S498'], claim_ids: ['AKB15-C482', 'AKB15-C484'],
    verification_status: 'Dated ORICON report says NHK announced 50 acts that day, lists AKB48 as a returning act and attributes a public comment to 前田敦子.',
    actual_attendance: 'not_applicable; an announcement about a future broadcast, not proof of player viewing.',
    playability: 'research_only; the encounter can reach a returning fan, a new fan, or nobody, subject to age, region, household media and daily schedule.',
    scope_note: '2007 prior knowledge is optional. A Japanese household’s NHK reception and available year-end time can shape live viewing; overseas broadcast/distribution access for this year is not established here.',
  },
  {
    id: 'akb-2009-kohaku-performance-confirmed-by-2010-member-post', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-12-31', known_since: '2010-01-01', kind: 'second_kohaku_performance_recalled_in_official_member_authored_post',
    source_ids: ['AKB15-S499'], claim_ids: ['AKB15-C483'],
    verification_status: 'Official AKB48 site post authored as 9期研究生☆高松恵理, published Jan 1, recalls the Dec 31 performance and names two AKB songs; complete performer list not given.',
    actual_attendance: 'not_applicable; public performance confirmation does not establish this player’s viewing or attendance.',
    playability: 'research_only; a player may watch if their location, household reception, age and schedule allow, hear about it later, or miss it.',
    scope_note: 'The post’s group phrasing does not establish that every research student was on stage. No overseas live-access assumption, mandatory viewing, purchase, or reaction is encoded.',
  },
];

const memberEvents = [{
  id: 'akb15-member-kohaku-2009-maeda-public-comment', generation: 1,
  member_id: 'akb-person:6df6b6046973', member_name_ja: '前田敦子',
  event_date: '2009-11-23', announcement_date: '2009-11-23', known_since: '2009-11-23',
  kind: 'public_member_comment_on_second_kohaku_appearance',
  topic_group: 'akb-2009-kohaku-return-and-maeda-public-comment',
  source_ids: ['AKB15-S498'],
  verification_status: 'Contemporaneous ORICON report attributes an issued public comment to 前田敦子; membership presence is date-specific and already supported by the same-year public election record; no continuous interval inferred from this item.',
  content_sensitivity: 'public_member_comment; paraphrase_only; no_private_player_dialogue',
  member_year_counted: true,
  playability: 'research_only; public media statement is not a personal message to the player',
  scope_note: 'Paraphrase: she expressed happiness about the second Kōhaku appearance, thanked supporters and hoped viewers would see AKB48’s growth. Do not treat this as private affection or a universal fan reaction.',
}];

write(`${pack}/sources.json`, upsert(read(`${pack}/sources.json`), sources));
write(`${pack}/claims.json`, upsert(read(`${pack}/claims.json`), claims));
write(`${pack}/events.json`, upsert(read(`${pack}/events.json`), groupEvents));
write(`${pack}/member-events.json`, upsert(read(`${pack}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H73',
  title: '2008紅白公開名單缺席與2009第二次出場',
  year_range: '2008–2010',
  claim_ids: ['AKB15-C481', 'AKB15-C482', 'AKB15-C483', 'AKB15-C484'],
  research_status: 'A contemporaneous complete 53-act 2008 list omits AKB48 but states no reason. ORICON dates the 2009 50-act announcement and names AKB48 as returning for a second appearance, with an attributed public comment from 前田敦子. An official AKB48 member-authored post dated 2010-01-01 recalls the Dec 31 performance and mentions 「RIVERサプライズ！紅白Remix」 and research students participating in 「涙サプライズ」; it does not provide a complete stage roster.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把2008-11-25公布名單中的缺席與「為何未出場」分開：只可說AKB48不在翌日刊出的完整53組名單，不能推原因、內部決策或共同情緒。2009-11-23只作出場名單公告與第二次出場消息；前田敦子公開留言須歸因ORICON報道。以2010-01-01官方成員網誌核2009-12-31實際演出回述與兩首歌，不補完整上台名單或推所有研究生都上台。玩家可於2008尚未入坑、略過名單、2009才接觸AKB，或從2007開始追蹤；日本家庭接收NHK、年末工作／校務／照顧安排及媒體可及性影響能否觀看，海外當晚播出渠道本批未查明。可即時看、稍後看到報道／網誌、錯過、無感或回想前一年空白；不強迫失望、購買、即時觀看或固定粉絲身份。所有遭遇仍research-only，未接runtime。',
  evidence: [
    `${pack}/sources.json#AKB15-S496`, `${pack}/sources.json#AKB15-S497`,
    `${pack}/sources.json#AKB15-S498`, `${pack}/sources.json#AKB15-S499`,
    'docs/research/akb-2008-kohaku-absence-and-2009-return.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds one source-supported 2009 前田敦子 public-comment topic and three group-level date records. It does not change or validate the optional 2007 broadcast runtime encounter.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'complete' && row.runtime_verified === true).length;
write(matrixPath, matrix);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const summary = read('output/r15-summary.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const memberRows = read(`${pack}/member-events.json`);
const countedRows = memberRows.filter((row) => row.member_year_counted === true);
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
summary.implementation.source_count = read(`${pack}/sources.json`).length;
summary.implementation.claim_count = read(`${pack}/claims.json`).length;
summary.implementation.early_group_event_research_rows = read(`${pack}/events.json`).length;
summary.implementation.early_member_event_candidates = memberRows.length;
summary.implementation.early_member_event_candidates_counted = countedRows.length;
summary.implementation.early_member_event_candidates_counted_before_2026 = countedRows.filter((row) => !row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.early_member_event_candidates_counted_in_2026 = countedRows.filter((row) => row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.history_matrix_rows = matrix.counts.rows;
summary.implementation.history_matrix_checks = matrix.counts.checks;
summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_gap = matrix.counts.gap;
summary.implementation.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_at_least_two_topics = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.member_years_through_2022 = through2022.length;
summary.implementation.member_years_through_2022_at_least_two_topics = through2022.filter((row) => row.counted_topic_count >= 2).length;
summary.implementation.member_years_through_2022_below_two_topics = through2022.filter((row) => row.counted_topic_count < 2).length;
summary.implementation.latest_batch = 'H73: 2008 published Kōhaku lineup absence and 2009 second appearance; dated press plus official member-authored performance retrospective; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.legacy_two_topic_comparison = {
  ...summary.member_year_coverage.legacy_two_topic_comparison,
  meets: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  below: coverage.counts.known_verified_member_year_records - coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  full_denominator: null,
  known_member_year_records: coverage.counts.known_verified_member_year_records,
  through_2022: {
    ...summary.member_year_coverage.legacy_two_topic_comparison.through_2022,
    meets: through2022.filter((row) => row.counted_topic_count >= 2).length,
    below: through2022.filter((row) => row.counted_topic_count < 2).length,
    full_denominator: null,
    known_member_year_records: through2022.length,
  },
};
Object.assign(summary.implementation, {
  research_batch_h72_sources_added: 5,
  research_batch_h72_claims_added: 4,
  research_batch_h72_group_events_added: 1,
  research_batch_h72_existing_group_events_enriched: 1,
  research_batch_h72_member_candidates_added: 2,
  research_batch_h73_sources_added: 4,
  research_batch_h73_claims_added: 4,
  research_batch_h73_group_events_added: 3,
  research_batch_h73_member_candidates_added: 1,
  research_batch_h73_counted_member_candidates_added: 1,
  research_batch_h73_runtime_changed: false,
});
write('output/r15-summary.json', summary);

console.log(JSON.stringify({
  h73: { sourcesAdded: sources.length, claimsAdded: claims.length, groupEventsAdded: groupEvents.length, memberEventsAdded: memberEvents.length },
  totals: { sources: summary.implementation.source_count, claims: summary.implementation.claim_count, groupEvents: summary.implementation.early_group_event_research_rows, memberCandidates: summary.implementation.early_member_event_candidates, counted: summary.implementation.early_member_event_candidates_counted },
  matrix: matrix.counts,
}, null, 2));
