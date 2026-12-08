import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const reportPath = 'docs/research/akb-2010-beginner-japan-record-awards-and-2011-callback-h347.md';
const nextAwardEvent = 'akb-2011-flying-get-japan-record-award-2011-12-30';
const eventId = 'akb-2010-beginner-japan-record-award-excellence-and-2011-callback';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', report: reportPath,
  validator: 'scripts/validate-r15-research.mjs', tasks: 'TASKS.md', progress: 'PROGRESS.md', readme: 'README.md',
  inventory: 'SOURCE_INVENTORY.md', codex: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(['sources', 'claims', 'events', 'matrix', 'summary'].map((key) => [key, read(files[key])]));

assert(data.sources.length === 1442 && data.claims.length === 1450 && data.events.length === 1102, 'H347 expected the validated H346 corpus baseline.');
assert(data.matrix.counts.rows === 334 && data.matrix.counts.checks === 333 && data.matrix.counts.gap === 317, 'H347 expected the passed H346 matrix baseline.');
assert(data.summary.latest_research_batch === 'H346' && data.summary.research_validation_passed === 350 && data.summary.research_validation_failed === 0, 'H347 expected the passed H346 validator baseline.');
assert(![data.sources, data.claims, data.events].some((rows) => rows.some((row) => /第52回日本レコード大賞|52nd Japan Record Award|AKB48 Beginner record award/i.test(JSON.stringify(row)))), 'H347 topic already exists; stop rather than duplicate it.');
assert(!data.matrix.rows.some((row) => row.id === 'H347') && !existsSync(path.resolve(root, reportPath)), 'H347 matrix/report already exists.');

const earlierAward = data.events.find((row) => row.id === nextAwardEvent);
assert(earlierAward && !earlierAward.related_event_ids.includes(eventId), 'H347 must link to the existing 2011 award event exactly once.');
const S = ['AKB15-S1444', 'AKB15-S1445', 'AKB15-S1446'];
const C = ['AKB15-C1451', 'AKB15-C1452'];
assert(!S.some((id) => data.sources.some((row) => row.id === id)) && !C.some((id) => data.claims.some((row) => row.id === id)), 'H347 identifiers already exist.');

const sources = [
  {
    id: S[0], title: '公益社團法人日本作曲家協會：第52回日本レコード大賞官方結果頁',
    url: 'https://www.jacompa.or.jp/record/52.php', published_at: null,
    publication_date_status: 'The archive page identifies the ceremony date as 2010-12-30, but does not display when the web page itself was published.', retrieved_at: '2026-11-16',
    source_level: 'A_official_award_organizer_archive_directly_opened',
    observed_via: 'Directly opened the Japan Composers Association archive. It identifies the 52nd Japan Record Awards as 2010-12-30; names EXILE「I Wish For You」as the Japan Record Award winner; and lists AKB48「Beginner」among the ten 優秀作品賞 entries. The association archive records award results and the award-date, not audience viewing, player reaction, or an individual-member lineup.',
    content_sensitivity: 'Public group/song award result.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[1]],
    retrieval_status: 'Official award organizer archive directly opened; ceremony date, Grand Prix recipient and ten-work 優秀作品賞 list visible.',
  },
  {
    id: S[1], title: 'MANTANWEB 2010-11-20：第52回日本レコード大賞各賞公告',
    url: 'https://mantan-web.jp/article/20101119dog00m200054000c.html', published_at: '2010-11-20',
    publication_date_status: 'Article page displays 2010-11-20 00:00 and a MANTANWEB editorial byline.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporary_named_report_directly_opened',
    observed_via: 'Directly opened contemporary report. It says TBS announced the award categories on Nov 20; AKB48「Beginner」was one of ten 優秀作品賞 selections eligible for the grand prize; the ceremony was scheduled for Dec 30 at the New National Theater with a live TBS-network broadcast planned for 18:30. This is a pre-event schedule and does not prove that a particular viewer received the broadcast or that every announced broadcast detail occurred.',
    content_sensitivity: 'Public award announcement and planned broadcast.', rights_status: 'limited_factual_paraphrase_only', claims: [C[0]],
    retrieval_status: 'Contemporary named article directly opened; publication time, announced categories, scheduled ceremony and planned broadcast visible.',
  },
  {
    id: S[2], title: 'MANTANWEB 2010-12-30：第52回日本レコード大賞最終審査',
    url: 'https://mantan-web.jp/article/20101230dog00m200014000c.html', published_at: '2010-12-30',
    publication_date_status: 'Article page displays 2010-12-30 20:29 and a MANTANWEB editorial byline.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporary_named_report_directly_opened',
    observed_via: 'Directly opened same-day contemporary article. It reports that the 52nd award final judging took place at the New National Theater on Dec 30 and names S/mileage as Best New Artist. This corroborates that the ceremony’s final judging occurred; it does not report the AKB48 performance, the Grand Prix winner, live transmission completion or the player’s viewing.',
    content_sensitivity: 'Public award event report; no private member claims.', rights_status: 'limited_factual_paraphrase_only', claims: [C[1]],
    retrieval_status: 'Same-day named article directly opened; date, venue and final-judging completion reported.',
  },
];

const claims = [
  {
    id: C[0], claim: 'MANTANWEB於2010-11-20報道，TBS公布第52回「輝く！日本レコード大賞」的各賞安排；AKB48「Beginner」列入十項「優秀作品賞」，並屬大賞候選。會前稿把授賞式排於12月30日新國立劇場，預定TBS系18:30直播。這是會前公佈與轉播計劃，不證明個別玩家看到消息或實際收看。',
    source_ids: [S[1]], event_date: '2010-11-20/2010-12-30', known_since: '2010-11-20', date_precision: 'Contemporary announcement on Nov 20; Dec 30 venue and 18:30 broadcast are scheduled details.',
    verification_status: 'Direct contemporary article confirms TBS announcement, the ten-work category list and the future event/broadcast schedule.',
    scope: 'Keep the category award and the single Grand Prix distinct. The planned TBS broadcast is not proof of player access or completed reception; do not invent a player vote or influence on judging.',
  },
  {
    id: C[1], claim: '公益社團法人日本作曲家協會的第52回官方結果頁將2010-12-30列為授賞日：AKB48「Beginner」獲列「優秀作品賞」十作之一；日本レコード大賞本賞則授予EXILE「I Wish For You」。MANTANWEB同日報道第52回最終審査在新國立劇場舉行。AKB的優秀作品賞是已獲得的類別獎項，大賞由另一首作品取得；不把它改寫成全敗或玩家能操控的比賽。',
    source_ids: [S[0], S[2]], event_date: '2010-12-30', known_since: '2010-12-30', date_precision: 'Official organizer result archive gives the award date and recipients; same-day report confirms the final judging took place.',
    verification_status: 'Official organizer archive directly names the Grand Prix and all ten 優秀作品賞 entries; MANTANWEB same-day report corroborates event completion at the venue.',
    scope: 'No AKB-only attendance or viewership is established. Do not invent member remarks, backstage events, disappointment, universal fan feeling or a result affected by player spending/voting.',
  },
];

const event = {
  id: eventId, generation: null, group_relation: '2010「Beginner」獲優秀作品賞、但大賞由EXILE「I Wish For You」取得；與2011年既有「フライングゲット」大賞事件相連，供有記憶的玩家形成年度回望。',
  member_ids: [], member_names_ja: [], event_date: '2010-12-30', known_since: '2010-12-30', kind: 'japan_record_award_excellent_work_and_grand_prize_result',
  source_ids: S, claim_ids: C,
  verification_status: 'Pre-event MANTAN report distinguishes the ten 優秀作品賞 selections and the scheduled TBS broadcast; the official association archive names Beginner among those ten and EXILE as Grand Prix; same-day MANTAN report confirms final judging took place. 2011 connection reuses an existing official award event.',
  actual_attendance: 'No AKB-only attendance, full performing lineup or audience count established in these sources.',
  playability: 'research_only; a character can first encounter the Nov 20 awards announcement through plausible media, then may watch the scheduled Dec 30 TBS broadcast only if their household/media access and schedule allow. A student may share a family television, a shift worker may miss the live window, and an overseas player may have no local broadcast access; these are fictional context variations, not documented audience statistics. Another player may only read the outcome later, skip it, or never hear about it. The category award is real even though the Grand Prix went to EXILE; do not frame it as total defeat. In 2011, the existing official「フライングゲット」Grand Prix result can echo only for characters with a prior memory, while a new fan may experience it as first contact. No player action changes the award and no spending, vote or member-private response is invented.',
  related_event_ids: [nextAwardEvent],
  scope_note: 'Award result is an immutable group/song fact. The story uses different media windows and later memory as player-specific fiction; this batch adds no named member roster, member topic, date presence, broadcast proof or audience survey.',
};

const row = {
  id: 'H347', subject: '2010《Beginner》獲「優秀作品賞」與2011《フライングゲット》大賞的延後回響',
  year_range: '2010-11-20/2011-12-30', claim_ids: C, claim_source: `${corpus}/claims.json`,
  research_status: 'MANTANWEB 2010-11-20會前報道列「Beginner」為十項優秀作品賞／大賞候選，並預告12/30新國立劇場與TBS直播；日本作曲家協會官方結果記「Beginner」獲優秀作品賞、EXILE「I Wish For You」獲大賞；MANTAN同日確認最終審査已在場地舉行。與已核2011《フライングゲット》官方大賞事件互連。預定直播／實際玩家收看分開。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '玩家須先能接觸11月20日獎項公告，才可在個人時間線形成候選歌曲期待；12月30日TBS直播只在新聞所述預定窗口呈現，不推成每地可看或個人有空收看。官方結果中《Beginner》獲「優秀作品賞」，EXILE「I Wish For You」獲大賞；不能把類別獎說成落選，也不能讓玩家投票／消費改變裁決。保留看直播、聽家人談論、翌日讀結果、工作錯過、沒有媒體入口、略過及完全不知情。2011《フライングゲット》結果只對有先前記憶者形成回響；新飯可第一次接觸。沒有具名成員、私人反應或普遍粉絲情緒。本批research-only，未接runtime／存檔／replay，凍結0.11未改。',
  evidence: [...S.map((id) => `${corpus}/sources.json#${id}`), ...C.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${eventId}`, `${corpus}/events.json#${nextAwardEvent}`, `${corpus}/sources.json#AKB15-S972`, `${corpus}/claims.json#AKB15-C968`, reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One group-only award arc plus an explicit relationship to the existing 2011 award result; no member-level claims or actual player viewing; research-only.',
};

const report = `# H347｜《Beginner》獲獎、與大賞擦身而過：兩年連續的音樂獎季\n\n**研究日期：2026-11-16｜日本作曲家協會官方結果頁、MANTANWEB 2010-11-20會前報道及同年12月30日現場報道已直讀。2010年AKB48「Beginner」獲「優秀作品賞」，日本レコード大賞本賞由EXILE「I Wish For You」取得；前者不是全敗。2011年「フライングゲット」大賞結果已在既有官方來源與事件中，本批只連接延後回響。本稿為研究索引與玩法草稿，未接runtime。**\n\n## 史實：兩種獎項結果、兩個年末\n\nMANTANWEB在2010年11月20日報道，TBS公布第52回「輝く！日本レコード大賞」各獎項名單。AKB48「Beginner」列入十項「優秀作品賞」，也在大賞候選之列；當時新聞把授賞式排在12月30日新國立劇場，預定由TBS系18:30直播。這是會前計劃，沒有證明某個角色接收到公告或實際收看節目。[MANTANWEB會前報道，2010-11-20](https://mantan-web.jp/article/20101119dog00m200054000c.html)\n\n日本作曲家協會的第52回官方檔案記錄，2010年12月30日「Beginner」獲「優秀作品賞」，大賞則授予EXILE「I Wish For You」。MANTANWEB同日報道最終審查在新國立劇場舉行。這條事實有兩個層次：AKB48獲一個正式類別獎；最高的大賞由另一作品取得。[日本作曲家協會官方結果](https://www.jacompa.or.jp/record/52.php), [MANTANWEB會後報道，2010-12-30](https://mantan-web.jp/article/20101230dog00m200014000c.html)\n\n作為延後回響，既有AKB15-S972／C968已由同一協會官方頁核實，2011年12月30日第53回日本レコード大賞授予AKB48「フライングゲット」。H347只新增2010年的結果並把兩年事件互連，沒有重複建一份2011事件或新增成員資料。[2011年第53回官方檔案](https://www.jacompa.or.jp/record/53.php)\n\n## 可供模擬的玩家路線（未實裝）\n\n**先有公告，才有期待：**玩家在2010年11月20日之後，可能由新聞、家人共用電視資訊、音樂雜誌或同好知道「Beginner」入選。若生活圈沒有接收這些訊息的渠道，事件可以完全不出現。TBS直播只是會前安排，並非所有國家與地區都能觀看。\n\n- **學生／家庭共用電視：**角色可能想看年末節目，須配合家人節目安排；可以談妥、看部分、只在翌日讀結果，或被其他事情打斷。角色無法控制評審結果。\n- **輪班或長工時工作者：**18:30直播窗口可能和工作撞期；可以事後看新聞、只聽同事提起、錯過，或把空閒留給休息。缺席直播不扣粉絲度。\n- **本地／海外媒體接收有限：**角色可以在活動前看過入圍公告，卻接不到節目；也可能直到2011看到「フライングゲット」獲獎才第一次知道這類獎項。地域不能自動保證TBS訊號、轉播或字幕。\n- **2010結果的個人解讀：**喜歡「Beginner」的角色可以為「優秀作品賞」高興，也可以同時覺得可惜大賞不是它，或對獎項本身無感。這些都是個人反應，不能寫成粉絲群體必然失望或團體實力排名。\n- **2011的記憶回響：**若角色真的追過或記得上一年的「Beginner」獎季，隔年「フライングゲット」成為大賞時可形成「去年期待、今年登頂」的個人回憶；若中途入坑或早已淡出，這只是新的新聞，甚至完全不會觸發。獎項由現實評審決定，玩家消費、投票和粉絲愛意不會改變結果。\n\n這條年末事件以真實獎項作群體背景，把「入圍、類別獎、大賞結果、跨年記憶」分清楚；玩家的人生只改變消息接觸、可觀看時段和事後記憶。所有選擇與回響仍是research-only。\n\n## 索引、驗收與缺口\n\n- 新增3來源／2主張／1個團體事件，並把新事件連接到既有2011年官方大賞事件；0成員題材／身份／人年／日期presence。\n- 缺口：本批未核完整AKB台上名單、當晚演唱／發言、個別成員是否參與所有環節、各地域TBS實際播出及玩家收看；不補播出範圍或觀眾數。\n- 本稿故事、事件條件與個人反應全部research-only；不改runtime、存檔、replay或凍結0.11。研究驗證不代表已實裝或實玩。\n`;

const backupDir = path.resolve(root, 'output/r15/backups/h347-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const full = path.resolve(root, file);
  if (existsSync(full)) copyFileSync(full, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sources); data.claims.push(...claims); data.events.push(event);
earlierAward.related_event_ids.push(eventId);
data.matrix.rows.push({ ...JSON.parse(JSON.stringify(data.matrix.rows.find((row) => row.id === 'H346'))), ...row });
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((x) => x.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((x) => x.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((x) => ['reference_study_only', 'not_applicable_reference_study'].includes(x.runtime_status)).length;

Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap,
  history_matrix_gap: data.matrix.counts.gap, history_matrix_partial: data.matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism, history_matrix_reference_only: data.matrix.counts.reference_study_only,
  history_matrix_reference_study_only: data.matrix.counts.reference_study_only, history_matrix_full: data.matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...data.matrix.counts }, latest_research_batch: 'H347', latest_batch: 'H347',
  latest_research_batch_note: 'H347 adds the 2010 52nd Japan Record Awards announcement and result for AKB48 Beginner, preserving its 優秀作品賞 and EXILE I Wish For You Grand Prix as distinct outcomes. It links to the existing official 2011 Flying Get Grand Prix record for memory-gated callback; all player routes remain research-only.',
  latest_batch_note: 'H347 adds one 2010 group award event and links it to the existing 2011 award event; no member data added.',
  latest: 'H347: 2010 Beginner earned 優秀作品賞; EXILE I Wish For You received the Japan Record Award. A prior memory can echo with the existing 2011 Flying Get award event; no universal fan reaction or player influence.',
  latest_batch_runtime_changed: false, latest_batch_sources_added: 3, latest_batch_claims_added: 2, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 1, latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: [],
  latest_batch_member_year_pairs: [], latest_batch_topic_counts: {}, latest_batch_date_presence_facts_added: 0,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H347 ingested; run only the specified R15 research validator. This is not runtime or gameplay verification.', research_validation_run_at: null,
});

for (const key of ['sources', 'claims', 'events']) write(files[key], data[key]);
write(files.matrix, data.matrix); write(files.summary, data.summary);
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
console.log(JSON.stringify({ batch: 'H347', added: { sources: 3, claims: 2, groupEvents: 1, groupEventsUpdated: 1, memberTopics: 0, identities: 0, personYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
