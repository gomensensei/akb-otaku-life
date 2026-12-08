import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: corpus + '/sources.json', claims: corpus + '/claims.json', events: corpus + '/events.json', memberEvents: corpus + '/member-events.json',
  coverage: chronology + '/member-year-coverage.json', roster: chronology + '/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const reportPath = 'docs/research/akb-2010-seven-eleven-food-collaboration-fan-routes-h344.md';
const timelinePath = 'docs/research/akb-2010-heavy-rotation-kagome-campaign.md';
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const d = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (ok, message) => { if (!ok) throw new Error(message); };
assert(d.sources.length === 1432 && d.claims.length === 1439 && d.events.length === 1095 && d.memberEvents.length === 4088, 'H344 corpus baseline changed.');
assert(d.coverage.counts.unique_member_identity_records === 421 && d.coverage.counts.known_verified_member_year_records === 991 && d.coverage.counts.verified_member_year_denominator === null && d.roster.counts.member_date_evidence_facts === 2633, 'H344 chronology baseline changed.');
assert(d.matrix.counts.rows === 331 && d.matrix.counts.checks === 330 && d.matrix.counts.gap === 314 && d.summary.latest_research_batch === 'H343' && d.summary.research_validation_passed === 347 && d.summary.research_validation_failed === 0, 'H344 requires the passed H343 baseline.');
const S = ['AKB15-S1434', 'AKB15-S1435', 'AKB15-S1436'], C = ['AKB15-C1440', 'AKB15-C1441', 'AKB15-C1442'];
const E1 = 'akb-2010-seven-eleven-food-collaboration-launch', E2 = 'akb-2010-seven-eleven-fair-lottery-window';
const topic = 'akb_2010_seven_eleven_campaign_public_product_artwork';
const urls = ['https://www.sej.co.jp/corp/news/2010/pdf/062901.pdf', 'https://www.akb48.co.jp/news/detailpage/5504', 'https://www.akb48.co.jp/about/discography/detail_cd/media_id-28/po-3/'];
assert(!d.sources.some((x) => S.includes(x.id) || urls.includes(x.url)) && !d.claims.some((x) => C.includes(x.id)), 'H344 sources/claims already exist.');
assert(!d.events.some((x) => [E1, E2].includes(x.id)) && !d.matrix.rows.some((x) => x.id === 'H344') && !d.memberEvents.some((x) => x.topic_group === topic), 'H344 event/matrix/topic already exists.');
const specs = [
  { name: '渡辺麻友', slug: 'watanabe-mayu', role: 'The dated retailer release pairs the Team B chicken-karaage-mayo rice-ball POP with a named image and handwritten product message from 渡辺麻友. This verifies public campaign artwork, not individual recipe authorship or store attendance.' },
  { name: '板野友美', slug: 'itano-tomomi', role: 'The dated retailer release pairs the scheduled Team K beef-calbi rice-ball POP with a named image and handwritten product message from 板野友美. The item is scheduled for July 15; this does not prove the later launch or a store appearance.' },
];
const cast = specs.map((x) => {
  x.identity = d.coverage.members.find((y) => y.name_ja === x.name);
  x.year = x.identity && d.coverage.member_years.find((y) => y.member_id === x.identity.id && y.year === 2010);
  assert(x.identity && x.year && !x.year.counted_topic_ids.includes(topic), 'Missing or unexpected 2010 member-year: ' + x.name);
  assert(!x.identity.membership_intervals_verified.some((y) => y.activity_presence_at === '2010-06-29' && y.source_ids.includes(S[0])), 'H344 date point exists: ' + x.name);
  return x;
});
const sources = [
  { id: S[0], title: 'セブン-イレブン・ジャパン官方新聞稿：AKB48合作商品與抽獎', url: urls[0], published_at: '2010-06-29', publication_date_status: 'Official Seven & i / Seven-Eleven Japan PDF is dated 2010-06-29.', retrieved_at: '2026-11-16', source_level: 'A_official_retailer_press_release_direct_pdf',
    observed_via: 'Directly opened official PDF. It announces six Team A/K/B-designed onigiri and breads in three waves from July 1, with item names/prices; the first two items are July 1 releases. It states there were 12,746 Seven-Eleven stores nationwide as of the end of May 2010, a chain total rather than a branch stock list. It lists a July 10–19 fair, one drawing ticket per 700 yen spent while tickets last, 48 member-designed BE@RBRICK designs, application-prize tiers/counts, and a July 1–31 receipt-code mobile-wallpaper campaign. Illustrative POPs visibly associate a Team B chicken-karaage-mayo rice ball with 渡辺麻友 and a Team K beef-calbi rice ball with 板野友美. Announcement/artwork does not prove each later launch, branch inventory, member attendance or prize outcomes.',
    content_sensitivity: 'Public retail campaign announcement and artwork; no private member facts.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[0], C[1]], retrieval_status: 'Official retailer PDF directly opened and read; schedule, prices, terms and two named POPs visible. No after-campaign report or branch stock list retrieved.' },
  { id: S[1], title: 'AKB48官方新聞：Seven-Eleven合作食品發售及期間限定blog', url: urls[1], published_at: '2010-07-01', publication_date_status: 'Official AKB48 page dated 2010-07-01 confirms the first two products were released that day.', retrieved_at: '2026-11-16', source_level: 'A_official_group_news_directly_opened',
    observed_via: 'Directly opened AKB48 page. It states the Team B chicken-karaage-mayo rice ball (126円) and Team A strawberry-and-condensed-milk melon bread (138円) launched that day, gives July 8 and 15 as later product-change dates, describes one receipt serial per eligible product and the July 1–31 mobile-wallpaper period while stock lasts, and announces the fair from July 10. It does not confirm later waves or final fair outcomes.',
    content_sensitivity: 'Public retail collaboration and campaign notice.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[0], C[1]], retrieval_status: 'Official AKB48 notice directly opened; first launch, prices, receipt serial and stated windows are visible.' },
  { id: S[2], title: 'AKB48官方現行ディスコグラフィー：《ヘビーローテーション》劇場盤', url: urls[2], published_at: null, publication_date_status: 'The maintained official catalog lists release 2010-08-18; publication/update date unstated.', retrieved_at: '2026-11-16', source_level: 'A_official_release_catalog_directly_opened',
    observed_via: 'Directly opened current official catalog. It lists the Theater Edition of 「ヘビーローテーション」 as released 2010-08-18 and track 4 「ラッキーセブン」 as the CM song for 「セブン-イレブンフェア×AKB48」. This later catalog link does not prove a player’s July exposure, regional ad transmission or recall.',
    content_sensitivity: 'Public release and advertising-tie-in metadata.', rights_status: 'limited_factual_paraphrase_only', claims: [C[2]], retrieval_status: 'Official catalog directly opened; track, release date and CM designation visible. Catalog publication date unknown.' },
];
const claims = [
  { id: C[0], claim: 'セブン-イレブン・ジャパン2010-06-29新聞稿把Team A、Team K、Team B各自一款飯糰及一款麵包列為六件、分三週推出；飯糰126円、パン138円。AKB48官方7月1日頁確認第一波Team B「直巻おむすび 甘辛ソースの鶏唐揚げマヨ」及Team A「いちご＆練乳ホイップメロンパン」當日發售，7月8日、15日只列後續換品日期。POP把渡辺麻友連結Team B飯糰、把板野友美連結Team K計劃商品；這是公開素材關聯，不代表個人創作配方、後續商品已如期上架或曾到店。',
    source_ids: [S[0], S[1]], event_date: '2010-07-01', known_since: '2010-06-29', date_precision: 'July 1 launch directly confirmed; July 8 and 15 remain planned item-change dates.',
    verification_status: 'Official retailer release and same-day AKB48 notice agree; only the first wave is confirmed launched. Two members appear in campaign POPs.',
    scope: 'The retailer says nationwide and gives 12,746 stores as of May 2010, but no branch stock list was found. No player proximity, awareness or purchase is established. No full member/product mapping is inferred.' },
  { id: C[1], claim: 'セブン-イレブン新聞稿列出AKB48 Fair預定2010-07-10至07-19：每消費700円發一張抽獎券（券派完為止），即時獎包括店內商品兌換券或48款成員設計BE@RBRICK之一；另有nanaco、iPod nano、劇場型鬧鐘、附合照的劇場公演招待及AQUOS錄影機等応募獎，名額見原公告。AKB官方7月1日頁亦公告7月10日開始。規則不證明玩家參加、抽中率、得獎者或最終結果，不可把多消費設成必需玩法。',
    source_ids: [S[0], S[1]], event_date: '2010-07-10/2010-07-19', known_since: '2010-06-29', date_precision: 'Announced official window; no post-period completion or draw-result notice retrieved.',
    verification_status: 'Retailer gives threshold, dates, ticket-stock qualifier and prizes; official AKB page announces planned start.',
    scope: '12,746 is a May-end national store count, not local stock. Exclusions, ticket availability, eligibility, odds and phone compatibility remain unknown. Do not invent odds or encourage extra spending.' },
  { id: C[2], claim: '現行AKB48官方ディスコグラフィー列《ヘビーローテーション》劇場盤發售日為2010-08-18，並把第4曲「ラッキーセブン」標作「セブン-イレブンフェア×AKB48」CMソング。目錄原始公開／更新日未知；不證明玩家在7月看過廣告。',
    source_ids: [S[2]], event_date: '2010-08-18', known_since: '2010-08-18', date_precision: 'Catalog lists release date; page publication/update date unknown.',
    verification_status: 'Official current discography directly lists the track and commercial tie-in.',
    scope: '「ラッキーセブン」 is a Theater Edition track, not a separate single. Player recall needs prior recorded exposure or can be a new introduction.' },
];
const events = [
  { id: E1, generation: null, member_ids: cast.map((x) => x.identity.id), member_names_ja: cast.map((x) => x.name), event_date: '2010-07-01', known_since: '2010-06-29', kind: 'retail_food_collaboration_launch_and_mobile_wallpaper_campaign',
    source_ids: [S[0], S[1]], claim_ids: [C[0]], verification_status: 'June 29 notice announced six team items; July 1 AKB48 confirms only first two launched that day. Later waves remain scheduled.',
    actual_attendance: 'No in-person attendance. Group launch confirmed; branch stock, customer purchase, POP exposure and wallpaper redemption unknown.',
    playability: 'research_only; player may notice a product during ordinary shopping, choose by taste/budget, use a receipt code if phone/access allow it, or buy nothing. Students may depend on a parent’s budget; shift workers may see the POP on a work route; outside confirmed availability the player may encounter accessible media or nothing. Do not assume exposure, stock, compatibility or fan conversion.',
    related_event_ids: [E2, 'akb-2010-heavy-rotation-release'], scope_note: 'First wave confirmed; later dates scheduled. Two named POPs only; nationwide store count is not branch stock. Wallpaper and lottery terms differ.' },
  { id: E2, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-07-10/2010-07-19', known_since: '2010-06-29', kind: 'seven_eleven_akb48_fair_spend_threshold_and_prize_draw_announcement',
    source_ids: [S[0], S[1]], claim_ids: [C[1]], verification_status: 'Retailer and AKB48 announced dates/rules; no post-window completion report, draw record or stock outcome found.',
    actual_attendance: 'Announced retail promotion, not a venue attendance record. No participating shopper or winning fan identified.',
    playability: 'research_only; if an already planned basket qualifies and tickets remain, player may accept a draw, skip, or save an application ticket for a permitted course. No extra spending required. Odds and delivery/access terms unknown; draw does not promise theater admission or member encounter.',
    related_event_ids: [E1, 'akb-2010-heavy-rotation-release'], scope_note: 'One ticket per 700-yen purchase subject to exclusions and ticket stock. Prizes/counts/designs are announced only; no probability or actual result inferred.' },
];
const topics = cast.map((x) => ({
  id: 'akb15-member-h344-' + x.slug + '-seven-eleven-campaign-artwork', generation: x.year.generation, cohort: x.year.cohort_label, member_id: x.identity.id, member_name_ja: x.name,
  event_date: '2010-06-29', announcement_date: '2010-06-29', known_since: '2010-06-29', kind: 'official_retail_campaign_product_artwork_association', participation_role: x.role,
  topic_group: topic, related_event_id: E1, related_event_ids: [E1, E2], source_ids: [S[0]], claim_ids: [C[0]],
  verification_status: 'Dated retailer artwork names this member beside a team product POP; public campaign art, not attendance or recipe authorship.',
  content_sensitivity: 'publicly_reported_campaign_artwork_or_official_group_media_topic', member_year_counted: true,
  research_target_tier: x.year.assigned_priority_groups.includes('historical_kami8') ? 'historical_kami8_8_topics' : x.year.generation >= 1 && x.year.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  playability: 'research_only; no player exposure, purchase or member meeting assumed.', date_precision: '2010-06-29 is release publication date, not physical appearance.',
  scope_note: 'One shared public campaign-artwork topic; do not attribute team recipe to the individual. Itano’s later product launch remains unconfirmed.' }));
const matrixRow = {
  id: 'H344', subject: '2010年AKB48×セブン-イレブン：日常食、店頭POP、手機待受與700円抽獎門檻', year_range: '2010-06-29/2010-08-18', claim_ids: C, claim_source: corpus + '/claims.json',
  research_status: '官方零售商6月29日公布三週六款Team食品與7月10–19日抽獎；AKB官方7月1日確認首兩款發售、待受活動與Fair起始。新聞稿POP具名渡辺麻友、板野友美，僅新增兩人題材。官方目錄把「ラッキーセブン」列作8月18日《ヘビーローテーション》劇場盤曲目及Fair CM song。後續上架、分店庫存、抽獎結果、個人接觸未確認。',
  runtime_status: 'gap', runtime_verified: false, acceptance_contract: '分清公告、首波發售、後續預定、待受與Fair窗口、8月歌曲回聲。12,746是2010年5月底日本全國店數，不等同生活圈或逐店有貨。以地域、日常採買、年齡／零用／家庭預算、班表、是否看見POP與手機可及性決定；海外只經已核媒體接觸。700円只在原有購物合資格且券仍有時提供抽選；可以只買正餐、抽一次、不抽、延期、略過、完全無接觸。不得強迫消費、編抽選率、保證獎品／入場／合照或把Team食譜歸給個人；回響須有先前媒體接觸記錄。全部research-only，未接runtime／存檔／replay。',
  evidence: [
    ...S.map((id) => corpus + '/sources.json#' + id), ...C.map((id) => corpus + '/claims.json#' + id),
    corpus + '/events.json#' + E1, corpus + '/events.json#' + E2, corpus + '/events.json#akb-2010-heavy-rotation-release',
    ...topics.map((x) => corpus + '/member-events.json#' + x.id),
    ...cast.map((x) => chronology + '/member-roster-register.json#2010-06-29-' + x.slug + '-seven-eleven-campaign-artwork'),
    chronology + '/member-year-coverage.json#' + cast[0].identity.id + '@2010', chronology + '/member-year-coverage.json#' + cast[1].identity.id + '@2010', reportPath,
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'Adds two retail events and two public artwork topics; no identity/person-year added. Player exposure remains research-only.',
};
const report = [
  '# H344｜2010年AKB48×セブン-イレブン：日常買い物也可能成為入坑入口', '',
  '**研究日期：2026-11-16｜零售商與AKB官方原始公告、後來的AKB官方ディスコグラフィー已直讀。首批商品於2010-07-01推出；其餘波次只留預告。分店存貨、抽獎、玩家收看與海外資格未知。本稿為研究／故事提案，未接runtime。**', '',
  '## 日常生活先於粉絲消費', '',
  'セブン-イレブン・ジャパン在2010-06-29公布首次AKB48合作：Team A、Team K、Team B各一款飯糰及一款麵包，分三星期共六款。公告說截至5月底日本有12,746家分店；這是全國店數，不代表每間店都有六款商品。[官方新聞稿](https://www.sej.co.jp/corp/news/2010/pdf/062901.pdf)', '',
  'AKB48官方7月1日確認首波兩款當日推出：Team B「直巻おむすび 甘辛ソースの鶏唐揚げマヨ」126円，Team A「いちご＆練乳ホイップメロンパン」138円；7月8日及15日只列後續換品日期，本批未取得逐款售出或每店到貨報告。[AKB48官方消息](https://www.akb48.co.jp/news/detailpage/5504)', '',
  '指定商品在7月1日至31日附收據序號，可換限定手機待受，商品售完可能提早結束；7月10日至19日另有Fair，每消費700円發一張抽獎券，直至派完。即時獎與応募獎分開；劇場公演邀請、紀念合照、BE@RBRICK都只是機會。沒有応募分母或中獎率，不能算玩家中獎機率。[官方規則](https://www.sej.co.jp/corp/news/2010/pdf/062901.pdf)', '',
  '商品POP把渡辺麻友連結Team B炸雞飯糰、把板野友美連結Team K牛カルビ飯糰。這證明兩人在官方宣傳素材上的公開關聯；產品以Team名義企劃，不把食譜或商品決策歸個人。其他BE@RBRICK沒有逐人名單，不自行配對。', '',
  '## 一個月後，廣告歌成為唱片曲目', '',
  'AKB48官方目錄把「ラッキーセブン」列為《ヘビーローテーション》劇場盤第4曲及該Fair的CMソング；作品發售日列2010-08-18。這可作既有玩家記憶的延後回響，但目錄不證明玩家7月看過廣告，也不表示歌曲獨立作單曲發售。[AKB48官方目錄](https://www.akb48.co.jp/about/discography/detail_cd/media_id-28/po-3/)', '',
  '## 可供模擬的生活分支（尚未實裝）', '',
  '**共同起點：**2010年夏天，角色在日常採買路線遇到Team標示與POP。只有生活圈、商店與庫存條件適合時才提供實體遭遇；逐店庫存未知時，角色可只在媒體遇到消息，或完全沒遇到。',
  '',
  '- **中學生／小學生：**跟家人買晚餐，看見成員照片。可問能否在原定餐費內挑一款、記住名字、只在意口味或不提粉絲話題；家人可答應、拒絕或買別的。拒絕不扣粉絲度，也不把兒童寫成能決定家庭開支。',
  '- **固定班表或輪班工作者：**下班順路買飯糰、留意POP、只看價格，或趕車／當更途中錯過。是否有空由班次、通勤與照護責任共同決定，不由職稱鎖死。',
  '- **已是AKB飯：**可以只選日常食品，不追齊六款。若原有購物籃已合資格且券仍有，可順手抽一次或不抽；也可查手機待受規則。沒有相容裝置或不想輸入序號便略過，額外消費不增加成員私人好感。',
  '- **海外或無本地零售證據：**不虛構到店、得獎或劇場邀請。只有能讀到官方新聞、接收到廣告或從唱片資料得知，才有媒體入口；否則可以無事發生。',
  '- **錯過與後來回望：**活動期限、售完或輪班都可能令角色錯過。只有此前已記錄接觸Fair CM，8月聽到「ラッキーセブン」才可提供回憶選項；只看過POP不自動生成聽歌記憶，也可完全無回響。',
  '',
  '記憶標籤可由「第一次在收據或貨架認出AKB」等實際接觸產生，毋須購物；入坑仍受歌曲、朋友、經濟、工作、地域與興趣影響。抽獎或消費不是唯一成功條件。以上是原創玩家故事，不是粉絲調查或真人互動。', '',
  '## 索引、驗收與缺口', '',
  '- 新增3來源／3主張／2個零售活動事件／渡辺麻友與板野友美各一個年度題材；新增2筆公告日期點狀公開作品證據，無新身份或人年。',
  '- 入庫後：1,435來源／1,442主張／1,097群體事件／4,090成員候選；421身份、991已核來源人年（完整分母unknown）、2,635日期事實；matrix 332列（331 checks／315 gap／16 partial／1 reference／0 full）。',
  '- 待查：7月8及15商品完成上架與逐店供貨、活動完成／得獎結果、券派完時間、BE@RBRICK逐人對照、手機相容、廣告地域投放、海外購買資格及個人接觸。',
  '- 指定研究validator `node scripts/validate-r15-research.mjs`會在矩陣與索引更新後執行；只核研究資料與凍結0.11，不代表玩法已接入或實玩。runtime／存檔／replay／凍結0.11未改。', '',
].join('\n');

const backupDir = path.resolve(root, 'output/r15/backups/h344-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), reportPath, timelinePath]) { const p = path.resolve(root, file); if (existsSync(p)) copyFileSync(p, path.join(backupDir, path.basename(file))); }
d.sources.push(...sources); d.claims.push(...claims); d.events.push(...events); d.memberEvents.push(...topics);
for (const x of cast) {
  const m = x.identity, y = x.year;
  m.event_count_by_verified_year['2010'] = (m.event_count_by_verified_year['2010'] || 0) + 1;
  m.source_ids = Array.from(new Set(m.source_ids.concat([S[0]])));
  m.membership_intervals_verified.push({ activity_presence_at: '2010-06-29', valid_from: null, valid_to: null, source_ids: [S[0]], interval_type: 'dated public product-campaign artwork point; not physical attendance or continuous membership interval', verification_status: 'Retailer PDF names this member beside a team product POP; public artwork only.' });
  m.roster_source_status += '; H344 adds a dated campaign-artwork point only; no store appearance, individual recipe authorship, later stock or continuous interval inferred';
  m.member_event_candidates.push({ id: 'akb15-member-h344-' + x.slug + '-seven-eleven-campaign-artwork', event_date: '2010-06-29', event_year: 2010, kind: 'official_retail_campaign_product_artwork_association', topic_group: topic, source_ids: [S[0]], verification_status: 'Dated official campaign art names this member beside a product POP; not proof of attendance or recipe authorship.', counted_toward_member_year_target: true });
  y.counted_topic_ids.push(topic); y.counted_topic_count = y.counted_topic_ids.length;
  y.coverage_status = y.counted_topic_count >= y.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  y.assigned_target_status = y.counted_topic_count >= y.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  d.roster.date_evidence.push({ member_id: m.id, cohort_label: y.cohort_label, cohort_path_labels: [y.cohort_label], fact_type: 'date_specific_public_activity_presence', date_value: '2010-06-29', date_precision: 'day', source_ids: [S[0]], status: 'Official retailer release dated 2010-06-29 contains named product POP artwork; publication date, not store appearance or stock date.', interpretation: 'One public artwork credit; no in-person appearance, recipe authorship, customer exposure or continuous interval inferred.' });
  const cohort = d.roster.cohorts.find((z) => z.cohort_label === y.cohort_label); assert(cohort, 'Missing cohort ' + y.cohort_label); cohort.date_specific_presence_fact_count += 1;
}
const release = d.events.find((x) => x.id === 'akb-2010-heavy-rotation-release'); assert(release, 'Missing existing single event.');
release.source_ids = Array.from(new Set(release.source_ids.concat([S[2]]))); release.claim_ids = Array.from(new Set(release.claim_ids.concat([C[2]])));
release.related_event_ids = Array.from(new Set((release.related_event_ids || []).concat([E1, E2])));
release.scope_note += ' Official discography links 「ラッキーセブン」 to the Seven-Eleven Fair CM; no individual ad exposure inferred.';
for (const e of events) e.related_event_ids = Array.from(new Set(e.related_event_ids.concat([release.id])));
d.coverage.counts.source_member_event_candidate_rows = d.memberEvents.length;
d.coverage.counts.member_years_meeting_assigned_topic_target = d.coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
d.coverage.counts.member_years_below_assigned_topic_target = d.coverage.member_years.length - d.coverage.counts.member_years_meeting_assigned_topic_target;
d.coverage.updated_at = '2026-11-16'; d.roster.counts.member_date_evidence_facts = d.roster.date_evidence.length; d.roster.updated_at = '2026-11-16';
d.matrix.rows.push(Object.assign(JSON.parse(JSON.stringify(d.matrix.rows.find((x) => x.id === 'H343'))), matrixRow));
d.matrix.date = '2026-11-16'; d.matrix.counts.rows = d.matrix.rows.length; d.matrix.counts.checks = d.matrix.rows.filter((x) => x.id !== 'H19').length;
d.matrix.counts.fully_verified_contracts = d.matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length;
d.matrix.counts.partial_mechanism = d.matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length;
d.matrix.counts.gap = d.matrix.rows.filter((x) => x.runtime_status === 'gap').length;
d.matrix.counts.reference_study_only = d.matrix.rows.filter((x) => ['reference_study_only', 'not_applicable_reference_study'].includes(x.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], d[key]);
let timeline = readFileSync(path.resolve(root, timelinePath), 'utf8'); assert(!timeline.includes('## H344 addendum'), 'H344 timeline addendum already exists.');
timeline += '\n\n## H344 addendum｜便利店食品、700円抽選與「ラッキーセブン」（2026-11-16）\n\nセブン-イレブン・ジャパン6月29日公告Team A/K/B各一款飯糰及パン、三週六件；AKB官方7月1日確認首兩款發售。7月1–31日指定商品收據序號可換手機待受；7月10–19日另有每700円一張抽選券、券派完為止，規則不等於保證入場。POP具名渡辺麻友及板野友美，各新增一個campaign-artwork年度題材，不推個人食譜創作或到店。官方目錄把「ラッキーセブン」列為8月18日《ヘビーローテーション》劇場盤歌曲及Fair CMソング；只作可選延後回響，不假設玩家看過廣告。詳見[H344研究稿](akb-2010-seven-eleven-food-collaboration-fan-routes-h344.md)。全批research-only，runtime／存檔／replay／凍結0.11未改。\n';
writeFileSync(path.resolve(root, timelinePath), timeline, 'utf8');
const latest = 'H344: official retailer and AKB records confirm a convenience-store collaboration, first-wave food launch, distinct receipt-wallpaper and 700-yen lottery windows, and a later catalog link from 「ラッキーセブン」 to the campaign CM. Two public POP associations count once each; access and player exposure remain unknown; research-only.';
Object.assign(d.summary, {
  date: '2026-11-16', sources: d.sources.length, claims: d.claims.length, group_event_research_rows: d.events.length, member_event_candidates: d.memberEvents.length,
  known_verified_member_year_records: d.coverage.counts.known_verified_member_year_records, verified_member_year_denominator: d.coverage.counts.verified_member_year_denominator,
  history_matrix_rows: d.matrix.counts.rows, history_matrix_checks: d.matrix.counts.checks, history_matrix_gaps: d.matrix.counts.gap, history_matrix_gap: d.matrix.counts.gap,
  history_matrix_partial: d.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: d.matrix.counts.partial_mechanism,
  history_matrix_reference_only: d.matrix.counts.reference_study_only, history_matrix_reference_study_only: d.matrix.counts.reference_study_only,
  history_matrix_full: d.matrix.counts.fully_verified_contracts, current_history_matrix: Object.assign({}, d.matrix.counts),
  latest_research_batch: 'H344', latest_batch: 'H344', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 3, latest_batch_claims_added: 3, latest_batch_group_events_added: 2, latest_batch_group_events_updated: 1,
  latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 2, latest_batch_member_event_candidates_added: 2, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 2, latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: cast.map((x) => x.name),
  latest_batch_member_year_pairs: cast.map((x) => x.name + '@2010'), latest_batch_topic_counts: { [topic]: 2 }, latest_batch_date_presence_facts_added: 2,
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'H344 ingested; update acceptance matrix and handoffs, then run the permitted R15 research validator.', research_validation_run_at: null,
});
write(files.summary, d.summary);
console.log(JSON.stringify({ batch: 'H344', added: { sources: 3, claims: 3, groupEvents: 2, memberTopics: 2, identities: 0, personYears: 0, dateFacts: 2 }, updatedGroupEvents: 1,
  totals: { sources: d.sources.length, claims: d.claims.length, groupEvents: d.events.length, memberEvents: d.memberEvents.length, identities: d.coverage.counts.unique_member_identity_records, personYears: d.coverage.counts.known_verified_member_year_records, dateFacts: d.roster.counts.member_date_evidence_facts, matrix: d.matrix.counts },
  memberYears: cast.map((x) => ({ name: x.name, year: 2010, topics: x.year.counted_topic_count, target: x.year.required_topic_count })), backup: backupDir, report: reportPath }, null, 2));
