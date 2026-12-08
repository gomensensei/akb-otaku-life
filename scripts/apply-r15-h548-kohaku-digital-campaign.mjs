import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H548-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2007-kohaku-digital-campaign-h548.md';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const sources = json(data + '/sources.json');
const claims = json(data + '/claims.json');
const events = json(data + '/events.json');
const matrix = json('config/qa/history-interaction-matrix.json');
const summary = json('output/r15-summary.json');
const sid = 'AKB15-S2143';
const cids = ['AKB15-C2257', 'AKB15-C2258', 'AKB15-C2259'];
const eid = 'akb-2007-kohaku-official-digital-campaign';
const reportPathAbsolute = resolve(root, reportPath);
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const backupPaths = [data + '/sources.json', data + '/claims.json', data + '/events.json', 'config/qa/history-interaction-matrix.json', 'output/r15-summary.json', 'scripts/validate-r15-research.mjs', 'output/r15/research-validation.json', ...docs];
ensure(summary.latest_research_batch === 'H547' && summary.h547_validated === true && summary.h547_validation_passed === 554 && summary.h547_validation_failed === 0, 'H548 requires validated H547.');
ensure(sources.length === 2138 && claims.length === 2248 && events.length === 1595 && matrix.counts.rows === 532 && matrix.counts.checks === 531 && matrix.counts.gap === 514, 'H548 baseline changed; inspect before applying.');
ensure(!existsSync(backup) && !existsSync(reportPathAbsolute) && !sources.some((x) => x.id === sid) && !cids.some((id) => claims.some((x) => x.id === id)) && !events.some((x) => x.id === eid) && !matrix.rows.some((x) => x.id === 'H548'), 'H548 destination already exists.');
mkdirSync(backup, { recursive: true });
for (const p of backupPaths) {
  const out = resolve(backup, p);
  mkdirSync(dirname(out), { recursive: true });
  copyFileSync(resolve(root, p), out);
}

sources.push({
  id: sid,
  title: 'AV Watch：第58回NHK紅白官方PC・手機網站與觀眾參與',
  url: 'https://av.watch.impress.co.jp/docs/20071220/nhk.htm',
  published_at: '2007-12-20',
  publication_date_status: '記事末尾に2007年12月20日と記載。NHK於前一日公布數值。',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_industry_news_directly_opened_reporting_NHK_announcement',
  retrieval_status: '直接開啟AV Watch記事本文。報道NHK官方PC／手機網站PV、紅白検定、紅白フラッシュ影片數、視聽者審查員登記及預定除夕播出的楽屋ヘッドライン；NHK原始公告目前未直接取得。',
  observed_via: 'NHK於12月19日公布第58回紅白官方PC 664萬PV、手機360萬PV；58問紅白検定截至12月18日為PC 183萬PV、手機99萬PV；紅白フラッシュ網上影片於12月20日時有12段。視聽者審查員截至12月19日10時登記為手機36,349人（定員50,000）、ワンセグ8,943人及數碼電視11,600人（後兩者無定員）。12月31日節目中預定經官方網站、數據廣播及手機網站提供楽屋ヘッドライン。PV不是獨立人數；文章沒有給出完整統計期間、去重方法或地區觸及。沒有證據顯示12段影片包括AKB48個別特集。',
  content_sensitivity: 'Programme-level public digital features and aggregate counts only.',
  rights_status: 'Facts and concise paraphrase only; no article text or media copied.',
  claims: cids,
});
claims.push(
  {
    id: cids[0],
    claim: 'AV Watch於2007-12-20報道NHK前一日公布第58回紅白官方PC網站664萬PV、手機網站360萬PV。紅白検定頁截至12月18日為PC 183萬PV、手機99萬PV。這些是頁面瀏覽次數，不是獨立使用者、AKB粉絲或玩家觸及數；總站PV的完整統計期間與去重方法未載。',
    source_ids: [sid], event_date: '2007-12-18/2007-12-20', known_since: '2007-12-19',
    valid_from: null, valid_to: null,
    date_precision: 'AV Watch is dated Dec 20 and attributes totals to an NHK announcement on Dec 19; quiz page views are as of Dec 18. Total-site measurement window is unstated.',
    verification_status: 'Directly opened contemporaneous AV Watch report of an NHK announcement; original NHK release and counting method were not located.',
    claim_type: 'NHK_KOHAKU_2007_OFFICIAL_SITE_PAGEVIEW_AND_QUIZ_METRICS',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT', sensitivity: 'normal',
    content_sensitivity: 'Programme-level pageview totals only; no unique-person or AKB-specific reach inferred.',
    rights_status: 'Metadata and concise paraphrase only.',
    content_review_status: 'Do not use PV as unique people, encounter odds, or AKB fan counts.',
  },
  {
    id: cids[1],
    claim: 'AV Watch指出官方網站提供58問紅白検定，並於12月20日時配信12段紅白フラッシュ網上影片。既有Sony官方媒體頁另列AKB48紅白特集電視播映預告；沒有資料證明AKB特集包含在12段網上影片之內，也沒有各地可用性或玩家觀看證據。',
    source_ids: [sid, 'AKB15-S315'], event_date: '2007-11/2007-12-31', known_since: '2007-11-13',
    valid_from: null, valid_to: null,
    date_precision: 'AV Watch lists 12 clips as of Dec 20; the Sony page lists an AKB TV feature but does not identify online clips.',
    verification_status: 'Directly opened AV Watch supports programme-level web content; existing Sony official archive supports a separate AKB TV feature. No source connects them.',
    claim_type: 'KOHAKU_2007_PROGRAMME_LEVEL_DIGITAL_CONTENT_AND_AKB_FEATURE_SCOPE',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT', sensitivity: 'normal',
    content_sensitivity: 'Public programme-level content metadata only.',
    rights_status: 'Metadata and concise paraphrase only.',
    content_review_status: 'Keep the 12 site videos separate from the AKB-specific TV schedule.',
  },
  {
    id: cids[2],
    claim: 'AV Watch記錄2007-12-19上午10時紅白視聽者審查員登記：手機36,349人（上限50,000）、ワンセグ8,943人及數碼電視11,600人（後兩者無名額上限）；另預告12月31日經官方網站、數據廣播及手機網站播出楽屋ヘッドライン。登記數不是投票結果或節目觀眾數；預告不證明實際完整播出、設備相容或玩家參與。',
    source_ids: [sid], event_date: '2007-12-19/2007-12-31', known_since: '2007-12-19',
    valid_from: null, valid_to: null,
    date_precision: 'Registration cut-off is Dec 19 10:00; backstage feed was planned for Dec 31 and has no located as-run log.',
    verification_status: 'Directly opened contemporaneous report relaying NHK numbers and plans; eligibility and personal access are unknown.',
    claim_type: 'KOHAKU_2007_VIEWER_JURY_REGISTRATION_AND_PLANNED_BACKSTAGE_FEED',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT', sensitivity: 'normal',
    content_sensitivity: 'Aggregate programme registration counts and plans only.',
    rights_status: 'Metadata and concise paraphrase only.',
    content_review_status: 'Programme-wide registration, not a vote for AKB48/member; do not infer participation odds.',
  }
);

events.push({
  id: eid, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2007-12-18/2007-12-31', event_end_date: '2007-12-31', known_since: '2007-12-19',
  date_precision: 'Metrics were reported Dec 18–20; Dec 31 backstage feed was a plan. Site launch and completed delivery are unestablished.',
  kind: 'nhk_kohaku_2007_official_web_quiz_video_and_viewer_judging_campaign',
  title: '第58回NHK紅白歌合戦：官方網站、紅白検定、視聽者審查與幕後資訊',
  venue: 'NHK紅白官方PC／手機網站、數碼電視與ワンセグ數據廣播（地域與設備可用性未核）',
  source_ids: [sid], claim_ids: cids,
  related_event_ids: ['akb-2007-kohaku-first-broadcast-appearance', 'akb-2007-kohaku-flash-preview-and-rerun-schedule'],
  verification_status: 'One directly opened contemporaneous report relays NHK programme-level web metrics and plans. An existing Sony official archive separately lists AKB48’s short TV feature. No evidence identifies AKB in the 12 online clips or documents individual access.',
  actual_attendance: 'Pageviews and registrations are programme-level counts, not unique people, AKB audience, completed votes or player participation.',
  event_access: 'Report describes PC/mobile pages and digital TV/one-seg channels, but not eligibility, regional/network reach, device compatibility, costs, completed delivery or player access.',
  scope_note: 'Broader digital participation around the 58th Kohaku, adjacent to AKB48’s first appearance but not AKB-only. The 12 online videos are not connected to AKB; programme-wide judging is not a vote for AKB48 or a member.',
  playability: 'research_only; a fictional viewer may try the general Kohaku website quiz, follow programme information, register as a viewer judge if eligible, watch television without using the portal, miss it due to work/family plans, learn later, or remain uninterested. These optional routes are unimplemented; access, eligibility and outcomes are unknown.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The report describes a programme-wide quiz, video distribution, viewer-judge registrations and a planned backstage feed. Sony separately lists AKB48’s TV feature; this does not establish that the web videos included AKB48.',
    optional_player_paths: [
      'open the general official site after learning AKB48 will appear and try the Red-and-White history quiz',
      'check programme news by phone or computer, then compare the broadcast with family or work plans',
      'consider programme-wide viewer-judge registration if eligible; it is not a vote for AKB48',
      'watch the TV feature without using the portal',
      'miss the quiz/feed, read a recap later, or never encounter the campaign'
    ],
    boundaries: [
      'PV are page views, not unique users, fans, votes, or encounter probability.',
      'No evidence shows the 12 online clips included the AKB48 TV feature.',
      'Registration concerns programme judging, not AKB48 or an individual member.',
      'Dec 31 backstage feed is a plan; actual delivery and personal viewing are unknown.',
      'Eligibility, regional availability, equipment, connection costs and participation are unknown.',
      'All routes remain research-only; runtime, save, replay and frozen v0.11 are unchanged.'
    ]
  }
});

const report = [
  '# H548｜第58回NHK紅白歌合戦官方網站互動與觀眾參與',
  '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。',
  '',
  '## 同期報道記錄',
  '',
  '[AV Watch於2007-12-20直接刊出的報道](https://av.watch.impress.co.jp/docs/20071220/nhk.htm)轉述NHK前一日公布的數字：官方PC網站664萬PV、手機網站360萬PV。這些是頁面瀏覽，不是去重訪客、AKB粉絲、收視人數或玩家觸及率；報道沒有說明全站統計期間、重複瀏覽方式或跨裝置去重。',
  '',
  '官方網站提供58問「紅白検定」；截至12月18日，PC頁面183萬PV、手機頁面99萬PV。AV Watch稱12月20日時有12段「紅白フラッシュ」影片。既有Sony官方媒體頁另列AKB48的電視特集預告，但沒有證據證明AKB特集包括在12段網上影片中，或任何玩家曾看過。',
  '',
  '報道記錄截至12月19日10時的視聽者審查員登記：手機36,349人（定員50,000）、ワンセグ8,943人、數碼電視11,600人（後兩者無名額上限）。登記數不是實際投票，也不代表AKB48或成員得票。除夕「楽屋ヘッドライン」只是預告；本批未找到實際播出日誌。',
  '',
  '## 研究中的玩家遭遇（尚未實作）',
  '',
  '- 新飯可在AKB出場前先做節目級問答；答題內容是否提AKB未有來源。',
  '- 有手機／電腦習慣的角色可查節目資訊或考慮登記審查員；也可只看電視、因工作或家庭安排缺席、稍後補新聞，或完全沒興趣。',
  '- 紅白審查員機制不是AKB總選舉，不能轉成AKB站位票、成員好感或玩家人氣值。',
  '- 個人資格、地域覆蓋、家中設備、資費、實際服務與角色參與均未核實，需保留為不同假想路線。',
  '',
  '同一段AKB史實可令新飯先做問答、老飯記得年末紅白、輪班者翌日補新聞、海外角色多年後看回顧；這些是待實作的玩家路線，不是2007年受眾事實。本批沒有觸發粉絲度、收入、記憶、投票或成就。',
  '',
  '## 資料庫與待查',
  '',
  '新增1來源、3主張、1節目級群體活動和1列驗收矩陣；新增0成員候選、身份、人年與日期presence。網站上線日、PV統計期間／去重、資格與地域可用性、審查員投票結果、幕後資訊as-run、12段網上影片清單及玩家個人參與仍unknown。研究稿不接runtime。',
  '',
  '來源：[AV Watch同期報道](https://av.watch.impress.co.jp/docs/20071220/nhk.htm)；既有[AKB官方媒體頁](https://www.akb48-web.com/m_media.html)只支持另一條AKB電視特集預告。',
  '',
  '指定研究驗證器只檢查研究資料索引與凍結版本，不代表模擬、存檔、replay或瀏覽器實玩。'
].join('\n');
writeFileSync(reportPathAbsolute, report + '\n', 'utf8');

matrix.rows.push({
  id: 'H548',
  subject: '2007年第58回NHK紅白官方PC／手機網站、紅白検定、視聽者審查員與幕後資訊',
  year_range: '2007-11/2007-12-31; reported metrics 2007-12-18 through 2007-12-20; launch date unknown',
  claim_ids: cids, claim_source: data + '/claims.json',
  research_status: '1 directly opened contemporaneous source / 3 programme-level claims / 1 group event / 0 member rows, identities, member-years or date facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Pageviews and programme registrations are not unique users, AKB audience, votes or encounter odds. Preserve the 58-question quiz, 12 online videos and planned Dec 31 backstage feed at programme level; do not claim the 12 clips include AKB48. Keep the separate official AKB TV feature as context. Eligibility, access, actual delivery and player viewing remain unknown; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [data + '/sources.json#' + sid, ...cids.map((id) => data + '/claims.json#' + id), data + '/sources.json#AKB15-S315', data + '/events.json#' + eid, reportPath],
  note: '此數碼參與入口可供不同設備及時間條件的玩家路線研究；證據只支持節目級功能，不證明玩家參與或AKB專屬回應。'
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H548｜第58回紅白官方網站與節目級數碼參與（研究驗收待跑）', '',
  '- 直接開啟2007-12-20 AV Watch同期報道，整理PC／手機網站PV、紅白検定、12段紅白フラッシュ影片、審查員登記與除夕幕後資訊預告。',
  '- 不把PV／登記數寫成獨立人數、AKB粉絲數或實際投票；不宣稱網站12段影片含AKB特集。',
  '- 新增1來源／3主張／1群體活動／1矩陣缺口；0成員候選、身份、人年及date-presence。runtime、存檔、replay與v0.11未改。',
  '- 研究稿：docs/research/akb-2007-kohaku-digital-campaign-h548.md；備份：output/r15/backups/H548-2026-11-19-preapply/。',
  '- 指定驗收待跑；預期2139來源／2251主張／1596群體事件／5568成員候選／3686日期facts；矩陣533列／532 checks／515 gaps。',
  '- 待查：網站上線日、PV去重／期間、資格、地域設備可用性、幕後資訊as-run與影片逐段清單。'
]);
prepend('TASKS.md', [
  '## H548｜第58回紅白官方網站互動及多平台參與', '',
  '- [x] 直接核讀同期AV Watch報道並按日期保存網站PV、紅白検定、影片配信及審查員登記。',
  '- [x] 分開節目級功能與AKB特集；保留影片名單、資格、地域可用性、實際播出及玩家參與未知。',
  '- [x] 新增來源／主張／群體event／矩陣列與research-only玩家路徑。',
  '- [ ] 執行指定研究驗收器並保留H547及更早歷史斷言。',
  '- [ ] 後續續查2007–2008不同類型公開媒體、粉絲參與及生活限制；不以網站PV猜AKB受眾。'
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H548 (designated validator pending)', '',
  'H548 adds one directly opened AV Watch report dated Dec 20, 2007 about the 58th NHK Kohaku official PC/mobile site, 58-question 紅白検定, 12 紅白フラッシュ videos, viewer-judge registration counts, and a planned Dec 31 楽屋ヘッドライン feed. It records 1 source / 3 claims / 1 group event / 1 matrix row; no member rows, identities, member-years or date-presence facts. Page views remain page views, registrations are programme-wide, and the 12 web videos are not shown to include AKB48’s separate TV feature.',
  '',
  'Expected totals: 2139 sources / 2251 claims / 1596 group events / 5568 member candidates / 3686 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 533 rows / 532 checks / 515 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.',
  'Report: docs/research/akb-2007-kohaku-digital-campaign-h548.md. Pre-apply snapshot: output/r15/backups/H548-2026-11-19-preapply/. Apply script: scripts/apply-r15-h548-kohaku-digital-campaign.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.'
]);
prepend('DEBUG_HANDOFF.md', [
  '## H548 validation checkpoint — pending', '',
  '- H548 changes source/claim/event/matrix research indexes, designated research-validator compatibility and documents only; member indexes and runtime/save/replay are unchanged.',
  '- Expected totals: 2139 sources, 2251 claims, 1596 group events, 5568 member candidates, 3686 date facts; matrix 533 rows / 532 checks / 515 gaps. Member-year denominator remains unknown.',
  '- Run only node scripts/validate-r15-research.mjs. Do not run build/game/browser tests. Preserve frozen v0.11; H548 remains research-only.'
]);
prepend('SOURCE_INVENTORY.md', [
  '## H548來源使用｜2007年第58回紅白官方網站與多平台觀眾互動', '',
  '- One directly opened contemporaneous AV Watch article dated 2007-12-20 relays NHK’s Dec 19 announcement and records site pageviews, the quiz, 12 video items, viewer-judge registrations and a planned backstage feed.',
  '- Adds 1 source / 3 claims / 1 programme-level group event / 0 individual member rows. PV are not unique people; registrations are not voting outcomes; no claim that AKB48 appears in the 12 web videos.',
  '- Full provenance and limitations: docs/research/akb-2007-kohaku-digital-campaign-h548.md.'
]);
prepend('RESEARCH_REPORT.md', [
  '## H548｜紅白官方網頁、紅白検定與多平台節目參與', '',
  '- AV Watch’s Dec 20, 2007 report relays programme-level pageviews, quiz traffic, 12 video items, viewer-judge registrations and a planned backstage feed.',
  '- Counts are not unique users, AKB audience, votes or player participation. The article does not establish that the 12 web clips included AKB48’s separate TV feature.',
  '- Adds 1 source / 3 claims / 1 group event / 0 member rows / 0 new member-years or date facts; 1 research-only matrix row. Report: docs/research/akb-2007-kohaku-digital-campaign-h548.md.'
]);
prepend('README.md', [
  '## Latest research update — H548', '',
  'H548 indexes a contemporaneous report on the 58th NHK Kohaku official PC/mobile site, quiz, video offer, viewer-judge registration and planned backstage feed. It keeps programme-level counts separate from AKB48-specific content and player participation.',
  'Adds 1 source / 3 claims / 1 group event / 0 individual member rows; totals 2139 sources / 2251 claims / 1596 group events / 5568 member candidates / 3686 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 533 rows / 532 checks / 515 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.',
  'Validation is pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. Report: docs/research/akb-2007-kohaku-digital-campaign-h548.md.'
]);

Object.assign(summary, {
  latest_research_batch: 'H548',
  latest_research_batch_note: 'H548 records programme-wide web, quiz, viewer-registration and planned backstage routes; none is an AKB-specific vote or verified player exposure.',
  sources: 2139, claims: 2251, group_event_research_rows: 1596, member_event_candidates: 5568,
  history_matrix_rows: 533, history_matrix_checks: 532, history_matrix_gaps: 515, history_matrix_gap: 515,
  h548_sources_added: 1, h548_claims_added: 3, h548_group_events_added: 1,
  h548_member_event_candidates_added: 0, h548_new_member_years_added: 0, h548_date_evidence_facts_added: 0,
  h548_identity_records_added: 0, h548_matrix_rows_added: 1, h548_runtime_changed: false,
  h548_validated: false, h548_validation_passed: 0, h548_validation_failed: 0,
  h548_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2139, latest_batch_claim_count: 2251, latest_batch_group_event_count: 1596,
  latest_batch_member_event_candidate_count: 5568, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1, latest_batch_sources_reused: 0, latest_batch_claims_added: 3,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 1, sources_reused: 0, claims: 3, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 1, claims: 3, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});
for (const [path, value] of [[data + '/sources.json', sources], [data + '/claims.json', claims], [data + '/events.json', events], ['config/qa/history-interaction-matrix.json', matrix], ['output/r15-summary.json', summary]]) put(path, value);
console.log(JSON.stringify({ batch: 'H548', backup, added: { sources: 1, claims: 3, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2139, claims: 2251, groupEvents: 1596, memberCandidates: 5568, dateFacts: 3686, matrixRows: 533, checks: 532, gaps: 515 }, runtimeChanged: false }));
