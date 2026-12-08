import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const summaryPath = 'output/r15-h128-apply-summary.json';
const previous = existsSync(resolve(root, summaryPath)) ? read(summaryPath) : null;
if (matrix.rows.some((row) => row.id === 'H128') !== Boolean(previous)) throw new Error('H128 matrix and apply summary disagree; inspect before applying');

const sourceRows = [
  {
    id: 'AKB15-S743',
    title: 'AKB48 Official Blog：AKB48名古屋進出與SKE48計畫發布會公告',
    url: 'https://ameblo.jp/akihabara48/entry-10101506536.html',
    published_at: '2008-05-30',
    source_level: 'A_official_project_press_release_directly_opened',
    observed_via: '直接開啟官方博客內AKS／SKE48運營事務局署名的新聞公告。正文署2008年5月30日，宣布「今秋」AKB48向名古屋擴展並以SKE48名義啟動，列出6月5日SUNSHINE SAKAE發布會安排；這是項目公告，不等同團體已開始劇場活動。',
    claims: ['AKB15-C729'],
  },
  {
    id: 'AKB15-S744',
    title: 'AKB48 Official Blog：2008年6月15日SUNSHINE STUDIO名古屋演出公告',
    url: 'https://ameblo.jp/akihabara48/entry-10105061230.html',
    published_at: null,
    publication_date_status: 'official post text provides the June 15 event date, but page does not expose a publication timestamp in the captured view',
    source_level: 'A_official_event_announcement_directly_opened_timestamp_unconfirmed',
    observed_via: '直接開啟AKB48官方博客。正文列Team A、K、B成員將於2008-06-15在SUNSHINE STUDIO演出，舉出部分預定曲目，稱開幕活動免費並提供非酒精飲品；同文表示購票／入場方法稍後另告。未取得活動後完整報告，後來的官方9月公告只間接確認6月15日活動及部分未使用握手權。',
    claims: ['AKB15-C730', 'AKB15-C731'],
  },
  {
    id: 'AKB15-S745',
    title: 'AKB48 Official Blog：9月13日名古屋「夢を死なせるわけにいかない」公演與限定補握手公告',
    url: 'https://ameblo.jp/akihabara48/entry-10137587236.html',
    published_at: null,
    publication_date_status: 'official September 2008 archive confirms month; a secondary citation dates the post 2008-09-10, but the original page timestamp is not directly retrievable in this review',
    source_level: 'A_official_event_notice_full_text_available_via_official_search_index_direct_page_cache_miss',
    observed_via: '官方原文網址本次直接擷取cache miss；以AKB48 Official Blog自己的搜尋索引擷取到完整正文，並直接開啟官方2008年9月歸檔頁確認月份。後一份非官方參考將此公告標為9月10日，故不填精確published_at；9月11日00:00電郵抽選開始，證明公告最遲當時已可查。索引正文載明活動預告、容量／價格、分層申請、證件、戶外螢幕及只向特定6月15日權利持有人開放的補握手；成員名單附有可臨時變動註記，活動完成未能獨立核實。',
    claims: ['AKB15-C732', 'AKB15-C733', 'AKB15-C734', 'AKB15-C735'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C729',
    claim: 'AKB48／SKE48運營事務局於2008-05-30宣布AKB48同年秋季進入名古屋，並以SKE48之名在栄啟動項目；6月5日SUNSHINE SAKAE記者會仍是發布會安排，不能倒寫成已舉行劇場公演。',
    source_ids: ['AKB15-S743'], event_date: '2008-05-30', known_since: '2008-05-30',
    verification_status: 'Direct official press release; expansion schedule and press conference are planned language, not a completed theater debut.',
    scope: 'Record the regional project announcement separately from the July formation retrospective and October 5 SKE48 theater opening.',
  },
  {
    id: 'AKB15-C730',
    claim: 'AKB48官方公告預告Team A、K、B成員於2008-06-15在SUNSHINE SAKAE 2F的SUNSHINE STUDIO演出，列出部分曲目，並稱開幕活動免費及提供非酒精飲品；官方當時仍說入場／票券方法稍後公布。',
    source_ids: ['AKB15-S744'], event_date: '2008-06-15', known_since: '2008-06-15',
    verification_status: 'Direct official event announcement; later official September text indirectly confirms the June performance existed, while full outcome and audience remain unknown.',
    scope: 'Free admission is not proof of walk-in access; do not invent final setlist, full cast, attendance, or player access.',
  },
  {
    id: 'AKB15-C731',
    claim: 'AKB48官方9月公告回指2008-06-15名古屋公演，確認有部分人原持握手會參加權但未能參加，並為該限定群體另安排補辦；來源沒有說明未參加原因或6月活動完整結果。',
    source_ids: ['AKB15-S745'], event_date: '2008-06-15', known_since: '2008-09-11',
    verification_status: 'Official later notice confirms the prior event and a restricted group of unused handshake rights; exact June announcement-to-event participation details remain unknown.',
    scope: 'Do not generalize this make-up route to other fans or infer why an eligible attendee missed the original handshake.',
  },
  {
    id: 'AKB15-C732',
    claim: 'AKB48官方索引可讀的公告預定2008-09-13於SUNSHINE STUDIO舉行ひまわり組2nd「夢を死なせるわけにいかない」，16:00開演、300名、1,000円；同一公告明言SKE48不會在該場演出。公告所列演出者是可能臨時變動的預定名單，未找到完成演出的獨立報告。',
    source_ids: ['AKB15-S745'], event_date: '2008-09-13', known_since: '2008-09-11',
    verification_status: 'Official search-index text supports the published schedule; full original page direct fetch was a cache miss and the performance outcome is unconfirmed.',
    scope: 'A scheduled AKB48 performance associated with SKE48’s upcoming local theater, not an SKE48 live show or verified 300-person attendance.',
  },
  {
    id: 'AKB15-C733',
    claim: '同一官方公告規定9月11日00:00–20:00電郵抽選、沒有「柱の会」專屬申請、場館不設當日券；一般枠及連番申請須按指定格式提交資料並於現場核對照片證件。女性與小／中學生有15席預約椅位。公告不提供中選率或實際入場數。',
    source_ids: ['AKB15-S745'], event_date: '2008-09-13', known_since: '2008-09-11',
    verification_status: 'Official schedule notice as indexed; exact post timestamp and application outcome unknown.',
    scope: 'Ticket requirements are event-specific; do not backdate them to June 15 or project them onto all AKB/SKE theater shows.',
  },
  {
    id: 'AKB15-C734',
    claim: '9月13日官方公告另列未中選者可能獲候補號碼及候補銷售；即使沒有買到館內票，公告仍提供在グランドキャニオン広場免費看螢幕，並列號碼排序前300人的螢幕前特別區域。公告沒有證明任何玩家到場或場外觀看等同場內體驗。',
    source_ids: ['AKB15-S745'], event_date: '2008-09-13', known_since: '2008-09-11',
    verification_status: 'Official notice describes a planned alternative viewing route; actual use, visibility and crowd access remain unknown.',
    scope: 'Do not infer screen picture quality, guaranteed space, travel affordability, or a ticket-success probability.',
  },
  {
    id: 'AKB15-C735',
    claim: '9月13日官方公告把補握手限定於6月15日名古屋公演原有握手權但未能參加者，要求持有沒有被畫記的6月15日門票半券；遺失半券不可參加。公告預告公演後約17:30開始在廣場受理、19:00結束，實際執行情況未另核實。',
    source_ids: ['AKB15-S745'], event_date: '2008-09-13', known_since: '2008-09-11',
    verification_status: 'Official search-index notice provides eligibility and planned time window; completion and individual attendance unknown.',
    scope: 'This is a narrowly eligible make-up path, not a general meet-and-greet offer or proof of member-player familiarity.',
  },
];

const eventRows = [
  {
    id: 'ske48-regional-expansion-project-announced-2008-05-30', generation: null,
    group_relation: 'AKB48／SKE48運營方宣布由AKB48走向名古屋・栄，並預告SKE48 project', member_ids: [], member_names_ja: [],
    event_date: '2008-05-30', known_since: '2008-05-30', kind: 'regional_expansion_project_announcement',
    source_ids: ['AKB15-S743'], claim_ids: ['AKB15-C729'],
    verification_status: 'Direct official announcement; the press conference and later launch are separately dated.',
    actual_attendance: 'Not an audience event; player awareness of the announcement is unknown.',
    playability: 'research_only; no regional media reach, interest change, or saved player memory implemented',
    scope_note: 'Keep the announcement distinct from SKE48 formation in July and its October 5 theater opening. Do not treat Nagoya residents as automatically aware.',
    related_event_ids: ['ske48-theater-debut-party-ga-hajimaru-2008-10-05'],
  },
  {
    id: 'akb48-nagoya-sunshine-studio-opening-performance-2008-06-15', generation: null,
    group_relation: 'AKB48 Team A/K/B members announced a free-opening performance at SUNSHINE STUDIO in Nagoya; a later official notice confirms the prior event and limited unused handshake rights', member_ids: [], member_names_ja: [],
    event_date: '2008-06-15', known_since: '2008-06-15', kind: 'regional_venue_performance_and_access_notice',
    source_ids: ['AKB15-S744', 'AKB15-S745'], claim_ids: ['AKB15-C730', 'AKB15-C731'],
    verification_status: 'Official advance notice plus the later official make-up notice; full lineup, ticket distribution, outcome details and attendance unknown.',
    actual_attendance: 'Player presence and venue attendance are unknown; free admission did not establish an unrestricted walk-in route.',
    playability: 'research_only; ticket rules, access, attendance, memory and fan-interest effects are not implemented',
    scope_note: 'Only a portion of the June performance information is available. The unused handshake right applies to an eligible subset; reasons and later individual attendance are unknown.',
    related_event_ids: ['ske48-regional-expansion-project-announced-2008-05-30', 'ske48-theater-debut-party-ga-hajimaru-2008-10-05'],
  },
  {
    id: 'akb48-nagoya-ske-coming-soon-last-push-scheduled-2008-09-13', generation: null,
    group_relation: 'An AKB48 Himawari 2nd performance was announced at the soon-to-open SKE48 venue; the official notice explicitly says SKE48 would not perform', member_ids: [], member_names_ja: [],
    event_date: '2008-09-13', known_since: '2008-09-11', kind: 'scheduled_regional_performance_and_conditional_access_notice',
    source_ids: ['AKB15-S745'], claim_ids: ['AKB15-C732', 'AKB15-C733', 'AKB15-C734', 'AKB15-C735'],
    verification_status: 'Official search-index notice confirms a planned schedule and access rules; performance completion and actual lineup not independently confirmed.',
    actual_attendance: 'Unknown; announcement capacity is 300, not an attendance count. Player ticket result, outdoor viewing and make-up handshake participation are unknown.',
    playability: 'research_only; no ticket draw, work-leave, travel, outdoor viewing, or save/replay mechanism implemented',
    scope_note: 'Officially planned roster has 16 names but may change; keep each as scheduled-only candidate and do not count completed member-year topics. SKE48 itself was not scheduled to perform.',
    related_event_ids: ['ske48-regional-expansion-project-announced-2008-05-30', 'akb48-nagoya-sunshine-studio-opening-performance-2008-06-15', 'ske48-theater-debut-party-ga-hajimaru-2008-10-05'],
  },
];

const announcedLineup = [
  ['板野友美', 'akb-person:58aae5951bd8', 1], ['戸島花', 'akb-person:820d7e3ac64d', 1],
  ['佐藤由加理', 'akb-person:16959b5a09f3', 1], ['成田梨紗', 'akb-person:f14b013cfcf1', 1],
  ['藤江れいな', 'akb-person:e61474d7bdcf', 4], ['宮崎美穂', 'akb-person:10c4d382c1d4', 5],
  ['秋元才加', 'akb-person:b264a34e48ed', 2], ['大島優子', 'akb-person:1cf17106cc30', 2],
  ['大堀恵', 'akb-person:96578de08477', 2], ['小野恵令奈', 'akb-person:d97b20b602bd', 2],
  ['小林香菜', 'akb-person:5f82c6a406b1', 2], ['倉持明日香', 'akb-person:341d41227184', 4],
  ['佐藤夏希', 'akb-person:1db386f46abf', 2], ['野呂佳代', 'akb-person:956c0ecc3696', 2],
  ['早野薫', 'akb-person:2ab712e3e3dd', 2], ['増田有華', 'akb-candidate:2ki-masuda-yuka', 2],
];
const scheduledMemberRows = announcedLineup.map(([name, memberId, generation]) => ({
  id: `akb15-member-h128-nagoya-2008-${memberId.replaceAll(':', '-')}`,
  generation,
  member_id: memberId,
  member_name_ja: name,
  event_date: '2008-09-13',
  announcement_date: null,
  known_since: '2008-09-11',
  kind: 'scheduled_lineup_candidate_for_nagoya_performance',
  participation_role: 'Named in the official pre-event lineup; announcement warns performers may change',
  topic_group: 'akb_2008_nagoya_0913_scheduled_performance_lineup',
  related_event_id: 'akb48-nagoya-ske-coming-soon-last-push-scheduled-2008-09-13',
  related_event_ids: ['akb48-nagoya-ske-coming-soon-last-push-scheduled-2008-09-13'],
  source_ids: ['AKB15-S745'],
  claim_ids: ['AKB15-C732'],
  verification_status: 'pre_broadcast_official_roster; actual individual performance unconfirmed; original full page not directly retrievable in this review',
  content_sensitivity: 'public_event_preview_only',
  member_year_counted: false,
  playability: 'research_only; scheduled-only member candidate; do not count as an aired appearance or completed annual topic',
  date_precision: 'The official search-index text lists this name for the 2008-09-13 planned show and explicitly allows last-minute changes; actual participation is unconfirmed.',
  scope_note: 'Keep this as a planned group lineup candidate only. Preserve the member’s independently sourced status interval; a name in this announcement does not assert active membership, attendance, a personal highlight, or interaction with any player.',
}));

for (const rows of [sourceRows, claimRows, eventRows, scheduledMemberRows]) {
  const target = rows === sourceRows ? sources : rows === claimRows ? claims : rows === eventRows ? events : memberEvents;
  for (const row of rows) {
    const old = target.find((item) => item.id === row.id);
    if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Conflicting H128 record: ${row.id}`);
    if (!old) target.push(row);
  }
}

const skeDebut = events.find((row) => row.id === 'ske48-theater-debut-party-ga-hajimaru-2008-10-05');
if (!skeDebut) throw new Error('Missing existing H114 SKE48 theater-debut group event');
skeDebut.related_event_ids = [...new Set([...(skeDebut.related_event_ids ?? []), ...eventRows.map((row) => row.id)])];

const historyRow = {
  id: 'H128', subject: '2008年名古屋・栄SUNSHINE STUDIO的AKB48公演、SKE48區域計畫與條件式接觸', year_range: '2008',
  claim_ids: claimRows.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Official records distinguish the May regional expansion announcement, June 15 free-opening AKB48 show, and September 13 scheduled AKB48 Himawari 2nd performance at the future SKE48 venue. September email lottery, identification, outdoor monitor, and restricted make-up handshake are source-backed plans; the latter applied only to June 15 eligible ticket holders. The September 13 full page is accessible via official search index but direct fetch missed; completion, final lineup, odds, attendance, and individual fan access remain unknown. Sixteen names are scheduled-only and do not add member-years. H114 separately verifies SKE48’s October 5 theater opening.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep May 30 project announcement, June 15 AKB48 event, September 13 planned AKB48 show, and October 5 SKE48 theater debut as separate dated events. The 2008-06-15 opening notice calls admission free but says entry procedure will follow; do not infer walk-in admission. Treat September ticket rules as event-specific: capacity 300, 1,000 yen, email lottery, photo ID, 15 reserved seats for women and elementary/middle-school students, possible waitlist, and optional free outdoor monitor. Preserve that SKE48 was not performing on September 13. Make-up handshake eligibility is limited to June 15 rights holders with an unmarked stub; no reason for the unused right or player attendance is inferred. Sixteen announced members remain scheduled-only, false for member_year_counted, and their dated membership status is not altered. Story options remain research-only; no runtime/save/replay integration.',
  evidence: [
    ...claimRows.map((row) => pack + '/claims.json#' + row.id),
    ...sourceRows.map((row) => pack + '/sources.json#' + row.id),
    ...eventRows.map((row) => pack + '/events.json#' + row.id),
    ...scheduledMemberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2008-nagoya-sunshine-access-h128.md',
    pack + '/events.json#ske48-theater-debut-party-ga-hajimaru-2008-10-05',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds three sources, seven claims, and three group timeline records; adds sixteen scheduled-only lineup candidates with member_year_counted=false, zero verified member-years, zero completed member-year topics, and no runtime/save changes.',
};
const existing = matrix.rows.find((row) => row.id === 'H128');
if (existing && JSON.stringify(existing) !== JSON.stringify(historyRow)) throw new Error('Conflicting H128 acceptance matrix row');
if (!existing) matrix.rows.push(historyRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = Math.max(matrix.counts.checks, matrix.rows.filter((row) => row.id !== 'H19').length);
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
const result = {
  batch: 'H128', sources_added: sourceRows.length, claims_added: claimRows.length,
  group_events_added: eventRows.length, scheduled_member_candidates_added: scheduledMemberRows.length,
  completed_member_topics_added: 0, new_unique_member_years: 0,
  prior_known_member_year_records: 641, known_verified_member_year_records: 641,
  matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap, research_only: true,
};
write(summaryPath, result);
console.log(JSON.stringify(result));
