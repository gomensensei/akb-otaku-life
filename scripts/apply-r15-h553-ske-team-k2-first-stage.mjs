import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H553-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-ske-team-k2-first-stage-h553.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: data + '/sources.json', claims: data + '/claims.json', events: data + '/events.json', memberEvents: data + '/member-events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const matrix = json(paths.matrix), summary = json(paths.summary);
const sourceId1 = 'AKB15-S2149', sourceId2 = 'AKB15-S2150', claimId = 'AKB15-C2265';
const eventId = 'ske48-team-k2-first-stage-debut-at-sunshine-sakae-2009-06-13';
const skeAtAkbEvent = 'ske48-akb48-theater-four-performances-ticket-application-2009-06-06-07';
ensure(summary.latest_research_batch === 'H552' && summary.h552_validated === true && summary.h552_validation_passed === 559 && summary.h552_validation_failed === 0, 'H553 requires the validated H552 baseline.');
ensure(sources.length === 2144 && claims.length === 2256 && events.length === 1599 && memberEvents.length === 5570 && matrix.counts.rows === 537 && matrix.counts.checks === 536 && matrix.counts.gap === 519, 'H553 baseline changed; inspect before applying.');
ensure(!existsSync(backup) && !sources.some((row) => [sourceId1, sourceId2].includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H553'), 'H553 destination is already occupied; inspect before applying.');

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

sources.push({
  id: sourceId1,
  title: 'サカエ経済新聞：SKE48チームKII劇場デビュー（2009年6月13日）',
  url: 'https://sakae.keizai.biz/headline/1046/',
  published_at: '2009-06-24',
  publication_date_status: 'Article page displays 2009-06-24; exact time is not required for this claim.',
  retrieved_at: '2026-11-19', source_level: 'B_contemporaneous_local_news_directly_opened',
  retrieval_status: 'Directly opened contemporaneous Sakae Keizai newspaper report dated June 24, 2009. It reports Team KII debuted at the SKE48 Theater inside SUNSHINE SAKAE on June 13, describes the debut stage as a cover of the AKB48 Team A/Team B 「会いたかった」 stage, and attributes approximate demand and audience-composition observations to the outlet and a group-office staff member. It gives no named performer roster, absolute venue capacity, applicant denominator, application mechanism, individual entry result or individual fan attendance.',
  observed_via: 'The report says Team KII debuted June 13 at SKE48 Theater (SUNSHINE STUDIO) in SUNSHINE SAKAE, Nagoya. It says applications were about four times the stated capacity, many fans had gathered from the morning, and an office staff member felt there were comparatively many first-time Team KII viewers alongside Team S supporters. These are contemporaneous newspaper descriptions and an attributed staff impression, not an independently counted audience or applicant statistic. It describes the debut performance as a Team A/Team B 「会いたかった」 stage cover. It does not list the as-run performers, exact capacity, application/lottery process, ticket prices, broadcast or an individual attendee.',
  content_sensitivity: 'Public group debut and attributed audience observation; no member-private information.',
  rights_status: 'Concise factual paraphrase only; no article image or extensive article text reproduced.',
  claims: [claimId],
});
sources.push({
  id: sourceId2,
  title: '日本クラウン公式アーティストプロフィール：SKE48 Team KII stage chronology',
  url: 'https://www.crownrecord.co.jp/s/c01/artist/ske48/profile?ct=jpop&ima=0000&link=ROBO004',
  published_at: null,
  publication_date_status: 'Current label profile page does not show its publication or update timestamp; used as retrospective confirmation only.',
  retrieved_at: '2026-11-19', source_level: 'B_official_record_label_profile_directly_opened',
  retrieval_status: 'Directly opened Nippon Crown’s official SKE48 artist profile. Its theater-history paragraph lists Team KII’s first 「会いたかった」 stage from June 13, 2009. It is retrospective label-profile information, not a contemporaneous show report or ticket-access source.',
  observed_via: 'The profile says Team KII staged its first 「会いたかった」 performance from 2009-06-13, corroborating the date and stage title in the contemporaneous Sakae Keizai account. It does not confirm the opening-day cast, local-news attendance estimates, applicant counts or individual fan access.',
  content_sensitivity: 'Public group discography/theater chronology only.',
  rights_status: 'Factual metadata and concise paraphrase only.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: 'サカエ経済新聞於2009-06-24報道，SKE48 Team KII於2009-06-13在名古屋・SUNSHINE SAKAE內的SKE48劇場（SUNSHINE STUDIO）出道；報道稱初日演出為AKB48 Team A／Team B的「会いたかった」公演。日本クラウン的SKE48官方藝人檔案亦記錄Team KII自2009-06-13開始首個「会いたかった」公演。同期報道另稱申請數約為定員四倍、當日早上已有粉絲聚集；文章引述事務所職員的觀察，認為初次觀看Team KII者相對較多，並有支持Team S的觀眾。以上需求數字與觀眾組成屬媒體描述／職員印象，不是獨立統計。沒有完整演出成員名單、場館精確容量、申請規則、實際中選者或任何個別玩家出席證據。',
  source_ids: [sourceId1, sourceId2], event_date: '2009-06-13', known_since: '2009-06-24',
  valid_from: null, valid_to: null,
  date_precision: 'Contemporaneous local report identifies June 13, 2009 as the debut; the current label profile retrospectively confirms the same stage start date. Report was published June 24; actual individual entry and attendance remain unknown.',
  verification_status: 'Direct contemporaneous Sakae Keizai report cross-checked against Nippon Crown’s official SKE48 profile. Use news observations as attributed estimates only; do not infer application mechanics, full cast or individual participation.',
  claim_type: 'SKE48_TEAM_KII_FIRST_STAGE_DEBUT_AND_LOCAL_AUDIENCE_CONTEXT_2009_06_13',
  module: 'GROUP_EVENT_ARCHIVE_AND_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'Public team-stage debut and source-attributed audience observations.',
  rights_status: 'Factual metadata and concise paraphrase only.',
  content_review_status: 'Add one distinct group-level Team KII home-theater debut related chronologically to the preceding SKE48 AKB Theater visit. Retain the contemporary estimate and staff impression as attributed, not a census or universal fan sentiment. Do not fabricate cast names, exact capacity, ticket route, draw outcome or player attendance. No member rows are warranted by the available named-cast evidence.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2009-06-13', event_end_date: null, known_since: '2009-06-24',
  date_precision: 'Contemporaneous local-news report published June 24 says Team KII debuted June 13; Nippon Crown’s official profile retrospectively records the first 「会いたかった」 stage from June 13.',
  kind: 'completed_sister_group_team_theater_debut_with_attributed_demand_context',
  title: 'SKE48 Team KII初日：名古屋の劇場で「会いたかった」開演',
  venue: 'SKE48劇場（SUNSHINE STUDIO）／SUNSHINE SAKAE，名古屋',
  source_ids: [sourceId1, sourceId2], claim_ids: [claimId], related_event_ids: [skeAtAkbEvent],
  verification_status: 'Contemporaneous local report states the team debuted June 13 at the SKE48 Theater and describes the stage as a Team A/Team B 「会いたかった」 cover; official Nippon Crown profile confirms the first Team KII 「会いたかった」 stage began on that date. The newspaper’s four-times-capacity demand is approximate and its audience-mix comment is attributed to a staff member.',
  actual_attendance: 'The local report confirms the team debut as an event and describes many fans gathering from the morning. It gives no independently counted crowd, exact capacity, named audience members or individual player attendance.',
  event_access: 'The contemporary report says applications were about four times capacity, but gives no exact capacity, application route, eligibility, ticket price, selection rule or result. Do not convert the reported demand ratio into player odds or a guarantee of attendance.',
  scope_note: 'A distinct June 13 home-theater Team KII opening, chronologically following the June 6–7 SKE48 AKB Theater schedule. The contemporary account describes a new team and an audience impression but names no performers; add no member candidates, identities, member-years or date-presence facts.',
  playability: 'research_only; a Nagoya-area player may encounter the local report, recognize the stage title, and decide whether to follow a new team, ask friends about future shows, wait for later coverage, or leave it aside. An existing AKB/SKE fan may recognize 「会いたかった」 while a new or distant fan may learn about Team KII through later media. The reported demand does not reveal application odds or guarantee that the player attended; work, school, family, travel, money and personal interest remain optional constraints.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'A contemporaneous local newspaper reports Team KII’s June 13, 2009 theater debut in Nagoya and describes the opening stage as 「会いたかった」; a later official label profile confirms the date and stage start. The newspaper attributes a roughly four-times-capacity application estimate and a newcomer-heavy impression to its report/interview.',
    optional_player_paths: ['notice the local report and follow Team KII after the debut', 'recognize 「会いたかった」 as a familiar stage title and compare its new-team performance context', 'hear from a Team S-supporting friend but decide the new lineup is not their focus', 'live far away or have work/school/care and wait for later reports', 'never see the article and encounter the team later through another song or event'],
    boundaries: ['The reported approximate demand ratio is not a published applicant count or selection probability.', 'The staff impression about first-time Team KII viewers is attributed commentary, not a fan census or universal reaction.', 'No named debut cast, exact venue capacity, application mechanism, ticket price, selection result or individual attendance is available in these sources.', 'The H552 cross-region theater visit and this home-theater debut are separate events; neither proves a particular player attended the other.', 'All player routes remain research-only; runtime/save/replay/frozen v0.11 unchanged.'],
  },
});

const report = [
  '# H553｜SKE48 Team KII初日：名古屋劇場的新團隊與「会いたかった」', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 兩個時期相近、層級不同的來源', '',
  '[サカエ経済新聞於2009-06-24的同期報道](https://sakae.keizai.biz/headline/1046/)記述Team KII於6月13日在名古屋SUNSHINE SAKAE內的SKE48劇場出道，並稱首演為AKB48 Team A／Team B的「会いたかった」公演。日本クラウン的[官方SKE48藝人檔案](https://www.crownrecord.co.jp/s/c01/artist/ske48/profile?ct=jpop&ima=0000&link=ROBO004)亦將Team KII首個「会いたかった」公演起始日列為2009-06-13。前者是同期地方報道，後者是唱片公司官方簡史；兩者可支持團體級日期與公演名稱，不能替代完整演出名單。', '',
  '同期報道稱當日申請約為定員四倍、早上已有粉絲聚集，並引述事務所職員認為初次觀看Team KII者相對較多，同時有支持Team S的觀眾。這些是媒體估算及具名來源類型的職員印象，沒有精確定員、申請母數、抽選規則或觀眾普查，不能直接變成遊戲勝率或「所有粉絲都怎樣想」。', '',
  '## 可供玩家遭遇的角度（未實作）', '',
  '- 名古屋生活圈玩家可能從地方新聞第一次留意新Team；原有AKB／SKE粉絲可以因熟悉「会いたかった」而注意到它被新團隊演出；遠方玩家或忙於學校、工作、照顧的人，也可以只看新聞、延後接觸或完全略過。',
  '- 玩家可以對新團隊產生好奇、先觀望、留意下一次公演消息，或沒有特別興趣。這則報道沒有票價、申請方式或名額明細，因此不可寫成玩家一定能抽票或出席。',
  '- 報道中的「約四倍」只作同期需求描述；不能當作4選1中選率。職員對觀眾組成的觀察也只作被引述的印象。', '',
  '## 入庫與驗收界線', '',
  '新增2來源／1主張／1個已報道的群體事件／1列矩陣gap；0成員候選／身份／人年／日期presence。事件無具名演出成員名單，按團體工作保存；H552是同年稍早、不同地點的SKE48到AKB48劇場排程，兩者僅作時間軸關聯。研究稿不代表runtime可玩。',
].join('\n');
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');

matrix.rows.push({
  id: 'H553', subject: 'SKE48 Team KII在名古屋劇場出道與初日需求觀察',
  year_range: '2009-06-13; contemporary local report published 2009-06-24', claim_ids: [claimId], claim_source: paths.claims,
  research_status: '2 sources (1 contemporaneous local news report plus 1 official label history page) / 1 claim / 1 completed group event / 0 named member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record Team KII’s reported June 13 Nagoya theater debut and 「会いたかった」 stage using contemporaneous local coverage cross-checked with the label profile. Attribute the roughly four-times-capacity demand and newcomer-heavy impression to the report/staff; do not treat either as a census, exact applicant count, odds, or universal fan response. Do not invent cast, ticket rules, exact capacity, draw results or player attendance. No member topic is added because no opening-day cast is named. Related to, but distinct from, the June 6–7 SKE48 AKB Theater event. Research-only; frozen v0.11/save/replay unchanged.',
  evidence: [`${paths.sources}#${sourceId1}`, `${paths.sources}#${sourceId2}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, `${paths.events}#${skeAtAkbEvent}`, reportPath],
  note: '新團隊初日與熟悉公演曲目的重複觀看可以觸發不同入坑記憶；將媒體估算與玩家自身經歷分開。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H553｜SKE48 Team KII名古屋劇場初日（指定研究驗收待跑）', '',
  '- 以2009同期サカエ経済新聞報道核對2009-06-13 Team KII在SUNSHINE SAKAE的SKE48劇場出道，以及首演「会いたかった」；日本クラウン官方藝人檔案作日期／stage交叉確認。',
  '- 同期報道的「約四倍定員」是媒體報稱，觀眾組成是受訪職員印象；不是獨立統計、官方中選機率或普遍粉絲感受。來源未列具名初日cast，因此0成員列／身份／人年／日期presence。',
  '- 新增2來源／1主張／1群體事件／1矩陣gap；預期2146來源／2257主張／1600事件／5570候選／3688日期facts；矩陣538列／537 checks／520 gaps。Research-only；runtime／存檔／replay／v0.11未改。',
]);
prepend('TASKS.md', [
  '## H553｜SKE48 Team KII首個劇場公演與名古屋新團隊接觸', '',
  '- [x] 核對同期地方報道及日本クラウン官方簡史，確認2009-06-13出道、SUNSHINE SAKAE劇場與「会いたかった」公演。',
  '- [x] 將約四倍需求和新觀眾印象標成媒體估算／受訪職員觀察，不當作勝率、精確母數或全體粉絲反應。',
  '- [x] 因來源沒有具名初日cast，保留團體題材，不硬加成員列或人年。',
  '- [ ] 執行指定研究驗收器，確認H552歷史相容視圖及H553新增資料。',
  '- [ ] 繼續找2009不同類型及非重複的AKB／姊妹團地域、媒體、生活階段入口。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H553 (designated validator pending)', '',
  'H553 adds a contemporaneous Sakae Keizai report and Nippon Crown’s official artist profile confirming Team KII’s June 13, 2009 theater debut at SKE48劇場 in SUNSHINE SAKAE and the first 「会いたかった」 stage. The newspaper’s roughly four-times-capacity demand is an attributed estimate; its audience-mix description is an office staff impression, not a census or ticket probability. No opening cast, exact capacity, application mechanism, ticket price, draw result or personal attendance is established. No member row/year is added. The event is distinct from H552’s earlier SKE48 AKB Theater schedule.',
  '',
  'Expected totals: 2146 sources / 2257 claims / 1600 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 538 rows / 537 checks / 520 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: docs/research/akb-2009-ske-team-k2-first-stage-h553.md. Pre-apply snapshot: output/r15/backups/H553-2026-11-19-preapply/. Apply script: scripts/apply-r15-h553-ske-team-k2-first-stage.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H553 validation checkpoint — pending', '',
  '- H553 adds 2 sources / 1 claim / 1 completed group event / 1 matrix gap; 0 member rows, identities, member-years or date-presence facts.',
  '- Expected totals: 2146 sources, 2257 claims, 1600 group events, 5570 member candidates, 3688 date facts; matrix 538 / 537 / 520. Full member-year denominator unknown.',
  '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Preserve the attributed/approximate status of the four-times-capacity report and staff impression; keep frozen v0.11.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H553來源使用｜Team KII於名古屋劇場初日', '',
  `- [サカエ経済新聞同期報道](${sources.find((row) => row.id === sourceId1)?.url})記述Team KII於2009-06-13在SUNSHINE SAKAE的SKE48劇場出道，首演為「会いたかった」；申請約四倍定員及新觀眾印象屬報道估算／職員觀察。日本クラウン[官方SKE48檔案](${sources.find((row) => row.id === sourceId2)?.url})確認日期和Team KII首stage。沒有具名cast或票務規則。研究稿：${reportPath}。`,
]);
prepend('RESEARCH_REPORT.md', [
  '## H553｜SKE48 Team KII在名古屋劇場出道', '',
  '- 2009年同期サカエ経済新聞報道Team KII於6月13日在SUNSHINE SAKAE出道並演出「会いたかった」；日本クラウン官方藝人頁記錄同一stage起始日期。',
  '- 「約四倍定員」及觀眾構成分別是同期媒體需求描述、受訪職員印象；沒有具名cast／個人到場／票務機制。按團體層級保存，research-only。稿：docs/research/akb-2009-ske-team-k2-first-stage-h553.md。',
]);
prepend('README.md', [
  '## Latest research update — H553', '',
  'H553 records Team KII’s June 13, 2009 Nagoya theater debut and its 「会いたかった」 stage, cross-checking a contemporary local report with Nippon Crown’s SKE48 profile. The four-times-capacity figure and newcomer-heavy description stay attributed to the newspaper/interview. No cast, ticket rules, odds or individual attendance are inferred. Validation is pending; research-only, runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H553', latest_research_batch_note: 'H553 records Team KII’s June 13, 2009 Nagoya theater debut and 「会いたかった」 stage; the local report’s demand and audience observations stay attributed and approximate, with no member cast or access rules inferred.',
  sources: 2146, claims: 2257, group_event_research_rows: 1600, member_event_candidates: 5570,
  history_matrix_rows: 538, history_matrix_checks: 537, history_matrix_gaps: 520, history_matrix_gap: 520,
  h553_sources_added: 2, h553_claims_added: 1, h553_group_events_added: 1, h553_member_event_candidates_added: 0,
  h553_new_member_years_added: 0, h553_date_evidence_facts_added: 0, h553_identity_records_added: 0, h553_matrix_rows_added: 1,
  h553_runtime_changed: false, h553_validated: false, h553_validation_passed: 0, h553_validation_failed: 0,
  h553_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2146, latest_batch_claim_count: 2257, latest_batch_group_event_count: 1600,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 2, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 2, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 2, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const path of unique(Object.values(paths).filter((path) => path !== paths.validator && path !== paths.validation))) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.memberEvents ? memberEvents : path === paths.matrix ? matrix : path === paths.summary ? summary : null;
  if (value !== null) put(path, value);
}
console.log(JSON.stringify({ batch: 'H553', backup, added: { sources: 2, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2146, claims: 2257, groupEvents: 1600, memberCandidates: 5570, dateFacts: 3688, matrixRows: 538, checks: 537, gaps: 520 }, runtimeChanged: false }));
