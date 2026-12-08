import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backup = 'output/r15/backups/H478-2026-11-18-preapply';
const reportPath = 'docs/research/akb-2022-17th-theater-delay-access-and-first-stage-h478.md';
const docPaths = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docPaths, reportPath];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, x) => writeFileSync(resolve(root, p), `${JSON.stringify(x, null, 2)}\n`, 'utf8');
const write = (p, s) => writeFileSync(resolve(root, p), s, 'utf8');
const must = (ok, message) => { if (!ok) throw new Error(message); };

const sources = json(P.sources);
const claims = json(P.claims);
const events = json(P.events);
const memberEvents = json(P.members);
const coverage = json(P.coverage);
const roster = json(P.roster);
const summary = json(P.summary);
const matrix = json(P.matrix);
must(summary.latest_research_batch === 'H477' && summary.h477_validated === true, 'H478 requires finalized H477.');
must(sources.length === 2017 && claims.length === 2120 && events.length === 1523 && memberEvents.length === 5352, 'H478 baseline changed; reconcile before applying.');
must(coverage.members.length === 421 && coverage.member_years.length === 1282 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3563, 'H478 member-year/date-evidence baseline changed.');
must(matrix.counts.rows === 465 && matrix.counts.checks === 464 && matrix.counts.gap === 447, 'H478 matrix baseline changed.');
must(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, reportPath)), 'H478 backup or report already exists; inspect before retry.');

const eventIds = {
  announced: 'akb-2022-17th-theater-first-date-announced',
  postponed: 'akb-2022-17th-theater-first-date-postponed',
  rescheduled: 'akb-2022-17th-theater-first-date-rescheduled',
  held: 'akb-2022-17th-theater-first-performance-held',
  hasegawa: 'akb-2022-hasegawa-withdrawal',
};
const byId = (id) => events.find((x) => x.id === id);
const announced = byId(eventIds.announced), postponed = byId(eventIds.postponed), rescheduled = byId(eventIds.rescheduled), held = byId(eventIds.held), hasegawa = byId(eventIds.hasegawa);
must(announced && postponed && rescheduled && held && hasegawa, 'Existing four-stage 17期 theater timeline or Hasegawa departure record is missing.');
must(['AKB15-C192','AKB15-C193','AKB15-C194','AKB15-C195'].every((id) => claims.some((x) => x.id === id)), 'Existing theater timeline claims changed.');
const coreRows = memberEvents.filter((x) => x.topic_group === '17th_generation_theater_stage_debut' && x.event_date === '2022-09-04');
must(coreRows.length === 8 && coreRows.every((x) => x.member_year_counted === true), 'Expected the eight existing counted principal-performer rows.');
must(!memberEvents.some((x) => ['太田有紀','小濱心音'].includes(x.member_name_ja) && x.topic_group === '17th_generation_theater_stage_debut'), 'H478 cameo rows already exist; inspect before retry.');

const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const p of touched) {
  if (!existsSync(resolve(root, p))) continue;
  const dst = resolve(backupRoot, p);
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(resolve(root, p), dst);
}

const sourceDefs = [
  {
    id: 'AKB15-S2020', title: 'ガルポ！：17期「ただいま 恋愛中」初日公演現場報道',
    url: 'https://galpo.info/feature/208/list/5866', published_at: '2022-09-06',
    publication_date_status: 'Contemporaneous theater debut report dated 2022-09-06; directly opened.',
    retrieval_status: 'directly_opened_contemporaneous_as_run_report', retrieved_at: '2026-11-18',
    source_level: 'B_contemporaneous_as_run_performance_report_with_attributed_member_comments',
    observed_via: 'ガルポ！ reports the 2022-09-04 18:30 first「ただいま 恋愛中」show. It distinguishes the eight scheduled/main performers from surprise appearances by 太田有紀 and 小濱心音 at the final「大声ダイヤモンド」performance, with ten then-active 17期研究生 appearing in that final song. It also reports the set list and paraphrases attributed stage comments, including 佐藤綺星 recalling having watched theater performances before becoming a member. It is an as-run report, not proof that any specific fan attended or viewed an archive.',
    content_sensitivity: 'public_group_stage_and_attributed_member_statements',
    rights_status: 'Factual metadata and paraphrase only; no full setlist reproduction, photos, performance video, lyrics or choreography copied.',
    claims: ['AKB15-C2128'],
  },
  {
    id: 'AKB15-S2021', title: 'AKB48官方：17研究所付費會員限定初日觀覧抽選枠及延期後再申請規則',
    url: 'https://www.akb48.co.jp/news/detailpage/141372126', published_at: '2022-08-17',
    publication_date_status: 'Official notice dated 2022-08-17; directly opened.',
    retrieval_status: 'directly_opened_official_member_lottery_notice', retrieved_at: '2026-11-18',
    source_level: 'A_official_ticket_lottery_terms',
    observed_via: 'AKB48 official notice announces one 17研究所 paid-plan-member-only application pool for the September 4 first show, requiring both a paid plan and an AKB48 Group ID. It gives an August 17–25 23:59 application window, ticket prices of ¥3,200 for general men and ¥2,200 for general women and elementary-to-high-school students, free preschool entry with a required adult companion, and free seating/standing with entry order drawn at the venue. It explicitly requires people who applied before postponement to apply again for this pool. These terms do not prove the full general-ticket pathway, subscription fee amount, lottery odds, success or individual player eligibility.',
    content_sensitivity: 'official_ticket_and_paid_membership_access_terms',
    rights_status: 'Ticket metadata and paraphrase only; no application form, member image, or personal applicant information copied.',
    claims: ['AKB15-C2129'],
  },
];
for (const s of sourceDefs) must(!sources.some((x) => x.id === s.id), `Duplicate source ${s.id}`);
sources.push(...sourceDefs);

const claimDefs = [
  {
    id: 'AKB15-C2128',
    claim: 'ガルポ！的2022-09-06同期現場報道記錄「ただいま 恋愛中」初日於9月4日18:30在AKB48劇場舉行，八名主要出演者以外，太田有紀與小濱心音在安可尾聲驚喜現身，與其餘成員合演「大声ダイヤモンド」。因此「八名公布出演」與「十名在末曲同台」是兩個範圍，不能寫成十人全場出演；同期報道亦歸屬佐藤綺星公開提及自己過去曾到場看劇場公演。',
    source_ids: ['AKB15-S195','AKB15-S197','AKB15-S196','AKB15-S2020'],
    event_date: '2022-09-04/2022-09-06', known_since: '2022-09-06',
    date_precision: 'official dated cast schedule, official activity-end date and next-day-plus-two recap of the as-run stage',
    verification_status: 'official eight-person cast and Hasegawa 2022-08-28 activity end; contemporaneous report confirms two surprise encore appearances and ten people in final song',
    scope: 'Do not describe 太田有紀 or 小濱心音 as principal performers of the full stage; count their encore as one shared public 2022 theater topic. The public stage recollection is attributed to 佐藤綺星, not a direct fan interaction.',
    content_sensitivity: 'public_stage_performance_and_member_attributed_recollection',
  },
  {
    id: 'AKB15-C2129',
    claim: 'AKB48官方2022-08-17公告，延期後的9月4日初日另設「AKB48 17研究所！」付費方案會員限定観覧申込枠，該枠另須AKB48グループID，申請期為8月17日至25日23:59；先前在延期前申請過此限定枠者仍須重新申請。該公告列票價、未就學兒童陪同及自由席／入場排序抽籤條款，但不給中選率；此為特定會員限定枠，不能當作全場唯一售票路徑，亦不證玩家付費或中選。',
    source_ids: ['AKB15-S2021'], event_date: '2022-08-17/2022-08-25/2022-09-04', known_since: '2022-08-17',
    date_precision: 'official member-only application window and scheduled performance time',
    verification_status: 'directly opened official announcement; ticket price and application rules apply to this named pool only',
    scope: 'General ticket terms, 17研究所 subscription price at this date, draw odds, successful applicants and individual access remain unknown.',
    content_sensitivity: 'ticket_price_and_paid_member_application_metadata',
  },
];
for (const c of claimDefs) must(!claims.some((x) => x.id === c.id), `Duplicate claim ${c.id}`);
claims.push(...claimDefs);

for (const x of [announced, postponed, rescheduled, held]) {
  x.related_event_ids = [...new Set([...(x.related_event_ids ?? []), ...Object.values(eventIds).filter((id) => id !== x.id)])];
}
announced.arc_summary = '2022-07-17 announcement of August 16 -> 2022-08-09 postponement -> 2022-08-17 new September 4 date and cast -> September 4 performance listed by the official archive and described in an as-run report. These are four updates in one life-history arc, not four guaranteed encounters.';
postponed.playability = 'research_only; the changed date may collide with a planned day off, shift roster, exam or family duty. The player may cancel plans, keep following, substitute a free news route, or lose interest; there is no mandatory sadness or financial penalty.';
postponed.narrative_design_candidate = {
  implementation_status: 'not_implemented_research_only',
  arc_id: '17th_generation_theater_first_stage_date_change',
  stages: [
    { event_id: eventIds.announced, player_window: 'A player can tentatively mark 2022-08-16, but neither a ticket nor a leave request is assumed.' },
    { event_id: eventIds.postponed, player_window: 'The announced first date is cancelled before performance. A player can release a shift request, leave it pending, or move attention elsewhere; no individual illness is named.' },
    { event_id: eventIds.rescheduled, player_window: 'The new date is 2022-09-04 18:30. The published eight-person cast differs from the earlier planned list; 長谷川新奈 is listed absent for academic reasons, then her separate official activity-end date is 2022-08-28.' },
    { event_id: eventIds.held, player_window: 'The venue show happened; the next-day archive listing and later report permit delayed discovery without proving the player could access either.' },
  ],
  routes: [
    { id: 'work_shift_or_leave', condition: 'The player has shift work or scarce paid leave.', outcome: 'The first schedule change can cost an opportunity or clear a shift; the player can keep or release a leave request without being penalized by the game.' },
    { id: 'school_and_care', condition: 'The player has an exam, family care or household duties around the two dates.', outcome: 'Choose a later public report, archive if accessible, a different hobby, or no action.' },
    { id: 'regional_travel', condition: 'The player lives outside Tokyo or abroad.', outcome: 'Travel time and budget shape whether the player considers the venue; actual travel cost, geographic ticket eligibility and overseas stream access remain unknown.' },
    { id: 'specific_paid_member_lottery', condition: 'The player already has or chooses to obtain the 17研究所 paid plan and group ID in time.', outcome: 'The player may apply again for this one paid-plan-member pool; entry, cost of subscription at that date, result and win are not guaranteed.' },
    { id: 'report_or_archive', condition: 'The player does not attend or cannot change a schedule.', outcome: 'Later read the official listing and a report about the two surprise encore appearances; access and whether the player encounters it remain conditional.' },
    { id: 'no_trigger_or_skip', condition: 'The player is not following AKB at the time or declines the scene.', outcome: 'No encounter and no penalty; a later generation or another interest can become the entry point.' },
  ],
  memory_echo: {
    candidate: 'The date moved twice in the player’s calendar, then the final song unexpectedly included two members outside the principal eight-person list.',
    unlock_basis: 'Only after encountering at least one schedule notice and the later as-run report or archive; no spending or attendance required.',
  },
  member_choice: 'After the reported stage, if player interest has accumulated, offer the full ten-person active 17期 list for that date, an optional short random shortlist, a delayed choice after more public work, follow-the-group-without-a 推し, or skip. This is a proposal; candidate probabilities are not researched or implemented.',
};
rescheduled.access = {
  ...(rescheduled.access ?? {}),
  scheduled_performance: '2022-09-04 18:30 JST',
  announced_main_cast: ['佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'],
  長谷川新奈: { announced_absence_reason: 'academic reasons, attributed to the official schedule notice', separate_activity_end: '2022-08-28', source_ids: ['AKB15-S195','AKB15-S197'], interpretation: 'Do not turn the absence into a diagnosis or infer the later withdrawal before its official announcement.' },
  member_only_lottery: {
    pool: 'AKB48 17研究所！ paid-plan members', source_id: 'AKB15-S2021',
    application_window: '2022-08-17 through 2022-08-25 23:59 JST',
    requirements: ['active paid plan at time of application', 'AKB48グループID'],
    reapplication_required_after_postponement: true,
    ticket_price_yen_by_category: { general_men: 3200, general_women: 2200, elementary_to_high_school_students: 2200, preschool_children: 0 },
    preschool_companion_required: true,
    seat_and_entry: 'free seating / standing; entrance order drawn at venue',
    lottery_odds: 'unknown', win_or_attendance: 'unknown',
    plan_subscription_price_at_application_date: 'unknown in this notice',
    general_ticket_path: 'not described in this member-only-pool notice; other route unknown here',
  },
  hasegawa_activity_end_event: eventIds.hasegawa,
};
held.source_ids = [...new Set([...held.source_ids, 'AKB15-S2020', 'AKB15-S2021'])];
held.claim_ids = [...new Set([...held.claim_ids, 'AKB15-C2128', 'AKB15-C2129'])];
held.member_names_ja = ['佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'];
held.special_appearance_member_names_ja = ['太田有紀','小濱心音'];
held.full_cast_scope = 'Eight named principal performers on the official revised cast; two additional surprise performers in the final「大声ダイヤモンド」song only, per Galpo’s contemporary report. Do not list all ten as full-show principal cast.';
held.actual_attendance = 'The 2022-09-04 show took place at 18:30. Galpo reports eight principal performers and surprise appearances by 太田有紀 and 小濱心音 in the final song; this confirms ten people on that finale, not ten principal performers throughout. The official archive list confirms a recording listing; individual access/viewing remains unknown.';
held.access = {
  ...(held.access ?? {}),
  start_time_jst: '18:30',
  principal_cast_count: 8,
  final_song_cameo_names: ['太田有紀','小濱心音'],
  final_song: '大声ダイヤモンド',
  final_song_performer_count_reported: 10,
  official_archive_listing: 'listed the day after the show; individual account, territory and replay access unknown',
  individual_fan_attendance: 'unknown',
};
held.playability = 'research_only; possible routes are applying to the specific member-only lottery before its deadline, another ticket path if separately verified, reading a later report, using an archive if actually accessible, or skipping. Eight principal performers and two final-song surprise guests are distinct roles; no individual player access or member response is claimed.';
held.narrative_design_candidate = {
  implementation_status: 'not_implemented_research_only',
  player_experience: 'A delayed theater debut becomes a calendar story: an August date disappears, a September date arrives with a changed lineup, and the report later reveals two surprise guests joined only the finale. The player can be present for none of it and still encounter a later account.',
  member_story_anchor: '佐藤綺星’s public recollection of once attending theater before becoming a member creates a sourced fan-to-stage echo; this is her public memory, not an invitation or personal relationship with the player.',
  access_tradeoff: 'The named 17研究所 member-only lottery requires a paid plan, Group ID, and a second application after postponement; a paid plan is only one route and does not guarantee a seat. Keep general ticket routes unknown unless separately sourced.',
  routes: postponed.narrative_design_candidate.routes,
  memory_badge: { title: '予定表に残った初日', unlock: 'The player knows an announced date changed and later learns which show occurred; no purchase, leave loss or attendance is required.' },
};
rescheduled.narrative_design_candidate = {
  implementation_status: 'not_implemented_research_only',
  description: 'The new date creates a fresh choice after the prior plan is cancelled. The public cast list and specific paid-member application pool may prompt attention, but do not assume the player had applied before.',
  choices: ['consider the new date', 'apply to the named member-only lottery if conditions fit', 'look for another verified ticket route', 'wait for a report/archive', 'follow other 17期 activities', 'skip'],
  lottery_odds_and_subscription_price: 'unknown',
};

const personByName = (name) => coverage.members.find((x) => x.name_ja === name);
const yearByPerson = (id, year) => coverage.member_years.find((x) => x.member_id === id && x.year === year);
const addedMemberRows = [];
for (const [name, role, person] of [
  ['太田有紀', '同期現場報道記錄她不是八名主要出演者之一，而是在安可尾聲與小濱心音驚喜出場，參與最後的「大声ダイヤモンド」。', 'c79371a863ff'],
  ['小濱心音', '同期現場報道記錄她不是八名主要出演者之一，而是在安可尾聲與太田有紀驚喜出場，參與最後的「大声ダイヤモンド」。', '3d03a7010790'],
]) {
  const canonical = personByName(name);
  must(canonical?.id === `akb-person:${person}`, `Canonical identity mismatch for ${name}`);
  const row = {
    id: `akb15-member-2022-theater-debut-encore-${name}-2022-09-04`,
    generation: 17, cohort: '17期', member_id: canonical.id, member_name_ja: name,
    event_date: '2022-09-04', event_year: 2022, announcement_date: '2022-08-17', known_since: '2022-09-06',
    kind: 'member_named_surprise_appearance_in_theater_debut_final_song',
    topic_group: '17th_generation_theater_stage_debut',
    related_event_id: eventIds.held,
    related_event_ids: [eventIds.announced, eventIds.postponed, eventIds.rescheduled, eventIds.held],
    source_ids: ['AKB15-S195','AKB15-S196','AKB15-S2020'],
    claim_ids: ['AKB15-C194','AKB15-C195','AKB15-C2128'],
    verification_status: 'contemporaneous report confirms a surprise appearance in the final encore song; not a principal-cast or full-show claim',
    content_sensitivity: 'public_member_performance_metadata',
    member_year_counted: true,
    research_target_tier: 'one shared sourced event topic in a point-year; non-mandatory target',
    participation_role: role,
    playability: 'research_only; the player may discover this by viewing an accessible stream/archive or reading later public coverage; no private reaction or guaranteed access.',
    date_precision: 'day-specific contemporaneous as-run report',
    scope_note: 'This is one 17期 shared theater-debut topic. The member appeared in the final「大声ダイヤモンド」encore only, not in the eight-person principal set. Dated work establishes 2022 presence but does not set a formal membership interval.',
  };
  must(!memberEvents.some((x) => x.id === row.id), `Duplicate member event ${row.id}`);
  memberEvents.push(row); addedMemberRows.push(row);
  const yearRow = yearByPerson(canonical.id, 2022);
  must(yearRow && yearRow.counted_topic_ids.length === 2 && !yearRow.counted_topic_ids.includes('17th_generation_theater_stage_debut'), `Expected an existing two-topic 2022 row for ${name}`);
  yearRow.counted_topic_ids.push('17th_generation_theater_stage_debut');
  yearRow.counted_topic_count = yearRow.counted_topic_ids.length;
  yearRow.interval_source_ids = [...new Set([...yearRow.interval_source_ids, 'AKB15-S2020'])];
  yearRow.supporting_date_facts = yearRow.supporting_date_facts ?? [];
  yearRow.supporting_date_facts.push({
    fact_type: 'date_specific_public_activity_presence', date_value: '2022-09-04', date_precision: 'day',
    source_ids: ['AKB15-S2020'], claim_ids: ['AKB15-C2128'],
    status: `Contemporaneous report names ${name} in a surprise appearance during the final song of the 17期 theater debut.`,
    interpretation: 'Exact public performance evidence; no formal start/end date or full-show principal-cast role inferred.',
  });
  const existingDate = roster.date_evidence.some((x) => x.member_id === canonical.id && x.date_value === '2022-09-04' && x.fact_type === 'date_specific_public_activity_presence');
  must(!existingDate, `Duplicate H478 date fact for ${name}`);
  roster.date_evidence.push({
    member_id: canonical.id, cohort_label: '17期', cohort_path_labels: ['17期'],
    fact_type: 'date_specific_public_activity_presence', date_value: '2022-09-04', date_precision: 'day',
    source_ids: ['AKB15-S2020'], status: `Named in the final-song surprise appearance at the 17期 theater debut according to the 2022-09-06 performance report.`,
    interpretation: 'Exact date of public stage work; the report does not say this person performed the complete principal stage.',
  });
}
for (const row of coreRows) {
  row.source_ids = [...new Set([...row.source_ids, 'AKB15-S2020'])];
  row.claim_ids = [...new Set([...row.claim_ids, 'AKB15-C2128'])];
  row.participation_role = `${row.participation_role} Galpo同期報道另記8名主要出演者在安可前的演目；本列不含兩位只在最後歌曲驚喜現身的成員。`;
  row.related_event_ids = [...new Set([...row.related_event_ids, eventIds.announced, eventIds.postponed, hasegawa.id])];
}
const airiStage = coreRows.find((x) => x.member_name_ja === '佐藤綺星');
if (airiStage) airiStage.participation_role += ' 同一報道記其公開回憶自己過去曾入場觀看AKB48劇場公演，這是她本人公開敘述。';

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;

const stat = '2018來源／2122主張／1523團體事件／5354成員候選；421身份／1282點狀人年（完整分母unknown）／3565日期證據；矩陣466列／465 checks／448 gap。';
const reportLines = [
  '# H478｜初日改期：八位主要出演者、兩位安可驚喜與付費抽選枠',
  '',
  '驗收待跑；本批research-only，沒有runtime、存檔或replay改動。',
  '',
  '## 日期、出演與入場範圍',
  '',
  '- 資料庫已分別保存7月17日原定8月16日、8月9日宣布延期、8月17日改期至9月4日18:30，以及翌日官方配信檔案索引。本批不新增另一個「初日事件」，而是把四個日期連成一條可能影響玩家行事曆的延後回響。',
  '- 8月17日AKB48官方另公告一個「17研究所」付費方案會員限定觀覧抽選枠：須有付費方案及AKB48グループID，申請期8月17日至25日23:59。曾在延期前申請過這個限定枠的人仍要重新申請。該公告列出票價及自由席／站立席、開場時抽入場順序；它沒有給抽選率，也沒有證明這是一般售票以外的唯一途徑。此枠是否值得付費，取決於玩家時間、預算與當時已否是會員，結果仍是抽選。',
  '- 官方改期名單列八位主要出演者；同期現場報道再揭示太田有紀、小濱心音在安可尾聲驚喜登場，與其餘成員合演「大声ダイヤモンド」。因此不能把八名公布出演者改寫成十人全場演出；太田與小濱在本批各補一項有來源的共享公演題材，並使用既有2022人年，不新增人年。',
  '- 長谷川新奈曾在改期預告中以學業原因列為休演，官方另記她活動於8月28日結束；她不在9月4日的十人安可中。這兩件事保持不同日期與狀態，不把較早的休演預告倒推為退隊。',
  '- 現場報道亦歸屬佐藤綺星公開回憶自己過去曾看劇場公演、如今站上同一舞台。這是她本人接受報道時的公開回憶，不是對某位玩家的招呼或真實私人感情。',
  '',
  '## 遭遇與玩法提案（未實作）',
  '',
  '「8月16日」先出現在日程表；原來準備請假的玩家，可能8月9日才得知公演延期。有人可以撤回請假、有人已換好班、有人把追劇安排暫擱，也有人完全不介意改期。翌週公布新日期及八人名單時，玩家再衡量交通、工作、課業、家庭、票價、付費會員資格與重新申請的時間。這些變數改變玩家是否有機會接觸事件，不保證入場或抽中。',
  '',
  '2022年9月4日演出後，玩家可能看得到官方檔案索引，亦可能只在9月6日媒體報道中發現兩位未列在主要出演名單的研究生在最後一曲加入。只想讀免費報道、不買會員、沒有假、住得遠、未聽過AKB或選擇看別的興趣，都是正常分支。任何補看仍要以玩家所在地與當時平台可及性為條件。',
  '',
  '若玩家記得「日期曾改、限定枠要重申請、最後十人只在末曲同台」，回顧可留紀念標記「予定表に残った初日」。它不獎勵請假損失、付費、被抽中或熬夜；玩家也能只記得日期改過，或完全略過。若累積了對17期的興趣，後續可讓玩家從當時十名活躍成員全名單選推し、看一組暫時候選、延後至更多工作出現、維持無推狀態，或不選。此排序與隨機候選概率未研究、未實作。',
  '',
  '## 更新、驗收與缺口',
  '',
  '- 新增2來源／2主張；串連四個已存在團體事件並補足限定抽選條款及實演名單範圍；更新八位主要出演成員的既有題材列；新增太田有紀、小濱心音兩筆共享題材及兩筆9月4日精確公開工作證據。新增0身份／0人年，更新兩個既有人年。',
  '- 演出來源把「八名主要出演」與「安可末曲十人」分層；官方限定抽選只代表一個付費會員申請枠，不推中選率或全場票務完整性。',
  '- AKB48 2022年原延期公告與改期頁當前直連回傳404；本批保存既存官方摘錄與來源記錄，另用仍可直接開啟的官方會員限定申請公告及同期現場報道補核。一般售票路徑、月費、抽選率、個別觀眾與存檔地區可及性unknown。',
  `- ${stat}`,
  '- Research-only；runtime／存檔／replay／凍結v0.11未改。指定驗收只證研究資料與凍結檔完整性，不代表玩法已接入或實玩。',
  '- [ガルポ！初日現場報道](https://galpo.info/feature/208/list/5866) · [AKB48官方17研究所限定觀覧枠](https://www.akb48.co.jp/news/detailpage/141372126) · [AKB48官方延期頁（目前404）](https://www.akb48.co.jp/news/detailpage/139491200) · [AKB48官方改期頁（目前404）](https://www.akb48.co.jp/news/detailpage/141362925) · [AKB48官方配信索引（已納來源）](https://www.akb48.co.jp/news/?category=3&date=2022-09-09)',
];
write(reportPath, `${reportLines.join('\n')}\n`);

const evidence = [
  ...sourceDefs.map((x) => `${P.sources}#${x.id}`), ...claimDefs.map((x) => `${P.claims}#${x.id}`),
  ...Object.values(eventIds).map((id) => `${P.events}#${id}`),
  ...coreRows.map((x) => `${P.members}#${x.id}`), ...addedMemberRows.map((x) => `${P.members}#${x.id}`),
];
matrix.rows.unshift({
  id: 'H478', subject: '17期初日改期、付費會員限定再申請與8人主體／10人安可名單',
  year_range: '2022-07-17/2022-09-06', claim_ids: claimDefs.map((x) => x.id), claim_source: P.claims,
  research_status: '2 new sources / 2 claims / 0 new group-event records; four existing dated group events linked / eight existing member rows enriched / two cameo member rows added and counted under one shared topic / two existing point-years updated / two date-specific facts / zero identities or new point-years.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the original date, cancellation, reschedule, and completed stage as separate states in one optional life arc. Keep the official paid-plan-member-only lottery separate from unknown general sales; record its deadline, Group ID requirement, price categories and mandatory reapplication after postponement without implying draw success. Distinguish eight principal cast from two surprise final-song cameos and the separate Hasegawa activity end. Count one shared public topic for Ota and Kohama only; no new person-year. Work/school/care/region/no-trigger/skip routes remain optional; research-only, runtime/save/replay/frozen v0.11 unchanged.',
  evidence, note: 'Unknown: general ticket route, paid-plan fee as of Aug 2022, lottery odds and results, individual attendance, general stream/archive territory access, and how many players had already applied before postponement.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
const allowToken = "'H477'].includes(researchSummary.latest_research_batch)";
const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected cumulative H477 latest-batch guards, found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H477','H478'].includes(researchSummary.latest_research_batch)");
const marker = "const result = {\n  scope: 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough',";
must(validator.includes(marker) && !validator.includes("check('H478 "), 'H478 validator insertion point missing or already present.');
const h478Check = `check('H478 connects the 17期 stage postponement, restricted lottery route and correctly scoped as-run cast',()=>{
 const src=['AKB15-S2020','AKB15-S2021'],cs=['AKB15-C2128','AKB15-C2129'],held=groupEvents.find(x=>x.id==='akb-2022-17th-theater-first-performance-held'),rescheduled=groupEvents.find(x=>x.id==='akb-2022-17th-theater-first-date-rescheduled'),ann=groupEvents.find(x=>x.id==='akb-2022-17th-theater-first-date-announced'),post=groupEvents.find(x=>x.id==='akb-2022-17th-theater-first-date-postponed'),rows=memberEvents.filter(x=>['太田有紀','小濱心音'].includes(x.member_name_ja)&&x.topic_group==='17th_generation_theater_stage_debut'&&x.event_date==='2022-09-04'),r=historyMatrix.rows.find(x=>x.id==='H478'),report=readFileSync(resolve(root,'docs/research/akb-2022-17th-theater-delay-access-and-first-stage-h478.md'),'utf8');
 requireValue(src.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&held&&rescheduled&&ann&&post,'H478 new sources and the four linked stage-date records exist.');
 requireValue(held.member_names_ja.length===8&&held.special_appearance_member_names_ja.join(',')==='太田有紀,小濱心音'&&held.access.final_song==='大声ダイヤモンド'&&held.access.final_song_performer_count_reported===10&&rows.length===2,'H478 keeps eight principal performers distinct from two final-song cameos.');
 requireValue(rescheduled.access.member_only_lottery.reapplication_required_after_postponement===true&&rescheduled.access.member_only_lottery.application_window.includes('2022-08-25')&&rescheduled.access.member_only_lottery.lottery_odds==='unknown'&&rescheduled.access.member_only_lottery.general_ticket_path.includes('unknown'),'H478 records the restricted paid-member pool without implying odds or complete ticketing.');
 requireValue(rows.every(x=>x.member_year_counted===true&&x.claim_ids.includes('AKB15-C2128'))&&['太田有紀','小濱心音'].every(n=>coverageRaw.member_years.find(y=>y.member_id===rows.find(x=>x.member_name_ja===n)?.member_id&&y.year===2022)?.counted_topic_ids.includes('17th_generation_theater_stage_debut'))&&memberRosterRegister.date_evidence.filter(x=>x.date_value==='2022-09-04'&&x.fact_type==='date_specific_public_activity_presence'&&x.source_ids.includes('AKB15-S2020')).length===2,'H478 adds one sourced shared 2022 topic to two existing point-years only.');
 requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1282&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length===5354&&memberRosterRegister.date_evidence.length===3565&&r.runtime_status==='gap'&&r.runtime_verified===false&&historyMatrix.counts.rows>=466&&historyMatrix.counts.checks>=465&&historyMatrix.counts.gap>=448&&researchSummary.h478_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&post.narrative_design_candidate.routes.some(x=>x.id==='work_shift_or_leave')&&post.narrative_design_candidate.routes.some(x=>x.id==='no_trigger_or_skip')&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H478 remains optional, research-only, and denominator-safe.');
});
`;
validator = validator.replace(marker, `${h478Check}${marker}`);

const statLine = stat;
const sections = {
  'PROGRESS.md': `## H478｜初日改期：八位主要出演、兩位安可驚喜與限定抽選（驗收待跑）\n\n- 新增2來源／2主張；連結四筆既有日期事件；補入官方17研究所付費會員限定枠、ID與重申請條款；區分8名主要出演與安可兩位驚喜出場。新增2筆成員共享題材、更新2個既有人年，0身份／0新point-year、2筆日期事實。${statLine}\n- 17研究所會員枠不是已證實的唯一售票路徑；月費、抽選率、個別中選／到場及直播回看地區條件unknown。長谷川新奈8月28日活動終了與較早學業原因休演分開。\n- 指定驗收器待跑；Research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H478研究稿](${reportPath})。\n\n`,
  'TASKS.md': `## H478｜17期劇場初日延期、限定抽選與驚喜安可（研究驗收待跑）\n\n- [x] 串連原定8月16日、8月9日延期、8月17日改至9月4日與官方配信索引，維持各日期語義。\n- [x] 以官方公告核17研究所付費會員限定枠、Group ID、申請期限、票價類別、自由席／入場序與延期後須重申請。\n- [x] 以現場報道核八位主要演出與太田有紀、小濱心音只在最後「大声ダイヤモンド」驚喜登場；補兩人已來源支持的共享工作題材。\n- [x] 寫入工作／學業／家務／地域／免費報道／延後回看／不抽選／略過路線；未接runtime。\n- [ ] 只跑 node scripts/validate-r15-research.mjs；不跑build/game/browser tests。\n\n`,
  'README.md': `## Latest research checkpoint — H478 (research applied; validator pending)\n\nH478 links the existing 17期 first-stage announcement, postponement, reschedule and performance. It adds an official paid-plan-member lottery route with mandatory reapplication and a contemporaneous report clarifying eight principal performers plus two final-song surprise guests. Two existing 2022 member-years gain one shared topic; no new point-years or identities. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H478](${reportPath}).\n\n`,
  'SOURCE_INVENTORY.md': `## H478新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2020 | ガルポ！17期劇場初日現場報道 | https://galpo.info/feature/208/list/5866 | B；確認8名主要演出與太田有紀、小濱心音只在末曲安可驚喜出場；非個人觀眾證據。 |\n| AKB15-S2021 | AKB48官方17研究所付費會員限定觀覧抽選枠 | https://www.akb48.co.jp/news/detailpage/141372126 | A；確認8/17–25申請、Group ID、票價類別、自由席／入場序與延期後須再申請；不給抽選率。 |\n\n`,
  'RESEARCH_REPORT.md': `# H478研究摘要｜17期初日改期與延期後會員抽選\n\n2 new sources / 2 claims / four existing group events linked / eight existing member rows enriched / two cameo rows added and counted under one shared topic / two existing point-years updated / two date facts / zero identities and new point-years. ${statLine} Research-only; validator pending. See [H478](${reportPath}).\n\n`,
  'CODEX_HANDOFF.md': `## Latest checkpoint — H478 (research applied; validator pending)\n- Backup: ${backup}.\n- Four existing date states are linked; the new official application page documents one 17研究所 paid-member pool, Group ID and reapplication after postponement. Do not call it the only ticket route or invent odds/subscription cost.\n- As-run scope: eight principal cast; 太田有紀 and 小濱心音 join the final「大声ダイヤモンド」only. Their two member rows share one 2022 topic and existing point-years. 長谷川新奈’s 8/28 activity end is separate from earlier academic absence.\n- Run only node scripts/validate-r15-research.mjs; no runtime/save/replay changes or game/browser tests.\n\n`,
  'DEBUG_HANDOFF.md': `## Current checkpoint — H478 (research applied; validator pending)\n- Backup: ${backup}; no runtime edits.\n- Preserve the eight-person principal cast, two final-song cameo roles, paid-member lottery pool scope, application deadline and mandatory reapplication. Unknown: general sale route, fee, odds, success and individual archive access.\n- Two counted member topics added; 2022 point-year denominator remains 1,282 known / full denominator unknown.\n- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests.\n\n`,
};
for (const [p, block] of Object.entries(sections)) write(p, block + read(p));

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H478', latest_research_batch_note: 'H478 links the 17期 theater debut date changes to one documented member-only lottery and an as-run distinction between eight main performers and two final-song guests; no ticket odds, success or audience access inferred.',
  latest_batch_sources_added: 2, latest_batch_sources_reused: 4, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 4,
  latest_batch_member_event_rows_added: 2, latest_batch_member_event_rows_updated: 8,
  latest_batch_member_event_candidates_added: 2, latest_batch_member_event_candidates_counted: 2,
  latest_batch_member_years_added: 0, latest_batch_member_years_updated: 2, latest_batch_identities_added: 0,
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 2,
  latest_batch_runtime_changed: false,
  latest_batch_member_year_names: ['太田有紀','小濱心音'], latest_batch_new_member_year_names: [], latest_batch_member_year_names_updated: ['太田有紀','小濱心音'],
  latest_research_batch_counts: { sources: 2, sources_reused: 4, claims: 2, group_events_added: 0, group_events_updated: 4, member_event_rows_added: 2, member_event_rows_updated: 8, member_event_candidates_added: 2, member_event_candidates_counted: 2, member_years_added: 0, member_years_updated: 2, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 2, matrix_rows_added: 1, annual_topic_counts_added: 2 },
  h478_sources_added: 2, h478_sources_reused: 4, h478_claims_added: 2, h478_group_events_added: 0, h478_group_events_updated: 4,
  h478_member_rows_added: 2, h478_member_rows_updated: 8, h478_member_rows_counted: 2, h478_point_years_added: 0, h478_point_years_updated: 2,
  h478_date_facts_added: 2, h478_identities_added: 0, h478_runtime_changed: false, h478_backup: backup, h478_validated: false,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_partial_mechanism: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts, current_history_matrix: { ...matrix.counts },
});
summary.research_validation_passed = null; summary.research_validation_failed = null;
summary.research_validation_note = 'Pending H478; research-data and frozen-v0.11 integrity only, not runtime or gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents);
put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator);
console.log(JSON.stringify({ batch: 'H478', backup, sources_added: 2, claims_added: 2, group_events_added: 0, group_events_updated: 4, member_rows_added: 2, member_rows_updated: 8, member_rows_counted: 2, point_years_added: 0, point_years_updated: 2, date_evidence_rows_added: 2, identities_added: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, member_events: memberEvents.length, identities: coverage.members.length, point_years: coverage.member_years.length, date_evidence: roster.date_evidence.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gap: matrix.counts.gap }, validator: 'pending', research_only: true, runtime_changed: false }, null, 2));
