import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const unique = (rows) => [...new Map(rows.map((row) => [JSON.stringify(row), row])).values()];

const sourceRows = [
  {
    id: 'AKB15-S382',
    title: 'SKE48 Official Web Site：グループの起点と名古屋・栄の劇場',
    url: 'https://ske48.co.jp/feature/whatsske48',
    published_at: null,
    publication_date_status: 'Current official profile; original publication date is not displayed.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_group_profile_retrospective',
    observed_via: 'Read the official About SKE48 page. It describes SKE48 as the first national expansion of AKB48, established in Nagoya/Sakae in July 2008, and locates the theater in the second floor of SUNSHINE SAKAE. The page does not establish the 2008 launch announcement date or local audience reach.',
    content_sensitivity: 'public_group_history_and_venue_location; no audience-size inference',
    claims: ['AKB15-C373'],
  },
  {
    id: 'AKB15-S383',
    title: 'SKE48 Official：12周年記念公演タイムテーブル與劇場公演年表',
    url: 'https://12th.ske48.co.jp/timetable/',
    published_at: null,
    publication_date_status: 'Official 12th-anniversary archive page; initial publication date is not displayed.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_stage_history_archive',
    observed_via: 'Read the official 12th-anniversary stage archive. It says SKE48 began with PARTYが始まるよ in October 2008 and gives Team S 1st Stage as 2008-10-05 through 2009-02-08. This is retrospective stage history, not a contemporaneous 2008 schedule or complete first-night cast list.',
    content_sensitivity: 'public_performance_history; no media copied',
    claims: ['AKB15-C373'],
  },
  {
    id: 'AKB15-S384',
    title: '株式会社ゼスト：松井珠理奈卒業発表及びSKE48公式プロフィール経歴',
    url: 'https://www.zest-corp.com/wp/wp-content/uploads/2020/02/578591020f8f114da87ebc462a79e67e.pdf',
    published_at: '2020-02-07',
    publication_date_status: 'Official Zest media release dated 2020-02-07.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_agency_member_biography',
    observed_via: 'Read the official biography section. It states that 松井珠理奈 passed the SKE48 first-generation audition in 2008, debuted on the SKE48 1st Stage PARTYが始まるよ on 2008-10-05, and was first selected as well as center for AKB48 10th single 大声ダイヤモンド. This confirms an individual stage-debut date but not every first-night performer or uninterrupted active interval.',
    content_sensitivity: 'public_member_career_facts; paraphrase only',
    claims: ['AKB15-C373'],
  },
  {
    id: 'AKB15-S385',
    title: 'ORICON NEWS：SKE48 10周年記念特別公演及び松井珠理奈の公開コメント',
    url: 'https://www.oricon.co.jp/news/2120970/full/',
    published_at: '2018-10-06T05:00:00+09:00',
    publication_date_status: 'Contemporaneous report published 2018-10-06 05:00 JST about the 2018-10-05 anniversary show.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_news_report',
    observed_via: 'Read the report of SKE48’s 10th-anniversary special performance at SKE48 Theater in Nagoya on 2018-10-05. It identifies 松井珠理奈 as the last remaining first-generation member, recounts the group’s opening date, and reports her public thanks to fans. The description and comments are attributed to the contemporary report; this is not a survey of every fan or proof of private relationships.',
    content_sensitivity: 'public_anniversary_coverage_and_short_attributed_quote; paraphrase preferred',
    claims: ['AKB15-C374'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C373',
    claim: 'SKE48官方回顧頁列SKE48於2008年10月以「PARTYが始まるよ」公演開始，Team S 1st Stage時段為2008-10-05至2009-02-08；ゼスト官方人物簡介記松井珠理奈於2008-10-05在該Stage劇場公演出道。SKE48官方簡介將其定位為AKB48第一個全國擴展據點，並說明團體於2008年7月在名古屋・栄成立。完整初日演出名單及當年地方宣傳／觀眾可及性未知。',
    source_ids: ['AKB15-S382', 'AKB15-S383', 'AKB15-S384'],
    event_date: '2008-10-05',
    known_since: null,
    date_precision: 'Official retrospective archives and agency biography give the stage-debut date; the original 2008 event announcement/publication date is not established.',
    verification_status: 'verified_official_retrospective_stage_period_and_matsui_jurina_debut_date; full opening roster and contemporaneous knowledge date unknown',
    scope: 'SKE48 1期 is kept as a sister-group path in the shared member table. It is not an AKB48 numbered generation. Do not infer that the later-recorded cast is the opening-night lineup or that players in other regions received the news.',
  },
  {
    id: 'AKB15-C374',
    claim: 'ORICON於2018-10-06報道，SKE48於前一日名古屋SKE48劇場舉行10周年特別公演；報道稱松井珠理奈是當時最後一名仍活動的SKE48 1期生，並轉述她在公開演出中感謝支持者。此為同期媒體描述，角色是否收看或對此有感由個人接觸路徑決定。',
    source_ids: ['AKB15-S385'],
    event_date: '2018-10-05',
    known_since: '2018-10-06',
    date_precision: 'The anniversary event date is stated in a contemporaneous report published the following morning.',
    verification_status: 'verified_contemporaneous_report_of_anniversary_and_named_member_public_activity',
    scope: 'The report’s “last first-generation member” wording is attributed to its 2018 account. Preserve the public setting; do not present a private message, universal fan reaction, or an inferred personal relationship.',
  },
];

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const jurina = staged.find((row) => row.name_ja === '松井珠理奈' && row.cohort === 'SKE48 1期');
if (!jurina) throw new Error('Expected 松井珠理奈 to use the shared SKE48 1期 member path');
const path = jurina.cohort_memberships.find((row) => row.cohort_label === 'SKE48 1期');
if (!path) throw new Error('Expected 松井珠理奈 SKE48 1期 cohort path');
const datedPresence = [
  {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2008-10-05',
    interval_type: 'official agency biography confirms SKE48 1st Stage theater debut on this date; continuous group interval remains unknown',
    source_ids: ['AKB15-S384', 'AKB15-S383'],
    verification_status: 'verified_official_date_specific_stage_debut; no continuous membership inference',
  },
  {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2018-10-05',
    interval_type: 'contemporaneous report confirms named public activity at SKE48 10th-anniversary special performance; continuous group interval remains unknown',
    source_ids: ['AKB15-S385'],
    verification_status: 'verified_contemporaneous_date_specific_public_activity; no continuous membership inference',
  },
];
jurina.source_ids = [...new Set([...(jurina.source_ids ?? []), 'AKB15-S382', 'AKB15-S383', 'AKB15-S384', 'AKB15-S385'])];
jurina.membership_years_verified = [...new Set([...(jurina.membership_years_verified ?? []), 2008, 2018])].sort((a, b) => a - b);
jurina.membership_intervals_verified = unique([...(jurina.membership_intervals_verified ?? []), ...datedPresence]);
jurina.verification_status = 'verified one-date SKE48 stage debut and 2018 anniversary activity; exact accession date and continuous membership interval remain unknown';
jurina.next_action = 'Find source-supported intervening SKE48 active-status dates and other distinct yearly topics; do not fill missing years by assuming continuous presence.';
path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S382', 'AKB15-S383', 'AKB15-S384', 'AKB15-S385'])];
path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2008, 2018])].sort((a, b) => a - b);
path.membership_intervals_verified = unique([...(path.membership_intervals_verified ?? []), ...datedPresence]);
path.verification_status = [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : [path.verification_status]), 'official sources verify a 2008-10-05 SKE48 stage debut and a 2018-10-05 named anniversary appearance; intervening continuous membership dates remain open'])];
write(stagedPath, staged);

const groupEvents = [
  {
    id: 'ske48-theater-debut-party-ga-hajimaru-2008-10-05',
    generation: null,
    group_relation: 'SKE48 sister-group history; first expansion beyond AKB48 Tokyo base',
    member_ids: [jurina.id], member_names_ja: ['松井珠理奈'],
    event_date: '2008-10-05', known_since: null, kind: 'ske48_theater_debut_and_matsui_stage_debut',
    source_ids: ['AKB15-S382', 'AKB15-S383', 'AKB15-S384'], claim_ids: ['AKB15-C373'],
    verification_status: 'official retrospectives confirm SKE48 theater launch stage and Matsui Jurina date-specific debut; complete opening cast and contemporaneous news date unknown',
    actual_attendance: 'The official biography verifies Matsui’s stage debut; no complete first-performance cast is inferred.',
    playability: 'research_only; local access and public knowledge must be sourced before a character can attend in 2008; a later retrospective route requires an available source date.',
    scope_note: 'SKE48 began from Nagoya/Sakae as AKB48’s first national expansion. Treat this as a separate regional-group origin, not an AKB48 generation membership event. The current archive does not establish 2008 local advertising, ticket eligibility, broadcast reach or full cast.',
  },
  {
    id: 'ske48-10th-anniversary-matsui-jurina-2018-10-05',
    generation: null,
    group_relation: 'SKE48 regional-group milestone',
    member_ids: [jurina.id], member_names_ja: ['松井珠理奈'],
    event_date: '2018-10-05', known_since: '2018-10-06', kind: 'ske48_tenth_anniversary_and_last_first_generation_member',
    source_ids: ['AKB15-S385'], claim_ids: ['AKB15-C374'],
    verification_status: 'contemporaneous ORICON report identifies the event, date, venue and Matsui Jurina’s public role',
    actual_attendance: 'A contemporary report says the group held the 10th-anniversary special performance at SKE48 Theater in Nagoya; it names Matsui Jurina in the retrospective and public remarks.',
    playability: 'research_only; news becomes available from 2018-10-06 in this source. The character may read, hear about it later, skip it, or attend only if an independently modelled valid route permits.',
    scope_note: 'Attribute “last first-generation member” and reported gratitude to ORICON’s 2018 account. Do not infer a private relationship, worldwide coverage or universal fan response.',
  },
];
const eventsPath = `${milestones}/events.json`;
write(eventsPath, upsert(read(eventsPath), groupEvents));

const memberEvents = [
  {
    id: 'akb15-member-ske-jurina-stage-debut-2008-10-05',
    generation: null, cohort: 'SKE48 1期', member_id: jurina.id, member_name_ja: '松井珠理奈',
    event_date: '2008-10-05', announcement_date: null, known_since: null,
    kind: 'ske48_theater_stage_debut', topic_group: 'ske48_jurina_theater_debut_2008-10-05',
    related_event_id: groupEvents[0].id, related_event_ids: [groupEvents[0].id],
    source_ids: ['AKB15-S383', 'AKB15-S384'], claim_ids: ['AKB15-C373'],
    verification_status: 'official agency biography confirms Matsui Jurina’s stage debut date; original public announcement and full first-night cast unknown',
    content_sensitivity: 'public_member_career_metadata', member_year_counted: true,
    research_target_tier: 'other_sister_group_path_2_topics', playability: 'research_only; no player awareness or attendance is assumed',
    date_precision: 'Exact stage debut date is stated in a 2020 official agency biography and corroborated by the official stage-history period.',
    scope_note: 'A one-date SKE48 1期 activity slice, not an AKB48 generation event; exact accession day and continuous SKE48 interval remain unknown.',
  },
  {
    id: 'akb15-member-ske-jurina-10th-anniversary-2018-10-05',
    generation: null, cohort: 'SKE48 1期', member_id: jurina.id, member_name_ja: '松井珠理奈',
    event_date: '2018-10-05', announcement_date: null, known_since: '2018-10-06',
    kind: 'ske48_tenth_anniversary_public_appearance_and_statement', topic_group: 'ske48_jurina_10th_anniversary_2018-10-05',
    related_event_id: groupEvents[1].id, related_event_ids: [groupEvents[1].id],
    source_ids: ['AKB15-S385'], claim_ids: ['AKB15-C374'],
    verification_status: 'contemporaneous report verifies named public anniversary activity and the following-day publication date',
    content_sensitivity: 'public_member_activity_and_statement; paraphrase only', member_year_counted: true,
    research_target_tier: 'other_sister_group_path_2_topics', playability: 'research_only; later media access is conditional and may be skipped',
    date_precision: '2018-10-05 performance date; ORICON published its report on 2018-10-06 at 05:00 JST.',
    scope_note: 'One 2018 dated activity slice. Do not infer uninterrupted membership across the years between dated presences; attribute the “last first-generation member” description to the report.',
  },
];
const memberEventsPath = `${milestones}/member-events.json`;
write(memberEventsPath, upsert(read(memberEventsPath), memberEvents));

const claimsPath = `${milestones}/claims.json`;
write(claimsPath, upsert(read(claimsPath), claimRows));
const sourcesPath = `${milestones}/sources.json`;
write(sourcesPath, upsert(read(sourcesPath), sourceRows));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = {
  id: 'H48', subject: 'SKE48名古屋・栄劇場開演、松井珠理奈舞台出道與2018十周年回顧', year_range: '2008／2018',
  claim_ids: ['AKB15-C373', 'AKB15-C374'],
  research_status: 'official group profile and stage-history archive verify SKE48’s Sakae base and opening-period; official biography verifies Matsui Jurina’s 2008 stage debut; contemporaneous 2018 report verifies the tenth-anniversary event and her date-specific public activity',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '將SKE48保留為同一canonical members/member_years資料表內的姊妹團路徑，不併入AKB48數字期別。官方回顧頁支持2008-10-05 Team S 1st Stage「PARTYが始まるよ」及松井珠理奈同日劇場出道，但無當年原始公告時間、完整初日cast或名古屋以外的接觸資料；2020年官方簡介與2020年官方12周年頁是後見來源，不可倒灌成2008即時新聞。ORICON 2018-10-06報道2018-10-05在名古屋SKE48劇場舉行十周年特別公演，稱松井珠理奈為最後一名現役1期生並報道她公開致謝；可從2018-10-06起作媒體接觸候選。只為松井建立2008及2018日期限定活動切片，不推兩年間連續在籍。玩家由名古屋近場觀演、AKB歌曲才認識SKE、海外媒體後知、錯過、略過或多年後回顧皆可分支；票務、生活圈媒體覆蓋與實際接觸仍需角色條件。research-only，未接runtime、browser或舊檔replay。',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/claims.json', 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json', 'data/research/2026-10-25-member-chronology/staged-members.json'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'SKE48’s Sakae regional path is not an AKB numbered-generation cohort. Do not turn its retrospective dates into 2008 real-time knowledge or infer continuous member presence from two dated slices.',
};
const existing = matrix.rows.findIndex((item) => item.id === row.id);
if (existing === -1) matrix.rows.push(row); else matrix.rows[existing] = row;
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((item) => ['reference_study_only', 'not_applicable_reference_study'].includes(item.runtime_status)).length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: groupEvents.length, member_candidates_added: memberEvents.length, matrix_checks: matrix.counts.checks, member_id: jurina.id }, null, 2));
