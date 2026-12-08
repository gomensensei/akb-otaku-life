import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  memberEvents: `${base}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2008-entama-store-clerks-and-oogoe-udx-live-h386.md',
};
const tracked = Object.values(paths).filter((file) => file !== paths.report);
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const backupDir = resolve(root, 'output/r15/backups/H386-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of tracked) {
  const source = resolve(root, file), backup = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(source), `Required H386 input missing: ${file}`);
  if (!existsSync(backup)) copyFileSync(source, backup);
}

const sources = JSON.parse(read(paths.sources));
const claims = JSON.parse(read(paths.claims));
const events = JSON.parse(read(paths.events));
const memberEvents = JSON.parse(read(paths.memberEvents));
const coverage = JSON.parse(read(paths.coverage));
const roster = JSON.parse(read(paths.roster));
const matrix = JSON.parse(read(paths.matrix));
const summary = JSON.parse(read(paths.summary));
let validator = read(paths.validator);
need(summary.latest_research_batch === 'H385' && sources.length === 1521 && claims.length === 1552
  && events.length === 1144 && memberEvents.length === 4154 && matrix.counts.rows === 373
  && matrix.counts.checks === 372 && matrix.counts.gap === 355
  && coverage.counts.unique_member_identity_records === 421
  && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2697,
  'Expected finalized H385 baseline before H386.');
need(!matrix.rows.some((row) => row.id === 'H386'), 'H386 matrix row already exists.');

const sourceIds = ['AKB15-S1524', 'AKB15-S1525', 'AKB15-S1526', 'AKB15-S1527'];
const claimIds = ['AKB15-C1553', 'AKB15-C1554', 'AKB15-C1555', 'AKB15-C1556', 'AKB15-C1557'];
const eventIds = ['akb-2008-entama-one-day-store-clerks', 'akb-2008-entama-oogoe-diamond-udx-live'];
need(!sourceIds.some((id) => sources.some((row) => row.id === id))
  && !claimIds.some((id) => claims.some((row) => row.id === id))
  && !eventIds.some((id) => events.some((row) => row.id === id)), 'An H386 identifier already exists.');
const sourceUrls = [
  'https://ascii.jp/elem/000/000/181/181246/',
  'https://note.com/akb48_party/n/n7e2a31fb172d',
  'https://note.com/akb48_party/n/n643f6736c859',
  'https://tubokura.hatenablog.com/archive/category/AKB48',
];
need(!sourceUrls.some((url) => sources.some((row) => row.url === url)), 'An H386 source URL already exists; inspect for reuse.');

const sourceRows = [
  {
    id: sourceIds[0], title: 'ASCII.jp：秋葉原エンタまつり2008與AKB48「大声ダイヤモンド」UDX特別現場表',
    url: sourceUrls[0], published_at: '2008-10-18T20:23:00',
    publication_date_status: 'The contemporary article is timestamped 2008-10-18 20:23 JST.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_technology_press_live_schedule',
    observed_via: 'Directly opened the complete ASCII.jp article. It says the Akihabara Enta Festival runs October 18–26 and lists an AKB48 「大声ダイヤモンド」 Special Live at UDX on October 25, 16:00–17:00. The article does not give the October 18 shop activity roster, lottery rules, or actual stage attendance.',
    content_sensitivity: 'contemporaneous_public_event_schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[2]], retrieval_status: 'directly_opened_contemporaneous_schedule_article',
  },
  {
    id: sourceIds[1], title: 'AKB48『放課後は、いつもPARTY☆』：2008-10-18「甘い股関節」イベ＆エンタまつり個人現場記錄',
    url: sourceUrls[1], published_at: '2008-10-18T21:02:34',
    publication_date_status: 'The Note migration page was published 2025-09-11; its body preserves the original Ameba post timestamp 2008-10-18 21:02:34 JST.', retrieved_at: '2026-11-16',
    source_level: 'C_single_fan_first_person_contemporaneous_account_migrated_to_note',
    observed_via: 'Directly opened the Note migration page and read the preserved original post. The author says an AKB official blog notice appeared the prior evening, describes the 14:00–15:00 store activity, the shops visited, named aliases and their own purchases/route. The official notice itself was not retrieved. The account belongs to one person; attached comments show differing opinions and are not a measured crowd/safety record.',
    content_sensitivity: 'single_attributed_fan_experience_and_comment_thread', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1], claimIds[4]], retrieval_status: 'directly_opened_note_migration_with_original_2008_timestamp',
  },
  {
    id: sourceIds[2], title: 'AKB48『放課後は、いつもPARTY☆』：2008-10-25秋葉原エンタまつりUDX現場記錄',
    url: sourceUrls[2], published_at: '2008-10-26T10:37:14',
    publication_date_status: 'The Note migration page was published 2025-09-11; its body preserves the original Ameba post timestamp 2008-10-26 10:37:14 JST and describes the preceding day’s stage.', retrieved_at: '2026-11-16',
    source_level: 'C_single_fan_first_person_attendee_account_migrated_to_note',
    observed_via: 'Directly opened the Note migration page and read the preserved original post. The author describes entering the scheduled UDX audience area, seeing Team K, reports a five-song sequence, describes the 「大声ダイヤモンド」 performers by team and full names, and recounts the earlier one-day shopkeeper activity during MC. This is the same author as S1525, not an independent witness; the named song segment is not a complete live cast or official as-run record.',
    content_sensitivity: 'single_attributed_live_attendance_and_partial_named_performer_record', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[3]], retrieval_status: 'directly_opened_note_migration_with_original_2008_timestamp',
  },
  {
    id: sourceIds[3], title: 'tubokura’s essentials：AKB48×秋葉原エンタまつり presents「AKB48メンバーを探せ!! in 秋葉原」索引',
    url: sourceUrls[3], published_at: '2008-10-17',
    publication_date_status: 'Search result identifies a 2008-10-17 archive entry; direct page retrieval returned cache miss.', retrieved_at: '2026-11-16',
    source_level: 'D_fan_event_calendar_search_index_excerpt',
    observed_via: 'A search-index excerpt shows the event title, October 18 14:00–15:00, participating-shop wording, and example tasks such as calling customers, handing over goods or distributing draw tickets. Directly opening the archive returned cache miss. It is an event-calendar index, not the organizer’s announcement; details are retained only as an attributed discovery aid.',
    content_sensitivity: 'secondary_fan_calendar_excerpt_not_organizer_notice', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0]], retrieval_status: 'search_index_excerpt_only_direct_open_cache_miss',
  },
];

const claimRows = [
  {
    id: claimIds[0], claim: '2008年10月17日的同好活動索引把翌日的店舖企劃標為「AKB48メンバーを探せ!! in 秋葉原」，列14:00–15:00及店舖一日店員／呼び込み、商品交付或抽選券派發等例子；一名參與者於10月18日原始網誌亦寫成員在店內工作、時間為14至15時。活動名稱與任務細節來自未能直讀的同好索引，官方原公告尚未找到。',
    source_ids: [sourceIds[1], sourceIds[3]], event_date: '2008-10-18', known_since: '2008-10-17',
    date_precision: 'The fan index is dated 2008-10-17; the firsthand report’s preserved original post is timestamped 2008-10-18 21:02:34 and describes 14:00–15:00 that day.',
    verification_status: 'direct_single_fan_attendee_account_plus_search_index_only_event_title_and_task_examples;_organizer_notice_not_retrieved',
    valid_from: '2008-10-18', valid_to: '2008-10-18', claim_type: 'AKIHABARA_ENTA_FESTIVAL_ONE_DAY_STORE_ACTIVITY',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_group_activity_with_single_fan_witness',
    rights_status: 'limited_attributed_factual_paraphrase_only',
    scope: 'The direct witness’s store route and raw aliases are partial; the event calendar is index-only. Do not infer full shop list, complete participant cast, official terms, shopping minimum, access guarantee, or all-store completion.',
    content_review_status: 'Use only as one attributed short-notice local event. Keep official notice and full roster unknown; preserve ambiguous aliases without mapping them to canonical identities.',
  },
  {
    id: claimIds[1], claim: '一名粉絲在保存原始時間戳的2008-10-18網誌中描述自己先到7-Eleven，再到藥局，並提及店內成員的暱稱／簡稱「萌乃」「莉乃」「ゴン」「有華」「なっつみぃ」及現場動線；作者稱成員約14:00–15:00擔任店員。這只保存個人觀察與原文稱呼，並非完整店舖／演出名單。',
    source_ids: [sourceIds[1]], event_date: '2008-10-18', known_since: '2008-10-18',
    date_precision: 'The original post timestamp is preserved as 2008-10-18 21:02:34 JST; the author dates the observed activity to 14:00–15:00.',
    verification_status: 'directly_read_migrated_contemporaneous_single_fan_first_person_account;_same_author_later_recounts_activity;_partial_aliases_only',
    valid_from: '2008-10-18', valid_to: '2008-10-18', claim_type: 'SINGLE_WITNESS_STORE_ROUTE_AND_PARTIAL_MEMBER_ALIASES',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_member_work_and_attributed_fan_route',
    rights_status: 'limited_attributed_factual_paraphrase_only',
    scope: 'The Note page is a 2025 migration preserving a 2008 post. The official prior-evening notice is not present. Names are reproduced only as the author wrote them; this claim does not establish the whole cast or map every alias to an identity.',
    content_review_status: 'Keep the member list partial and raw. Do not turn a reported purchase threshold or repeated shop visits into a verified official lottery mechanism.',
  },
  {
    id: claimIds[2], claim: 'ASCII.jp於2008-10-18 20:23刊出的當日活動報道，把AKB48「大声ダイヤモンド」発売記念 Special Live@UDX排在2008-10-25 16:00–17:00，場地寫為秋葉原UDX 2F AKIBA_SQUARE。這是同期的預定表，不單獨證明實際開演或完整演出名單。',
    source_ids: [sourceIds[0]], event_date: '2008-10-25', known_since: '2008-10-18',
    date_precision: 'Dated contemporaneous article lists the planned event on October 25, 16:00–17:00.',
    verification_status: 'direct_contemporaneous_press_schedule;_planned_time_not_as_run_record',
    valid_from: '2008-10-25', valid_to: '2008-10-25', claim_type: 'CONTEMPORANEOUS_RELEASE_LIVE_SCHEDULE',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_event_schedule',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The article is a schedule notice. It does not give ticket application rules, applicant totals, lottery odds, completed attendance or the complete stage cast.',
    content_review_status: 'Use the advertised 16:00–17:00 window as a dated opportunity, not a guarantee of admission or proof of actual event completion without the separate attendee account.',
  },
  {
    id: claimIds[3], claim: '同一位作者在保存原始時間戳的2008-10-26網誌中回報前一日到場，描述約15:50開始按抽選券號碼引導觀眾、Team K登台，並記錄五首歌的次序；在「大声ダイヤモンド」段落，作者明列Team A五人、Team K的大島優子及Team B三人，共九名表演者。這是單一目擊者記錄的該歌曲段落，不是全場完整名單。',
    source_ids: [sourceIds[2], sourceIds[0]], event_date: '2008-10-25', known_since: '2008-10-26',
    date_precision: 'The migrated post preserves the original 2008-10-26 10:37:14 timestamp and describes the preceding day; ASCII had separately advertised the same event for October 25.',
    verification_status: 'directly_read_single_attendee_report_for_scheduled_live;_named_song_segment_not_official_complete_cast;_same_author_as_store_account',
    valid_from: '2008-10-25', valid_to: '2008-10-25', claim_type: 'SINGLE_ATTENDEE_REPORT_WITH_NAMED_SENBATSU_SONG_SEGMENT',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_performance_and_partial_named_member_work',
    rights_status: 'limited_attributed_factual_paraphrase_only',
    scope: 'This is one fan report; the same author wrote S1525, so this is not an independent witness. Ticket winners and queue details are the author’s account, not complete official terms; the nine names apply only to the described 「大声ダイヤモンド」 segment.',
    content_review_status: 'Count at most one shared public-work topic for each named member. Do not infer complete live cast, individual attendance outside the named segment, audience totals or fan consensus.',
  },
  {
    id: claimIds[4], claim: '同一篇2008年10月18日粉絲網誌的留言串出現不同評價：一位留言者擔心粉絲奔走店舖可能影響路人，作者回應自己未見全體奔跑、但聽聞部分店舖因人流與店內配置停止企劃。這些是單一留言串的觀感及轉述，沒有獨立店舖紀錄、事故統計或可代表整體參加者的證據。',
    source_ids: [sourceIds[1]], event_date: null, known_since: '2008-10-19',
    date_precision: 'The post has comments dated 2008-10-18 and an author reply dated 2008-10-19; no store cancellation date or count is independently established.',
    verification_status: 'same_post_comment_thread_with_differing_subjective_views;_no_independent_crowd_or_cancellation_record',
    valid_from: null, valid_to: null, claim_type: 'ATTRIBUTED_FAN_RECEPTION_AND_DISAGREEMENT',
    module: 'PLAYER_LIFE_ROUTINE_AND_REGIONAL_ACCESS', sensitivity: 'normal', content_sensitivity: 'individual_opinion_and_secondhand_comment',
    rights_status: 'limited_attributed_factual_paraphrase_only',
    scope: 'Do not generalize either comment as the crowd’s view, infer that the event was universally dangerous or orderly, or treat reported store cancellations as a verified list.',
    content_review_status: 'May inspire optional crowd/ordinary-customer consideration and a decision to leave or skip; no objective danger meter or universal fan reaction is supported.',
  },
];

const members = [
  ['高橋みなみ', 'akb-person:b74d55ad9b06'], ['前田敦子', 'akb-person:6df6b6046973'],
  ['小嶋陽菜', 'akb-person:d49b6f930135'], ['板野友美', 'akb-person:58aae5951bd8'],
  ['篠田麻里子', 'akb-person:fa184c895afe'], ['大島優子', 'akb-person:1cf17106cc30'],
  ['渡辺麻友', 'akb-candidate:g3-watanabe-mayu'], ['柏木由紀', 'akb-person:d05fc2cc24fd'],
  ['指原莉乃', 'akb-person:5c726a530349'],
].map(([name, id]) => {
  const identity = coverage.members.find((row) => row.id === id && row.name_ja === name);
  need(identity, `Canonical/source identity not found for the explicitly named UDX performer: ${name} (${id}).`);
  const cohort = identity.cohort_labels?.[0] ?? identity.cohort_memberships?.[0]?.cohort_label;
  const generation = Number(String(cohort).match(/^(\d+(?:\.\d+)?)期$/)?.[1]);
  need(Number.isFinite(generation), `No unified cohort label for ${name}.`);
  return {
    name, id, cohort, generation,
    tier: identity.research_priority_groups?.includes('historical_kami8')
      ? 'historical_kami8_priority_8_topics'
      : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_minimum_2_topics',
  };
});
const topic = 'akb_2008_entama_oogoe_diamond_udx_live';
need(members.length === 9 && new Set(members.map((person) => person.id)).size === 9, 'H386 must contain exactly nine distinct named song-segment performers.');
for (const person of members) {
  const identity = coverage.members.find((row) => row.id === person.id);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  need(year && !year.counted_topic_ids.includes(topic)
    && !identity.member_event_candidates.some((row) => row.topic_group === topic), `Missing year row or duplicate topic for ${person.name}.`);
}

const groupRows = [
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [], event_date: '2008-10-18', event_end_date: null,
    known_since: '2008-10-18', kind: 'single_witness_akihabara_store_clerk_activity_during_entertainment_festival',
    source_ids: [sourceIds[1], sourceIds[3]], claim_ids: [claimIds[0], claimIds[1], claimIds[4]],
    verification_status: 'A directly read 2008 post migration describes one visitor’s 14:00–15:00 store route and member nicknames; a fan-calendar search excerpt supplies the event title and task examples. The organizer notice and complete store/cast list were not retrieved.',
    actual_attendance: 'One author reports attending some shops; this is not a complete activity or participant register.',
    playability: 'research_only; a player might see a late notice, choose one nearby shop or ordinary errand, leave when crowded, skip the trip, or hear about it afterward. No official shopping threshold, ticket guarantee, participant list or runtime path is established.',
    scope_note: 'Keep the source aliases raw and partial; no canonical member IDs are assigned to this store event in H386. The direct post reports one visitor’s purchases and route; the index is secondary and cache-missed. Comments disagree about crowd concerns and are not objective safety evidence.',
    related_event_ids: [eventIds[1]],
  },
  {
    id: eventIds[1], generation: null, member_ids: members.map((person) => person.id), member_names_ja: members.map((person) => person.name),
    event_date: '2008-10-25', event_end_date: null, known_since: '2008-10-26',
    kind: 'oogoe_diamond_release_special_live_at_akihabara_udx_single_attendee_report',
    source_ids: [sourceIds[0], sourceIds[2]], claim_ids: [claimIds[2], claimIds[3]],
    verification_status: 'ASCII contemporaneously scheduled the live for 16:00–17:00; one directly read attendee report confirms its author attended and names nine performers in the 「大声ダイヤモンド」 segment. It is not an official as-run roster or complete cast.',
    actual_attendance: 'One author reports entry and a completed stage/song sequence. No official attendance total or complete lineup is available in this batch.',
    playability: 'research_only; participation can depend on hearing the release-stage notice, city access, work/school/family time and a reported lottery-ticket route. Winning, entering, staying for the whole stage or buying anything is not guaranteed or required.',
    scope_note: 'The nine names are only the single attendee’s named 「大声ダイヤモンド」 segment list. The article says tickets were checked by winning number and describes winners, but no official terms, applicant denominator, odds, pass-allocation rule, full live cast or player access is verified. Same author as the 10/18 store report.',
    related_event_ids: [eventIds[0]],
  },
];

const memberRows = members.map((person) => {
  const personSources = [sourceIds[0], sourceIds[2]];
  const personClaims = [claimIds[2], claimIds[3]];
  const id = `akb15-member-h386-entama-udx-${person.id.split(':')[1]}-2008`;
  return {
    id, generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: person.name,
    event_date: '2008-10-25', announcement_date: null, known_since: '2008-10-26',
    kind: 'single_attendee_named_member_in_oogoe_diamond_udx_song_segment', topic_group: topic,
    related_event_id: eventIds[1], related_event_ids: [eventIds[1], eventIds[0]], source_ids: personSources, claim_ids: personClaims,
    verification_status: 'The directly read attendee report explicitly names this member in its 「大声ダイヤモンド」 performance segment; ASCII independently corroborates the scheduled event only. One shared event topic, not a complete cast, official as-run list, private interaction, or continuous membership interval.',
    content_sensitivity: 'public_work_metadata_and_single_attributed_attendee_report; no invented dialogue or private characterization',
    member_year_counted: true, research_target_tier: person.tier,
    playability: 'research_only; personal exposure depends on the player’s knowledge, location, time and access. No attendance or spending is assumed.',
    date_precision: 'The witness post preserves an original 2008-10-26 timestamp and describes the preceding day’s live; the event was separately scheduled for 2008-10-25.',
    scope_note: 'Share one H386 UDX live/song-segment work topic among the nine names listed by one eyewitness. Do not split it into nine personal anecdotes or infer the full stage cast, membership interval or fan reaction.',
  };
});

const matrixRow = {
  id: 'H386', subject: '秋葉原エンタまつり：一日店員與《大声ダイヤモンド》UDX現場記錄',
  year_range: '2008-10-18 (14:00–15:00 store activity reported); 2008-10-25 (16:00–17:00 scheduled UDX live; attendee post dated 10-26)',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'ASCII directly confirms the 10/25 UDX live schedule. A Note migration page preserves one fan author’s 2008-10-18 store route and a second post from the same author’s 10/25 attendance, including nine fully named members in the 「大声ダイヤモンド」 song segment. A fan calendar index supplies the 10/18 activity title and task examples but could not be opened. The 10/18 organizer notice, store/cast list, UDX lottery rules/odds and full live lineup remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the store event and the UDX live as two group records. Distinguish the ASCII planned schedule from one same-author attendee’s as-run account; the two Note pages are not independent witnesses. Add exactly one shared 2008 UDX song-segment topic for the nine full names explicitly given in the attendee report and nine date-specific source-presence facts; do not use raw store aliases to assign additional identities. Preserve the store event title/task examples as a search-index excerpt. The reported purchase amount and winning-ticket route are not official rules or odds; the comment-thread safety opinions are not measured crowd facts. Do not infer a full cast, complete shop list, applicant numbers, or universal fan reaction. Story branches remain conditional and research-only; no runtime, save/replay or frozen-v0.11 changes.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`), ...claimIds.map((id) => `${base}claims.json#${id}`),
    ...eventIds.map((id) => `${base}events.json#${id}`), ...memberRows.map((row) => `${base}member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H386 adds 4 sources, 5 claims, 2 group records, 9 shared member-event candidates and 9 date-presence evidence facts; no new identities or member-year rows. Research-only.',
};

for (const person of members) {
  const identity = coverage.members.find((row) => row.id === person.id);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  const candidate = memberRows.find((row) => row.member_id === person.id);
  identity.member_event_candidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2008, kind: candidate.kind,
    topic_group: candidate.topic_group, source_ids: candidate.source_ids, verification_status: candidate.verification_status,
    counted_toward_member_year_target: true,
  });
  identity.member_event_candidates.sort((a, b) => a.event_year - b.event_year || a.event_date.localeCompare(b.event_date) || a.id.localeCompare(b.id));
  identity.event_count_by_verified_year['2008'] = (identity.event_count_by_verified_year['2008'] ?? 0) + 1;
  year.counted_topic_ids.push(topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
}

for (const person of members) {
  roster.date_evidence.push({
    member_id: person.id, cohort_label: person.cohort, cohort_path_labels: [person.cohort],
    fact_type: 'date_specific_public_activity_presence', date_value: '2008-10-25', date_precision: 'day',
    source_ids: [sourceIds[2]],
    status: 'single_direct_attendee_report_names_member_in_the_2008-10-25_大声ダイヤモンド_stage_segment; not an official complete roster',
    interpretation: 'One date-specific public-work slice only; the same fan author also reports the prior-week store event. Do not infer attendance at any other event or continuous membership before/after this date.',
  });
}

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...groupRows);
memberEvents.push(...memberRows);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years
  .filter((year) => year.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;

matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.group_events = events.length;
summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H386 records the 2008 Akihabara Enta Festival one-day store activity and the Oogoe Diamond UDX live. ASCII provides the schedule; one fan author directly reports both dates, while nine named song-segment members receive one shared topic each. Store ticket terms and the full live cast remain unknown.';
summary.latest_research_batch = 'H386';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 4;
summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_candidates_added = 9;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_member_event_rows = 9;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_identities_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_date_evidence_facts_added = 9;
summary.latest_batch_date_presence_facts_added = 9;

const h386Check = `check('H386 separates Akihabara shop activity, scheduled UDX live, and one attendee’s named song segment',()=>{
  const src=['AKB15-S1524','AKB15-S1525','AKB15-S1526','AKB15-S1527'].map(id=>sources.find(x=>x.id===id));
  const cls=['AKB15-C1553','AKB15-C1554','AKB15-C1555','AKB15-C1556','AKB15-C1557'].map(id=>claims.find(x=>x.id===id));
  const store=groupEvents.find(x=>x.id==='akb-2008-entama-one-day-store-clerks');
  const live=groupEvents.find(x=>x.id==='akb-2008-entama-oogoe-diamond-udx-live');
  const topic='akb_2008_entama_oogoe_diamond_udx_live';
  const expected=['高橋みなみ','前田敦子','小嶋陽菜','板野友美','篠田麻里子','大島優子','渡辺麻友','柏木由紀','指原莉乃'];
  const rows=memberEvents.filter(x=>x.topic_group===topic), matrix=historyMatrix.rows.find(x=>x.id==='H386');
  const report=readFileSync(resolve(root,'docs/research/akb-2008-entama-store-clerks-and-oogoe-udx-live-h386.md'),'utf8');
  requireValue(src.length===4&&src[0]?.url==='https://ascii.jp/elem/000/000/181/181246/'&&src[0]?.published_at==='2008-10-18T20:23:00'&&src[0]?.retrieval_status.includes('directly_opened'),'H386 must retain the contemporaneous ASCII schedule');
  requireValue(src[1]?.published_at==='2008-10-18T21:02:34'&&src[2]?.published_at==='2008-10-26T10:37:14'&&src[1]?.retrieval_status.includes('directly_opened')&&src[2]?.retrieval_status.includes('directly_opened'),'H386 must preserve both original 2008 timestamps from the direct Note migrations');
  requireValue(src[3]?.retrieval_status.includes('search_index_excerpt_only')&&src[3]?.retrieval_status.includes('cache_miss')&&src[3]?.source_level.includes('fan_event_calendar'),'H386 must keep the event calendar index-only');
  requireValue(cls.length===5&&cls[1]?.claim.includes('「萌乃」「莉乃」「ゴン」「有華」「なっつみぃ」')&&cls[3]?.claim.includes('共九名表演者')&&cls[4]?.claim.includes('不同評價'),'H386 must preserve raw aliases, the nine-person song-segment list, and non-universal fan views');
  requireValue(store?.event_date==='2008-10-18'&&store.member_ids.length===0&&store.member_names_ja.length===0&&live?.event_date==='2008-10-25'&&live.member_names_ja.join('|')===expected.join('|'),'H386 must keep raw store aliases unresolved and the UDX names scoped to the reported song segment');
  requireValue(rows.length===9&&rows.every(x=>x.event_date==='2008-10-25'&&x.member_year_counted===true&&x.source_ids.includes('AKB15-S1526')),'H386 must add exactly nine shared, source-attributed member candidates');
  requireValue(expected.every(name=>{const identity=coverage.members.find(x=>x.name_ja===name),year=identity&&coverage.member_years.find(x=>x.member_id===identity.id&&x.year===2008),candidate=identity?.member_event_candidates.find(x=>x.topic_group===topic),fact=memberRosterRegister.date_evidence.find(x=>x.member_id===identity?.id&&x.date_value==='2008-10-25'&&x.source_ids.includes('AKB15-S1526'));return year?.counted_topic_ids.filter(x=>x===topic).length===1&&year.counted_topic_count===year.counted_topic_ids.length&&candidate?.counted_toward_member_year_target===true&&fact?.date_precision==='day';}),'H386 must reconcile all nine shared topics to existing 2008 rows and exact-date evidence');
  requireValue(matrix?.runtime_status==='gap'&&matrix.runtime_verified===false&&matrix.partial_mechanism_verified===false&&report.includes('並非獨立見證')&&report.includes('未接入runtime')&&report.includes('抽選率未知'),'H386 remains research-only and distinguishes the same author, unverified terms, and runtime gap');
  requireValue(sources.length===1525&&claims.length===1557&&groupEvents.length===1146&&memberEvents.length===4163&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2706,'H386 corpus and member/date totals must reconcile without creating identities or year rows');
  requireValue(historyMatrix.counts.rows===374&&historyMatrix.counts.checks===373&&historyMatrix.counts.gap===356&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch==='H386'&&researchSummary.latest_batch_runtime_changed===false,'H386 must add one research-only matrix row and no runtime implementation');
});

`;
const h385Start = "check('H385 separates the free Shiodome festival context from two single-fan access accounts',()=>{";
need(validator.includes(h385Start) && !validator.includes("check('H386 separates Akihabara"), 'H386 validator insertion point missing or already applied.');
validator = validator.replace(h385Start, `${h386Check}${h385Start}`);
validator = validator
  .replace('memberEvents.length===4154&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2697', 'memberEvents.length>=4154&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2697')
  .replace('sources.length===1521&&claims.length===1552&&groupEvents.length===1144&&historyMatrix.counts.rows===373&&historyMatrix.counts.checks===372&&historyMatrix.counts.gap===355&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch===\'H385\'', 'sources.length>=1521&&claims.length>=1552&&groupEvents.length>=1144&&historyMatrix.counts.rows>=373&&historyMatrix.counts.checks>=372&&historyMatrix.counts.gap>=355&&historyMatrix.counts.fully_verified_contracts===0&&[\'H385\',\'H386\'].includes(researchSummary.latest_research_batch)')
  .replace("['H384','H385'].includes(researchSummary.latest_research_batch)", "['H384','H385','H386'].includes(researchSummary.latest_research_batch)")
  .replace("['H383','H384','H385'].includes(researchSummary.latest_research_batch)", "['H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)")
  .replace("['H382','H383','H384','H385'].includes(researchSummary.latest_research_batch)", "['H382','H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)")
  .replace("['H381','H382','H383','H384','H385'].includes(researchSummary.latest_research_batch)", "['H381','H382','H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)")
  .replace("['H380','H381','H382','H383','H384','H385'].includes(researchSummary.latest_research_batch)", "['H380','H381','H382','H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)");
need(validator.includes("check('H386 separates Akihabara")
  && validator.includes('historyMatrix.counts.rows===374')
  && validator.includes("['H385','H386'].includes(researchSummary.latest_research_batch)"), 'H386 validator or historical-batch compatibility update incomplete.');

write(paths.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(paths.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(paths.events, `${JSON.stringify(events, null, 2)}\n`);
write(paths.memberEvents, `${JSON.stringify(memberEvents, null, 2)}\n`);
write(paths.coverage, `${JSON.stringify(coverage, null, 2)}\n`);
write(paths.roster, `${JSON.stringify(roster, null, 2)}\n`);
write(paths.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(paths.summary, `${JSON.stringify(summary, null, 2)}\n`);
write(paths.validator, validator);
write(paths.report, '# H386 report pending finalized validation.\n');
console.log(JSON.stringify({ batch: 'H386', sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberCandidates: memberEvents.length, newMemberCandidates: memberRows.length,
  identities: coverage.counts.unique_member_identity_records, memberYears: coverage.counts.known_verified_member_year_records,
  dateFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, backupDirectory: backupDir }, null, 2));
