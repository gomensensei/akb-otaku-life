import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const p = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  staged: chronology + 'staged-members.json', roster: chronology + 'member-roster-register.json', scopeEvidence: chronology + 'cohort-roster-scope-evidence.json', coverage: chronology + 'member-year-coverage.json',
  rosterReviews: akb + 'roster-review.json', summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2016-2017-16th-generation-public-entry-h426.md',
  inventory: 'SOURCE_INVENTORY.md', readme: 'README.md', progress: 'PROGRESS.md', reportIndex: 'RESEARCH_REPORT.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', tasks: 'TASKS.md',
};
const backup = 'output/r15/backups/H426-2026-11-17-preapply-final';
const sourceIds = Array.from({ length: 8 }, (_, i) => `AKB15-S${1711 + i}`);
const claimIds = Array.from({ length: 9 }, (_, i) => `AKB15-C${1739 + i}`);
const eventIds = [
  'akb-2016-16th-showroom-audition-window',
  'akb-2016-16th-handshake-route-schedule',
  'akb-2016-11th-anniversary-16th-reveal-notice',
  'akb-2016-11th-anniversary-16th-first-public-reveal',
  'akb-2016-16th-dmm-live-and-archive-route',
  'akb-2017-16th-first-solo-concert',
  'akb-2017-16th-first-research-student-theater-stage',
];
const memberTopics = {
  reveal: 'akb_2016_16th_generation_public_reveal',
  concert: 'akb_2017_16th_generation_first_solo_concert',
  theater: 'akb_2017_16th_generation_first_research_student_stage',
};
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const put = (f, s) => writeFileSync(resolve(root, f), s, 'utf8');
const putJson = (f, x) => put(f, JSON.stringify(x, null, 2) + '\n');
const requireValue = (ok, reason) => { if (!ok) throw new Error(reason); };
const replaceOnce = (s, a, b, reason) => { requireValue(s.includes(a), reason); return s.replace(a, b); };
const unique = (arr, ...items) => [...new Set([...arr, ...items])];
const preserveEol = (f, value) => { const eol = read(f).includes('\r\n') ? '\r\n' : '\n'; put(f, value.replace(/\r?\n/g, eol)); };

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.members);
const staged = json(p.staged), discoveries = json(akb + 'member-discoveries.json'), roster = json(p.roster), scopeEvidence = json(p.scopeEvidence), summary = json(p.summary), matrix = json(p.matrix);
const rosterReviews = json(p.rosterReviews);
requireValue(sources.length === 1708 && claims.length === 1738 && events.length === 1286 && memberEvents.length === 4455
  && summary.latest_research_batch === 'H425' && summary.latest_batch_runtime_changed === false
  && matrix.counts.rows === 413 && matrix.counts.checks === 412 && matrix.counts.gap === 395
  && roster.cohort_roster_scope_count_evidence.length === 10 && scopeEvidence.scopes.length === 10,
  'Expected the validated H425 baseline; refusing to apply H426 to a changed corpus.');
requireValue(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, p.report))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !matrix.rows.some((x) => x.id === 'H426')
  && !scopeEvidence.scopes.some((x) => x.id === 'akb16-2016-final-selection-named-intake-19'),
  'H426 IDs, report or backup already exist; refusing duplicate import.');
for (const [file, anchor] of [[p.progress, '- [x] H425｜'], [p.readme, '- [x] H425｜'], [p.tasks, '- [x] H425：'], [p.reportIndex, '- [x] H425｜'], [p.inventory, '### H425｜'], [p.handoff, '## Latest checkpoint — H425'], [p.debug, '## Current checkpoint — after H425']]) {
  requireValue(read(file).includes(anchor), `H426 preflight: expected documentation anchor missing in ${file}`);
}

const names = ['浅井七海','稲垣香織','梅本和泉','黒須遥香','佐藤美波','庄司なぎさ','鈴木くるみ','田口愛佳','田屋美咲','長友彩海','野口菜々美','播磨七海','本間麻衣','前田彩佳','道枝咲','武藤小麟','安田叶','山内瑞葵','山根涼羽'];
const cohort = roster.cohorts.find((x) => x.cohort_label === '16期');
requireValue(cohort?.candidate_identity_count === 19 && cohort.member_ids.length === 19, 'Expected the existing 16期 candidate path; no new identity will be created by name alone.');
const byId = new Map([...staged, ...discoveries].map((x) => [x.id, x]));
const people = cohort.member_ids.map((id) => byId.get(id)).filter((x) => x?.id?.startsWith('akb-person:'));
const unresolved = cohort.member_ids.map((id) => byId.get(id)).find((x) => x?.id === 'akb-candidate:16th-inagaki-kaori');
requireValue(people.length === 18 && unresolved?.name_ja === '稲垣香織'
  && names.every((name) => name === '稲垣香織' || people.some((x) => x.name_ja === name)),
  'Expected 18 resolved 16期 identities plus the existing unresolved 稲垣香織 candidate.');
const peopleByName = new Map(people.map((x) => [x.name_ja, x]));
const toIds = (cohortNames) => cohortNames.map((name) => peopleByName.get(name)?.id).filter(Boolean);
const revealPeople = names.filter((name) => name !== '稲垣香織').map((name) => peopleByName.get(name));
const concertNames = names.filter((name) => name !== '野口菜々美');
const concertPeople = concertNames.filter((name) => name !== '稲垣香織').map((name) => peopleByName.get(name));
const theaterPeople = revealPeople;

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48官方：劇場11周年特別記念公演預定出演名單與票務', url: 'https://www.akb48.co.jp/news/detailpage/9284637', published_at: '2016-12-01', publication_date_status: 'Official page displays 2016-12-01.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_11th_anniversary_roster_and_ticket_notice', source_level: 'A_official_event_notice_and_ticket_rules', observed_via: 'Direct official notice schedules the 11th-anniversary event for 2016-12-08 18:30 and explicitly says the 16期研究生 will make their first public reveal. It lists theater prices, ticket-application route, and a second lottery for lobby monitor viewing; it is a plan, not proof of the 16期 appearance or any player ticket/attendance.', content_sensitivity: 'public_event_roster_and_ticket_access', rights_status: 'Metadata and paraphrase only; no images or full page text copied.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'ORICON同期報道：AKB48於劇場11周年公演首次公開16期研究生', url: 'https://www.oricon.co.jp/news/2082710/full/', published_at: '2016-12-08T21:00:00+09:00', publication_date_status: 'Page displays 2016-12-08 21:00.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_day_completed_event_report_and_cohort_profiles', source_level: 'B_contemporaneous_entertainment_news_report', observed_via: 'Same-day ORICON report says the 11th-anniversary show occurred and 19 16期 research students were unveiled. It reports their group appearance, two early song moments, a short public self-introduction segment, and retrospective audition-process dates. It is a contemporaneous report, not a complete as-run recording or player-access record.', content_sensitivity: 'public_group_debut_and_stage_work', rights_status: 'Names and paraphrase only; no photographs, lyrics or full article copied.', claims: [claimIds[1], claimIds[8]] },
  { id: sourceIds[2], title: 'AKB48官方：11周年紀念生寫真與16期19人合照名單', url: 'https://www.akb48.co.jp/news/detailpage/9477124', published_at: '2016-12-10', publication_date_status: 'Official page displays 2016-12-10.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_19_name_cohort_photo_and_sale_notice', source_level: 'A_official_named_cohort_snapshot_and_merchandise_notice', observed_via: 'Official notice says the anniversary show had a 105-member group photo and separately lists a 16期生 19-person cohort photo by all 19 Japanese names; it schedules photo sales from 2016-12-11 with listed prices. This is a dated named intake snapshot, not a formal join date or continuous membership record.', content_sensitivity: 'public_named_cohort_roster_and_merchandise', rights_status: 'Names and product metadata only; no photo reproduced.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: 'DMM.com公告：劇場11周年公演直播與付費回看安排', url: 'https://prtimes.jp/main/html/rd/p/000001652.000002581.html', published_at: '2016-12-07T10:00:00+09:00', publication_date_status: 'Page displays 2016-12-07 10:00.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_provider_release_for_live_and_archive_access', source_level: 'A_provider_access_schedule_and_price_notice', observed_via: 'DMM announced planned live delivery from 18:30 on 2016-12-08, single-event access at ¥540, archive availability planned from 23:00 (PC/phone streaming from 24:00), access up to seven days after purchase and a 30-day sales window; a high-quality archive was scheduled from Dec 15 at ¥1,080. These are announced delivery terms, not independently verified as-run status or any player viewing.', content_sensitivity: 'public_digital_access_and_price_terms', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[3]] },
  { id: sourceIds[4], title: 'AKB48官方：16期オーディションSHOWROOM部門公告與審查規則', url: 'https://www.akb48.co.jp/news/detailpage/8093656', published_at: '2016-10-07', publication_date_status: 'Official page displays 2016-10-07.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_candidate_streaming_audition_notice', source_level: 'A_official_audition_platform_rules', observed_via: 'Official notice says second-stage candidates could stream under entry numbers, some without face reveal, from Oct 8 09:00 to Oct 13 21:59. Content, point totals and rankings were references in screening but did not directly determine pass/fail; not every candidate joined. No candidate identity mapping or actual player comments/gifts is established.', content_sensitivity: 'public_audition_process_and_platform_rules', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[4]] },
  { id: sourceIds[5], title: 'AKB48官方：16期研究生參加《ハイテンション》劇場盤活動之預告', url: 'https://www.akb48.co.jp/news/detailpage/8223346', published_at: '2016-10-13', publication_date_status: 'Official page displays 2016-10-13.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_multi_city_handshake_schedule_and_cd_lottery_terms', source_level: 'A_official_handshake_schedule_and_purchase_application_notice', observed_via: 'Official notice schedules 16期 group handshake slots in Osaka and Makuhari between Dec 2016 and Feb 2017, plus a March 2017 name-card event. It says sixth-round product applications began Oct 13 and that lane splitting could change depending on the eventual 16期 count. Schedule and purchase-lottery rules are not proof any listed event occurred or any member/player attended.', content_sensitivity: 'public_handshake_schedule_and_purchase_route', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[5]] },
  { id: sourceIds[6], title: 'ORICON同期報道：16期初單獨演唱會、舊setlist與休演資訊', url: 'https://www.oricon.co.jp/news/2084669/full/', published_at: '2017-01-19T06:00:00+09:00', publication_date_status: 'Page displays 2017-01-19 06:00.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_next_day_completed_solo_concert_report', source_level: 'B_contemporaneous_entertainment_news_report', observed_via: 'ORICON reports the 2017-01-18 Tokyo Dome City Hall concert took place, lasted about 2.5 hours with 25 songs, and that 18 of the 19 cohort members performed; 野口菜々美 missed it for school. The setlist re-created the 2006 first AKB concert; the report describes the closing RIVER encore and contains a retrospective statement that conflicts with ORICON’s own 2016-12-08 account of 会いたかった. Audience count and quoted reactions remain source-attributed, not universal fan sentiment.', content_sensitivity: 'public_concert_and_named_performance', rights_status: 'Metadata and paraphrase only; no photos, lyrics or full article copied.', claims: [claimIds[6], claimIds[8]] },
  { id: sourceIds[7], title: '日刊スポーツ同期報道：16期研究生公演初日與19名同台', url: 'https://www.nikkansports.com/entertainment/akb48/news/1777707.html?mode=all', published_at: '2017-02-11T20:42:00+09:00', publication_date_status: 'Page displays 2017-02-11 20:42.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_day_theater_stage_first_day_report', source_level: 'B_contemporaneous_sports_entertainment_report', observed_via: 'Same-day report says 16期’s research-student theater show opened at AKB48 Theater with all 19 cohort members performing 16 songs and no senior members. Its named anecdotes are public performance/reporting, not private personality claims; this is a completed event report but not proof any player could win a ticket or attended.', content_sensitivity: 'public_research_student_theater_stage', rights_status: 'Metadata and paraphrase only; no photos, lyrics or full article copied.', claims: [claimIds[7]] },
];

const claimRows = [
  { id: claimIds[0], claim: 'AKB48官方於2016-12-01公布劇場11周年特別公演預定12月8日18:30舉行，列有正式出演者及16期研究生「初お披露目」。官方票價為一般男性¥3,100、一般女性與小學生至高中生¥2,100、未就學兒童免費；除售票抽選外，符合條件的申請失敗者可再抽選ロビーモニター觀覽。公告只證明預定安排和申請路線，不證明誰抽中、到場或當晚完成。', source_ids: [sourceIds[0]], event_date: '2016-12-01/2016-12-08', known_since: '2016-12-01', date_precision: 'dated official notice and scheduled event', verification_status: 'official_schedule_and_ticket_terms_verified; event_completion_crosschecked_separately', scope: 'Do not infer event completion, lottery outcomes, crowd size or individual access from a schedule.' },
  { id: claimIds[1], claim: 'ORICON於2016-12-08當晚報道劇場11周年公演已舉行，並首次公開19名16期研究生；記事提到她們登場演唱「会いたかった」、田口愛佳擔任「渚のCHERRY」一段的中央位置，並回顧8月招募及10月最終甄選。這是同期報道而非全場錄影；記事另記的候補年齡與流程屬記者報道口徑。', source_ids: [sourceIds[1]], event_date: '2016-12-08', known_since: '2016-12-08', date_precision: 'same-day report', verification_status: 'contemporaneous_ORICON_completed_event_report', scope: 'This supports a public cohort reveal and reported stage moments; it does not establish any player saw them.' },
  { id: claimIds[2], claim: 'AKB48官方2016-12-10公告稱周年活動攝下105名集合照，並獨立列出「16期生19人集合」及完整19個姓名，紀念生写真預定12月11日開始發售，單張L尺寸¥300。此為可核的官方命名入團快照：19人是當時首次公開的16期最終選出名單；它不等於每人正式簽約日或完整在籍邊界。18人可對應現有canonical identity，稲垣香織仍保留既存source-discovered候選，不因本批按名合併。', source_ids: [sourceIds[2], sourceIds[1]], event_date: '2016-12-10', known_since: '2016-12-10', date_precision: 'official dated cohort photo notice cross-checked with same-day debut report', verification_status: 'official_complete_named_2016_cohort_snapshot; one identity crosswalk unresolved', scope: 'The 19-member count is bounded to the public 16期 intake snapshot; do not infer formal joining dates or full service intervals.' },
  { id: claimIds[3], claim: 'DMM於2016-12-07宣布預定在12月8日18:30直播11周年公演，單場¥540；一般回看預定當日23:00開始、手機／PC串流24:00開始，最長可看七日，販售期30日；¥1,080高畫質回看則預定12月15日開放。這是一條付費數碼接觸路線的公告，不是as-run證明，也不代表玩家曾購買或觀看。', source_ids: [sourceIds[3]], event_date: '2016-12-07/2016-12-15', known_since: '2016-12-07', date_precision: 'dated provider schedule and price notice', verification_status: 'provider_announced_access_terms; delivery_completion_and_player_viewing_unknown', scope: 'Model timing, item price, subscription alternative, short replay window and ordinary non-viewing as different possibilities.' },
  { id: claimIds[4], claim: 'AKB48官方2016-10-07公告讓通過二次審查的16期受験生以編號在SHOWROOM個人配信，活動期為10月8日09:00至10月13日21:59；部分人不露臉。官方明言配信內容、點數及排名只作審查參考、不直接決定合否，而且不是所有受験生均參加。當時觀眾面對的是匿名候選編號，不能在無來源映射下將某個編號追認成後來的成員。', source_ids: [sourceIds[4]], event_date: '2016-10-07/2016-10-13', known_since: '2016-10-07', date_precision: 'official dated platform activity announcement', verification_status: 'direct_official_audition_streaming_rules', scope: 'Player may watch, leave a comment, give no gift, miss the window or skip; no automatic candidate-to-member identity mapping.' },
  { id: claimIds[5], claim: 'AKB48官方2016-10-13預告16期研究生可參加《ハイテンション》劇場盤大握手會與春祭り；列出2016-12-18大阪、12-24幕張、2017-01-07／08幕張、02-04橫濱及03-12名刺お渡し會的預定時段，並自當日第六次受付受理附參加券CD的抽選購買申請。官方註明最終人數若變化可能分多條lane。來源證明申請計劃與地點，不證明各場如期完成、全員列席或玩家參加。', source_ids: [sourceIds[5]], event_date: '2016-10-13/2017-03-12', known_since: '2016-10-13', date_precision: 'official advance schedule and ticketed-purchase notice', verification_status: 'announced_schedule_only; individual completed attendance_unknown', scope: 'Use geography, product application, work leave, travel and age/family constraints as possible access gates; retain no purchase and no encounter.' },
  { id: claimIds[6], claim: 'ORICON報道2017-01-18在東京ドームシティホール舉行16期首次單獨演唱會；19人中18人演出，野口菜々美因學業休演。演唱會約兩個半小時、25曲，曲序重現2006年Team A／Team K初次單獨演唱會；最後以16期研究生版「RIVER」收束。此為有日期的共同團體舞台題材，不把媒體形容的觀眾反應推成所有人的感受。', source_ids: [sourceIds[6]], event_date: '2017-01-18', known_since: '2017-01-18', date_precision: 'next-day contemporaneous report of completed performance', verification_status: 'ORICON_completed_event_report; 18_of_19_and_school_absence_explicit', scope: 'Do not infer the absent member attended or use school absence as a negative personal trait.' },
  { id: claimIds[7], claim: '日刊スポーツ於2017-02-11報道16期研究生劇場公演初日已舉行，19名同期生全員出演、沒有前輩，演出16首歌曲。記事記錄自我介紹、技巧及成員公開談及舞台準備的片段。這是單場媒體報道，不是全部成員長期性格，也不能證明玩家抽中或進場。', source_ids: [sourceIds[7]], event_date: '2017-02-11', known_since: '2017-02-11', date_precision: 'same-day report of first completed theater performance', verification_status: 'contemporaneous_report_confirms_19_member_stage_debut', scope: 'Theater familiarity can grow through repeat shows, but this source supports one group first-day event only.' },
  { id: claimIds[8], claim: '關於16期首次周年公演是否演唱「会いたかった」，現有同期報道互相矛盾：ORICON 2016-12-08稱她們當晚演唱此曲；同一媒體2017-01-19則引述田口愛佳稱這首曲原定在11周年公演演出、但因準備不足最後沒有演出。現有來源未能調和兩種說法，可能涉及記者記述或不同段落，須待官方setlist、完整影像或更清楚的一手說明；本批不把它寫成確定的失敗／刪曲／淚點事件。', source_ids: [sourceIds[1], sourceIds[6]], event_date: '2016-12-08/2017-01-19', known_since: '2017-01-19', date_precision: 'cross-source contradiction; no resolved as-run record located', verification_status: 'source_conflict_pending_primary_setlist_or_full_recording', scope: 'Do not assign a player emotion, setback or recovery branch from the disputed account.' },
];

const eventRows = [
  { id: eventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-10-07/2016-10-13', known_since: '2016-10-07', kind: 'numbered_candidate_audition_livestream_window', title: '正式亮相前：受験生先以編號進行個人直播', source_ids: [sourceIds[4]], claim_ids: [claimIds[4]], verification_status: 'Official source verifies the streaming window, anonymity options, non-final screening role and that not all candidates joined; no later identity mapping is established.', actual_attendance: 'Candidate streams were announced; actual per-candidate streams, viewers, comments and gifts are not reconstructed.', playability: 'research_only; a connected viewer might watch an entry number, leave a free comment, give nothing, or miss/skip the window. A gift is neither friendship nor guaranteed influence on selection. Candidate IDs remain anonymous and are never mapped to later members without evidence.', audition_access: { window: ['2016-10-08T09:00+09:00','2016-10-13T21:59+09:00'], participants: 'some second-stage candidates; not all', display_identity: 'entry number; some no-face streams', evaluation: 'content, points and rank are references only and do not directly determine pass/fail' }, related_event_ids: [eventIds[1], eventIds[2]] },
  { id: eventIds[1], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-10-13/2017-03-12', known_since: '2016-10-13', kind: 'new_cohort_handshake_and_name_card_schedule', title: '正式亮相前已公布的握手與名刺活動路線', source_ids: [sourceIds[5]], claim_ids: [claimIds[5]], verification_status: 'Official multi-city schedule and purchase application route; activities are announced, not independently verified as completed.', actual_attendance: 'No schedule item is converted to completed event or individual attendance in this record.', playability: 'research_only; Osaka and Tokyo-area dates create different travel distances; paid CD application, time off, school, family travel and ticket timing may open or close a route. The player may buy nothing, wait, miss the window or never attend. No runtime implementation.', schedule: [{ date: '2016-12-18', venue: 'インテックス大阪', access: '16期全員握手会予定; product-purchase application' },{ date: '2016-12-24', venue: '幕張メッセ', access: '16期全員握手会予定; product-purchase application' },{ date: '2017-01-07/2017-01-08', venue: '幕張メッセ', access: '16期全員握手会予定; product-purchase application' },{ date: '2017-02-04', venue: 'パシフィコ横浜', access: '16期全員握手会予定; product-purchase application' },{ date: '2017-03-12', venue: 'パシフィコ横浜', access: 'AKB48グループ春祭り・名刺お渡し会予定' }], lane_split_if_cohort_count_changes: true, related_event_ids: [eventIds[3], eventIds[5], eventIds[6]] },
  { id: eventIds[2], generation: 0, member_ids: [], member_names_ja: names, event_date: '2016-12-01', known_since: '2016-12-01', kind: 'theater_anniversary_showcase_advance_notice', title: '劇場11周年：公告中的新期生初披露與觀覽抽選', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], verification_status: 'Official event notice, cast section, ticket terms and future 16期 reveal are directly documented; event completion is linked separately.', actual_attendance: 'Schedule and application procedure only; no player application, winning or attendance.', playability: 'research_only; an AKB-aware local player may try the evening theater lottery or second monitor-view lottery if eligible and available; students have a listed ¥2,100 rate. A person at work, outside Tokyo or unable to apply may watch a paid digital archive later or skip. No runtime encounter.', access: { scheduled_at: '2016-12-08T18:30+09:00', venue: 'AKB48劇場', announced_prices_jpy: { general_male: 3100, general_female: 2100, elementary_to_high_school: 2100, preschool: 0 }, lobby_monitor: 'separate lottery among listed application classes after theater/cancellation-wait results', ticket_outcome_known: false }, related_event_ids: [eventIds[3], eventIds[4]] },
  { id: eventIds[3], generation: 16, member_ids: toIds(names.filter((n) => n !== '稲垣香織')), member_names_ja: names, event_date: '2016-12-08', known_since: '2016-12-08', kind: 'completed_16th_generation_first_public_reveal_at_anniversary', title: '第16期生亮相：第一次在周年公演與觀眾見面', source_ids: [sourceIds[1], sourceIds[2]], claim_ids: [claimIds[1], claimIds[2]], verification_status: 'Same-day ORICON report confirms the event and 19 revealed members; official dated photo notice names the complete 19-person cohort. One source-discovered name remains identity-unresolved in the canonical person table.', actual_attendance: 'The show is reported as completed, with a named cohort introduction; no player attendance, ticket, stream or fan mood is inferred.', playability: 'research_only; possible first contacts include a theater application, the separately announced DMM live/archive, a photo/entertainment report, a friend recap or no discovery. The member may follow the whole cohort, notice one public song position, defer choosing a favorite, or remain a casual viewer. The disputed 会いたかった account is not a scripted setback. No member-to-player conversation is invented.', performance_facts: { announced_cohort_size: 19, named_roster_source: sourceIds[2], opening_song_reported_by_oricon: '会いたかった', one_named_role: '田口愛佳 was reported in the central position for 渚のCHERRY', complete_event_setlist_known: false, source_conflict_claim_id: claimIds[8] }, related_event_ids: [eventIds[2], eventIds[4], eventIds[5], eventIds[6]] },
  { id: eventIds[4], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-07/2016-12-15', known_since: '2016-12-07', kind: 'paid_live_archive_and_high_quality_replay_schedule', title: '現場趕不及，仍可付費直播或在短期內補看', source_ids: [sourceIds[3]], claim_ids: [claimIds[3]], verification_status: 'Provider directly published price, scheduled times, seven-day watch-after-purchase and 30-day sales window; as-run availability and player use are unknown.', actual_attendance: 'Provider access announcement only; no evidence of a particular user stream or purchase.', playability: 'research_only; the single-event ¥540 option, monthly service, late-night replay, seven-day viewing duration and later ¥1,080 high-quality archive offer different budget, device, sleep and work-shift tradeoffs. Free recap, no purchase and no watch remain valid. No runtime implementation.', access: { live_start: '2016-12-08T18:30+09:00', live_single_event_price_jpy: 540, archive_start: '2016-12-08T23:00+09:00', mobile_pc_stream_start: '2016-12-09T00:00+09:00', maximum_watch_after_purchase_days: 7, sales_window_days: 30, high_quality_archive_price_jpy: 1080, high_quality_archive_start: '2016-12-15T12:00+09:00', as_run_verified: false }, related_event_ids: [eventIds[3]] },
  { id: eventIds[5], generation: 16, member_ids: toIds(concertNames.filter((n) => n !== '稲垣香織')), member_names_ja: concertNames, event_date: '2017-01-18', known_since: '2017-01-18', kind: 'completed_first_standalone_generation_concert', title: '一個月後：第一次單獨演唱會把舊時代setlist交給16期', source_ids: [sourceIds[6], sourceIds[2]], claim_ids: [claimIds[6], claimIds[8]], verification_status: 'Next-day ORICON report confirms venue, 18 of 19 performers, school-related absence and setlist facts; official cohort list supplies the 19-name crosswalk. 会いたかった detail remains disputed across reports.', actual_attendance: 'Completed concert and its 18-performer scope are reported. No individual fan attendance, ticket purchase or personal reaction is inferred.', playability: 'research_only; the player can discover the new cohort through their own show, a clip or later setlist history; 2006-origin songs can resonate differently for an old fan than for a newly arrived fan. A student’s absence for school is a scheduling fact, not an emotional or talent judgment. Ticket access, exact price and local viewing route remain unknown here.', performance_facts: { venue: 'TOKYO DOME CITY HALL', performers_reported: 18, cohort_size: 19, absent_member: '野口菜々美', reported_absence_reason: '學業', duration_hours_approx: 2.5, songs_reported: 25, source_recreation: '2006年 Team A／Team K first solo concert setlist', final_song: 'RIVER', exact_ticket_price_known: false, source_conflict_claim_id: claimIds[8] }, related_event_ids: [eventIds[3], eventIds[6]] },
  { id: eventIds[6], generation: 16, member_ids: toIds(names.filter((n) => n !== '稲垣香織')), member_names_ja: names, event_date: '2017-02-11', known_since: '2017-02-11', kind: 'completed_first_16th_generation_research_student_theater_stage', title: '再回到秋葉原劇場：19名研究生的公演初日', source_ids: [sourceIds[7], sourceIds[2]], claim_ids: [claimIds[7]], verification_status: 'Same-day report confirms all 19 16期 research students performed 16 songs on the first day, with no senior members; official 19-name roster corroborates cohort crosswalk.', actual_attendance: 'A completed theater performance is reported; admission results and individual player presence are unknown.', playability: 'research_only; a theater-first fan may see this as the moment the newcomers move from anniversary guests to a recurring stage cohort; another player might discover them through the later solo concert or ignore them. Repeat ticket success, member popularity and private interactions are not assumed.', performance_facts: { venue: 'AKB48劇場', cohort_size: 19, performers_reported: 19, senior_members: 0, songs_reported: 16, show_stage: '研究生公演初日' }, related_event_ids: [eventIds[3], eventIds[5]] },
];

const groupSourceByTopic = new Map([
  [memberTopics.reveal, [sourceIds[1], sourceIds[2]]],
  [memberTopics.concert, [sourceIds[6], sourceIds[2]]],
  [memberTopics.theater, [sourceIds[7], sourceIds[2]]],
]);
const memberRows = [];
for (const person of revealPeople) memberRows.push({
  id: `akb15-member-h426-16th-reveal-20161208-${person.id.replace(':','-')}`, generation: 16, cohort: '16期', member_id: person.id, member_name_ja: person.name_ja,
  event_date: '2016-12-08', announcement_date: '2016-12-01', known_since: '2016-12-08', kind: 'cohort_first_public_reveal_in_anniversary_show',
  topic_group: memberTopics.reveal, related_event_id: eventIds[3], related_event_ids: [eventIds[2], eventIds[3], eventIds[4]], source_ids: groupSourceByTopic.get(memberTopics.reveal), claim_ids: [claimIds[1], claimIds[2]],
  verification_status: 'One shared named 16期 public-introduction topic; 19-person cohort and names are source-backed, but individual live staging beyond the reported group reveal is not expanded into invented personal scenes.',
  content_sensitivity: 'public_named_cohort_introduction', member_year_counted: true,
  member_year_count_reason: 'The same-day report and dated official cohort photo notice support this named member as part of the 16期 group first reveal on 2016-12-08; one dated public presence only, not formal accession or continuous service.',
  participation_role: '16期研究生19人首次公開亮相之一；共享團體題材', research_target_tier: 'shared_group_work_topic_non_mandatory',
  playability: 'research_only; encounter may be direct, streamed, reported later, deferred, ignored or absent; no player attendance or personal reaction inferred.',
  date_precision: 'one dated public cohort reveal; no formal membership boundary inferred', scope_note: 'The complete announced 19-name cohort is preserved in the official scope record; 稲垣香織 remains a candidate, not a newly created canonical identity.'
});
for (const person of concertPeople) memberRows.push({
  id: `akb15-member-h426-16th-concert-20170118-${person.id.replace(':','-')}`, generation: 16, cohort: '16期', member_id: person.id, member_name_ja: person.name_ja,
  event_date: '2017-01-18', announcement_date: null, known_since: '2017-01-18', kind: 'cohort_first_standalone_concert_shared_performance',
  topic_group: memberTopics.concert, related_event_id: eventIds[5], related_event_ids: [eventIds[3], eventIds[5], eventIds[6]], source_ids: groupSourceByTopic.get(memberTopics.concert), claim_ids: [claimIds[6], claimIds[8]],
  verification_status: 'One dated shared 16期 concert topic, based on ORICON’s report of 18 of 19 performers and the official cohort name list; no individual choreography or private reaction is inferred.',
  content_sensitivity: 'public_cohort_concert_performance', member_year_counted: true,
  member_year_count_reason: 'The contemporaneous report documents the member as within the performed group of 18, excluding only 野口菜々美, from the named 19-person cohort; one date only, not continuous service.',
  participation_role: '16期初單獨演唱會演出團體成員；共享舞台題材', research_target_tier: 'shared_group_work_topic_non_mandatory',
  playability: 'research_only; a player may see a live show, later recap or setlist reference, attend a different AKB event, or have no encounter. Member-specific details are not assigned without evidence.',
  date_precision: 'one reported concert date; no formal membership boundary inferred', scope_note: '野口菜々美 is explicitly reported absent for school; 稲垣香織 remains an unresolved identity candidate and is not counted here as a canonical person.'
});
for (const person of theaterPeople) memberRows.push({
  id: `akb15-member-h426-16th-theater-20170211-${person.id.replace(':','-')}`, generation: 16, cohort: '16期', member_id: person.id, member_name_ja: person.name_ja,
  event_date: '2017-02-11', announcement_date: null, known_since: '2017-02-11', kind: 'first_research_student_theater_stage_shared_performance',
  topic_group: memberTopics.theater, related_event_id: eventIds[6], related_event_ids: [eventIds[3], eventIds[5], eventIds[6]], source_ids: groupSourceByTopic.get(memberTopics.theater), claim_ids: [claimIds[7]],
  verification_status: 'Same-day report says the 16期 group of 19 performed the first research-student stage together; this is one shared group topic, not a set of forced individual highlights.',
  content_sensitivity: 'public_research_student_theater_stage', member_year_counted: true,
  member_year_count_reason: 'Same-day report explicitly identifies the completed 16期 first-day theater performance and all 19 members; one date only, no formal join date or continuous interval inferred.',
  participation_role: '16期研究生公演初日的同期演出者之一；共享團體題材', research_target_tier: 'shared_group_work_topic_non_mandatory',
  playability: 'research_only; this can be an entry point for a local theater fan or a later discovery through reports, without forcing a player to attend or follow every member.',
  date_precision: 'one reported theater-stage date; no formal membership boundary inferred', scope_note: 'Official named list supports the cohort crosswalk; 稲垣香織 remains an unresolved candidate and no new person identity is created.'
});

requireValue(memberRows.length === 53 && new Set(memberRows.map((x) => x.member_id)).size === 18
  && memberRows.filter((x) => x.topic_group === memberTopics.reveal).length === 18
  && memberRows.filter((x) => x.topic_group === memberTopics.concert).length === 17
  && memberRows.filter((x) => x.topic_group === memberTopics.theater).length === 18,
  'H426 member slices must remain 18 resolved members at reveal, 17 in the reported 18-person concert, and 18 in the 19-person theater group.');

const dateFacts = memberRows.map((row) => ({ member_id: row.member_id, cohort_label: row.cohort, cohort_path_labels: [row.cohort], fact_type: 'date_specific_public_activity_presence', date_value: row.event_date, date_precision: 'day', source_ids: row.source_ids,
  status: 'Dated same-day/contemporaneous public group report plus official cohort-name crosswalk support one activity date; no formal enrollment or continuous service boundary inferred.',
  interpretation: `Supports one ${row.event_date.slice(0,4)} shared public-work topic only; not a formal join/departure date, player attendance, private interaction or year-round membership.` }));
memberEvents.push(...memberRows);
for (const row of memberRows) {
  const person = byId.get(row.member_id);
  person.source_ids = unique(person.source_ids ?? [], ...row.source_ids);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), Number(row.event_date.slice(0,4))])].sort((a,b) => a-b);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((x) => x.activity_presence_at === row.event_date && x.source_ids?.includes(row.source_ids[0]))) person.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: row.event_date, interval_type: 'date-specific public activity presence in a shared 16期 group event; not a continuous membership span',
    source_ids: row.source_ids, verification_status: 'Direct contemporaneous event report and official named cohort snapshot support one dated public group activity.',
    scope: 'One public activity date only; no formal join/departure date, continuous interval or player participation inferred.',
  });
}
roster.date_evidence.push(...dateFacts);
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += dateFacts.length;

const scopeId = 'akb16-2016-final-selection-named-intake-19';
const scopeRows = names.map((name) => ({ name_ja: name, canonical_member_id: peopleByName.get(name)?.id ?? null, candidate_id: name === '稲垣香織' ? unresolved.id : null }));
const rosterScope = { id: scopeId, cohort_label: '16期', scope_type: 'contemporaneous_final_selection_count_crossed_with_official_complete_named_photo_list', scope_date: '2016-12-08',
  official_announced_member_count: 19, scoped_roster_member_count: 19,
  count_status: 'ORICON same-day report says 19 final selections were unveiled; official 2016-12-10 16期 group-photo notice names the full 19-person list.',
  official_complete_name_list_available_to_this_review: true, name_list_capture_status: 'direct_official_2016-12-10_notice_enumerates_all_19_names; crosschecked against ORICON 2016-12-08 report',
  canonical_member_id_crosswalk_status: '18 names map to existing canonical identities; 稲垣香織 remains the existing source-discovered candidate; no identity record created or merged by name alone',
  canonical_member_ids: people.map((x) => x.id), member_name_rows: scopeRows, source_ids: [sourceIds[1], sourceIds[2]], claim_ids: [claimIds[1], claimIds[2]],
  scope_note: 'This verifies the named public intake snapshot of 19 at 2016 final selection/reveal. It does not establish formal accession dates, continuous member intervals, later administrative record changes, or full member-year denominator.',
  full_historical_cohort_denominator: null };
roster.cohort_roster_scope_count_evidence.push(rosterScope);
scopeEvidence.scopes.push(rosterScope);
scopeEvidence.updated_at = '2026-11-17';
roster.counts.roster_scope_count_records = roster.cohort_roster_scope_count_evidence.length;
roster.counts.cohort_paths_with_scoped_count_evidence = new Set(roster.cohort_roster_scope_count_evidence.map((x) => x.cohort_label)).size;
roster.counts.scopes_with_complete_named_list = roster.cohort_roster_scope_count_evidence.filter((x) => x.official_complete_name_list_available_to_this_review === true).length;
cohort.roster_evidence_status = '2016 final-selection and public-reveal snapshot verified: 19 named; 18 canonical identities plus one unresolved candidate; full membership-year denominator still unknown';
cohort.roster_source_ids = [sourceIds[1], sourceIds[2]];
cohort.scoped_roster_count_evidence = [scopeId];
cohort.roster_source_scope = 'Official dated photo notice lists all 19 members of the public 16期 cohort snapshot; one name remains identity-unresolved.';
cohort.roster_denominator_status = 'verified_scoped_2016_named_intake_19; not a continuous membership interval or complete member-year denominator';
cohort.date_specific_presence_fact_count += dateFacts.length;
rosterReviews.push({ generation: 16, cohort_label: '16期', review_status: 'verified_scoped_2016_intake_snapshot; lifecycle_boundaries_partial', source_ids: [sourceIds[1], sourceIds[2]], summary: 'ORICON’s 2016-12-08 report says 19 final selections were unveiled; the official 2016-12-10 anniversary-photo notice publishes all 19 names. Eighteen crosswalk to current canonical identities; 稲垣香織 remains an existing unresolved candidate. This verifies the initial named cohort snapshot only, not formal join/departure dates or complete lifetime membership intervals.', official_scoped_count_evidence: scopeId, completed_cohort_name_list: names, complete_lifetime_membership_denominator: null, canonical_identity_records_added: 0 });

const sourceRowsById = new Map(sourceRows.map((x) => [x.id, x]));
const claimRowsById = new Map(claimRows.map((x) => [x.id, x]));
const matrixRow = { id: 'H426', subject: '16期生從匿名SHOWROOM受験生到周年亮相、單獨演唱會與劇場公演初日', year_range: '2016-10-07 to 2017-02-11', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Official and contemporaneous sources support the anonymous candidate streaming rules, multi-city handshake schedule, 19-person public-intake snapshot, anniversary reveal, DMM paid replay terms, 2017 solo concert and first research-student theater performance. A later ORICON statement conflicts with its own same-day 2016 report about whether 「会いたかった」 was performed; the conflict is explicit and not scripted as fact.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep candidate-number audition streams distinct from named 16期 membership; screening points are references, not direct pass/fail. Keep advance handshake dates, theater ticket and monitor lotteries, DMM paid live/archive, the 2016 completed reveal, the Jan 2017 concert (18 of 19; one school absence), and the Feb 2017 19-member research-student stage as separate states. Crosswalk the official 19-name snapshot to 18 existing canonical identities plus one unresolved candidate; create no new identity. Shared member topics count once per member-year; allow first contact at any date, no-cost/free recaps, deferral, casual following, refusal or no encounter. Do not turn the unresolved 「会いたかった」 conflict into a guaranteed cancellation, failure or emotional payoff. No player ticket, purchase, attendance, comment, gift or viewing; research-only, no runtime/save/replay change.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id), ...memberRows.map((x) => akb + 'member-events.json#' + x.id), `${chronology}member-roster-register.json#${scopeId}`, `${chronology}cohort-roster-scope-evidence.json#${scopeId}`],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: '53 dated shared-work rows: 18 resolved members for the 2016 reveal, 17 for the Jan 2017 concert, and 18 for the Feb theater-stage debut. These create 36 source-supported member-years; no continuous interval or individual 16期 highlight is inferred. One unresolved name is carried only in the complete named roster scope.' };
matrix.rows.push(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
const report = `# H426｜16期生公開入口：編號直播、周年亮相、單獨演唱會與劇場初日

研究日期：2026-11-17。範圍：2016-10-07 至 2017-02-11。狀態：research-only；未接入 runtime，未更動存檔／replay／凍結 v0.11。

## 查證時間線

| 日期 | 已有證據 | 可做的玩家路線 | 目前未知 |
|---|---|---|---|
| 2016-10-07 至 10-13 | 官方准許部分二次審查通過者用編號在 SHOWROOM 個人直播，有人不露臉；點數與排名只作審查參考，不直接決定合否，亦非所有人參與。 | 看一段、留言、不送禮、之後再看或不理會。仍是匿名候選編號，不倒推成員身份。 | 個別直播完成狀況、觀看者、留言、贈禮、編號與後來成員的對照。 |
| 2016-10-13 起 | 官方已預告16期參加《ハイテンション》劇場盤握手會與春祭り，列大阪、幕張、橫濱等預定日期及附參加券CD抽選購買路線；分lane可能按最終人數調整。 | 依居住地比較交通、CD申請成本、學校／工作與假期；不購買、錯過或等回顧都可成立。 | 各預告場次是否全數完成、最終lane／個人出席、玩家購買或到場。 |
| 2016-12-01 至 12-08 | AKB官方預告11周年公演及劇場／ロビーモニター兩類抽選；ORICON當晚確認19名16期研究生亮相。 | 劇場抽選、monitor再抽選、下班後數碼觀看、只看新聞、延後認識或略過。中學生票價在官方公告中有列，但資格與地理仍要合乎原規則。 | 個人抽選結果、完整as-run setlist、玩家當晚作息及實際觀覽。 |
| 2016-12-07 至 12-15 | DMM預告單場¥540直播與短期回看；高畫質回看另有¥1,080及較後開放時間。 | 直播、深夜回看、七日內補看、看免費報道／朋友簡述、完全不買。 | 公告所列配送的as-run確認、使用者是否買／看、各地網絡與裝置可用性。 |
| 2016-12-10／11起售 | AKB官方公告列出16期19人合照及完整日文名單，並預告生写真12月11日起售。 | 對新飯而言，可由一期一期認人；可先觀望，不必立刻選推或買生写真。 | 個人實際購買、店舖庫存與各地可得性。 |
| 2017-01-18 | ORICON報道16期首次單獨演唱會於東京ドームシティホール完成；19人中18人登台，野口菜々美因學業休演，25曲重現2006年Team A／K初次單獨演唱會setlist。 | 老飯可能聽見早期曲目的代際回聲；新飯可以從新成員的舞台開始。直接到場、看報道、等影像或沒有遇到均可。 | 本批未核票價、個別票務結果、每個人的細節舞台角色或玩家觀看。 |
| 2017-02-11 | 日刊スポーツ報道研究生劇場公演初日由19名同期生出演、沒有前輩、共16曲。 | 劇場型粉絲可以此作為持續接觸入口；其他玩家可保持偶爾關注。 | 玩家中選／入場，以及後續每場的cast和完成情況。 |

## 成員名冊與人年

官方2016-12-10公告列出的16期名單：${names.join('、')}。ORICON同期報道稱19名最終選出者當晚首次公開；兩者對照後，18個姓名連到既有canonical身份，稲垣香織保留已存在的source-discovered候選，沒有因姓名相同而建新identity。這核實的是一個有日期的完整19人公開名單快照，不是簽約日、加入生效日或每人的連續在籍區間。

本批新增53筆具名共享活動候選：2016周年亮相18人；2017-01-18單獨演唱會17個已解析成員（報道列出18位出演者，其中一位身份未解析；野口菜々美明確休演）；2017-02-11研究生公演初日18個已解析成員（19位同期生全員出演，其中一位身份未解析）。因此加入36個來源支持的日期presence人年：18人×2016、18人×2017。完整成員人年母數仍未知；沒有補造加入／離隊日期。所有人按共享團體工作計題材，不強行為每人發明獨立名場面。

## 一項不能被寫成固定劇情的衝突

ORICON在2016-12-08的同期報道說16期亮相時演唱「会いたかった」。同一媒體2017-01-19刊載田口愛佳回顧，則說周年公演原定安排該曲、但因準備不足而沒演出。沒有找到能判定是哪個說法或段落有誤的官方setlist／完整影像。本批把兩者記作待解來源衝突；不把「被刪曲、練習失敗、後來補回」當作已證實經歷或玩家必經情緒。

## 可以形成的非線性玩家回憶（設計草稿，未接runtime）

1. **仍是編號的新人直播：** 玩家先看到匿名受験生片段，只聽她說一個編號；可免費留言、只看不留言、送禮／不送禮，或完全錯過。即使後來知道16期的19個姓名，也不把某位現役成員配回舊編號。
2. **平日夜的劇場抽選：** 東京附近、學生、輪班或遠方生活會改變能否申請與抵達；未抽中者可再申請ロビーモニター，遠方者可比較DMM費用和深夜回看。每條路都容許拒絕及不成行。
3. **先認識一個名字，再慢慢認同期：** 觀眾可能因田口愛佳的公開舞台位置，因「會いたかった」這項有爭議的報道，因周年照片，或因2017年單獨演唱會第一次接觸16期；也可以完全沒選出推し。
4. **老歌落到新一代手上：** 2017年單獨演唱會重現2006年首場concert的曲序；老飯可能把它當作團體歷史的回聲，新飯則可能只覺得是一次新人的現場。情緒由玩家既有記憶決定，不把「感動」寫成每人必選。
5. **大舞台之後回劇場：** 一月TDC單獨演唱會和二月研究生劇場公演是不同場合、不同接觸門檻。玩家可只追一場、長期追劇場、等影像、轉推其他世代、暫停或回來；購買量不換算成成員私人好感。

## 本批驗收及剩餘缺口

- 新增8來源、9主張、7群體記錄、53共享成員工作候選、53日期presence；18個canonical成員的新2016／2017人年共36列。未新增canonical身份。
- 新增16期有來源支持的2016公開名單快照19人；其中18個canonical ID + 1個未解候選。這不改完整人年分母（unknown）。
- 日期、上台與公告分層：SHOWROOM和握手會只建官方公告規則；三場公演由同期報道支持完成。DMM為預告時刻／價格，as-run仍未知。
- 「会いたかった」說法衝突保留；正式setlist、完整劇場影像、握手會各日期完成資料、玩家個人接觸均未核。
- Matrix H426 為 runtime gap；研究檢查不等於可玩或實玩。下次仍先避開重複題材並按統一成員表追溯既有年份。

## Sources

1. [AKB48官方11周年出演名單／票務公告](https://www.akb48.co.jp/news/detailpage/9284637)
2. [ORICON 2016-12-08 16期19人お披露目](https://www.oricon.co.jp/news/2082710/full/)
3. [AKB48官方11周年生写真及16期19人完整姓名](https://www.akb48.co.jp/news/detailpage/9477124)
4. [DMM.com 11周年公演直播／回看公告](https://prtimes.jp/main/html/rd/p/000001652.000002581.html)
5. [AKB48官方16期SHOWROOM受験生部門規則](https://www.akb48.co.jp/news/detailpage/8093656)
6. [AKB48官方16期握手會與春祭り預告](https://www.akb48.co.jp/news/detailpage/8223346)
7. [ORICON 2017-01-18 16期首次單獨演唱會報道](https://www.oricon.co.jp/news/2084669/full/)
8. [日刊スポーツ 2017-02-11 研究生公演初日報道](https://www.nikkansports.com/entertainment/akb48/news/1777707.html?mode=all)
`;

const filesToBackup = [...new Set([...Object.values(p), 'scripts/build-member-year-coverage.mjs', chronology + 'member-year-coverage.json', 'output/r15/research-validation.json'])];
mkdirSync(resolve(root, backup), { recursive: false });
for (const f of filesToBackup) if (existsSync(resolve(root, f))) copyFileSync(resolve(root, f), resolve(root, backup, f.replaceAll('/', '__')));

putJson(p.sources, [...sources, ...sourceRows]);
putJson(p.claims, [...claims, ...claimRows]);
putJson(p.events, [...events, ...eventRows]);
putJson(p.members, memberEvents);
putJson(p.staged, staged);
putJson(p.roster, roster);
putJson(p.scopeEvidence, scopeEvidence);
putJson(p.rosterReviews, rosterReviews);
putJson(p.matrix, matrix);
put(p.report, report);

let validator = read(p.validator);
requireValue(!validator.includes("check('H426 verifies the 16th generation"), 'H426 validator check already exists.');
validator = validator.replaceAll(",'H425']", ",'H425','H426']");
validator = validator.replaceAll(",'H425'].includes", ",'H425','H426'].includes");
validator = validator.replace("historyMatrix.counts.rows===413&&historyMatrix.counts.checks===412&&historyMatrix.counts.gap===395&&sources.length===1708&&claims.length===1738&&groupEvents.length===1286&&memberEvents.length===4455&&coverage.counts.source_member_event_candidate_rows===4455&&coverage.counts.known_verified_member_year_records===1088&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2920&&researchSummary.latest_research_batch==='H425'", "historyMatrix.counts.rows>=413&&historyMatrix.counts.checks>=412&&historyMatrix.counts.gap>=395&&sources.length>=1708&&claims.length>=1738&&groupEvents.length>=1286&&memberEvents.length>=4455&&coverage.counts.source_member_event_candidate_rows>=4455&&coverage.counts.known_verified_member_year_records>=1088&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2920&&['H425','H426'].includes(researchSummary.latest_research_batch)");
validator = validator.replace(
  'memberRosterRegister.counts.roster_scope_count_records === 10 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 4 && memberRosterRegister.counts.scopes_with_complete_named_list === 4',
  'memberRosterRegister.counts.roster_scope_count_records === 11 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 5 && memberRosterRegister.counts.scopes_with_complete_named_list === 5',
);
requireValue(validator.includes('memberRosterRegister.counts.roster_scope_count_records === 11 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 5 && memberRosterRegister.counts.scopes_with_complete_named_list === 5'), 'H426 must update the global bounded-roster index totals.');
validator = validator.replaceAll('memberRosterRegister.counts.scopes_with_complete_named_list === 4', 'memberRosterRegister.counts.scopes_with_complete_named_list >= 4');
const h426Check = `check('H426 verifies the 16th generation public reveal, entry routes and unresolved source conflict',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)};
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h426-16th-')),row=historyMatrix.rows.find(x=>x.id==='H426'),report=readFileSync(resolve(root,'${p.report}'),'utf8'),facts=memberRosterRegister.date_evidence.filter(x=>x.source_ids.some(id=>ids.includes(id))&&x.cohort_label==='16期'),cohort=memberRosterRegister.cohorts.find(x=>x.cohort_label==='16期'),scope=memberRosterRegister.cohort_roster_scope_count_evidence.find(x=>x.id==='${scopeId}'),scopeMirror=cohortRosterScopeEvidence.scopes.find(x=>x.id==='${scopeId}');
 requireValue(src.length===8&&src.some(x=>x?.url==='https://www.akb48.co.jp/news/detailpage/8093656')&&src.some(x=>x?.url==='https://www.akb48.co.jp/news/detailpage/9477124')&&src.some(x=>x?.url==='https://www.nikkansports.com/entertainment/akb48/news/1777707.html?mode=all'),'H426 must retain directly retrieved official audition/cohort notices and contemporaneous follow-up reports.');
 requireValue(cls.length===9&&cls[4]?.claim.includes('不直接決定合否')&&cls[8]?.verification_status.includes('source_conflict_pending_primary'),'H426 must separate anonymous audition rules from the unresolved song report conflict.');
 requireValue(ev.length===7&&ev.every(x=>x?.playability?.includes('research_only'))&&ev[0]?.audition_access?.participants.includes('not all')&&ev[1]?.schedule?.length===5&&ev[3]?.performance_facts?.announced_cohort_size===19&&ev[5]?.performance_facts?.performers_reported===18&&ev[6]?.performance_facts?.performers_reported===19,'H426 events must keep planned routes, completed performances and cohort counts separate.');
 requireValue(rows.length===53&&new Set(rows.map(x=>x.member_id)).size===18&&new Set(rows.map(x=>x.topic_group)).size===3&&rows.filter(x=>x.event_date==='2016-12-08').length===18&&rows.filter(x=>x.event_date==='2017-01-18').length===17&&rows.filter(x=>x.event_date==='2017-02-11').length===18&&facts.length===53,'H426 must add 53 shared group-work slices and exact date-presence facts without adding an identity.');
 requireValue(scope?.official_announced_member_count===19&&scope.scoped_roster_member_count===19&&scope.member_name_rows.length===19&&scope.canonical_member_ids.length===18&&scope.member_name_rows.some(x=>x.name_ja==='稲垣香織'&&x.candidate_id==='akb-candidate:16th-inagaki-kaori')&&scopeMirror?.id===scope.id&&cohort?.verified_roster_denominator===null,'H426 must verify the named 19-person intake snapshot in both scope registers while retaining the unresolved identity and unknown denominator.');
 requireValue(memberRosterRegister.counts.roster_scope_count_records===11&&memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence===5&&memberRosterRegister.counts.scopes_with_complete_named_list===5&&cohortRosterScopeEvidence.scopes.length===11,'H426 must add exactly one bounded, fully named roster snapshot without inflating the full denominator.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===414&&historyMatrix.counts.checks===413&&historyMatrix.counts.gap===396&&sources.length===1716&&claims.length===1747&&groupEvents.length===1293&&memberEvents.length===4508&&coverage.counts.source_member_event_candidate_rows===4508&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2973&&researchSummary.latest_research_batch==='H426'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('不能被寫成固定劇情')&&report.includes('未接入 runtime'),'H426 totals, roster evidence, unknown denominator and research-only boundary must reconcile.');
});

`;
validator = replaceOnce(validator, "check('H425 verifies the sixth AKB48", h426Check + "check('H425 verifies the sixth AKB48", 'Cannot insert H426 validator before H425.');
put(p.validator, validator);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const coverage = json(p.coverage);
roster.counts.known_date_presence_member_year_records = coverage.counts.known_verified_member_year_records;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
const rebuilt16 = coverage.cohorts.find((x) => x.cohort_label === '16期');
const roster16 = roster.cohorts.find((x) => x.cohort_label === '16期');
roster16.date_presence_member_year_records = rebuilt16.known_verified_member_year_count;
roster16.date_specific_presence_fact_count = roster.date_evidence.filter((x) => x.cohort_label === '16期' && x.fact_type === 'date_specific_public_activity_presence').length;
putJson(p.roster, roster);

summary.sources = sources.length + sourceRows.length;
summary.claims = claims.length + claimRows.length;
summary.group_event_research_rows = events.length + eventRows.length;
summary.member_event_candidates = memberEvents.length;
summary.source_discovered_member_candidates = discoveries.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = 'H426';
summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = sourceRows.length;
summary.latest_batch_claims_added = claimRows.length;
summary.latest_batch_group_events_added = eventRows.length;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = memberRows.length;
summary.latest_batch_member_event_candidates_added = memberRows.length;
summary.latest_batch_member_years_added = coverage.counts.known_verified_member_year_records - 1088;
summary.latest_batch_new_member_years = summary.latest_batch_member_years_added;
summary.latest_batch_member_years_updated = 0;
summary.latest_batch_member_year_names_updated = '';
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_identities_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_rows_added = dateFacts.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = people.map((x) => x.name_ja).join('、');
summary.latest_batch_completed_member_topics = memberRows.length;
summary.latest_batch_completed_member_topic_names = people.map((x) => x.name_ja).join('、');
summary.latest_batch_topic_counts = { '2016': 18, '2017': 35 };
summary.latest_batch_member_event_candidates_counted = memberRows.length;
summary.latest_batch_topic_counts_by_member = Object.fromEntries(people.map((person) => [person.name_ja, (person.name_ja === '野口菜々美' ? 2 : 3)]));
summary.latest_batch_counts = { sources: sourceRows.length, claims: claimRows.length, group_events_added: eventRows.length, group_events_updated: 0,
  member_event_rows_added: memberRows.length, member_event_candidates_added: memberRows.length, member_event_candidates_updated: 0,
  member_years_added: summary.latest_batch_member_years_added, member_years_updated: 0, identities_added: 0,
  date_presence_facts_added: dateFacts.length, date_evidence_rows_added: dateFacts.length, matrix_rows_added: 1, annual_topic_counts_added: memberRows.length,
  scoped_roster_count_records_added: 1, unresolved_identity_candidates_promoted: 0 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
for (const [key,value] of Object.entries({sources_added:sourceRows.length,claims_added:claimRows.length,group_events_added:eventRows.length,group_events_updated:0,member_event_candidates_added:memberRows.length,member_years_added:summary.latest_batch_member_years_added,identities_added:0,runtime_changed:false,matrix_rows_added:1})) summary[`h426_${key}`]=value;
summary.latest_batch_note = '16期 public path from anonymous audition streams to the 19-name 2016 reveal, planned multi-city handshake access, DMM replay, the first standalone concert and first research-student theater stage. A cross-report 「会いたかった」 conflict remains unresolved; player access and lifetime membership intervals remain unknown.';
summary.latest_batch_source_note = summary.latest_batch_note;
summary.latest_research_batch_note = summary.latest_batch_note;
summary.latest_batch = summary.latest_batch_note;
summary.member_year_coverage.source_member_event_candidate_rows = coverage.counts.source_member_event_candidate_rows;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.latest_batch_scoped_count_records_added = 1;

putJson(p.summary, summary);

const batch = `H426｜16期生從編號受験生直播至2017劇場初日（2026-11-17）：新增8來源／9主張／7群體事件／53筆共享成員題材及53筆日期presence；18個canonical身份取得2016、2017各一筆來源支持的人年（36列），沒有新增identity。官方2016-12-10生写真公告公布16期完整19人名單，18人對上現有canonical ID，稲垣香織保留既存candidate；這是2016公開招募名單快照，不是正式加入日或完整在籍區間。活動軸分開記匿名SHOWROOM受験生規則、握手會公告、周年劇場票／monitor抽選、DMM付費回看、TDC單獨演唱會（18/19，野口菜々美因學業休演）與2017研究生公演初日（19人／16曲）。ORICON兩篇對「会いたかった」周年演出說法衝突，未解前不寫成固定劇情。研究稿：[H426](docs/research/akb-2016-2017-16th-generation-public-entry-h426.md)。`;
let progress = read(p.progress);
progress = replaceOnce(progress, '- [x] H425｜', `- [x] ${batch}\n- [x] H425｜`, 'Cannot find H425 PROGRESS anchor.');
progress = replaceOnce(progress, '驗收器432/432 PASS、0 FAIL', '驗收器432/432 PASS、0 FAIL', 'H425 validation line unexpectedly missing.');
put(p.progress, progress);

let readme = read(p.readme);
readme = replaceOnce(readme, '- [x] H425｜', `- [x] ${batch}\n- [x] H425｜`, 'Cannot find H425 README anchor.');
put(p.readme, readme);
let taskList = read(p.tasks);
taskList = replaceOnce(taskList, '- [x] H425：', `- [x] H426：16期匿名甄選直播、19人官方命名快照、劇場周年、DMM回看、TDC單獨演唱會與研究生公演初日；新增8來源／9主張／7群體事件／53共享成員日期候選／36個新來源支持人年；官方完整名單19人中1個身份仍未解析，會いたかった報道衝突保留；research-only。\n- [x] H425：`, 'Cannot find H425 TASKS anchor.');
put(p.tasks, taskList);
let reportIndex = read(p.reportIndex);
reportIndex = replaceOnce(reportIndex, '- [x] H425｜', `- [x] ${batch}\n- [x] H425｜`, 'Cannot find H425 RESEARCH_REPORT anchor.');
put(p.reportIndex, reportIndex);
let inventory = read(p.inventory);
inventory = replaceOnce(inventory, '### H425｜', `### H426｜16期受験生から劇場公演初日（S1711–S1718／C1739–C1747）\n- [官方公告](https://www.akb48.co.jp/news/detailpage/8093656)支援編號直播、部分不露臉、點數只作參考且非所有人參加；[AKB官方](https://www.akb48.co.jp/news/detailpage/9477124)列出19人完整姓名，ORICON同期報道確認首次公開；[DMM公告](https://prtimes.jp/main/html/rd/p/000001652.000002581.html)是付費直播／回看排程；ORICON與日刊スポーツ確認2017年1月、2月場次完成。8來源／9主張／7群體事件／53共享題材／53日期presence；18 canonical成員各新增2016、2017一個人年，共36列。稲垣香織仍是既存candidate；完整人年分母unknown。2016與2017 ORICON對「会いたかった」是否於周年演出互相矛盾，H426保留待核而不編成挫折劇情。research-only，runtime gap。見[H426研究稿](docs/research/akb-2016-2017-16th-generation-public-entry-h426.md)。\n\n### H425｜`, 'Cannot find H425 SOURCE_INVENTORY anchor.');
put(p.inventory, inventory);

let handoff = read(p.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H425', `## Latest checkpoint — H426\n- ${batch}\n- Totals after apply: ${sources.length+sourceRows.length} sources / ${claims.length+claimRows.length} claims / ${events.length+eventRows.length} group records / ${memberEvents.length} member candidates; 421 identities / pending regenerated member-years / denominator unknown / ${roster.counts.member_date_evidence_facts} date facts. Matrix ${matrix.counts.rows} / ${matrix.counts.checks} / ${matrix.counts.gap} / ${matrix.counts.partial_mechanism} partial / ${matrix.counts.reference_study_only} reference-only / ${matrix.counts.fully_verified_contracts} full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending this batch.\n\n## Previous checkpoint — H425`, 'Cannot find H425 CODEX_HANDOFF anchor.');
put(p.handoff, handoff);
let debug = read(p.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H425', `## Current checkpoint — after H426\n- H426 records the 16期 path from anonymous candidate stream through official 19-name reveal, planned handshake route, theater anniversary access, paid DMM replay, January solo concert and February research-student theater debut. 53 shared activity rows add 36 canonical date-specific member-years; one name remains unresolved and no formal membership interval is inferred. ORICON’s two accounts of 「会いたかった」 conflict; not converted into a staged player failure.\n- Totals after apply: ${sources.length+sourceRows.length} sources / ${claims.length+claimRows.length} claims / ${events.length+eventRows.length} group records / ${memberEvents.length} member candidates; 421 identities / member-year total pending rebuild / denominator unknown / ${roster.counts.member_date_evidence_facts} date facts. Matrix ${matrix.counts.rows} / ${matrix.counts.checks} / ${matrix.counts.gap} / ${matrix.counts.partial_mechanism} partial / ${matrix.counts.reference_study_only} reference-only / ${matrix.counts.fully_verified_contracts} full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending this batch.\n\n## Previous checkpoint — after H425`, 'Cannot find H425 DEBUG_HANDOFF anchor.');
put(p.debug, debug);

const latestNote = `- H426 source research: 16期 2016 public-entry chain (candidate-number SHOWROOM, 19-name reveal, ticket/paid replay, 2017 TDC concert, theater stage); 8 sources, 9 claims, 7 events, 53 shared date rows / 36 new person-years, zero identities. Official initial cohort-name snapshot has 19; 稲垣香織 identity remains candidate. ORICON 「会いたかった」 conflict intentionally unresolved. Research-only.\n`;
let inventoryTaskAnchor = read(p.tasks);
put(p.tasks, inventoryTaskAnchor);

const preValidationSummary = json(p.summary);
console.log(JSON.stringify({ batch: 'H426', backup, sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length, member_topics_added: memberRows.length, date_presence_added: dateFacts.length, pending_coverage_years: 36, unresolved_identity_names: ['稲垣香織'], validator: 'pending' }, null, 2));

