import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H554-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-ske-first-theater-outside-solo-concert-h554.md';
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
const sourceId = 'AKB15-S2151', reusedSourceId = 'AKB15-S2150', claimId = 'AKB15-C2266';
const eventId = 'ske48-first-solo-theater-outside-concert-hajimete-no-kagai-jugyo-2009-05-24';
const laterTeamK2Event = 'ske48-team-k2-first-stage-debut-at-sunshine-sakae-2009-06-13';
ensure(summary.latest_research_batch === 'H553' && summary.h553_validated === true && summary.h553_validation_passed === 560 && summary.h553_validation_failed === 0, 'H554 requires the validated H553 baseline.');
ensure(sources.length === 2146 && claims.length === 2257 && events.length === 1600 && memberEvents.length === 5570 && matrix.counts.rows === 538 && matrix.counts.checks === 537 && matrix.counts.gap === 520, 'H554 baseline changed; inspect before applying.');
ensure(sources.some((row) => row.id === reusedSourceId && row.url.includes('crownrecord.co.jp')) && !sources.some((row) => row.id === sourceId) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H554') && !existsSync(backup), 'H554 destination/source baseline is occupied or changed; inspect before applying.');

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const reusedOfficialProfile = sources.find((row) => row.id === reusedSourceId);
ensure(reusedOfficialProfile && !(reusedOfficialProfile.claims ?? []).includes(claimId), 'H554 official profile claim link is already present or missing.');
reusedOfficialProfile.claims = [...(reusedOfficialProfile.claims ?? []), claimId];
reusedOfficialProfile.retrieval_status += ' The same official profile also says SKE48 held its first solo concert outside SKE48劇場, 「初めての課外授業」, at 名古屋ボトムライン on May 24, 2009; it lists the July 30 second concert as a later group milestone.';
reusedOfficialProfile.observed_via += ' For H554, the profile paragraph explicitly identifies the 2009-05-24 名古屋ボトムライン 「初めての課外授業」 as the first solo SKE48 concert outside its theater. This is a retrospective official profile record, not a contemporary ticket or attendance report.';
sources.push({
  id: sourceId,
  title: 'SKE48 OFFICIAL WEB SITE：ライブDVD「初めての課外授業～2009.5.24 名古屋ボトムライン」',
  url: 'https://ske48.co.jp/discography/detail/16/',
  published_at: null,
  publication_date_status: 'Current official discography detail page displays the DVD release date but no publication/update timestamp for the page itself.',
  retrieved_at: '2026-11-19', source_level: 'A_official_group_discography_directly_opened',
  retrieval_status: 'Directly opened SKE48 OFFICIAL WEB SITE discography entry. It lists the live DVD 「初めての課外授業～2009.5.24 名古屋ボトムライン」 released 2009-12-23, says it contains footage of the concert SKE48 held outside the SKE48 Theater as its first solo concert on 2009-05-24, and gives catalog number HMBH-1038 and price ¥3,810 including tax. The page gives no ticketing, eligibility, attendance count, complete as-run roster or individual attendance evidence.',
  observed_via: 'Official discography detail page: 「初めての課外授業～2009.5.24 名古屋ボトムライン」; live DVD release date 2009-12-23; description calls it the footage of SKE48’s first solo concert held outside SKE48劇場 on 2009-05-24; catalog HMBH-1038, ¥3,810 including tax. It does not state the original concert ticket price, application route, venue capacity, audience total, full cast, exact as-run setlist, overseas DVD availability or any person’s attendance/viewing.',
  content_sensitivity: 'Public group event and product metadata only.',
  rights_status: 'Factual metadata and concise paraphrase only; no image, video, lyrics or extensive text reproduced.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: '日本クラウン官方SKE48藝人檔案記載，SKE48於2009-05-24在名古屋ボトムライン舉行首次離開SKE48劇場的單獨演唱會「初めての課外授業」。SKE48官方唱片目錄列出同名現場DVD於2009-12-23發售，並說明收錄該場2009-05-24演唱會內容，商品編號HMBH-1038、標示價格3,810日圓（含稅）。兩個來源均為官方回顧／目錄紀錄，並非演出當時的公告。來源未提供原演唱會票價、申請與入場制度、場館容量、到場人數、完整實際出演名單或個人參與／觀看證據；DVD發售資料亦不證明玩家購買、觀看或海外供貨。',
  source_ids: [reusedSourceId, sourceId], event_date: '2009-05-24', known_since: null,
  valid_from: null, valid_to: null,
  date_precision: 'Both official retrospective records give the event date as 2009-05-24; the discography page separately dates the DVD release to 2009-12-23. The source pages do not establish when a 2009 player first learned of the concert.',
  verification_status: 'Cross-checked against Nippon Crown’s official SKE48 artist profile and the SKE48 official discography detail page. Treat concert occurrence/date/place/first-outside-theater characterization and later DVD metadata as official retrospective records; do not infer original admission rules, as-run cast, individual attendance or DVD access.',
  claim_type: 'SKE48_FIRST_SOLO_THEATER_OUTSIDE_CONCERT_AND_LATER_DVD_RECORD_2009_05_24',
  module: 'GROUP_EVENT_ARCHIVE_AND_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'Public group concert and official home-video catalog metadata.',
  rights_status: 'Factual metadata and concise paraphrase only.',
  content_review_status: 'Add one group-level 2009 event for SKE48’s first solo concert outside its theater. Keep the official retrospective event record separate from the later DVD-release access path. No cast, concert ticket price, ticketing rules, audience count, player attendance or viewing is established; do not add member/year topics. Candidate game choices remain research-only and do not imply actual product access or purchase.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2009-05-24', event_end_date: null, known_since: null,
  date_precision: 'Both Nippon Crown’s official artist profile and SKE48’s official discography retrospectively identify the concert as 2009-05-24; the discography separately dates the DVD release to 2009-12-23.',
  kind: 'first_solo_concert_outside_home_theater_with_later_video_release',
  title: 'SKE48首次劇場外單獨演唱會「初めての課外授業」',
  venue: 'ボトムライン，名古屋',
  source_ids: [reusedSourceId, sourceId], claim_ids: [claimId], related_event_ids: [laterTeamK2Event],
  verification_status: 'Two official retrospective catalog/profile records identify the May 24, 2009 Nagoya Bottom Line event as SKE48’s first solo concert outside SKE48劇場; the official discography says the released DVD contains footage of the concert. These sources do not establish its original ticketing or the viewer’s personal access.',
  actual_attendance: 'The official retrospective records establish the concert as an event and later list a DVD containing its footage. No independently counted audience, complete as-run cast or individual attendee/viewer is identified.',
  event_access: 'The official sources do not provide the concert’s ticket price, application or admission route, eligibility, capacity or attendance count. The DVD was listed for release on 2009-12-23 at ¥3,810 including tax, but this does not establish local stock, later availability, overseas delivery, purchase, borrowing or viewing.',
  scope_note: 'This is SKE48’s first solo concert outside its home theater, held at Nagoya Bottom Line on 2009-05-24; it is separate from the June 6–7 SKE48 visit to AKB48 Theater and precedes Team KII’s June 13 home-theater debut. The retrospective records name no complete cast, so no member candidates, identities, member-years or date-presence facts are added.',
  playability: 'research_only; as a historical archive entry, the event can anchor a later encounter with SKE48’s move beyond its theater. When the documented DVD release date arrives, a fictional player could consider the listed ¥3,810 purchase within discretionary resources, wait, or skip; do not claim that a particular player knew of the concert beforehand, attended, found stock, bought or watched the DVD. Distance, school, work, family and budget may shape player-authored options, but original ticket access is unknown.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'Official records retrospectively identify 「初めての課外授業」 as SKE48’s first solo concert outside SKE48劇場, held at 名古屋ボトムライン on 2009-05-24; an official SKE48 listing says a live DVD containing footage was released on 2009-12-23 at ¥3,810 including tax.',
    optional_player_paths: ['if the save already records personal attendance through a separately sourced route, later recall the first theater-outside solo concert as that player’s own memory', 'at the documented DVD release date, choose to save toward the listed price, decline the purchase, or leave the recording for another time', 'encounter the concert retrospectively through the DVD record without claiming the player attended the original date', 'remain focused on AKB48 or another interest and never follow SKE48 beyond its theater'],
    boundaries: ['These sources are official retrospective profile/catalog records, not the concert-day announcement or contemporaneous ticket notice.', 'No full performance roster, exact as-run setlist, ticket price, application route, eligibility, capacity, audience count or personal attendance is established.', 'The DVD’s release and listed price do not establish stock, overseas availability, purchase, borrowing or actual viewing.', 'The player paths are hypothetical research design only; they are not historical fan testimony or implemented runtime choices.', 'No member candidate, identity, member-year or date-presence fact is added; runtime/save/replay/frozen v0.11 remain unchanged.'],
  },
});

const report = [
  '# H554｜SKE48首次劇場外單獨演唱會與後來的DVD入口', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 官方資料所能確認的事件', '',
  '[日本クラウン官方SKE48藝人檔案](https://www.crownrecord.co.jp/s/c01/artist/ske48/profile?ct=jpop&ima=0000&link=ROBO004)回顧記載，SKE48於2009-05-24在名古屋ボトムライン舉行首場離開SKE48劇場的單獨演唱會「初めての課外授業」。[SKE48官方唱片目錄](https://ske48.co.jp/discography/detail/16/)另列同名現場DVD於2009-12-23發售，說明收錄該場演唱會內容，商品編號HMBH-1038，標示價格3,810日圓（含稅）。兩頁均是官方回顧／目錄資料，並非當日公告或觀眾記錄。', '',
  '因此可記錄「SKE48首次走出專用劇場舉行單獨演唱會」及約七個月後出現的官方影像商品入口。這是團體規模與接觸渠道變化的歷史素材；不能只憑場館在名古屋便推定所有當地玩家都知情、買到門票或親身出席。', '',
  '## 可以轉化成的遭遇（未實作）', '',
  '- 當時已追蹤SKE48的玩家，若透過其他已核實的世界資訊得知這場演出，可以選擇繼續留意新場地、只追劇場活動，或暫時略過；本批來源沒有確認2009年5月的公告／宣傳渠道，不能指定玩家必定收到消息。',
  '- 到2009-12-23，遊戲可把已核實的DVD發售與官方標價作為第二個接觸點：玩家可按當時可用預算決定儲錢、延後或不買。價格只限商品標價；商店庫存、海外配送、借閱、實際購買與觀看仍未知。',
  '- 有生活記憶的玩家可以在其後把「第一次看SKE48劇場外單獨演出」收作個人回憶，但是否出席必須由遊戲中的玩家歷史建立，不能由事件資料自動補上。新飯或遠方玩家也可以只經官方影像商品記識此事，或完全不追SKE48。', '',
  '## 入庫與驗收界線', '',
  '新增1個官方來源、重用1個官方來源、1條主張、1個團體事件及1列矩陣gap；0成員候選／身份／人年／日期presence。演唱會日期、名古屋場地、首次劇場外單獨演出的官方回顧描述及後來DVD資料已核；原演唱會票務、票價、容量、觀眾數、完整實際出演名單、2009年玩家知情渠道及個人到場仍未知。指定研究驗證器結果另記於進度；驗收只代表研究資料／凍結v0.11完整性，不代表遊戲實玩。',
].join('\n');
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');

matrix.rows.push({
  id: 'H554', subject: 'SKE48首次劇場外單獨演唱會與其後DVD入口',
  year_range: '2009-05-24 concert; 2009-12-23 DVD release; retrospective official records', claim_ids: [claimId], claim_source: paths.claims,
  research_status: '2 official retrospective sources (1 reused official artist profile and 1 official group discography entry) / 1 claim / 1 completed group event / 0 named member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record the official retrospective identification of SKE48’s first solo concert outside SKE48劇場 at 名古屋ボトムライン on 2009-05-24, and the separate 2009-12-23 DVD release, HMBH-1038 and ¥3,810 tax-included listing. Do not infer the original concert’s ticket price/access, capacity, audience, full as-run cast, player awareness/attendance, stock, overseas delivery, purchase or viewing. Keep player budget/interest paths fictional and optional. No member/year topic is added. Research-only; frozen v0.11/save/replay unchanged.',
  evidence: [`${paths.sources}#${reusedSourceId}`, `${paths.sources}#${sourceId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, `${paths.events}#${laterTeamK2Event}`, reportPath],
  note: '場館由劇場拓展至地方live house，與其後DVD媒介形成兩個不同接觸點；個人到場與觀看需由玩家歷史獨立建立。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H554｜SKE48首次劇場外單獨演唱會與後來的DVD入口（指定研究驗收待跑）', '',
  '- 官方日本クラウン藝人檔案及SKE48官方唱片目錄確認2009-05-24名古屋ボトムライン「初めての課外授業」為首次劇場外單獨演唱會；官方目錄另列12月23日發售的現場DVD、HMBH-1038及含稅3,810日圓。',
  '- 新增1來源／重用1來源／1主張／1團體事件／1矩陣gap；0成員列、身份、人年及date-presence。原演唱會票務／票價、cast、玩家知情／出席及DVD購入／觀看未知。Research-only；runtime／存檔／replay／v0.11未改。',
  '- 預期總數2147來源／2258主張／1601群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣539列／538 checks／521 gaps。',
]);
prepend('TASKS.md', [
  '## H554｜SKE48首次劇場外單獨演唱會與DVD後續入口', '',
  '- [x] 直讀日本クラウン官方SKE48檔案與SKE48官方唱片目錄，核對2009-05-24名古屋ボトムライン、首次劇場外單獨演唱會及2009-12-23 DVD metadata。',
  '- [x] 保留原演唱會access／票價／容量、cast、玩家知情及DVD庫存／海外可及／個人購買觀看為unknown；只建立團體事件，不強加成員年度題材。',
  '- [x] 將事件與DVD分成當日歷史、後來媒介入口；選擇保持research-only、非強制、可儲錢／延後／略過。',
  '- [ ] 執行指定研究驗收器，確認H553歷史相容及H554新增資料。',
  '- [ ] 接續查2009下一條不重複的AKB／姊妹團媒介或地域接觸題材。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H554 (designated validator pending)', '',
  'H554 records SKE48’s first solo concert outside SKE48劇場: 「初めての課外授業」 at 名古屋ボトムライン on 2009-05-24. Nippon Crown’s official artist profile and the SKE48 official discography corroborate the date/location/first-outside-theater framing; the latter lists a DVD released 2009-12-23 (HMBH-1038, ¥3,810 tax included) and says it contains the concert footage. These are official retrospective records, not a concert-day announcement or access report. Original ticket price/rules, capacity, full cast, player awareness/attendance and DVD purchase/viewing remain unknown; no member row/year is added.',
  '',
  'Expected totals: 2147 sources / 2258 claims / 1601 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 539 rows / 538 checks / 521 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H554-2026-11-19-preapply/. Apply script: scripts/apply-r15-h554-ske-first-theater-outside-concert.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H554 validation checkpoint — pending', '',
  '- H554 adds 1 source / reuses 1 official source / 1 claim / 1 group event / 1 matrix gap; 0 member rows, identities, member-years or date-presence facts.',
  '- Expected totals: 2147 sources, 2258 claims, 1601 group events, 5570 member candidates, 3688 date facts; matrix 539 / 538 / 521. Full member-year denominator unknown.',
  '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Preserve that sources are retrospective official records and do not imply original ticket access or a player’s attendance/DVD viewing; keep frozen v0.11.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H554來源使用｜SKE48首次劇場外單獨演唱會及DVD記錄', '',
  '- 重用日本クラウン[官方SKE48藝人檔案](' + sources.find((row) => row.id === reusedSourceId).url + ')；新增[SKE48官方唱片目錄](' + sources.find((row) => row.id === sourceId).url + ')。兩者均為官方回顧／目錄資料，記錄2009-05-24名古屋「初めての課外授業」及後來DVD；原票務、cast、個人參與與商品可及未知。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H554｜SKE48首次劇場外單獨演唱會與後來的DVD入口', '',
  '- 官方回顧資料記錄「初めての課外授業」於2009-05-24在名古屋ボトムライン舉行，並作SKE48首次劇場外單獨演唱會；SKE48官方目錄記錄2009-12-23現場DVD及標價。沒有當日票務、cast、玩家到場或DVD觀看資料；research-only。研究稿：' + reportPath + '。',
]);
prepend('README.md', [
  '## Latest research update — H554', '',
  'H554 records SKE48’s first solo concert outside SKE48劇場, 「初めての課外授業」 at 名古屋ボトムライン on 2009-05-24, plus its separately documented 2009-12-23 DVD release. Official records do not establish original ticket rules, full cast, individual attendance, stock or viewing. Research-only; validation pending; runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H554', latest_research_batch_note: 'H554 records SKE48’s first solo concert outside SKE48劇場 at 名古屋ボトムライン on 2009-05-24 and the separately documented DVD release on 2009-12-23; no original ticket access, full cast or individual attendance/viewing is inferred.',
  sources: 2147, claims: 2258, group_event_research_rows: 1601, member_event_candidates: 5570,
  history_matrix_rows: 539, history_matrix_checks: 538, history_matrix_gaps: 521, history_matrix_gap: 521,
  h554_sources_added: 1, h554_sources_reused: 1, h554_claims_added: 1, h554_group_events_added: 1, h554_member_event_candidates_added: 0,
  h554_new_member_years_added: 0, h554_date_evidence_facts_added: 0, h554_identity_records_added: 0, h554_matrix_rows_added: 1,
  h554_runtime_changed: false, h554_validated: false, h554_validation_passed: 0, h554_validation_failed: 0,
  h554_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2147, latest_batch_claim_count: 2258, latest_batch_group_event_count: 1601,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 1, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 1, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const path of unique([paths.sources, paths.claims, paths.events, paths.matrix, paths.summary])) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.matrix ? matrix : summary;
  put(path, value);
}
console.log(JSON.stringify({ batch: 'H554', backup, added: { sources: 1, sourcesReused: 1, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2147, claims: 2258, groupEvents: 1601, memberCandidates: 5570, dateFacts: 3688, matrixRows: 539, checks: 538, gaps: 521 }, runtimeChanged: false }));
