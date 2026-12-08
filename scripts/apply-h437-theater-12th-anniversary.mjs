import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H437-2026-11-17-preapply';
const d = 'data/research/2026-10-25-akb-milestones/';
const c = 'data/research/2026-10-25-member-chronology/';
const f = {
  sources: d + 'sources.json', claims: d + 'claims.json', events: d + 'events.json', member: d + 'member-events.json',
  coverage: c + 'member-year-coverage.json', roster: c + 'member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-theater-12th-anniversary-stage-access-and-shuffle-h437.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backupFiles = Object.values(f).filter(x => x !== f.report);
const sids = Array.from({ length: 4 }, (_, i) => 'AKB15-S' + (1789 + i));
const cids = Array.from({ length: 7 }, (_, i) => 'AKB15-C' + (1841 + i));
const shuffleId = 'akb-2017-team8-concurrent-team-assignment-announced';
const eventIds = [
  'akb-2017-theater-12th-anniversary-ticket-access-2017-12-08',
  'akb-2017-theater-12th-anniversary-performance-as-run-2017-12-08',
  'akb-2017-theater-12th-anniversary-stream-announcement-2017-12-08',
  'akb-2021-theater-12th-anniversary-dmm-revival-2021-11-30',
];
const topic = 'akb_2017_theater_12th_anniversary_and_new_team_captains';
const people = [
  { name: '横山由依', role: '柏木由紀、渡辺麻友とともに開演前に劇場の柱へ12本目のテープを貼ったと同期報道が記録。', claim: 2 },
  { name: '柏木由紀', role: '横山由依、渡辺麻友とともに開演前に劇場の柱へ12本目のテープを貼ったと同期報道が記録。', claim: 2 },
  { name: '渡辺麻友', role: '開演前の柱へのテープ貼りに参加し、後半で最後の曲を紹介したと同期報道が記録。', claim: 2 },
  { name: '岡部麟', role: '新Team A隊長に指名された場面と、本人の公開された戸惑いの反応が同期報道に記録。', claim: 3 },
  { name: '込山榛香', role: '新Team K隊長に指名され、15期生として「次世代」から「今」への移行を語ったと同期報道が記録。', claim: 3 },
  { name: '武藤十夢', role: '武藤小麟との新Team K同隊配置に関する公開コメントが同期報道に記録。', claim: 3 },
  { name: '高橋朱里', role: '新Team B隊長に指名されたと同期報道が記録。', claim: 3 },
  { name: '村山彩希', role: '新Team 4隊長に指名されたと同期報道が記録。', claim: 3 },
];

const rt = p => readFileSync(resolve(root, p), 'utf8');
const rj = p => JSON.parse(rt(p));
const wt = (p, x) => writeFileSync(resolve(root, p), x, 'utf8');
const wj = (p, x) => wt(p, JSON.stringify(x, null, 2) + '\n');
const must = (x, m) => { if (!x) throw Error(m); };
const uniq = (a, x) => { if (!a.includes(x)) a.push(x); };
const add = (a, xs) => xs.forEach(x => uniq(a, x));
const replace = (t, a, b, m) => { must(t.includes(a), m); return t.replace(a, b); };
const insertAfter = (t, a, b, m) => replace(t, a, a + b, m);
const src = (id, title, url, date, dateStatus, retrieval, level, observation, claimIds) => ({
  id, title, url, published_at: date, publication_date_status: dateStatus, retrieved_at: '2026-11-17',
  retrieval_status: retrieval, source_level: level, observed_via: observation, content_sensitivity: 'public_event_or_product_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no images, music, video or full transcript copied.', claims: claimIds,
});
const cl = (id, text, sourceIds, eventDate, knownSince, precision, status, scope) => ({
  id, claim: text, source_ids: sourceIds, event_date: eventDate, known_since: knownSince,
  date_precision: precision, verification_status: status, scope,
});
const ev = (id, date, known, kind, title, sourceIds, claimIds, verification, actual, access, scope) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: date, known_since: known,
  kind, title, source_ids: sourceIds, claim_ids: claimIds, verification_status: verification,
  actual_attendance: actual,
  playability: 'research_only; the player may apply, miss the notice, be unable to leave work or school, lose the lottery, use a verified later replay window, or skip. No route is guaranteed and no private member response is inferred.',
  access, scope_note: scope,
});

const sources = rj(f.sources), claims = rj(f.claims), events = rj(f.events), memberEvents = rj(f.member);
const coverage = rj(f.coverage), roster = rj(f.roster), summary = rj(f.summary), matrix = rj(f.matrix);
let validator = rt(f.validator);
const priorRevivalSource = sources.find(x => x.id === 'AKB15-S995');
must(priorRevivalSource, 'H437 must reuse the already-registered official 2021 DMM revival source.');
add(priorRevivalSource.claims, [cids[6]]);
const backupExists = existsSync(resolve(root, backup));
const backupMatches = !backupExists || backupFiles.every(p => existsSync(resolve(root, backup, p)) && rt(p) === readFileSync(resolve(root, backup, p), 'utf8'));
must(sources.length === 1786 && claims.length === 1833 && events.length === 1354 && memberEvents.length === 4570 &&
  summary.latest_research_batch === 'H436' && summary.latest_batch_runtime_changed === false &&
  coverage.counts.known_verified_member_year_records === 1137 && coverage.counts.verified_member_year_denominator === null &&
  roster.date_evidence.length === 3034 && matrix.counts.rows === 424 && matrix.counts.checks === 423 && matrix.counts.gap === 406 &&
  !existsSync(resolve(root, f.report)), 'H437 preflight differs from accepted H436; refusing append.');
must(backupMatches && !matrix.rows.some(x => x.id === 'H437') && sids.every(x => !sources.some(y => y.id === x)) &&
  cids.every(x => !claims.some(y => y.id === x)) && eventIds.every(x => !events.some(y => y.id === x)), 'H437 IDs, report or backup mismatch.');
const shuffle = events.find(x => x.id === shuffleId);
must(shuffle && !shuffle.source_ids.includes(sids[1]) && !shuffle.claim_ids.includes(cids[3]), 'H437 expected the existing shuffle event to be present and not yet enriched.');
for (const p of people) {
  const m = coverage.members.find(x => x.name_ja === p.name);
  must(m && !m.member_event_candidates.some(x => x.topic_group === topic), 'H437 identity/topic precondition failed: ' + p.name);
}
for (const [p, anchor] of [
  [f.readme, '# AKB48 オタクの一生 — 專案入口\n'], [f.progress, '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n'],
  [f.tasks, '# TASKS.md — Codex 全專案執行路線圖\n'], [f.reportIndex, '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n'],
  [f.inventory, '# R15 Source Inventory\n'], [f.handoff, '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n'],
  [f.debug, '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）'],
]) must(rt(p).includes(anchor), 'H437 documentation anchor missing: ' + p);
if (!backupExists) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const p of backupFiles) {
    const dest = resolve(root, backup, p);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(resolve(root, p), dest);
  }
}

const sourceRows = [
  src(sids[0], 'AKB48官方：劇場12周年特別記念公演出演預告及票務規則', 'https://www.akb48.co.jp/news/detailpage/17206180', '2017-12-03', 'Official page displays 2017-12-03; event scheduled for 2017-12-08 18:30 JST.', 'official_cast_and_ticket_notice_directly_opened', 'A_official_scheduled_cast_and_ticket_notice', 'Lists planned cast subject to change, ticket prices by listed category, cash-only payment, Ticket Center application, eligible annual entry rights, lobby restrictions and monitor re-lottery. It does not prove individual application, selection or attendance.', [cids[0], cids[1]]),
  src(sids[1], 'TV LIFE：劇場12周年特別記念公演當日演出與組閣報道', 'https://www.tvlife.jp/entame/151126', '2017-12-08', 'TV LIFE page dated 2017-12-08.', 'same_day_as_run_and_announcement_report_directly_opened', 'B_contemporaneous_completed_event_report', 'Reports the anniversary performance, the pillar-tape moment, 16期 and Team 8 songs, team sections and MC, then shuffle announcement and named captain/public comment moments. It does not provide a full as-run cast list.', [cids[2], cids[3]]),
  src(sids[2], 'MANTANWEB：劇場12周年公演後的組閣結果與新體制預定', 'https://mantan-web.jp/article/20171209dog00m200014000c.html', '2017-12-09', 'MANTANWEB displays 2017-12-09 17:47 JST.', 'next_day_report_directly_opened', 'B_contemporaneous_followup_report', 'Confirms the event and shuffle, concurrent-role cancellations, continuing Team 8 activities and an expected spring start for the new structure; the stated future timing is a plan, not proof of actual implementation.', [cids[4]]),
  src(sids[3], 'AKB48官方索引：劇場12周年特別記念公演配信公告', 'https://www.akb48.co.jp/news/?category=3&date=2017-12-08', '2017-12-08', 'Official category-index search result displays a stream notice dated 2017-12-08; direct route returned cache miss.', 'official_archive_index_search_result_direct_route_cache_miss', 'A_official_stream_listing_search_index', 'The official search index says the 2017-12-08 12th-anniversary performance would be streamed. Direct page unavailable in this retrieval; this is a listing/offer, not proof of a completed stream or access by a specific viewer.', [cids[5]]),
];
const claimRows = [
  cl(cids[0], '官方於12月3日排定12月8日18:30舉行劇場12周年特別公演，列出按隊伍分類的預定出演名單，並明言名單可能變更；票價為一般男性¥3,100、女性及小中高校生¥2,100、未就學兒童免費且須成人陪同，僅收日圓現金，經Group Ticket Center申請。', [sids[0]], '2017-12-08', '2017-12-03', 'scheduled event and ticket notice', 'official_scheduled_cast_and_ticket_terms', 'The cast is a plan and ticket terms are an offer; neither proves actual attendance or player eligibility/result.'),
  cl(cids[1], '官方公告100MVP入場不適用，但2017年度100發100中及下半年100發98中權利可用；17:45起限制大廳進入。只有一般、家庭情侶或女性中學生枠事前申請後，既非當選亦非候補當選者才可再抽大廳monitor觀演；已買候補票而未入場者優先，其後按monitor中選號碼安排。', [sids[0]], '2017-12-08', '2017-12-03', 'published application and monitor access rules', 'official_ticket_lottery_and_lobby_terms', 'Do not infer application volume, odds, a personal win, or permission for unselected walk-ins.'),
  cl(cids[2], 'TV LIFE同日報道：開演前橫山由依、柏木由紀及渡辺麻友為劇場兩根柱貼上第12條膠帶；16期研究生以初原創曲「抱きつこうか？」開場，Team 8接續演出「夢へのルート」「生きることに熱狂を！」「47の素敵な街へ」，其後Team 4、K、B、A各有隊伍段落及回顧年度的MC。', [sids[1]], '2017-12-08', '2017-12-08', 'same-day as-run report', 'anniversary_stage_sequence_and_named_opening_roles', 'Paraphrase only; reported group segments do not constitute a complete individual roster or player attendance.'),
  cl(cids[3], 'TV LIFE記載演出12曲後，渡辺麻友介紹下一曲時，Top Lead及劇場支配人細井孝宏登場並宣布組閣；報道具名岡部麟、込山榛香、高橋朱里、村山彩希為新隊長，並記錄武藤十夢談及與武藤小麟同隊。這些是當日公開宣布／報道反應，不代表新隊伍即日生效。', [sids[1]], '2017-12-08', '2017-12-08', 'same-day announcement report', 'shuffle_announcement_and_named_public_roles', 'Member reactions are attributed to the outlet; no fabricated private response or individual fan relationship.'),
  cl(cids[4], 'MANTAN翌日報道確認跨團兼任解除與新隊伍安排，Team 8活動會繼續，並稱新體制預計翌年春季開始、第3回AKB48集團Draft會議將以新隊伍進行。這是截至12月9日的預定，不據此回填實際生效日。', [sids[2]], '2017-12-08', '2017-12-09', 'next-day report of announced future plan', 'shuffle_confirmation_and_future_start_plan', 'Keep announcement date and expected future implementation separate; existing Team 8 event remains the shared assignment record.'),
  cl(cids[5], 'AKB48官方新聞索引在2017-12-08列出「AKB48劇場12周年特別記念公演を配信！」。直達索引頁在本次檢索回應cache miss；因此只證明官方索引曾列配信路徑，不證實實際配信完成、觀看資格或觀眾收看。', [sids[3]], '2017-12-08', '2017-12-08', 'official index listing; direct route unavailable', 'official_stream_notice_search_index_only', 'Do not promote an index listing to as-run streaming or individual viewer access.'),
  cl(cids[6], '官方2021-11-30公告把2017-12-08劇場12周年公演列入11月30日18:00至12月12日23:59的DMM復刻配信；需AKB48 LIVE!! ON DEMAND月額見放題會員，沒有單件購買。這是當年錯過者的一段後續付費觀看窗口，不證明個人訂閱、觀看或地域可用性。', ['AKB15-S995'], '2021-11-30/2021-12-12', '2021-11-30', 'official retrospective paid archive window', 'official_later_revival_offer_and_membership_access', 'This historical offer expired in 2021; it does not describe present availability.'),
];

const eventRows = [
  ev(eventIds[0], '2017-12-08', '2017-12-03', 'theater_anniversary_ticket_and_monitor_access_offer', '劇場周年公演票價之外：候補、權利券與大廳再抽', [sids[0]], [cids[0], cids[1]], 'Official schedule and ticket terms directly opened; planned cast may change.', 'The notice is a scheduled event and application offer; individual applications, lottery outcomes and attendance are not recorded.', {
    scheduled_start_jst: '18:30', venue: 'AKB48劇場, 秋葉原', application_channel: 'AKB48グループチケットセンター', ticket_price_jpy: { general_male: 3100, general_female: 2100, elementary_to_high_school: 2100, preschool: 0 }, cash_only: true,
    preschool_companion_required: true, eligible_rights: ['2017年100発100中権利', '2017年下半期100発98中権利'], excluded_right: '100MVP入場', lobby_restricted_from_jst: '17:45', monitor_relottery_requires_prior_application: true,
    monitor_relottery_initial_result_must_be: ['not selected', 'not cancel-wait selected'], monitor_priority: ['cancel-wait ticket purchased but not admitted', 'monitor winner by winning number'], scheduled_cast_subject_to_change: true,
  }, 'A low-cost listed category does not guarantee a seat; the monitor path still requires a prior eligible application and a second lottery.'),
  ev(eventIds[1], '2017-12-08', '2017-12-08', 'theater_anniversary_performance_as_run', '16期開場、Team 8三曲、四隊MC，十二周年舞台迎來臨場組閣', [sids[1]], [cids[2], cids[3]], 'TV LIFE same-day report documents completed stage sequence and named public roles.', 'The anniversary performance and reported sequence occurred; the article is not a full as-run cast list. The individually named roles are limited to its described scenes.', {
    venue: 'AKB48劇場, 秋葉原', pillar_tape: { count: 12, named_members: ['横山由依', '柏木由紀', '渡辺麻友'], timing: 'before the performance' },
    opening_group: 'AKB48 16期研究生', opening_song: '抱きつこうか？', team8_songs: ['夢へのルート', '生きることに熱狂を！', '47の素敵な街へ'], team_order_after_team8: ['Team 4', 'Team K', 'Team B', 'Team A'], shuffle_announced_after_reported_songs: 12,
    named_roles: ['岡部麟: Team A captain announced', '込山榛香: Team K captain announced', '高橋朱里: Team B captain announced', '村山彩希: Team 4 captain announced', '武藤十夢: public comment on same-team assignment with 武藤小麟'],
  }, 'The same anniversary can be a 16期 first-song memory, a Team 8 regional-song moment, a yearly team reflection, or an unexpected future-team announcement. Those are design entry points, not fixed player memories.'),
  ev(eventIds[2], '2017-12-08', '2017-12-08', 'official_stream_listing_announcement', '官方索引列出配信：遠方粉絲可能先看到公告而非劇場現場', [sids[3]], [cids[5]], 'Official search-index listing only; original route returned cache miss.', 'A stream listing is documented; completed stream delivery and any viewer are not confirmed.', { stream_listing: true, original_page_opened: false, stream_as_run_verified: false, viewer_access_verified: false }, 'Keep as an optional access candidate, not a guaranteed free stream or geoblocking assumption.'),
  ev(eventIds[3], '2021-11-30/2021-12-12', '2021-11-30', 'dmm_theater_anniversary_revival_window', '錯過周年劇場四年後：2021年DMM限時復刻', ['AKB15-S995'], [cids[6]], 'Official later archive notice directly opened; one-month service requirement and expired window are explicit.', 'The archive offer ran for a limited period; individual subscription, access region and viewing are unknown.', { window_jst: { from: '2021-11-30T18:00+09:00', to: '2021-12-12T23:59+09:00' }, membership: 'AKB48 LIVE!! ON DEMAND monthly all-you-can-watch', individual_purchase: false, offer_status_now: 'historical_expired_window' }, 'Supports a delayed-return fan route without implying the archive is currently available.'),
];
eventRows[1].member_ids = people.map(p => coverage.members.find(m => m.name_ja === p.name).id);
eventRows[1].member_names_ja = people.map(p => p.name);

for (const row of sourceRows) sources.push(row);
for (const row of claimRows) claims.push(row);
for (const row of eventRows) events.push(row);
add(shuffle.source_ids, [sids[1], sids[2]]);
add(shuffle.claim_ids, [cids[3], cids[4]]);
shuffle.verification_status = 'Official Team 8 recap plus same-day TV LIFE and next-day MANTAN reports confirm that the shuffle was announced during the completed anniversary performance. Neither source proves attendance of all 45 assigned Team 8 members or the exact effective date.';
shuffle.actual_attendance = 'TV LIFE and MANTAN confirm the announcement occurred during the anniversary performance; individual attendance of the 45 assignment recipients is not established by those sources.';
shuffle.scope_note = 'One shared assignment-announcement record for 45 publicly listed Team 8 assignments. Contemporary reports add the as-run context and expected spring start, not proof that all assignees attended or that the assignment began on announcement day.';

const topicRows = [], dateFacts = [], newYears = [], updatedMembers = new Set();
for (let i = 0; i < people.length; i++) {
  const p = people[i];
  const m = coverage.members.find(y => y.name_ja === p.name);
  const label = m.cohort_labels.find(z => coverage.cohorts.some(k => k.cohort_label === z));
  const cohort = coverage.cohorts.find(y => y.cohort_label === label);
  const rosterCohort = roster.cohorts.find(y => y.cohort_label === label);
  must(cohort && rosterCohort, 'H437 cohort link missing: ' + p.name + ' / ' + label);
  let y = coverage.member_years.find(z => z.member_id === m.id && z.year === 2017);
  const existed = Boolean(y);
  const generationMatch = label.match(/^(\d+)期$/);
  const generation = generationMatch ? Number(generationMatch[1]) : null;
  const target = y ? y.required_topic_count : (m.research_priority_groups.includes('historical_kami8') ? 8 : (generation !== null && generation <= 7 ? 5 : 2));
  if (existed) updatedMembers.add(m.id);
  if (!y) {
    y = { member_id: m.id, name_ja: p.name, year: 2017, interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [], cohort_label: label,
      counted_topic_count: 0, counted_topic_ids: [], generation, assigned_priority_groups: m.research_priority_groups || [], reference_topic_count: target, required_topic_count: target,
      target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search', id: m.id + '@2017', cohort_labels: m.cohort_labels };
    coverage.member_years.push(y);
    if (!m.membership_years_verified.includes(2017)) m.membership_years_verified.push(2017);
    newYears.push(y);
    rosterCohort.date_presence_member_year_records += 1;
    cohort.known_verified_member_year_count += 1;
    cohort.member_year_record_ids.push(y.id);
  }
  must(!m.member_event_candidates.some(z => z.topic_group === topic), 'Duplicate H437 member topic: ' + p.name);
  const memberId = 'akb15-member-h437-12th-anniversary-' + m.id.split(':')[1];
  const memberRow = {
    id: memberId, generation, cohort: label, member_id: m.id, member_name_ja: p.name, event_date: '2017-12-08', event_year: 2017,
    known_since: '2017-12-08', kind: 'named_as_run_anniversary_public_role', topic_group: topic, related_event_id: eventIds[1],
    source_ids: [sids[1]], claim_ids: [cids[p.claim]],
    verification_status: 'TV LIFE 同日報道將 ' + p.name + ' 連到劇場12周年公演中的公開角色；限於報道明示的場景，並非全年工作表或玩家接觸證據。',
    content_sensitivity: 'public_event_work', member_year_counted: true,
    playability: 'research_only; player may notice the stage sequence, hear a later recap, follow a different team or member, miss the event, or skip. No private reaction is invented.',
    date_precision: 'specific event date; does not establish continuous membership',
    scope_note: 'One sourced public-work topic for ' + p.name + ': ' + p.role + ' No full as-run cast or player access inferred.',
  };
  memberEvents.push(memberRow); topicRows.push(memberRow);
  y.counted_topic_count += 1; y.counted_topic_ids.push(topic); add(y.interval_source_ids, memberRow.source_ids);
  y.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: memberRow.event_date, source_ids: memberRow.source_ids,
    status: memberRow.verification_status, interpretation: 'One reported public event role on this date; no full-year work log or player attendance inferred.' });
  m.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: memberRow.event_date,
    interval_type: 'date-specific public event role; no continuous membership interval inferred', source_ids: memberRow.source_ids,
    verification_status: 'Contemporaneous article names this member in a dated public role; formal bounds unchanged.', scope: 'One event date only.' });
  m.coverage_status_by_year['2017'] = y.counted_topic_count >= target ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  m.event_count_by_verified_year = { ...(m.event_count_by_verified_year || {}), 2017: y.counted_topic_count };
  add(m.source_ids, memberRow.source_ids);
  m.member_event_candidates.push({ id: memberId, event_date: memberRow.event_date, event_year: 2017, kind: memberRow.kind, topic_group: topic,
    source_ids: memberRow.source_ids, verification_status: memberRow.verification_status, counted_toward_member_year_target: true });
  cohort.member_event_candidate_record_count += 1; cohort.source_event_record_count += 1; uniq(cohort.source_event_record_ids, eventIds[1]);
  cohort.member_event_candidate_ids.push(memberId); rosterCohort.date_specific_presence_fact_count += 1;
  const fact = { member_id: m.id, cohort_label: label, cohort_path_labels: m.cohort_labels, fact_type: 'date_specific_public_activity_presence', date_value: memberRow.event_date,
    date_precision: 'day', source_ids: memberRow.source_ids, status: memberRow.verification_status,
    interpretation: 'One dated shared-topic public role only; no complete cast, continuous membership or player access inferred.' };
  roster.date_evidence.push(fact); dateFacts.push(fact);
}
const yearRecords = [...new Set(topicRows.map(x => coverage.member_years.find(y => y.member_id === x.member_id && y.year === 2017)))];
for (const y of yearRecords) {
  const m = coverage.members.find(z => z.id === y.member_id), target = y.required_topic_count;
  y.coverage_status = y.counted_topic_count >= target ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  y.assigned_target_status = y.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  m.coverage_status_by_year['2017'] = y.coverage_status;
}
const transitions = [];
for (const id of new Set(topicRows.map(x => x.member_id))) {
  const y = coverage.member_years.find(z => z.member_id === id && z.year === 2017), n = topicRows.filter(z => z.member_id === id).length, priorCount = y.counted_topic_count - n;
  transitions.push({ beforeMeets: priorCount >= y.required_topic_count, afterMeets: y.counted_topic_count >= y.required_topic_count });
}
coverage.counts.source_member_event_candidate_rows += topicRows.length;
coverage.counts.known_verified_member_year_records += newYears.length;
coverage.counts.member_years_meeting_assigned_topic_target += newYears.filter(y => y.counted_topic_count >= y.required_topic_count).length + transitions.filter(x => !x.beforeMeets && x.afterMeets).length;
coverage.counts.member_years_below_assigned_topic_target += newYears.filter(y => y.counted_topic_count < y.required_topic_count).length + transitions.filter(x => x.beforeMeets && !x.afterMeets).length - transitions.filter(x => !x.beforeMeets && x.afterMeets).length;
roster.counts.known_date_presence_member_year_records += newYears.length;
roster.counts.member_date_evidence_facts += dateFacts.length;
roster.counts.date_specific_presence_fact_count += dateFacts.length;

const matrixRow = {
  id: 'H437', subject: 'AKB48劇場12周年公演：入場ルート、16期／Team 8舞台、組閣発表與延後配信', year_range: '2017-12-03 to 2021-12-12', claim_ids: cids,
  claim_source: f.claims,
  research_status: 'Four new group records separate scheduled ticket/cast rules, same-day as-run performance, an official stream listing and the 2021 DMM revival. The existing Team 8 assignment record is enriched with TV LIFE/MANTAN contemporaneous coverage. Eight individually named public roles receive one shared 2017 topic; one new point-year, seven existing years updated, no identities. Direct/index evidence states remain distinct.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Do not convert the announced cast into a complete as-run roster, infer 45 Team 8 assignees attended, or treat the 2021 expired monthly-service window as present availability. Keep cash-only/category prices, prior application and second monitor lottery, leave/school constraints, later reporting and no encounter as separate options. The group performance is historic research, not implemented gameplay; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sids.map(x => d + 'sources.json#' + x), 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S995', ...cids.map(x => d + 'claims.json#' + x), ...eventIds.map(x => d + 'events.json#' + x), d + 'events.json#' + shuffleId,
    ...topicRows.map(x => d + 'member-events.json#' + x.id), c + 'member-year-coverage.json#h437-anniversary-point-years', c + 'member-roster-register.json#h437-anniversary-date-presence'],
  partial_mechanism_verified: false, tested_engine: null, note: 'Actual stage sequence and named roles come from same-day reporting; ticket roster is scheduled; streaming index is listing-only; 2021 DMM route is a historical paid replay window. No full cast or viewer inferred.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.latest_research_batch = 'H437'; summary.latest_research_batch_date = '2026-11-17';
const note = 'AKB48 Theater 12th anniversary: scheduled ticket/cast terms are separate from same-day stage reporting; 16期 and Team 8 sections, captain announcements, official stream index, and the time-limited 2021 DMM revival are distinct. Eight named public roles receive shared date-specific topics; the full as-run cast and individual viewer access remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary, {
  latest_batch_sources_added: 4, latest_batch_claims_added: 7, latest_batch_group_events_added: eventRows.length, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: topicRows.length, latest_batch_member_event_candidates_added: topicRows.length,
  latest_batch_member_years_added: newYears.length, latest_batch_new_member_years: newYears.length,
  latest_batch_member_years_updated: topicRows.length - newYears.length, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_presence_facts_added: dateFacts.length, latest_batch_date_evidence_facts_added: dateFacts.length, latest_batch_date_evidence_rows_added: dateFacts.length,
  latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: topicRows.length,
  latest_batch_completed_member_topic_names: [...new Set(topicRows.map(x => x.member_name_ja))].join('、'),
  latest_batch_topic_counts: { [topic]: topicRows.length },
  latest_batch_topic_counts_by_member: Object.fromEntries(topicRows.map(x => [x.member_name_ja, { [topic]: 1 }])),
  latest_batch_member_event_candidates_counted: topicRows.length, latest_batch_member_event_candidates_count: topicRows.length,
  latest_batch_counts: { sources: 4, claims: 7, group_events_added: eventRows.length, group_events_updated: 1, member_event_rows_added: topicRows.length,
    member_event_candidates_added: topicRows.length, member_event_candidates_updated: 0, member_years_added: newYears.length, member_years_updated: topicRows.length - newYears.length,
    identities_added: 0, date_presence_facts_added: dateFacts.length, date_evidence_rows_added: dateFacts.length, matrix_rows_added: 1,
    annual_topic_counts_added: topicRows.length, scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0, latest_batch_note: note, latest_batch_source_note: note, latest_research_batch_note: note,
  latest_batch: note, latest_batch_member_year_names_added: newYears.map(x => x.name_ja).join('、'),
  latest_batch_member_year_names_updated: [...updatedMembers].map(id => topicRows.find(x => x.member_id === id)?.member_name_ja).filter(Boolean).join('、'),
  latest_batch_member_year_coverage_transitions: transitions.length, latest_batch_scheduled_only_member_candidates: 0,
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target, verified_member_year_denominator: null };

const line = '- [x] H437｜AKB48劇場12周年：新增4來源／7主張／4群體事件，原Team 8兼任宣布事件增補TV LIFE與MANTAN同期報道；分開票務／再抽monitor、已報道舞台流程、官方配信索引及2021限時DMM復刻。TV LIFE具名8人各加一個共同周年題材，新增' + newYears.length + '人年、更新' + (topicRows.length - newYears.length) + '人年、0身份；預定名單不作實演全名冊，官方配信索引不作已完成觀看。總庫' + sources.length + '來源／' + claims.length + '主張／' + events.length + '群體記錄／' + memberEvents.length + '成員候選；421身份／' + coverage.counts.known_verified_member_year_records + '已知人年（分母unknown）／' + roster.date_evidence.length + '日期事實；矩陣' + matrix.counts.rows + '/' + matrix.counts.checks + '/' + matrix.counts.gap + ' gap／' + matrix.counts.partial_mechanism + ' partial／' + matrix.counts.reference_study_only + ' reference-only／' + matrix.counts.fully_verified_contracts + ' full。research-only；指定驗收器待執行，runtime／存檔／replay／凍結v0.11未改。詳見[H437](docs/research/akb-2017-theater-12th-anniversary-stage-access-and-shuffle-h437.md)。\n';
for (const path of [f.readme, f.progress, f.tasks]) wt(path, insertAfter(rt(path), path === f.readme ? '# AKB48 オタクの一生 — 專案入口\n' : (path === f.progress ? '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n' : '# TASKS.md — Codex 全專案執行路線圖\n'), '\n' + line, 'H437 summary insertion failed: ' + path));

const researchReport = [
  '# H437｜AKB48劇場12周年：從當日舞台、抽選入口到延後重看', '',
  '> 資料查閱截點：2026-11-17。史實、公告、同期媒體記錄、回看入口與虛構玩家處境分開。本文是research-only，未接入runtime、存檔或replay。', '',
  '## 核心結論', '',
  '2017-12-08的AKB48劇場12周年特別公演可形成一條有舞台記憶、地域歌曲、世代接棒與實際入場限制的互動鏈。票務是事前公告；TV LIFE於當日記錄已發生舞台流程；MANTAN翌日確認組閣方向及原定生效時間；官方配信只有索引公告；2021 DMM復刻則是一段已過去的限時付費回看窗口。四種證據不互相替代。',
  '', '## 可核時間線與資料範圍', '',
  '| 日期 | 可核記錄 | 玩法研究可用處／限制 |',
  '|---|---|---|',
  '| 2017-12-03 | 官方公告排定12月8日18:30演出，列出按隊伍分類的計劃出演名單，並提醒可能更動。一般男性¥3,100、女性與小中高校生¥2,100、未就學兒童免費並須成人陪同；只收日圓現金，透過AKB48グループチケットセンター申請。 | 是排定名單與票務條款，不是全員到場證明，也沒有申請總數或中籤率。 |',
  '| 同一公告 | 100MVP不可用；2017年100發100中與下半年100發98中權利可用。17:45起限制劇場大廳；曾依規定申請、但普通及候補均未中的人，才可再抽大廳monitor席；購買候補票而未入場者先安排。 | 第二次monitor抽選是具條件的後備路線，不能寫成現場walk-in保底。角色可因時間、車程、現金、年齡分類或無法請假而放棄。 |',
  '| 2017-12-08 | TV LIFE同日報道：開演前橫山由依、柏木由紀、渡辺麻友在劇場兩根柱上貼第12條膠帶；16期研究生以「抱きつこうか？」開場，Team 8演出「夢へのルート」「生きることに熱狂を！」「47の素敵な街へ」，其後各隊以歌曲及年度MC接棒。 | 歌名只用作識別，不複製歌詞。這為較早入坑的玩家提供柱子與年度回憶，亦讓新飯先由16期或Team 8歌曲接觸。媒體沒有提供完整實演名冊。 |',
  '| 2017-12-08演出後段 | TV LIFE記錄演出12曲後突發公布組閣；報道描述岡部麟、込山榛香、高橋朱里、村山彩希的新隊長角色，也提到武藤十夢與武藤小麟同隊的安排。 | 公開角色與安排可作具名成員題材；新隊伍生效日不從當晚推定，報道中成員反應亦不可延伸成私人對玩家的對話。 |',
  '| 2017-12-09 | MANTAN確認兼任調整，表示Team 8會繼續活動；新體制預計翌春開始，第三回AKB48集團Draft會議預計以新隊伍進行。 | 「預計」是當時的未來計劃，不代表後來實際日期。H169既有Team 8公告事件已補上同期來源，不重複造一份組閣名冊。 |',
  '| 2017-12-08配信索引 | 官方新聞分類索引列出「AKB48劇場12周年特別記念公演を配信！」；本次直達該索引回應cache miss。 | 記為官方索引中的配信公告；不推成as-run成功、免費、海外可看或玩家曾看。 |',
  '| 2021-11-30至12-12 | 官方DMM復刻公告把2017年12周年公演列入限時目錄；須AKB48 LIVE!! ON DEMAND月額會員，不能單件購買。 | 是多年後補看的歷史路徑，窗口已過；現時可用性、地域資格與個人訂閱／觀看未知。 |',
  '', '## 成員軸：有來源的共享題材', '',
  'TV LIFE在具體演出／公布場景中具名八人，每人新增一筆同一周年題材，不把票務公告全名單當實演名冊：', '',
  '| 成員 | 報道明示的公開角色 |', '|---|---|',
  ...people.map(p => '| ' + p.name + ' | ' + p.role + ' |'),
  '', '八人中七人已有2017點狀人年，本批各更新一題；村山彩希新增一筆由同期公開報道支持的2017日期presence及年度記錄。這不是八人全年履歷或完整成員工作量，也不強迫每人湊滿2、5或8題。16期開場及Team 8三曲保留在共享團體事件層，沒有據官方預告名單替每位研究生／地方代表虛構個人出席。',
  '', '## 可創作的玩家入口（非史實粉絲個案）', '',
  '- 放學趕車的中學生或低收入青年看到女性／學生低票價，仍要面對現金付款、申請、年齡枠與交通時間；選擇申請不保證中籤。未就學兒童需成人同行。',
  '- 上班族原本申請但抽選落空，可留意公告中有條件的monitor再抽；如果下班時間趕不上17:45限制入場，或者沒有再中，故事可以停在劇場外的朋友轉述。',
  '- 在地Team 8粉絲被「47の素敵な街へ」召回各都道府縣活動記憶；第一次接觸AKB的玩家也可以由16期研究生新歌開始，而不是預設玩家早已認識所有前輩。',
  '- 外地粉絲可能只看到「配信」索引或翌日組閣新聞；多年後若當時訂閱條件與生活預算合適，可在2021限定期間補看。選擇略過、無力訂閱、錯過窗口或只讀媒體回顧都可以合流到同一人生。',
  '- 組閣公布可令玩家重新決定關注哪隊、繼續看Team 8的地方活動，或先觀望新體制；不替玩家指定新推，也不把成員公開反應寫成她對個別粉絲的私情。',
  '', '## 來源限制及未知', '',
  '- 官方公告給的是預定出演名單且明示可能變更；TV LIFE的演出流程和具名段落不等於完整as-run cast。沒有使用粉絲名冊鏡像推定全員到場。',
  '- Ticket Center申請量、抽選分母與中籤率、每位讀者是否合資格／是否抽中、監看席名額與最後到場數未知。',
  '- 官方配信原分類頁直達本次回應cache miss，故只採索引文字；沒有確認實際直播或個別播放。2021公告證明曾有復刻窗口，不證明某玩家看過或地域可用。',
  '- 12月8日只新增TV LIFE明確提及的八個個人公開角色；Team 8／16期團體演出保留共享記錄，所有其他成員個人角色與完整年度履歷仍可為not researched，而非不存在。',
  '', '## 來源清單', '',
  ...sourceRows.map(s => '- [' + s.title + '](' + s.url + ') — ' + s.source_level + '；' + s.retrieval_status + '。'),
  '- [AKB48官方：2021年劇場周年公演DMM復刻配信方案](https://www.akb48.co.jp/news/detailpage/81567930) — 已在既有來源庫登記為AKB15-S995；僅取2021公告所列2017配信項目及會員條件。',
  '', '## 入庫與驗收邊界', '',
  'H437新增4來源、7主張、4群體事件及8成員公開工作候選／8日期presence；既有Team 8兼任事件新增2來源／2主張。新增' + newYears.length + '個已知2017人年、更新' + (topicRows.length - newYears.length) + '個既有人年，無新身份。完整成員年度分母仍unknown。矩陣runtime_status維持gap，runtime_verified=false，tested_engine=null；未接入runtime，亦未改存檔、replay或凍結v0.11。指定研究驗證器只核資料完整性與凍結邊界，不代表實玩。',
].join('\n');
wt(f.report, researchReport);
const reportIndex = '\n### H437｜AKB48劇場12周年：從當日舞台、抽選入口到延後重看\n\n- 新增4來源／7主張／4新群體記錄；原Team 8兼任公告補入同日及翌日報道。官方公告的預定出演與入場規則、TV LIFE實演順序、官方配信索引、2021年付費復刻分開。八個具名公開角色各一筆共享題材；新增' + newYears.length + '人年、更新' + (topicRows.length - newYears.length) + '人年，0身份；research-only，完整出演與個人觀看未知。驗收器待跑。詳見[H437研究稿](docs/research/akb-2017-theater-12th-anniversary-stage-access-and-shuffle-h437.md)。\n';
wt(f.reportIndex, insertAfter(rt(f.reportIndex), '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n', reportIndex, 'H437 research report index insertion failed.'));
const inventoryText = '\n> H437新增劇場12周年官方預定出演／票務、TV LIFE當日實演、MANTAN翌日組閣進度、官方配信索引（直達cache miss）；2021 DMM復刻重用既有S995。預定名單、實演、配信索引及已過期付費復刻分層。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n' + sourceRows.map(x => '| ' + x.id + ' | ' + x.title + ' | ' + x.url + ' | ' + x.source_level + ' |').join('\n') + '\n';
wt(f.inventory, insertAfter(rt(f.inventory), '# R15 Source Inventory\n', inventoryText, 'H437 source inventory insertion failed.'));

const handoff = '\n## Latest checkpoint — H437\n- H437 researches the 2017 AKB48 Theater 12th-anniversary show: official scheduled cast/ticket/monitor-lottery terms; TV LIFE same-day stage sequence (16期 opening, Team 8 three songs, team sections, 12-song transition into shuffle); named captain/public roles; official stream index listing; and the expired 2021 DMM revival window. MANTAN confirms the planned spring start without inferring the actual effective date.\n- Added 4 sources / 7 claims / 4 group events; the existing Team 8 assignment event gained 2 reports and 2 claims; eight named member-topic/date rows, one new point-year and seven updates, zero identities. Full as-run cast, lottery odds, viewer access and current replay availability remain unknown.\n- Matrix stays research-only/runtime gap; no runtime/save/replay/frozen v0.11 change. Run only `node scripts/validate-r15-research.mjs`; actual result is pending.\n\n## Previous checkpoint — H436\n';
wt(f.handoff, replace(rt(f.handoff), '## Latest checkpoint — H436\n', handoff, 'H437 handoff insertion failed.'));
wt(f.debug, insertAfter(rt(f.debug), '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）', '\n## Current checkpoint — after H437\n- H437 adds 8 date-specific member-topic rows (one new 2017 point-year; seven existing years updated), 4 new group rows, 4 sources and 7 claims; the existing Team 8 shuffle record is enriched with 2 sources/claims.\n- Keep official planned cast, TV LIFE reported as-run scenes, official stream index listing and the expired 2021 DMM monthly-service window separate. No full cast, lottery result, present replay access or individual viewing inferred.\n- Research-only; run only `node scripts/validate-r15-research.mjs` and record the actual result.\n', 'H437 debug insertion failed.'));

const h437Check = [
  "check('H437 preserves theater 12th-anniversary evidence, access limits and named member roles',()=>{",
  " const row=historyMatrix.rows.find(x=>x.id==='H437'),report=readFileSync(resolve(root,'docs/research/akb-2017-theater-12th-anniversary-stage-access-and-shuffle-h437.md'),'utf8');",
  " const src=sources.filter(x=>/^AKB15-S(?:1789|179[0-2])$/.test(x.id)),cls=claims.filter(x=>/^AKB15-C184[1-7]$/.test(x.id)),named=memberEvents.filter(x=>x.topic_group==='akb_2017_theater_12th_anniversary_and_new_team_captains');",
  " const stage=groupEvents.find(x=>x.id==='akb-2017-theater-12th-anniversary-performance-as-run-2017-12-08'),ticket=groupEvents.find(x=>x.id==='akb-2017-theater-12th-anniversary-ticket-access-2017-12-08'),stream=groupEvents.find(x=>x.id==='akb-2017-theater-12th-anniversary-stream-announcement-2017-12-08'),replay=groupEvents.find(x=>x.id==='akb-2021-theater-12th-anniversary-dmm-revival-2021-11-30'),shuffle=groupEvents.find(x=>x.id==='akb-2017-team8-concurrent-team-assignment-announced');",
  " requireValue(src.length===4&&cls.length===7&&groupEvents.filter(x=>/^akb-(2017|2021)-theater-12th-anniversary-/.test(x.id)).length===4,'H437 source, claim and group event rows must exist.');",
  " requireValue(ticket?.access?.cash_only===true&&ticket.access.ticket_price_jpy.general_female===2100&&ticket.access.monitor_relottery_requires_prior_application===true&&ticket.actual_attendance.includes('individual applications'),'H437 preserves the ticket and conditional monitor-lottery route.');",
  " requireValue(stage?.access?.opening_group==='AKB48 16期研究生'&&stage.access.team8_songs.includes('47の素敵な街へ')&&stage.access.shuffle_announced_after_reported_songs===12&&stage.member_names_ja.length===8&&stage.actual_attendance.includes('not a full as-run cast list'),'H437 keeps the reported stage sequence and eight named roles without claiming a full cast.');",
  " requireValue(stream?.access?.original_page_opened===false&&stream.access.stream_as_run_verified===false&&replay?.access?.offer_status_now==='historical_expired_window'&&replay.access.individual_purchase===false,'H437 distinguishes an index-only stream listing from an expired paid replay offer.');",
  " requireValue(shuffle?.source_ids.includes('AKB15-S1790')&&shuffle.source_ids.includes('AKB15-S1791')&&shuffle.claim_ids.includes('AKB15-C1844')&&shuffle.claim_ids.includes('AKB15-C1845')&&shuffle.actual_attendance.includes('individual attendance'),'H437 enriches the existing shuffle item without implying all 45 assignees attended.');",
  " requireValue(named.length===8&&named.every(x=>x.member_year_counted===true&&x.event_date==='2017-12-08'&&x.related_event_id===stage.id)&&new Set(named.map(x=>x.member_name_ja)).size===8,'H437 links eight named public roles to one shared dated topic.');",
  " requireValue(coverage.counts.known_verified_member_year_records===1138&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===3042&&coverage.counts.source_member_event_candidate_rows===4578,'H437 point-year and date evidence totals reconcile while the denominator remains unknown.');",
  " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&report.includes('未接入runtime')&&report.includes('cache miss')&&report.includes('八人')&&historyMatrix.counts.rows===425&&historyMatrix.counts.checks===424&&historyMatrix.counts.gap===407&&researchSummary.sources===1790&&researchSummary.claims===1840&&researchSummary.group_event_research_rows===1358&&researchSummary.member_event_candidates===4578&&researchSummary.latest_research_batch==='H437'&&researchSummary.latest_batch_runtime_changed===false,'H437 totals, matrix and research-only status reconcile.');",
  '});',
].join('\n');
validator = replace(validator, "check('H436 preserves Watanabe Mayu arena and theater farewell routes, sources and date-bounded member topics',()=>{", h437Check + "\n\ncheck('H436 preserves Watanabe Mayu arena and theater farewell routes, sources and date-bounded member topics',()=>{", 'H437 validator insertion anchor missing.');
validator = replace(validator, 'coverage.counts.known_verified_member_year_records===1137&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===3034&&coverage.counts.source_member_event_candidate_rows===4570', 'coverage.counts.known_verified_member_year_records>=1137&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=3034&&coverage.counts.source_member_event_candidate_rows>=4570', 'H436 exact point-year totals check missing.');
validator = replace(validator, 'historyMatrix.counts.rows===424&&historyMatrix.counts.checks===423&&historyMatrix.counts.gap===406&&researchSummary.sources===1786&&researchSummary.claims===1833&&researchSummary.group_event_research_rows===1354&&researchSummary.member_event_candidates===4570&&researchSummary.latest_research_batch===\'H436\'', 'historyMatrix.counts.rows>=424&&historyMatrix.counts.checks>=423&&historyMatrix.counts.gap>=406&&researchSummary.sources>=1786&&researchSummary.claims>=1833&&researchSummary.group_event_research_rows>=1354&&researchSummary.member_event_candidates>=4570&&[\'H436\',\'H437\'].includes(researchSummary.latest_research_batch)', 'H436 exact snapshot totals check missing.');
validator = validator.replace(/\[([^\]]*'H436'[^\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, items) => items.includes("'H437'") ? match : '[' + items + ",'H437'].includes(researchSummary.latest_research_batch)");

for (const [p, x] of [[f.sources, sources], [f.claims, claims], [f.events, events], [f.member, memberEvents], [f.coverage, coverage], [f.roster, roster], [f.summary, summary], [f.matrix, matrix]]) wj(p, x);
wt(f.validator, validator);
console.log(JSON.stringify({ batch: 'H437', backup, sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length, group_events_updated: 1,
  member_event_rows_added: topicRows.length, new_point_years: newYears.map(x => x.name_ja), updated_point_years: [...updatedMembers].map(id => topicRows.find(x => x.member_id === id)?.member_name_ja),
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_candidates: memberEvents.length, point_years: coverage.counts.known_verified_member_year_records, date_facts: roster.date_evidence.length, matrix: matrix.counts },
  runtime_changed: false, verifier_expected_checks: 444 }, null, 2));
