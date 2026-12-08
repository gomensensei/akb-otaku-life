import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  roster: `${chronology}/member-roster-register.json`, matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const d = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));

assert(d.sources.length === 1435 && d.claims.length === 1442 && d.events.length === 1097 && d.memberEvents.length === 4090, 'H345 expected the validated H344 corpus baseline.');
assert(d.coverage.counts.unique_member_identity_records === 421 && d.coverage.counts.known_verified_member_year_records === 991 && d.coverage.counts.verified_member_year_denominator === null, 'H345 member chronology baseline changed.');
assert(d.roster.date_evidence.length === 2635 && d.roster.counts.member_date_evidence_facts === 2635, 'H345 expected 2,635 synchronized date facts.');
assert(d.matrix.counts.rows === 332 && d.matrix.counts.checks === 331 && d.matrix.counts.gap === 315 && d.summary.latest_research_batch === 'H344' && d.summary.research_validation_passed === 348 && d.summary.research_validation_failed === 0, 'H345 requires the passed H344 matrix and validator baseline.');
assert(!d.sources.some((x) => /AKB1\/48|アイドルと恋したら/.test(JSON.stringify(x))) && !d.claims.some((x) => /AKB1\/48|アイドルと恋したら/.test(JSON.stringify(x))) && !d.events.some((x) => /AKB1\/48|アイドルと恋したら/.test(JSON.stringify(x))), 'H345 topic already exists; stop rather than duplicate it.');

const S = ['AKB15-S1437', 'AKB15-S1438', 'AKB15-S1439', 'AKB15-S1440', 'AKB15-S1441'];
const C = ['AKB15-C1443', 'AKB15-C1444', 'AKB15-C1445', 'AKB15-C1446', 'AKB15-C1447'];
const E = [
  'akb-2010-akb1-48-game-announcement-and-press-conference',
  'akb-2010-akb1-48-psp-game-release',
  'akb-2010-akb1-48-akihabara-store-display',
  'akb-2012-akb1-48-series-shipment-million-callback',
];
const topic = 'akb_2010_akb1_48_game_press_event_and_home_fandom';
const reportPath = 'docs/research/akb-2010-akb1-48-psp-game-and-home-fan-route-h345.md';
assert(!d.sources.some((x) => S.includes(x.id)) && !d.claims.some((x) => C.includes(x.id)) && !d.events.some((x) => E.includes(x.id)) && !d.matrix.rows.some((x) => x.id === 'H345') && !d.memberEvents.some((x) => x.topic_group === topic), 'H345 IDs or matrix row already exist.');

const sources = [
  {
    id: S[0], title: 'BANDAI NAMCO GAMES 2010-09-14：「AKB1/48 アイドルと恋したら…」発表資料',
    url: 'https://www.bandainamco.co.jp/files/56-024EFBC88AKB48EFBC89.pdf', published_at: '2010-09-14',
    publication_date_status: 'The press release dateline is 2010-09-14.', retrieved_at: '2026-11-16',
    source_level: 'A_official_publisher_press_release_directly_opened',
    observed_via: 'Directly opened publisher PDF. It calls the title the first AKB48 officially recognized home video game, gives a PSP release plan for 2010-12-23, describes the fictional premise of 48 members all loving the player and the player choosing one by turning down 47, and lists four package MSRPs: ¥5,229, ¥7,329, ¥10,479 and ¥36,729. These are announced specifications and suggested prices, not verified street prices, individual purchases, or member feelings.',
    content_sensitivity: 'Public product announcement; the romance premise is explicitly an authored game fantasy.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[0], C[2]],
    retrieval_status: 'Official publisher PDF directly opened; platform, concept, planned date, editions and announced prices visible.',
  },
  {
    id: S[1], title: 'AKB48官方新聞索引摘錄：AKB1/48製作發表會（2010-09-14）',
    url: 'https://www.akb48.co.jp/news/detailpage/5365', published_at: '2010-09-14',
    publication_date_status: 'The official search listing displays 2010-09-14; direct page retrieval returned HTTP 503 on the research date.', retrieved_at: '2026-11-16',
    source_level: 'A_official_page_search_index_excerpt_only',
    observed_via: 'Only the official site search-index excerpt was retrievable. It states that a production presentation was held at noon on 2010-09-14 and names 大島優子、板野友美、河西智美 among 19 members present. The full page was not directly opened this turn; do not infer the other 16 identities or activity beyond this reported public appearance.',
    content_sensitivity: 'Public product presentation; no private member interaction claimed.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[1]],
    retrieval_status: 'Official page URL identified; excerpt visible in search results, direct fetch 503. Limited to the indexed excerpt.',
  },
  {
    id: S[2], title: 'BANDAI NAMCO NEWS 22：「AKB1/48」製作発表会回顧',
    url: 'https://www.bandainamco.co.jp/files/ir/newsletter/pdf/bn_news22.pdf', published_at: null,
    publication_date_status: 'Issue 22 is identified; the viewed article section does not show an issue publication date.', retrieved_at: '2026-11-16',
    source_level: 'A_official_corporate_newsletter_directly_opened',
    observed_via: 'Directly opened publisher newsletter, page 8. It retrospectively says a PSP game presentation had been held, reports that 19 AKB48 members appeared, names 大島優子 and 板野友美 as examples, and summarizes product editions and prices. It does not give a complete participant list or exact event date in this article section.',
    content_sensitivity: 'Public corporate event recap and product information.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[1], C[0]],
    retrieval_status: 'Official Bandai Namco newsletter directly opened; article and accompanying event photo description visible.',
  },
  {
    id: S[3], title: 'マイナビニュース 2010-12-25：AKIHABARAアイテム巡り',
    url: 'https://news.mynavi.jp/article/20101225-akibahobby/', published_at: '2010-12-25',
    publication_date_status: 'Article page displays 2010-12-25 05:00.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporary_named_report_directly_opened',
    observed_via: 'Directly opened contemporary report. It says the PSP title had been released on the 23rd, describes its 48-to-one fictional selection premise and announced edition prices, and reports a product display plus a monitor showing AKB members at Sofmap Amusement-kan in Akihabara. This is one reporter’s dated retail observation; it does not establish nationwide stock, queues, purchases, or all-store exposure.',
    content_sensitivity: 'Contemporary public product and retail-display reporting.',
    rights_status: 'limited_factual_paraphrase_only', claims: [C[2], C[3]],
    retrieval_status: 'Named contemporary article directly opened; publication time, release report and specific Akihabara store observations visible.',
  },
  {
    id: S[4], title: 'BANDAI NAMCO GAMES 2012-12-20：「AKB1/48」系列出貨里程碑',
    url: 'https://www.bandainamco.co.jp/files/58E383BC30E38090EFBCA1EFBCA2E38080100E4B887E.pdf', published_at: '2012-12-20',
    publication_date_status: 'The publisher press release is dated 2012-12-20.', retrieved_at: '2026-11-16',
    source_level: 'A_official_publisher_retrospective_directly_opened',
    observed_via: 'Directly opened publisher PDF. It says the 2010 first game and 2011 sequel each recorded 400,000 units shipped; after the third title shipped 250,000 units on its 2012-12-20 launch day, cumulative series shipments exceeded one million. These are publisher-reported shipment figures, not retail sell-through, unique buyers, fan counts, or a 2010 outcome known to players at the time.',
    content_sensitivity: 'Publisher-reported commercial retrospective.',
    rights_status: 'limited_factual_paraphrase_only', claims: [C[4]],
    retrieval_status: 'Official publisher PDF directly opened; date, shipment units, earlier title shipment figures and series total visible.',
  },
];

const claims = [
  {
    id: C[0], claim: 'BANDAI NAMCO GAMES於2010-09-14公布PSP作品「AKB1/48 アイドルと恋したら…」，發表時把它稱為AKB48首款「公式グッズ認定家庭用ゲームソフト」。發行方描述一個明確虛構的戀愛妄想設定：48名成員全部對玩家有好感，玩法最後從48人中拒絕47人並選一人；不表示真人成員有任何私人感情。新聞稿列通常版5,229円、期間限定版7,329円、初回限定版10,479円及PSP同梱版36,729円建議零售價；其中含附加物的商品組合不同。',
    source_ids: [S[0], S[2]], event_date: '2010-09-14', known_since: '2010-09-14', date_precision: 'Publisher press-release dateline; package prices are announced MSRP, not verified transactions.',
    verification_status: 'Direct publisher announcement and later corporate newsletter support platform, product premise and editions. The “first” wording is kept as the publisher’s scoped marketing claim.',
    scope: 'Do not generalize this to the first AKB-related game of any kind. PSP hardware is required to play the software; bundle availability does not mean every player owned one. No purchase, edition, review, or member affinity is inferred.',
  },
  {
    id: C[1], claim: 'AKB48官方索引摘錄把製作發表會標於2010-09-14並稱19名成員到場，列大島優子、板野友美、河西智美為例；BANDAI NAMCO NEWS後來直接回顧19名成員出席並明列大島優子及板野友美。官方頁全文本輪HTTP 503，故未恢復其餘16人名單；不把公開發表會描寫成可與成員私下互動。',
    source_ids: [S[1], S[2]], event_date: '2010-09-14', known_since: '2010-09-14', date_precision: 'Official AKB indexed excerpt supplies the date and three names; corporate newsletter independently names two examples but leaves issue date unstated.',
    verification_status: 'The group presentation and 19-member count are supported by the publisher newsletter. Official AKB search-index excerpt supplies the 2010-09-14 date and the three named attendees; full page was unavailable.',
    scope: 'Only three named people are indexed as public appearances; the other 16 attendees and full program remain unknown. Do not infer individual development, writing, personal views or interactions.',
  },
  {
    id: C[2], claim: 'BANDAI NAMCO原公告把「AKB1/48 アイドルと恋したら…」的PSP發售日列為2010-12-23（予定）；マイナビニュース於12月25日的同期報道回顧稱該軟件已於23日發售。後來的BANDAI NAMCO 2012新聞稿亦稱它是2010年推出的系列第一作。',
    source_ids: [S[0], S[3], S[4]], event_date: '2010-12-23', known_since: '2010-12-25', date_precision: 'Planned date in the September publisher release; completed release date reported by contemporary December 25 news.',
    verification_status: 'Scheduled launch is direct publisher metadata; release completion and exact date are confirmed by a contemporary report published two days later.',
    scope: 'The report does not establish each region’s stock, purchaser count, sell-through, download version, or player access. Do not turn the scheduled announcement alone into completion evidence.',
  },
  {
    id: C[3], claim: 'マイナビニュースの2010-12-25秋葉原商品巡り記事は、ソフマップ アミューズメント館に同作のパッケージ同梱物が展示され、店內螢幕輪播AKB成員影像。這是具名記者的一家秋葉原店舖觀察，沒有報告排隊、售罄、購買者數或其他地區店舖狀況。',
    source_ids: [S[3]], event_date: '2010-12', known_since: '2010-12-25', date_precision: 'Contemporary report dated December 25; store display is placed in the December launch-week context, exact observation time unstated.',
    verification_status: 'One contemporary report directly describes the named Sofmap display and monitor.',
    scope: 'Do not extend one store observation to all Akihabara or Japan. Player can encounter it only if a plausible local route and date align; otherwise media, a friend’s report, or no encounter.',
  },
  {
    id: C[4], claim: 'BANDAI NAMCO於2012-12-20公布出貨數：2010年第一作與2011年第二作各出貨40萬本；第三作「AKB1/149 恋愛総選挙」於2012-12-20首日出貨25萬本後，系列累計出貨超過100萬本。這是公司報告的出貨口徑，不是零售售出、獨立玩家數或普遍粉絲參與率。',
    source_ids: [S[4]], event_date: '2012-12-20', known_since: '2012-12-20', date_precision: 'Publisher release dated the third title launch and announcement of the cumulative shipment threshold.',
    verification_status: 'Official publisher retrospective directly states each earlier title shipment and the cumulative series milestone.',
    scope: 'Retrospective figures were not knowable in September 2010 and must not appear as foreknowledge in an earlier player scene. Shipment counts are not fan counts.',
  },
];

const names = [
  { name: '大島優子', slug: 'oshima-yuko', generation: 2, sourceIds: [S[1], S[2]], role: 'Named in the official event excerpt; publisher newsletter independently names her as an example of the 19 members at the public game presentation.' },
  { name: '板野友美', slug: 'itano-tomomi', generation: 1, sourceIds: [S[1], S[2]], role: 'Named in the official event excerpt; publisher newsletter independently names her as an example of the 19 members at the public game presentation.' },
  { name: '河西智美', slug: 'kasai-tomomi', generation: 2, sourceIds: [S[1]], role: 'Named in the official AKB48 search-index excerpt as one of the members present; the publisher newsletter does not give the complete attendee list.' },
].map((x) => {
  const identity = d.coverage.members.find((m) => m.name_ja === x.name);
  const year = identity && d.coverage.member_years.find((y) => y.member_id === identity.id && y.year === 2010);
  assert(identity && year && year.generation === x.generation, `Missing verified ${x.generation}期 record for ${x.name}.`);
  assert(!year.counted_topic_ids.includes(topic) && !identity.member_event_candidates.some((e) => e.topic_group === topic), `Duplicate H345 member topic for ${x.name}.`);
  return { ...x, identity, year };
});

const events = [
  {
    id: E[0], generation: null, member_ids: names.map((x) => x.identity.id), member_names_ja: names.map((x) => x.name), event_date: '2010-09-14', known_since: '2010-09-14', kind: 'official_console_game_announcement_and_public_production_presentation',
    source_ids: [S[0], S[1], S[2]], claim_ids: [C[0], C[1]], verification_status: 'Publisher press release and newsletter establish the product and public presentation; official indexed excerpt supplies date and three names, while other 16 attendee identities remain unknown.',
    actual_attendance: 'Publisher newsletter reports 19 AKB48 members appeared; it names 大島優子 and 板野友美 as examples. Official AKB search excerpt additionally names 河西智美. No full list or individual fan interaction is documented.',
    playability: 'research_only; a player may learn about the announcement from a newspaper, TV, game magazine, schoolmate or online channel only if that media path is available. A student may ask a household about a holiday gift; an adult with a PSP may compare editions; a person with no console, limited budget, different interests or no exposure may simply skip or hear about it later. These are conditional fictional paths, not surveyed fan behavior.',
    related_event_ids: [E[1], E[2], E[3]], scope_note: 'The all-48-love premise is fictional game content. Do not render it as real member affection, a fan relationship, or a reward for spending. Do not infer all 19 attendees from the two named by the newsletter.',
  },
  {
    id: E[1], generation: null, member_ids: [], member_names_ja: [], event_date: '2010-12-23', known_since: '2010-12-25', kind: 'akb1_48_psp_game_completed_release',
    source_ids: [S[0], S[3], S[4]], claim_ids: [C[2]], verification_status: 'September publisher release listed the planned date; Mynavi contemporary report dated December 25 says release occurred on the 23rd; 2012 publisher release confirms the first game was released in 2010.',
    actual_attendance: 'Retail software release, not a member appearance. No buyer, sell-through, store queue or local inventory count identified.',
    playability: 'research_only; the ordinary game MSRP was ¥5,229 but requires PSP hardware. The higher ¥36,729 special hardware bundle is only one announced package, not the default path. Player may defer, choose no purchase, use an already-owned device, or learn through coverage; actual street prices and regional access unknown.',
    related_event_ids: [E[0], E[2], E[3]], scope_note: 'Prices are suggested retail prices at announcement, not observed transactions. Avoid assigning game outcomes or member responses to purchase choice.',
  },
  {
    id: E[2], generation: null, member_ids: [], member_names_ja: [], event_date: '2010-12', known_since: '2010-12-25', kind: 'akihabara_specific_game_store_display_and_monitor_report',
    source_ids: [S[3]], claim_ids: [C[3]], verification_status: 'Mynavi’s named 2010-12-25 report describes a package display and member video monitor at Sofmap Amusement-kan; no broader stock or crowd claim.',
    actual_attendance: 'One reporter records a store display in Akihabara. No customer count, purchase or complete event schedule is stated.',
    playability: 'research_only; only a player plausibly in the Akihabara area during the reporting period could notice that particular display. Other regional players may see a game-magazine notice, hear a friend describe it, encounter another locally sourced store, or miss it entirely; no national distribution assumption.',
    related_event_ids: [E[0], E[1]], scope_note: 'Do not turn one store into a national campaign or assume a fan bought the game. The monitor showed public promotional footage, not a live member appearance.',
  },
  {
    id: E[3], generation: null, member_ids: [], member_names_ja: [], event_date: '2012-12-20', known_since: '2012-12-20', kind: 'akb1_48_series_publisher_reported_million_shipments',
    source_ids: [S[4]], claim_ids: [C[4]], verification_status: 'Publisher reports first and second game shipment totals of 400,000 each; the third title’s launch-day 250,000 shipment takes the series above one million cumulatively.',
    actual_attendance: 'Commercial shipment milestone; no fan gathering or individual players identified.',
    playability: 'research_only; for a character who already knew or played the 2010 title, the 2012 report can prompt a later memory of home fandom. Another character may encounter the series for the first time through the third title; someone uninterested in romance games may feel nothing. No earlier scene grants foreknowledge.',
    related_event_ids: [E[0], E[1]], scope_note: 'Corporate shipment metric only; not retail sales, unique purchasers, total fans or proof that every AKB fan played.',
  },
];

const memberTopics = names.map((x) => ({
  id: `akb15-member-h345-${x.slug}-game-presentation-attendance`, generation: x.generation, cohort: x.year.cohort_label, member_id: x.identity.id, member_name_ja: x.name,
  event_date: '2010-09-14', announcement_date: '2010-09-14', known_since: '2010-09-14', kind: 'official_console_game_presentation_public_appearance', participation_role: x.role,
  topic_group: topic, related_event_id: E[0], related_event_ids: [E[0], E[1], E[2]], source_ids: x.sourceIds, claim_ids: [C[1]],
  verification_status: 'One shared public presentation topic; no individual game-development role, interview statement, private reaction or fan interaction inferred.',
  content_sensitivity: 'public_product_presentation_attendance_only', member_year_counted: true,
  research_target_tier: x.year.assigned_priority_groups.includes('historical_kami8') ? 'historical_kami8_8_topics' : x.generation >= 1 && x.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  playability: 'research_only; the member appears in the public product-presentation record, not as the player character’s real acquaintance or romantic partner.',
  date_precision: x.name === '河西智美' ? 'Official AKB page indexed excerpt dates the event and names her; direct page fetch was unavailable.' : 'Official AKB indexed excerpt dates the event; publisher newsletter independently names this attendee but does not show the event date in the excerpt.',
  scope_note: 'Shared press-event attendance counts once for the 2010 member-year; do not treat the game’s fantasy premise as personal feeling or participation in game design.',
}));

const matrixRow = {
  id: 'H345', subject: '2010「AKB1/48 アイドルと恋したら…」：PSP家用遊戲、秋葉原店頭展示與2012系列回響', year_range: '2010-09-14/2012-12-20', claim_ids: C, claim_source: `${corpus}/claims.json`,
  research_status: 'BANDAI NAMCO直讀9月14日PSP遊戲發表、官方宣傳設定、四款建議售價及原定發售日；AKB官方索引摘錄和公司NEWS回顧顯示19名成員出席，只按可核名字記大島優子、板野友美、河西智美。マイナビ12月25日同期報道確認12月23日已發售，並只描述ソフマップ アミューズメント館一店展示。BANDAI NAMCO 2012年回顧稱2010第一作與2011第二作各出貨40萬本，第三作推出時系列累計出貨逾100萬。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '先前有媒體可及性才觸發9月宣傳；只有角色已持有PSP或家庭允許借用時才可考慮遊玩。通常版建議價5,229円，硬件套裝36,729円，不應把高價套裝當必需。可要求家庭討論、等假期、借用且需物主同意、讀報道、只看秋葉原一店展示、拒絕戀愛妄想題材或完全略過。2010劇情不得把48名真實成員描寫成真的愛上玩家；購買不加私人好感。2012出貨數只能在當時消息可及且玩家已知情時回響；不得把出貨量當購買者／粉絲數。全部research-only，runtime／存檔／replay未接入，凍結0.11不改。',
  evidence: [
    ...S.map((id) => `${corpus}/sources.json#${id}`), ...C.map((id) => `${corpus}/claims.json#${id}`),
    ...E.map((id) => `${corpus}/events.json#${id}`), ...memberTopics.map((x) => `${corpus}/member-events.json#${x.id}`),
    ...names.map((x) => `${chronology}/member-roster-register.json#2010-09-14-${x.slug}-akb1-48-presentation`),
    ...names.map((x) => `${chronology}/member-year-coverage.json#${x.identity.id}@2010`), reportPath,
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Four historical group events and three sourced 1期 presentation-presence topics; game fantasy remains fictional, regional access and player ownership unknown; research-only.',
};

const report = [
  '# H345｜「AKB1/48 アイドルと恋したら…」：從劇場與握手走到PSP手提遊戲', '',
  '**研究日期：2026-11-16｜BANDAI NAMCO 2010與2012官方PDF、BANDAI NAMCO NEWS 22、マイナビ同期零售報道已直讀；AKB官方當日新聞頁只取得搜尋索引摘錄，直接讀取返回503。2010年12月23日發售由12月25日同期報道確認。本稿只入研究索引及玩法草稿，未接runtime。**', '',
  '## 史實：把應援轉成可在家遊玩的產品', '',
  'BANDAI NAMCO GAMES於2010年9月14日公布PSP作品「AKB1/48 アイドルと恋したら…」，並把它稱為AKB48首款「公式グッズ認定家庭用ゲームソフト」。這是出版商對產品類別的原文界定，不擴張成所有平台或任何形式的AKB遊戲都由此開始。[BANDAI NAMCO發表資料](https://www.bandainamco.co.jp/files/56-024EFBC88AKB48EFBC89.pdf)', '',
  '遊戲設定是刻意的戀愛幻想：故事假設48名成員都喜歡玩家，最後讓玩家拒絕47人、選一人。它不是成員對真實粉絲的私人愛意；資料庫只記錄「遊戲如此宣傳」。發表資料列PSP平台，亦列通常版5,229円、期間限定版7,329円、初回限定版10,479円及PSP同梱版36,729円建議售價。不同版本附加物不同，價錢不是個人實付或門市現價。[BANDAI NAMCO發表資料](https://www.bandainamco.co.jp/files/56-024EFBC88AKB48EFBC89.pdf)', '',
  'AKB官方新聞的搜尋索引摘錄稱，2010年9月14日中午舉行製作發表會，19人到場並列大島優子、板野友美、河西智美；本次官方頁全文HTTP 503。BANDAI NAMCO NEWS 22的公司回顧直接記錄19人出席，並以大島優子、板野友美為例。剩餘16人不補名單，也不把參加發表會說成參與遊戲開發。[AKB48官方新聞索引](https://www.akb48.co.jp/news/detailpage/5365), [BANDAI NAMCO NEWS 22](https://www.bandainamco.co.jp/files/ir/newsletter/pdf/bn_news22.pdf)', '',
  'BANDAI NAMCO原先公布12月23日為預定發售日；マイナビニュース於12月25日的同期報道確認遊戲已在23日發售，並記錄秋葉原ソフマップ アミューズメント館展示了同梱物，螢幕播放成員畫面。這是一名記者對一家店的觀察，不代表秋葉原每間店都有貨、有人排隊或玩家買入。[マイナビニュース，2010-12-25](https://news.mynavi.jp/article/20101225-akibahobby/)', '',
  '延後回響：BANDAI NAMCO於2012年12月20日稱，系列2010年第一作及2011年第二作各出貨40萬本；第三作當日首批出貨25萬本後，系列累計出貨超過100萬本。這是公司報告的出貨本數，不是零售售出、獨立玩家或飯圈人口。[BANDAI NAMCO，2012-12-20](https://www.bandainamco.co.jp/files/58E383BC30E38090EFBCA1EFBCA2E38080100E4B887E.pdf)', '',
  '## 可供模擬的玩家路線（未實裝）', '',
  '**秋天的宣傳觸發：**只有角色當年能接觸遊戲新聞、電視、雜誌、同學或網絡資訊時才可能遇到發表；有些人只看到PSP遊戲廣告，有些人完全不知道。發表會本身不是一般玩家可入場的握手活動。', '',
  '- **家中有PSP、但零用有限：**可比較通常版與含周邊版本、等生日／假期、先讀報道，或決定不買。故事不把多花錢寫成更忠誠，也不保證限量商品在角色所在店舖有貨。',
  '- **沒有PSP的學生：**可以問家人是否已有共用主機、提出生日願望或接受家人拒絕；若借用朋友的主機，須有朋友同意。PSP同梱版價格遠高於遊戲通常版，但不強迫角色為了玩遊戲購買整套硬件。',
  '- **住在秋葉原以外或海外：**秋葉原一間ソフマップ的展示不會自動出現在其他城市。玩家可能由報道、同學或既有AKB興趣知道，也可以沒有媒體渠道、沒看見店頭、完全錯過。海外實際上市／語言及運送資格本批沒有查實。',
  '- **成年的上班族或輪班者：**可留到休息時間玩、只收藏發售消息、先忙工作，或把休閒時間留給劇場／音樂；職業不決定是否買遊戲，PSP、可用時間、預算及個人興趣共同影響。',
  '- **不喜歡戀愛妄想設定的粉絲：**可以略過遊戲，仍然追歌、看公演或只關注喜歡的成員；沒有忠誠度懲罰。所有遊戲內告白都屬官方虛構內容，不能寫成真人成員認出、喜歡或回覆玩家。',
  '- **2012年才遇到系列銷量消息：**若角色先前玩過或讀過第一作，可產生個人回憶；若沒有，這可以只是第一次聽到作品系列。出貨總數不推成自己身邊人人玩過。', '',
  '這條路把可接觸性從「請假去劇場／握手會」拓展到家用遊戲與媒體，但保留免費看消息、不買、不借、不喜歡、延期及完全沒有遭遇。上述是原創虛構玩家處境，不是粉絲購買調查或成員私人關係。', '',
  '## 索引、驗收與缺口', '',
  '- 新增5來源／5主張／4團體事件／大島優子、板野友美、河西智美各一個共享發表會題材；新增3筆單日公開活動presence，0身份／人年。',
  '- 入庫基線：1,440來源／1,447主張／1,101群體事件／4,093成員候選；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 333列（332 checks／316 gap／16 partial／1 reference／0 full）。',
  '- 缺口：AKB官方發表會頁全文當次503、其餘16名與完整活動流程、所有地區實際庫存／零售價／購買者、海外販售及語言、逐人遊戲內容核對與玩家實際購入／遊玩／回響均unknown。2012出貨量只作發佈方回顧。',
  '- 全批research-only。未改runtime、存檔、replay或凍結0.11；驗收通過只代表研究資料與索引一致，不代表遊戲已可玩或經實玩。', '',
].join('\n');

const backupDir = path.resolve(root, 'output/r15/backups/h345-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), reportPath]) {
  const full = path.resolve(root, file);
  if (existsSync(full)) copyFileSync(full, path.join(backupDir, path.basename(file)));
}

d.sources.push(...sources); d.claims.push(...claims); d.events.push(...events); d.memberEvents.push(...memberTopics);
for (const x of names) {
  const m = x.identity, y = x.year;
  m.event_count_by_verified_year['2010'] = (m.event_count_by_verified_year['2010'] || 0) + 1;
  m.source_ids = Array.from(new Set(m.source_ids.concat(x.sourceIds)));
  m.membership_intervals_verified.push({ activity_presence_at: '2010-09-14', valid_from: null, valid_to: null, source_ids: x.sourceIds, interval_type: 'dated public game-presentation appearance point; not a continuous membership interval', verification_status: 'Official AKB indexed excerpt names this person; the direct AKB page was unavailable in this retrieval. Publisher newsletter independently names 大島優子 and 板野友美.' });
  m.roster_source_status += '; H345 adds one sourced public game-presentation point only; this does not change the verified continuous membership interval or establish game-development work';
  m.member_event_candidates.push({ id: `akb15-member-h345-${x.slug}-game-presentation-attendance`, event_date: '2010-09-14', event_year: 2010, kind: 'official_console_game_presentation_public_appearance', topic_group: topic, source_ids: x.sourceIds, verification_status: 'One shared public appearance topic; no personal game role or private fan interaction inferred.', counted_toward_member_year_target: true });
  y.counted_topic_ids.push(topic); y.counted_topic_count = y.counted_topic_ids.length;
  y.coverage_status = y.counted_topic_count >= y.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  y.assigned_target_status = y.counted_topic_count >= y.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  d.roster.date_evidence.push({ member_id: m.id, cohort_label: y.cohort_label, cohort_path_labels: [y.cohort_label], fact_type: 'date_specific_public_activity_presence', date_value: '2010-09-14', date_precision: 'day', source_ids: x.sourceIds, status: 'Official AKB48 indexed excerpt names this member among attendees at the 2010-09-14 game presentation; direct official page fetch returned 503.', interpretation: 'One public presentation appearance point only; for 大島優子 and 板野友美, publisher newsletter independently names attendance. No continuous interval, game-development role, member statement, private relationship or fan encounter inferred.' });
}
d.coverage.counts.source_member_event_candidate_rows = d.memberEvents.length;
d.coverage.counts.member_years_meeting_assigned_topic_target = d.coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
d.coverage.counts.member_years_below_assigned_topic_target = d.coverage.member_years.length - d.coverage.counts.member_years_meeting_assigned_topic_target;
d.coverage.updated_at = '2026-11-16';
d.roster.counts.member_date_evidence_facts = d.roster.date_evidence.length; d.roster.updated_at = '2026-11-16';
d.matrix.rows.push(Object.assign(JSON.parse(JSON.stringify(d.matrix.rows.find((x) => x.id === 'H344'))), matrixRow));
d.matrix.date = '2026-11-16'; d.matrix.counts.rows = d.matrix.rows.length; d.matrix.counts.checks = d.matrix.rows.filter((x) => x.id !== 'H19').length;
d.matrix.counts.fully_verified_contracts = d.matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length;
d.matrix.counts.partial_mechanism = d.matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length;
d.matrix.counts.gap = d.matrix.rows.filter((x) => x.runtime_status === 'gap').length;
d.matrix.counts.reference_study_only = d.matrix.rows.filter((x) => ['reference_study_only', 'not_applicable_reference_study'].includes(x.runtime_status)).length;
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], d[key]);
write(reportPath, report);

Object.assign(d.summary, {
  date: '2026-11-16', sources: d.sources.length, claims: d.claims.length, group_event_research_rows: d.events.length, member_event_candidates: d.memberEvents.length,
  member_date_evidence_facts: d.roster.counts.member_date_evidence_facts,
  unique_member_identity_records: d.coverage.counts.unique_member_identity_records,
  known_verified_member_year_records: d.coverage.counts.known_verified_member_year_records, verified_member_year_denominator: d.coverage.counts.verified_member_year_denominator,
  history_matrix_rows: d.matrix.counts.rows, history_matrix_checks: d.matrix.counts.checks, history_matrix_gaps: d.matrix.counts.gap, history_matrix_gap: d.matrix.counts.gap,
  history_matrix_partial: d.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: d.matrix.counts.partial_mechanism,
  history_matrix_reference_only: d.matrix.counts.reference_study_only, history_matrix_reference_study_only: d.matrix.counts.reference_study_only,
  history_matrix_full: d.matrix.counts.fully_verified_contracts, current_history_matrix: Object.assign({}, d.matrix.counts),
  latest_research_batch: 'H345', latest_batch: 'H345', latest_research_batch_note: 'H345 adds the PSP home-game announcement, sourced press-presentation attendance, one Akihabara store observation and a 2012 publisher shipment callback. Romance premise is fictional; access and purchases remain research-only.',
  latest_batch_note: 'H345 adds the PSP home-game announcement, sourced press-presentation attendance, one Akihabara store observation and a 2012 publisher shipment callback. Romance premise is fictional; access and purchases remain research-only.',
  latest: 'H345: official publisher, contemporary retail report and later corporate statement distinguish announced concept, actual release, one Akihabara display and shipment metrics. Three named public appearances only; research-only.',
  latest_batch_runtime_changed: false, latest_batch_sources_added: 5, latest_batch_claims_added: 5, latest_batch_group_events_added: 4, latest_batch_group_events_updated: 0,
  latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 3, latest_batch_member_event_candidates_added: 3, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 3, latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: names.map((x) => x.name),
  latest_batch_member_year_pairs: names.map((x) => `${x.name}@2010`), latest_batch_topic_counts: { [topic]: 3 }, latest_batch_date_presence_facts_added: 3,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H345 ingested; run only the specified R15 research validator. This is not runtime or gameplay verification.', research_validation_run_at: null,
});
write(files.summary, d.summary);
console.log(JSON.stringify({ batch: 'H345', added: { sources: 5, claims: 5, groupEvents: 4, memberTopics: 3, identities: 0, personYears: 0, dateFacts: 3 },
  totals: { sources: d.sources.length, claims: d.claims.length, groupEvents: d.events.length, memberEvents: d.memberEvents.length, identities: d.coverage.counts.unique_member_identity_records, personYears: d.coverage.counts.known_verified_member_year_records, dateFacts: d.roster.counts.member_date_evidence_facts, matrix: d.matrix.counts },
  memberYears: names.map((x) => ({ name: x.name, year: 2010, topics: x.year.counted_topic_count, target: x.year.required_topic_count })), backup: backupDir, report: reportPath }, null, 2));
