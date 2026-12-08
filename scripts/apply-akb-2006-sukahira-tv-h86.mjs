import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const addUnique = (values, additions) => [...new Set([...(values ?? []), ...additions])];

const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const ids = {
  blog: 'AKB15-S529',
  tvAsahi: 'AKB15-S530',
  choreographer: 'AKB15-S531',
  udxClaim: 'AKB15-C514',
  okuClaim: 'AKB15-C515',
  tvClaim: 'AKB15-C516',
  udxEvent: 'akb-2006-skirt-hirari-udx-37-member-joint-live',
  musicFighterEvent: 'akb-2006-music-fighter-scheduled-early-morning-broadcast',
  okuMemberEvent: 'akb15-member-2006-oku-manami-udx-release-event',
};

const newSources = [
  {
    id: ids.blog,
    title: 'AKB48 Official Blog：ミュージックステーション＆ミュージックファイター',
    url: 'https://ameblo.jp/akihabara48/entry-10013411029.html',
    published_at: null,
    publication_date_status: 'The page is the official June 2006 archive entry and its contents say the television appearance is happening that day; the exact page timestamp is not exposed in the opened article.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_group_blog_contemporary_broadcast_and_event_recap',
    observed_via: 'Directly opened the official AKB48 blog post. It calls the June 9 television appearance the group’s first, lists TV Asahi MUSIC STATION 20:00–21:00 and NTV Music Fighter 1:05–2:00, explains the theater context of スカート、ひらり, and retrospectively describes the June 4 UDX event as a 37-member event with 1,200+ participants and an 800+ line at 10:00 ticket distribution. It names Team K member 奥真奈美 and describes her own rehearsal nerves. The page’s article timestamp is not visible, and the organizer’s crowd figure is not independently audited.',
    content_sensitivity: 'public_group_history_and_named_member_public_stage_behavior; paraphrased, no private inference',
    claims: [ids.udxClaim, ids.okuClaim, ids.tvClaim],
  },
  {
    id: ids.tvAsahi,
    title: 'テレビ朝日：MUSIC STATION 2006-06-09 broadcast archive',
    url: 'https://www.tv-asahi.co.jp/music/contents/m_lineup/backnumber/?p=66',
    published_at: null,
    publication_date_status: 'Living official program archive; the archive entry identifies the 2006-06-09 broadcast but not when the page was published or last updated.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_broadcaster_program_archive',
    observed_via: 'Directly opened the official TV Asahi MUSIC STATION back-number page. The 2006-06-09 lineup includes AKB48 alongside six other acts. The entry does not give the AKB48 performance song, individual member lineup, audience size, viewer numbers or regional reception conditions.',
    content_sensitivity: 'public_broadcast_metadata',
    claims: [ids.tvClaim],
  },
  {
    id: ids.choreographer,
    title: '夏まゆみ公式年表：AKB48 セカンドシングル「スカート、ひらり」',
    url: 'https://www.natsufun-keyhearts.co.jp/andnow_2006.html',
    published_at: '2006-06-01',
    publication_date_status: 'The official choreographer history page labels this item as posted on June 1, 2006; exact posting time is not shown.',
    retrieved_at: '2026-10-26',
    source_level: 'A_choreographer_official_contemporary_promotion_schedule',
    observed_via: 'Directly opened 夏まゆみ’s official chronology page. Its June 1 item identifies スカート、ひらり as AKB48’s second single and lists the planned June 9 MUSIC STATION and Music Fighter broadcast slots. This confirms an announced schedule, not by itself completion of either broadcast.',
    content_sensitivity: 'public_broadcast_schedule_and_choreography_credit',
    claims: [ids.tvClaim],
  },
];

const newClaims = [
  {
    id: ids.udxClaim,
    claim: 'AKB48官方Blog回顧2006-06-04秋葉原UDX「AKIBA_SQUARE」《スカート、ひらり》發售紀念活動，稱Team A與Team K合計37人同台；官方文章記錄上午10時發放整理券時已有800人以上排隊，並稱活動有1,200人以上參加。這是主辦方文章所報數字，沒有獨立驗票／排隊統計；文章沒有列出37人名單、整理券完整規則、票價或玩家出席證據。',
    source_ids: [ids.blog],
    event_date: '2006-06-04',
    known_since: '2006-06-09',
    date_precision: 'The event date is stated retrospectively as the previous Sunday in an official June 9 context; exact blog posting time is unavailable.',
    verification_status: 'directly_accessed_official_group_blog_recap; attendance_and_queue_numbers_are_organizer_reported; full_named_cast_and_ticket_rules_unknown',
    scope: 'Use the joint Team A/Team K stage as one dated public event topic. Keep organizer-reported audience and queue counts attributed. Do not infer that every team member attended, name individuals from a team roster, guarantee entry, or assume the event was free. Player access can be an in-person attempt, a later report, or no contact; acceptance and full entry conditions remain unknown.',
  },
  {
    id: ids.okuClaim,
    claim: 'AKB48官方Blog在回顧2006-06-04 UDX排練時，明確點名Team K的奥真奈美，描述她因緊張在手掌寫字後做了三次。這是官方同日活動回顧所記的公開排練片段，只支持奥真奈美當日活動存在及一個可追溯人物題材；不推斷她的私人性格、所有成員反應或粉絲普遍感受。',
    source_ids: [ids.blog],
    event_date: '2006-06-04',
    known_since: '2006-06-09',
    date_precision: 'The UDX event date is stated in the official June 9 recap; page timestamp is not exposed.',
    verification_status: 'directly_accessed_official_named_member_rehearsal_anecdote_and_date_specific_activity_presence',
    scope: 'A single sourced member topic for 奥真奈美. Retain as a contemporary public rehearsal anecdote with the source’s light tone paraphrased; do not turn it into an innate personality trait or dialogue toward the player.',
  },
  {
    id: ids.tvClaim,
    claim: '夏まゆみ官方年表在2006-06-01預告《スカート、ひらり》發行及6月9日朝日電視台《ミュージックステーション》20:00、NTV《音楽戦士》25:05時段；AKB48官方Blog於6月9日稱這是AKB48首次電視音樂節目露面，並把「スカート、ひらり」介紹給新觀眾；テレビ朝日官方檔案確認2006-06-09節目名單有AKB48。Mステ確有播出AKB48可由官方檔案交叉確認；《音楽戦士》則只保留節目排程，25:05按日本節目慣例屬次日凌晨01:05時刻，實際播出與觀眾收看未由本批來源核實。官方檔案未列AKB48逐人名單、歌曲曲目或各地收訊。',
    source_ids: [ids.choreographer, ids.blog, ids.tvAsahi],
    event_date: '2006-06-09/2006-06-10',
    known_since: '2006-06-01',
    date_precision: 'June 1 is the dated planned schedule; TV Asahi’s official archive confirms the June 9 MUSIC STATION episode includes AKB48. The 25:05 Music Fighter slot is recorded as a planned next-calendar-day broadcast, not independently confirmed completion.',
    verification_status: 'official_broadcaster_archive_confirms_m_station_appearance_date; contemporaneous_official_blog_and_choreographer_page_support_song_and_prior_schedule; music_fighter_completion_unknown',
    scope: 'Treat the broadcast as a possible low-cost discovery route only where local channels and household access permit; regional carriage and the player’s access are unknown. Include watch, miss, hear later, already-following, and skip paths. Do not infer ratings, national fan response, an exact named lineup, or that a TV debut automatically created a fan.',
  },
];

const newEvents = [
  {
    id: ids.udxEvent,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-06-04',
    known_since: '2006-06-09',
    kind: 'indie_single_release_joint_live_at_akiba_square',
    source_ids: [ids.blog],
    claim_ids: [ids.udxClaim],
    verification_status: 'verified_official_retrospective_event_report; 37-member total and attendance figures are source-attributed; no individual lineup list',
    actual_attendance: 'Official blog reports 1,200+ participants and a queue of 800+ at the 10:00 numbered-ticket distribution; these are organizer figures and not independently audited.',
    playability: 'research_only; no real ticketing, fee, capacity or player attendance mechanism is verified',
    scope_note: 'A Team A/Team K joint live outside the theater three days before スカート、ひらり release. The 37 total is a group-level fact, not evidence that each named stage-recording member attended. Official article names 奥真奈美 in a rehearsal anecdote; only that person has a counted member-topic row in this batch.',
  },
  {
    id: ids.musicFighterEvent,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-06-09/2006-06-10',
    known_since: '2006-06-01',
    kind: 'music_fighter_scheduled_early_morning_broadcast',
    source_ids: [ids.choreographer, ids.blog],
    claim_ids: [ids.tvClaim],
    verification_status: 'scheduled_only_from_two_official_contemporary_pages; actual broadcast completion not independently confirmed',
    actual_attendance: 'No audience or viewer evidence. The June 9 notice schedules the slot as 25:05, i.e. 01:05 the following calendar day; exact aired status remains unknown.',
    playability: 'research_only; a late-night TV route may depend on local channel availability, household schedule and sleep, all requiring separate regional research',
    scope_note: 'Keep the overnight slot distinct from the confirmed June 9 MUSIC STATION lineup. Do not say Music Fighter definitely aired or that the player watched it.',
  },
];

const newMemberEvents = [
  {
    id: ids.okuMemberEvent,
    generation: 2,
    member_id: 'akb-person:3aff7e2c8c8d',
    member_name_ja: '奥真奈美',
    event_date: '2006-06-04',
    announcement_date: null,
    known_since: '2006-06-09',
    kind: 'official_named_rehearsal_anecdote_at_completed_release_event',
    topic_group: '2006-skirt-hirari-udx-release-event',
    related_event_id: ids.udxEvent,
    source_ids: [ids.blog],
    claim_ids: [ids.okuClaim],
    verification_status: 'verified_official_named_member_public_activity_and_anecdote_on_date; no formal accession or continuous interval inferred',
    content_sensitivity: 'public_member_metadata',
    member_year_counted: true,
    playability: 'research_only; no runtime encounter implemented',
    scope_note: 'Count as one 2006 public topic for 奥真奈美. The official blog says Team K member 奥 was nervous during the UDX rehearsal and describes a hand-palm ritual; paraphrase only, do not extrapolate into private personality or a player-directed interaction.',
  },
];

const sourcePath = `${milestoneDir}/sources.json`;
const claimPath = `${milestoneDir}/claims.json`;
const eventPath = `${milestoneDir}/events.json`;
const memberEventPath = `${milestoneDir}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), newSources));
write(claimPath, upsert(read(claimPath), newClaims));

const events = read(eventPath);
const existingRelease = events.find((event) => event.id === 'akb-2006-skirt-hirari-release-and-music-tv');
if (!existingRelease) throw new Error('Existing 2006 single / first music-TV event missing; refusing to create a duplicate.');
existingRelease.source_ids = addUnique(existingRelease.source_ids, [ids.blog, ids.tvAsahi, ids.choreographer]);
existingRelease.claim_ids = addUnique(existingRelease.claim_ids, ['AKB15-C293', ids.tvClaim]);
existingRelease.verification_status = 'verified_official_retrospective_single_release_and_official_broadcaster_confirmed_music_station_date; music_fighter_is_schedule_only';
existingRelease.actual_attendance = 'The single release and June 9 MUSIC STATION appearance are group-level facts; the official TV Asahi archive confirms the program date and AKB48 listing. Individual viewership and exact member lineup unknown.';
existingRelease.scope_note = 'Separate the 2006-06-07 indie second single release, June 9 confirmed MUSIC STATION lineup, June 4 UDX live, and the 25:05 Music Fighter schedule-only lead. No lyrics, player purchase, ticket or regional reception assumptions.';
write(eventPath, upsert(events, newEvents));
write(memberEventPath, upsert(read(memberEventPath), newMemberEvents));

const stagedPath = `${chronologyDir}/staged-members.json`;
const people = read(stagedPath);
const oku = people.find((person) => person.id === 'akb-person:3aff7e2c8c8d' && person.name_ja === '奥真奈美');
if (!oku) throw new Error('Canonical 奥真奈美 record missing; refusing to create or merge an identity.');
const slice = oku.membership_intervals_verified.find((item) => item.activity_presence_at === '2006-06-04' && item.source_ids?.includes(ids.blog));
if (!slice) {
  oku.source_ids = addUnique(oku.source_ids, [ids.blog]);
  oku.membership_intervals_verified.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2006-06-04',
    interval_type: 'date-specific named Team K public rehearsal/event presence; not formal accession or continuous membership',
    source_ids: [ids.blog],
    verification_status: 'verified_official_group_blog_names 奥真奈美 in the completed 2006-06-04 UDX rehearsal recap; this confirms the dated activity only',
  });
  oku.verification_status = `${oku.verification_status}; official AKB48 blog verifies named public activity presence on 2006-06-04 only; no continuous interval inferred`;
}
write(stagedPath, people);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h86 = {
  id: 'H86',
  title: '2006 スカート、ひらり：UDX joint live and first MUSIC STATION exposure',
  year_range: '2006',
  claim_ids: [ids.udxClaim, ids.okuClaim, ids.tvClaim],
  research_status: 'Official AKB48 blog and TV Asahi archive directly support the UDX group event, source-attributed audience/queue figures, 奥真奈美’s named rehearsal anecdote, and the June 9 MUSIC STATION listing; 夏まゆみ’s dated page preserves the prior broadcast plan. The individual participant identities of the 37-person UDX stage and regional household access are not established. The 25:05 Music Fighter entry remains scheduled-only.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the 2006-06-04 UDX live and 2006-06-09 MUSIC STATION broadcast as separate events linked by スカート、ひらり. Attribute 1,200+ attendees and the 800+ ticket queue to the official organizer report; do not infer free admission, exact capacity, odds, or that every A/K roster member attended. Count only the directly named 奥真奈美 rehearsal topic and add only date-specific presence for her. Preserve the official 2006-06-09 MUSIC STATION listing, but do not invent a member lineup, viewer rating, reception, or regional access. Treat NTV Music Fighter 25:05 as a planned next-calendar-day slot; completion is unknown. Any later playable draft must support local live viewing when channel access exists, in-person attempt with unknown entry, school/work/family timing conflict, later discovery, existing fan, no interest and skip. Research-only; no runtime changes.',
  evidence: [
    `${milestoneDir}/sources.json#${ids.blog}`,
    `${milestoneDir}/sources.json#${ids.tvAsahi}`,
    `${milestoneDir}/sources.json#${ids.choreographer}`,
    `${milestoneDir}/claims.json#${ids.udxClaim}`,
    `${milestoneDir}/claims.json#${ids.okuClaim}`,
    `${milestoneDir}/claims.json#${ids.tvClaim}`,
    `${milestoneDir}/member-events.json#${ids.okuMemberEvent}`,
    'docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds two group-event rows, one named 奥真奈美 public topic, and one date-specific 2006 presence slice; the other 36 UDX participants, TV viewers, ticket rules and regional carriage are not enumerated. No runtime event is implemented.',
};
matrix.rows = upsert(matrix.rows, [h86]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  added_sources: newSources.map((row) => row.id),
  added_claims: newClaims.map((row) => row.id),
  added_group_events: newEvents.map((row) => row.id),
  added_member_events: newMemberEvents.map((row) => row.id),
  named_counted_member_topics: ['奥真奈美'],
  matrix: matrix.counts,
}, null, 2));
