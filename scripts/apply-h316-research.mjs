import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (name) => JSON.parse(readFileSync(path.resolve(root, files[name]), 'utf8'));
const write = (name, value) => writeFileSync(path.resolve(root, files[name]), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read('sources');
const claims = read('claims');
const events = read('events');
const memberEvents = read('members');
const matrix = read('matrix');
const summary = read('summary');
const validation = read('validation');
const baseline = { sources: 1365, claims: 1373, events: 1070, members: 3989, rows: 303, checks: 302, gaps: 286, years: 989, dateFacts: 2586, passed: 317 };
const coverage = JSON.parse(readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8'));
const roster = JSON.parse(readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-roster-register.json'), 'utf8'));
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || memberEvents.length !== baseline.members ||
    matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks || matrix.counts.gap !== baseline.gaps ||
    coverage.counts.known_verified_member_year_records !== baseline.years || coverage.counts.verified_member_year_denominator !== null ||
    roster.counts.member_date_evidence_facts !== baseline.dateFacts || validation.passed !== baseline.passed || validation.failed !== 0) {
  throw new Error('H316 baseline changed; refusing to apply to an unexpected corpus.');
}

const ids = { sourceArchive: 'AKB15-S1367', sourceAkb: 'AKB15-S1368', claimArchive: 'AKB15-C1374', claimAkb: 'AKB15-C1375', event: 'akb-2009-music-station-super-live-appearance', matrix: 'H316' };
const archiveUrl = 'https://www.tv-asahi.co.jp/music/contents/m_lineup/backnumber/?p=52';
const akbUrl = 'https://www.akb48.co.jp/news/detailpage/5934';
if ([ids.sourceArchive, ids.sourceAkb].some((id) => sources.some((x) => x.id === id)) ||
    [archiveUrl, akbUrl].some((url) => sources.some((x) => x.url === url)) ||
    [ids.claimArchive, ids.claimAkb].some((id) => claims.some((x) => x.id === id)) ||
    events.some((x) => x.id === ids.event) || matrix.rows.some((x) => x.id === ids.matrix)) {
  throw new Error('H316 identifiers already exist; refusing duplicate apply.');
}

const backupDir = path.resolve(root, 'output/r15/backups/h316-before-apply');
mkdirSync(backupDir, { recursive: false });
for (const [name, relative] of Object.entries(files)) {
  const from = path.resolve(root, relative);
  const to = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}

const sourcesAdded = [
  {
    id: ids.sourceArchive,
    title: 'テレビ朝日公式アーカイブ：MUSIC STATION 2009-12-25出演者ラインアップ',
    url: archiveUrl,
    published_at: null,
    publication_date_status: 'The directly opened official back-number page records the historical broadcast date 2009-12-25; the page itself has no publication timestamp.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_broadcast_archive_directly_opened',
    observed_via: 'Directly opened TV Asahi MUSIC STATION back-number archive. Its 2009-12-25 entry lists AKB48 among the program lineup. The archive does not identify the song, individual AKB48 lineup, audience/viewer count, or which regions and households could receive or watch the broadcast.',
    content_sensitivity: 'Public programme lineup; no private information.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claimArchive],
    retrieval_status: 'Official TV Asahi archive directly opened; date and AKB48 lineup listing are visible. The linked legacy lineup detail page contains no additional machine-readable song or member roster in the retrieved text.',
  },
  {
    id: ids.sourceAkb,
    title: 'AKB48公式ニュース検索索引抜粋：メリークリスマス！（2009-12-25）',
    url: akbUrl,
    published_at: '2009-12-25',
    publication_date_status: 'The official search-result excerpt displays 2009.12.25; direct article retrieval returned cache miss.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_search_result_only_direct_article_cache_miss',
    observed_via: 'Official AKB48 news search-result excerpt for 「メリークリスマス！」 says AKB48 appeared at MUSIC STATION SUPER LIVE with 48 members and that staff watched from the theater. Direct opening of the article returned cache miss. Preserve the 48-member count only as an attributed indexed-page assertion; the excerpt does not name those people and is not a final cast list.',
    content_sensitivity: 'Public group event report excerpt; no private information.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claimAkb],
    retrieval_status: 'Search-index excerpt from the official news page only; direct article page returned cache miss. Do not use it to infer a named 48-person roster, song, attendance or viewers.',
  },
];
const claimsAdded = [
  {
    id: ids.claimArchive,
    claim: 'テレビ朝日「MUSIC STATION」公式バックナンバーの2009-12-25欄にAKB48が出演者として掲載されている。これは当該放送回のAKB48出演者リスト掲載を確認するが、披露曲、個別の出演メンバー、観覧者数、視聴者数、地域ごとの受信可否、プレイヤー本人の視聴は確定しない。',
    source_ids: [ids.sourceArchive],
    event_date: '2009-12-25',
    known_since: '2009-12-25',
    valid_from: null,
    valid_to: null,
    date_precision: 'The TV Asahi archive directly lists the broadcast under 2009/12/25; it is a historical programme index, not a timestamp for when a particular viewer learned of it.',
    verification_status: 'One directly opened TV Asahi official back-number archive records AKB48 in the 2009-12-25 programme lineup.',
    claim_type: '2009_MUSIC_STATION_SUPER_LIVE_AKB48_LINEUP_LISTING',
    module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'Public broadcast archive; no private information.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Keep this as one group-level broadcast lineup record. No song title, member-by-member cast, audience count, regional reception, player viewing, recording, or subsequent memory is established by the archive.',
    content_review_status: 'Fictional players may watch if their schedule and household access allow, miss it because of work, school or family plans, or hear of it later. These are optional player paths, not reported real fan reactions. No route or memory is implemented.',
  },
  {
    id: ids.claimAkb,
    claim: 'AKB48官方新聞「メリークリスマス！」的搜尋索引摘錄顯示日期2009-12-25，並稱AKB48以48名出演MUSIC STATION SUPER LIVE；同一摘錄提及工作人員在劇場觀看。原頁本輪cache miss，故48名及劇場觀看只以官方索引摘錄所述歸因保存；無成員姓名名單、曲目、觀眾數或全體粉絲觀看證據。',
    source_ids: [ids.sourceAkb],
    event_date: '2009-12-25',
    known_since: '2009-12-25',
    valid_from: null,
    valid_to: null,
    date_precision: 'The official AKB48 page date and text are visible in a search-index excerpt only; direct page opening returned cache miss.',
    verification_status: 'Official first-party search-index excerpt only; retain the 48-member and theater-viewing statements as attributed page text, not as a named roster or independently opened article.',
    claim_type: '2009_AKB48_OFFICIAL_POST_BROADCAST_INDEX_EXCERPT',
    module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'Public group report excerpt; no private information.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The directly opened TV Asahi archive independently establishes that AKB48 is listed for the dated programme. The indexed AKB48 page adds an attributed 48-member statement but does not reveal names; do not materialize 48 individual member rows or treat it as a roster.',
    content_review_status: 'A player seeing the broadcast or later report is fictional and optional. Do not imply that the AKB48 staff statement represents all fans, that all members were personally present, or that any member saw or responded to a particular player.',
  },
];
const groupEvent = {
  id: ids.event,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2009-12-25',
  known_since: '2009-12-25',
  kind: 'official_tv_music_special_archive_records_group_lineup',
  source_ids: [ids.sourceArchive, ids.sourceAkb],
  claim_ids: [ids.claimArchive, ids.claimAkb],
  status_timeline: [
    { status: 'official_tv_archive_lists_AKB48_in_the_program_lineup', date: '2009-12-25', source_ids: [ids.sourceArchive], note: 'Directly opened TV Asahi archive entry; no song or individual cast list is exposed in the retrieved archive text.' },
    { status: 'official_AKB_post_broadcast_report_visible_as_search_excerpt', date: '2009-12-25', source_ids: [ids.sourceAkb], note: 'Search-index excerpt says 48 members appeared and staff watched from the theater; original news page could not be directly retrieved.' },
  ],
  verification_status: 'The directly opened TV Asahi official archive lists AKB48 in the 2009-12-25 programme lineup. The AKB48 official page is available only as a search excerpt and attributes a 48-member appearance; that number is not a named cast roster.',
  actual_attendance: 'AKB48 group appearance is listed in the official TV Asahi archive. Player viewing, recording, or access is not established. The 48-member count is attributed to an official page search excerpt and is not expanded into named participants.',
  playability: 'Research-only story design: a fictional player may watch or record if the schedule, household and broadcast access allow, be occupied by work/school/family plans, hear about the appearance later, or ignore it. Later entrants may discover the group archive if accessible. No broadcast access, viewing, encounter, memory, stat change or save/replay behavior is implemented.',
  scope_note: 'Group-only event. TV Asahi archive supplies date and AKB48 lineup listing; it does not state a song or AKB48 member roster. The official AKB post-broadcast report contributes only a search-index excerpt stating 48 members and staff viewing at the theater. Do not infer all 48 identities, audience/viewer numbers, nationwide reception, player viewing, or fan consensus.',
};

sources.push(...sourcesAdded);
claims.push(...claimsAdded);
events.push(groupEvent);
matrix.rows.push({
  id: ids.matrix,
  subject: '2009-12-25 MUSIC STATION SUPER LIVE：AKB48出演記錄與玩家收看落差',
  year_range: '2009-12-25 programme listing; official AKB48 report available as a search-index excerpt only',
  claim_ids: [ids.claimArchive, ids.claimAkb],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'TV Asahi官方節目檔案直接列出AKB48；AKB48官方新聞索引摘錄另稱48名出演及工作人員在劇場觀看，但原頁未能直讀，48名不當作具名名單。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把2009-12-25節目列名作團體級史實；不得生成未核實歌名、48人具名演出名單或收視數。若將來實作，可依玩家當時年齡、時區／地域接收、家中電視可用性、工作／上學／家庭行程決定能否觀看；玩家可錄影、錯過、後來聽聞或略過。新入坑者可稍後才接觸資料。只有實際玩家接觸後才留記憶；不自動觀看或加粉絲度。runtime／存檔／replay未驗收。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1367',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1368',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1374',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1375',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2009-music-station-super-live-appearance',
    'docs/research/akb-2009-music-station-super-live-h316.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H316 research-only: two official sources (TV Asahi archive directly opened; AKB48 report search excerpt with direct-page cache miss), two claims, one group-only event; zero member candidates, verified member-years, identities or lifecycle dates. The broadcast is not implemented as a player encounter.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const validatorPath = path.resolve(root, files.validator);
let validatorText = readFileSync(validatorPath, 'utf8');
const validatorTotals = [
  [/sources\.length===1365/g, 'sources.length===1367'],
  [/claims\.length===1373/g, 'claims.length===1375'],
  [/groupEvents\.length===1070/g, 'groupEvents.length===1071'],
  [/historyMatrix\.counts\.rows===303/g, 'historyMatrix.counts.rows===304'],
  [/historyMatrix\.counts\.checks===302/g, 'historyMatrix.counts.checks===303'],
  [/historyMatrix\.counts\.gap===286/g, 'historyMatrix.counts.gap===287'],
];
for (const [pattern, replacement] of validatorTotals) validatorText = validatorText.replace(pattern, replacement);
if (!validatorText.includes('sources.length===1367') || !validatorText.includes('groupEvents.length===1071')) throw new Error('H316 validator aggregate update failed.');
const h315End = "check('H315 completes the scheduled roster map without turning plans into attendance'";
const checkStart = validatorText.indexOf(h315End);
if (checkStart < 0) throw new Error('H315 validator check missing.');
const nextResult = validatorText.indexOf('const result = {', checkStart);
if (nextResult < 0 || validatorText.includes("check('H316 confirms the 2009 year-end TV appearance as group-only research")) throw new Error('Unexpected validator tail or duplicate H316 test.');
const h316Test = `check('H316 confirms the 2009 year-end TV appearance as group-only research', () => {
 const tv=sources.find(x=>x.id==='AKB15-S1367'), akb=sources.find(x=>x.id==='AKB15-S1368');
 const tvClaim=claims.find(x=>x.id==='AKB15-C1374'), akbClaim=claims.find(x=>x.id==='AKB15-C1375');
 const event=groupEvents.find(x=>x.id==='akb-2009-music-station-super-live-appearance'), row=historyMatrix.rows.find(x=>x.id==='H316');
 const report=readFileSync(resolve(root,'docs/research/akb-2009-music-station-super-live-h316.md'),'utf8');
 requireValue(tv?.url==='https://www.tv-asahi.co.jp/music/contents/m_lineup/backnumber/?p=52'&&tv?.source_level==='A_official_broadcast_archive_directly_opened'&&tv.observed_via.includes('Directly opened')&&tv.observed_via.includes('2009-12-25')&&tv.observed_via.includes('does not identify the song'),'H316 TV Asahi source must establish the dated lineup without inventing song or cast details');
 requireValue(akb?.url==='https://www.akb48.co.jp/news/detailpage/5934'&&akb?.source_level==='A_official_search_result_only_direct_article_cache_miss'&&akb.retrieval_status.includes('cache miss')&&akb.observed_via.includes('48 members')&&akb.observed_via.includes('does not name'),'H316 AKB page must remain an attributed index excerpt, not an opened roster');
 requireValue(tvClaim?.source_ids.join('|')==='AKB15-S1367'&&tvClaim.event_date==='2009-12-25'&&tvClaim.claim.includes('披露曲')&&tvClaim.claim.includes('プレイヤー本人の視聴'),'H316 direct archive claim must separate the broadcast lineup from viewing and unknown details');
 requireValue(akbClaim?.source_ids.join('|')==='AKB15-S1368'&&akbClaim.verification_status.includes('search-index excerpt only')&&akbClaim.claim.includes('只以官方索引摘錄所述歸因'),'H316 48-member statement must retain its index-only provenance');
 requireValue(event?.event_date==='2009-12-25'&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.actual_attendance.includes('Player viewing')&&event.scope_note.includes('Do not infer all 48 identities'),'H316 event must remain group-only and not imply a player watched');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1374|AKB15-C1375'&&row.evidence.some(x=>x.includes('AKB15-S1367'))&&row.acceptance_contract.includes('錄影、錯過、後來聽聞或略過'),'H316 matrix must retain the access branches and runtime gap');
 requireValue(report.includes('2009-12-25')&&report.includes('具名成員名單')&&report.includes('即時收看')&&report.includes('research-only')&&report.includes('原頁未能直接開啟'),'H316 report must separate confirmed event, indexed excerpt and optional fictional access');
 requireValue(historyMatrix.counts.rows===304&&historyMatrix.counts.checks===303&&historyMatrix.counts.gap===287&&sources.length===1367&&claims.length===1375&&groupEvents.length===1071&&memberEvents.length===3989&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.source_member_event_candidate_rows===3989&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H316 aggregate totals must add no identities, member rows, years or lifecycle dates and preserve unknown denominator');
});
`;
validatorText = validatorText.slice(0, nextResult) + h316Test + validatorText.slice(nextResult);
writeFileSync(validatorPath, validatorText, 'utf8');

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.h316_sources_added = 2;
summary.h316_claims_added = 2;
summary.h316_group_events_added = 1;
summary.h316_member_event_candidates_added = 0;
summary.h316_member_years_added = 0;
summary.h316_runtime_changed = false;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
};
summary.latest_research_batch = 'H316';
summary.latest_research_batch_note = 'H316 adds the official TV Asahi archive listing of AKB48 in the 2009-12-25 MUSIC STATION programme and preserves an AKB48 official search-index excerpt stating a 48-member appearance with direct-page cache miss. One group event, no named cast or member rows, no player viewing, and no runtime implementation; frozen 0.11/save/replay unchanged.';
summary.h316_validator_expected_passed = 318;
write('sources', sources);
write('claims', claims);
write('events', events);
write('matrix', matrix);
write('summary', summary);
console.log(`H316 applied: ${sources.length} sources, ${claims.length} claims, ${events.length} group events, ${memberEvents.length} member rows; backup ${backupDir}`);
