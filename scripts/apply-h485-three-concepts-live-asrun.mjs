import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H485-2026-11-18-preapply';
const reportPath = 'docs/research/akb-2026-three-concepts-live-asrun-h485.md';
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', reportPath];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), memberEvents = json(P.members);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
const parentId = 'akb-2026-three-concepts';
const tvEventId = 'akb-2026-ntv-program-announcement';
const newSourceIds = ['AKB15-S2042', 'AKB15-S2043', 'AKB15-S2044', 'AKB15-S2045', 'AKB15-S2046'];
const newClaimIds = ['AKB15-C2152', 'AKB15-C2153', 'AKB15-C2154', 'AKB15-C2155', 'AKB15-C2156'];
const parent = events.find((row) => row.id === parentId);
must(summary.latest_research_batch === 'H484' && summary.h484_validated === true && summary.h484_validation_failed === 0, 'H485 requires finalized H484.');
must(sources.length === 2039 && claims.length === 2144 && events.length === 1532 && memberEvents.length === 5396, 'H485 source/event/member baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3610, 'H485 chronology baseline changed.');
must(matrix.date === '2026-11-18' && matrix.counts.rows === 472 && matrix.counts.checks === 471 && matrix.counts.gap === 454, 'H485 history matrix baseline changed.');
must(parent && !sources.some((row) => newSourceIds.includes(row.id)) && !claims.some((row) => newClaimIds.includes(row.id)) && !events.some((row) => row.id === tvEventId), 'H485 source, claim or schedule event already exists.');
must(!matrix.rows.some((row) => row.id === 'H485') && !existsSync(resolve(root, reportPath)), 'H485 report or matrix row already exists.');

const touch = [...Object.values(P), ...docs];
const backupPath = resolve(root, backup);
mkdirSync(backupPath, { recursive: true });
for (const path of touch) {
  if (!existsSync(resolve(root, path))) continue;
  const target = resolve(backupPath, path);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, path), target);
}

sources.push(
  {
    id: 'AKB15-S2042', title: 'AKB48官方：THREE CONCEPTS LIVE三場配信、票務狀態及回看安排',
    url: 'https://www.akb48.co.jp/news/detailpage/480968932', published_at: '2026-09-10', publication_date_status: 'Official page dated 2026-09-10.',
    retrieval_status: 'directly_opened_official_stream_and_ticket_announcement', retrieved_at: '2026-11-18', source_level: 'A_official_streaming_and_access_announcement',
    observed_via: 'Directly opened official notice confirms all three show streams, the Sep 27 venue show sold out as of Sep 10 while the two Sep 26 shows remained on sale, HULU catch-up through Oct 27 23:59, 3-show 7,500円 and single-show 3,900円 tickets, set-ticket watch parties, and the plan to use a post-show fan questionnaire when considering the next concert concept.',
    content_sensitivity: 'public_event_access_and_future_programme', rights_status: 'Factual metadata and paraphrases only; no video, setlist scans or photos mirrored.', claims: ['AKB15-C279', 'AKB15-C2152'],
  },
  {
    id: 'AKB15-S2043', title: 'Hulu官方：THREE CONCEPTS LIVE配信售票、Watch Party及回看條款',
    url: 'https://news.hulu.jp/akb48-three-concepts-live/', published_at: '2026-09-10', publication_date_status: 'Hulu News page dated 2026-09-10.',
    retrieval_status: 'directly_opened_official_provider_notice', retrieved_at: '2026-11-18', source_level: 'A_official_streaming_provider_terms',
    observed_via: 'Directly opened provider page confirms the three stream start times, each single ticket and the 3-show set ticket, set-only participation in three member chat watch parties, sale deadline Oct 27 21:00, catch-up deadline Oct 27 23:59, no rewind/pause during live streams, and cancellation/refund restrictions.',
    content_sensitivity: 'public_digital_ticket_terms', rights_status: 'Factual terms and paraphrases only; no platform imagery or video copied.', claims: ['AKB15-C2152'],
  },
  {
    id: 'AKB15-S2044', title: 'JOYSOUND音楽ニュース：9月26日「新曲『好きish』コンサート」實演報道',
    url: 'https://news.joysound.com/article/691579', published_at: '2026-09-29', publication_date_status: 'Article date line states 2026-09-29 11:02 JST.',
    retrieval_status: 'directly_opened_contemporaneous_asrun_report', retrieved_at: '2026-11-18', source_level: 'B_contemporaneous_concert_report',
    observed_via: 'Direct report of the Sep 26 day show: 32 songs, a 22期 public introduction, named public self-introductions, selected-member units, historic songs and the group band Schoolbag計画. Member statements are only paraphrased where used.',
    content_sensitivity: 'public_live_performance_and_debut', rights_status: 'Factual metadata and paraphrase only; no full setlist or member quotations copied.', claims: ['AKB15-C2153'],
  },
  {
    id: 'AKB15-S2045', title: 'ガルポ：9月26日夜「全員『好き ish』コンサート」實演報道',
    url: 'https://galpo.info/news/15428', published_at: '2026-09-26', publication_date_status: 'Page reports the event on 2026-09-26; page timestamp is not used as an exact original posting time.',
    retrieval_status: 'directly_opened_contemporaneous_asrun_report', retrieved_at: '2026-11-18', source_level: 'B_contemporaneous_concert_report',
    observed_via: 'Direct report says the evening show featured 45 continuous songs with each of the 45 non-22期 members taking a center song; it also records the spring 2027 NTV group-program announcement with comedy duo Evers as MC. The report is not treated as a complete independently verified cast roster.',
    content_sensitivity: 'public_live_performance_and_future_media_notice', rights_status: 'Factual metadata and paraphrase only; no full setlist, image or video copied.', claims: ['AKB15-C2154', 'AKB15-C2156'],
  },
  {
    id: 'AKB15-S2046', title: 'WEBザテレビジョン：最終「推しが『好きish』コンサート」與推し席上位16名',
    url: 'https://thetv.jp/news/detail/1443932/', published_at: '2026-09-27', publication_date_status: 'Article date line states 2026-09-27 20:50 JST.',
    retrieval_status: 'directly_opened_contemporaneous_asrun_report', retrieved_at: '2026-11-18', source_level: 'B_contemporaneous_concert_report',
    observed_via: 'Direct report covers the Sep 27 final show, explains the 推し席 application-count ranking and member-drawn area arrangement, names the top 16 and describes one center performance for each. It publishes no raw application counts; the ranking is not generalized to all fans or total popularity.',
    content_sensitivity: 'public_fan_event_ranking_and_live_report', rights_status: 'Factual metadata and paraphrase only; no photos, full article or member quotation copied.', claims: ['AKB15-C2155'],
  },
);

claims.push(
  {
    id: 'AKB15-C2152',
    claim: 'AKB48官方及Hulu於2026-09-10公布三場THREE CONCEPTS LIVE均有Hulu獨家直播；9月27日場地票當時已售罄，9月26日兩場仍售票。Hulu單場券為3,900円，三場套票7,500円；只有套票可看三場會員聊天室Watch Party。直播完後回看至10月27日23:59，售票至當日21:00；直播中不能倒帶／暫停，購票後除公演延期或取消外不退款。此為當時公布規則，不證明玩家購買、地域可看性或收看結果。官方亦提及演後粉絲問卷會用於考慮往後演唱會新軸；問卷參加資格、實際結果與採用決定未在本批來源中核實。',
    source_ids: ['AKB15-S2042', 'AKB15-S2043'], event_date: '2026-09-10/2026-09-26/2026-09-27', known_since: '2026-09-10',
    date_precision: 'Dated official announcement and exact stated digital-ticket deadlines.',
    verification_status: 'directly_opened_official_event_and_provider_terms; announcement-state ticket availability retained as of 2026-09-10',
    scope: 'Live venue, single digital show, 3-show digital package, later catch-up and package-only watch parties are different access routes. No overseas platform eligibility, player attendance or personal affordability is inferred.',
  },
  {
    id: 'AKB15-C2153',
    claim: '同期報道記錄2026-09-26 12:30「新曲『好きish』コンサート」已舉行並披露32曲，22期四名研究生於此首場公開亮相。以H484子事件保留四名身份及精確出道日；本報道是演出摘要，不推定全部觀眾的記憶、接觸或完整舞台可視性。',
    source_ids: ['AKB15-S2044', 'AKB15-S303', 'AKB15-S305'], event_date: '2026-09-26', known_since: '2026-09-29',
    date_precision: 'Performance time from official schedule; 32-song as-run summary from contemporaneous report published 2026-09-29.',
    verification_status: 'official dated schedule and debut notice cross-linked with contemporaneous as-run report',
    scope: 'Show 1 is a separately identifiable entry route. The number 32 is an as-run report figure, not 32 guaranteed player encounters.',
  },
  {
    id: 'AKB15-C2154',
    claim: '同期報道記錄2026-09-26 18:30「全員『好き ish』コンサート」以45曲不設MC連續演出呈現全員主角概念，報道所述45名為除22期研究生以外的成員；每位報道範圍成員各有一首Center曲。此是報道的舞台結構摘要，不補造成員私下性格或個人粉絲結果。',
    source_ids: ['AKB15-S2045'], event_date: '2026-09-26', known_since: '2026-09-26',
    date_precision: 'Same-day performance date; count and sequence from contemporaneous report.',
    verification_status: 'contemporaneous report of the completed second show; not treated as a complete independent roster ledger',
    scope: 'The audience could follow one current member through one center song or experience the succession as a group panorama; these are player-memory proposals, not confirmed responses.',
  },
  {
    id: 'AKB15-C2155',
    claim: '2026-09-27「推しが『好きish』コンサート」實際舉行。同期報道把推し席応募數做成排名，公布前16名；參加者按推し席分區，成員抽籤決定各區位置，並由入榜者依序作Center演出。報道列佐藤綺星第1、小栗有以第2、伊藤百花第3。這只代表該次推し席応募數及榜單，不是全體粉絲總數、社會人氣普查、投票人數或個人好感度；原始応募數未公布。',
    source_ids: ['AKB15-S2046'], event_date: '2026-09-27', known_since: '2026-09-27',
    date_precision: 'Completed performance and rank order from report dated 2026-09-27 20:50 JST.',
    verification_status: 'contemporaneous final-show report; ranked scope limited to 推し席 application-count list',
    scope: 'Do not turn the count ranking into a generic popularity parameter, guaranteed crowd size, purchase quota, or a simulated private bond with a member.',
  },
  {
    id: 'AKB15-C2156',
    claim: 'ガルポ報道記錄第二場演出期間公布：AKB48將於2027年春在日本テレビ播出兩個cour的新冠名節目，エバース擔任MC。此為2026-09-26台上公布的未來計劃；節目名、實際開播日、時段、實際播出與觀眾收看均未由本報道確定。',
    source_ids: ['AKB15-S2045'], event_date: '2026-09-26', known_since: '2026-09-26',
    date_precision: 'Announcement during the second K-Arena show; future season reported as 2027 spring.',
    verification_status: 'contemporaneous concert report of an announcement; no as-broadcast evidence used',
    scope: 'Store as a future media notice branching from the concert, not as a 2027 programme already broadcast.',
  },
);

const concert = events.find((row) => row.id === parentId);
concert.source_ids = [...new Set([...(concert.source_ids ?? []), ...newSourceIds])];
concert.claim_ids = [...new Set([...(concert.claim_ids ?? []), ...newClaimIds])];
concert.verification_status = 'Official Sep 5/10 schedule and streaming access; all three performances have contemporaneous as-run reporting; individual viewer access and the later fan-survey outcome remain unknown.';
concert.actual_attendance = 'Each of the three scheduled performances is covered by a contemporaneous as-run report. These do not establish an individual player’s venue attendance, stream purchase, regional access, or full unique-attendee count. The Sep 27 venue date was listed sold out in the official Sep 10 notice.';
concert.scope_note = 'Keep three performances and three concepts distinct. The 12:30 first-show public debut of four 22期 research students is separately linked as H484. The Sep 27 推し席 results describe that application pool only, not total group popularity. Venue ticket, single-stream and 3-show stream routes differ. The survey was announced as a future planning input; its outcome and eligibility remain unverified.';
concert.digital_access = {
  source_ids: ['AKB15-S2042', 'AKB15-S2043'],
  venue_status_as_of_2026_09_10: { '2026-09-26_12_30': 'on_sale', '2026-09-26_18_30': 'on_sale', '2026-09-27_16_00': 'sold_out' },
  hulu_ticket_options: [{ type: 'single_performance', price_yen: 3900 }, { type: 'three_performance_set', price_yen: 7500, watch_party_access: 'all three; single tickets excluded' }],
  live_times: ['2026-09-26T12:30', '2026-09-26T18:30', '2026-09-27T16:00'],
  sales_end: '2026-10-27T21:00', catch_up_end: '2026-10-27T23:59', no_pause_or_rewind_during_live: true,
  refunds: 'No cancellation/refund except postponement or cancellation, as stated in provider notice.',
  overseas_eligibility: 'unknown', player_purchase_or_viewing: 'not inferred',
};
concert.as_run_performances = [
  { show: 1, date: '2026-09-26T12:30', concept: '新曲「好きish」コンサート', status: 'held_as_reported', reported_song_count: 32, report_source_ids: ['AKB15-S2044'], claim_ids: ['AKB15-C2153'], related_event_id: 'akb-2026-22nd-public-debut' },
  { show: 2, date: '2026-09-26T18:30', concept: '全員「好きish」コンサート', status: 'held_as_reported', reported_song_count: 45, reported_member_center_count: 45, scope: 'report says all 45 members other than the 22期 research students each centered one song', report_source_ids: ['AKB15-S2045'], claim_ids: ['AKB15-C2154'], related_event_ids: [tvEventId] },
  { show: 3, date: '2026-09-27T16:00', concept: '推しが「好きish」コンサート', status: 'held_as_reported', fan_ranking_basis: '推し席 application count, as reported', ranked_member_names_as_reported: ['佐藤綺星', '小栗有以', '伊藤百花', '倉野尾成美', '山内瑞葵', '八木愛月', '徳永羚海', '千葉恵里', '武藤小麟', '新井彩永', '平田侑希', '下尾みう', '秋山由奈', '川村結衣', '山崎空', '長友彩海'], seat_area_method: 'members drew seat areas before the show; reported separately from ranking order', report_source_ids: ['AKB15-S2046'], claim_ids: ['AKB15-C2155'] },
];
concert.aggregate_reported_song_count = 111;
concert.aggregate_song_note = 'Contemporaneous coverage reports 111 songs across three shows and says all except 好きish used different setlists; no player need attend all three.';
concert.post_show_fan_questionnaire = { announced_source_id: 'AKB15-S2042', stated_use: 'results to inform consideration of a new axis for future AKB48 concerts', access_or_eligibility: 'unknown', result_or_adopted_concept: 'not verified in H485 sources' };

events.push({
  id: tvEventId,
  generation: null,
  member_ids: [],
  member_names_ja: ['AKB48', 'エバース'],
  event_date: '2026-09-26',
  known_since: '2026-09-26',
  future_broadcast_season: '2027 spring (as reported)',
  kind: 'future_terrestrial_group_programme_announcement_during_concert',
  source_ids: ['AKB15-S2045'],
  claim_ids: ['AKB15-C2156'],
  verification_status: 'One contemporaneous event report says the stage announcement scheduled a two-cour new AKB48 program for spring 2027 with Evers as MC; no programme title, exact start date/time or completed broadcast is established here.',
  actual_attendance: 'Announcement occurred during show 2 as reported; no player attendance or later viewing is inferred.',
  playability: 'research_only; notice is not a 2027 broadcast encounter.',
  related_event_ids: [parentId],
  scope_note: 'Keep future announcement separate from an actual episode schedule or broadcast. If revisited later, use a new dated source and do not infer a title or viewing access from this article.',
});

const validator = read(P.validator);
const oldToken = "'H484'].includes(researchSummary.latest_research_batch)";
const allowlistCount = validator.split(oldToken).length - 1;
must(allowlistCount >= 70, 'Expected H484 historical allowlists before H485; found ' + allowlistCount);
let nextValidator = validator.replaceAll(oldToken, "'H484','H485'].includes(researchSummary.latest_research_batch)");
const oldBatchFilter = "groupEvents.filter((row) => row.id.startsWith('akb-2026-') && row.id !== 'akb-2026-22nd-public-debut')";
must(nextValidator.includes(oldBatchFilter), 'H484 historical 2026 event-count filter changed.');
nextValidator = nextValidator.replace(oldBatchFilter, "groupEvents.filter((row) => row.id.startsWith('akb-2026-') && !['akb-2026-22nd-public-debut','akb-2026-ntv-program-announcement'].includes(row.id))");
const footer = 'const result = {';
const footerAt = nextValidator.indexOf(footer);
must(footerAt >= 0 && !nextValidator.includes("check('H485 "), 'Validator footer missing or H485 acceptance already exists.');
const acceptance = `check('H485 distinguishes all three as-run concert concepts, digital access, and the future media notice',()=>{
 const ev=groupEvents.find(x=>x.id==='${parentId}'),tv=groupEvents.find(x=>x.id==='${tvEventId}'),r=historyMatrix.rows.find(x=>x.id==='H485'),report=readFileSync(resolve(root,'${reportPath}'),'utf8');
 const src=['AKB15-S2042','AKB15-S2043','AKB15-S2044','AKB15-S2045','AKB15-S2046'],cl=['AKB15-C2152','AKB15-C2153','AKB15-C2154','AKB15-C2155','AKB15-C2156'];
 requireValue(src.every(id=>sourceIds.has(id))&&cl.every(id=>claimIds.has(id)),'H485 five new sources and five claims resolve.');
 requireValue(ev?.as_run_performances?.length===3&&ev.aggregate_reported_song_count===111&&ev.as_run_performances[0].related_event_id==='akb-2026-22nd-public-debut'&&ev.as_run_performances[1].reported_member_center_count===45&&ev.as_run_performances[2].ranked_member_names_as_reported.length===16,'The three completed shows, shared debut link, reported song counts and bounded top-16 list are stored on the existing group event.');
 requireValue(ev.digital_access?.hulu_ticket_options?.[0].price_yen===3900&&ev.digital_access.hulu_ticket_options[1].price_yen===7500&&ev.digital_access.hulu_ticket_options[1].watch_party_access.includes('all three')&&ev.digital_access.overseas_eligibility==='unknown'&&ev.post_show_fan_questionnaire.result_or_adopted_concept==='not verified in H485 sources','Single/set digital routes and unknown outcomes stay separate.');
 requireValue(tv?.future_broadcast_season==='2027 spring (as reported)'&&tv?.source_ids.includes('AKB15-S2045')&&tv?.playability.startsWith('research_only'),'The NTV notice remains a sourced future announcement, not an as-broadcast claim.');
 requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length===5396&&memberRosterRegister.date_evidence.length===3610,'H485 adds no member candidate, identity, point-year, or date fact.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=473&&historyMatrix.counts.checks>=472&&historyMatrix.counts.gap>=455&&(researchSummary.latest_research_batch==='H485'||researchSummary.h485_validated===true)&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h485_runtime_changed===false&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H485 remains research-only with runtime/save/replay/frozen-v0.11 unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

const totals = `${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員候選；${coverage.members.length}身份／${coverage.member_years.length}個已來源支持人年（完整分母unknown）／${roster.date_evidence.length}日期證據；矩陣${matrix.counts.rows + 1}列／${matrix.counts.checks + 1} checks／${matrix.counts.gap + 1} gap。`;
matrix.rows.push({
  id: 'H485', subject: 'THREE CONCEPTS LIVE三場實演：Hulu單場／套票、推し席応募數與未來節目公告',
  year_range: '2026-09-10/2026-09-27', claim_ids: newClaimIds, claim_source: P.claims,
  research_status: 'five new sources/five claims; the existing three-concepts group event enriched with separate as-run details for three shows and digital-access terms; one future NTV programme-announcement event added; zero new member candidates, point-years, date facts, or identities.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the three completed show concepts and their distinct schedules; link the first-show 22期 public debut to H484. Distinguish Sep 10 venue sellout status, Hulu single-show tickets, 3-show set, package-only watch parties and dated catch-up window. Keep the third-show 推し席 ranking scoped to application counts and the reported top 16; do not infer raw votes, total popularity, purchase counts or private bonds. Keep the post-show questionnaire outcome unverified. Record the NTV announcement as a future schedule only. Narrative routes are proposals, not runtime; no change to save/replay/frozen v0.11.',
  evidence: [...newClaimIds.map((id) => P.claims + '#' + id), P.events + '#' + parentId, P.events + '#' + tvEventId, P.events + '#H484 first-show debut subevent', P.members + '#no H485 personal topic added', P.coverage + '#unchanged member/year denominator'],
  note: 'Official AKB48 and Hulu pages were directly opened. JOYSOUND, Galpo and WEBザテレビジョン are contemporaneous secondary reports. Exact viewer outcomes, overseas access, raw ranking counts and survey outcome remain unknown or unverified.',
});
matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++; matrix.date = '2026-11-18';

const previousNewYears = summary.h483_new_member_year_names;
Object.assign(summary, {
  date: '2026-11-18', sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H485', latest_research_batch_note: 'H485 enriches the existing THREE CONCEPTS LIVE event with three as-run concepts, Hulu single/set routes, bounded 推し席 ranking evidence, a planned post-show questionnaire with unverified result, and a separate future NTV program announcement; research-only.',
  latest_batch_sources_added: 5, latest_batch_sources_reused: 3, latest_batch_claims_added: 5, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_rows_updated: 0, latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_member_years_updated: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 0,
  latest_batch_runtime_changed: false, latest_batch_member_year_names: [], latest_batch_new_member_year_names: [], latest_batch_member_year_names_updated: [],
  latest_research_batch_counts: { sources: 5, sources_reused: 3, claims: 5, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  h485_sources_added: 5, h485_sources_reused: 3, h485_claims_added: 5, h485_group_events_added: 1, h485_group_events_updated: 1, h485_member_rows_added: 0, h485_member_rows_updated: 0, h485_point_years_added: 0, h485_point_years_updated: 0, h485_date_facts_added: 0, h485_identities_added: 0, h485_runtime_changed: false, h485_backup: backup, h485_validated: false,
  h483_new_member_year_names: previousNewYears,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap, current_history_matrix: { ...matrix.counts },
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'Pending H485; research-data and frozen-v0.11 integrity only, not gameplay or runtime validation.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
});

const report = `# H485｜三種演唱會概念實際落地：單場、套票、推し席與延後回看\n\nResearch-only，驗收待跑；runtime、存檔、replay、凍結v0.11未改。\n\n## 從公告到三場實演\n\nAKB48官方於9月10日公告三場都會在Hulu直播。當時9月27日「推しが『好きish』」會場票已售罄，而9月26日兩場仍售票。Hulu提供3,900円單場券或7,500円三場套票；套票含三場會員聊天室Watch Party，單場不含。官方寫明直播後準備好即可回看至10月27日23:59，售票到當日21:00；直播不能暫停或倒帶，購買後除延期／取消外不退款。這些是當年明示的供應路徑，不證明某玩家買到、可在其所在地收看或實際觀看。\n\n1. **9月26日12:30「新曲『好きish』コンサート」**：同期報道記錄32曲及22期四人首次公開亮相。H484已把四人連到同一首場事件；本批不另造成員個人topic。\n2. **9月26日18:30「全員『好きish』コンサート」**：ガルポ記錄45曲連續演出，報道所述45名（22期研究生除外）各擔任一首Center；該場亦公布2027年春在日本テレビ推出兩個cour新節目、エバース任MC。這仍是當晚報道的未來計劃，不是已播出紀錄。\n3. **9月27日16:00「推しが『好きish』コンサート」**：推し席依応募數排名，成員抽籤決定應援區位置。WEBザテレビジョン列出16名及次序：佐藤綺星第一、小栗有以第二、伊藤百花第三，其後依次為倉野尾成美、山内瑞葵、八木愛月、徳永羚海、千葉恵里、武藤小麟、新井彩永、平田侑希、下尾みう、秋山由奈、川村結衣、山崎空、長友彩海。原始応募數沒有在該報道公開，所以這個名次只描述此項推し席申請池。\n\n綜合報道指出三場共呈現111首歌曲，除「好きish」之外使用不同setlist。官方曾提到演後粉絲問卷將作為考慮未來演唱會新軸的參考；本批未核到問卷資格、實際結果或採用方案，保留unknown。\n\n## 玩家故事草案（未接runtime）\n\n- **輪班工作者**可能只有9月26日夜場空檔；**照顧者**可能錯過兩日實體演出，改選一張直播券；**遠方玩家**可以先確認個人平台可及性，無法確認時只看其後報道；地域不能直接推出必然可收看。\n- **單場券／三場套票**令玩家考慮金額與可投入時間；若只想看一個概念，單場路徑已存在，毋須把三場全追當成成功門檻。套票Watch Party有另定日期；有空買套票仍不代表工作安排容許參與三次聊天。\n- **首場新飯**可以由新歌、經典曲及22期亮相認識當時AKB；**早期飯或Team 8舊飯**可能在同一場遇見熟悉的歷史線索；兩者都可以只關注某個自己喜歡的現役概念。\n- **第三場推し席**可以讓玩家看到一個限定応募池排名及座區互動；玩家可追榜、等待最終結果、只看報道或完全略過。名次不代表全體粉絲人口、消費金額或成員對玩家的私人情感。\n- **演後問卷回響**只有在日後找到資格和結果來源後才可做成事件；目前不把玩家虛構投票寫成改變AKB歷史。節目新公告可形成2027年期待／追看／錯過分支，但播出結果另需研究。\n\n可以記錄「只看一場」、「三場雲端套票」、「只在新聞回顧後入坑」、「在推し席排名後才重新思考推し」等回憶，不以金錢、到場、熬夜或成員好感作唯一成功值。這些分支目前是內容企劃，不是已接入runtime的玩法。\n\n## 來源及界線\n\n- [AKB48官方：三場、直播、售票與演後問卷公告](https://www.akb48.co.jp/news/detailpage/480968932)\n- [Hulu官方：單場／套票、Watch Party與回看條款](https://news.hulu.jp/akb48-three-concepts-live/)\n- [JOYSOUND：首場32曲與22期亮相報道](https://news.joysound.com/article/691579)\n- [ガルポ：45曲全員Center場與新冠名節目公告報道](https://galpo.info/news/15428)\n- [WEBザテレビジョン：推し席Final與16名次序](https://thetv.jp/news/detail/1443932/)\n\nUnknown／未核實：場地實際入場人數、用戶個人到場／購票／直播權限、海外平台可及性、推し席原始応募數、問卷資格與結果，以及新節目的名稱與正式播出日期。故事選擇、排班因果、記憶標籤均未接runtime。\n\n${totals} 驗收僅代表研究資料、來源連結與凍結v0.11完整性，不代表已實玩或可玩。\n`;
write(reportPath, report);

const sourceBlock = `## H485新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2042 | AKB48官方：三場配信、票況及問卷規劃 | https://www.akb48.co.jp/news/detailpage/480968932 | A；2026-09-10直接讀取；分開當時售罄／仍售與Hulu路徑。 |\n| AKB15-S2043 | Hulu官方：配信及數碼票務條款 | https://news.hulu.jp/akb48-three-concepts-live/ | A；直播時段、單場／套票、Watch Party及回看／退款限制。 |\n| AKB15-S2044 | JOYSOUND：首場「好きish」演出報道 | https://news.joysound.com/article/691579 | B；2026-09-29；報道32曲及22期首秀。 |\n| AKB15-S2045 | ガルポ：第二場全員概念與節目公告 | https://galpo.info/news/15428 | B；演後報道，45曲及2027節目預告。 |\n| AKB15-S2046 | WEBザテレビジョン：第三場推し席榜 | https://thetv.jp/news/detail/1443932/ | B；2026-09-27報道，僅推し席応募數前16。 |\n\n## H485重用來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S302 | AKB48官方：三概念及22期首場安排 | https://www.akb48.co.jp/news/detailpage/479775888 | A；既有預告，保留9月5日所知狀態。 |\n| AKB15-S303 | AKB48官方：22期四人亮相 | https://www.akb48.co.jp/news/detailpage/484586649 | A；既有當日亮相公告，與H484共用。 |\n| AKB15-S305 | AKB48官方：22期活動及照片會公告 | https://cdn.akb48.co.jp/news/detailpage/484587463 | A；既有亮相及排程回述。 |\n\n`;
let inventory = read('SOURCE_INVENTORY.md');
must(inventory.startsWith('## H484新增來源'), 'SOURCE_INVENTORY H484 header moved.');
inventory = sourceBlock + inventory;

const summaryDoc = `## H485｜THREE CONCEPTS LIVE三場實演與不同觀看路徑（驗收待跑）\n\n- 新增5來源／5主張／1個未來節目公告事件；更新既有三概念concert事件，存入三場實演、Hulu單場／套票、推し席応募數前16名及問卷未知狀態。新增0成員列／人年／日期事實／身份。${totals}\n- 首場32曲和22期出道連H484；第二場45名成員各一首Center（報道範圍）；第三場只記推し席応募池排名，不當全體人氣。三場演後問卷結果、收視地域和個人到場均unknown。\n- 新飯、輪班者、照顧者、遠方與只看一場／延後看均為情境草案；runtime／存檔／replay／凍結v0.11未改，未實玩。只跑研究驗收器。詳見[H485研究稿](${reportPath.replaceAll('\\', '/')})。\n\n`;
for (const path of ['PROGRESS.md', 'TASKS.md']) write(path, summaryDoc + read(path));

let readme = read('README.md');
must(readme.startsWith('## Latest research checkpoint — H484'), 'README H484 checkpoint moved.');
readme = `## Latest research checkpoint — H485 (research applied; validator pending)\n\nH485 connects the three completed K-Arena concepts to the official Hulu single/set-ticket options, package-only Watch Parties and dated replay window, three as-run concert reports, a bounded 推し席応募数 top-16 list, and the second-show announcement of a future NTV program. One group event is enriched and one future event is added; no member rows or years. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n` + readme;

let progress = read('RESEARCH_REPORT.md');
must(progress.startsWith('# H484研究摘要'), 'RESEARCH_REPORT H484 checkpoint moved.');
progress = `# H485研究摘要｜THREE CONCEPTS LIVE三場實演與接觸路徑\n\n5 new sources / 5 claims / one existing group series enriched / one future NTV announcement event / zero member candidates, point-years, date facts or identities. ${totals} Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H485](docs/research/akb-2026-three-concepts-live-asrun-h485.md).\n\n` + progress;

let handoff = read('CODEX_HANDOFF.md');
must(handoff.startsWith('## Latest checkpoint — H484'), 'CODEX_HANDOFF H484 checkpoint moved.');
handoff = `## Latest checkpoint — H485 (research applied; validator pending)\n- Backup: ${backup}; runtime/save/replay/frozen v0.11 unchanged.\n- Five new sources and claims enrich the existing three-concepts event with distinct as-run facts, dated Hulu access routes, bounded ranking scope, and one future NTV announcement event.\n- No member rows, person-years, dates, or identities were added. The post-show survey result, raw 推し席 counts, overseas stream access and individual attendance remain unverified/unknown.\n- Pending: run only \`node scripts/validate-r15-research.mjs\`, inspect failures and finalize H485 documentation; no build/game/browser tests.\n` + handoff;

let debug = read('DEBUG_HANDOFF.md');
must(debug.startsWith('## Current checkpoint — H484'), 'DEBUG_HANDOFF H484 checkpoint moved.');
debug = `## Current checkpoint — H485 (research applied; validator pending)\n- Backup: ${backup}. Existing group-event record enriched; future NTV notice event added.\n- H485 has 5 new sources/claims, no member/year/date additions; H484 identity and date facts remain unchanged.\n- Historical 2026 check excludes only H484/H485 appended event records when asserting the earlier 12-event snapshot.\n- Run only \`node scripts/validate-r15-research.mjs\`; no build/game/browser tests.\n\n` + debug;

const historyFilterOld = "groupEvents.filter((row) => row.id.startsWith('akb-2026-') && !['akb-2026-22nd-public-debut','akb-2026-ntv-program-announcement'].includes(row.id))";
must(nextValidator.includes(historyFilterOld), 'H485 2026 event snapshot exclusions not applied.');

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents);
put(P.coverage, coverage); put(P.roster, roster); put(P.matrix, matrix); put(P.summary, summary); write(P.validator, nextValidator);
write('SOURCE_INVENTORY.md', inventory); write('PROGRESS.md', summaryDoc + read('PROGRESS.md').slice(summaryDoc.length));
write('TASKS.md', summaryDoc + read('TASKS.md').slice(summaryDoc.length)); write('README.md', readme); write('RESEARCH_REPORT.md', progress);
write('CODEX_HANDOFF.md', handoff); write('DEBUG_HANDOFF.md', debug);
console.log(JSON.stringify({ batch: 'H485', backup, sourcesAdded: newSourceIds.length, claimsAdded: newClaimIds.length, groupEventsAdded: 1, groupEventsUpdated: 1, membersAdded: 0, memberYearsAdded: 0, matrix: matrix.counts }, null, 2));
