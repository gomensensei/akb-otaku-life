import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: chronology + 'member-year-coverage.json', roster: chronology + 'member-roster-register.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(readText(p));
const writeText = (p, text) => writeFileSync(resolve(root, p), text, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const sourceIds = ['AKB15-S1612', 'AKB15-S1613'];
const claimIds = ['AKB15-C1642', 'AKB15-C1643', 'AKB15-C1644'];
const topics = {
  anniversary: 'akb_2023_team8_ninth_anniversary_historical_repertoire',
  finale: 'akb_2023_team8_final_concert_named_stage_highlights',
};
const eventIds = {
  anniversary: 'akb-2023-team8-anniversary',
  finale: 'akb-2023-team8-last-concert-and-pause',
  mailSwitch: 'akb-2023-team8-fan-club-member-team-selector-migration',
  documentary: 'akb-2023-team8-nine-year-documentary-announced',
};
const anniversaryNames = '坂口渚沙、岡部麟、本田仁美、髙橋彩音、吉川七瀬、小栗有以、小田えりな、左伴彩佳、歌田初夏、服部有菜、橋本陽菜、平野ひかる、坂川陽香、髙橋彩香、永野芹佳、大西桃香、濵咲友菜、徳永羚海、奥原妃奈子、下尾みう、行天優莉奈、高岡薫、吉田華恋、川原美咲、倉野尾成美、山田杏華、上見天乃、藤園麗'.split('、');
const finaleNames = '坂口渚沙、濵咲友菜、本田仁美、小栗有以、大西桃香、倉野尾成美、岡部麟、下尾みう、高岡薫、川原美咲、髙橋彩音、小田えりな、奥原妃奈子、吉田華恋、清水麻璃亜、服部有菜、藤園麗、平野ひかる'.split('、');
const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEvents = read(paths.members);
const coverage = read(paths.coverage), roster = read(paths.roster), matrix = read(paths.matrix), summary = read(paths.summary);
const validator = readText(paths.validator);
need(sources.length === 1609 && claims.length === 1641 && events.length === 1211 && memberEvents.length === 4355
  && coverage.counts.known_verified_member_year_records === 1041 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2829 && matrix.counts.rows === 395 && matrix.counts.checks === 394 && matrix.counts.gap === 377
  && summary.latest_research_batch === 'H407', 'Expected the validated H407 baseline; refusing to apply H408 over another batch.');
need(anniversaryNames.length === 28 && finaleNames.length === 18, 'H408 roster cardinalities must match the directly opened official reports.');
need(sourceIds.every((id) => !sources.some((row) => row.id === id)) && claimIds.every((id) => !claims.some((row) => row.id === id))
  && !events.some((row) => row.id === eventIds.mailSwitch || row.id === eventIds.documentary)
  && !matrix.rows.some((row) => row.id === 'H408'), 'H408 identifiers already exist; refusing duplicate import.');

const backup = resolve(root, 'output/r15/backups/H408-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const p of [...Object.values(paths), ...docs, 'data/research/2026-10-25-akb-milestones/claims.json']) {
  const from = resolve(root, p), to = resolve(backup, p.replaceAll('/', '__'));
  need(existsSync(from), 'Missing H408 input before backup: ' + p);
  if (!existsSync(to)) copyFileSync(from, to);
}

const officialSource = (id, title, url, publishedAt, observed) => ({
  id, title, url, published_at: publishedAt,
  publication_date_status: 'Dated official AKB48 or Team 8 page as displayed on the directly opened page.',
  retrieved_at: '2026-11-16', source_level: 'A_official_primary_record_directly_opened', observed_via: observed,
  content_sensitivity: 'public_group_event_and_service_information', rights_status: 'limited_factual_paraphrase_only',
  claims: [], retrieval_status: 'directly_opened_official_primary_source',
});
const sourceRows = [
  officialSource(sourceIds[0], 'AKB48 Team 8官方：活動休止前最後演唱會《9年間のキセキ》現場報告',
    'https://www.akb48team8.jp/news/kanto/20230502-528008255582742.php', '2023-05-02',
    'Official post-event report says both April 30 day and night concerts were held at Pia Arena MM. It describes a 2014 first-introduction reprise, current and former member scenes, 29 current members at one day-show entrance, 32 former members appearing in one segment (61 historical Team 8 members total at that point), named units and instruments, the five members leaving AKB48 that day, the final song, and the producer letter explaining why the group used a pause rather than dissolution wording. It is an official narrative, not a complete as-run roster for each segment or a universal fan reaction.'),
  officialSource(sourceIds[1], 'AKB48官方：Team 8活動休止後生日電郵服務團隊分類轉換',
    'https://org.akb48.co.jp/news/detailpage/199446281', '2023-04-27',
    'Official fan-club notice says birthday mail remained under the Team 8 choice through delivery on May 1, while from May 2 it would use each member’s concurrent team; leaving Team 8 selected could stop delivery unless the subscriber changed the setting. This is a service-category transition notice, not evidence about every user’s settings or an independent membership effective-date register.'),
];
for (const row of sourceRows) sources.push(row);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const anniversarySource = sourceById.get('AKB15-S219');
const documentarySource = sourceById.get('AKB15-S221');
need(anniversarySource && documentarySource, 'H408 requires existing official anniversary and documentary sources.');
anniversarySource.retrieved_at = '2026-11-16';
anniversarySource.observed_via += ' H408 reopened the direct report: 28 named Team 8 members performed at the April 6 ninth-anniversary theater show, 清水麻璃亜 was explicitly listed as absent from that performance only, and the show premiered 「サヨナラじゃない」 while looking back across Team 8 stage songs.';
documentarySource.retrieved_at = '2026-11-16';
documentarySource.observed_via += ' H408 reopened the direct official notice: it announced a two-hour June 10, 2023 CS TV Asahi Channel 1 documentary covering the last month, local event, ninth-anniversary theater show, rehearsal and concert; listed cable/service routes do not prove individual access or that the player watched.';

const claim = (id, text, sourceIdsForClaim, eventDate, knownSince, verificationStatus, scope) => ({
  id, claim: text, source_ids: sourceIdsForClaim, event_date: eventDate, known_since: knownSince,
  date_precision: 'Official dated notice or post-event account; planned access and completed activity are separated.',
  verification_status: verificationStatus, scope,
});
const claimRows = [
  claim(claimIds[0], 'Team 8休止前最後的《春の総決算祭り 9年間のキセキ》於2023-04-30在ぴあアリーナMM舉行日、夜兩場。官方事後報告記日場有29名現役成員登場，並有32名OG在一個環節加入、當時共61名歷代Team 8成員同台；文章記錄重現2014初披露招呼、東西日本分組、舊歌回顧及現役成員與OG演出。報道沒有提供各曲完整as-run名單。活動用語是「活動休止」，成員與粉絲、工作人員及製作人會繼續記住Team 8；不把它擴寫成全員同日畢業或正式解散。',
    [sourceIds[0], 'AKB15-S204', 'AKB15-S220', 'AKB15-S221'], '2023-04-30', '2023-05-02', 'verified_official_post_event_account_with_bounded_lineup',
    'The official report is an edited publisher account. It names selected performers and former members but is not a complete segment roster. Player attendance, ticket selection, emotional response and access to the later TV programme remain unknown.'),
  claim(claimIds[1], 'AKB48官方2023-04-27通知柱の会生日電郵設定：Team 8分類供應至2023-05-01生日郵件；5月2日起改按成員兼任隊別。用戶若仍選Team 8可能停止收件，需自行調整服務設定。呢個係會員服務分類轉換，不等同逐人正式入隊／離隊日期，也不證明任何粉絲實際更新設定。',
    [sourceIds[1], 'AKB15-S204'], '2023-05-02', '2023-04-27', 'verified_official_service_category_transition',
    'Record only the official fan-club delivery category rule and its prospective cutoff; do not infer an individual membership assignment, subscription, payment, email delivery or user action.'),
  claim(claimIds[2], 'AKB48官方2023-04-30公布《AKB48 Team8 9年間のキセキ》兩小時特別節目預定於6月10日17時在CSテレ朝チャンネル1播出，內容包括最後一個月、地方活動、4月6日九周年劇場公演、彩排與最後演唱會，並列出多個付費電視服務平台。呢個來源證明公告過播出計劃，不單靠公告推定玩家收看、頻道可用性或節目實際播出結果。',
    ['AKB15-S221'], '2023-06-10', '2023-04-30', 'verified_official_documentary_broadcast_announcement_only',
    'A documented delayed-discovery path with a scheduled CS/cable window; subscription, regional reception, device compatibility, actual broadcast completion and player viewing are not inferred.'),
];
for (const row of claimRows) claims.push(row);
for (const row of claimRows) {
  for (const id of row.source_ids) {
    const src = sourceById.get(id);
    if (src) src.claims = unique([...(src.claims ?? []), row.id]);
  }
}
const annivClaim = claims.find((row) => row.id === 'AKB15-C213');
annivClaim.claim = 'Team 8九周年劇場公演於2023-04-06在AKB48劇場舉行，共28名成員演出；官方4月7日回顧列出28人名單，清水麻璃亜為該次公演不參加，並記錄回顧歷代劇場曲目及首次演出「サヨナラじゃない」。這是單場出席名單，缺席不表示離隊。';
annivClaim.scope = '與4月30日最後演唱會分開；官方完整點名的28人及清水麻璃亜單場不參加，不代表Team 8在籍總名冊或其他活動出席。';

const groupEvent = (id, eventDate, knownSince, kind, sourceIdsForEvent, claimIdsForEvent, extra) => ({
  id, generation: 8, member_ids: [], member_names_ja: ['AKB48 Team 8'], event_date: eventDate, known_since: knownSince, kind,
  source_ids: sourceIdsForEvent, claim_ids: claimIdsForEvent,
  verification_status: 'verified_official_notice_or_post_event_report_with_individual_access_unknown',
  actual_attendance: 'Official publication confirms the described event/service notice; the player’s own access, attendance, settings or viewing are unknown.',
  playability: 'research_only; plausible player routes include local attendance, watching eligible streams, time-limited catch-up, later documentary discovery, a team-choice update, or no engagement. No route or reaction is guaranteed.',
  scope_note: 'Team 8 activity pause is distinct from all members leaving AKB48; this record does not infer a complete current/former lineup or a fan-wide reaction.',
  ...extra,
});
const anniversary = events.find((row) => row.id === eventIds.anniversary);
const finale = events.find((row) => row.id === eventIds.finale);
need(anniversary && finale, 'H408 enriches existing Team 8 event nodes rather than duplicating them.');
anniversary.member_ids = [];
anniversary.member_names_ja = anniversaryNames;
anniversary.announced_nonattendance_names_ja = ['清水麻璃亜'];
anniversary.exact_venue = 'AKB48劇場';
anniversary.source_ids = unique([...anniversary.source_ids, 'AKB15-S219']);
anniversary.claim_ids = unique([...anniversary.claim_ids, 'AKB15-C213']);
anniversary.actual_attendance = 'The official April 7 report confirms the April 6 show and names 28 performers; it separately says 清水麻璃亜 did not participate in this performance. Individual fan attendance is unknown.';
anniversary.performance_highlights = ['「PARTYが始まるよ」', '「会いたかった」', '「47の素敵な街へ」', '「サヨナラじゃない」first performance', 'historical theater repertoire'];
anniversary.scope_note = 'Only the named April 6 cast is a confirmed point-in-time activity record; 清水麻璃亜’s nonattendance applies only to this show and does not imply a Team 8 departure.';
finale.source_ids = unique([...finale.source_ids, sourceIds[0]]);
finale.claim_ids = unique([...finale.claim_ids, claimIds[0]]);
finale.official_reported_current_members_at_day_show_opening = 29;
finale.official_reported_former_members_in_reunion_segment = 32;
finale.official_reported_historical_team8_members_together_at_segment = 61;
finale.former_members_named_as_examples = ['佐藤栞', '横山結衣', '中野郁海', '山田菜々美', '太田奈緒'];
finale.former_member_name_scope = 'Examples named in the report, not the complete 32-person former-member roster.';
finale.named_current_performer_scenes = finaleNames;
finale.generation_transition_wording = 'officially described as 活動休止; the report reproduces a producer letter that explicitly avoids 解散 wording; this is not every member’s AKB48 departure.';
finale.actual_attendance = 'Official May 2 report confirms both April 30 concerts. It reports 29 current members entering the daytime stage and a separate 32-former-member reunion segment with 61 historic Team 8 members present there. The named individual scenes are not a full per-song roster; individual player attendance remains unknown.';
finale.scope_note = 'Paraphrase the publisher’s account. The opening re-creates the 2014 first public greeting and blue-check outfit; songs revisit Team 8 history, with a named violin and piano moment, former-member returns, and a last live-stage chapter. Preserve 活動休止 rather than converting it to 解散 or member-wide graduation. These details support different old-fan, new-fan, remote and missed-event memories, but the player reaction is fictional and optional.';

const mailSwitchId = eventIds.mailSwitch;
const documentaryId = eventIds.documentary;
events.push(groupEvent(mailSwitchId, '2023-05-02', '2023-04-27', 'official_fanclub_birthday_mail_team_category_switch',
  [sourceIds[1]], [claimIds[1]], {
    team8_category_available_through: '2023-05-01', concurrent_team_category_from: '2023-05-02',
    user_setting_action_required_for_continued_delivery: true, actual_member_membership_transfer_date_inferred: false,
    scope_note: 'This is a service-account category and delivery rule. A fictional fan may update, miss the notice, pause the service or not subscribe; none confirms an actual member interaction or formal personnel change.',
  }));
events.push(groupEvent(documentaryId, '2023-06-10', '2023-04-30', 'team8_nine_year_documentary_broadcast_announced',
  ['AKB15-S221'], [claimIds[2]], {
    scheduled_start: '17:00', scheduled_duration_hours: 2, scheduled_broadcaster: 'CSテレ朝チャンネル1',
    scheduled_program_name: 'AKB48 Team8 9年間のキセキ', planned_subjects: ['last month of Team 8', 'last local event', '2023-04-06 ninth-anniversary theater performance', 'concert rehearsal and finale'],
    access_note: 'Official announcement listed several cable and paid-TV service routes; actual regional availability, subscription and broadcast completion are not proven by this notice.',
    actual_attendance: 'The documentary broadcast was announced, not confirmed as completed by this source.',
    scope_note: 'Keep this as a scheduled media route separate from the completed April 30 concert. A later fan may discover the group through the documentary if their service package and region permit.',
  }));

const team8 = 'チーム8';
const personByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const yearFor = (person, year) => coverage.member_years.find((row) => row.member_id === person.id && row.year === year);
const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === team8 && row.generation === null);
const cohortRoster = roster.cohorts.find((row) => row.cohort_label === team8 && row.generation === null);
const template = coverage.member_years.find((row) => row.cohort_label === team8 && row.generation === null);
need(cohortCoverage && cohortRoster && template, 'H408 must update the same unified Team 8 canonical member-year path.');
const participants = unique([...anniversaryNames, ...finaleNames]);
const yearRows = new Map();
const newYearNames = [];
for (const name of participants) {
  const person = personByName.get(name);
  need(person && person.cohort_memberships?.some((row) => row.cohort_label === team8), 'Official H408 cast must map to the existing canonical Team 8 identity: ' + name);
  let yearRow = yearFor(person, 2023);
  if (!yearRow) {
    yearRow = {
      id: person.id + '@2023', member_id: person.id, name_ja: person.name_ja, year: 2023,
      interval_source_ids: [], cohort_label: team8, cohort_labels: [team8], generation: null,
      counted_topic_count: 0, counted_topic_ids: [], assigned_priority_groups: [],
      reference_topic_count: template.reference_topic_count ?? 2, required_topic_count: template.required_topic_count ?? 2,
      target_is_mandatory: false,
      coverage_status: 'source_supported_date_specific_public_activity_year; continuous_membership_interval_not_established',
      assigned_target_status: 'below_assigned_target_no_forced_search',
    };
    coverage.member_years.push(yearRow);
    cohortCoverage.member_year_record_ids.push(yearRow.id);
    cohortCoverage.known_verified_member_year_count += 1;
    cohortRoster.date_presence_member_year_records += 1;
    newYearNames.push(name);
  }
  yearRows.set(person.id, yearRow);
  person.membership_years_verified = unique([...(person.membership_years_verified ?? []), 2023]).sort((a, b) => a - b);
  person.membership_intervals_verified ??= [];
  person.source_ids = unique([...(person.source_ids ?? []), 'AKB15-S219', ...(finaleNames.includes(name) ? [sourceIds[0]] : [])]);
  const cohortPath = person.cohort_memberships.find((row) => row.cohort_label === team8);
  cohortPath.membership_years_verified = unique([...(cohortPath.membership_years_verified ?? []), 2023]).sort((a, b) => a - b);
  cohortPath.source_ids = unique([...(cohortPath.source_ids ?? []), 'AKB15-S219', ...(finaleNames.includes(name) ? [sourceIds[0]] : [])]);
  cohortPath.verification_status = (cohortPath.verification_status ?? '') + '; H408 adds only the cited 2023 public performance date(s), not a continuous membership interval.';
}
need(newYearNames.length === 29, 'H408 expected 28 April 6 performers plus one additional April 30 performer, 清水麻璃亜.');

function addCandidate(person, date, knownSince, topic, eventId, candidateId, sourceIdsForCandidate, claimIdsForCandidate, role, scope) {
  need(!memberEvents.some((row) => row.id === candidateId), 'H408 member candidate already exists: ' + candidateId);
  const yearRow = yearRows.get(person.id);
  need(yearRow, 'H408 member candidate lacks a source-supported 2023 activity row: ' + person.name_ja);
  const candidate = {
    id: candidateId, generation: null, cohort: team8, member_id: person.id, member_name_ja: person.name_ja,
    event_date: date, event_end_date: null, announcement_date: null, known_since: knownSince,
    kind: topic === topics.anniversary ? '2023_team8_ninth_anniversary_named_completed_performance' : '2023_team8_final_concert_named_public_stage_scene',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId], source_ids: sourceIdsForCandidate,
    claim_ids: claimIdsForCandidate, verification_status: 'Official post-event report names this person in a completed public Team 8 stage or setlist scene.',
    content_sensitivity: 'sourced_public_career_and_performance_information; no invented private reaction or member-to-player interaction',
    member_year_counted: true, research_target_tier: yearRow.assigned_priority_groups?.[0] ?? 'shared_group_topic; no forced member quota',
    participation_role: role,
    playability: 'research_only; a player may have attended locally, watched eligible coverage, discovered the moment later, remembered a different era, or skipped it. A named member does not privately notice or respond to the player.',
    date_precision: 'Official after-event report names the dated public performance or stage action.', scope_note: scope,
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: date, event_year: 2023, kind: candidate.kind,
    topic_group: topic, source_ids: sourceIdsForCandidate, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  person.source_ids = unique([...(person.source_ids ?? []), ...sourceIdsForCandidate]);
  person.event_count_by_verified_year ??= {};
  yearRow.interval_source_ids = unique([...(yearRow.interval_source_ids ?? []), ...sourceIdsForCandidate]);
  yearRow.counted_topic_ids = unique([...(yearRow.counted_topic_ids ?? []), topic]).sort();
  yearRow.counted_topic_count = yearRow.counted_topic_ids.length;
  yearRow.assigned_target_status = yearRow.counted_topic_count >= (yearRow.reference_topic_count ?? yearRow.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  if (yearRow.coverage_status?.includes('source_supported_date_specific_public_activity_year')) {
    yearRow.coverage_status = 'source_supported_date_specific_public_activity_year; H408 sourced Team 8 stage presence; continuous_membership_interval_not_established';
  }
  person.event_count_by_verified_year['2023'] = yearRow.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count += 1;
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((interval) => interval.activity_presence_at === date && interval.source_ids?.includes(sourceIdsForCandidate[0]))) {
    person.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: date,
      interval_type: 'date-specific named public performance only; continuous membership interval not inferred',
      source_ids: sourceIdsForCandidate,
      verification_status: 'Official after-event report directly names this member in the dated public event.',
      scope: 'Event-date presence only; no surrounding service interval is inferred.' });
  }
  roster.date_evidence.push({ member_id: person.id, cohort_label: team8, cohort_path_labels: [team8],
    fact_type: 'date_specific_member_completed_group_performance', date_value: date, date_precision: 'day',
    source_ids: sourceIdsForCandidate, status: candidate.verification_status, interpretation: scope });
}

const anniversaryCandidates = [];
for (const name of anniversaryNames) {
  const person = personByName.get(name);
  const id = 'akb15-member-h408-team8-anniversary-' + person.id.split(':')[1];
  anniversaryCandidates.push(id);
  addCandidate(person, '2023-04-06', '2023-04-07', topics.anniversary, eventIds.anniversary, id,
    ['AKB15-S219'], ['AKB15-C213'], 'Named member in the official 28-person ninth-anniversary cast.',
    'The official list gives a date-specific public stage presence; it does not assert an individual solo highlight or a player encounter.');
}
const finaleCandidates = [];
for (const name of finaleNames) {
  const person = personByName.get(name);
  const id = 'akb15-member-h408-team8-finale-scene-' + person.id.split(':')[1];
  finaleCandidates.push(id);
  const roleByName = {
    '坂口渚沙': 'named 2014 debut-greeting reprise and unit performance', '濵咲友菜': 'named day-show retrospective and final career chapter',
    '本田仁美': 'named east-member performance, OG reunion, and closing message scene', '小栗有以': 'named member performance and concluding public remarks',
    '大西桃香': 'named east/west and unit performance', '倉野尾成美': 'named east/west and unit performance',
    '岡部麟': 'named stage greeting and finale address', '下尾みう': 'named unit performance', '高岡薫': 'named unit performance and violin interlude',
    '川原美咲': 'named unit performance', '髙橋彩音': 'named unit and piano performance', '小田えりな': 'named unit performance and OG introduction',
    '奥原妃奈子': 'named musical-unit performance', '吉田華恋': 'named musical-unit performance', '清水麻璃亜': 'named final five-member graduation segment',
    '服部有菜': 'named final five-member graduation segment', '藤園麗': 'named final five-member graduation segment', '平野ひかる': 'named final five-member graduation segment',
  };
  addCandidate(person, '2023-04-30', '2023-05-02', topics.finale, eventIds.finale, id,
    [sourceIds[0]], [claimIds[0]], roleByName[name],
    'A directly named public performance detail in the official post-event article. It is one shared concert topic, not proof of the member appearing in every song or a claim of private player interaction.');
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.known_date_presence_member_year_records = coverage.counts.known_verified_member_year_records;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += 46;
roster.updated_at = '2026-11-16';
need(anniversaryCandidates.length === 28 && finaleCandidates.length === 18 && memberEvents.length === 4401
  && coverage.counts.known_verified_member_year_records === 1070 && roster.date_evidence.length === 2875,
  'H408 member/year/date-evidence totals did not reconcile.');

matrix.rows.push({
  id: 'H408', subject: 'Team 8九周年特別公演、休止前最後演唱會與延後媒體／服務轉換', year_range: '2022-10-07 to 2023-06-10',
  claim_ids: ['AKB15-C213', 'AKB15-C214', ...claimIds], claim_source: akb + 'claims.json',
  research_status: 'Official primary reports distinguish the October 2022 future pause announcement, April 6 2023 ninth-anniversary performance (28 named members), April 30 two-show finale (29 current members at the daytime entrance and a separately reported 32 former-member reunion segment), the May 2 fan-club category rule already announced April 27, and a June 10 documentary broadcast announcement. The event is an activity pause, not the individual departure of every member.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Model a fan who knows Team 8 since the 2014 public greeting and a fan who first encounters the 2023 retrospective, plus remote, time-poor, family-bound, working and non-attending paths. The ninth-anniversary cast and last-concert scenes come from separate dated reports; only named performers receive person-year evidence, and no full as-run roster is invented. Distinguish 活動休止 from individual graduation or 解散. A fan-club birthday-mail category changes from Team 8 through May 1 to the concurrent team from May 2, which requires a user setting update but does not establish individual personnel dates. The June 10 documentary is a scheduled CS TV route, with subscription and region unknown. Keep missed, delayed, free-to-skip, local, paid-service and later discovery routes; research-only, no runtime/save/replay/frozen 0.11 behavior claimed.',
  evidence: [
    akb + 'sources.json#AKB15-S204', akb + 'sources.json#AKB15-S219', akb + 'sources.json#AKB15-S220', akb + 'sources.json#AKB15-S221',
    ...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id),
    ...memberEvents.filter((row) => row.id.includes('-h408-')).map((row) => akb + 'member-events.json#' + row.id),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'No complete lineup is inferred from the article’s selected names; 29 is the official day-show entrance count and 32 is the separately described former-member group. The 61-member statement applies to one segment. The mail-category cutoff does not substitute for an individual transfer register. Documentary broadcast completion, player subscription/reception and personal viewing are unknown.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let updatedValidator = validator;
const oldCumulative = "historyMatrix.counts.rows===395&&historyMatrix.counts.checks===394&&historyMatrix.counts.gap===377&&sources.length===1609&&claims.length===1641&&groupEvents.length===1211&&memberEvents.length===4355&&coverage.counts.known_verified_member_year_records===1041&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2829&&researchSummary.latest_research_batch==='H407'&&researchSummary.latest_batch_runtime_changed===false";
const newCumulative = "historyMatrix.counts.rows>=395&&historyMatrix.counts.checks>=394&&historyMatrix.counts.gap>=377&&sources.length>=1609&&claims.length>=1641&&groupEvents.length>=1211&&memberEvents.length>=4355&&coverage.counts.known_verified_member_year_records>=1041&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2829&&['H407','H408'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(updatedValidator.split(oldCumulative).length - 1 === 2, 'Expected the historical H406 and H407 exact cumulative checks.');
updatedValidator = updatedValidator.replaceAll(oldCumulative, newCumulative);
const latestBatchPattern = /\[([^\[\]]*'H407'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g;
updatedValidator = updatedValidator.replace(latestBatchPattern, (match, names) => names.includes("'H408'")
  ? match : '[' + names + ",'H408'].includes(researchSummary.latest_research_batch)");
need(updatedValidator.includes('rows.length === 26'), 'Cannot locate the pre-H408 2023 event count assertion.');
updatedValidator = updatedValidator.replace('rows.length === 26', 'rows.length === 28')
  .replace('all 26 2023 group events, including H212–H214 additions, must remain research-only', 'all 28 indexed 2023 group events through H408 must remain research-only');
need(updatedValidator.includes('candidates.length === 62'), 'Cannot locate the pre-H408 counted 2023 member-candidate assertion.');
updatedValidator = updatedValidator.replace('candidates.length === 62', 'candidates.length === 108')
  .replace('expected 62 counted 2023 member-topic rows after adding six individually sourced 18期 profile episodes; found ', 'expected 108 counted 2023 member-topic rows after adding H408 Team 8 stage coverage; found ');
need(!updatedValidator.includes("check('H408 preserves Team 8 activity pause"), 'H408 validator check already exists.');
const h408Check = [
  "check('H408 preserves Team 8 pause, dated named stage work, former-member reunion and delayed access routes',()=>{",
  '  const sourcesAdded=' + JSON.stringify(sourceIds) + ', claimsAdded=' + JSON.stringify(claimIds) + ', anniversaryNames=' + JSON.stringify(anniversaryNames) + ', finaleNames=' + JSON.stringify(finaleNames) + ', eventIds=' + JSON.stringify(eventIds) + ', topics=' + JSON.stringify(topics) + ';',
  "  const pause=groupEvents.find(x=>x.id===eventIds.finale), anniversary=groupEvents.find(x=>x.id===eventIds.anniversary), mail=groupEvents.find(x=>x.id===eventIds.mailSwitch), documentary=groupEvents.find(x=>x.id===eventIds.documentary), memberRows=memberEvents.filter(x=>x.id.includes('-h408-')), yearRows=coverage.member_years.filter(x=>x.year===2023&&x.coverage_status?.includes('source_supported_date_specific_public_activity_year')), dateRows=memberRosterRegister.date_evidence.filter(x=>x.source_ids?.some(id=>['AKB15-S219',sourcesAdded[0]].includes(id))&&['2023-04-06','2023-04-30'].includes(x.date_value));",
  "  requireValue(sourcesAdded.every(id=>sources.some(x=>x.id===id))&&claimsAdded.every(id=>claims.some(x=>x.id===id))&&eventIds.finale&&eventIds.anniversary,'H408 must keep its two new official sources and three new claims linked to existing event nodes.');",
  "  requireValue(anniversary?.event_date==='2023-04-06'&&anniversary?.member_names_ja.length===28&&anniversary?.announced_nonattendance_names_ja.includes('清水麻璃亜')&&anniversary?.performance_highlights.includes('「サヨナラじゃない」first performance'),'H408 must keep the 28 named ninth-anniversary cast and single-event nonattendance bounded.');",
  "  requireValue(pause?.event_date==='2023-04-29/2023-04-30'&&pause?.official_reported_current_members_at_day_show_opening===29&&pause?.official_reported_former_members_in_reunion_segment===32&&pause?.official_reported_historical_team8_members_together_at_segment===61&&pause?.generation_transition_wording.includes('活動休止')&&pause?.generation_transition_wording.includes('not every member'),'H408 must preserve the official event counts and distinguish a team pause from member departures.');",
  "  requireValue(mail?.team8_category_available_through==='2023-05-01'&&mail?.concurrent_team_category_from==='2023-05-02'&&mail?.actual_member_membership_transfer_date_inferred===false&&documentary?.scheduled_start==='17:00'&&documentary?.scheduled_duration_hours===2&&documentary?.actual_attendance.includes('not confirmed'),'H408 must distinguish service settings and a scheduled documentary from individual membership and completed access.');",
  "  requireValue(memberRows.length===46&&memberRows.filter(x=>x.topic_group===topics.anniversary).length===28&&memberRows.filter(x=>x.topic_group===topics.finale).length===18&&yearRows.length===29&&dateRows.length===46&&coverage.members.length===421,'H408 must add only 46 named public scene rows, 29 date-specific member-years and 46 date facts on existing identities.');",
  "  requireValue(finaleNames.every(name=>memberRows.some(x=>x.member_name_ja===name&&x.member_year_counted===true))&&anniversaryNames.every(name=>memberRows.some(x=>x.member_name_ja===name&&x.topic_group===topics.anniversary&&x.cohort==='チーム8')),'H408 named cast candidates must remain on the unified canonical Team 8 member axis.');",
  "  requireValue(historyMatrix.rows.find(x=>x.id==='H408')?.runtime_status==='gap'&&historyMatrix.rows.find(x=>x.id==='H408')?.runtime_verified===false&&matrixCountsAreCoherent&&historyMatrix.counts.rows===396&&historyMatrix.counts.checks===395&&historyMatrix.counts.gap===378&&sources.length===1611&&claims.length===1644&&groupEvents.length===1213&&memberEvents.length===4401&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2875&&researchSummary.latest_research_batch==='H408'&&researchSummary.latest_batch_runtime_changed===false,'H408 exact totals must reconcile while preserving the unknown year denominator and research-only runtime gap.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421,'H408 must add no new identity and retain synchronized member indexes.');",
  '});',
].join('\n') + '\n\n';
const h407Marker = "check('H407 keeps Team 8 tour route";
need(updatedValidator.includes(h407Marker), 'Cannot locate H407 insertion point.');
updatedValidator = updatedValidator.replace(h407Marker, h408Check + h407Marker);

const progressLine = '- [x] H408新增2來源／3主張／2群體事件；擴充既有周年與休止節點，記錄2023-04-06九周年公演28名有名出演者、4月30日休止前兩場演唱會、日場29名現役登場及其中一段32名OG／61名歷代成員同台，以及柱の会生日電郵5月2日轉用兼任隊分類、6月10日紀錄片播出公告。成員軸新增46筆有名公開舞台題材、29個日期限定2023人年、46個日期presence；沒有新增身份，完整人年分母仍unknown。更新後總量1,611來源／1,644主張／1,213群體記錄／4,401成員候選；421身份／1,070已知人年／2,875日期事實；矩陣396列／395 checks／378 gap／16 partial／2 reference-only／0 full。research-only，runtime／存檔／replay／凍結v0.11不變；指定研究驗收器待執行。詳見[H408研究稿](docs/research/akb-2023-team8-nine-year-finale-and-service-transition-h408.md)。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  const lines = readText(p).split(/\r?\n/);
  need(lines.length > 1, 'Cannot prepend H408 summary to ' + p);
  writeText(p, lines[0] + '\n\n' + progressLine + '\n\n' + lines.slice(1).join('\n'));
}
let debug = readText('DEBUG_HANDOFF.md');
debug = debug.replace(/^## Current checkpoint — after H407\r?\n[\s\S]*?\r?\n## Current checkpoint — after H406/, [
  '## Current checkpoint — after H408',
  '- H408 distinguishes Team 8’s 2023 ninth-anniversary show, last concert, fan-club service category switch and announced documentary; an activity pause is not individual departure or dissolution.',
  '- Added 2 sources / 3 claims / 2 new group records / 46 named member topics / 29 point-only 2023 member-years / 46 exact-date facts / one matrix row. Totals 1,611 sources / 1,644 claims / 1,213 group records / 4,401 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,875 date facts; matrix 396 / 395 checks / 378 gaps / 16 partial / 2 reference-only / 0 full.',
  '- Research-only, no runtime/save/replay/frozen v0.11 changes. Required research validator pending. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue 2023–2024 member-specific activity and generation handoff research; count shared public group work when individual moments are not documented, and never force missing scenes.',
  '',
  '## Current checkpoint — after H406',
].join('\n'));
writeText('DEBUG_HANDOFF.md', debug);
let taskText = readText('TASKS.md');
need(taskText.includes('- [x] H407：'), 'Cannot locate completed H407 task anchor.');
taskText = taskText.replace('- [x] H407：', '- [x] H408：補強既有Team 8 2023年活動休止、九周年公演、最後演唱會與延後數位／付費電視／會員服務路線。新增2來源、3主張、2群體事件、46名成員題材、29個日期限定人年及46日期presence；1,070人年分母仍unknown。驗收後狀態記於H408研究稿。詳見[H408研究稿](docs/research/akb-2023-team8-nine-year-finale-and-service-transition-h408.md)。\n- [x] H407：');
writeText('TASKS.md', taskText);
const inventoryEntry = [
  '## H408｜Team 8九周年、休止前最後演唱會與延後回看（S1612–S1613／C1642–C1644）',
  '- 重開既有官方2023-04-07九周年劇場回顧，記錄4月6日28名出演者、單場不參加者清水麻璃亜、歷代劇場曲目與「サヨナラじゃない」初披露。',
  '- 官方5月2日兩場完場報告記錄4月30日ぴあアリーナMM日夜場、日場29名現役登場、另一段32名OG與現役共61名歷代Team 8成員、重現2014打招呼、列名演出及OG回歸；非完整逐曲名單不作補猜。',
  '- 分清活動休止與個人畢業／解散；補入官方柱の会5月2日分類改動與6月10日付費CS紀錄片公告，個人設定、地區收訊及觀看均未知。46名具名成員舞台題材與29個日期限定2023人年沿用同一canonical Team 8 cohort，0新身份。研究驗收：待執行，見[H408稿](docs/research/akb-2023-team8-nine-year-finale-and-service-transition-h408.md)。',
  '',
].join('\n');
let inventory = readText('SOURCE_INVENTORY.md');
need(inventory.includes('## H407'), 'Cannot locate H407 in source inventory.');
inventory = inventory.replace('## H407', inventoryEntry + '## H407');
writeText('SOURCE_INVENTORY.md', inventory);

const report = [
  '# H408｜Team 8九周年與休止前最後演唱會：世代重逢、活動延續及延後接觸', '', '日期：2026-11-16', '',
  '## 研究結果', '',
  'H407沿「47の素敵な街へ」巡演追到2021完走；H408接住2022宣布活動休止後的最後一個月。這段歷史對老飯可連回2014第一次向粉絲公開的問候與青色格紋衣裝；對新飯則可能先由最後演唱會、OG回歸或之後的紀錄片認識Team 8。把身份當作條件組合，不假定所有人都由成立首日追起。',
  '', '## 已核實時間線', '',
  '- **2022-10-07：預告未來休止。** 既有官方公告指出，2023年春季演唱會和劇場九周年公演後Team 8活動休止；休止期間成員仍以兼任隊所屬AKB48成員身份繼續活動。這是預告，不是2022年立即解散。',
  '- **2023-04-06：九周年劇場公演。** 官方翌日回顧列出28名出演成員，並單獨註明清水麻璃亜未參加「該場」；現場回顧「PARTYが始まるよ」「会いたかった」等舊劇場曲，首次表演「サヨナラじゃない」。清水當場缺席不等於離隊。',
  '- **2023-04-30：最後兩場演唱會。** 官方事後報告確認日、夜兩場於ぴあアリーナMM舉行。日場有29名現役成員登場，重演2014年首次見粉絲時的招呼和藍格紋衣裝；一個重聚段落有32名OG加入，報道稱同台歷代Team 8成員共61名。這些是官方報道口徑，不重建每首歌或每一段的完整名單。橫山結衣、中野郁海等OG回場；首場再看是播報的場景，不是人人相同的飯圈反應。',
  '- **現場段落與個人工作。** 官方報道列東日本／西日本分組演出SKE48、NMB48曲目；坂口渚沙、濵咲友菜、本田仁美、小栗有以、大西桃香、倉野尾成美、岡部麟、下尾みう、高岡薫、川原美咲、髙橋彩音、小田えりな、奧原妃奈子、吉田華戀、清水麻璃亜、服部有菜、藤園麗及平野ひかる各有被點名的舞台片段。高岡薫的小提琴和髙橋彩音的鋼琴是可追來源的個人表演，不代表她們的全部生涯。現場有已宣布／當日畢業成員的演出段落，畢業日期按其他正式紀錄分別核對。',
  '- **用語與成員後續。** 官方使用「活動休止」；最後演唱會報道轉述秋元康來信解釋不採「解散」措辭。2022公告說成員仍續作AKB48成員；這不是每位成員的個人去留登記。另有柱の会生日電郵分類在5月1日前仍用Team 8、5月2日起改用成員兼任隊的規則，若未改設定可能停收服務郵件；這是會員服務更改，不推定每位粉絲實際設定或每人正式入隊日期。',
  '- **延後觀看。** 2023-04-30官方公告預定6月10日17時在CSテレ朝チャンネル1播出兩小時《AKB48 Team8 9年間のキセキ》，內容包括最後一個月、地方活動、九周年公演、彩排和演唱會。公告列付費電視服務路徑，但沒有證明玩家所在地域收到訊號、已訂閱或節目實際播出。',
  '', '## 成員軸處理', '',
  `- 28名九周年公演出演者全部沿用現有canonical Team 8身份；缺少2023年度活動列者只新增4月6日單日公開活動記錄。清水麻璃亜只因4月30日具名舞台記錄新增2023點年。沒有連續在籍日期的證據，因此不外推全年。名單：${anniversaryNames.join('、')}。`,
  `- 18名個人具名舞台片段新增第二個同年公開題材；28名共享九周年公演題材仍只算一個事件。重複出現在兩場者以兩個不同topic計數，但不把本人反應或私下互動捏造出來。其餘出席者未有直接具名片段時，沿用共享團體資料，不硬湊個人場面。`,
  '- 報道以例子點出佐藤栞、横山結衣、中野郁海、山田菜々美、太田奈緒等OG；仍有完整32人名單未在本文核對。OG的回歸出場留在群體記事，沒有加成2023 AKB在籍人年。',
  '', '## 可轉為玩家遭遇的寫法（目前research-only）', '',
  '- 老飯可能記得最初亮相或某一個地方代表，新飯可能是第一次看到復刻問候；同一件事可因玩家入坑年份與手上存檔記憶不同而有不同回響。',
  '- 家庭照顧、輪班、住處、票務和請假狀態可以令玩家去到一場、只看有權限的播送、錯過現場而後看紀錄片、或略過活動。官方頁未提供抽選結果或個別粉絲觀眾資料，不保證入場。',
  '- Team 8分類轉換可成為實際訂閱設定提醒，也可完全錯過、沒有相關服務或不採取行動；不把按時改設定當成粉絲忠誠度。',
  '- 「活動休止」連結成員人生時，要分開已畢業者、仍作AKB48活動者、曾以OG身份回場者與玩家自行淡出／再入坑。稱號或長期回響由玩家經歷形成，不把消費量或傷身當勝利條件。',
  '', '## 缺口與驗收狀態', '',
  '- 尚未核實每一首歌完整cast、32名OG完整名單、逐人兼任隊實際調動日期、各粉絲票務結果與入場、紀錄片實際播出及每地收視可得性。',
  '- 新增2來源／3主張／2群體事件／46名成員候選／29個日期限定人年／46日期presence；總庫1,611來源／1,644主張／1,213群體記錄／4,401成員候選；421身份／1,070已知人年（完整分母unknown）／2,875日期事實；矩陣396列／395 checks／378 gap／16 partial／2 reference-only／0 full。',
  '- 指定研究驗收器待執行。此批未連接runtime，未驗存檔／舊版replay／瀏覽器實玩，未改凍結v0.11。',
  '', '下一步：延續2023–2024成員個人活動與代際交接研究；有可靠團體題材即可共享，沒有個人代表工作便留明缺口。', '',
].join('\n');
writeText('docs/research/akb-2023-team8-nine-year-finale-and-service-transition-h408.md', report);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + 46;
summary.latest_research_batch = 'H408'; summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 2;
summary.latest_batch_member_event_rows_added = 46; summary.latest_batch_member_event_candidates_added = 46;
summary.latest_batch_member_years_added = 29; summary.latest_batch_new_member_years = 29;
summary.latest_batch_date_presence_facts_added = 46; summary.latest_batch_date_evidence_facts_added = 46; summary.latest_batch_date_evidence_rows_added = 46;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 2, claims: 3, group_events_added: 2, group_events_updated: 2,
  member_event_candidates_added: 46, member_years_added: 29, identities_added: 0, date_presence_facts_added: 46,
  date_evidence_rows_added: 46, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h408_sources_added = 2; summary.h408_claims_added = 3; summary.h408_group_events_added = 2;
summary.h408_member_event_candidates_added = 46; summary.h408_member_years_added = 29;
summary.h408_identities_added = 0; summary.h408_date_presence_facts_added = 46; summary.h408_runtime_changed = false;
summary.latest_research_batch_note = 'H408 enriches Team 8 ninth-anniversary and pause nodes with dated cast and scenes; separates the April 30 last concerts, former-member reunion, concurrent-team fan-club category cutoff, and scheduled later documentary. Adds 2 sources, 3 claims, 2 group records, 46 named member rows, 29 point-only 2023 member-years, and 46 date facts; no identities or runtime.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Official Team 8 after-event concert report and AKB48 fan-club category notice were directly opened. Existing official ninth-anniversary and documentary notices were reopened and enriched. Personal access, subscription, attendance and exact membership intervals remain unknown.';
summary.latest_batch_member_names = participants;
summary.latest_batch_member_year_pairs = participants.map((name) => name + '@2023');
summary.latest_batch_new_member_year_names = newYearNames;
summary.latest_batch_new_member_years = newYearNames.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.latest_batch_member_event_rows = 46; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [topics.anniversary]: 28, [topics.finale]: 18 };

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeJson(paths.coverage, coverage); writeJson(paths.roster, roster);
writeText(paths.validator, updatedValidator);
console.log(JSON.stringify({ batch: 'H408', sourcesAdded: 2, claimsAdded: 3, groupEventsAdded: 2, groupEventsUpdated: 2,
  memberCandidatesAdded: 46, newDateSpecificMemberYears: newYearNames.length, newIdentities: 0, dateEvidenceFactsAdded: 46,
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length,
    memberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts }, backup }, null, 2));
