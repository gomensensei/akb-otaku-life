import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const summaryPath = 'output/r15-h127-apply-summary.json';
const previous = existsSync(resolve(root, summaryPath)) ? read(summaryPath) : null;
if (matrix.rows.some((row) => row.id === 'H127') !== Boolean(previous)) throw new Error('H127 matrix and apply summary disagree; inspect before applying');

const sourceRows = [
  {
    id: 'AKB15-S740',
    title: 'AKB48 Official Blog：2008年5月26日劇場1000回公演紀念回顧',
    url: 'https://ameblo.jp/akihabara48/entry-10100284742.html',
    published_at: null,
    source_level: 'A_official_theater_manager_retrospective_directly_opened_publication_timestamp_unconfirmed',
    observed_via: '直接開啟AKB48官方博客中劇場支配人戶賀崎智信署名的回顧。正文指2008-05-26由2005-12-08劇場初日數至第1000回，並列出當年兩年五個月的時間跨度；原頁未顯示可確認的發文時間。作者把超過24萬寫作累計到場計算，未提供方法或逐場數據，不能解讀成獨立訪客。文章點名四名畢業成員及Team B兩名成員到場慶祝，但不列當晚完整演出者名冊。',
    claims: ['AKB15-C724', 'AKB15-C725', 'AKB15-C726'],
  },
  {
    id: 'AKB15-S741',
    title: 'AKB48 Official Blog：2010年劇場2000回回顧與計數排除項',
    url: 'https://ameblo.jp/akihabara48/entry-10603775212.html',
    published_at: '2010-07-28',
    source_level: 'A_official_theater_manager_retrospective_directly_opened',
    observed_via: '直接開啟官方劇場支配人2010-07-28回顧。文章稱當日AKB48劇場公演達2000回，明列不含SDN48、SKE48及特別公演，並連回1000回文章；這只界定2010年2000回的排除文字，不能倒推為2008年1000回採用完全相同的計數口徑。',
    claims: ['AKB15-C727'],
  },
  {
    id: 'AKB15-S742',
    title: 'AKB48＠メモリスト：2008年5月26日劇場1000回紀念公演現場記錄',
    url: 'https://akb48.blog.fc2.com/blog-entry-1197.html',
    published_at: '2008-05-26T23:50:00+09:00',
    source_level: 'B_contemporaneous_attendee_report_directly_opened_secondary_evidence',
    observed_via: '直接開啟當晚23:50刊出的現場整理。報告將演出標為Team A 4th Revival第35回，記錄常規本篇後加演五首Team A 1st Stage unit曲，最後全員演唱「桜の花びらたち」；這是單一現場報告所見，不是官方完整cast或每位玩家的觀看經驗。報告含逐字轉錄及即場觀感，本研究只作短篇改述，不把未經第二來源逐字核對的對話當作官方逐字稿。',
    claims: ['AKB15-C728'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C724',
    claim: 'AKB48官方劇場支配人回顧記錄：由2005-12-08劇場初日計，2008-05-26達劇場公演第1000回；原文把間隔概括為兩年五個月。這是官方當事方回顧，不提供可重算的逐場清單。',
    source_ids: ['AKB15-S740'], event_date: '2008-05-26', known_since: '2008-05-26',
    verification_status: 'Direct official retrospective states the date and milestone; full counting ledger not supplied.',
    scope: 'A dated group-level milestone; no player attendance or individual active roster is inferred.',
  },
  {
    id: 'AKB15-C725',
    claim: '同一官方回顧把劇場開幕以來到場人次描述為超過24萬的「計算」；沒有審計口徑、逐場數據或去重訪客數，故只保留為管理方的累計估算，不等於24萬名不同粉絲。',
    source_ids: ['AKB15-S740'], event_date: '2008-05-26', known_since: '2008-05-26',
    verification_status: 'Attributed to the theater manager’s official retrospective; method and unique-person count unknown.',
    scope: 'Never convert an estimated cumulative attendance figure into unique people, reach or player familiarity.',
  },
  {
    id: 'AKB15-C726',
    claim: '官方劇場支配人回顧點名折井あゆみ、渡邊志穂、星野みちる、増山加弥乃四名已畢業成員，以及Team B的浦野一美、平嶋夏海到場慶祝；這只支持文中所列的回場脈絡，不是當晚完整演出名單。',
    source_ids: ['AKB15-S740'], event_date: '2008-05-26', known_since: '2008-05-26',
    verification_status: 'Official theater-manager account names four graduates and two Team B members; full cast unknown.',
    scope: 'Alumni remain former members; do not reactivate their membership interval or count them as active AKB members in 2008.',
  },
  {
    id: 'AKB15-C727',
    claim: '2010年官方2000回回顧明列該次統計排除SKE48、SDN48及特別公演，並連結至1000回回顧；它沒有明言2008年1000回的每項納入／排除規則，故不得把2010條文倒推為2008口徑。',
    source_ids: ['AKB15-S741'], event_date: '2010-07-28', known_since: '2010-07-28',
    verification_status: 'Direct official retrospective states the 2000-show exclusions only; the 1000-show ledger scope remains unknown.',
    scope: 'Use as a later callback and uncertainty constraint, not as a retrospective definition of the earlier count.',
  },
  {
    id: 'AKB15-C728',
    claim: '一篇2008-05-26當晚刊出的AKB48＠メモリスト現場記錄，把1000回公演描述為Team A「ただいま、恋愛中」復活公演第35回，並記錄本篇後的五首Team A 1st Stage unit曲及最後的「桜の花びらたち」。這是單一現場報告，非完整官方節目單。',
    source_ids: ['AKB15-S742'], event_date: '2008-05-26', known_since: '2008-05-26',
    verification_status: 'Directly opened contemporaneous attendee report; lineup and programme are source-bounded eyewitness notes.',
    scope: 'Paraphrase the report; do not reproduce long dialogue, infer full attendance, or claim all fans saw the event.',
  },
];

const eventRow = {
  id: 'akb-2008-theater-1000th-performance-and-alumni-return', generation: null,
  group_relation: 'AKB48 Theater marks its 1,000th performance; a theater-manager account records former members returning for the occasion',
  member_ids: [], member_names_ja: [], event_date: '2008-05-26', known_since: '2008-05-26',
  kind: 'theater_performance_milestone_and_alumni_reunion',
  source_ids: ['AKB15-S740','AKB15-S741','AKB15-S742'],
  claim_ids: ['AKB15-C724','AKB15-C725','AKB15-C726','AKB15-C727','AKB15-C728'],
  verification_status: 'Official manager retrospective establishes the milestone/date and named alumni context; a same-day attendee report adds programme details. Counting ledger, complete cast and event-level headcount remain unknown.',
  actual_attendance: 'Player attendance is unknown. The manager’s >240,000 figure is an attributed cumulative estimate since opening, not event attendance or unique people.',
  playability: 'research_only; no ticket route, draw odds, player attendance, memory state, save or replay has been implemented',
  scope_note: 'Group-level shared topic. The four named graduates remain alumni; do not treat them as current members or infer the full active cast. The 2010 2000th-show exclusions are not projected backwards onto the 2008 tally.',
  related_event_ids: ['akb-2008-team-a-5th-stage-opening','akb-2008-team-k-fourth-stage-opening-final-bell','akb-2006-2008-theater-ticket-access-transition-retrospective'],
};

for (const row of sourceRows) {
  const old = sources.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error('Conflicting source: ' + row.id);
  if (!old) sources.push(row);
}
for (const row of claimRows) {
  const old = claims.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error('Conflicting claim: ' + row.id);
  if (!old) claims.push(row);
}
{
  const old = events.find((item) => item.id === eventRow.id);
  if (old && JSON.stringify(old) !== JSON.stringify(eventRow)) throw new Error('Conflicting group event: ' + eventRow.id);
  if (!old) events.push(eventRow);
}

const historyRow = {
  id: 'H127', subject: '2008年AKB48劇場1000回公演與畢業成員回場', year_range: '2008–2010',
  claim_ids: claimRows.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Official theater-manager retrospectives establish the 2008 1,000th-show date and alumni context; a contemporaneous attendee report adds programme details. The >240,000 figure is an attributed cumulative estimate, not unique visitors or event attendance; the 2010 counting exclusions are not projected backwards. Player encounter drafts remain research-only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Record the 2008-05-26 milestone as a group event, distinguish the theater manager’s estimate of over 240,000 cumulative visits from unique people and the event audience, and keep the four explicitly named alumni out of active 2008 membership. Attribute programme detail to the same-day attendee report; do not treat its transcript as an official complete setlist. The 2010 2000th-show exclusions do not define the earlier 1000th tally. Leave ticket rules, full cast, event attendance and player access unknown. Offer old fan, regional/current student/worker, later-report reader, no-ticket and opt-out story paths only as research drafts; no runtime/save/replay integration.',
  evidence: [
    ...claimRows.map((row) => pack + '/claims.json#' + row.id),
    ...sourceRows.map((row) => pack + '/sources.json#' + row.id),
    pack + '/events.json#' + eventRow.id,
    'docs/research/akb-2008-theater-1000th-performance-h127.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds three sources, five claims and one group event; no member-specific topic or new member-year is asserted. Story options remain research-only; no runtime or save changes.',
};
const existing = matrix.rows.find((row) => row.id === 'H127');
if (existing && JSON.stringify(existing) !== JSON.stringify(historyRow)) throw new Error('Conflicting H127 acceptance matrix row');
if (!existing) matrix.rows.push(historyRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = Math.max(matrix.counts.checks, matrix.rows.length - 1);
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write('config/qa/history-interaction-matrix.json', matrix);
const result = {
  batch: 'H127', sources_added: sourceRows.length, claims_added: claimRows.length,
  group_events_added: 1, member_topic_rows_added: 0, new_unique_member_years: 0,
  prior_known_member_year_records: 641, known_verified_member_year_records: 641,
  matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap, research_only: true,
};
write(summaryPath, result);
console.log(JSON.stringify(result));
