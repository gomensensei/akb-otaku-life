import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S432',
    title: '日刊スポーツ：2010年第61回NHK紅白 彩排、130人構想與高橋みなみ回望初登場',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20101230-719281.html',
    published_at: '2010-12-30',
    publication_date_status: 'Contemporaneous rehearsal report published 2010-12-30 11:45; it says the rehearsal was held on 2010-12-29.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_rehearsal_report_with_named_member_reflection',
    observed_via: 'Nikkansports says the 61st NHK Kōhaku rehearsal took place at NHK Hall on December 29 and reports a planned 130-person AKB48 stage including SKE48 and NMB48 friendship appearances. It lists a planned medley of 「Beginner」「ヘビーローテーション」「ポニーテールとシュシュ」 and quotes 高橋みなみ reflecting on AKB48’s 2007 first appearance: one shared slot with two other acts, a short 1.5-minute singing time, and her gladness at having more to sing now. This is a contemporaneous report of her public recollection, not an NHK timing record or player-directed dialogue.',
    content_sensitivity: 'public_rehearsal_report_and_attributed_member_recollection',
    claims: ['AKB15-C412', 'AKB15-C413'],
  },
  {
    id: 'AKB15-S433',
    title: 'MANTANWEB：第61回紅白本番前見どころ與AKB48 130人舞台預告',
    url: 'https://mantan-web.jp/article/20101231dog00m200047000c.html',
    published_at: '2010-12-31',
    publication_date_status: 'Contemporaneous pre-broadcast preview published 2010-12-31 17:37; it says the broadcast begins at 19:30.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_pre_broadcast_preview',
    observed_via: 'MANTAN preview says the program was scheduled to begin at 19:30 at NHK Hall; AKB48 was planned for the first half with a 130-person stage including SKE48 and NMB48, a medley of three named 2010 hits, and a mass formation. It separately previews 前田敦子, 大島優子 and 板野友美 for a character corner with 水樹奈々. These are advance plans, not by themselves proof that each named member or every segment aired.',
    content_sensitivity: 'public_pre_broadcast_schedule_and_named_segment_preview',
    claims: ['AKB15-C413', 'AKB15-C414'],
  },
  {
    id: 'AKB15-S434',
    title: 'MANTANWEB：第61回紅白直播後報道、AKB48 130人神曲SP',
    url: 'https://mantan-web.jp/article/20101231dog00m200062000c.html',
    published_at: '2010-12-31',
    publication_date_status: 'Contemporaneous post-broadcast report published 2010-12-31 23:55; it says the program was broadcast live on December 31.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_broadcast_report',
    observed_via: 'MANTAN reports that the 61st NHK Kōhaku was broadcast live from NHK Hall on December 31; it says 130 people appeared in 「紅白2010 AKB48神曲SP」 and the medley included 「Beginner」「ヘビーローテーション」「ポニーテールとシュシュ」, with a formation reading 「AKB RED V」. The article confirms the group-level stage and reported headcount, not the identities or 48 Group-by-48 Group breakdown of all 130.',
    content_sensitivity: 'public_live_broadcast_report_and_group_stage',
    claims: ['AKB15-C415'],
  },
];

const claims = [
  {
    id: 'AKB15-C412',
    claim: '日刊スポーツ於2010-12-30報道12月29日紅白彩排時，轉述高橋みなみ回望2007年AKB48初登場：她把當年與另外兩組共享一個出場名額、演唱約1分半描述為不甘心的經驗，並表示如今能唱更多而感到高興。這是她在彩排期間向媒體作出的公開回顧；時長及感受歸因於該次報道中的本人說法，不用作NHK逐秒檔案或全體成員共同感受。',
    source_ids: ['AKB15-S432'],
    event_date: '2010-12-29',
    known_since: '2010-12-30',
    date_precision: 'The rehearsal occurred on 2010-12-29; the dated report and public recollection appeared on 2010-12-30.',
    verification_status: 'contemporaneous_report_of_named_member_public_recollection; exact_2007_program_duration_not_independently_audited',
    scope: 'Attribute the memory and emotional framing to Takahashi as reported. Do not invent a direct scene with the player, treat the recollection as a complete 2007 broadcast record, or generalize the feeling to all members.',
  },
  {
    id: 'AKB15-C413',
    claim: '第61回NHK紅白的彩排及播出前報道把AKB48特別舞台列為130人規模，並預告SKE48與NMB48友情出演及「Beginner」「ヘビーローテーション」「ポニーテールとシュシュ」三曲串燒。日刊スポーツ稱前一年AKB48以72人出場；此數字及130人都按同期媒體的節目口徑記錄，不自行拆成各團人數，也不把預告單獨當成實際登台證據。',
    source_ids: ['AKB15-S432', 'AKB15-S433'],
    event_date: '2010-12-31',
    known_since: '2010-12-30',
    date_precision: 'The 2010-12-29 rehearsal was reported on 2010-12-30; MANTAN previewed the broadcast at 17:37 on 2010-12-31.',
    verification_status: 'contemporaneous_advance_reports; 130_total_reported; individual_and_group_breakdown_unknown',
    scope: 'Treat the 130-person scale, sister-group participation and medley as announced plans until the separate post-broadcast evidence. Do not claim 130 AKB48-only members or reconstruct a per-group roster.',
  },
  {
    id: 'AKB15-C414',
    claim: 'MANTAN於2010-12-31 17:37的本番前預覽，安排前田敦子、大島優子及板野友美與水樹奈々參與角色企劃環節。這是播出前的節目預告；目前所核會後報道沒有逐一確認三人在該環節實際出場，因此成員年度名單只保存為scheduled，不計作已完成出場。',
    source_ids: ['AKB15-S433'],
    event_date: '2010-12-31',
    known_since: '2010-12-31',
    date_precision: 'Published at 17:37 JST before the reported 19:30 program start.',
    verification_status: 'pre_broadcast_named_segment_schedule; individual_actual_segment_participation_unconfirmed',
    scope: 'Keep these three members in a scheduled-only candidate list; do not infer the character segment aired from the group-level stage report.',
  },
  {
    id: 'AKB15-C415',
    claim: 'MANTAN於2010-12-31 23:55的會後報道稱第61回NHK紅白當日從NHKホール直播，AKB48舞台有總數130人參與，以「紅白2010 AKB48神曲SP」演唱「Beginner」「ヘビーローテーション」「ポニーテールとシュシュ」，並以人文字形成「AKB RED V」。這確認了群體節目內容及媒體所報總人數，但沒有列出130人的完整身份或各團人數。',
    source_ids: ['AKB15-S434'],
    event_date: '2010-12-31',
    known_since: '2010-12-31',
    date_precision: 'Post-broadcast report published 2010-12-31 23:55; exact AKB segment minute and complete roster are not given.',
    verification_status: 'contemporaneous_post_broadcast_group_stage_report; total_headcount_reported; full_roster_unknown',
    scope: 'Use the report for a dated group-level memory and post-broadcast recap route. Do not infer each member’s participation or universal household / overseas access.',
  },
];

const rehearsalEvent = {
  id: 'akb-2010-kohaku-rehearsal-and-takahashi-public-reflection',
  generation: null,
  member_ids: ['akb-person:b74d55ad9b06'],
  member_names_ja: ['高橋みなみ'],
  event_date: '2010-12-29',
  known_since: '2010-12-30',
  kind: 'kohaku_rehearsal_and_member_public_reflection',
  source_ids: ['AKB15-S432'],
  claim_ids: ['AKB15-C412'],
  verification_status: 'rehearsal_and_publicly_attributed_recollection_reported_contemporaneously',
  actual_attendance: 'The source reports Takahashi at the rehearsal and quotes her to press; no player attendance is inferred.',
  playability: 'research_only; a player may encounter the retrospective through the December 30 report if their media path reaches it; it is not a private member-player interaction.',
  scope_note: 'The report links a 2007 first-appearance memory to a 2010 rehearsal. The “shared slot” and “about 1.5 minutes” are Takahashi’s attributed public recollection in the article, not an independently timed NHK archival measurement.',
};

const broadcastEvent = {
  id: 'akb-2010-kohaku-130-person-live-broadcast-stage',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2010-12-31',
  known_since: '2010-12-31',
  kind: 'nhk_kohaku_live_broadcast_48_group_stage',
  source_ids: ['AKB15-S432', 'AKB15-S433', 'AKB15-S434'],
  claim_ids: ['AKB15-C413', 'AKB15-C415'],
  verification_status: 'pre_broadcast_schedule_separated_from_post_broadcast_confirmation; total_130_reported; exact_roster_unknown',
  actual_attendance: 'Post-broadcast report confirms a 130-person group stage. The full list and AKB48/SKE48/NMB48 headcount breakdown are not established here.',
  playability: 'research_only; stage exposure requires a time-appropriate local broadcast or later report path; do not assume reception for every Japanese household or any overseas region.',
  scope_note: 'MANTAN reports the actual live December 31 broadcast and 130-person 「紅白2010 AKB48神曲SP」 with three-song medley and 「AKB RED V」 formation. The group total is not a complete individual roster. Geographic broadcast access and the stage’s exact minute remain unresearched.',
};

const characterEvent = {
  id: 'akb-2010-kohaku-character-corner-three-member-preview',
  generation: null,
  member_ids: ['akb-person:6df6b6046973', 'akb-person:1cf17106cc30', 'akb-person:58aae5951bd8'],
  member_names_ja: ['前田敦子', '大島優子', '板野友美'],
  event_date: '2010-12-31',
  known_since: '2010-12-31',
  kind: 'pre_broadcast_character_segment_schedule',
  source_ids: ['AKB15-S433'],
  claim_ids: ['AKB15-C414'],
  verification_status: 'three_named_members_scheduled_in_preview; actual_segment_performance_not_cross_confirmed',
  actual_attendance: 'Not established by the reviewed post-broadcast report; advance preview only.',
  playability: 'research_only; a program guide can prompt anticipation, but do not turn the schedule into confirmed member participation.',
  scope_note: 'MANTAN preview names 前田敦子, 大島優子 and 板野友美 for the 「Alright! ハートキャッチプリキュア」 segment with 水樹奈々. Rows linked to this event remain scheduled-only and do not count as completed annual topics.',
};

const sourcesPath = `${base}/sources.json`;
const claimsPath = `${base}/claims.json`;
const eventsPath = `${base}/events.json`;
const memberEventsPath = `${base}/member-events.json`;
write(sourcesPath, upsert(read(sourcesPath), sources));
write(claimsPath, upsert(read(claimsPath), claims));
write(eventsPath, upsert(read(eventsPath), [rehearsalEvent, broadcastEvent, characterEvent]));

const priorityNames = new Set(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const candidates = [
  { name: '高橋みなみ', member_id: 'akb-person:b74d55ad9b06', generation: 1, cohort: '1期', event_id: rehearsalEvent.id, event_date: '2010-12-29', known_since: '2010-12-30', claim_id: 'AKB15-C412', source_id: 'AKB15-S432', kind: 'public_rehearsal_reflection_on_2007_kohaku_debut', counted: true },
  { name: '前田敦子', member_id: 'akb-person:6df6b6046973', generation: 1, cohort: '1期', event_id: characterEvent.id, event_date: '2010-12-31', known_since: '2010-12-31', claim_id: 'AKB15-C414', source_id: 'AKB15-S433', kind: 'scheduled_character_corner_preview_member', counted: false },
  { name: '大島優子', member_id: 'akb-person:1cf17106cc30', generation: 2, cohort: '2期', event_id: characterEvent.id, event_date: '2010-12-31', known_since: '2010-12-31', claim_id: 'AKB15-C414', source_id: 'AKB15-S433', kind: 'scheduled_character_corner_preview_member', counted: false },
  { name: '板野友美', member_id: 'akb-person:58aae5951bd8', generation: 1, cohort: '1期', event_id: characterEvent.id, event_date: '2010-12-31', known_since: '2010-12-31', claim_id: 'AKB15-C414', source_id: 'AKB15-S433', kind: 'scheduled_character_corner_preview_member', counted: false },
].map((row) => ({
  id: `akb15-member-kohaku-2010-${row.member_id.split(':')[1]}`,
  generation: row.generation,
  cohort: row.cohort,
  member_id: row.member_id,
  member_name_ja: row.name,
  event_date: row.event_date,
  announcement_date: row.counted ? null : '2010-12-31',
  known_since: row.known_since,
  kind: row.kind,
  participation_role: row.counted ? 'Named participant publicly quoted during rehearsal' : 'Named in a pre-broadcast schedule for a planned character segment; actual segment not confirmed',
  topic_group: 'akb_2010_kohaku_130_person_stage_and_2007_debut_reflection',
  related_event_id: row.event_id,
  related_event_ids: [row.event_id, broadcastEvent.id],
  source_ids: [row.source_id],
  claim_ids: [row.claim_id],
  verification_status: row.counted ? 'contemporaneous_named_public_rehearsal_appearance_and_attributed_recollection' : 'pre_broadcast_schedule_only; actual_segment_participation_unconfirmed',
  content_sensitivity: 'public_event_preview_or_attributed_rehearsal_comment',
  member_year_counted: row.counted,
  research_target_tier: priorityNames.has(row.name) ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
  playability: row.counted
    ? 'research_only; one shared 2010 topic for the public rehearsal recollection; do not present it as private player dialogue'
    : 'research_only; scheduled-only member candidate; do not count as an aired appearance or completed annual topic',
  date_precision: row.counted
    ? 'Rehearsal occurred 2010-12-29; the report containing her public reflection appeared 2010-12-30.'
    : 'A MANTAN pre-broadcast preview on 2010-12-31 names this member for a planned segment; actual individual performance remains unconfirmed.',
  scope_note: row.counted
    ? 'Count one topic for 高橋みなみ’s attributed public reflection at the rehearsal; it is not an authenticated direct quote to the player.'
    : `${row.name} is listed in an advance preview only; the reviewed post-broadcast report does not independently confirm this character-segment appearance. Do not count as completed member presence.`,
}));
write(memberEventsPath, upsert(read(memberEventsPath), candidates));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H62',
  subject: '2010年第61回NHK紅白：130人舞台、姊妹團友情出演與高橋みなみ回望2007初登場',
  year_range: '2010',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Contemporaneous rehearsal/pre-broadcast reports are separated from MANTAN’s same-night post-broadcast confirmation. The reported 130-person stage and three-song medley are group-level; full roster and exact AKB/SKE/NMB breakdown are unknown. Takahashi’s 2007 memory is attributed to her public rehearsal comment. Three named character-corner members remain scheduled-only.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep rehearsal, pre-broadcast plans and post-broadcast report as separate evidence. Nikkansports attributes the 2007 debut recollection (shared slot and about 1.5 minutes) to 高橋みなみ; do not treat it as an independently timed NHK log or universal feeling. Record 130 as a press-reported overall stage total, not 130 AKB48-only members; do not invent the AKB48/SKE48/NMB48 split or full lineup. Keep 前田敦子／大島優子／板野友美 character-corner rows scheduled-only unless post-event evidence confirms them. Player paths may include local live viewing when access and time allow, family/work interruption, later media recap, or no exposure; never infer Japanese household reception or overseas availability. No real-member dialogue to the player; all story branches remain research-only and runtime is unchanged.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json',
    'data/research/2026-10-25-akb-milestones/claims.json',
    'data/research/2026-10-25-akb-milestones/events.json',
    'data/research/2026-10-25-akb-milestones/member-events.json',
    'docs/research/akb-2010-kohaku-130-person-stage.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. The 130-person broadcast is a large shared-history trigger; exact viewer access and member roster are not established by these sources. The creative player routes are not implemented.',
}]);
matrix.counts = {
  ...matrix.counts,
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_upserted: sources.length, claims_upserted: claims.length, group_events_upserted: 3, member_candidates_upserted: candidates.length, counted_member_topics_added: candidates.filter((row) => row.member_year_counted).length, matrix: matrix.counts }, null, 2));
