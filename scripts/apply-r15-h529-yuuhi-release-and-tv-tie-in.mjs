import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H529-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', readme: 'README.md',
  report: 'docs/research/akb-2007-yuuhi-o-miteiru-ka-support-song-tv-tie-in-h529.md',
};
if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const relative of Object.values(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H528' || summary.h528_validated !== true || summary.h528_validation_passed !== 535 || sources.length !== 2108 || claims.length !== 2222 || events.length !== 1578 || matrix.counts.rows !== 513 || matrix.counts.checks !== 512 || matrix.counts.gap !== 495 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error('Unexpected H529 pre-apply baseline; inspect current state before applying.');
}
const sourceId = 'AKB15-S2113', claimId = 'AKB15-C2231';
const eventIds = ['akb-2007-yuuhi-tv-ending-theme-tie-in-scheduled', 'akb-2007-yuuhi-o-miteiru-ka-single-release'];
if (sources.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) || events.some((row) => eventIds.includes(row.id)) || matrix.rows.some((row) => row.id === 'H529')) throw new Error('Possible duplicate H529 record exists.');

const source = {
  id: sourceId,
  title: 'Sony Music官方唱片目錄：「夕陽を見ているか？」初回生産限定盤Type A',
  url: 'https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFCL-1403',
  published_at: null,
  publication_date_status: 'The catalogue lists the single release date and a scheduled TV tie-in start; the original catalogue-page publication/update date is not shown.',
  retrieved_at: '2026-11-19',
  retrieval_status: 'Directly opened the official Sony Music product page. It lists 2007-10-31 release, pre-tax price ¥1,524, the official promotional description as AKB48’s first support song, and the MBS/TBS-network programme ランキンの楽園 ending-theme tie-in starting 2007-10-19. This product-page listing is not a programme as-run log or proof of audience reception.',
  source_level: 'A_official_label_product_catalog',
  observed_via: 'Directly opened on 2026-11-19. Product metadata and tie-in lines are visible; no original posting date, episode log, local schedule, ratings or listener data are provided.',
  content_sensitivity: 'public_group_music_product_and_tv_tie_in_metadata',
  rights_status: 'Metadata and concise paraphrase only; no lyrics, music, video or jacket image copied.',
  claims: [claimId],
};
const claim = {
  id: claimId,
  claim: 'Sony Music官方商品目錄列出AKB48單曲「夕陽を見ているか？」初回生産限定盤Type A於2007-10-31發售，未連稅價1,524日圓；頁面以「AKB48初の応援歌」作官方宣傳定位，並描述歌曲鼓勵人在艱難日子仍做自己。目錄把歌曲列為MBS・TBS系「ランキンの楽園」片尾主題曲，並標示2007-10-19起播、節目一般時段每週五18:54。此為產品頁的發售及タイアップ資料，未提供該集實播證據、單集觀眾、各地域實際接收或個別玩家曾看／購買的證據；目錄頁本身的原始刊登／更新時間未知。',
  source_ids: [sourceId], event_date: '2007-10-31', known_since: null,
  date_precision: 'Official product-page release date; same listing records the TV tie-in start as 2007-10-19, with no episode-level as-run evidence.',
  verification_status: 'Direct official Sony Music catalogue page; product and tie-in metadata only, not a broadcast record or reception survey.',
  claim_type: 'AKB48_YUUHI_SUPPORT_SONG_RELEASE_AND_TV_ENDING_THEME_TIE_IN',
  module: 'GROUP_MUSIC_RELEASES_AND_MEDIA_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_group_music_product_and_tv_tie_in_metadata',
  rights_status: 'Paraphrase only; no lyrics copied.',
  content_review_status: 'Attribute “first support song” to official catalogue framing. Do not treat the listed tie-in start as an episode-level as-run record, and do not infer audience response, all-region reception, song popularity or a player’s emotional response.',
};
const eventsToAdd = [
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [],
    event_date: '2007-10-19', known_since: null,
    kind: 'official_product_catalogue_tv_ending_theme_tie_in_start',
    source_ids: [sourceId], claim_ids: [claimId],
    verification_status: 'Sony Music product catalogue lists「ランキンの楽園」as a MBS/TBS-network ending-theme tie-in and marks a 2007-10-19 start; no episode-level as-run record was checked.',
    actual_attendance: 'Not an in-person event; no broadcast audience or individual viewer data is reported.',
    event_access: 'The catalogue describes a MBS/TBS-network programme and a general Friday 18:54 slot. Local affiliate schedules, exact episode, reception and player viewing are unknown.',
    scope_note: 'A scheduled/promotional tie-in start record only, distinct from the Oct 31 single release. “Nationwide network” metadata does not mean every household saw the song.',
    playability: 'research_only; fictional routes may condition a pre-release song encounter on television access, household schedule, work/school timing and region, while missed/unknown reception remains a valid branch. No as-run or player exposure is implemented.',
  },
  {
    id: eventIds[1], generation: null, member_ids: [], member_names_ja: [],
    event_date: '2007-10-31', known_since: null,
    kind: 'official_group_single_release_and_support_song_positioning',
    source_ids: [sourceId], claim_ids: [claimId],
    verification_status: 'Sony Music official product catalogue lists the release date, pre-tax price and official “first support song” promotional positioning.',
    actual_attendance: 'Not an in-person event; no sales or listener totals are claimed.',
    event_access: 'The listing gives a pre-tax price of ¥1,524 for the named Type A product. Regional stock, store access, family purchase rules and any individual purchase are unknown.',
    scope_note: 'One group song/product topic. Official emotional positioning is not proof of fan consensus or a universal effect.',
    playability: 'research_only; a fictional player may buy, defer, hear through a source-supported future broadcast only if access is later verified, seek a peer’s opinion, or skip. No purchase, encounter or mood response is guaranteed; no runtime behavior is implemented.',
  },
];
sources.push(source); claims.push(claim);
for (const row of eventsToAdd) events.push(row);
matrix.rows.push({
  id: 'H529', subject: '「夕陽を見ているか？」發售前電視タイアップ與官方「初の応援歌」定位',
  year_range: 'Tie-in start listed as 2007-10-19; single release 2007-10-31; exact catalogue publication/update date and episode-level broadcast unknown',
  claim_ids: [claimId], claim_source: paths.claims,
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Sony Music官方目錄記錄單曲「夕陽を見ているか？」Type A於2007-10-31發售、未連稅1,524日圓，並以「AKB48初の応援歌」定位；同頁列出MBS/TBS系「ランキンの楽園」片尾タイアップ由10月19日開始及一般節目時段。日期／文案是商品目錄資訊，沒有單集實播或個別收視證據。把發售與起播資料分成兩筆group event；不新增成員題材、人年、身份、日期presence或runtime。玩家電視／排班／地域接觸只屬可選research-only構想，不預設情緒或購買。',
  evidence: [`${paths.sources}#${sourceId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventIds[0]}`, `${paths.events}#${eventIds[1]}`, paths.report],
  research_status: 'One official product listing supports both the scheduled tie-in metadata and release information. No episode-level airing, player exposure, members or audience response added.',
  note: 'Unknown: original catalogue publication date, as-run episode logs, local affiliate schedules, actual TV reception, audience counts, regional product stock and individual purchase/viewing.',
});
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H529', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H529 adds Sony Music’s direct product listing for「夕陽を見ているか？」, which records the Oct 31 release, a scheduled Oct 19 MBS/TBS-network ending-theme tie-in, ¥1,524 before tax and official “first support song” framing. No episode-level as-run, audience reception or player access is inferred.',
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 2, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 1, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 2, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_count: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_member_year_names: [], latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0, latest_batch_topic_counts: {}, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Directly opened official Sony Music catalogue; records release metadata and a scheduled TV tie-in.',
  latest_batch_note: 'Pre-release TV encounter and release-day choices are research-only. Official “support song” framing does not dictate the player’s response.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, h529_sources_added: 1, h529_claims_added: 1,
  h529_group_events_added: 2, h529_member_event_candidates_added: 0, h529_new_member_years_added: 0,
  h529_date_evidence_facts_added: 0, h529_identity_records_added: 0, h529_runtime_changed: false,
  h529_validated: false, h529_validation_passed: null, h529_validation_failed: null,
  h529_validation_scope: 'R15 source/claim/event/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events);
writeJson(paths.matrix, matrix); writeJson(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H529', backup, additions: { sources: 1, claims: 1, groupEvents: 2, memberCandidates: 0, memberYears: 0, dateFacts: 0, identities: 0, runtimeChanged: false }, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: summary.member_event_candidates, memberYears: summary.known_verified_member_year_records, dateFacts: summary.member_date_evidence_facts, matrix: matrix.counts } }, null, 2));
