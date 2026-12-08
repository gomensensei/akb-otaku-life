import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dir = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${dir}/sources.json`);
const claims = readJson(`${dir}/claims.json`);
const events = readJson(`${dir}/events.json`);
const memberEvents = readJson(`${dir}/member-events.json`);
const history = readJson('config/qa/history-interaction-matrix.json');
const recoveryPath = 'output/recovery/pre-h216-2026-10-29/data/research/2026-10-25-akb-milestones/sources.json';
const recoverySources = JSON.parse(readFileSync(resolve(root, recoveryPath), 'utf8'));
const expectedBefore = { sources: 1200, claims: 1191, events: 978, members: 3675, rows: 216, checks: 215, gaps: 199 };
const count = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  members: memberEvents.length,
  rows: history.rows.length,
  checks: history.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: history.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(count) !== JSON.stringify(expectedBefore) || recoverySources.length !== expectedBefore.sources) {
  throw new Error(`Unexpected H216 base state: ${JSON.stringify(count)}`);
}
if ([...sources, ...claims, ...events, ...memberEvents, ...history.rows].some((row) => /^AKB15-[SC]12(0[1-9])$/.test(row.id || '') || row.id === 'H216' || row.id === 'akb-2024-theater-reopening-ceremony')) {
  throw new Error('H216 one-shot IDs already exist; do not apply twice.');
}
const addUnique = (target, key, value) => { if (!target[key].includes(value)) target[key].push(value); };
const src = (id) => sources.find((row) => row.id === id);
const claim = (id) => claims.find((row) => row.id === id);
const event = (id) => events.find((row) => row.id === id);

const sourceRows = [
  {
    id: 'AKB15-S1201', title: 'AKB48官方：劇場內「メモリアル見学DAY」名額全數售罄',
    url: 'https://www.akb48.co.jp/news/detailpage/309318575', published_at: '2024-08-18',
    publication_date_status: 'dated same-day official sold-out notice', retrieved_at: '2026-10-29',
    source_level: 'A_official_event_access_update',
    observed_via: 'Confirms the paid interior tour tickets for August 18 were sold out through the final time slot; the lobby remained free to enter until 20:00. No total ticket or visitor count is given.',
    content_sensitivity: 'public_theater_access_and_sold_out_notice', claims: ['AKB15-C1192'],
  },
  {
    id: 'AKB15-S1202', title: '日刊スポーツ：現劇場最終公演でのメンバー発言と初日選抜',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/202409010001413.html?mode=all', published_at: '2024-09-01',
    publication_date_status: 'dated same-day contemporaneous report', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_performance_report_and_named_quotes',
    observed_via: 'Reports the completed September 1 final performance and named stage remarks by 倉野尾成美, 長友彩海, 鈴木くるみ and 村山彩希; distinguishes the scheduled December 8 selection from the final show. Paraphrase remarks; do not infer private motives.',
    content_sensitivity: 'public_performance_and_attributed_public_statements', claims: ['AKB15-C1193'],
  },
  {
    id: 'AKB15-S1203', title: 'AKB48官方：18th Stage「ここからだ」初日名單、票價與申請期',
    url: 'https://www.akb48.co.jp/news/detailpage/332853679', published_at: '2024-11-30',
    publication_date_status: 'dated official advance member lineup and application notice', retrieved_at: '2026-10-29',
    source_level: 'A_official_stage_schedule_and_ticket_rules',
    observed_via: 'Lists the December 8 17:00 first day, 16 scheduled members, ¥3,800 price, six application categories, application and payment windows, ID check, and DMM/VR SQUARE streaming routes. A schedule does not prove final individual performance or viewer access.',
    content_sensitivity: 'public_group_stage_and_ticket_metadata', claims: ['AKB15-C1194'],
  },
  {
    id: 'AKB15-S1204', title: 'AKB48 Official Blog：翻新後劇場售票、電子票與MVP紀錄規則',
    url: 'https://ameblo.jp/akihabara48/entry-12876894730.html', published_at: '2024-11-30',
    publication_date_status: 'linked from official November 30 theater notice index; article page has no separate visible dateline', retrieved_at: '2026-10-29',
    source_level: 'A_official_theater_operating_rules',
    observed_via: 'States ticket-center-only digital tickets with no theater-window sales, the new ¥3,800/¥3,600/¥4,600 price categories, bingo-based entry order, paper-ticket and digital attendance-history reconciliation for MVP, and companion-ticket attribution rules. These are 2024 rules, not current terms.',
    content_sensitivity: 'public_ticketing_and_membership_record_policy', claims: ['AKB15-C1195'],
  },
  {
    id: 'AKB15-S1205', title: 'AKB48官方：12月8日「ここからだ」初日的DMM存檔開始配信',
    url: 'https://www.akb48.co.jp/news/detailpage/334604819', published_at: '2024-12-09',
    publication_date_status: 'dated official archive release after the performance', retrieved_at: '2026-10-29',
    source_level: 'A_official_completed_performance_archive_notice',
    observed_via: 'Announces the December 8 first-day performance archive on AKB48 LIVE!! ON DEMAND and gives a 30-day archive window. This confirms a completed event and an archive route, not any player subscription, regional eligibility, or viewing.',
    content_sensitivity: 'public_performance_and_archive_metadata', claims: ['AKB15-C1196'],
  },
  {
    id: 'AKB15-S1206', title: 'ORICON：2024-09-01現劇場最終公演、歷代stage medley與完場人數',
    url: 'https://www.oricon.co.jp/news/2342603/full/', published_at: '2024-09-01',
    publication_date_status: 'dated contemporaneous entertainment report', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_performance_report_and_named_members',
    observed_via: 'Reports that the final show occurred, cites 6,843 days and 6,552 performances, says 42 current members performed before a reported 250 attendees, describes 17 historic stage-title songs plus 「桜の花びらたち」, identifies selected December 8 lineup and quotes named members. Attendance and venue totals remain attributed to the outlet.',
    content_sensitivity: 'public_group_performance_and_attributed_member_statements', claims: ['AKB15-C1193', 'AKB15-C1194'],
  },
  {
    id: 'AKB15-S1207', title: 'ORICON：翻新後劇場開幕儀式的成員與大堂設計',
    url: 'https://www.oricon.co.jp/news/2357871/', published_at: '2024-12-08',
    publication_date_status: 'dated same-day ceremony report', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_theater_opening_ceremony_report',
    observed_via: 'Reports the opening ceremony, names 小栗有以, 倉野尾成美, 佐藤綺星, 八木愛月 and alumna 高橋みなみ as attendees, and describes the red-carpet entrance, LED gate, floor 「48」 and large lobby display. These are ceremony facts, separate from individual first-day stage attendance.',
    content_sensitivity: 'public_group_ceremony_and_venue_description', claims: ['AKB15-C1197'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C1192', claim: 'AKB48官方於2024-08-18通知，當日劇場內付費見學票已售罄至最後一節；大堂仍免費開放至20:00。公告沒有公布票數、到場人數或各節實際入場數。',
    source_ids: ['AKB15-S1201'], event_date: '2024-08-18', known_since: '2024-08-18', date_precision: 'same-day official access update',
    verification_status: 'verified_official_paid_interior_tour_sold_out; lobby_free_opening_remained',
    scope: 'Sell-out is only an availability state. Do not infer attendance totals, whether a player obtained a slot, or that the free lobby required the paid interior ticket.',
  },
  {
    id: 'AKB15-C1193', claim: '2024-09-01現AKB48劇場最後公演確已舉行。同期ORICON稱當天有42名現役成員登台、250名觀眾，並以17套歷代劇場公演標題曲及「桜の花びらたち」收尾；日刊スポーツ及ORICON分別記錄倉野尾成美、長友彩海、鈴木くるみ、村山彩希的公開發言或舞台表現。42人與250人的數字屬ORICON報道口徑；具名成員題材只採報道直接點名部分。',
    source_ids: ['AKB15-S1202', 'AKB15-S1206', 'AKB15-S250', 'AKB15-S256'], event_date: '2024-09-01', known_since: '2024-09-01', date_precision: 'dated schedule plus same-day completion reports and official label retrospective',
    verification_status: 'verified_group_final_performance_and_attributed_named_member_moments; attendance_counts_attributed_to_ORICON',
    scope: 'The official advance cast list is not treated as a verified final named cast. Create member topics only for the four people directly discussed in same-day reporting. Player application, draw, attendance and emotional response remain unknown.',
  },
  {
    id: 'AKB15-C1194', claim: '12月8日17:00的AKB48 18th Stage「ここからだ」初日於2024-09-01公開選出16人，其後官方11月30日公布成員名單、3,800円票價、六類申請枠及不同截止／付款日期。官方形容約9年後再開新公演；ORICON於9月1日稱「8年ぶり」，保留來源措辭差異。',
    source_ids: ['AKB15-S1202', 'AKB15-S1203', 'AKB15-S1206'], event_date: '2024-09-01/2024-11-30/2024-12-08', known_since: '2024-09-01', date_precision: 'selection announced at final-show event; detailed official application notice dated November 30',
    verification_status: 'verified_selected_first_day_lineup_and_official_ticket_schedule; final individual stage attendance not independently crosschecked',
    scope: 'Keep announcement, lineup, application result, entry, live stream and archive as separate states. Do not infer lottery odds, actual player eligibility, payment or appearance for every person in the announced list. Official wording says approximately nine years; ORICON says eight years.',
  },
  {
    id: 'AKB15-C1195', claim: 'AKB48官方翻新後劇場指引改為AKB48 Ticket Center申請及電子票，不再於劇場窗口售票；一般正規成員過半公演3,800円、研究生過半3,600円、特別公演4,600円。通常枠入場仍以現場Bingo決定順序；紙票不滿100張者可與數碼入場紀錄合併核對MVP 100回資格，同伴票紀錄則有票券轉讓規則。',
    source_ids: ['AKB15-S1204'], event_date: '2024-11-30/2024-12-08', known_since: '2024-11-30', date_precision: 'official 2024 rules indexed November 30; effective December 8',
    verification_status: 'verified_official_historical_ticket_and_attendance_record_policy',
    scope: 'Historical terms only. Do not present them as current rules or assume a player has a compatible account, identity document, card, or overseas access.',
  },
  {
    id: 'AKB15-C1196', claim: 'AKB48 LIVE!! ON DEMAND於2024-12-09公告已上架12月8日「ここからだ」初日公演存檔，期限為配信開始起30日；因此可確認新劇場初日公演已完成及當時提供一條延後觀看路徑。',
    source_ids: ['AKB15-S1205'], event_date: '2024-12-08/2024-12-09', known_since: '2024-12-09', date_precision: 'dated post-event archive release notice',
    verification_status: 'verified_official_completed_first_day_and_limited_archive_window',
    scope: 'Does not establish member-by-member final stage cast, service region/device eligibility, player subscription, access or viewing.',
  },
  {
    id: 'AKB15-C1197', claim: 'ORICON於2024-12-08報道新劇場開幕儀式有小栗有以、倉野尾成美、佐藤綺星、八木愛月及初代總監督高橋みなみ出席，並描述紅地氈、LED入口、地面「48」、大型大堂螢幕及保留的舊訊息裝飾。此為開幕儀式，不等於每位列名成員登上「ここからだ」初日舞台。',
    source_ids: ['AKB15-S1207'], event_date: '2024-12-08', known_since: '2024-12-08', date_precision: 'same-day ceremony report',
    verification_status: 'verified_contemporaneous_named_ceremony_attendees_and_venue_description',
    scope: 'Venue appearance details are prose metadata for original art direction only. Do not copy article photographs, logos, or protected source artwork. Distinguish ceremony from main performance.',
  },
];

const memberRows = [
  { name: '倉野尾成美', id: 'akb-person:47bff33f309c', topic: 'theater_final_home_public_remarks', group: '2024_theater_final_show_historical_reflections', source: 'AKB15-S1202', claim: 'AKB15-C1193', event: 'akb-2024-theater-renovation', date: '2024-09-01', note: '同期報道記錄她把劇場稱為團體的home，並向舊場致意；僅作公開發言摘要。' },
  { name: '長友彩海', id: 'akb-person:eb6554c68c91', topic: 'theater_final_wardrobe_lineage_memory', group: '2024_theater_final_show_historical_reflections', source: 'AKB15-S1206', claim: 'AKB15-C1193', event: 'akb-2024-theater-renovation', date: '2024-09-01', note: '她講述縫補多次的舊演出服仍留下峯岸みなみ名字，並將此連到舞台傳承；不推為粉絲與成員互動。' },
  { name: '鈴木くるみ', id: 'akb-person:f9eae18a12b1', topic: 'theater_final_first_day_selection_responsibility', group: '2024_theater_final_show_historical_reflections', source: 'AKB15-S1202', claim: 'AKB15-C1193', event: 'akb-2024-theater-renovation', date: '2024-09-01', note: '同期報道記錄她對入選新公演初日名單後肩負責任的公開感受，亦提到未入選成員；不用作玩家對其私下心情的推論。' },
  { name: '村山彩希', id: 'akb-candidate:13ki-murayama-yuiri', topic: 'theater_final_stage_veteran_presence', group: '2024_theater_final_show_historical_reflections', source: 'AKB15-S1202', claim: 'AKB15-C1193', event: 'akb-2024-theater-renovation', date: '2024-09-01', note: '同期報道記錄她在最後公演落淚及劇場出演里程；引述數字歸於報道，不描述內在性格。' },
  { name: '小栗有以', id: 'akb-person:0e3a383ff464', topic: 'renewed_theater_opening_ceremony', group: '2024_theater_reopening_ceremony', source: 'AKB15-S1207', claim: 'AKB15-C1197', event: 'akb-2024-theater-reopening-ceremony', date: '2024-12-08', note: '同期報道確認她出席開幕儀式；這筆不等於初日公演出演。' },
  { name: '倉野尾成美', id: 'akb-person:47bff33f309c', topic: 'renewed_theater_opening_ceremony', group: '2024_theater_reopening_ceremony', source: 'AKB15-S1207', claim: 'AKB15-C1197', event: 'akb-2024-theater-reopening-ceremony', date: '2024-12-08', note: '同期報道確認她出席開幕儀式；同一儀式為共用群體topic。' },
  { name: '佐藤綺星', id: 'akb-person:744aa6a86111', topic: 'renewed_theater_opening_ceremony', group: '2024_theater_reopening_ceremony', source: 'AKB15-S1207', claim: 'AKB15-C1197', event: 'akb-2024-theater-reopening-ceremony', date: '2024-12-08', note: '同期報道確認她出席開幕儀式；不據此推定玩家接觸或追蹤。' },
  { name: '八木愛月', id: 'akb-person:21b6ceb35b80', topic: 'renewed_theater_opening_ceremony', group: '2024_theater_reopening_ceremony', source: 'AKB15-S1207', claim: 'AKB15-C1197', event: 'akb-2024-theater-reopening-ceremony', date: '2024-12-08', note: '同期報道確認她出席開幕儀式；不據此推定她登上當日初日公演舞台。' },
];

sources.push(...sourceRows);
claims.push(...claimRows);
const memorial = event('akb-2024-theater-memorial-viewing');
const renovation = event('akb-2024-theater-renovation');
const reopen = event('akb-2024-theater-reopen-schedule');
if (!memorial || !renovation || !reopen) throw new Error('Expected existing 2024 theater event records are missing.');
addUnique(memorial, 'source_ids', 'AKB15-S1201'); addUnique(memorial, 'claim_ids', 'AKB15-C1192');
memorial.verification_status = 'official_limited_paid_visit_and_same_day_sold_out_notice; actual visitor totals unknown';
memorial.actual_attendance = 'Officially reported paid interior tour tickets sold out through the final time slot; free lobby remained open. Individual purchases and attendance counts are unknown.';
memorial.timeline_stages = [...(memorial.timeline_stages || []), { date: '2024-08-18', stage: 'interior_tour_sold_out_by_same_day_notice', known_since: '2024-08-18', claim_id: 'AKB15-C1192' }];

for (const id of ['AKB15-S1202', 'AKB15-S1206']) addUnique(renovation, 'source_ids', id);
addUnique(renovation, 'claim_ids', 'AKB15-C1193');
renovation.verification_status = 'official_final_show_schedule_and_same_day_reports_confirm_completion; 42 active members and 250 audience attributed to ORICON; named member moments limited to direct reporting';
renovation.actual_attendance = 'The September 1 final show was held. ORICON reported 42 current members on stage and a full 250-person audience; the exact personal attendance of any player and the full final named cast are not established here.';

for (const id of ['AKB15-S1203', 'AKB15-S1204', 'AKB15-S1205', 'AKB15-S1207']) addUnique(reopen, 'source_ids', id);
for (const id of ['AKB15-C1194', 'AKB15-C1195', 'AKB15-C1196', 'AKB15-C1197']) addUnique(reopen, 'claim_ids', id);
reopen.verification_status = 'official_advance_schedule_and_same_day_ceremony_report_plus_official_post_event_archive_release_confirm_reopening_and_first_stage; scheduled 16-person lineup retained separately from individual performance credit';
reopen.scope_note += ' New evidence also distinguishes the opening ceremony (four active members and one alumna named by ORICON), the scheduled 16-person first-day cast, the performance completed and archived by DMM, and revised 2024 e-ticket/MVP rules. No individual stage appearance is inferred from the ceremony or advance list.';
reopen.timeline_stages = [
  { date: '2024-09-01', stage: 'first_day_16_member_selection_announced', known_since: '2024-09-01', claim_id: 'AKB15-C1194' },
  { date: '2024-11-30', stage: 'official_first_day_cast_price_and_application_windows', known_since: '2024-11-30', claim_id: 'AKB15-C1194' },
  { date: '2024-12-08', stage: 'opening_ceremony_and_stage_first_day', known_since: '2024-12-08', claim_id: 'AKB15-C1197' },
  { date: '2024-12-09', stage: 'official_30_day_archive_release', known_since: '2024-12-09', claim_id: 'AKB15-C1196' },
];

const ceremonyEvent = {
  id: 'akb-2024-theater-reopening-ceremony', generation: null, member_ids: [],
  member_names_ja: ['小栗有以', '倉野尾成美', '佐藤綺星', '八木愛月', '高橋みなみ'],
  event_date: '2024-12-08', known_since: '2024-12-08', kind: 'renewed_theater_opening_ceremony_and_public_venue_reveal',
  source_ids: ['AKB15-S1207'], claim_ids: ['AKB15-C1197'],
  verification_status: 'verified_same_day_contemporaneous_report_for_four_active_members_and_one_alumna_at_ceremony; not the full first-day stage cast',
  actual_attendance: 'ORICON reports that 小栗有以, 倉野尾成美, 佐藤綺星, 八木愛月 and former member 高橋みなみ attended the opening ceremony. It describes the renovated lobby and entrance. This is separate from the 17:00 「ここからだ」 stage performance.',
  playability: 'research_only; sourced venue and member context is not implemented in runtime',
  scope_note: 'One shared opening-ceremony topic for the four contemporaneously named active members. The ceremony is not evidence that they all performed the first-day stage. Venue descriptors may guide original environment art, but source images, logos, and protected designs are not copied.',
};
events.push(ceremonyEvent);

for (const row of memberRows) {
  const suffix = row.id.split(':')[1].slice(0, 8);
  memberEvents.push({
    id: `akb15-member-h216-theater-${row.topic}-${suffix}`,
    generation: row.name === '倉野尾成美' || row.name === '小栗有以' ? null : row.name === '長友彩海' || row.name === '鈴木くるみ' ? 16 : row.name === '村山彩希' ? 13 : row.name === '佐藤綺星' ? 17 : 18,
    cohort: row.name === '倉野尾成美' || row.name === '小栗有以' ? 'Team 8' : row.name === '長友彩海' || row.name === '鈴木くるみ' ? '16期' : row.name === '村山彩希' ? '13期' : row.name === '佐藤綺星' ? '17期' : '18期',
    member_id: row.id, member_name_ja: row.name, event_date: row.date, known_since: row.date,
    kind: 'member_shared_theater_history_or_reopening_ceremony_topic', topic_group: row.group,
    related_event_ids: [row.event], source_ids: [row.source], claim_ids: [row.claim],
    verification_status: 'contemporaneous_report_directly_names_member_at_public_event_or_statement; topic is shared group work, not private fan interaction',
    content_sensitivity: 'public_group_event_and_attributed_public_moment; no invented personal dialogue or private bond',
    member_year_counted: true,
    playability: 'research_only; shared event and player branches are not implemented in runtime',
    date_precision: 'dated contemporaneous performance or opening-ceremony report',
    scope_note: `${row.note} This remains one shared topic for the contemporaneous group event, not a separate invented solo storyline.`,
  });
}

history.rows.push({
  id: 'H216', subject: '2024年劇場暫別、公開回望、新stage開幕與電子票轉換', year_range: '2024',
  claim_ids: claimRows.map((row) => row.id), claim_source: `${dir}/claims.json`,
  research_status: 'Official sold-out update, same-day reports of the old theater final show, reopening cast/ticket notice, revised ticket policy, DMM archive release and opening ceremony coverage now distinguish venue access and named public work. The scheduled 16-member first-day list is not individual performance evidence.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the Aug 18 paid interior tour sold out separate from the free lobby; preserve the Sep 1 final show, reported 42 performers and 250 audience as attributed ORICON counts, and restrict individual topics to same-day named report evidence. Separate the opening ceremony from the 17:00 first-day stage, keep the 16-member lineup as scheduled until final cast evidence exists, preserve the source-specific eight/nine-year phrasing, model 2024 historical ticket-center/e-ticket/price/MVP rules accurately, and make the Dec 9 30-day DMM archive optional. Branch by residence, shift/school/care schedule, budget, chance to apply, route, account and viewing choice without inventing odds or overseas access. Art may paraphrase sourced space descriptions but may not copy photos, logos or stage art. All branches remain research-only; do not modify runtime, saves, replay or frozen v0.11.',
  evidence: [
    ...sourceRows.map((row) => `${dir}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${dir}/claims.json#${row.id}`),
    `${dir}/events.json#akb-2024-theater-memorial-viewing`,
    `${dir}/events.json#akb-2024-theater-renovation`,
    `${dir}/events.json#akb-2024-theater-reopen-schedule`,
    `${dir}/events.json#${ceremonyEvent.id}`,
    ...memberRows.map((row) => `${dir}/member-events.json#akb15-member-h216-theater-${row.topic}-${row.id.split(':')[1].slice(0, 8)}`),
    'docs/research/akb-2024-theater-renovation-final-show-and-reopening-h216.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds seven sources, six claims, one distinct ceremony event and eight sourced shared-member topics while enriching three existing theater events. All content and original branches are research-only; no player application, attendance, travel, viewing or overseas ticket access is inferred.',
});

history.counts.rows = history.rows.length;
history.counts.checks = history.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
history.counts.gap = history.rows.filter((row) => row.runtime_status === 'gap').length;
history.counts.partial_mechanism = history.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
history.counts.fully_verified_contracts = history.rows.filter((row) => row.runtime_verified === true).length;
history.counts.reference_study_only = history.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

writeJson(`${dir}/sources.json`, sources);
writeJson(`${dir}/claims.json`, claims);
writeJson(`${dir}/events.json`, events);
writeJson(`${dir}/member-events.json`, memberEvents);
writeJson('config/qa/history-interaction-matrix.json', history);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_event_candidates: memberEvents.length, new_topics: memberRows.length, history_matrix: history.counts }, null, 2));
