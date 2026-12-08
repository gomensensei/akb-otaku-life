import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const snapshot = 'output/recovery/pre-h230-2026-11-03';
const filesToSnapshot = [
  `${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'output/r15/research-validation.json', 'output/r15-summary.json',
  'PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const writeJson = (file, value) => write(file, `${JSON.stringify(value, null, 2)}\n`);
const check = (condition, message) => { if (!condition) throw new Error(message); };

const sources = JSON.parse(read(`${base}/sources.json`));
const claims = JSON.parse(read(`${base}/claims.json`));
const events = JSON.parse(read(`${base}/events.json`));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
check(sources.length === 1224 && claims.length === 1221 && events.length === 993, 'H230 requires the verified H229 baseline.');
check(matrix.rows.length === 230 && matrix.counts.checks === 229 && matrix.counts.gap === 213, 'H230 requires the H229 matrix baseline.');
check(!resolve(root, snapshot) || !filesToSnapshot.some((file) => file.startsWith(snapshot)), 'Invalid snapshot manifest.');
check(!sources.some((row) => ['AKB15-S1226','AKB15-S1227','AKB15-S1228'].includes(row.id)), 'H230 source IDs already exist.');
check(!claims.some((row) => ['AKB15-C1222','AKB15-C1223','AKB15-C1224'].includes(row.id)), 'H230 claim IDs already exist.');
check(!events.some((row) => ['akb-2026-bpcj-akb1ji59-archive-access-route'].includes(row.id)), 'H230 event ID already exists.');
check(!matrix.rows.some((row) => row.id === 'H230'), 'H230 matrix row already exists.');
for (const url of [
  'https://ameblo.jp/akihabara48/entry-10067319732.html',
  'https://www.bpcj.or.jp/info/consolehall',
  'https://www.bpcj.or.jp/news/20261026',
]) check(!sources.some((row) => row.url === url), `H230 URL already present: ${url}`);

const snapshotPath = resolve(root, snapshot);
mkdirSync(snapshotPath, { recursive: true });
for (const file of filesToSnapshot) {
  const target = resolve(snapshotPath, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}

const addedSources = [
  {
    id: 'AKB15-S1226',
    title: 'AKB48 Official Blog：『AKB１じ５９ふん！』放送開始與關東地區播出告知',
    url: 'https://ameblo.jp/akihabara48/entry-10067319732.html',
    published_at: null,
    publication_date_status: 'The opened Ameba entry does not show its original publication timestamp; it announces the Jan 24 Thursday program start and a 25:59 weekly slot.',
    retrieved_at: '2026-11-03',
    source_level: 'A_primary_organization_announcement',
    observed_via: 'Directly opened AKB48 Official Blog entry. It identifies AKB1じ59ふん! as the group’s first crown program, announces a Jan 24 Thursday start at 25:59 every Thursday, explicitly limits broadcasting to 関東地区, and invites viewers to watch in real time. The page is an advance announcement, not proof that each scheduled episode aired, that any household received it, or that a player watched it.',
    content_sensitivity: 'Public broadcast notice; limited metadata and paraphrase only.',
    rights_status: 'Metadata and limited paraphrase only; no article images, program footage, or music mirrored.',
    claims: ['AKB15-C1222'],
  },
  {
    id: 'AKB15-S1227',
    title: '放送ライブラリー：視聴ホール的館內個人視聽安排',
    url: 'https://www.bpcj.or.jp/info/consolehall',
    published_at: null,
    publication_date_status: 'Current facility information; page publication or last-update date is not displayed.',
    retrieved_at: '2026-11-03',
    source_level: 'A_primary_archive_facility_access_information',
    observed_via: 'Directly opened the official viewing-hall page. It describes individual viewing booths, gives the Yokohama facility address, states free admission, and lists 10:00–17:00 hours with Mondays closed (or the next weekday when Monday is a holiday). The matching programme page instructs users to select it by programme ID at an in-house viewing booth. These pages establish a documented facility route, not a specific player visit or a permanent promise of future availability.',
    content_sensitivity: 'Public facility access metadata only.',
    rights_status: 'Metadata and limited paraphrase only; no archived programme content mirrored.',
    claims: ['AKB15-C1223'],
  },
  {
    id: 'AKB15-S1228',
    title: '放送ライブラリー：館外公共施設的節目視聽服務暫停公告（2026-10-26）',
    url: 'https://www.bpcj.or.jp/news/20261026',
    published_at: '2026-10-26',
    publication_date_status: 'Official notice dated 2026-10-26.',
    retrieved_at: '2026-11-03',
    source_level: 'A_primary_archive_service_notice',
    observed_via: 'Directly opened the official notice and the linked archive-network page. The notice says the out-of-building national programme archive network and individual viewing service at public facilities are paused for a security-system inspection, while in-house viewing at the Yokohama Broadcast Library continues as usual. The pause/resumption date and eligibility of this specific title at each partner facility are not established.',
    content_sensitivity: 'Public service-status notice; no personal information.',
    rights_status: 'Metadata and limited paraphrase only.',
    claims: ['AKB15-C1224'],
  },
];

const addedClaims = [
  {
    id: 'AKB15-C1222',
    claim: 'AKB48 Official Blog預告《AKB1じ59ふん！》於1月24日（星期四）開始、逢星期四25:59播出，並明言「関東地区のみの放送」。放送ライブラリー原有目錄則列2008-01-24 01:59–02:29；兩種日期／時刻寫法不相同。官方篇是播出預告，館藏目錄是節目記錄，未找到日本テレビ原始播出日誌裁定兩者關係；不把任何時間當作玩家精準收看觸發。',
    source_ids: ['AKB15-S1226', 'AKB15-S366'],
    event_date: '2008-01-24',
    known_since: null,
    date_precision: 'Official post states Jan 24 Thursday at 25:59; BPCJ catalogue records Jan 24 at 01:59–02:29. The original post date and correspondence between the calendar-time notations remain unknown.',
    verification_status: 'verified_official_kanto_only_advance_notice_and_archive_time_notation_conflict',
    claim_type: 'KANTO_LIMITED_FIRST_CROWN_PROGRAM_ANNOUNCEMENT',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Use 関東地区のみ as the exact official wording; do not infer a prefecture list, reception, household access, overseas availability, player viewing, or resolve the time notation without a station record.',
  },
  {
    id: 'AKB15-C1223',
    claim: '截至2026-11-03，放送ライブラリー節目頁提供ID 200655供館內視聽席選片；橫濱館資料列個人視聽席、免費入館、10:00–17:00開館及星期一休館（遇假日順延）。這只證明官方目前列出一條館內回看入口，不代表玩家曾到訪、節目一定可在其他館點播放或未來長期不變。',
    source_ids: ['AKB15-S366', 'AKB15-S1227'],
    event_date: '2026-11-03',
    known_since: '2026-11-03',
    date_precision: 'Catalogue and facility pages directly inspected on 2026-11-03; page-update dates are not shown.',
    verification_status: 'verified_current_in_house_archive_listing_and_facility_hours_as_of_2026_11_03',
    claim_type: 'BPCJ_YOKOHAMA_IN_HOUSE_ARCHIVE_ACCESS',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Treat as an optional retrospective access route with travel, opening hours and future-availability constraints; not as online viewing or proof of player use.',
  },
  {
    id: 'AKB15-C1224',
    claim: '放送ライブラリー於2026-10-26公告暫停館外「全国放送番組アーカイブ・ネットワーク」及公共設施內個別視聽服務，理由是進行相關系統安全檢查；公告同時表示橫濱放送ライブラリー館內視聽照常。復常日期、個別節目在各參加館的可用性均未知；此為截至2026-11-03的可變服務狀態，不是2008年史實。',
    source_ids: ['AKB15-S1228'],
    event_date: '2026-10-26',
    known_since: '2026-10-26',
    date_precision: 'Notice is dated 2026-10-26; service end date and resumption date are not stated.',
    verification_status: 'verified_official_temporary_out_of_facility_service_pause_as_of_2026_11_03',
    claim_type: 'BPCJ_OUT_OF_FACILITY_ARCHIVE_PAUSE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Time-sensitive service state; do not project the pause into later dates or treat it as a permanent loss of regional access.',
  },
];

const addedEvents = [];

sources.push(...addedSources);
claims.push(...addedClaims);
events.push(...addedEvents);
const archiveSource = sources.find((row) => row.id === 'AKB15-S366');
check(archiveSource && archiveSource.url === 'https://www.bpcj.or.jp/program/detail/200655/', 'Expected BPCJ archive source AKB15-S366 to remain in the corpus.');
archiveSource.claims = [...new Set([...archiveSource.claims, 'AKB15-C1222', 'AKB15-C1223'])];
const firstEpisode = events.find((row) => row.id === 'akb-2008-akb-1ji59-first-broadcast');
check(firstEpisode && firstEpisode.member_ids.length === 4, 'Expected the existing first-episode event with its four sourced member rows.');
firstEpisode.source_ids = [...new Set([...firstEpisode.source_ids, 'AKB15-S1226', 'AKB15-S1227', 'AKB15-S1228'])];
firstEpisode.claim_ids = [...new Set([...firstEpisode.claim_ids, 'AKB15-C1222', 'AKB15-C1223', 'AKB15-C1224'])];
firstEpisode.verification_status += '; H230 adds the contemporaneous official Kanto-only advance announcement and preserves its 25:59 time notation separately from the archive catalogue time.';
firstEpisode.playability = 'research_only; player may watch if broadcast is accessible, record only if their household has equipment, hear about it from a friend later, or skip because of sleep, school, work, family or region';
firstEpisode.scope_note += ' H230 preserves the official notice’s Kanto-only wording and 1月24日25:59 slot; the existing archive record lists 1月24日01:59–02:29, and no station as-run record resolves the calendar-date/time notation. The existing four named episode participants remain sourced from C357; H230 adds no member rows. As a later access note, the BPCJ catalogue and facility page list optional in-house Yokohama viewing, while its 2026-10-26 notice pauses out-of-facility individual viewing; this later route is not an event in 2008.';
matrix.rows.push({
  id: 'H230',
  subject: '《AKB1じ59ふん！》關東限定播出、首回日期表記差異與橫濱館內回看路徑',
  year_range: '2008／2026 archive access',
  claim_ids: addedClaims.map((row) => row.id),
  claim_source: `${base}/claims.json`,
  research_status: 'Directly reviewed the contemporaneous official AKB48 Kanto-only advance announcement, the BPCJ first-episode catalogue, the Yokohama in-house viewing information, and the Oct 26, 2026 external-service pause notice. The blog’s Jan 24 25:59 and catalogue’s Jan 24 01:59 date notations do not align; no station as-run record resolved them.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official Kanto-only wording and the two first-episode date/time notations attributed and separate; do not infer a full prefecture map, household reception, player awareness, or actual player viewing. A current optional Yokohama archive route is supported by the official catalogue/facility pages; keep the Oct 26, 2026 out-of-facility viewing pause time-bounded and recheck before runtime use. Do not infer member participation or create member-year rows from the group programme summary. Research only; runtime/save/replay unchanged.',
  evidence: [
    ...addedSources.map((row) => `${base}/sources.json#${row.id}`),
    ...addedClaims.map((row) => `${base}/claims.json#${row.id}`),
    ...addedEvents.map((row) => `${base}/events.json#${row.id}`),
    `${base}/events.json#akb-2008-akb-1ji59-first-broadcast`,
    'docs/research/akb-2008-akb1ji59-kanto-and-archive-route-h230.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds three sources and three claims and enriches the existing first-episode group event with regional and later archive-access evidence; adds no new group event, member-event rows, member-years, runtime, save, replay or engine changes.',
});
matrix.date = '2026-11-03';
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.length - 1,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
const oldMatrixCounts = 'historyMatrix.counts.rows === 230 && historyMatrix.counts.checks === 229 && historyMatrix.counts.gap === 213';
const newMatrixCounts = 'historyMatrix.counts.rows === 231 && historyMatrix.counts.checks === 230 && historyMatrix.counts.gap === 214';
check(validator.includes(oldMatrixCounts), 'H229 matrix-count assertions not found in validator.');
validator = validator.replaceAll(oldMatrixCounts, newMatrixCounts);
const oldCorpusCounts = 'sources.length === 1224 && claims.length === 1221 && groupEvents.length === 993';
const newCorpusCounts = 'sources.length === 1227 && claims.length === 1224 && groupEvents.length === 993';
check(validator.includes(oldCorpusCounts), 'H229 corpus-count assertions not found in validator.');
validator = validator.replaceAll(oldCorpusCounts, newCorpusCounts);
const insertion = "check('H229 conflicting Kohaku Flash rebroadcast listings stay attributed and unresolved', () => {";
check(validator.includes(insertion), 'H229 validator insertion point is missing.');
const h230Check = `check('H230 preserves the Kanto-only programme route, unresolved schedule notation, and time-bounded archive access', () => {\n  const row = historyMatrix.rows.find((entry) => entry.id === 'H230');\n  const official = sources.find((entry) => entry.id === 'AKB15-S1226');\n  const catalogue = sources.find((entry) => entry.id === 'AKB15-S366');\n  const facility = sources.find((entry) => entry.id === 'AKB15-S1227');\n  const pause = sources.find((entry) => entry.id === 'AKB15-S1228');\n  const officialClaim = claims.find((entry) => entry.id === 'AKB15-C1222');\n  const archiveClaim = claims.find((entry) => entry.id === 'AKB15-C1223');\n  const existingBroadcast = groupEvents.find((entry) => entry.id === 'akb-2008-akb-1ji59-first-broadcast');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2008-akb1ji59-kanto-and-archive-route-h230.md'), 'utf8');\n  requireValue(row?.claim_ids.join('|') === 'AKB15-C1222|AKB15-C1223|AKB15-C1224' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H230 remains one research-only matrix gap');\n  requireValue(official?.url === 'https://ameblo.jp/akihabara48/entry-10067319732.html' && official.observed_via.includes('25:59') && official.observed_via.includes('関東地区') && catalogue?.url === 'https://www.bpcj.or.jp/program/detail/200655/' && catalogue.observed_via.includes('2008-01-24 01:59–02:29'), 'H230 keeps the official schedule and existing archive metadata attributed');\n  requireValue(facility?.url === 'https://www.bpcj.or.jp/info/consolehall' && pause?.url === 'https://www.bpcj.or.jp/news/20261026' && pause.observed_via.includes('in-house viewing at the Yokohama Broadcast Library continues'), 'H230 records the location-based route and dated service pause');\n  requireValue(officialClaim?.source_ids.join('|') === 'AKB15-S1226|AKB15-S366' && officialClaim.claim.includes('関東地区') && archiveClaim?.claim.includes('ID 200655'), 'H230 preserves region scope and uses the existing programme catalogue');\n  requireValue(existingBroadcast?.source_ids.includes('AKB15-S1226') && existingBroadcast.source_ids.includes('AKB15-S1227') && existingBroadcast.source_ids.includes('AKB15-S1228') && existingBroadcast.claim_ids.includes('AKB15-C1222') && existingBroadcast.claim_ids.includes('AKB15-C1223') && existingBroadcast.claim_ids.includes('AKB15-C1224') && existingBroadcast.member_ids.length === 4 && existingBroadcast.playability === 'research_only; player may watch if broadcast is accessible, record only if their household has equipment, hear about it from a friend later, or skip because of sleep, school, work, family or region', 'H230 enriches the existing broadcast event without duplicating its four member rows or changing its optional access path');\n  requireValue(sources.length === 1227 && claims.length === 1224 && groupEvents.length === 993 && memberEvents.length === 3684 && historyMatrix.counts.rows === 231 && historyMatrix.counts.checks === 230 && historyMatrix.counts.gap === 214, 'H230 totals add three sources and three claims with no new group or member rows');\n  requireValue(report.includes('關東地區限定') && report.includes('一個日曆日') && report.includes('館外公共設施服務暫停') && report.includes('未接入runtime'), 'H230 report preserves access boundaries and does not claim implementation');\n});\n\n`;
validator = validator.replace(insertion, `${h230Check}${insertion}`);

writeJson(`${base}/sources.json`, sources);
writeJson(`${base}/claims.json`, claims);
writeJson(`${base}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write(validatorPath, validator);
console.log('H230 applied with recovery snapshot: +3 sources, +3 claims; enriched one existing group event; 0 new group/member rows or years; no runtime changes.');
