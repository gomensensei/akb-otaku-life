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
const need = (ok, message) => { if (!ok) throw new Error(message); };

const sourceIds = ['AKB15-S1628', 'AKB15-S1629', 'AKB15-S1630', 'AKB15-S1631'];
const claimIds = ['AKB15-C1658', 'AKB15-C1659', 'AKB15-C1660'];
const eventIds = ['akb-2025-budokan-hulu-stream-and-archive-access', 'akb-2025-budokan-first-hulu-watchparty', 'akb-2025-budokan-second-hulu-watchparty'];
const firstTopic = 'akb_2025_budokan_legacy_leader_watch_party';
const secondTopic = 'akb_2025_budokan_current_generation_watch_party';
const reportPath = 'docs/research/akb-2025-budokan-hulu-watch-parties-h413.md';

const progressLine = '- [x] H413｜2025年20週年武道館後續：官方確認六場Hulu配信／回看安排，以及12月15、18日兩次已舉行的Watch Party。4來源／3主張／3群體事件／7筆具名主持候選／7筆日期限定公開活動presence；年度題材計數0：已有3題材的人保留為額外公開工作候選，其他人的2025人年不完整或不適用。票價、限定通行證、收看期限及直播時間衝突可成為玩法條件；玩家購票、收看、所在地可用性仍未知。總庫1,629來源／1,660主張／1,225群體事件／4,419成員候選；421身份／1,070已知人年（完整分母unknown）／2,883日期事實；矩陣401列／400 checks／383 gaps／16 partial／2 reference-only／0 full。research-only，指定驗收器：419/419 PASS、0 FAIL。詳見[H413研究稿](docs/research/akb-2025-budokan-hulu-watch-parties-h413.md)。';
const debugLine = '- H413 adds four official sources, three claims, three group-event records, seven named public watch-party appearances and seven exact-date presence facts. The Dec 15 panel is confirmed by the official Dec 16 post; the Dec 18 panel is confirmed by the official Dec 19 post. All seven are retained as public-work rows; no annual topic count is added because two verified 2025 years already have three counted topics and other participants lack a verified 2025 row or are alumni. Totals: 1,629 sources / 1,660 claims / 1,225 group events / 4,419 member-event candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,883 date facts. Matrix 401 rows / 400 checks / 383 gaps / 16 partial / 2 reference-only / 0 full. Research-only; `node scripts/validate-r15-research.mjs`: 419/419 PASS, 0 FAIL.';
const taskLine = '- [x] H413：補全2025年武道館六場Hulu單場／通行票、回看期限與套票限定Watch Party，並由官方Weverse事後貼文確認12月15及18日兩場已舉行。4來源／3主張／3群體事件／7具名主持參與／7日期presence；不新增年度題材計數，已有3題材的人保留為額外公開工作候選，缺少人年資料者不推定。海外服務資格、玩家購票及實際觀看未知。指定研究驗收器419/419 PASS、0 FAIL；詳見[H413研究稿](docs/research/akb-2025-budokan-hulu-watch-parties-h413.md)。';
const inventoryLine = '## H413｜2025年武道館六場配信與兩次Watch Party（S1628–S1631／C1658–C1660）\n- [AKB48官方11月22日公告](https://www.akb48.co.jp/news/detailpage/414674432/)與[Hulu官方活動頁](https://news.hulu.jp/akb48_20thyear/)列六場直播及回看至2026-01-07、單場¥3,900／六場券¥9,800；後者包括兩場Watch Party。官方[12月16日](https://weverse.io/akb48/artist/2-167738480?hl=ja)及[12月19日](https://weverse.io/akb48/artist/2-167820459?hl=ja)Weverse帖分別確認三人及四人已做賽後回顧配信。只確認正式公開配信角色，不新增年度題材計數；不推玩家購票、收看、實體到場、跨地域Hulu資格或團體以外的粉絲反應。research-only，指定研究驗收器419/419 PASS。詳見[H413研究稿](docs/research/akb-2025-budokan-hulu-watch-parties-h413.md)。';

const report = `# H413｜2025年20週年武道館後續：六場配信與兩次限套票Watch Party

## 可核實紀錄

- AKB48官方於2025年11月22日公布日本武道館六場Hulu獨家直播，並設約一個月的見逃し配信，最晚至2026年1月7日23:59。單場券¥3,900，六場通行券¥9,800；通行券才包含兩次Watch Party。官方頁列明各場18:30或12:00開演、兩次Watch Party均19:00起，以及通行券銷售截至2026年1月7日21:00。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/414674432/)；[Hulu官方活動頁](https://news.hulu.jp/akb48_20thyear/)
- 12月15日第一場回顧的預定片段為12月5日晚場、12月6日晚場及12月7日晚場。AKB48官方Weverse於12月16日發文稱，高橋みなみ、向井地美音、倉野尾成美三人已進行武道館回顧配信。排程與事後貼文合併後，證明日期及具名主持參與；不等同實體共同到場。[官方Weverse事後貼文](https://weverse.io/akb48/artist/2-167738480?hl=ja)
- 12月18日第二場回顧涵蓋12月4日、12月6日晝場及12月7日晝場。官方Weverse於12月19日確認倉野尾成美、山内瑞葵、工藤華純、川村結衣四人已進行回顧配信，內容包括全國巡演公約、工藤／川村首次進入選拔時的心境，以及新加入的21期研究生。這是官方對公開配信內容的摘要，不將主持人說法改寫成對玩家的私人發言。[官方Weverse事後貼文](https://weverse.io/akb48/artist/2-167820459?hl=ja)
- 2025年11月22日公告只代表配信商品及節目安排；12月兩次已舉行狀態由各自事後官方帖補證。票務頁沒有證明任何玩家購票或收看；本批也未核實Hulu在日本以外的可用地區、付款方式或當地收看成功率。

## 玩法稿（research-only，尚未接入runtime）

把同一個周年事件拆成「趕現場／選單場直播／六場通行券／過幾天回看／在期限前補看／最後完全錯過」等真實互斥與合流點。玩家可選擇只看自己有空的一晚，也可先比較單場與套票後再決定；不參加、不買或沒抽到現場票不會抹掉先前的興趣。¥3,900單場與¥9,800通行券只作可核實成本條件；三場單買的算術合計為¥11,700，是根據官方票價的推算，不代表套票必然適合每個人。

演出晚間場、晝場和12月15／18日19:00的回顧配信，讓輪班、上學、照顧家人或跨時區角色有不同時間衝突。購票前可以把「現場、直播、暫緩、只看公開回顧或略過」放在同一抉擇；若已購買通行券，玩家才有資格進入Watch Party選項。歸檔期限提供延後入口，卻不是永久片庫：角色到2026年1月7日後才重新聽聞時，這份歷史商品已過可視期限，不能假定仍能觀看。

不同入坑年代可因主持名單、回顧曲目或新世代談話而選擇不同段落，但系統不預設老飯必追OG、新飯必追研究生，也不把一次選擇定義成永久推し。沒有付費權限／所在地資料、工作排班、時差及玩家實際選擇時，事件只能提供相應選項，不能替玩家判定已看見內容。主持成員的公開工作不代表她們認得玩家、讀取私訊或產生私人好感。

## 成員軸與計數界線

- 具名主持公開工作：第一場3人、第二場4人，倉野尾成美在兩場各記一筆不同題材，共7筆日期限定公開活動presence。第一場包括已畢業的高橋みなみ；記作2025公開工作，不重啟其AKB在籍狀態。
- 工藤華純@2025、川村結衣@2025已有核實的人年列，但各自已達現行三題材目標；本批保留回顧配信作額外公開工作候選，不再增加年度計數。高橋みなみ、向井地美音、倉野尾成美、山内瑞葵的2025人年列尚未在現有覆蓋索引核實；保留公開出演資料，不計人年目標。未新增身份或人年，完整人年分母仍unknown。
- 兩場線上主持只證明公開配信參與，不是日本武道館同場演出、全員看過、粉絲普遍感受或玩家實際觀看。

## 來源、資料與驗收

- 新增4官方來源／3主張／3群體事件／7成員候選／7日期presence；年度題材計數0，七筆具名公開工作僅作候選保存。
- 匯入後：1,629來源／1,660主張／1,225群體事件／4,419成員候選；421身份／1,070已知人年（完整分母unknown）／2,883日期事實。
- 矩陣401列／400 checks／383 gaps／16 partial／2 reference-only／0 full。指定研究驗收器：419/419 PASS、0 FAIL。
- 全批research-only；沒有修改runtime、存檔、replay或凍結v0.11。H413沒有證明現行Hulu可用性或現代重播期限。
`;

const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEvents = read(paths.members);
const summary = read(paths.summary), matrix = read(paths.matrix), coverage = read(paths.coverage), roster = read(paths.roster);
let validator = readText(paths.validator);
need(sources.length === 1625 && claims.length === 1657 && events.length === 1222 && memberEvents.length === 4412
  && coverage.counts.known_verified_member_year_records === 1070 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2876 && matrix.counts.rows === 400 && matrix.counts.checks === 399 && matrix.counts.gap === 382
  && summary.latest_research_batch === 'H412', 'Expected the validated H412 baseline; refusing to apply H413 over a different corpus.');
need(!existsSync(resolve(root, reportPath)) && sourceIds.every((id) => !sources.some((x) => x.id === id))
  && claimIds.every((id) => !claims.some((x) => x.id === id)) && eventIds.every((id) => !events.some((x) => x.id === id))
  && !matrix.rows.some((x) => x.id === 'H413'), 'H413 IDs or report already exist; refusing duplicate import.');
const backup = resolve(root, 'output/r15/backups/H413-2026-11-16');
need(!existsSync(backup), 'H413 backup already exists; inspect it before proceeding.');
mkdirSync(backup, { recursive: false });
for (const p of [...Object.values(paths), ...docs]) {
  const from = resolve(root, p); need(existsSync(from), 'Missing H413 baseline file: ' + p);
  const to = resolve(backup, p); mkdirSync(resolve(to, '..'), { recursive: true }); copyFileSync(from, to);
}

sources.push(
  { id: sourceIds[0], title: 'AKB48官方：日本武道館全6公演Hulu獨家配信及回看公告', url: 'https://www.akb48.co.jp/news/detailpage/414674432/', published_at: '2025-11-22', publication_date_status: 'dated official ticket and live-stream announcement', retrieved_at: '2026-11-16', source_level: 'A_official_group_live_stream_announcement', content_sensitivity: 'public_ticketing_and_stream_metadata', observed_via: 'The official AKB48 notice sets the six-show Budokan stream schedule, single and pass prices, replay window and pass-only Watch Party benefit. It does not establish individual purchases, views or access outside the named service.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'Hulu官方：AKB48 20周年武道館六公演配信及Watch Party時間表', url: 'https://news.hulu.jp/akb48_20thyear/', published_at: '2025-11-22', publication_date_status: 'dated official service event page', retrieved_at: '2026-11-16', source_level: 'A_official_stream_service_schedule_and_terms', content_sensitivity: 'public_ticketing_schedule_and_watchparty_metadata', observed_via: 'The Hulu page lists six show times, JPY 3,900 single-show tickets, a JPY 9,800 six-show pass, a replay deadline of 2026-01-07 23:59 and two Watch Parties available with the pass. It identifies scheduled hosts and source-material segments; the player’s territory, purchase, viewing and any later rewatch access are not established.', claims: [claimIds[0]] },
  { id: sourceIds[2], title: 'AKB48官方Weverse：高橋みなみ、向井地美音、倉野尾成美已完成武道館回顧配信', url: 'https://weverse.io/akb48/artist/2-167738480?hl=ja', published_at: '2025-12-16', publication_date_status: 'official post-event notice, day after the scheduled first Watch Party', retrieved_at: '2026-11-16', source_level: 'A_official_group_community_post_event_confirmation', content_sensitivity: 'public_named_panel_participation_metadata', observed_via: 'The dated official AKB48 community post names 高橋みなみ, 向井地美音 and 倉野尾成美 and says they conducted a Budokan concert retrospective stream. The Hulu page schedules this first party for December 15. The post does not imply physical co-location or a player’s viewing.', claims: [claimIds[1]] },
  { id: sourceIds[3], title: 'AKB48官方Weverse：倉野尾成美、山内瑞葵、工藤華純、川村結衣已完成武道館回顧配信', url: 'https://weverse.io/akb48/artist/2-167820459?hl=ja', published_at: '2025-12-19', publication_date_status: 'official post-event notice, day after the scheduled second Watch Party', retrieved_at: '2026-11-16', source_level: 'A_official_group_community_post_event_confirmation', content_sensitivity: 'public_named_panel_participation_metadata', observed_via: 'The dated official AKB48 community post names 倉野尾成美, 山内瑞葵, 工藤華純 and 川村結衣 and says the four conducted the Budokan retrospective Watch Party. It summarizes topics including tour pledges, the first senbatsu experience of 工藤 and 川村, and 21期 research students. The Hulu page schedules this second party for December 18. No audience-wide reaction or player access is established.', claims: [claimIds[2]] },
);
claims.push(
  { id: claimIds[0], claim: 'AKB48於2025-11-22公布日本武道館六場Hulu獨家直播、單場¥3,900及六場券¥9,800；六場券包含兩次Watch Party。Hulu官方頁列出各場與回顧配信的日期、時間，六場回看期限至2026-01-07 23:59，通行券銷售至當日21:00。', source_ids: [sourceIds[0], sourceIds[1]], event_date: '2025-11-22/2026-01-07', known_since: '2025-11-22', date_precision: 'official dated ticket and service schedule', verification_status: 'verified_official_akb48_and_hulu_ticket_stream_watchparty_schedule', scope: 'Schedule and service metadata only. No buyer, player access, viewing, overseas territory availability or current post-expiry availability is inferred.' },
  { id: claimIds[1], claim: 'Hulu官方頁預定首場Watch Party於2025-12-15 19:00回顧12月5日晚場及12月6、7日晚場；AKB48官方Weverse於12月16日確認高橋みなみ、向井地美音、倉野尾成美已進行回顧配信。', source_ids: [sourceIds[1], sourceIds[2]], event_date: '2025-12-15', known_since: '2025-12-16', date_precision: 'scheduled exact stream date corroborated by next-day official post-event confirmation', verification_status: 'verified_official_watchparty_schedule_and_named_post_event_participants', scope: 'Online public-work presence only; no in-person co-location, player viewing, eligibility or member-to-player interaction is inferred.' },
  { id: claimIds[2], claim: 'Hulu官方頁預定第二場Watch Party於2025-12-18 19:00回顧12月4日及12月6、7日晝場；AKB48官方Weverse於12月19日確認倉野尾成美、山内瑞葵、工藤華純、川村結衣已進行回顧配信，並摘要巡演公約、工藤與川村的初選拔經驗及21期研究生等話題。', source_ids: [sourceIds[1], sourceIds[3]], event_date: '2025-12-18', known_since: '2025-12-19', date_precision: 'scheduled exact stream date corroborated by next-day official post-event confirmation', verification_status: 'verified_official_watchparty_schedule_and_named_post_event_participants', scope: 'Public group retrospective and participants only. No full transcript, general fan opinion, player viewing or private member-to-player response is inferred.' },
);
events.push(
  { id: eventIds[0], generation: 0, member_ids: [], member_names_ja: ['AKB48', '日本武道館', 'Hulu'], event_date: '2025-11-22/2026-01-07', known_since: '2025-11-22', kind: 'six_show_live_stream_archive_and_watchparty_purchase_access', title: 'AKB48 20th Year Live Tour 2025 in 日本武道館：配信／回看購入方案', source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0]], stream_access: { service: 'Hulu ライブ', single_show_ticket_jpy: 3900, six_show_pass_jpy: 9800, six_show_pass_includes_watch_parties: true, live_shows: 6, replay_until: '2026-01-07T23:59:00+09:00', ticket_sale_ends: '2026-01-07T21:00:00+09:00', player_purchase_or_viewing_assumed: false, territory_availability: 'unknown' }, verification_status: 'verified_official_announcement_and_hulu_service_schedule', actual_attendance: 'six live-stream offers and replay schedule published; no player purchase/viewing assumed', playability: 'research_only; ticket selection, service territory and viewing are not implemented in runtime', scope_note: 'A single-event versus six-show-pass choice with two pass-only Watch Parties; replay and ticket cutoffs differ on the final day. Keep live show times and archive deadline separate from participation.' },
  { id: eventIds[1], generation: 0, member_ids: [], member_names_ja: ['高橋みなみ', '向井地美音', '倉野尾成美'], event_date: '2025-12-15', known_since: '2025-12-16', kind: 'completed_budokan_first_watch_party', title: '日本武道館20周年公演回顧Watch Party（第一場）', source_ids: [sourceIds[1], sourceIds[2]], claim_ids: [claimIds[1]], recap_schedule: { planned_start: '2025-12-15T19:00:00+09:00', replay_until: '2026-01-07T23:59:00+09:00', source_shows: ['2025-12-05 evening', '2025-12-06 evening', '2025-12-07 evening'] }, verification_status: 'confirmed_by_next_day_official_group_post; named three-person panel', actual_attendance: 'official account says the three named participants conducted the retrospective stream; no live audience or player view inferred', playability: 'research_only; no watch-party ticket entitlement or live participation is implemented', scope_note: 'Online panel only; 高橋みなみ appears here as an alumna public-work participant, not as an active 2025 AKB48 member.' },
  { id: eventIds[2], generation: 0, member_ids: [], member_names_ja: ['倉野尾成美', '山内瑞葵', '工藤華純', '川村結衣'], event_date: '2025-12-18', known_since: '2025-12-19', kind: 'completed_budokan_second_watch_party', title: '日本武道館20周年公演回顧Watch Party（第二場）', source_ids: [sourceIds[1], sourceIds[3]], claim_ids: [claimIds[2]], recap_schedule: { planned_start: '2025-12-18T19:00:00+09:00', replay_until: '2026-01-07T23:59:00+09:00', source_shows: ['2025-12-04', '2025-12-06 daytime', '2025-12-07 daytime'] }, verification_status: 'confirmed_by_next_day_official_group_post; named four-person panel', actual_attendance: 'official account says the four named participants conducted the retrospective stream; no live audience or player view inferred', playability: 'research_only; no watch-party ticket entitlement or live participation is implemented', scope_note: 'One shared online public-work event. The official summary mentions tour pledges, first-senbatsu experiences of 工藤華純 and 川村結衣, and 21期; it is not a full transcript or a statement addressed to the player.' },
);

const people = [
  { name: '高橋みなみ', id: 'akb-person:b74d55ad9b06', generation: 1, cohort: '1期', event: eventIds[1], topic: firstTopic, source: sourceIds[2], claim: claimIds[1], date: '2025-12-15', counted: false, tier: 'historical_kami8', role: 'Named participant in the first online retrospective Watch Party.', note: 'Confirmed public work after her AKB48 membership; does not reopen or extend her active membership interval.' },
  { name: '向井地美音', id: 'akb-person:9ae91ffcbfd6', generation: 15, cohort: '15期', event: eventIds[1], topic: firstTopic, source: sourceIds[2], claim: claimIds[1], date: '2025-12-15', counted: false, role: 'Named participant in the first online retrospective Watch Party.', note: 'Confirmed date-specific public work. A verified 2025 member-year row is not present in the current coverage index, so this remains uncounted against the annual target.' },
  { name: '倉野尾成美', id: 'akb-person:47bff33f309c', generation: 8, cohort: 'チーム8', event: eventIds[1], topic: firstTopic, source: sourceIds[2], claim: claimIds[1], date: '2025-12-15', counted: false, role: 'Named participant in the first online retrospective Watch Party.', note: 'Confirmed date-specific public work. A verified 2025 member-year row is not present in the current coverage index, so this remains uncounted against the annual target.' },
  { name: '倉野尾成美', id: 'akb-person:47bff33f309c', generation: 8, cohort: 'チーム8', event: eventIds[2], topic: secondTopic, source: sourceIds[3], claim: claimIds[2], date: '2025-12-18', counted: false, role: 'Named participant in the second online retrospective Watch Party.', note: 'Confirmed date-specific public work. A verified 2025 member-year row is not present in the current coverage index, so this remains uncounted against the annual target.' },
  { name: '山内瑞葵', id: 'akb-person:765c39dc4362', generation: 16, cohort: '16期', event: eventIds[2], topic: secondTopic, source: sourceIds[3], claim: claimIds[2], date: '2025-12-18', counted: false, role: 'Named participant in the second online retrospective Watch Party.', note: 'Confirmed date-specific public work. A verified 2025 member-year row is not present in the current coverage index, so this remains uncounted against the annual target.' },
  { name: '工藤華純', id: 'akb-person:7a14efe3f42d', generation: 18, cohort: '18期', event: eventIds[2], topic: secondTopic, source: sourceIds[3], claim: claimIds[2], date: '2025-12-18', counted: false, role: 'Named participant in the second online retrospective Watch Party; the official summary identifies her first-senbatsu experience as a topic.', note: 'The verified 2025 member-year row already has three counted topics; retain this additional public media appearance without exceeding the current two-to-three-topic research target. It is not evidence of player contact or private response.' },
  { name: '川村結衣', id: 'akb-person:d4a8c7f4f1c5', generation: 19, cohort: '19期', event: eventIds[2], topic: secondTopic, source: sourceIds[3], claim: claimIds[2], date: '2025-12-18', counted: false, role: 'Named participant in the second online retrospective Watch Party; the official summary identifies her first-senbatsu experience as a topic.', note: 'The verified 2025 member-year row already has three counted topics; retain this additional public media appearance without exceeding the current two-to-three-topic research target. It is not evidence of player contact or private response.' },
];
for (let i = 0; i < people.length; i++) {
  const person = people[i];
  const relatedEvent = events.find((event) => event.id === person.event);
  const member = coverage.members.find((row) => row.id === person.id);
  need(member?.name_ja === person.name && member.cohort_labels?.includes(person.cohort), 'Canonical identity/cohort mismatch for ' + person.name);
  const id = 'akb15-member-h413-' + (person.event === eventIds[1] ? 'watchparty1-' : 'watchparty2-') + person.id.split(':')[1];
  need(!memberEvents.some((row) => row.id === id), 'Duplicate H413 candidate ID: ' + id);
  const yearRow = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2025);
  if (person.counted) {
    need(yearRow && !yearRow.counted_topic_ids.includes(person.topic), 'Counted H413 topic requires an existing verified 2025 member-year row.');
    yearRow.counted_topic_ids.push(person.topic); yearRow.counted_topic_count = yearRow.counted_topic_ids.length;
  } else need(!yearRow || !yearRow.counted_topic_ids.includes(person.topic), 'Uncounted candidate must not already be recorded as a counted topic.');
  memberEvents.push({ id, generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: person.name,
    event_date: person.date, event_end_date: null, announcement_date: null, known_since: person.date === '2025-12-15' ? '2025-12-16' : '2025-12-19',
    kind: 'named_member_participant_in_completed_20th_anniversary_watch_party', topic_group: person.topic,
    related_event_id: person.event, related_event_ids: [person.event, eventIds[0]], source_ids: [sourceIds[1], person.source], claim_ids: [person.claim],
    verification_status: 'Official post-event account names this participant; official Hulu page scheduled the corresponding broadcast date.',
    content_sensitivity: 'public_named_media_work; no private relationship or invented member-to-player dialogue', member_year_counted: person.counted,
    ...(person.tier ? { research_target_tier: person.tier } : {}), participation_role: person.role,
    playability: 'research_only; ticket entitlement, player view and member interaction are not implemented',
    date_precision: 'day; scheduled stream date corroborated by next-day official post-event participant confirmation',
    scope_note: person.note });
  roster.date_evidence.push({ member_id: person.id, cohort_label: person.cohort, cohort_path_labels: [person.cohort],
    fact_type: 'date_specific_public_activity_presence', date_value: person.date, date_precision: 'day',
    source_ids: [sourceIds[1], person.source], status: person.counted ? 'Hulu scheduled the date and the next-day official post confirms this named participant in the completed online public-work panel; counted only in the already verified 2025 member-year.' : 'Hulu scheduled the date and the next-day official post confirms this named participant in the completed online public-work panel; annual member-year target not counted.',
    interpretation: 'One date-specific online public-work appearance. It does not prove physical co-location, full 2025 membership span, player purchase or viewing, or a private response.' });
}
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((row) => row.fact_type === 'date_specific_public_activity_presence').length;

const matrixRow = { id: 'H413', subject: '2025年20週年武道館Hulu六場直播／限期回看與兩場官方確認完成的Watch Party', year_range: '2025-11-22 to 2026-01-07', claim_ids: claimIds, claim_source: paths.claims,
  research_status: 'Four official sources establish the six-show ticket and replay offer plus the two scheduled Watch Parties; official next-day posts confirm the named panels actually conducted both online recaps. Ticket purchase, audience access outside the stated service, and player viewing remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Offer distinct choices for one ¥3,900 performance, the ¥9,800 six-show pass, live schedule conflicts, archive viewing before 2026-01-07 23:59, and the two pass-only Watch Parties. The pass closes at 21:00 on the archive end date, so do not imply later purchase can restore access. A player may skip, defer, see only a public recap or miss the expiry; do not infer purchases, Hulu territory access, live attendance, or private member response. Treat the two named online panels as completed public work, not in-person concert attendance. Research-only; runtime/save/replay/frozen v0.11 not verified.',
  evidence: [...sourceIds.map((id) => paths.sources + '#' + id), ...claimIds.map((id) => paths.claims + '#' + id), ...eventIds.map((id) => paths.events + '#' + id), ...people.map((person) => paths.members + '#akb15-member-h413-' + (person.event === eventIds[1] ? 'watchparty1-' : 'watchparty2-') + person.id.split(':')[1])],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'The official community posts confirm the named online panels. No annual topic count is added; all seven date presences remain distinct from physical concert attendance and viewer behavior.' };
matrix.rows.push(matrixRow);
need(matrix.counts.rows === 400 && matrix.counts.checks === 399 && matrix.counts.gap === 382
  && matrix.counts.partial_mechanism === 16 && matrix.counts.reference_study_only === 2,
  'H413 matrix baseline changed; refusing to invent aggregate statuses.');
matrix.counts.rows = 401; matrix.counts.checks = 400; matrix.counts.gap = 383;
// Existing matrix status literals are gap, partial_mechanism and
// not_applicable_reference_study; preserve their baseline counters.

const batchCounts = { sources: 4, claims: 3, group_events_added: 3, group_events_updated: 0, member_event_rows_added: 7, member_event_candidates_added: 7, member_years_added: 0, identities_added: 0, date_presence_facts_added: 7, date_evidence_rows_added: 7, matrix_rows_added: 1, member_event_candidates_updated: 0 };
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.date_evidence.length; summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H413'; summary.latest_research_batch_date = '2026-11-16'; summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 3; summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows_added = 7; summary.latest_batch_member_event_candidates_added = 7;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years_added = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0; summary.latest_batch_date_presence_facts_added = 7; summary.latest_batch_date_evidence_facts_added = 7;
summary.latest_batch_date_evidence_rows_added = 7; summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0; summary.latest_batch_member_names = '高橋みなみ、向井地美音、倉野尾成美、山内瑞葵、工藤華純、川村結衣';
summary.latest_batch_member_year_pairs = ''; summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = { [firstTopic]: 0, [secondTopic]: 0 }; summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_counts = batchCounts; summary.latest_research_batch_counts = batchCounts;
summary.latest_batch_member_event_candidates_counted = 0; summary.latest_batch_topic_counts_by_member = { 高橋みなみ: 0, 向井地美音: 0, 倉野尾成美: 0, 山内瑞葵: 0, 工藤華純: 0, 川村結衣: 0 };
summary.h413_sources_added = 4; summary.h413_claims_added = 3; summary.h413_group_events_added = 3; summary.h413_member_event_candidates_added = 7; summary.h413_member_event_candidates_counted = 0;
summary.h413_member_years_added = 0; summary.h413_identities_added = 0; summary.h413_member_topics_counted = 0; summary.h413_date_presence_facts_added = 7; summary.h413_date_evidence_rows_added = 7; summary.h413_runtime_changed = false; summary.h413_matrix_rows_added = 1;
summary.latest_research_batch_note = 'H413 documents the six-show Hulu live/replay offer and two completed official post-event Watch Parties after AKB48 20th Year Live Tour 2025 in 日本武道館. Seven named participants have date-specific online public-work records; no annual topic count or member-year is added. No purchase, player viewing, physical attendance or overseas service access is inferred.';
summary.latest_batch = summary.latest_research_batch_note; summary.latest_batch_note = 'The two Watch Parties are online public work; purchase/access/actual audience remain unknown. Annual topic counts are unchanged.';
summary.latest_batch_source_note = 'Opened AKB48 and Hulu official pages plus dated official Weverse posts after both sessions; schedule and event confirmation are cross-linked.';
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target; summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

// Keep historical assertions forward-compatible with the newest research batch.
validator = validator.replace(/'H412'\]/g, "'H412','H413']");
validator = validator.replace("historyMatrix.counts.rows===400&&historyMatrix.counts.checks===399&&historyMatrix.counts.gap===382&&sources.length===1625&&claims.length===1657&&groupEvents.length===1222&&memberEvents.length===4412&&coverage.counts.source_member_event_candidate_rows===4412&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2876&&researchSummary.latest_research_batch==='H412'&&researchSummary.latest_batch_runtime_changed===false",
  "historyMatrix.counts.rows>=400&&historyMatrix.counts.checks>=399&&historyMatrix.counts.gap>=382&&sources.length>=1625&&claims.length>=1657&&groupEvents.length>=1222&&memberEvents.length>=4412&&coverage.counts.source_member_event_candidate_rows>=4412&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2876&&['H412','H413'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false");
const h413Check = `check('H413 separates two completed online Watch Parties from ticket purchase and physical concert attendance',()=>{
  const access=groupEvents.find(x=>x.id==='${eventIds[0]}'),first=groupEvents.find(x=>x.id==='${eventIds[1]}'),second=groupEvents.find(x=>x.id==='${eventIds[2]}');
  const firstRows=memberEvents.filter(x=>x.topic_group==='${firstTopic}'),secondRows=memberEvents.filter(x=>x.topic_group==='${secondTopic}');
  const row=historyMatrix.rows.find(x=>x.id==='H413'),facts=memberRosterRegister.date_evidence.filter(x=>x.source_ids.some(id=>['${sourceIds[2]}','${sourceIds[3]}'].includes(id)));
  requireValue(['${sourceIds.join("','")}'].every(id=>sources.some(x=>x.id===id))&&['${claimIds.join("','")}'].every(id=>claims.some(x=>x.id===id)),'H413 must retain its four official sources and three claims.');
  requireValue(access?.stream_access?.single_show_ticket_jpy===3900&&access?.stream_access?.six_show_pass_jpy===9800&&access?.stream_access?.six_show_pass_includes_watch_parties===true&&access?.stream_access?.replay_until==='2026-01-07T23:59:00+09:00'&&access?.stream_access?.ticket_sale_ends==='2026-01-07T21:00:00+09:00','H413 must preserve the separate ticket/replay cutoffs and pass-only watch-party condition.');
  requireValue(first?.event_date==='2025-12-15'&&first?.recap_schedule?.planned_start==='2025-12-15T19:00:00+09:00'&&firstRows.length===3&&firstRows.every(x=>x.member_year_counted===false),'H413 first Watch Party must stay an online three-person panel with uncounted person-years.');
  requireValue(second?.event_date==='2025-12-18'&&second?.recap_schedule?.planned_start==='2025-12-18T19:00:00+09:00'&&secondRows.length===4&&[...firstRows,...secondRows].every(x=>x.member_year_counted===false),'H413 must retain seven named public-work appearances without adding annual topics.');
  requireValue(facts.length===7&&new Set(facts.map(x=>x.member_id+'@'+x.date_value)).size===7&&facts.every(x=>x.fact_type==='date_specific_public_activity_presence'&&x.date_precision==='day'),'H413 must store seven exact online public-work presence facts without extending membership spans.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&historyMatrix.counts.rows===401&&historyMatrix.counts.checks===400&&historyMatrix.counts.gap===383&&sources.length===1629&&claims.length===1660&&groupEvents.length===1225&&memberEvents.length===4419&&coverage.counts.source_member_event_candidate_rows===4419&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2883&&researchSummary.latest_research_batch==='H413'&&researchSummary.latest_batch_runtime_changed===false,'H413 totals must reconcile while keeping annual denominator unknown and runtime unchanged.');
});
`;
const marker = "check('H412 separates the free 19期 member-mail trial";
need(validator.includes(marker), 'Cannot find H412 validator insertion point.');
validator = validator.replace(marker, h413Check + '\n' + marker);

for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  const lines = readText(p).split(/\r?\n/); need(lines.length > 1, 'Cannot prepend H413 summary to ' + p);
  writeText(p, lines[0] + '\n\n' + progressLine + '\n\n' + lines.slice(1).join('\n'));
}
let debug = readText('DEBUG_HANDOFF.md');
const debugAnchor = '## Current checkpoint — after H412'; need(debug.includes(debugAnchor), 'Cannot locate H412 debug checkpoint.');
debug = debug.replace(debugAnchor, ['## Current checkpoint — after H413', debugLine, '- Research-only; do not edit runtime, saves, replay or frozen v0.11. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.', '- Next: continue broad, deduplicated history research from 2005–2026. Where an active member-year lacks a verified interval, record sourced public work as uncounted rather than creating the year.'].join('\n') + '\n\n' + debugAnchor);
writeText('DEBUG_HANDOFF.md', debug);
let tasks = readText('TASKS.md'); const taskAnchor = '- [x] H412'; need(tasks.includes(taskAnchor), 'Cannot locate H412 task anchor.');
tasks = tasks.replace(taskAnchor, taskLine + '\n' + taskAnchor); writeText('TASKS.md', tasks);
let inventory = readText('SOURCE_INVENTORY.md'); const inventoryAnchor = '## H412｜'; need(inventory.includes(inventoryAnchor), 'Cannot locate H412 inventory anchor.');
inventory = inventory.replace(inventoryAnchor, inventoryLine + '\n\n' + inventoryAnchor); writeText('SOURCE_INVENTORY.md', inventory);
writeText(reportPath, report);

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeJson(paths.coverage, coverage); writeJson(paths.roster, roster); writeText(paths.validator, validator);
console.log(JSON.stringify({ batch: 'H413', backup, batchCounts, totals: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, memberDateEvidence: roster.date_evidence.length, matrix: matrix.counts } }, null, 2));
