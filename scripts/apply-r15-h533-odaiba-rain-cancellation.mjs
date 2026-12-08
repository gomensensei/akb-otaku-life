import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H533-2026-11-19-preapply');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  inventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md', codex: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md', readme: 'README.md', report: 'docs/research/akb-2007-odaiba-rain-cancellation-h533.md',
};
const backupFiles = Object.values(files).filter((path) => path !== files.report);
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const prepend = (path, body) => {
  const file = resolve(root, path), old = readFileSync(file, 'utf8'), block = body.trim();
  if (!old.startsWith(`${block}\n\n`)) writeFileSync(file, `${block}\n\n${old}`, 'utf8');
};

const sources = read(files.sources), claims = read(files.claims), events = read(files.events);
const matrix = read(files.matrix), summary = read(files.summary);
const validator = readFileSync(resolve(root, files.validator), 'utf8');
if (summary.latest_research_batch !== 'H532' || summary.h532_validated !== true || summary.h532_validation_passed !== 539 || sources.length !== 2116 || claims.length !== 2227 || events.length !== 1583 || matrix.counts.rows !== 517 || matrix.counts.checks !== 516 || matrix.counts.gap !== 499 || matrix.counts.runtime_verified_contracts !== 0) throw new Error('H533 pre-apply baseline changed; inspect before applying.');
if (matrix.rows.some((row) => row.id === 'H533') || sources.some((row) => row.id === 'AKB15-S2121' || row.id === 'AKB15-S2122') || claims.some((row) => row.id === 'AKB15-C2236') || events.some((row) => /雨天中止のお知らせ/.test(JSON.stringify(row)))) throw new Error('H533 duplicate source, claim, event or matrix row detected.');

const newSources = [
  {
    id: 'AKB15-S2121', title: 'AKB48 Official Blog 2007年5月アーカイブ：お台場学園イベント予定與雨天中止告知標題',
    url: 'https://ameblo.jp/akihabara48/archive3-200705.html', published_at: null,
    publication_date_status: 'The archive is for May 2007 and exposes article titles but no individual post timestamps in the opened index. Linked notice body was not retrievable in this review.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the AKB48 Official Blog May 2007 archive index. It lists titles for a May 6 Odaiba Gakuen Chocolove & AKB48 special event, an AKB48 appearance notice, and 「お台場学園～文化祭～」AKB48出演雨天中止のお知らせ。 The linked cancellation post returned a cache miss. The index confirms that the official blog listed such a notice; it does not expose the notice body, exact post time, reason details, updated running order, or whether Chocolove portions continued.',
    source_level: 'A_official_blog_archive_index_linked_notice_body_unavailable',
    observed_via: 'Direct archive index open on 2026-11-19; the May 2007 page shows 61 article titles. The cancellation link target returned cache miss; no bypass or alternate private copy was attempted.',
    content_sensitivity: 'public_schedule_and_cancellation_notice_metadata; no individual member attendance inferred',
    rights_status: 'Article titles and factual metadata only; no full blog text or image copied.', claims: ['AKB15-C2236'],
  },
  {
    id: 'AKB15-S2122', title: 'エケペディア：2007年5月6日 お台場学園スペシャルイベント年表項目',
    url: 'https://48pedia.org/AKB48%E3%81%AE%E6%AD%B4%E5%8F%B2_(2005%E5%B9%B4_-_2014%E5%B9%B4)', published_at: null,
    publication_date_status: 'The current community-maintained timeline page has no directly identified original publication date for this specific event item.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the community history timeline, line 144. It says the May 6 Odaiba Gakuen Chocolove & AKB48 special event was held and that AKB48 participation was cancelled because of rain. No event-specific citation is visible next to this item. Use only as a secondary chronology lead, not as independent proof of the as-run schedule or weather conditions.',
    source_level: 'C_community_maintained_history_timeline_without_visible_item_citation',
    observed_via: 'Direct page open on 2026-11-19; the May 6 entry was visible at line 144. Its underlying citation chain could not be established from the item.',
    content_sensitivity: 'public_group_event_history; no individual attendance or fan response inferred',
    rights_status: 'Concise factual paraphrase and source metadata only.', claims: ['AKB15-C2236'],
  },
];
const claim = {
  id: 'AKB15-C2236',
  claim: 'AKB48 Official Blog的2007年5月月索引列出「5月6日（日）お台場学園～文化祭～チョコラヴ＆AKB48スペシャルイベントについて」及「お台場学園～文化祭～」AKB48出演雨天中止のお知らせ等標題；被連結的中止公告原文在本次直讀時回傳cache miss，因此只能確認官方索引曾列出該告知標題。エケペディア年表另將相關活動定於2007-05-06，並稱AKB48出演因雨取消；該條目旁無可見的事件專屬引註。故日期取自活動標題與社群年表，取消只記為官方公告標題及後來年表的一致線索，不推定公告發布時刻、詳細天氣、完整演出流程或Chocolove其他環節是否照常。',
  source_ids: ['AKB15-S2121', 'AKB15-S2122'], event_date: '2007-05-06', known_since: '2007-05',
  date_precision: 'The scheduled event date is named in the official archive title for the event notice and repeated by a later community timeline. The cancellation notice publication time and body were unavailable; preserve the as-run detail as source-limited.',
  verification_status: 'Official blog archive index directly confirms a rain-cancellation notice title and related May 6 schedule titles; a community timeline states the AKB48 appearance was cancelled due to rain. The linked official post body and an event-specific citation chain were not retrieved.',
  claim_type: 'AKB48_ODAIBA_GAKUEN_RAIN_CANCELLATION_NOTICE', module: 'WEATHER_DISRUPTION_AND_MISSED_EVENT',
  sensitivity: 'normal', content_sensitivity: 'public_group_notice_and_secondary_event_timeline; no individual access inference',
  rights_status: 'Titles and concise factual paraphrase only; no full blog or timeline text copied.',
  content_review_status: 'Describe the AKB48 appearance segment as the part named by the cancellation notice. Do not say the entire festival or Chocolove segment was cancelled, do not infer player travel, ticketing, refunds, weather severity, arrival or attendance. A fictional leave/travel plan and a notice received before departure versus after setting out are optional player circumstances only; research-only and unimplemented.',
};
const event = {
  id: 'akb-2007-odaiba-gakuen-akb48-rain-cancellation-notice', generation: null, member_ids: [], member_names_ja: [],
  event_date: '2007-05-06', known_since: '2007-05', kind: 'odaiba_gakuen_akb48_appearance_rain_cancellation_notice',
  title: 'お台場学園「チョコラヴ＆AKB48スペシャルイベント」：AKB48出演雨天中止告知', venue: 'お台場学園～文化祭～（詳細未確認）',
  source_ids: ['AKB15-S2121', 'AKB15-S2122'], claim_ids: ['AKB15-C2236'],
  verification_status: 'The official May archive lists a rain-cancellation notice headline for AKB48 and separate related event titles. A community timeline says the AKB48 appearance was cancelled on May 6. The original notice body is unavailable; no evidence establishes the rest of the event programme.',
  actual_attendance: 'Unknown. No source establishes whether a fictional player travelled, arrived, watched other programming or heard the notice in time.',
  event_access: 'Ticketing, any travel requirement, weather timing, cancellation notice timing, refund policy, and whether Chocolove or other portions proceeded are unknown.',
  scope_note: 'The cancellation label is limited to the AKB48 appearance. The combined special-event title does not establish that every segment, including Chocolove, was cancelled.',
  playability: 'research_only; future fictional branches may vary by distance, school/work leave, travel and notice timing. Arriving, turning back, staying away or hearing about it later are possible player circumstances, not facts about the actual attendance or event running order.',
};
const row = {
  id: 'H533', subject: '2007年お台場学園「チョコラヴ＆AKB48スペシャルイベント」與AKB48雨天中止告知',
  year_range: '2007-05-06 scheduled event per archive title/secondary chronology; notice timestamp and full as-run programme unknown',
  claim_ids: ['AKB15-C2236'], claim_source: files.claims,
  research_status: 'official archive index confirms notice title; linked body cache miss; secondary history timeline has no visible event-specific citation',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: '官方博客月索引直接列出AKB48出演雨天中止告知標題，連結原文cache miss；後來年表指2007-05-06相關活動的AKB48出演因雨取消，但該條目無可見事件專屬引註。只處理AKB48出演段落，不推定全活動／Chocolove亦取消、玩家出行、門票／退款、天氣程度或實到。0新增成員候選／身份／人年／date presence／runtime；所有玩家分支research-only。',
  evidence: [`${files.sources}#AKB15-S2121`, `${files.sources}#AKB15-S2122`, `${files.claims}#AKB15-C2236`, `${files.events}#${event.id}`, files.report],
  note: '官方中止公告正文及發布時間、通知到達途徑、現場天氣、活動其他環節、取消／退款政策、玩家出行與實到均unknown。',
};

const h533Check = [
  "check('H533 distinguishes the official Odaiba rain-cancellation notice title from the secondary as-run report',()=>{",
  "const a=sources.find(x=>x.id==='AKB15-S2121'),b=sources.find(x=>x.id==='AKB15-S2122'),c=claims.find(x=>x.id==='AKB15-C2236');",
  "const e=groupEvents.find(x=>x.id==='akb-2007-odaiba-gakuen-akb48-rain-cancellation-notice'),r=historyMatrix.rows.find(x=>x.id==='H533');",
  "const report=readFileSync(resolve(root,'docs/research/akb-2007-odaiba-rain-cancellation-h533.md'),'utf8');",
  "requireValue(a?.url==='https://ameblo.jp/akihabara48/archive3-200705.html'&&a?.published_at===null&&a?.retrieval_status.includes('雨天中止のお知らせ')&&a?.retrieval_status.includes('cache miss'),'H533 must keep the official archive title and unavailable source body explicit.');",
  "requireValue(b?.url.includes('48pedia.org/AKB48')&&b?.source_level==='C_community_maintained_history_timeline_without_visible_item_citation'&&b?.retrieval_status.includes('because of rain'),'H533 must retain the secondary timeline source limitation.');",
  "requireValue(c?.event_date==='2007-05-06'&&c?.source_ids.join('|')==='AKB15-S2121|AKB15-S2122'&&c?.content_review_status.includes('Do not say the entire festival or Chocolove segment was cancelled'),'H533 must not generalize the cancellation to other event portions.');",
  "requireValue(e?.event_date==='2007-05-06'&&e?.member_ids.length===0&&e?.member_names_ja.length===0&&e?.playability.startsWith('research_only;')&&e?.scope_note.includes('including Chocolove'),'H533 must remain a group cancellation notice with unresolved programme outcome.');",
  "requireValue(r?.claim_ids.join('|')==='AKB15-C2236'&&r?.runtime_status==='gap'&&r?.runtime_verified===false&&r?.partial_mechanism_verified===false&&r?.tested_engine===null&&report.includes('本批只記錄')&&report.includes('research-only'),'H533 matrix/report must preserve the cancellation scope and research-only boundary.');",
  "requireValue(sources.length===2118&&claims.length===2228&&groupEvents.length===1584&&historyMatrix.counts.rows===518&&historyMatrix.counts.checks===517&&historyMatrix.counts.gap===500&&latestResearchBatch==='H533'&&researchSummary.h533_sources_added===2&&researchSummary.h533_claims_added===1&&researchSummary.h533_group_events_added===1&&researchSummary.h533_member_event_candidates_added===0&&researchSummary.h533_new_member_years_added===0&&researchSummary.h533_date_evidence_facts_added===0&&researchSummary.h533_identity_records_added===0&&researchSummary.h533_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H533 totals and frozen runtime/save/replay boundary must match.');",
  '});',
].join('\n') + '\n';
let expectedValidator = validator
  .replace("latestResearchBatch === 'H532') researchSummary.latest_research_batch", "latestResearchBatch === 'H532' || latestResearchBatch === 'H533') researchSummary.latest_research_batch")
  .replaceAll("latestResearchBatch==='H532'", "(latestResearchBatch==='H532'||latestResearchBatch==='H533')")
  .replace('sources.length===2116&&claims.length===2227&&groupEvents.length===1583', 'sources.length>=2116&&claims.length>=2227&&groupEvents.length>=1583')
  .replace('historyMatrix.counts.rows===517&&historyMatrix.counts.checks===516&&historyMatrix.counts.gap===499', 'historyMatrix.counts.rows>=517&&historyMatrix.counts.checks>=516&&historyMatrix.counts.gap>=499')
  .replace('const result = {', `${h533Check}const result = {`)
  .replace('summary.h532_validation_scope = result.scope;', `summary.h532_validation_scope = result.scope;
summary.h533_validated = result.failed === 0;
summary.h533_validation_passed = result.passed;
summary.h533_validation_failed = result.failed;
summary.h533_validation_scope = result.scope;`);
if (!expectedValidator.includes("check('H533 distinguishes the official Odaiba") || expectedValidator === validator || !expectedValidator.includes("latestResearchBatch==='H533'")) throw new Error('Could not construct the expected H533 validator extension.');

matrix.rows.push(row);
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((entry) => entry.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((entry) => entry.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((entry) => entry.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((entry) => ['reference_study_only', 'not_applicable_reference_study'].includes(entry.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((entry) => entry.runtime_status === 'full' && entry.runtime_verified === true).length;
sources.push(...newSources); claims.push(claim); events.push(event);

const counts = '**現時總數：** 2118來源／2228主張／1584群體事件／5481成員候選；421身份／1303已知人年（完整分母unknown）／3645日期事實；矩陣518列／517 checks／500 gap／16 partial／2 reference-only／0 full／0 runtime-verified。';
Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H533', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H533 records the official AKB48 blog archive titles for a May 6 Odaiba Gakuen event and a notice titled AKB48出演雨天中止; the linked notice body returned a cache miss. A community-maintained timeline says the AKB48 appearance was cancelled due to rain, but no event-specific citation is visible. The status of Chocolove and other segments remains unknown.',
  latest_research_batch_counts: { sources: 2, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 2, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_count: 0,
  latest_batch_member_event_candidates_counted: 0, latest_batch_member_years_added: 0, latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [], latest_batch_member_year_names: [], latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0, latest_batch_topic_counts: {}, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'The official archive page shows planned-event and rain-cancellation notice titles; the linked body was a cache miss. The community history timeline is secondary and has no visible event-specific citation.',
  latest_batch_note: 'The AKB48 appearance notice is not generalized to Chocolove or the entire event; player travel and attendance are unknown; research-only.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, h533_sources_added: 2, h533_claims_added: 1, h533_group_events_added: 1,
  h533_member_event_candidates_added: 0, h533_new_member_years_added: 0, h533_date_evidence_facts_added: 0,
  h533_identity_records_added: 0, h533_runtime_changed: false, h533_validated: false,
  h533_validation_passed: null, h533_validation_failed: null,
  h533_validation_scope: 'R15 source/claim/event/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;

const report = [
  '# H533｜お台場学園雨天中止告知：AKB48出演段落與未解流程（研究稿）', '',
  '## 可直接核實的範圍', '',
  'AKB48 Official Blog的2007年5月月索引列有「5月6日（日）お台場学園～文化祭～チョコラヴ＆AKB48スペシャルイベントについて」等活動標題，也列出「お台場学園～文化祭～」AKB48出演雨天中止のお知らせ。官方索引可支持告知標題曾被刊載；被連結的公告本文在本次直讀時回傳cache miss，未能確認其發文時間、細節或完整當日流程。', '',
  'エケペディア年表把活動定於2007-05-06，並稱AKB48出演因雨中止，但該條目旁沒有可見事件專屬引註。故本批只記錄「AKB48出演段落有雨天取消告知」；不把整個「チョコラヴ＆AKB48」節目、Chocolove單位、其他環節或所有出席者一併判作取消。', '',
  '本批仍屬research-only，未接入遊戲runtime。', '',
  '## 可作人生模擬的研究線索（未實作）', '',
  '若後續設計這類事件，玩家的生活差異可以改變得知消息與承受成本的時點：有人在安排遠征／請假前收到告知，有人已出門才知道，也有人留在家中、只在日後看到消息。這些只是可選的虛構人生條件；不能宣稱當年售票、退款、通知渠道、現場替代節目或玩家真的到場。', '',
  '## 登錄與限制', '',
  '- 新增2來源／1主張／1群體事件／1矩陣gap；0成員候選、身份、人年、日期presence及runtime。',
  '- 來源：[AKB48 Official Blog 2007年5月索引](https://ameblo.jp/akihabara48/archive3-200705.html)；[エケペディア年表](https://48pedia.org/AKB48%E3%81%AE%E6%AD%B4%E5%8F%B2_(2005%E5%B9%B4_-_2014%E5%B9%B4))。',
  '- 未知：中止公告全文與發布時刻、現場天氣細節、活動其他段落是否照常、出發前可否收到消息、票務／退款、實際出席及後續玩家記憶。',
  '- 指定驗證器預期540項；只驗研究資料與凍結v0.11完整性，不代表已接runtime或實玩。存檔／replay／runtime未變，沒有build/game/browser tests。',
  '- 套用前備份：output/r15/backups/H533-2026-11-19-preapply/。',
].join('\n') + '\n';

if (existsSync(resolve(root, files.report))) throw new Error('H533 report already exists; refusing to overwrite.');
if (existsSync(backup)) {
  for (const path of backupFiles) {
    const saved = resolve(backup, path.replaceAll('/', '__'));
    if (!existsSync(saved) || hash(saved) !== hash(resolve(root, path))) throw new Error(`H533 backup mismatch; refusing overwrite: ${path}`);
  }
} else {
  mkdirSync(backup, { recursive: true });
  for (const path of backupFiles) {
    const target = resolve(backup, path.replaceAll('/', '__'));
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(root, path), target);
  }
}

const countLine = '**現時總數：** 2118來源／2228主張／1584群體事件／5481成員候選；421身份／1303已知人年（完整分母unknown）／3645日期事實；矩陣518列／517 checks／500 gap／16 partial／2 reference-only／0 full／0 runtime-verified。';
const zh = [
  '## H533｜お台場学園「AKB48出演雨天中止」告知與現場分支（研究驗收540項預期）', '',
  '- 官方AKB48 Blog 2007年5月索引列出5月6日「チョコラヴ＆AKB48スペシャルイベント」及「AKB48出演雨天中止のお知らせ」標題；連結公告正文cache miss。エケペディア年表稱AKB48出演因雨取消，但該條目沒有可見專屬引註。',
  '- 僅記錄AKB48出演段落，不推斷整場或Chocolove部分也取消。公告時間、完整現場流程、交通／票務／退款、玩家是否出行均unknown；新增2來源／1主張／1群體事件／1矩陣gap；0成員候選／身份／人年／date presence／runtime。',
  '- ' + countLine, '- 研究稿：docs/research/akb-2007-odaiba-rain-cancellation-h533.md；備份：output/r15/backups/H533-2026-11-19-preapply/。Research-only，凍結v0.11、存檔及replay未變。', '',
  '### 未完成／下一步', '',
  '- 中止原文、發布時間、天氣細節、活動其他節目狀態與退款政策仍未核實；下一批先查2007未覆蓋媒介／地域題材並繼續去重。',
].join('\n');
const en = [
  '## Latest research checkpoint — H533 (designated validator expected 540 checks)', '',
  'H533 records the official AKB48 blog archive titles for a May 6 Odaiba Gakuen Chocolove & AKB48 event and a rain-cancellation notice specifically naming AKB48. The linked notice body returned a cache miss. A community history timeline says the AKB48 appearance was cancelled due to rain, without a visible event-specific citation. The cancellation is not extended to Chocolove or the whole event. Two sources / one claim / one group event / one matrix gap; no member candidates / identities / member-years / date-presence / runtime changes.', '',
  countLine + ' Research-only; frozen v0.11/save/replay unchanged; no build/game/browser tests. H533 report: docs/research/akb-2007-odaiba-rain-cancellation-h533.md.',
].join('\n');
const inventory = [
  '## H533新增來源｜お台場学園AKB48出演雨天中止告知', '', '| ID | 來源 | 用途與限制 |', '|---|---|---|',
  '| AKB15-S2121 | [AKB48 Official Blog 2007年5月索引](https://ameblo.jp/akihabara48/archive3-200705.html) | 索引列5月6日活動、出演公告及AKB48出演雨天中止通知標題；連結的中止公告正文cache miss，不能核發文時間與活動全流程。 |',
  '| AKB15-S2122 | [エケペディア AKB48歷史年表](https://48pedia.org/AKB48%E3%81%AE%E6%AD%B4%E5%8F%B2_(2005%E5%B9%B4_-_2014%E5%B9%B4)) | 社群編輯年表稱5月6日活動中的AKB48出演因雨取消；未見事件專屬註腳，只作次級線索，不能推定Chocolove或其他環節。 |', '',
  'H533新增2來源／1主張／1群體事件／1矩陣gap；0成員候選／身份／人年／date presence。',
].join('\n');

writeFileSync(resolve(root, files.report), report, 'utf8');
prepend(files.progress, '# ' + zh);
prepend(files.tasks, [
  '## H533｜お台場学園雨天中止告知與AKB48出演段落', '',
  '- [x] 直讀AKB48官方2007年5月月索引，確認活動與雨天中止公告標題；中止原文cache miss，保留該界限。',
  '- [x] 將エケペディア時間線的2007-05-06／雨天取消敘述標作次級來源，並限定在AKB48出演，不推論Chocolove或整場取消。',
  '- [x] 新增2來源／1主張／1群體事件／H533矩陣gap；0成員候選／identity／人年／date presence/runtime，建立研究稿、來源索引、備份及交接。',
  '- [ ] 執行指定研究驗證器並更新實際通過數；中止公告正文、天氣細節、其他活動流程、票務及退款仍unknown。',
].join('\n'));
prepend(files.inventory, inventory); prepend(files.readme, en); prepend(files.researchReport, en);
prepend(files.codex, [
  '## Latest research checkpoint — H533 (validator pending, expected 540 checks)', '',
  'H533 records the official May 2007 AKB48 blog archive titles for the May 6 Odaiba Gakuen special event and an AKB48 rain-cancellation notice. The linked notice body returned a cache miss. A community timeline says the AKB48 appearance was cancelled due to rain but has no visible event-specific citation. Do not generalize cancellation to Chocolove or the rest of the event. Two sources / one claim / one group event / one matrix gap; no member/year/date-presence/runtime additions. Report: docs/research/akb-2007-odaiba-rain-cancellation-h533.md. Backup: output/r15/backups/H533-2026-11-19-preapply/. Run only node scripts/validate-r15-research.mjs; research-only; frozen v0.11/save/replay unchanged.',
].join('\n'));
prepend(files.debug, [
  '## Latest research checkpoint — H533 (validator pending)', '',
  'The official blog archive shows an AKB48出演雨天中止 notice title for the May 6 Odaiba Gakuen event; original notice body returned a cache miss. A community timeline says the AKB48 appearance was cancelled because of rain but lacks a visible item citation. Chocolove and other segments remain unresolved. Two sources / one claim / one group event / one matrix gap; no member candidates, years or runtime. Run node scripts/validate-r15-research.mjs (expected 540 checks); research-only, frozen v0.11/save/replay unchanged.',
].join('\n'));

write(files.sources, sources); write(files.claims, claims); write(files.events, events);
write(files.matrix, matrix); write(files.summary, summary);
writeFileSync(resolve(root, files.validator), expectedValidator, 'utf8');
console.log(JSON.stringify({ batch: 'H533', backup, sourcesAdded: newSources.length, claimsAdded: 1, groupEventsAdded: 1, memberCandidatesAdded: 0, runtimeChanged: false, totals: { sources: sources.length, claims: claims.length, events: events.length, matrix: matrix.counts } }, null, 2));

