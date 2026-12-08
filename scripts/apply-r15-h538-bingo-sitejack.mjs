import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H538-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'docs/research/akb-member-generation-coverage.md'];
const reportPath = 'docs/research/akb-2007-bingo-site-jack-online-promotion-h538.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const put = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(paths.sources);
const claims = json(paths.claims);
const events = json(paths.events);
const memberEvents = json(paths.memberEvents);
const coverage = json(paths.coverage);
const roster = json(paths.roster);
const matrix = json(paths.matrix);
const summary = json(paths.summary);
let validator = read(paths.validator);
const sourceIds = ['AKB15-S2127', 'AKB15-S2128'];
const claimId = 'AKB15-C2241';
const eventId = 'akb-2007-bingo-site-jack-online-video-promotion-scheduled';
const reportFile = resolve(root, reportPath);

ensure(summary.latest_research_batch === 'H537' && summary.h537_validated === true && summary.h537_validation_passed === 544 && summary.h537_validation_failed === 0, 'H538 requires the validated H537 baseline.');
ensure(sources.length === 2122 && claims.length === 2232 && events.length === 1588 && memberEvents.length === 5491 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3655 && matrix.counts.rows === 522 && matrix.counts.checks === 521 && matrix.counts.gap === 504, 'H538 baseline changed; inspect the current records before applying.');
ensure(!existsSync(backup) && !existsSync(reportFile) && !sources.some((row) => sourceIds.includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H538'), 'H538 data or backup already exists; do not overwrite it.');
ensure(events.some((row) => row.id === 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20') && events.some((row) => row.id === 'akb-bingo-single-ishimaru-handshake-event-2007-07-22'), 'Existing in-person BINGO! events are required for deduplicated linkage.');

mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(paths), ...docs]) {
  const target = resolve(backup, path.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, path), target);
}

sources.push({
  id: sourceIds[0],
  title: 'RBB TODAY：今夜AKB48がサイトジャックであなたに“BINGO!”',
  url: 'https://www.rbbtoday.com/article/2007/07/17/43485.html',
  published_at: '2007-07-17T15:15:00+09:00',
  publication_date_status: 'Contemporaneous article timestamp displayed on the directly opened page.',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_media_schedule_article_directly_opened',
  observed_via: 'Directly opened. The article announces a Sony Music Online Japan site takeover scheduled from midnight July 18 for 36 hours, with a full-length BINGO! video clip stream and member wallpaper giveaway. It also lists 18 single-selection members; this source does not establish that each person appeared in or operated the web promotion.',
  retrieval_status: 'Direct article text retrieved, dated July 17, 2007. It is a prospective schedule/announcement and does not verify that the site takeover ran as planned, that a particular viewer accessed it, or that the video or wallpaper was available in every region.',
  content_sensitivity: 'Public group promotion and release metadata only.',
  rights_status: 'Metadata and concise factual paraphrase only; no video, image, wallpaper, song lyrics or full article copied.',
  claims: [claimId],
});
sources.push({
  id: sourceIds[1],
  title: 'AKB48公式ディスコグラフィー：2007-07-18 4th single「BINGO!」',
  url: 'https://www.akb48.co.jp/about/discography/?category=2',
  published_at: null,
  publication_date_status: 'Living official catalogue; the page does not state a publication date.',
  retrieved_at: '2026-11-19',
  source_level: 'A_official_catalog_directly_opened',
  observed_via: 'Directly opened the official discography list. The 2007 section lists 2007-07-18 4th single「BINGO!」.',
  retrieval_status: 'The official catalogue entry was directly visible in the 2007 release list; it supports the release date and title, not the web promotion running or individual attendance.',
  content_sensitivity: 'Public discography metadata.',
  rights_status: 'Factual catalogue metadata and concise paraphrase only; no artwork, audio, lyrics or video copied.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: 'RBB TODAY published a July 17, 2007 schedule notice stating that AKB48 would take over Sony Music Online Japan from midnight on July 18 for a 36-hour BINGO! single promotion, including a full-length video-clip stream and member-wallpaper giveaway. The official AKB48 catalogue lists「BINGO!」as a July 18, 2007 release. The RBB notice also names 18 members selected for the single, but does not prove that they each appeared in the web promotion. No source checked here confirms the campaign actually ran, access eligibility, fees, regional availability, connection requirements, a player viewing it, or later replay availability.',
  source_ids: sourceIds,
  event_date: '2007-07-18',
  known_since: '2007-07-17T15:15:00+09:00',
  valid_from: null,
  valid_to: null,
  date_precision: 'The contemporaneous article is timestamped July 17 at 15:15 JST and schedules the campaign from midnight July 18 for 36 hours; no exact end timestamp or as-run evidence was found.',
  verification_status: 'The campaign details are a contemporaneous media report of a planned web promotion; the single release date is independently listed in the official AKB48 discography. Campaign execution and viewer access remain unverified.',
  claim_type: 'AKB48_2007_BINGO_SINGLE_SCHEDULED_WEBSITE_PROMOTION',
  module: 'FAN_MEDIA_ACCESS_AND_LIFE_CONSTRAINTS',
  sensitivity: 'normal',
  content_sensitivity: 'Public promotional schedule and release metadata; no private member or fan details.',
  rights_status: 'Factual metadata and concise paraphrase only; no copyrighted audiovisual material, wallpaper, lyrics, comments or full source text copied.',
  content_review_status: 'Keep this as an announced time-limited online discovery route, not proof the campaign ran or any player saw it. The 18-name single-selection roster is not a roster of web-promotion appearances. Geographic access, household internet/device, school/work schedules and later access are player variables only; no actual fees, platform rules, audience size or member interaction are inferred. Research-only.',
});

events.push({
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-07-18',
  known_since: '2007-07-17T15:15:00+09:00',
  date_precision: 'The RBB article schedules the start at midnight July 18 and a 36-hour window; no exact end timestamp or as-run record is available.',
  kind: 'scheduled_time_limited_web_video_and_wallpaper_promotion',
  title: '「BINGO!」發售日的網站限時公開企劃（預告）',
  venue: 'Sony Music Online Japan（線上企劃；地域可及性未核）',
  source_ids: sourceIds,
  claim_ids: [claimId],
  related_event_ids: ['akb-bingo-single-tower-shibuya-lottery-event-2007-07-20', 'akb-bingo-single-ishimaru-handshake-event-2007-07-22'],
  verification_status: 'Official catalogue confirms the single release date; RBB TODAY directly reports the planned 36-hour web promotion. No as-run capture or platform access terms were found.',
  actual_attendance: 'Not an in-person event. No count of viewers, downloads, eligible devices, unique visitors or player access is known.',
  event_access: 'The contemporaneous report names a Sony Music Online Japan web promotion and the planned video/wallpaper contents. No fee, sign-in, geographic restriction, bandwidth requirement or playback archive is documented in the sources checked; do not infer unrestricted or guaranteed access.',
  scope_note: 'One online promotional route linked to the July 18 BINGO! release and later in-person buyer events. The article names 18 single-selection members but does not establish individual web appearances; no member rows, identities, member-years or date-presence facts are added.',
  playability: 'research_only; future fictional routes can include noticing the announcement and trying to watch during the short window, being away at school/work, sharing a household computer, lacking suitable internet access, deciding it is not a priority, or only learning about the single later through another independently sourced route. These are player-life possibilities, not claims about 2007 households or the campaign outcome; no runtime, save or replay behavior is implemented.',
});

matrix.rows.push({
  id: 'H538',
  subject: '「BINGO!」發售日Sony Music Online Japan網站限時企劃（同期預告）',
  year_range: '2007-07-17/2007-07-19',
  claim_ids: [claimId],
  claim_source: paths.claims,
  research_status: '同期RBB報道一個預定36小時的線上MV／壁紙宣傳企劃；官方唱片目錄確認單曲日期／1新增主張／1群體事件／0成員列、身份、人年及日期presence；實際執行與觀看未核。',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '保留「預定」狀態：RBB TODAY直接報道自7月18日午夜起36小時、公開完整MV串流及成員桌布；AKB官方目錄確認「BINGO!」於7月18日發售。沒有活動實況、地區限制／開放、收費、設備條件、觀看人數或玩家接觸證據。RBB另列18名單曲選拔成員，但不可推作網站出演名單；無新增成員題材、人年、身份或日期presence。只作研究草稿，不代表runtime、存檔、replay或實玩。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2127',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2128',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2241',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-bingo-site-jack-online-video-promotion-scheduled',
    reportPath,
  ],
  note: '同時期預告可供設計有限時網上接觸分支；企劃實際執行、各地連線、個人觀看及後續重播unknown。',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.latest_research_batch = 'H538';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_source_count = sources.length;
summary.latest_batch_claim_count = claims.length;
summary.latest_batch_group_event_count = events.length;
summary.latest_batch_member_event_candidate_count = memberEvents.length;
summary.latest_batch_member_year_count = coverage.member_years.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_save_changed = false;
summary.latest_batch_replay_changed = false;
summary.latest_batch_runtime_verified = false;
summary.h538_sources_added = 2;
summary.h538_claims_added = 1;
summary.h538_group_events_added = 1;
summary.h538_group_events_updated = 0;
summary.h538_member_event_candidates_added = 0;
summary.h538_new_member_years_added = 0;
summary.h538_date_evidence_facts_added = 0;
summary.h538_identity_records_added = 0;
summary.h538_matrix_rows_added = 1;
summary.h538_runtime_changed = false;
summary.h538_validated = false;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;

const legacyH537 = "requireValue(sources.length===2122&&claims.length===2232&&groupEvents.length===1588&&memberEvents.length===5491&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&memberRosterRegister.date_evidence.length===3655&&historyMatrix.counts.rows===522&&historyMatrix.counts.checks===521&&historyMatrix.counts.gap===504&&latestResearchBatch==='H537'&&";
const continuedH537 = "requireValue(sources.length>=2122&&claims.length>=2232&&groupEvents.length>=1588&&memberEvents.length===5491&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&memberRosterRegister.date_evidence.length>=3655&&historyMatrix.counts.rows>=522&&historyMatrix.counts.checks>=521&&historyMatrix.counts.gap>=504&&(latestResearchBatch==='H537'||latestResearchBatch==='H538')&&";
ensure(validator.includes(legacyH537), 'Could not locate the exact H537 validator assertion; no validator changes applied.');
validator = validator.replace(legacyH537, continuedH537);
const topGate = "latestResearchBatch === 'H536' || latestResearchBatch === 'H537')) researchSummary.latest_research_batch = 'H516';";
const topGateNext = "latestResearchBatch === 'H536' || latestResearchBatch === 'H537' || latestResearchBatch === 'H538')) researchSummary.latest_research_batch = 'H516';";
ensure(validator.includes(topGate), 'Could not locate the cumulative H516 baseline gate.');
validator = validator.replace(topGate, topGateNext);
const h538Check = `
check('H538 preserves the scheduled BINGO! web promotion without implying as-run access', () => {
  const webSource = sources.find((row) => row.id === 'AKB15-S2127');
  const officialSource = sources.find((row) => row.id === 'AKB15-S2128');
  const claim = claims.find((row) => row.id === 'AKB15-C2241');
  const event = groupEvents.find((row) => row.id === 'akb-2007-bingo-site-jack-online-video-promotion-scheduled');
  const row = historyMatrix.rows.find((item) => item.id === 'H538');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-bingo-site-jack-online-promotion-h538.md'), 'utf8');
  requireValue(webSource?.url === 'https://www.rbbtoday.com/article/2007/07/17/43485.html' && webSource?.published_at === '2007-07-17T15:15:00+09:00' && webSource?.observed_via.includes('36 hours') && webSource?.retrieval_status.includes('does not verify that the site takeover ran as planned'), 'H538 needs the directly opened contemporaneous schedule and its prospective limit.');
  requireValue(officialSource?.source_level === 'A_official_catalog_directly_opened' && officialSource?.observed_via.includes('2007-07-18 4th single'), 'H538 needs the official catalogue release date.');
  requireValue(claim?.source_ids.join('|') === 'AKB15-S2127|AKB15-S2128' && claim?.event_date === '2007-07-18' && claim?.known_since === '2007-07-17T15:15:00+09:00' && claim?.claim.includes('does not prove that they each appeared') && claim?.claim.includes('No source checked here confirms the campaign actually ran'), 'H538 claim must not turn the schedule into as-run evidence.');
  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.related_event_ids.includes('akb-bingo-single-tower-shibuya-lottery-event-2007-07-20') && event?.playability.startsWith('research_only;') && event?.actual_attendance.includes('Not an in-person event'), 'H538 event must remain a linked, group-only research item.');
  requireValue(row?.claim_ids.join('|') === 'AKB15-C2241' && row?.runtime_status === 'gap' && row?.runtime_verified === false && row?.partial_mechanism_verified === false && row?.tested_engine === null && report.includes('research-only'), 'H538 matrix/report must remain an unimplemented research gap.');
  requireValue(sources.length === 2124 && claims.length === 2233 && groupEvents.length === 1589 && memberEvents.length === 5491 && coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && memberRosterRegister.date_evidence.length === 3655 && historyMatrix.counts.rows === 523 && historyMatrix.counts.checks === 522 && historyMatrix.counts.gap === 505 && latestResearchBatch === 'H538' && researchSummary.h538_sources_added === 2 && researchSummary.h538_claims_added === 1 && researchSummary.h538_group_events_added === 1 && researchSummary.h538_member_event_candidates_added === 0 && researchSummary.h538_new_member_years_added === 0 && researchSummary.h538_date_evidence_facts_added === 0 && researchSummary.h538_identity_records_added === 0 && researchSummary.h538_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H538 totals and frozen runtime/save/replay boundary must match.');
});
`;
const finalMarker = '\nconst result = {\n';
ensure(validator.includes(finalMarker), 'Could not locate validator result marker.');
validator = validator.replace(finalMarker, '\n' + h538Check + '\nconst result = {\n');
const summaryWriteMarker = 'summary.h537_validation_scope = result.scope;';
const summaryWriteNext = summaryWriteMarker + `
summary.h538_validated = result.failed === 0;
summary.h538_validation_passed = result.passed;
summary.h538_validation_failed = result.failed;
summary.h538_validation_scope = result.scope;`;
ensure(validator.includes(summaryWriteMarker) && !validator.includes('summary.h538_validation_passed = result.passed;'), 'H538 validation summary insertion is unsafe.');
validator = validator.replace(summaryWriteMarker, summaryWriteNext);

const report = [
  '# H538｜「BINGO!」發售日的網站限時企劃（同期預告）',
  '',
  '研究日期：2026-11-19｜狀態：research-only；沒有接入遊戲runtime、存檔或replay。',
  '',
  '## 已核對資料',
  '',
  'RBB TODAY於2007年7月17日15:15（JST）刊出預告，稱AKB48將自7月18日午夜起在Sony Music Online Japan進行36小時網站企劃，包含「BINGO!」完整MV串流及成員桌布贈送。AKB48官方Discography將「BINGO!」列為2007年7月18日發售的第4張單曲。RBB同文列出18名單曲選拔成員，但這不等於18人都在網站企劃中個別出鏡。',
  '',
  'RBB文字是預告，沒有可核對的事後頁面快照或運行紀錄。本批只確認活動曾被如此預告，不能宣稱網站實際照期上線、串流成功、壁紙可下載、海外／各地均可連線、是否需登入／付費、觀看人數或玩家當年看過。36小時截止時刻也沒有在該報道中明列。',
  '',
  '## 玩家人生方向（虛構草稿，未實作）',
  '',
  '- 玩家若及時看到公告，可能在短暫窗口內嘗試觀看；輪班、打工、補習、家庭共用電腦或當時沒有方便上網的角色，可能錯過這段宣傳。這些是玩家條件，不是對2007年所有家庭或地區的統計。',
  '- 玩家可以只記得「BINGO!」的標題、選擇不點進網站、因時間不合而放棄，或之後從另一個有來源的媒介接觸AKB48。其他媒介能否接觸、是否在玩家當地播放，須由各自來源支持。',
  '- 這條線與7月20日Tower Records渋谷購入者抽選BINGO活動及7月22日石丸ソフト1握手會有別：線上宣傳不自動附送握手、抽選資格或實體互動；不假設免費、無地區限制或一定成功播放。',
  '',
  '## 登錄與驗收',
  '',
  '新增2來源／1主張／1群體線上預告事件／0成員候選、身份、人年、日期presence；新增1個matrix gap。來源庫保留報道列出的18人選拔名單為來源內容，不將其誤作網站出鏡名單，也未新增個人成員工作列。runtime／存檔／replay／凍結v0.11不變。指定研究驗收器待執行；research-only。',
  '',
  '## 來源',
  '',
  '- AKB15-S2127：[RBB TODAY：今夜AKB48がサイトジャックであなたに“BINGO!”](https://www.rbbtoday.com/article/2007/07/17/43485.html)（2007-07-17同期預告；直接讀取；只證明預定企劃）',
  '- AKB15-S2128：[AKB48公式ディスコグラフィー：2007年作品](https://www.akb48.co.jp/about/discography/?category=2)（官方目錄直接讀取；確認7月18日發售日）',
].join('\n') + '\n';

write(paths.sources, JSON.stringify(sources, null, 2) + '\n');
write(paths.claims, JSON.stringify(claims, null, 2) + '\n');
write(paths.events, JSON.stringify(events, null, 2) + '\n');
write(paths.matrix, JSON.stringify(matrix, null, 2) + '\n');
write(paths.summary, JSON.stringify(summary, null, 2) + '\n');
write(paths.validator, validator);
write(reportPath, report);

console.log(JSON.stringify({ batch: 'H538', backup, sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length, memberIdentities: coverage.members.length, knownMemberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, validation: 'pending' }, null, 2));
