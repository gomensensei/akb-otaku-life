import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H438-2026-11-17-preapply';
const d = 'data/research/2026-10-25-akb-milestones/';
const c = 'data/research/2026-10-25-member-chronology/';
const f = {
  sources: d + 'sources.json', claims: d + 'claims.json', events: d + 'events.json', member: d + 'member-events.json',
  coverage: c + 'member-year-coverage.json', roster: c + 'member-roster-register.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2018-third-group-draft-fan-vote-and-selection-h438.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const sids = Array.from({ length: 7 }, (_, i) => `AKB15-S${1793 + i}`);
const cids = Array.from({ length: 9 }, (_, i) => `AKB15-C${1848 + i}`);
const topic = 'akb_2018_draft3_fan_voting_and_member_reactions';
const eventIds = [
  'akb-draft3-finalist-announcement-72-2017-11-11',
  'akb-draft3-fan-voting-registration-route-2018-01-15',
  'akb-draft3-candidate-showroom-preview-2018-01-20',
  'akb-draft3-tdc-ticket-and-network-access-2018-01-21',
  'akb-draft3-fan-vote-selections-as-run-2018-01-21',
];
const nominees = [
  { team: 'AKB48 Team A', name: '佐藤詩識', id: 'akb-person:6f1dc6ea2edf' },
  { team: 'AKB48 Team A', name: '本田そら', id: 'akb-person:cba459b213ea' },
  { team: 'AKB48 Team A', name: '古川夏凪', id: 'akb-person:3c064194a64e' },
  { team: 'AKB48 Team K', name: '矢作萌夏', id: 'akb-person:dbb11db593bd' },
  { team: 'AKB48 Team K', name: '末永祐月', id: 'akb-person:f08afca775e3' },
  { team: 'AKB48 Team K', name: '勝又彩央里', id: 'akb-person:56812f1fb4f4' },
  { team: 'AKB48 Team K', name: '小林蘭', id: 'akb-person:56cae2d3441f' },
  { team: 'AKB48 Team K', name: '岡田梨奈', id: 'akb-person:98de312a1971' },
  { team: 'AKB48 Team K', name: '永野恵', id: 'akb-person:7ecbe619eba0' },
  { team: 'AKB48 Team B', name: '齋藤陽菜', id: 'akb-person:3103226e7f0c' },
  { team: 'AKB48 Team B', name: '北川悠理', id: null },
  { team: 'AKB48 Team B', name: '神山莉穂', id: 'akb-person:f294bb190e34' },
  { team: 'AKB48 Team B', name: '大竹ひとみ', id: 'akb-person:460de4943423' },
  { team: 'AKB48 Team B', name: '大盛真歩', id: 'akb-candidate:draft3-omori-maho' },
  { team: 'AKB48 Team 4', name: '石綿星南', id: 'akb-person:9f2d0881f8d7' },
  { team: 'AKB48 Team 4', name: '吉橋柚花', id: 'akb-candidate:draft3-yoshihashi-yuka' },
  { team: 'AKB48 Team 4', name: '多田京加', id: 'akb-person:6151193c1520' },
  { team: 'AKB48 Team 4', name: '蔵本美結', id: 'akb-person:02b629da2281' },
  { team: 'AKB48 Team 4', name: '原澤音妃', id: 'akb-person:2eba941fb9a5' },
];
const actors = [
  { name: '岡部麟', role: 'Team A隊長として候補者への公開メッセージを述べた。', claim: 8 },
  { name: '込山榛香', role: 'Team Kの抽選を引き当て、Team Kによる矢作萌夏の指名確定に関わった。また、小林蘭の指名後にTeam Kの円卓で喜ぶ姿が報じられた。', claim: 8 },
  { name: '横山由依', role: 'Team Aによる抽選順の一人として報じられた。', claim: 8 },
  { name: '小嶋真子', role: 'Team Kが小林蘭を指名した後、円卓で喜ぶ姿が報じられた。', claim: 8 },
  { name: '武藤十夢', role: 'Team Kが小林蘭を指名した後、円卓で喜ぶ姿が報じられた。', claim: 8 },
  { name: '倉野尾成美', role: 'Team Kが小林蘭を指名した後、円卓で喜ぶ姿が報じられた。', claim: 8 },
  { name: '岡田奈々', role: 'AKB48 Team 4兼STU48キャプテンとして参加し、中村舞と沖侑果をめぐる抽選の公開役割が報じられた。', claim: 8 },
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
const source = (id, title, url, date, dateStatus, retrieval, level, observation, claimIds) => ({
  id, title, url, published_at: date, publication_date_status: dateStatus, retrieved_at: '2026-11-17',
  retrieval_status: retrieval, source_level: level, observed_via: observation,
  content_sensitivity: 'public_event_or_product_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no images, video, music or full transcript copied.', claims: claimIds,
});
const claim = (id, text, sourceIds, eventDate, knownSince, precision, status, scope) => ({
  id, claim: text, source_ids: sourceIds, event_date: eventDate, known_since: knownSince,
  date_precision: precision, verification_status: status, scope,
});
const event = (id, date, known, kind, title, sourceIds, claimIds, verification, actual, access, scope, ids = [], names = []) => ({
  id, generation: null, member_ids: ids, member_names_ja: names, event_date: date, known_since: known,
  kind, title, source_ids: sourceIds, claim_ids: claimIds, verification_status: verification,
  actual_attendance: actual,
  playability: 'research_only; use the player’s age, location, interest, discretionary money, device access, connection, school/work schedule and prior awareness as conditions. Permit notice-missed, no registration, no ticket, failed connection, no vote, no nomination, delayed discovery and opt-out routes. No route, member affection or financial loss is guaranteed.',
  access, scope_note: scope,
});

const sources = rj(f.sources), claims = rj(f.claims), events = rj(f.events), memberEvents = rj(f.member);
const coverage = rj(f.coverage), roster = rj(f.roster), summary = rj(f.summary), matrix = rj(f.matrix);
let validator = rt(f.validator);
const backupFiles = Object.values(f).filter(x => x !== f.report);
const backupExists = existsSync(resolve(root, backup));
const backupMatches = !backupExists || backupFiles.every(p => existsSync(resolve(root, backup, p)) && rt(p) === readFileSync(resolve(root, backup, p), 'utf8'));
must(sources.length === 1790 && claims.length === 1840 && events.length === 1358 && memberEvents.length === 4578 &&
  coverage.counts.known_verified_member_year_records === 1138 && coverage.counts.verified_member_year_denominator === null &&
  roster.date_evidence.length === 3042 && matrix.counts.rows === 425 && matrix.counts.checks === 424 && matrix.counts.gap === 407 &&
  summary.latest_research_batch === 'H437' && summary.latest_batch_runtime_changed === false,
  'H438 preflight differs from accepted H437; refusing to append.');
must(backupMatches && !existsSync(resolve(root, f.report)) && !matrix.rows.some(x => x.id === 'H438') &&
  sids.every(x => !sources.some(y => y.id === x)) && cids.every(x => !claims.some(y => y.id === x)) &&
  eventIds.every(x => !events.some(y => y.id === x)), 'H438 IDs, report or backup mismatch; refusing repeat/import over edits.');
for (const p of ['README.md','PROGRESS.md','TASKS.md','RESEARCH_REPORT.md','SOURCE_INVENTORY.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md']) {
  must(existsSync(resolve(root, p)), 'H438 expected document missing: ' + p);
}

if (!backupExists) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const p of backupFiles) {
    const dest = resolve(root, backup, p);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(resolve(root, p), dest);
  }
}

const sourceRows = [
  source(sids[0], 'AKB48官方：第3回AKB48集團Draft會議72名最終候選者公布', 'https://www.akb48.co.jp/news/detailpage/16722735', '2017-11-11', 'Official page is dated 2017-11-11 and says 72 candidates advanced to the 2018 event.', 'official_page_directly_opened', 'A_official_audition_result_and_scheduled_event', 'Names 72 candidates advancing after the third review and schedules the Draft event for 2018-01-21. It does not state later withdrawals or final attendance.', [cids[0]]),
  source(sids[1], 'AKB48官方：第3回Draft會議SHOWROOM投票說明PDF（官方索引文本；本次直達回應404）', 'https://www.akb48.co.jp/audition17/member/img/draft.pdf', '2018-01-21', 'Official indexed PDF text describes rules for the 2018-01-21 event; current direct retrieval returned 404.', 'official_pdf_search_index_text_direct_route_404', 'A_official_indexed_voting_rule_document', 'Official indexed text says fans represent their selected team, use SHOWROOM, may submit up to 10 votes per candidate for multiple candidates in each round, with the higher percentage selected; registration/eligibility detail is separately supported by the directly opened Jan 10 notice. Treat this as indexed primary-document text, not a successful current PDF fetch.', [cids[1]]),
  source(sids[2], 'AKB48官方：第3回Draft會議粉絲SHOWROOM投票登錄步驟與期限', 'https://www.akb48.co.jp/news/detailpage/18039102', '2018-01-10', 'Official page directly opened; registration deadline shown as 2018-01-15 15:00 JST.', 'official_registration_notice_directly_opened', 'A_official_voting_registration_instructions', 'Requires a group Mobile member to choose a 推しチーム and register Mobile membership rights to the AKB48 group service ID; a team-limited SHOWROOM URL and serial code were to be emailed. It does not establish overseas eligibility or a successful ballot.', [cids[2]]),
  source(sids[3], 'AKB48官方：第3回Draft會議先行票務、69名候選快照與場內裝置／網絡限制', 'https://www.akb48.co.jp/news/detailpage/18081055', '2018-01-12', 'Official page directly opened, dated 2018-01-12; refers to 69 final candidates and schedules 2018-01-21 at TDC Hall.', 'official_ticket_and_device_notice_directly_opened', 'A_official_ticket_offer_and_technical_access_notice', 'Lists a 69-candidate snapshot, TDC Hall event time, and instructions: bring a phone/tablet (no PC), no charging facility, Wi-Fi is provided but unstable connection may prevent viewing/voting; no refund for that trouble. It is not an actual connection or vote record.', [cids[3], cids[4]]),
  source(sids[4], 'AKB48官方：第3回Draft會議一般售票與預定出演隊伍名單', 'https://www.akb48.co.jp/news/detailpage/18168619', '2018-01-16', 'Official page directly opened; the event is scheduled for 2018-01-21.', 'official_general_ticket_and_scheduled_team_roster_directly_opened', 'A_official_ticket_offer_and_scheduled_roster', 'Shows the planned team representatives, ¥6,800 seats, two tickets per application, no preschool entry, lottery rather than first-come, and no cancel-wait list. This roster is scheduled, not an as-run cast list.', [cids[5]]),
  source(sids[5], 'AKB48官方：第3回Draft候選者68人分組SHOWROOM前日配信預告', 'https://www.akb48.co.jp/news/detailpage/18248119', '2018-01-20', 'Official page directly opened, dated 2018-01-20; announces a 17:00 stream before the next day’s meeting.', 'official_candidate_stream_schedule_notice_directly_opened', 'A_official_scheduled_stream_notice', 'States 68 candidates had been grouped into six groups for lessons and schedules their group discussion stream at 17:00. This is an announcement, not proof the stream completed or a viewer watched.', [cids[6]]),
  source(sids[6], 'ORICON：第3回AKB48集團Draft會議當日指名結果與台上反應', 'https://www.oricon.co.jp/news/2104407/full/', '2018-01-21', 'ORICON same-day report published 2018-01-21 20:46 JST.', 'contemporaneous_as_run_report_directly_opened', 'B_contemporaneous_completed_event_report', 'Reports 68 candidates, 55 received nominations across 15 teams in six domestic groups and gives AKB team results plus selected public scenes. It is not a full as-run roster of every incumbent member and does not establish any nominee’s eventual acceptance date.', [cids[7], cids[8]]),
];
const claimRows = [
  claim(cids[0], 'AKB48官方2017-11-11公布第三回AKB48集團Draft會議的三次審查候選者72人，並把會議排於2018-01-21。這是當日公布的候選快照，不等於之後的參賽、投票或指名母數。', [sids[0]], '2017-11-11', '2017-11-11', 'official dated finalist announcement', 'direct_official_announcement', 'The later official notices report 69 and then 68; the cause and exact change sequence are not established by the records used here.'),
  claim(cids[1], '官方索引文本所載投票說明稱，各隊由代表該隊的粉絲透過SHOWROOM投票；每位候選人每輪最多投10票，可投多名候選人，候選人以該輪票數百分比最高者取得該隊指名。因本次直達PDF回應404，保留為官方索引文本而非本輪成功直讀原件。', [sids[1]], '2018-01-21', '2018-01-21', 'official indexed PDF rule text', 'official_indexed_primary_text_direct_fetch_404', 'Do not infer ballot price, overseas eligibility, actual individual vote or unreported tie/withdrawal edge handling from this excerpt.'),
  claim(cids[2], '2018-01-10官方公告把參加SHOWROOM視聽及投票所需登錄期限定為1月15日15:00；Group Mobile會員須選定推しチーム，並把Mobile會員權益登錄至AKB48グループID。官方其後會以已登錄電郵發出該隊限定房間URL及serial code。', [sids[2]], '2018-01-15', '2018-01-10', 'dated registration deadline and process', 'direct_official_voting_registration_notice', 'Registration details do not prove an overseas account can join or that a registered user successfully cast a vote.'),
  claim(cids[3], '2018-01-12官方先行售票公告稱最終候選者69人，並排定1月21日於TOKYO DOME CITY HALL 15:00開場、16:00開演。2018-01-20官方公告改列68人，ORICON當日報道亦為68人；此處保存各日期快照，不推定差異原因。', [sids[3], sids[5], sids[6]], '2018-01-21', '2018-01-12', 'dated official snapshots and same-day report', 'cross-source_candidate_count_snapshots', 'The initial 72, Jan 12 69, and Jan 20/event-day 68 are separate published counts; no unsupported withdrawal chronology.'),
  claim(cids[4], '2018-01-12官方告知現場使用SHOWROOM須自備智能手機或平板（不接受PC），場內沒有充電設施；雖提供Wi-Fi，主辦方明言通信不穩時可能無法觀看或投票，也不會因此退票。', [sids[3]], '2018-01-21', '2018-01-12', 'official venue device and connection terms', 'direct_official_technical_access_notice', 'The notice specifies risk, not an actual outage or any player’s failed vote.'),
  claim(cids[5], '2018-01-16官方一般售票頁列¥6,800指定席、每次最多申請2張、未就學兒童不可入場；申請採期間後抽選而非先到先得，並明言不設キャンセル待ち。出演者列表屬預定，公告提醒成員可能缺席。', [sids[4]], '2018-01-21', '2018-01-16', 'official ticket terms and scheduled cast', 'direct_official_ticket_notice', 'The scheduled roster and a ticket offer do not show a specific fan’s application, selection or attendance.'),
  claim(cids[6], '2018-01-20官方公告稱68名候選者按抽籤分為6組持續練習，預告於當日17:00在公式SHOWROOM房間直播分組談回憶與抱負。', [sids[5]], '2018-01-20', '2018-01-20', 'official scheduled candidate stream', 'direct_official_schedule_notice', 'The page is a preview; the stream as-run, archive window and individual viewership remain unverified.'),
  claim(cids[7], 'ORICON同日報道記錄第三回Draft會議已於TOKYO DOME CITY HALL舉行；國內6個團體、15隊完成指名，68名候選者中55人獲得指名。選拔是粉絲代表隊伍作出的指名結果，不直接提供各人正式加入AKB48的起始日。', [sids[6]], '2018-01-21', '2018-01-21', 'contemporaneous as-run result report', 'contemporaneous_media_report', 'The count is the reported result snapshot; individual attendance and acceptance/entry dates require separate evidence.'),
  claim(cids[8], 'ORICON記錄AKB Team K於第一輪與Team B、Team 4競爭矢作萌夏，込山榛香抽中；Team K其後指名小林蘭，圓桌公開反應被報道。另記Team A的横山由依抽選次序、岡部麟公開歡迎指名者，以及AKB兼STU隊長岡田奈々在STU席位抽選中的角色。以上是媒體描述的公開場面，不延伸為對玩家的私下對話或普遍飯圈反應。', [sids[6]], '2018-01-21', '2018-01-21', 'named public scenes in same-day report', 'attributed_contemporaneous_report', 'Paraphrase only. Candidate selection does not guarantee accession; media-described expressions are not evidence of member feelings toward any player.'),
];

const incumbentIds = actors.map(p => coverage.members.find(x => x.name_ja === p.name)?.id);
must(incumbentIds.every(Boolean), 'H438 current-member canonical identities missing.');
for (const nominee of nominees.filter(x => x.id)) must(coverage.members.some(x => x.id === nominee.id && x.name_ja === nominee.name), 'H438 Draft 3 canonical identity missing: ' + nominee.name);
must(!coverage.members.some(x => x.name_ja === '北川悠理'), 'H438 must keep 北川悠理 group-event-only; do not invent an AKB identity.');
for (const person of actors) must(coverage.member_years.some(x => x.member_id === coverage.members.find(m => m.name_ja === person.name)?.id && x.year === 2018), 'H438 expected a sourced 2018 point-year before enriching: ' + person.name);
for (const person of actors) must(!memberEvents.some(x => x.topic_group === topic && x.member_name_ja === person.name), 'H438 duplicate incumbent event row: ' + person.name);
for (const nominee of nominees.filter(x => x.id)) must(!memberEvents.some(x => x.topic_group === topic && x.member_id === nominee.id), 'H438 duplicate nominee candidate row: ' + nominee.name);

const sourceRowsLinked = sourceRows;
const claimRowsLinked = claimRows;
for (const row of sourceRowsLinked) sources.push(row);
for (const row of claimRowsLinked) claims.push(row);

const selectedByTeam = Object.fromEntries([...new Set(nominees.map(x => x.team))].map(team => [team, nominees.filter(x => x.team === team).map(x => x.name)]));
const sourceGroupEvents = [
  event(eventIds[0], '2017-11-11', '2017-11-11', 'draft3_finalist_announcement', '第三回Draft候選者72名公布：候選階段先於粉絲投票', [sids[0]], [cids[0]], 'Official dated announcement directly opened.', 'The 72-person finalist announcement occurred; later candidate counts are separate snapshots.', { candidate_count: 72, next_event_scheduled: '2018-01-21', candidate_names_are_full_official_snapshot: true }, 'Use as the first awareness point for a 2017 player, not a compulsory entry into AKB fandom.'),
  event(eventIds[1], '2018-01-15', '2018-01-10', 'draft3_fan_voting_registration_deadline', '推しチーム先選與會員權益登錄：投票入口有截止時間', [sids[1], sids[2]], [cids[1], cids[2]], 'Direct official registration notice plus official indexed voting-rule text; PDF direct route currently returns 404.', 'The registration deadline and documented conditions are historical; individual fan registrations and ballots are unknown.', { deadline_jst: '2018-01-15T15:00+09:00', team_choice_required: true, group_mobile_membership_required: true, group_service_id_right_registration_required: true, room_url_and_serial_sent_by_email: true, ballot_rule_indexed_text: 'up to 10 votes per candidate in each round; multiple candidates allowed; top percentage selected', ballot_rule_direct_pdf_opened_this_run: false, ballot_price_or_overseas_eligibility: 'unknown' }, 'A player may hear about the vote after the deadline, lack a participating Mobile membership, follow a different team, vote remotely, or decide not to join. No ballot is assured.'),
  event(eventIds[2], '2018-01-20', '2018-01-20', 'draft3_candidate_showroom_preview_schedule', '正式會議前夜：六組候選者SHOWROOM談練習回憶與抱負（預告）', [sids[5]], [cids[6]], 'Official scheduled stream notice; not as-run evidence.', 'The 17:00 stream is announced. Completion, archive and any viewer remain unverified.', { candidate_count_published: 68, lesson_groups: 6, stream_start_scheduled_jst: '2018-01-20T17:00+09:00', stream_as_run_verified: false, viewer_access_verified: false }, 'A notice can reach an at-home student, shift worker checking a phone break, or distant fan through a later recap; every route may also be missed.'),
  event(eventIds[3], '2018-01-21', '2018-01-12', 'draft3_tdc_ticket_and_network_access', 'TDC現場票務、裝置與Wi-Fi限制：有票亦未必能穩定投票', [sids[3], sids[4]], [cids[3], cids[4], cids[5]], 'Official ticket/device notices; cast is scheduled and connection caveat is prospective.', 'Venue, date and technical terms were published. The records do not establish a particular attendee or actual network failure.', { venue: 'TOKYO DOME CITY HALL', doors_jst: '2018-01-21T15:00+09:00', start_jst: '2018-01-21T16:00+09:00', candidate_count_snapshot_jan12: 69, candidate_count_snapshot_jan20: 68, seat_price_jpy: 6800, tickets_per_application_max: 2, application_window_jst: '2018-01-17T10:00+09:00/2018-01-18T10:00+09:00', lottery_not_first_come: true, cancel_wait: false, device_policy: { phone_or_tablet: true, pc: false, charging_facility: false }, wifi_provided_but_stability_guaranteed: false, vote_guaranteed_if_connection_fails: false, refund_for_network_failure: false }, 'Money, travel, school/work leave, device charge and connection are independent gates; no ticket or ballot outcome is forced.'),
];
const mainEvent = event(eventIds[4], '2018-01-21', '2018-01-21', 'draft3_fan_vote_team_selection_as_run', '68人參選、55人獲指名：粉絲為隊伍選人，抽選決定競爭隊伍', [sids[6]], [cids[7], cids[8]], 'Same-day ORICON reports the event, selected names and specific public scenes; not a complete incumbent as-run roster.', 'The meeting and reported selections occurred. The 19 AKB team selection names are nominations, not a roster snapshot proving all candidates formally joined; exact later accession intervals remain separate research.', { domestic_groups: 6, teams: 15, candidates_at_event: 68, candidates_selected_reported: 55, akb_team_nomination_count: 19, akb_team_nominees_by_team_ja: selectedByTeam, canonical_akb_draft3_nominees: nominees.filter(x => x.id).map(x => ({ name_ja: x.name, member_id: x.id, status_at_event: 'fan/team nomination; no accession date inferred' })), group_event_only_nominee: { name_ja: '北川悠理', team: 'AKB48 Team B', canonical_akb_member_identity: false, reason: 'Not in the AKB48 member registry; retain only as an event-level selection name.' }, detailed_scenes: ['矢作萌夏被AKB Team K、B、4競爭，Team K抽中', '小林蘭獲Team K指名；同期報道描述數名Team K成員的公開反應', '横山由依列於Team A抽選次序', '岡部麟作為Team A隊長公開歡迎新指名者', '岡田奈々以AKB Team 4兼STU48隊長身份參與STU抽選場面'], official_scheduled_roster_is_not_as_run_cast: true }, 'Counts and selected team outcomes are from same-day reporting. The article does not name the full incumbent cast or establish every candidate’s later entry date.', incumbentIds.concat(nominees.filter(x => x.id).map(x => x.id)), actors.map(x => x.name).concat(nominees.filter(x => x.id).map(x => x.name)));
mainEvent.player_story_seed = 'Permit prior interest in a candidate, team loyalty, cross-group curiosity, fandom without a selected member, disappointment, surprise, delayed discovery and no reaction. Public member scenes are sourced; player interpretation remains personal, and no member-private relationship is modeled.';
sourceGroupEvents.push(mainEvent);
for (const row of sourceGroupEvents) events.push(row);

const currentMemberRows = [], nonCountedCandidateRows = [], dateFacts = [];
const updatedYearIds = new Set();
for (const person of actors) {
  const member = coverage.members.find(x => x.name_ja === person.name);
  const label = member.cohort_labels.find(x => coverage.cohorts.some(c0 => c0.cohort_label === x));
  const cohort = coverage.cohorts.find(x => x.cohort_label === label);
  const rosterCohort = roster.cohorts.find(x => x.cohort_label === label);
  const year = coverage.member_years.find(x => x.member_id === member.id && x.year === 2018);
  must(cohort && rosterCohort && year, `H438 member/year/cohort link missing for ${person.name}`);
  must(!member.member_event_candidates.some(x => x.topic_group === topic), 'H438 duplicate annual topic in canonical member row: ' + person.name);
  const memberId = 'akb15-member-h438-incumbent-' + member.id.split(':')[1];
  const row = {
    id: memberId, generation: /^\d+期$/.test(label) ? Number(label.match(/^\d+/)[0]) : null,
    cohort: label, member_id: member.id, member_name_ja: person.name,
    event_date: '2018-01-21', event_year: 2018, known_since: '2018-01-21',
    kind: 'named_as_run_draft3_team_public_role', topic_group: topic, related_event_id: eventIds[4],
    source_ids: [sids[6]], claim_ids: [cids[person.claim]],
    verification_status: `ORICON同日報道将${person.name}連到第三回Draft會議中的具名公開場景；只計該場景，不作完整出演表或玩家接觸證明。`,
    content_sensitivity: 'public_event_work', member_year_counted: true,
    playability: 'research_only; a player may follow the named member, another team/candidate, notice the event later, miss it or skip. No invented private member response.',
    date_precision: 'specific event date; no continuous membership interval inferred',
    scope_note: `One shared 2018 topic from a contemporary report: ${person.role} The report is not the complete as-run member cast.`,
  };
  memberEvents.push(row); currentMemberRows.push(row);
  year.counted_topic_count += 1; year.counted_topic_ids.push(topic); add(year.interval_source_ids, row.source_ids);
  const fact = { fact_type: 'date_specific_public_activity_presence', date_value: row.event_date, source_ids: row.source_ids,
    status: row.verification_status, interpretation: 'One named public role in a contemporaneous event report; not a year-long work log or evidence of player attendance.' };
  year.supporting_date_facts.push(fact);
  member.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific public event role; no continuous membership interval inferred', source_ids: row.source_ids,
    verification_status: 'Same-day media report names the member in this event role; formal membership boundaries unchanged.', scope: 'One event date only.' });
  member.coverage_status_by_year['2018'] = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  member.event_count_by_verified_year = { ...(member.event_count_by_verified_year || {}), 2018: year.counted_topic_count };
  add(member.source_ids, row.source_ids);
  member.member_event_candidates.push({ id: memberId, event_date: row.event_date, event_year: 2018, kind: row.kind, topic_group: topic,
    source_ids: row.source_ids, verification_status: row.verification_status, counted_toward_member_year_target: true });
  cohort.member_event_candidate_record_count += 1; cohort.source_event_record_count += 1; uniq(cohort.source_event_record_ids, eventIds[4]);
  cohort.member_event_candidate_ids.push(memberId); rosterCohort.date_specific_presence_fact_count += 1;
  const evidence = { member_id: member.id, cohort_label: label, cohort_path_labels: member.cohort_labels,
    fact_type: 'date_specific_public_activity_presence', date_value: row.event_date, date_precision: 'day',
    source_ids: row.source_ids, status: row.verification_status,
    interpretation: 'One dated public event role; no complete cast, continuous membership, accession boundary or player access inferred.' };
  roster.date_evidence.push(evidence); dateFacts.push(evidence); updatedYearIds.add(year.id);
}

for (const nominee of nominees.filter(x => x.id)) {
  const member = coverage.members.find(x => x.id === nominee.id);
  const label = member.cohort_labels.find(x => coverage.cohorts.some(y => y.cohort_label === x));
  const cohort = coverage.cohorts.find(x => x.cohort_label === label);
  must(member && label === 'ドラフト 3期' && cohort, 'H438 Draft 3 member identity/cohort routing failed: ' + nominee.name);
  must(!member.member_event_candidates.some(x => x.topic_group === topic), 'H438 duplicate candidate result row: ' + nominee.name);
  const memberId = 'akb15-member-h438-draft3-' + nominee.id.split(':')[1];
  const row = {
    id: memberId, generation: null, cohort: label, member_id: member.id, member_name_ja: nominee.name,
    event_date: '2018-01-21', event_year: 2018, known_since: '2018-01-21',
    kind: 'draft3_candidate_named_in_AKB_team_nomination_result', topic_group: topic, related_event_id: eventIds[4],
    source_ids: [sids[6]], claim_ids: [cids[7]],
    verification_status: 'ORICON同日報道將此人列入AKB48某隊的指名結果；指名是選秀事件結果，不在此列推定正式接受、AKB活動起始或連續在籍。',
    content_sensitivity: 'public_event_or_candidate_result', member_year_counted: false,
    playability: 'research_only; the candidate may be noticed, selected, not followed by the player or discovered much later. No member-player relationship or private response is inferred.',
    date_precision: 'specific candidate-selection event; not membership or activity-presence date',
    scope_note: 'Stored in the same canonical cohort/member table as 1–22期 and Team 8, while keeping this event’s nomination status separate from verified active-member years.',
  };
  memberEvents.push(row); nonCountedCandidateRows.push(row);
  add(member.source_ids, row.source_ids);
  member.member_event_candidates.push({ id: memberId, event_date: row.event_date, event_year: 2018, kind: row.kind, topic_group: topic,
    source_ids: row.source_ids, verification_status: row.verification_status, counted_toward_member_year_target: false });
  cohort.member_event_candidate_record_count += 1; cohort.source_event_record_count += 1; uniq(cohort.source_event_record_ids, eventIds[4]);
  cohort.member_event_candidate_ids.push(memberId);
}

for (const y of coverage.member_years.filter(x => updatedYearIds.has(x.id))) {
  const member = coverage.members.find(x => x.id === y.member_id);
  y.coverage_status = y.counted_topic_count >= y.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  y.assigned_target_status = y.counted_topic_count >= y.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  member.coverage_status_by_year['2018'] = y.coverage_status;
}
const transitions = currentMemberRows.map(row => {
  const year = coverage.member_years.find(x => x.member_id === row.member_id && x.year === 2018);
  return { before: year.counted_topic_count - 1, target: year.required_topic_count, after: year.counted_topic_count };
});
coverage.counts.source_member_event_candidate_rows += currentMemberRows.length + nonCountedCandidateRows.length;
coverage.counts.member_years_meeting_assigned_topic_target += transitions.filter(x => x.before < x.target && x.after >= x.target).length;
coverage.counts.member_years_below_assigned_topic_target -= transitions.filter(x => x.before < x.target && x.after >= x.target).length;
roster.counts.member_date_evidence_facts += dateFacts.length;
roster.counts.date_specific_presence_fact_count += dateFacts.length;

const matrixRow = {
  id: 'H438', subject: '第三回AKB48集團Draft：72人候選、粉絲投票、TDC連線限制與AKB隊伍指名結果',
  year_range: '2017-11-11 to 2018-01-21', claim_ids: cids, claim_source: f.claims,
  research_status: 'Seven sources and nine claims distinguish the official 72-name announcement, indexed voting-rule text, registration, dated 69/68 candidate snapshots, scheduled venue rules, pre-event stream notice and same-day as-run result. Seven incumbent members get one sourced 2018 topic; 18 canonical Draft 3 nominee identities receive non-counted selection rows in the same member table. The AKB team result lists 19 names including one event-only name; no accession interval or full cohort denominator is inferred.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 72, 69 and 68 candidate counts tied to their publication dates; do not invent the drop reason. The voting guide is official indexed text whose direct PDF route currently returns 404. Separate Mobile membership/team registration, venue ticket lottery, phone/tablet charge/connectivity and a recorded ballot. The ORICON report names 19 AKB team nominees; only 18 map to existing canonical Draft 3 records, while 北川悠理 remains group-event-only. Never turn a nomination into formal membership or a member-year. The event chain, choices and outcomes are research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sids.map(x => d + 'sources.json#' + x), ...cids.map(x => d + 'claims.json#' + x), ...eventIds.map(x => d + 'events.json#' + x),
    ...currentMemberRows.map(x => d + 'member-events.json#' + x.id), ...nonCountedCandidateRows.map(x => d + 'member-events.json#' + x.id),
    c + 'member-year-coverage.json#h438-2018-member-topic-updates', c + 'member-roster-register.json#h438-dated-public-presence'],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'Candidate-count snapshots remain 72/69/68 as separately published; 68 candidates and 55 nominations are the same-day report. There are seven dated incumbent role rows, 18 non-counted nominee rows, and no new identities or point-years. The cohort/member-year denominator remains unknown.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.latest_research_batch = 'H438'; summary.latest_research_batch_date = '2026-11-17';
const note = 'Third AKB48 Group Draft: official finalist and 69/68 snapshots, fan voting registration, device/network limits, pre-event SHOWROOM preview and as-run 68/55 results stay separate. Seven named incumbents receive one public-role topic; 18 existing Draft 3 identities receive selection-only non-counted rows. No accession dates, full roster denominator or player ballot is inferred. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary, {
  latest_batch_sources_added: sourceRows.length, latest_batch_claims_added: claimRows.length, latest_batch_group_events_added: sourceGroupEvents.length,
  latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: currentMemberRows.length + nonCountedCandidateRows.length,
  latest_batch_member_event_candidates_added: currentMemberRows.length + nonCountedCandidateRows.length, latest_batch_member_event_candidates_updated: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_member_years_updated: updatedYearIds.size,
  latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: dateFacts.length,
  latest_batch_date_evidence_facts_added: dateFacts.length, latest_batch_date_evidence_rows_added: dateFacts.length,
  latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: currentMemberRows.length,
  latest_batch_completed_member_topic_names: actors.map(x => x.name).join('、'),
  latest_batch_topic_counts: { [topic]: currentMemberRows.length },
  latest_batch_topic_counts_by_member: Object.fromEntries(currentMemberRows.map(x => [x.member_name_ja, { [topic]: 1 }])),
  latest_batch_member_event_candidates_counted: currentMemberRows.length, latest_batch_member_event_candidates_count: currentMemberRows.length + nonCountedCandidateRows.length,
  latest_batch_scheduled_only_member_candidates: 0, latest_batch_non_counted_selection_candidates: nonCountedCandidateRows.length,
  latest_batch_counts: { sources: sourceRows.length, claims: claimRows.length, group_events_added: sourceGroupEvents.length, group_events_updated: 0,
    member_event_rows_added: currentMemberRows.length + nonCountedCandidateRows.length, member_event_candidates_added: currentMemberRows.length + nonCountedCandidateRows.length,
    member_event_candidates_counted: currentMemberRows.length, member_event_candidates_non_counted_selection: nonCountedCandidateRows.length,
    member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: updatedYearIds.size, identities_added: 0,
    date_presence_facts_added: dateFacts.length, date_evidence_rows_added: dateFacts.length, matrix_rows_added: 1,
    annual_topic_counts_added: currentMemberRows.length, scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0, latest_batch_note: note, latest_batch_source_note: note, latest_research_batch_note: note,
  latest_batch: note, latest_batch_member_year_names_added: '', latest_batch_member_year_names_updated: actors.map(x => x.name).join('、'),
  latest_batch_member_year_coverage_transitions: transitions.filter(x => x.before < x.target && x.after >= x.target).length,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H438 research-data integrity and frozen-v0.11 check; not gameplay' },
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target, verified_member_year_denominator: null };

const h438Check = `\ncheck('H438 keeps the third Draft voting route, dated candidate snapshots and nomination/member-year boundary',()=>{
 const row=historyMatrix.rows.find(x=>x.id==='H438'),report=readFileSync(resolve(root,'docs/research/akb-2018-third-group-draft-fan-vote-and-selection-h438.md'),'utf8');
 const src=sources.filter(x=>/^AKB15-S179[3-9]$/.test(x.id)),cls=claims.filter(x=>/^AKB15-C18(?:4[89]|5[0-6])$/.test(x.id));
 const evs=${JSON.stringify(eventIds)}.map(id=>groupEvents.find(x=>x.id===id)),topicRows=memberEvents.filter(x=>x.topic_group==='${topic}');
 const counted=topicRows.filter(x=>x.member_year_counted===true),selected=topicRows.filter(x=>x.member_year_counted===false);
 const result=groupEvents.find(x=>x.id==='${eventIds[4]}'),access=groupEvents.find(x=>x.id==='${eventIds[3]}'),registration=groupEvents.find(x=>x.id==='${eventIds[1]}');
 requireValue(src.length===7&&cls.length===9&&evs.every(Boolean)&&evs.length===5,'H438 source, claim and five event rows exist.');
 requireValue(src.find(x=>x.id==='AKB15-S1794')?.retrieval_status.includes('404')&&cls.some(x=>x.id==='AKB15-C1849'&&x.claim.includes('最多投10票')),'H438 marks voting rules as official indexed text because the current PDF route returns 404.');
 requireValue(cls.find(x=>x.id==='AKB15-C1848')?.claim.includes('72')&&cls.find(x=>x.id==='AKB15-C1851')?.claim.includes('69')&&access?.access?.candidate_count_snapshot_jan12===69&&access.access.candidate_count_snapshot_jan20===68&&result?.access?.candidates_at_event===68&&result.access.candidates_selected_reported===55,'H438 preserves distinct 72/69/68 snapshots without inventing the reason for count changes.');
 requireValue(registration?.access?.deadline_jst==='2018-01-15T15:00+09:00'&&registration.access.team_choice_required===true&&registration.access.group_mobile_membership_required===true&&access?.access?.device_policy?.charging_facility===false&&access.access.wifi_provided_but_stability_guaranteed===false,'H438 keeps registration, fan team choice, device charge and unstable venue Wi-Fi as separate access gates.');
 requireValue(counted.length===7&&selected.length===18&&topicRows.length===25&&counted.every(x=>x.event_year===2018&&x.related_event_id===result.id)&&selected.every(x=>x.event_year===2018&&x.member_year_counted===false&&x.kind==='draft3_candidate_named_in_AKB_team_nomination_result'),'H438 adds seven dated incumbent roles and 18 non-counted Draft 3 selection rows to the unified member table.');
 requireValue(selected.every(x=>!coverage.member_years.some(y=>y.member_id===x.member_id&&y.year===2018))&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===3049,'Selection rows do not invent active membership years; the denominator stays unknown.');
 requireValue(result?.access?.akb_team_nomination_count===19&&result.access.canonical_akb_draft3_nominees.length===18&&result.access.group_event_only_nominee?.name_ja==='北川悠理'&&!coverage.members.some(x=>x.name_ja==='北川悠理'),'H438 retains 19 reported AKB nominations while leaving 北川悠理 event-only and preserving 18 existing Draft 3 canonical records.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&report.includes('未接入runtime')&&historyMatrix.counts.rows===426&&historyMatrix.counts.checks===425&&historyMatrix.counts.gap===408&&sources.length===1797&&claims.length===1849&&groupEvents.length===1363&&memberEvents.length===4603&&researchSummary.latest_research_batch==='H438'&&researchSummary.latest_batch_runtime_changed===false,'H438 totals and research-only status reconcile without runtime changes.');
});\n`;
must(!validator.includes("check('H438 keeps the third Draft"), 'H438 validator block already exists; refusing duplicate injection.');
validator = validator.replace("check('H437 preserves theater 12th-anniversary evidence, access limits and named member roles',()=>{", h438Check + "check('H437 preserves theater 12th-anniversary evidence, access limits and named member roles',()=>{");
validator = validator.replaceAll(",'H437'].includes(researchSummary.latest_research_batch)", ",'H437','H438'].includes(researchSummary.latest_research_batch)");
validator = replace(validator, "coverage.counts.known_verified_member_year_records===1138&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===3042&&coverage.counts.source_member_event_candidate_rows===4578", "coverage.counts.known_verified_member_year_records>=1138&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=3049&&coverage.counts.source_member_event_candidate_rows>=4603", 'H437 cumulative member count assertion update failed.');
validator = replace(validator, "historyMatrix.counts.rows===425&&historyMatrix.counts.checks===424&&historyMatrix.counts.gap===407&&researchSummary.sources===1790&&researchSummary.claims===1840&&researchSummary.group_event_research_rows===1358&&researchSummary.member_event_candidates===4578&&researchSummary.latest_research_batch==='H437'", "historyMatrix.counts.rows>=426&&historyMatrix.counts.checks>=425&&historyMatrix.counts.gap>=408&&researchSummary.sources>=1797&&researchSummary.claims>=1849&&researchSummary.group_event_research_rows>=1363&&researchSummary.member_event_candidates>=4603&&['H437','H438'].includes(researchSummary.latest_research_batch)", 'H437 cumulative corpus/matrix assertion update failed.');
validator = replace(validator, "summary.research_validation_run_at = new Date().toISOString();", "summary.research_validation_run_at = new Date().toISOString();\nsummary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: result.passed, failed: result.failed, scope: result.scope };", 'latest verifier result synchronization anchor missing.');
const allowlistCount = (validator.match(/,'H437','H438'\]\.includes\(researchSummary\.latest_research_batch\)/g) || []).length;
must(allowlistCount >= 50 && validator.includes("check('H438 keeps the third Draft"), 'H438 historical allowlist did not update throughout the validator.');

const line = '- [x] H438｜第三回AKB48集團Draft會議：新增7來源／9主張／5群體記錄。保留2017官方72人、2018-01-12官方69人、1月20日與當日68人的分時快照；整理推しチーム／Mobile登錄、SHOWROOM投票規則（官方PDF索引文本、今次直達404）、TDC票務、手機充電與Wi-Fi限制，以及68人中55人獲指名的同期結果。7名報道具名現役成員新增1題並更新7個既有人年；18名ドラフト3期既有身份以不計人年方式記錄AKB隊伍指名，北川悠理只留事件層；0新身份／人年。總庫1797來源／1849主張／1363群體記錄／4603成員候選；421身份／1138已知人年（分母unknown）／3049日期事實；矩陣426/425/408 gap／16 partial／2 reference-only／0 full。research-only；驗收器待執行，runtime／存檔／replay／凍結v0.11未改。詳見[H438](docs/research/akb-2018-third-group-draft-fan-vote-and-selection-h438.md)。\n';
for (const path of [f.readme, f.progress, f.tasks]) {
  const anchor = path === f.readme ? '# AKB48 オタクの一生 — 專案入口\n' : path === f.progress ? '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n' : '# TASKS.md — Codex 全專案執行路線圖\n';
  wt(path, insertAfter(rt(path), anchor, '\n' + line, 'H438 summary insertion failed: ' + path));
}

const report = `# H438｜第三回AKB48集團Draft：粉絲投票、現場限制與候選者指名\n\n> 資料截點：2026-11-17。官方公告、官方規則索引文本、同期媒體實演、成員已核事件題材及虛構玩家選項分層保存。本稿是research-only，未接入runtime、存檔或replay。\n\n## 為何這場會議值得研究\n\n第三回Draft把「粉絲想加入哪隊」直接接到候選者指名，但不同入口有不同條件：Mobile會員權益要先登錄、推しチーム要先選、會場票要抽、現場投票依賴手機與網絡。候選人被某隊指名亦不等同該人已在某日正式加入AKB48。這條鏈適合寫成多個可錯過、可延遲、可不參加的遭遇，而非所有玩家必然消費或投票。\n\n## 可核時間線\n\n| 日期 | 證據支持的記錄 | 玩法資料限制 |\n|---|---|---|\n| 2017-11-11 | AKB48官方公布第三次審查後有72名候選者進入2018-01-21會議。 | 這只是當日候選快照，不證明日後實際出席。 |\n| 2018-01-10 | 官方要求Group Mobile會員在期限前選推しチーム，並把會員權益登錄到グループID；之後會寄出該隊的SHOWROOM限定房間URL與serial code。 | 這說明投票入口有預備工作。沒有資料證明海外資格、玩家有帳號或成功登記。 |\n| 2018-01-12 | 官方先行售票頁寫69名候選者；排定TOKYO DOME CITY HALL於1月21日15:00開門、16:00開始。 | 1月12日的69人與11月公告的72人是不同日期快照。沒有足夠證據補出每次退出的時間與原因。 |\n| 2018-01-12現場告知 | 觀眾須自備手機或平板，不能用PC；現場不設充電。雖有Wi-Fi，官方說通信不穩可能導致無法看直播或投票，亦不因網絡問題退票。 | 這是風險告知，不代表當日真的斷線；不把角色的投票當成必定成功。 |\n| 2018-01-16 | 一般指定席¥6,800、每次最多2張；申請後抽選、非先到先得，不設キャンセル待ち。出演名單為預定名單。 | 抽選結果與實演名單須分開。不能假定中票、能請假或實際到場。 |\n| 2018-01-20 | 官方公告列68名候選者分成6組練習，預告17:00的分組SHOWROOM談話。 | 預告不是實際直播紀錄，個人能否看到亦未知。 |\n| 2018-01-21 | ORICON同日報道稱，國內6個團體、15隊完成指名；68名候選人中55人被指名。 | 當日報道支持結果，不提供完整現役成員到場名冊，也不代替各人正式加入／活動起始日期來源。 |\n\n官方投票PDF的索引文本稱，各隊由代表該隊的粉絲透過SHOWROOM投票，每候選人每輪最多10票，可選多名候選人，該輪百分比最高者獲指名。PDF本次直達回應404，因此本條標為「官方索引文本、直達未成功」，不把未見的投票付費、海外資格或特殊平手規則寫成確定事實。\n\n候選人數保留72（11月11日）→69（1月12日）→68（1月20日／會議報道）三個帶日期數字，不捏造中間流失過程。\n\n## AKB48四隊的具名指名結果\n\nORICON同日報道列出四隊19個AKB48指名名字：\n\n| 隊伍 | 被指名候選者 |\n|---|---|\n| Team A | 佐藤詩識、本田そら、古川夏凪 |\n| Team K | 矢作萌夏、末永祐月、勝又彩央里、小林蘭、岡田梨奈、永野恵 |\n| Team B | 齋藤陽菜、北川悠理、神山莉穂、大竹ひとみ、大盛真歩 |\n| Team 4 | 石綿星南、吉橋柚花、多田京加、蔵本美結、原澤音妃 |\n\n現有canonical成員路徑中可連結18名ドラフト3期身份。北川悠理未有AKB成員身份列，因此只保留在這場選秀的群體結果清單，不建立AKB身份或年度紀錄。對其餘18名，新增「被AKB隊伍指名」的同一成員表候選資料，但 member_year_counted=false：該筆是選秀結果，不能單靠它推定已接受、何日正式入會或當年有多少在籍月份。這讓ドラフト路徑與1–22期、Team 8一樣存在同一姓名／身份表，同時維持人年分母未知。\n\n## 同期報道的舞台細節\n\n- 矢作萌夏首輪被Team K、Team B、Team 4競爭；ORICON報道Team K隊長込山榛香抽中。\n- Team K之後指名小林蘭；同期報道形容圓桌上數名Team K成員的公開反應。\n- 横山由依列於Team A抽選順序；岡部麟以Team A隊長身份公開歡迎新指名者。\n- 岡田奈々以AKB48 Team 4兼STU48隊長身份參加STU席位，報道描述她在兩個競爭抽選中的角色。\n- 對渡部愛加里，AKB Team A與HKT兩隊競爭，指名結果與台上可見反應由ORICON具名記錄。這些是新聞描述的公開場景，不是所有粉絲或成員共有的心情。\n\n以上七位現役AKB成員各增加一個同場具名公開角色題材，並更新其已存在的2018點狀人年；沒有重建任何一人的連續在籍起訖。\n\n## 可轉成的玩家遭遇（設計草稿，尚未實作）\n\n### 1.「推しチーム」最後登錄期限\n\n玩家可能因已經長期追某隊、剛看到直播預告、朋友分享候選影片，或原本只看單一成員而接觸。若在1月15日15:00前留意公告並具備對應Mobile資格，才出現登記路徑；過期、無會員資格、未選隊或不想付出時間時，可略過、旁觀或日後才看結果。這是制度入口，不是強迫付款或忠誠測試。\n\n### 2.「有票也要有電」TDC當日\n\n中選門票、到東京的時間與交通費、學校／工作假期、手機電量、網絡和投票登記分開處理。玩家可以到場但只看台上、帶電池不足而提早離開、Wi-Fi不穩而投票失敗、在家用手機觀看、或沒有抽票仍追蹤可用的官方直播入口。實際配信是否穩定需另有as-run來源；本批不把公告當成完成觀看。\n\n### 3. 指名不等於入會，更不等於玩家推し\n\n玩家可能支持某候選者但被另一隊指名；可能因Team K抽中矢作萌夏而開始追該隊；也可以更欣賞Team K指名小林蘭的養成可能，或只記住岡田奈々的STU抽選場面。候選人後續是否接受與何日開始活動須連到另一筆有來源的生命週期記錄。若玩家當時不知道選秀，數年後從劇場名單或直播片段才補上，也應是一條可成立的晚入坑／回坑記憶。\n\n### 4. 玩家狀態與長線回響\n\n- 事件觸發看玩家的地理與當時媒體入口、年齡、家庭／手機使用權、對候選人或隊伍的既有興趣、收入與日程。上述是遊戲條件建議，非歷史統計。\n- 先前追過某位研究生、看過候選直播或認識該隊歌單，可以加深結果的辨識度；沒有前置興趣則可只看到新聞標題。\n- 不投票、投票未送出、隊伍落選、候選者未獲指名，均可保留為不同記憶；不扣「愛」或宣稱成員感激玩家。\n- 多年後讀到升格、劇場初日或畢業公告，方可把早年的指名結果接回生涯回顧。不得把後見之明塞回玩家當年的知識。\n\n## 覆蓋和缺口\n\n本批新增7來源、9主張、5群體記錄及25筆成員事件候選。ORICON報道具名7名現役成員，各添一題並更新既有2018人年；18名AKB隊伍指名者以不計人年候選列入同一成員表。新增0身份、0人年；日期presence證據新增7筆。Draft 3全名冊、所有人的正式加入日／活動起始／離隊日期、海外投票資格、候選者其後接受狀況、投票原始票數、會場網絡實況、完整實演成員名單均仍待研究；未知不等於不存在。\n\n驗收矩陣H438標記runtime_status=gap、runtime_verified=false、partial_mechanism_verified=false。沒有更改runtime、存檔、舊版replay或凍結v0.11。本批驗收器結果在資料落盤後補記。\n\n## 本批來源\n\n- [AKB48官方：72名候選者公布](https://www.akb48.co.jp/news/detailpage/16722735)\n- [AKB48官方：SHOWROOM投票規則PDF（本輪直達404；官方索引文本）](https://www.akb48.co.jp/audition17/member/img/draft.pdf)\n- [AKB48官方：推しチーム與Mobile權益登錄](https://www.akb48.co.jp/news/detailpage/18039102)\n- [AKB48官方：先行票務、69人快照、現場裝置及Wi-Fi](https://www.akb48.co.jp/news/detailpage/18081055)\n- [AKB48官方：一般票務與預定名單](https://www.akb48.co.jp/news/detailpage/18168619)\n- [AKB48官方：68名候選者前夜SHOWROOM預告](https://www.akb48.co.jp/news/detailpage/18248119)\n- [ORICON：當日指名結果與公開舞台場景](https://www.oricon.co.jp/news/2104407/full/)\n`;
wt(f.report, report);

const sourceTable = sourceRows.map(x => `| ${x.id} | ${x.title} | ${x.url} | ${x.source_level} |`).join('\n');
wt(f.inventory, insertAfter(rt(f.inventory), '# R15 Source Inventory\n', `\n> H438新增第三回AKB48集團Draft會議來源：72人公告、官方投票規則PDF索引文本（直達404）、Mobile推しチーム登錄、69／68人公告快照、TDC裝置與票務條款、前夜SHOWROOM預告及ORICON當日結果。公告、索引文本、預定出演及實演分層。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n${sourceTable}\n`, 'H438 source inventory insertion failed.'));
wt(f.reportIndex, insertAfter(rt(f.reportIndex), '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n', `\n### H438｜第三回AKB48集團Draft：粉絲投票、TDC現場限制與候選者指名\n\n- 新增7來源／9主張／5群體記錄；分開72、69、68人日期快照、Mobile登錄、投票規則索引文本、場內裝置風險、預定名單及68人中55人獲指名的同期結果。七名現役成員有來源的同場角色；18名既有ドラフト3期身份以不計人年方式記錄隊伍指名。北川悠理留在群體結果層，0身份／人年；完整名冊與生命週期仍unknown。research-only，runtime／存檔／replay／凍結v0.11未改。驗收待執行。詳見[H438研究稿](docs/research/akb-2018-third-group-draft-fan-vote-and-selection-h438.md)。\n`, 'H438 research report index insertion failed.'));

const handoff = `\n## Latest checkpoint — H438\n- H438 researches the 2017-11-11 finalist announcement through the 2018-01-21 third AKB48 Group Draft result. It separates official snapshots of 72 (Nov 11), 69 (Jan 12), and 68 (Jan 20/event day); does not invent the count-change reason. Fan Mobile/team registration, indexed voting rules (current PDF route returns 404), TDC lottery/device/charging/Wi-Fi terms, scheduled pre-event SHOWROOM and same-day result are distinct.\n- Adds 7 sources / 9 claims / 5 group events / 25 member-event candidates. Seven named incumbent AKB public roles add one 2018 topic each and update seven existing point-years. Eighteen existing Draft 3 canonical identities receive non-counted team-nomination rows in the same member table; 北川悠理 remains group-event-only. No new identities or point-years; denominator unknown.\n- Current totals after apply: 1797 sources / 1849 claims / 1363 group events / 4603 member candidates; 421 identities / 1138 known point-years / denominator unknown / 3049 date facts. Matrix 426 / 425 / 408 gap / 16 partial / 2 reference-only / 0 full. Runtime, saves, replay and frozen v0.11 unchanged.\n- Only run node scripts/validate-r15-research.mjs; report the actual result when complete.\n`;
wt(f.handoff, insertAfter(rt(f.handoff), '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n', handoff, 'H438 handoff insertion failed.'));
const debug = `\n## Current checkpoint — after H438\n- Seven sources, nine claims, five group records, 25 member-event candidate rows. Seven as-run named AKB roles count as 2018 dated work and update existing point-years; 18 Draft 3 selection rows are not counted as membership years. No identities or point-years added.\n- Candidate count snapshots 72/69/68 remain attached to their publication dates. PDF rule details are official indexed text; direct URL now returns 404. No ballot result is inferred from a viewer, scheduled roster or working device.\n- H438 totals: 1797 / 1849 / 1363 / 4603; known point-years 1138, denominator unknown; date facts 3049; matrix 426 / 425 / 408 gap / 16 partial / 2 reference-only / 0 full.\n- H438 is research-only; runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs; after it completes, replace the pending verifier status with its actual result.\n`;
wt(f.debug, insertAfter(rt(f.debug), '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）', debug, 'H438 debug handoff insertion failed.'));

for (const p of Object.values(f).filter(x => x !== f.report)) if (p !== f.validator) { /* captured in the pre-apply checkpoint */ }
for (const [p, value] of [[f.sources, sources], [f.claims, claims], [f.events, events], [f.member, memberEvents], [f.coverage, coverage], [f.roster, roster], [f.summary, summary], [f.matrix, matrix]]) wj(p, value);
wt(f.validator, validator);
console.log(JSON.stringify({ batch: 'H438', sources: sourceRows.length, claims: claimRows.length, group_events: sourceGroupEvents.length,
  member_event_candidates_added: currentMemberRows.length + nonCountedCandidateRows.length, counted_public_roles: currentMemberRows.length,
  non_counted_nomination_rows: nonCountedCandidateRows.length, member_years_added: 0, member_years_updated: updatedYearIds.size,
  date_presence_facts_added: dateFacts.length, identities_added: 0, latest_totals: { sources: sources.length, claims: claims.length,
    group_events: events.length, member_event_candidates: memberEvents.length, known_member_years: coverage.counts.known_verified_member_year_records,
    date_facts: roster.date_evidence.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap },
  validator_h438_allowlist_updates: allowlistCount }, null, 2));
