import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: base + 'sources.json', claims: base + 'claims.json', events: base + 'events.json',
  members: base + 'member-events.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', coverage: chronology + 'member-year-coverage.json',
  register: chronology + 'member-roster-register.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const text = (path) => readFileSync(resolve(root, path), 'utf8');
const read = (path) => JSON.parse(text(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };

const backup = resolve(root, 'output/r15/backups/H402-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(files), ...docs]) {
  const src = resolve(root, path), dst = resolve(backup, path.replaceAll('/', '__'));
  need(existsSync(src), 'Missing H402 input: ' + path);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events);
const memberEvents = read(files.members), summary = read(files.summary), matrix = read(files.matrix);
const coverage = read(files.coverage), roster = read(files.register);
let validator = text(files.validator);
need(summary.latest_research_batch === 'H401' && sources.length === 1572 && claims.length === 1607
  && events.length === 1181 && memberEvents.length === 4275
  && coverage.counts.known_verified_member_year_records === 1012
  && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2751
  && matrix.counts.rows === 389 && matrix.counts.checks === 388 && matrix.counts.gap === 371,
'Expected the validated H401 baseline; do not apply H402 over another batch.');

const sourceIds = ['AKB15-S1575', 'AKB15-S1576', 'AKB15-S1577', 'AKB15-S1578'];
const claimIds = ['AKB15-C1608', 'AKB15-C1609'];
const eventIds = { launch: 'akb-2011-google-plus-launch-press', demo: 'akb-2011-google-plus-maeda-hangout-demo' };
const launchTopic = 'akb_2011_google_plus_launch_press_attendees';
const demoTopic = 'akb_2011_google_plus_maeda_hangout_public_demo';
const names = ['前田敦子', '篠田麻里子', '高橋みなみ', '指原莉乃', '高城亜樹'];
const peopleByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const people = names.map((name) => peopleByName.get(name));
need(people.every(Boolean), 'H402 press attendees must resolve through the canonical member table.');
const peopleById = new Map(people.map((person) => [person.name_ja, person]));
const yearRows = new Map(names.map((name) => {
  const person = peopleById.get(name), year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2011);
  need(Boolean(year), 'H402 participant lacks a sourced 2011 member-year: ' + name);
  return [name, year];
}));
const candidateIds = names.map((name) => 'akb15-member-h402-google-plus-launch-' + peopleById.get(name).id.split(':')[1]);
const demoCandidateId = 'akb15-member-h402-google-plus-demo-' + peopleById.get('前田敦子').id.split(':')[1];
need(!sources.some((row) => sourceIds.includes(row.id)) && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => Object.values(eventIds).includes(row.id))
  && !memberEvents.some((row) => row.topic_group === launchTopic || row.topic_group === demoTopic)
  && !matrix.rows.some((row) => row.id === 'H402'), 'H402 source, event, topic, or matrix IDs already exist.');
need(!roster.date_evidence.some((fact) => people.some((person) => person.id === fact.member_id)
  && fact.date_value === '2011-12-08' && (fact.source_ids ?? []).some((id) => sourceIds.includes(id))),
'An H402 member/date/source fact already exists.');
need(!sources.some((row) => row.url === 'https://www.cinematoday.jp/news/N0037676'
  || row.url === 'https://www.j-cast.com/2011/12/08115693.html?p=all'
  || row.url === 'https://weekly.ascii.jp/elem/000/002/608/2608031/'
  || row.url === 'https://news.mynavi.jp/article/20111209-a026/'),
'One or more H402 contemporary source URLs are already indexed.');

const urls = [
  'https://www.cinematoday.jp/news/N0037676',
  'https://www.j-cast.com/2011/12/08115693.html?p=all',
  'https://weekly.ascii.jp/elem/000/002/608/2608031/',
  'https://news.mynavi.jp/article/20111209-a026/',
];
const sourceRows = [
  {
    id: sourceIds[0], title: 'シネマトゥデイ同期報道：AKB48 Google+新戦略発表會', url: urls[0],
    published_at: '2011-12-08T13:44:00+09:00', publication_date_status: 'Article timestamp is 2011-12-08 13:44 JST.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_entertainment_report_directly_opened',
    observed_via: 'Directly opened same-day report. It names 前田敦子、高橋みなみ、篠田麻里子、指原莉乃、高城亜樹 at the launch press conference, says the event was streamed on AKB Official YouTube, and describes translation, Hangout and live-streaming as project features. Its approximate 260-member group scope differs from other reports and is not treated as a reconciled census.',
    content_sensitivity: 'public press appearance and contemporary platform announcement; paraphrase only', rights_status: 'limited_factual_paraphrase_only',
    claims: claimIds, retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[1], title: 'J-CAST同期報道：Google+與AKB48集團資訊更新計劃', url: urls[1],
    published_at: '2011-12-08T13:51:00+09:00', publication_date_status: 'Article timestamp is 2011-12-08 13:51 JST.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_technology_and_entertainment_report_directly_opened',
    observed_via: 'Directly opened same-day report. It describes circle-follow updates, five-language machine translation, a planned Hangout connecting one member and nine fans, and planned live streaming. It describes approximately 260 members as AKB48/SKE48/NMB48, unlike other reports naming additional groups; exact participating roster remains unresolved.',
    content_sensitivity: 'contemporary platform feature and access reporting', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[1]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[2], title: '週刊アスキー同期報道：Google+發表會與前田敦子Hangout公開示範', url: urls[2],
    published_at: '2011-12-08T18:30:00+09:00', publication_date_status: 'Article shows update time 2011-12-08 18:30 JST.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_technology_press_event_report_directly_opened',
    observed_via: 'Directly opened event report. It names five attending AKB48 members, describes planned follow/translation/Hangout/concert streaming features, and reports that 前田敦子 took part in a public Hangout demonstration with a selected fan after the press event. It also contains a statement that all-member posting begins December 18 despite its December 8 publication; this date is internally inconsistent and is retained as unresolved, not used as a verified rollout date. Its approximate 260-member roster differs from other reports.',
    content_sensitivity: 'public press and broadcast demonstration; selected fan identity and selection method unknown', rights_status: 'limited_factual_paraphrase_only',
    claims: claimIds, retrieval_status: 'directly_opened_contemporaneous_event_report',
  },
  {
    id: sourceIds[3], title: 'マイナビニュース同期報道：Google+、姉妹團參與與「部屋っ子」帳號', url: urls[3],
    published_at: '2011-12-09T11:30:00+09:00', publication_date_status: 'Article states publication date 2011-12-09 11:30; the described press event took place December 8.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_technology_press_report_directly_opened',
    observed_via: 'Directly opened next-day report. It names the same five AKB48 attendees, says AKB48/SKE48/NMB48/HKT48 members participated while JKT48 was planned for later, and reports that under-18 members used a shared 「部屋っ子」 account because they could not create individual accounts. This is one contemporary report of member-side account routing, not a rule about players or proof all younger members posted at a particular time.',
    content_sensitivity: 'public member-account structure and age-routing report', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
];
sources.push(...sourceRows);

const claimRows = [
  {
    id: claimIds[0],
    claim: 'AKB48與Google於2011-12-08在東京六本木的Google舉行新戰略發表會，正值AKB48劇場開幕六周年。映画.com、週刊アスキー及翌日マイナビ報道具名列前田敦子、篠田麻里子、高橋みなみ、指原莉乃、高城亜樹五人出席；会見亦由AKB48官方YouTube直播。週刊アスキー另報道會後前田敦子曾與一名被選中的粉絲進行公開Hangout示範；該粉絲身份、選出方法及一般粉絲可否參與均不明。',
    source_ids: [sourceIds[0], sourceIds[2], sourceIds[3]], event_date: '2011-12-08', known_since: '2011-12-08',
    date_precision: 'Three contemporaneous reports date the press event to December 8; interview/demo capture is not independently logged beyond the event report.',
    verification_status: 'Three contemporary reports corroborate date and five names; ASCII alone reports the post-conference Maeda Hangout demonstration.',
    scope: 'Five named press attendees are point presences. The Hangout report does not identify the selected fan or establish selection criteria, ordinary eligibility, or a player’s participation.',
  },
  {
    id: claimIds[1],
    claim: '2011年12月發表的Google+企劃宣稱以成員更新、Circle追蹤、五種語言翻譯、最多十人Hangout及演唱會串流建立粉絲接觸入口。同期報道對約260名參與者的姊妹團範圍不一致：J-CAST列AKB48／SKE48／NMB48，週刊アスキー列AKB48／SKE48／NMB48／JKT48，映画.com提及HKT48與JKT48，マイナビ則稱HKT48已參與、JKT48預定稍後加入；不把任何單一報道當成完整已核名冊。マイナビ報道未滿18歲成員以共用「部屋っ子」帳號發文；這是同期媒體對成員端帳號安排的描述，不代表玩家年齡限制。週刊アスキー所列「12月18日全員開始投稿」與文章刊日12月8日不一致，開始日期保留未解。AKB48官方2012-01-18後續確認紅白對抗歌合戰首場直播的YouTube播放次數超過270萬，並報日本60%／海外40%觀看比例；該官方回顧只稱播放次數／比例，並在註釋說海外成員頁之非英文內容由Google翻譯，不能推成獨立觀眾、特定城市的可用性或每位玩家觀看。',
    source_ids: [...sourceIds, 'AKB15-S608'], event_date: '2011-12-08/2012-01-18', known_since: '2011-12-08',
    date_precision: 'Launch features are reported on December 8–9, 2011; the official stream metrics and detailed translation scope were published January 18, 2012.',
    verification_status: 'Feature description and group roster vary among four contemporary reports; later official January follow-up documents reported view metrics and AKB member translation scope.',
    scope: 'Announced features are not proof of account access, language quality, selection or use. 2.7 million is views, not unique viewers. Under-18 routing refers to members, not player access. The date for universal member posting is unresolved.',
  },
];
claims.push(...claimRows);
const officialMetricSource = sources.find((row) => row.id === 'AKB15-S608');
need(Boolean(officialMetricSource) && claims.some((row) => row.id === 'AKB15-C597'), 'H402 expects the existing official metric source and linked H106 claim.');
officialMetricSource.claims = [...new Set([...(officialMetricSource.claims ?? []), claimIds[1]])];

const launchEvent = {
  id: eventIds.launch, generation: null, member_ids: [], member_names_ja: [], event_date: '2011-12-08', event_end_date: null,
  known_since: '2011-12-08', kind: 'google_plus_launch_press_event_and_member_publication_project',
  source_ids: [sourceIds[0], sourceIds[1], sourceIds[2], sourceIds[3]], claim_ids: claimIds,
  verification_status: 'Three same-day/next-day reports identify the five named AKB48 attendees; feature details and participating sister-group scope differ across reports.',
  actual_attendance: 'Five named members are reported attendees; no other member or player attendance is inferred.',
  playability: 'research_only; a fictional player may first encounter a translated headline, a friend’s shared post, the official live stream, or an archive later; school rules, device/internet access, language, time zone, privacy concerns, shift schedules and household rules may limit use. Following a member does not guarantee a reply or Hangout selection.',
  scope_note: 'The launch is an online contact route announced to address difficulty attending in person. The “about 260” member/group scope conflicts among contemporary outlets. 「部屋っ子」 is reported for member accounts under age 18, not player accounts. ASCII’s all-member posting date of Dec 18 is inconsistent with its own Dec 8 article and remains unresolved.',
  announcement_date: '2011-12-08', venue: '六本木ヒルズ Google', press_attendees_ja: names,
  planned_features: ['member posts', 'Circle follow', 'five-language translation as described by contemporary coverage', 'Hangout with selected fans', 'concert livestream'],
  participating_roster_status: 'source_discrepancy; approximately 260 is reported but AKB/SKE/NMB/HKT/JKT scope varies; no reconciled exact roster',
  universal_posting_start_date: null, universal_posting_start_status: 'unresolved; one same-day article says Dec 18 despite being dated Dec 8',
  age_account_routing: 'Mynavi reports members under 18 used a shared 「部屋っ子」 account; not a player-access rule',
  world_metric_source_ids: ['AKB15-S608'], world_metric_claim_ids: ['AKB15-C597'],
};
const demoEvent = {
  id: eventIds.demo, generation: null, member_ids: [peopleById.get('前田敦子').id], member_names_ja: ['前田敦子'],
  event_date: '2011-12-08', event_end_date: null, known_since: '2011-12-08',
  kind: 'reported_post_press_public_hangout_demonstration', source_ids: [sourceIds[2]], claim_ids: [claimIds[0]],
  verification_status: '週刊アスキー contemporaneous event report names Maeda in a public Hangout demonstration after the press conference; no independent attendee list or fan-selection process found.',
  actual_attendance: 'Report names the public demonstration and one selected fan but does not identify the fan.',
  playability: 'research_only; the demonstration can inspire a rare “watched a public video-chat demo” memory, while ordinary players can only read the report or miss it. Never promise that a player is selected or that a named member privately remembers them.',
  scope_note: 'A distinct public demo reported after the launch press event, not a recurring access entitlement or proof of general fan eligibility.',
  featured_member_ja: '前田敦子', selected_fan_identity: null, selection_method: null,
};
events.push(launchEvent, demoEvent);
const kouhakuEvent = events.find((row) => row.id === 'akb-2011-first-kouhaku-team-and-regional-viewing');
need(Boolean(kouhakuEvent), 'H402 expects the already indexed first Red/White event.');
kouhakuEvent.source_ids = [...new Set([...(kouhakuEvent.source_ids ?? []), 'AKB15-S608'])];
kouhakuEvent.claim_ids = [...new Set([...(kouhakuEvent.claim_ids ?? []), 'AKB15-C597'])];
kouhakuEvent.official_retrospective_metrics = 'Official AKB report dated 2012-01-18: over 2.7 million YouTube views and a Japan 60% / overseas 40% viewing share; not unique viewers or proof of local access.';

function addCandidate(name, topic, eventId, sourceList, claimList, kind, role, precision, scope) {
  const person = peopleById.get(name), year = yearRows.get(name);
  const cohortLabel = year.cohort_labels?.[0] ?? year.cohort_label;
  const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  const cohortRegister = roster.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  need(Boolean(cohortCoverage && cohortRegister), 'H402 shared cohort index missing for ' + name);
  const candidateId = topic === launchTopic ? candidateIds[names.indexOf(name)] : demoCandidateId;
  need(!memberEvents.some((row) => row.id === candidateId), 'H402 candidate already exists: ' + candidateId);
  const candidate = {
    id: candidateId, generation: year.generation, cohort: cohortLabel, member_id: person.id, member_name_ja: name,
    event_date: '2011-12-08', event_end_date: null, announcement_date: null, known_since: '2011-12-08',
    kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, eventIds.launch],
    source_ids: sourceList, claim_ids: claimList, verification_status: 'Contemporaneous reporting supports one dated public-work candidate only; no player contact, private response or continuous membership boundary is inferred.',
    content_sensitivity: 'public member media work; no private interaction or authentic personal feeling is inferred',
    member_year_counted: true, research_target_tier: year.assigned_priority_groups?.[0] ?? 'generation_1_to_7_5_topics',
    participation_role: role,
    playability: 'research_only; a fictional fan may learn about the project, observe the demonstration through media, encounter posts later, or never use this service. Named member work does not imply a player was present or received a reply.',
    date_precision: precision, scope_note: scope,
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: '2011-12-08', event_year: 2011, kind,
    topic_group: topic, source_ids: sourceList, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...sourceList])];
  person.roster_source_status = (person.roster_source_status ?? '') + '; H402 reports one 2011 Google+ public-work point: ' + role + '.';
  year.counted_topic_ids = [...new Set([...(year.counted_topic_ids ?? []), topic])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year['2011'] = year.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
  return { person, cohortRegister };
}

for (const name of names) {
  const result = addCandidate(name, launchTopic, eventIds.launch, [sourceIds[0], sourceIds[2], sourceIds[3]], [claimIds[0]],
    'named_member_at_2011_google_plus_launch_press_event', 'One of five named AKB48 press attendees.',
    'Contemporaneous event coverage dates the press conference and named appearance to 2011-12-08.',
    'One shared launch-event topic; this does not imply that the member used a personal account, replied to the player, or that the player had service access.');
  roster.date_evidence.push({ member_id: result.person.id, cohort_label: result.cohortRegister.cohort_label,
    cohort_path_labels: [result.cohortRegister.cohort_label], fact_type: 'date_specific_public_activity_presence',
    date_value: '2011-12-08', date_precision: 'day', source_ids: [sourceIds[0], sourceIds[2], sourceIds[3]],
    status: 'Cinema Today, Weekly ASCII and Mynavi name ' + name + ' among five members at the Google+ press event on 2011-12-08.',
    interpretation: 'Point public press-work presence only; no account activity, private fan reply or continuous membership interval inferred.' });
  result.person.membership_intervals_verified ??= [];
  result.person.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: '2011-12-08',
    interval_type: 'one-date contemporaneously reported Google+ launch press appearance; no continuous interval inferred',
    source_ids: [sourceIds[0], sourceIds[2], sourceIds[3]], verification_status: 'Three contemporary reports name the member at the press event.',
    scope: 'Point press presence only; not evidence of a particular player’s account access or member interaction.' });
  result.cohortRegister.date_specific_presence_fact_count += 1;
}
const maeda = addCandidate('前田敦子', demoTopic, eventIds.demo, [sourceIds[2]], [claimIds[0]],
  'named_member_in_reported_public_google_plus_hangout_demo', 'Public Hangout demonstration reported after the press conference.',
  'Weekly ASCII report is dated 2011-12-08 and describes the demonstration after the same-day conference.',
  'Only a media-reported public demonstration with one unnamed selected fan; selection method and general access are unknown.');
roster.date_evidence.push({ member_id: maeda.person.id, cohort_label: maeda.cohortRegister.cohort_label,
  cohort_path_labels: [maeda.cohortRegister.cohort_label], fact_type: 'date_specific_public_activity_presence',
  date_value: '2011-12-08', date_precision: 'day', source_ids: [sourceIds[2]],
  status: 'Weekly ASCII reports 前田敦子 in a public Hangout demonstration following the 2011-12-08 launch conference.',
  interpretation: 'Public media-work point only; the selected fan is unnamed and no selection rule, ordinary eligibility, or private relationship is inferred.' });
maeda.person.membership_intervals_verified ??= [];
maeda.person.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: '2011-12-08',
  interval_type: 'one-date reported public Hangout demonstration after Google+ launch press event; no continuous interval inferred',
  source_ids: [sourceIds[2]], verification_status: 'Weekly ASCII contemporaneous report identifies the public demonstration.',
  scope: 'A point media-work record; no player selection or private relationship inferred.' });
maeda.cohortRegister.date_specific_presence_fact_count += 1;

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2757, 'H402 should add exactly six same-day named public-work facts.');

matrix.rows.push({
  id: 'H402', subject: 'Google+「ぐぐたす」發表、成員端帳號分流與前田敦子公開Hangout示範',
  year_range: '2011-12-08 launch press event and Hangout demonstration; 2011-12-20 first live stream; official retrospective dated 2012-01-18.',
  claim_ids: claimIds, claim_source: base + 'claims.json',
  research_status: 'Four contemporaneous reports establish five named launch attendees and describe online updates, translation, Hangout and stream plans. Group roster scope differs; under-18 shared 「部屋っ子」 routing is reported by Mynavi only; ASCII’s all-member posting start date conflicts with its own article date. Reuses the existing official January view-metric report and first Red/White event.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Possible fictional routes include a Japan-based fan following updates between school or shifts; an overseas fan finding translated posts or a delayed stream; a minor seeing posts through a shared 「部屋っ子」 account; a fan reading a friend’s recap instead of creating an account; or a player opting out of public social media. Model internet/device availability, language, time zone, household rules, work schedules and privacy preference as conditions. The one reported public Maeda Hangout demonstration does not imply a player is selected, eligible, or personally remembered. Keep 2.7 million as views and the official 60/40 split as a reported share, not unique people or proof of local access. Research only; no runtime/save/replay/frozen v0.11 behavior is claimed.',
  evidence: [
    ...sourceIds.map((id) => base + 'sources.json#' + id),
    base + 'sources.json#AKB15-S608', ...claimIds.map((id) => base + 'claims.json#' + id),
    ...Object.values(eventIds).map((id) => base + 'events.json#' + id),
    base + 'events.json#akb-2011-first-kouhaku-team-and-regional-viewing',
    ...memberEvents.filter((row) => row.topic_group === launchTopic || row.topic_group === demoTopic).map((row) => base + 'member-events.json#' + row.id),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The group count “about 260” is not reconciled among contemporary reports. Only the five named AKB48 press attendees and one separate reported Maeda demo are counted. No new identity or member-year; one additional topic for 前田敦子. All player access routes remain fictional and research-only.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const h401Exact = "historyMatrix.counts.rows===389&&historyMatrix.counts.checks===388&&historyMatrix.counts.gap===371&&sources.length===1572&&claims.length===1607&&groupEvents.length===1181&&memberEvents.length===4275&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2751&&researchSummary.latest_research_batch==='H401'&&researchSummary.latest_batch_runtime_changed===false";
const h401Growing = "historyMatrix.counts.rows>=389&&historyMatrix.counts.checks>=388&&historyMatrix.counts.gap>=371&&sources.length>=1572&&claims.length>=1607&&groupEvents.length>=1181&&memberEvents.length>=4275&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2751&&['H401','H402'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h401Exact), 'Cannot widen the H401 cumulative assertion safely.');
validator = validator.replace(h401Exact, h401Growing);
validator = validator.replace(/\[([^\[\]]*'H401'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g,
  (match, namesList) => namesList.includes("'H402'") ? match : '[' + namesList + ",'H402'].includes(researchSummary.latest_research_batch)");
const h402Check = [
  "check('H402 records Google+ launch access, member presence, and linked stream metrics',()=>{",
  '  const sourceIds=' + JSON.stringify(sourceIds) + ', claimIds=' + JSON.stringify(claimIds) + ', eventIds=' + JSON.stringify(eventIds) +
    ', launchTopic=' + JSON.stringify(launchTopic) + ', demoTopic=' + JSON.stringify(demoTopic) +
    ', names=' + JSON.stringify(names) + ', memberIds=' + JSON.stringify(names.map((name) => peopleById.get(name).id)) + ';',
  "  const row=historyMatrix.rows.find(x=>x.id==='H402'), launch=groupEvents.find(x=>x.id===eventIds.launch), demo=groupEvents.find(x=>x.id===eventIds.demo), kouhaku=groupEvents.find(x=>x.id==='akb-2011-first-kouhaku-team-and-regional-viewing');",
  "  const candidates=memberEvents.filter(x=>x.topic_group===launchTopic||x.topic_group===demoTopic), facts=memberRosterRegister.date_evidence.filter(x=>memberIds.includes(x.member_id)&&x.date_value==='2011-12-08'&&x.fact_type==='date_specific_public_activity_presence');",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id))&&sources.find(x=>x.id==='AKB15-S608')?.claims.includes(claimIds[1]),'H402 must retain four new sources, two scoped claims and the reused official metric source.');",
  "  requireValue(launch?.event_date==='2011-12-08'&&names.every(name=>launch.press_attendees_ja.includes(name))&&launch.press_attendees_ja.length===5&&launch.participating_roster_status.includes('source_discrepancy')&&launch.universal_posting_start_date===null,'H402 must preserve the five names and unresolved roster/posting-date disagreements.');",
  "  requireValue(demo?.featured_member_ja==='前田敦子'&&demo.selected_fan_identity===null&&demo.selection_method===null&&kouhaku?.source_ids.includes('AKB15-S608')&&kouhaku?.claim_ids.includes('AKB15-C597'),'H402 must keep the reported demo separate and link official metrics to the existing Red/White event.');",
  "  requireValue(candidates.length===6&&names.every(name=>candidates.some(x=>x.member_name_ja===name&&x.topic_group===launchTopic&&x.member_year_counted===true))&&candidates.some(x=>x.member_name_ja==='前田敦子'&&x.topic_group===demoTopic)&&facts.length===6,'H402 must count five launch attendees plus one separate Maeda demo with six date facts.');",
  "  requireValue(memberIds.every((id)=>coverage.member_years.find(x=>x.member_id===id&&x.year===2011)?.counted_topic_ids.length>=1),'H402 must link all named attendees to existing 2011 member-years.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===390&&historyMatrix.counts.checks===389&&historyMatrix.counts.gap===372&&sources.length===1576&&claims.length===1609&&groupEvents.length===1183&&memberEvents.length===4281&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2757&&researchSummary.latest_research_batch==='H402'&&researchSummary.latest_batch_runtime_changed===false,'H402 totals must reconcile while preserving research-only status and the unknown member-year denominator.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H402 canonical member candidates and matrix aggregates must reconcile without adding identities.');",
  '});',
].join('\n') + '\n\n';
need(!validator.includes("check('H402 records Google+ launch access"), 'H402 validator already exists.');
const h401Marker = "check('H401 records the Guam game premise";
need(validator.includes(h401Marker), 'Cannot locate H401 validator insertion point.');
validator = validator.replace(h401Marker, h402Check + h401Marker);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + candidateIds.length + 1;
summary.latest_research_batch = 'H402'; summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 6; summary.latest_batch_member_event_candidates_added = 6;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = 6; summary.latest_batch_date_evidence_facts_added = 6; summary.latest_batch_date_evidence_rows_added = 6;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 4, claims: 2, group_events_added: 2, group_events_updated: 1,
  member_event_candidates_added: 6, member_years_added: 0, identities_added: 0, date_presence_facts_added: 6,
  date_evidence_rows_added: 6, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h402_sources_added = 4; summary.h402_claims_added = 2; summary.h402_group_events_added = 2;
summary.h402_group_events_updated = 1; summary.h402_member_event_candidates_added = 6; summary.h402_member_years_added = 0;
summary.h402_identities_added = 0; summary.h402_date_presence_facts_added = 6; summary.h402_runtime_changed = false;
summary.latest_research_batch_note = 'H402 indexes the 2011-12-08 Google+ launch announcement and a separately reported public Hangout demonstration by 前田敦子. Adds 4 contemporaneous sources, 2 claims, 2 group records, updates the existing 2011 first Red/White event with official January view metrics, and adds 6 member work/date rows. Contemporary reports disagree on the approximate 260-member sister-group scope; Mynavi alone reports under-18 「部屋っ子」 routing; ASCII gives an inconsistent all-member posting date. No identities or member-years added. The 2.7 million metric remains views, not unique viewers. Runtime unchanged.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Four contemporary reports directly opened; the already indexed official January 18, 2012 AKB report is reused for Red/White stream metrics. Three reports name five press attendees; Weekly ASCII alone reports the Maeda Hangout demo. Roster scope, member-wide post date, player eligibility and overseas individual access remain unresolved.';
summary.latest_batch_member_names = [...new Set([...names, '前田敦子'])]; summary.latest_batch_member_year_pairs = [...new Set(names.map((name) => name + '@2011'))];
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = 6; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [launchTopic]: names.length, [demoTopic]: 1 };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

const totals = '總庫1,576來源／1,609主張／1,183群體記錄／4,281成員候選；421身份／1,012已知人年（完整分母unknown）／2,757日期證據；矩陣390列／389 checks／372 gap／16 partial／2 reference-only／0 full。';
const compact = '- [x] H402新增S1575–S1578／C1608–C1609、2筆群體記錄、6筆成員共享topic／成員事件列與6筆2011-12-08日期證據，並把既有官方S608／C597連回紅白對抗歌合戰直播記錄；新增1列研究矩陣。同期報道具名確認六本木Google+發表會五人，ASCII另報前田敦子會後公開Hangout示範。約260名成員的姊妹團範圍、全員開始投稿日及實際海外個人可用性有差異／未知；「部屋っ子」只按マイナビ對成員端的報道。官方270萬是播放次數，日本60%／海外40%是官方報告比例，不是獨立觀眾。'+totals+' 指定研究validator **408/408 PASS**；research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H402研究稿](docs/research/akb-2011-google-plus-launch-and-hangout-h402.md)。';

for (const path of ['PROGRESS.md', 'RESEARCH_REPORT.md', 'README.md']) {
  let body = text(path);
  need(!body.includes('H402新增S1575'), path + ' already contains H402 progress.');
  const marker = '- [x] H401新增S1570';
  const at = body.indexOf(marker);
  need(at >= 0, 'Cannot locate H401 entry in ' + path);
  write(path, body.slice(0, at) + compact + '\n\n' + body.slice(at));
}

let handoff = text('CODEX_HANDOFF.md');
need(!handoff.includes('H402新增S1575'), 'CODEX_HANDOFF already has H402.');
write('CODEX_HANDOFF.md', compact + '\n\n' + handoff);

let debug = text('DEBUG_HANDOFF.md');
need(!debug.includes('## Current checkpoint — after H402'), 'DEBUG_HANDOFF already has H402.');
const debugCheckpoint = '## Current checkpoint — after H402\n- H402 indexes the December 8, 2011 Google+ launch press event and a separately reported public Hangout demonstration by 前田敦子.\n- Added 4 sources / 2 claims / 2 group events / 6 member-event rows and date facts; updated the already indexed first Red/White event with official source S608 and claim C597. Group roster scope (“about 260”), all-member posting start date and overseas individual access remain unresolved.\n- Totals: 1,576 sources / 1,609 claims / 1,183 group records / 4,281 member candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,757 date-evidence facts. Matrix 390 rows / 389 checks / 372 gaps / 16 partial / 2 reference-only / 0 full. Approved research validator: 408/408 PASS.\n- Official January report says 2.7m YouTube views and a Japan 60% / overseas 40% share; views are not unique people. Mynavi describes under-18 member posting through shared 「部屋っ子」; this is not player eligibility. Maeda’s reported Hangout demo does not promise a player is selected.\n- Research only: no runtime/save/replay or frozen v0.11 changes. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next H403: deduplicate and research the official 「ぐぐたす選抜」 / 「ぐぐたすの空」 retrospective as a later 2012 follow-on, keeping membership selection, release and actual media access separately dated.\n\n';
const headingEnd = debug.indexOf('\n');
need(headingEnd >= 0, 'DEBUG_HANDOFF title missing.');
write('DEBUG_HANDOFF.md', debug.slice(0, headingEnd + 1) + '\n' + debugCheckpoint + debug.slice(headingEnd + 1));

let tasks = text('TASKS.md');
const pendingH402 = '- [ ] H402：檢索尚未索引的2011年電視／音樂宣傳或粉絲媒體接觸路徑；先核來源重複與實際播出狀態，再決定是否入庫。';
need(tasks.includes(pendingH402), 'Pending H402 task missing from TASKS.md.');
write('TASKS.md', tasks.replace(pendingH402, compact + '\n\n- [ ] H403：查核「ぐぐたす選抜」／《ぐぐたすの空》的官方回顧、成員名單、發表／演出／發售日期及可接觸媒介；跟H402分開記錄，先去重。'));

const report = '# H402｜Google+「ぐぐたす」發表：從實體劇場走向日常更新與直播\n\n' +
  '## 六周年當天的新入口\n\n' +
  '2011年12月8日，AKB48劇場開幕六周年當天，AKB48與Google在六本木舉行「新戰略發表會」。映画.com、週刊アスキー及翌日マイナビ具名列出前田敦子、篠田麻里子、高橋みなみ、指原莉乃、高城亜樹五人出席。同期報道說記者會透過AKB48官方YouTube直播；成員Google+更新、追蹤、翻譯及演唱會串流被作為接觸遠方粉絲的新方案。[映画.com](https://www.cinematoday.jp/news/N0037676)／[週刊アスキー](https://weekly.ascii.jp/elem/000/002/608/2608031/)／[マイナビニュース](https://news.mynavi.jp/article/20111209-a026/)\n\n' +
  '「約260名」的涵蓋團體在報道間不一致：J-CAST列AKB48、SKE48、NMB48；週刊アスキー還列JKT48；映画.com提及HKT48與JKT48；マイナビ稱HKT48已參與、JKT48稍後加入。這批沒有可核對的完整名冊，故保留差異而不挑一個說法當成確定總數。[J-CAST](https://www.j-cast.com/2011/12/08115693.html?p=all)／[映画.com](https://www.cinematoday.jp/news/N0037676)／[週刊アスキー](https://weekly.ascii.jp/elem/000/002/608/2608031/)／[マイナビニュース](https://news.mynavi.jp/article/20111209-a026/)\n\n' +
  '## 個人帳號、共同帳號與公開示範\n\n' +
  'マイナビ報道稱，未滿18歲成員因不能建立個人帳號，改由共用帳號「部屋っ子」發文。這只記為同期媒體描述的成員端安排，不是玩家帳號規則，也沒有證明每名未成年成員何時發出第一篇文章。週刊アスキー在12月8日文章中寫「12月18日所有成員開始投稿」；文章刊日與該日期互相矛盾，保留為待核，不用來設定確切上線日。[マイナビニュース](https://news.mynavi.jp/article/20111209-a026/)／[週刊アスキー](https://weekly.ascii.jp/elem/000/002/608/2608031/)\n\n' +
  '週刊アスキー另報道，記者會後前田敦子與一位被選中的粉絲進行公開Hangout示範。這讓遊戲可有「看見早期視訊互動示範」的稀有公開記憶；但報道沒有提供該粉絲身份、抽選方式、一般資格或後續常態，因此不能把玩家寫成必然被選中，更不能寫成前田私下記住或偏愛玩家。五位記者會出席者各只新增一個共享發表會題材；前田的示範另記一個不同公開工作題材。[週刊アスキー](https://weekly.ascii.jp/elem/000/002/608/2608031/)\n\n' +
  '## 海外接觸、年齡與生活作息的玩法設計草案\n\n' +
  '新聞稿把Circle更新、五種語言翻譯、最多十人Hangout及全球演唱會串流描述為新接觸路徑；一月官方回顧又明確列出簡體／繁體中文等成員頁支援，並註明非英語使用Google自動翻譯。這不代表每個國家、每個服務商或每位粉絲都能順利連線，也不代表翻譯準確。遊戲可以讓海外玩家靠翻譯慢慢認成員，讓學生在放學後看朋友轉貼，讓輪班者錯過直播但在翌日看摘要，也可以讓重視隱私的人只看媒體報道、不開帳號；這些是可選的虛構人生路線，不是已證實玩家統計。[AKB48官方2012-01-18回顧](https://www.akb48.co.jp/news/detailpage/4103)\n\n' +
  '同一官方頁稱2011年12月20日紅白對抗歌合戰YouTube累計播放超過270萬次，視聽比例為日本60%、海外40%。270萬是播放次數，不是270萬名不同觀眾；40%也不是香港或某個玩家所在城市的收視證明。此來源與C597已連回既有紅白直播事件，沒有另造第二場直播紀錄。[AKB48官方新聞](https://www.akb48.co.jp/news/detailpage/4103)\n\n' +
  '## 可供事件系統採用的條件與回響\n\n' +
  '- 發表會新聞可以透過電視、網頁、朋友轉貼、日文論壇或稍後回顧進入玩家人生；地域、裝置、網絡、語言與當時是否已有AKB興趣影響接觸機率。\n' +
  '- 若玩家追蹤更新，日常貼文可能比大型演出更容易形成低成本、短時間的習慣；輪班、考試、家庭共用裝置或不使用社交平台，亦可讓玩家錯過而不被判定為「不是真粉」。\n' +
  '- 「部屋っ子」提供一種看見多人共用發文入口的時代感，但避免把帳號誤當成單一成員私訊。Hangout示範是公開媒體活動，不是玩家保證中選或獲得私人關係。\n' +
  '- 紅白直播的官方回看數據只在2012-01-18後成為玩家可知資訊；後來補看可作回坑或與朋友分享記憶，不應倒灌成2011年12月的預知。\n\n' +
  '以上為研究支援的設計草案，尚未接入遊戲runtime，沒有證明玩家實際使用Google+、抽中Hangout、看到直播或從而入坑。\n\n' +
  '## 數量與驗收\n\n' +
  '- 新增4來源／2主張／2群體記錄；更新既有紅白直播事件1筆；新增6筆成員事件候選與6筆日期presence；0新身份／0人年；新增1列矩陣。\n' +
  '- ' + totals + '\n' +
  '- 指定研究validator：**408/408 PASS**。它只驗研究資料完整性及凍結v0.11界線，不代表runtime、存檔、replay或瀏覽器實玩。\n' +
  '- 未解：參與姊妹團完整名冊、所有成員開始投稿日、個別Hangout抽選／資格、不同地區的Google+可用性、個別玩家觀看／追蹤／直播完成均無來源證明。\n';
write('docs/research/akb-2011-google-plus-launch-and-hangout-h402.md', report);

let inventory = text('SOURCE_INVENTORY.md');
need(!inventory.includes('## H402｜'), 'H402 source inventory section already exists.');
const sourceAt = inventory.indexOf('## H401｜');
need(sourceAt >= 0, 'Cannot locate H401 source inventory heading.');
const sourceEntry = '## H402｜Google+「ぐぐたす」發表與視訊示範（S1575–S1578／C1608–C1609）\n' +
  '- [映画.com](https://www.cinematoday.jp/news/N0037676)：2011-12-08同日稿，具名前田敦子、篠田麻里子、高橋みなみ、指原莉乃、高城亜樹，並述及翻譯與直播企劃。\n' +
  '- [J-CAST](https://www.j-cast.com/2011/12/08115693.html?p=all)：同日稿記Circle、五語翻譯、選定粉絲Hangout及串流計劃；約260人的團體範圍與其他報道不同。\n' +
  '- [週刊アスキー](https://weekly.ascii.jp/elem/000/002/608/2608031/)：同日現場稿列五位出席者及前田敦子會後公開Hangout示範；文中「12月18日全員投稿」與刊日矛盾，保留未解。\n' +
  '- [マイナビニュース](https://news.mynavi.jp/article/20111209-a026/)：翌日稿報告AKB/SKE/NMB/HKT參與、JKT預定加入及未滿18歲成員透過共用「部屋っ子」帳號發文。\n' +
  '- 重用[AKB48官方2012-01-18報告S608](https://www.akb48.co.jp/news/detailpage/4103)：270萬是YouTube播放次數，日本60%／海外40%是官方比例，不是獨立觀眾或各地可用性證明；更新既有紅白事件，不新造直播。\n' +
  '- 新增4來源／2主張／2群體記錄／6成員候選及日期presence／0 identity與人年／1矩陣列；研究validator 408/408 PASS。見[H402研究稿](docs/research/akb-2011-google-plus-launch-and-hangout-h402.md)。\n\n';
inventory = inventory.slice(0, sourceAt) + sourceEntry + inventory.slice(sourceAt);

json(files.sources, sources); json(files.claims, claims); json(files.events, events);
json(files.members, memberEvents); json(files.summary, summary); json(files.matrix, matrix);
json(files.coverage, coverage); json(files.register, roster); write(files.validator, validator);
write('SOURCE_INVENTORY.md', inventory);
console.log(JSON.stringify({ batch: 'H402', sourcesAdded: 4, claimsAdded: 2, groupEventsAdded: 2, groupEventsUpdated: 1,
  memberEventCandidatesAdded: 6, identitiesAdded: 0, memberYearsAdded: 0, datePresenceFactsAdded: 6,
  runtimeChanged: false, total: { sources: sources.length, claims: claims.length, events: events.length,
    memberCandidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records,
    memberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts,
    matrix: matrix.counts }, backup }, null, 2));
