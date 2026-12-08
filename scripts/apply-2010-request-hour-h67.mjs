import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S463', title: 'AKB48官方新聞：Request Hour 2010官方網店周邊預售與送達期限',
    url: 'https://www.akb48.co.jp/news/detailpage/5873', published_at: '2010-01-13',
    publication_date_status: 'Official notice dated 2010-01-13; gives payment cutoffs for a requested pre-event delivery window.',
    retrieved_at: '2026-10-26', source_level: 'A_official_merchandise_delivery_notice',
    observed_via: 'The official shop notice says customers seeking delivery by the event should complete credit-card or convenience-store payment by January 13 at 24:00; Kanto-nearby customers paying by January 15 at 24:00 were expected to receive delivery by January 20. It warns that weather and traffic may affect delivery and predicts congestion at the venue goods counter. It does not establish overseas shipping, an individual order, guaranteed receipt, or purchase.',
    content_sensitivity: 'historical_product_order_deadlines_and_delivery_uncertainty', claims: ['AKB15-C449'],
  },
  {
    id: 'AKB15-S464', title: 'AKB48官方新聞：Request Hour 2010場內周邊、隨機生写真及無票預售',
    url: 'https://www.akb48.co.jp/news/detailpage/5863', published_at: '2010-01-20',
    publication_date_status: 'Official notice dated 2010-01-20; lists planned sales goods, price, sales times, and no-ticket advance-sale access.',
    retrieved_at: '2026-10-26', source_level: 'A_official_event_merchandise_notice',
    observed_via: 'The official notice lists Team A/K/B T-shirts at ¥2,500, a scarf towel at ¥1,500, uchiwa and clear files at ¥500, a stick light at ¥1,500, and random five-photo packs at ¥1,000 with a combined five-set limit per purchase opportunity and daily limited stock. It schedules advance sales at 15:00 on January 21–22 and noon on January 23–24, with venue sales at 17:00; advance sales could be used without a concert ticket. Announced stock and access terms do not prove availability or a player purchase.',
    content_sensitivity: 'historical_merchandise_prices_random_goods_and_ticketless_access', claims: ['AKB15-C450'],
  },
  {
    id: 'AKB15-S465', title: 'ORICON同期公開彩排報道：四夜100曲倒數、全國電影中継及成員公開發言',
    url: 'https://www.oricon.co.jp/news/72683/full/', published_at: '2010-01-22',
    publication_date_status: 'Contemporaneous ORICON report dated 2010-01-22 about the January 21 public rehearsal and event opening.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_major_entertainment_press',
    observed_via: 'ORICON describes a fan-voted top 100 selected from more than 250 AKB-related songs, performed as 25 songs per night across four nights, with each day’s ranks kept secret until doors opened. It reports a nationwide 24-cinema simultaneous relay and gives attributed public remarks by 高橋みなみ and 前田敦子 at the rehearsal. The title includes with アメーバピグ, but the report does not establish Pigg-specific mechanics. The stated maximum crowd of 30,000 is an attributed expectation, not actual attendance.',
    content_sensitivity: 'contemporaneous_event_format_and_attributed_public_member_statements', claims: ['AKB15-C451', 'AKB15-C454'],
  },
  {
    id: 'AKB15-S466', title: 'Livedoor同期新聞報道：演唱會售罄與24間影院直播票價',
    url: 'https://news.livedoor.com/article/detail/4545936/', published_at: '2010-01-13',
    publication_date_status: 'Contemporaneous news item dated 2010-01-13, published before the event.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_news_report',
    observed_via: 'The report says the SHIBUYA-AX concert tickets had already sold out, and a simultaneous four-day relay was planned at 24 cinemas for January 21–24. It lists a ¥2,400 tax-included cinema price with sales planned from January 14, describes 25-song daily countdown performances, and identifies AKB48 with SKE48 and SDN48. This is advance reporting, not verified seat counts, player eligibility, local travel costs, or actual cinema attendance.',
    content_sensitivity: 'historical_live_viewing_schedule_price_and_reported_sold_out_status', claims: ['AKB15-C452'],
  },
  {
    id: 'AKB15-S467', title: 'Theater League同期活動資訊：SHIBUYA-AX票價及24間影院的地域名單',
    url: 'https://www.moon-light.ne.jp/news/2010/01/akb48.html', published_at: '2010-01-18',
    publication_date_status: 'Contemporaneous event listing posted 2010-01-18; includes the planned venue and cinema relay schedule and named sites.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_event_listing',
    observed_via: 'The listing gives SHIBUYA-AX standing and reserved-seat prices of ¥4,800 and says the venue tickets were sold out; it lists 24 cinema sites across 16 prefectures from Miyagi through Kumamoto, with a ¥2,400 screening price. The locations are a dated event footprint, not proof that every resident could reach a venue, that a site had seats left, or that any international relay existed.',
    content_sensitivity: 'historical_ticket_prices_and_regional_screening_locations', claims: ['AKB15-C452'],
  },
  {
    id: 'AKB15-S468', title: 'AKB48官方新聞：Request Hour前三名特別BOX及倒數寫真書發售',
    url: 'https://www.akb48.co.jp/news/detailpage/5737', published_at: '2010-03-19',
    publication_date_status: 'Official news item dated 2010-03-19; announces the special boxes, DVD, and countdown book.',
    retrieved_at: '2026-10-26', source_level: 'A_official_product_release_announcement',
    observed_via: 'The official notice names the top-three design boxes as 「言い訳Maybe」, 「君のことが好きだから」, and 「10年桜」, respectively. The five-disc special box was ¥20,300 tax-included; the standalone DVD ¥16,800; and the 144-page B5 countdown book ¥3,500. These are announced product facts and an after-event way to revisit results, not evidence of any fan buying, affording, borrowing, or viewing them.',
    content_sensitivity: 'official_post_event_ranked_product_prices_and_later_access', claims: ['AKB15-C453', 'AKB15-C455'],
  },
  {
    id: 'AKB15-S469', title: 'AKB48官方DVD目錄：Request Hour 2010四場演唱會及製作花絮收錄',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=80&po=4', published_at: '2010-03-20',
    publication_date_status: 'Official discography page states RELEASE 2010-03-20 and identifies the five-disc contents.',
    retrieved_at: '2026-10-26', source_level: 'A_official_discography_catalog',
    observed_via: 'The product page describes four concert discs plus a making disc, totaling 428 minutes, at ¥16,000 before tax. It confirms a later recorded path for all four nights. The page does not establish supply in a player’s market, viewing access, or possession.',
    content_sensitivity: 'official_recorded_event_release_and_replay_access', claims: ['AKB15-C455'],
  },
  {
    id: 'AKB15-S470', title: 'AKB48官方Request Hour 2014回顧頁：2010年完整排名索引',
    url: 'https://www.akb48.co.jp/request_hour/2014/history.html', published_at: null,
    publication_date_status: 'Official retrospective page; exact original publication date not established. Direct fetch returned HTTP 503 on 2026-10-26; search-index content reviewed.',
    retrieved_at: '2026-10-26', source_level: 'A_official_retrospective_search_index_direct_page_unavailable',
    observed_via: 'The official search index exposes the retrospective 2010 ranking; it agrees with the official March 2010 product notice on the top three. The direct page could not be opened during this review, so this source is retained as an indexed retrospective lead and is not used to establish first-publication timing.',
    content_sensitivity: 'official_later_retrospective_rank_list_and_retrieval_limit', claims: ['AKB15-C453'],
  },
  {
    id: 'AKB15-S471', title: 'AKB48官方新聞：2011 Request Hour投票開放及投票資格',
    url: 'https://www.akb48.co.jp/news/detailpage/5286', published_at: '2010-10-26',
    publication_date_status: 'Official search index gives the notice date and voting rules. Direct fetch returned HTTP 503 on 2026-10-26; indexed content is preserved pending page recheck.',
    retrieved_at: '2026-10-26', source_level: 'A_official_notice_search_index_direct_page_unavailable',
    observed_via: 'The official index says 2011 Request Hour voting opened October 26, 2010 and ran to November 30 at 15:00 JST for 384 eligible songs. It lists four eligibility routes: purchase of the 18th single Beginner regular edition, membership in 柱の会, AKB48 official mobile-site membership, or an AKB48 LIVE!! ON DEMAND monthly subscription. These are the next cycle’s rules and must not be projected onto the 2010 Request Hour vote; the direct page needs rechecking.',
    content_sensitivity: 'subsequent_year_fan_vote_eligibility_and_direct_page_retrieval_limit', claims: ['AKB15-C457'],
  },
];

const claims = [
  {
    id: 'AKB15-C449', claim: 'AKB48官方2010-01-13周邊預售公告把送達時點與付款期限分開：期望活動前收到者須於1月13日24時前完成信用卡或便利店付款；關東近郊買家在1月15日24時前完成付款，官方預計可於1月20日前送達。公告同時提醒天候及交通可能影響配送。這些是當年官方配送安排，不證明每份訂單按時到達、海外配送或個人購買。',
    source_ids: ['AKB15-S463'], event_date: '2010-01-13/2010-01-15', known_since: '2010-01-13', date_precision: 'Official notice publishes two region-sensitive payment cutoffs and cautions about delivery disruption.', verification_status: 'verified_official_order_deadlines_and_delivery_caveat; individual_order_delivery_and_overseas_shipping_unknown',
    scope: 'Use residence and remaining days as planning friction: order early, accept an uncertain delivery, choose venue sales if reachable, or skip the goods. Do not assume a parcel or an overseas shipping route.',
  },
  {
    id: 'AKB15-C450', claim: 'AKB48官方2010-01-20公告列出Request Hour場內周邊價格及四日分時預售：1月21、22日15時起，23、24日正午起，場內販售17時起；無演唱會門票者也可使用先行販售。隨機五張生写真每套1,000円、每次購買兩款合計最多五套，且每日限量。商品公告不證明到貨、現貨、可選款式或玩家消費。',
    source_ids: ['AKB15-S464'], event_date: '2010-01-20/2010-01-24', known_since: '2010-01-20', date_precision: 'Official notice is dated January 20; sales are scheduled by date and time.', verification_status: 'verified_official_merchandise_prices_sale_schedule_and_ticketless_advance_access; stock_and_player_purchase_unknown',
    scope: 'A fan without a concert ticket can still consider a venue-area merchandise visit, but transit, queue time, available stock and discretionary spending remain separate. Random photos are not guaranteed 推し matches.',
  },
  {
    id: 'AKB15-C451', claim: 'ORICON於2010-01-22報道Request Hour 2010是當年第3回，從250首以上AKB關連歌曲中由粉絲投票決定前100名，1月21至24日四晚每日演出25首；當晚實際名次在開演前保密。這證明公開活動格式，不證明本批已查清2010投票資格、投票數或玩家投票。',
    source_ids: ['AKB15-S465', 'AKB15-S466', 'AKB15-S467'], event_date: '2010-01-21/2010-01-24', known_since: '2010-01-13', date_precision: 'The contemporaneous advance report dated January 13 provides the schedule and fan-vote format; ORICON reports the secret-per-night countdown on January 22.', verification_status: 'verified_contemporaneous_four_night_format_and_secret_daily_rank_reveal; 2010_vote_eligibility_and_total_unknown',
    scope: 'The player may support a song, follow one night only, or avoid spoilers; do not require voting, buying a CD, attending all four shows, or liking the eventual ranking.',
  },
  {
    id: 'AKB15-C452', claim: '同期媒體將SHIBUYA-AX門票報為4,800円並稱演唱會票售罄；1月21至24日另在24間日本影院同步上映，每場2,400円。Theater League列出的影院分布於宮城、茨城、埼玉、東京、千葉、神奈川、靜岡、愛知、京都、大阪、兵庫、廣島、島根、福岡、大分及熊本，共16個都道府縣。這是公告中的地域覆蓋，不表示所有居住地鄰近影院、仍有票、實際到場或存在海外直播。',
    source_ids: ['AKB15-S466', 'AKB15-S467'], event_date: '2010-01-13/2010-01-24', known_since: '2010-01-13', date_precision: 'Advance press reports dated January 13 and 18; venue list is a scheduled screening footprint.', verification_status: 'verified_contemporaneous_ticket_prices_and_24_named_cinema_sites; local_reach_ticket_inventory_and_attendance_unknown',
    scope: 'Treat cinema screening as a geographically bounded away-game alternative: compare the nearest published site, travel time and ¥2,400 ticket; a distant fan may skip, follow later coverage, or save for another event.',
  },
  {
    id: 'AKB15-C453', claim: 'AKB48官方2010-03-19商品公告將「言い訳Maybe」列為第1位、「君のことが好きだから」第2位、「10年桜」第3位，並以三款不同封套發售特別BOX。官方2014回顧搜尋索引也列出相同排名，但該回顧頁原始發布日未知且本次直連回應503；首次知道名次的時間以同期活動／產品資訊另核，不能把2014回顧倒填為2010即時消息。',
    source_ids: ['AKB15-S468', 'AKB15-S470'], event_date: '2010-01-24', known_since: '2010-03-19', date_precision: 'The official March 19, 2010 product release names each of the top three; the separate 2014 retrospective page has unknown publication date and direct retrieval failed.', verification_status: 'top_three_rankings_verified_by_2010_official_product_notice; retrospective_crosscheck_indexed_only; initial_live_reveal_timestamp_not_independently_archived',
    scope: 'Treat an unexpected high placement as an optional fan memory, not universal consensus or a promise that the player’s chosen song will rank highly. The ranking evidence becomes a later official purchase-context at minimum by March 19.',
  },
  {
    id: 'AKB15-C454', claim: 'ORICON的同期公開彩排報道記錄活動正式名稱含「with アメーバピグ」，並引用高橋みなみ談即將發售的〈桜の栞〉是畢業主題合唱曲、前田敦子回望2009年AKB48被更多人認識並談新一年願景。這些是公開記者會語境；報道沒有證明Ameba Pigg內的具體功能、所有粉絲接觸過引言或成員對玩家有私人回應。',
    source_ids: ['AKB15-S465'], event_date: '2010-01-21', known_since: '2010-01-22', date_precision: 'ORICON article is dated January 22 and describes the public rehearsal on January 21.', verification_status: 'verified_contemporaneous_public_rehearsal_and_attributed_member_statements; Pigg_specific_mechanics_unknown',
    scope: 'The article can reach a student discussing graduation-season songs or a worker catching news after shift, while someone without that media route may discover the same remarks much later or never.',
  },
  {
    id: 'AKB15-C455', claim: 'AKB48官方於2010-03-19及3月20日刊出Request Hour 2010售後回看商品：五碟特別BOX為20,300円（含稅）、單售DVD為16,800円（含稅），另有3,500円、144頁倒數寫真書；官方目錄記四夜Live加making共五碟、428分鐘。這建立事後回看入口，但不代表玩家買入、負擔得起、借到或看完。',
    source_ids: ['AKB15-S468', 'AKB15-S469'], event_date: '2010-03-19/2010-03-20', known_since: '2010-03-19', date_precision: 'Official product news dated March 19 and official catalog release date March 20; tax-included and pre-tax price labels are kept distinct.', verification_status: 'verified_official_later_product_prices_contents_and_release; individual_access_purchase_and_viewing_unknown',
    scope: 'Offer a later catch-up path by purchase, borrowing if available, a book-only route, second-hand summaries, or no replay; never convert the listed price into assumed spending.',
  },
  {
    id: 'AKB15-C456', claim: '2010年的Request Hour體驗與下一屆投票必須分開：AKB48官方索引顯示2011年活動投票期於2010-10-26 10:00開始，11月30日15:00結束，384首可投歌曲；列出的資格包括購入18th單曲《Beginner》通常盤、柱の会會員、AKB48官方手機站會員或AKB48 LIVE!! ON DEMAND月額會員。這是2011屆規則，不可倒套2010屆；原公告直連本次503，細節待原頁復查。',
    source_ids: ['AKB15-S471'], event_date: '2010-10-26/2010-11-30', known_since: '2010-10-26', date_precision: 'Official 2011-cycle notice appears in the official search index dated October 26, 2010; direct page returned HTTP 503.', verification_status: 'official_search_index_rules_for_next_cycle; direct_page_unavailable; no_projection_to_2010_vote',
    scope: 'A player can return for a later vote through an eligible route, or skip it; membership, purchase, subscription and actual ballot submission are separate conditions, not a loyalty test.',
  },
  {
    id: 'AKB15-C457', claim: '本批已找到同期報道確認「粉絲投票」格式，但未找到可直接核讀的2010屆官方投票資格頁、完整規則、投票總數或每人限票口徑。上述欄位維持unknown；2011屆官方索引所列資格不充當2010屆代理證據。',
    source_ids: ['AKB15-S465', 'AKB15-S471'], event_date: '2010-01-21/2010-10-26', known_since: '2026-10-26', date_precision: 'Research-limit record: the contemporaneous 2010 article establishes fan voting but not the ballot method; the only located official detailed rule in this pass concerns the next cycle.', verification_status: 'known_unknown_2010_ballot_eligibility_and_vote_count; do_not_project_2011_rules_backward',
    scope: 'Do not condition an in-game 2010 vote on a guessed CD/card/club route; keep participation as a flavor choice until the original rules are found.',
  },
];

const eventDefs = [
  { id: 'akb-2010-request-hour-four-night-countdown', date: '2010-01-21/2010-01-24', known: '2010-01-13', kind: 'fan_voted_top_100_four_night_secret_countdown', names: [], sourceIds: ['AKB15-S465','AKB15-S466','AKB15-S467'], claimIds: ['AKB15-C451','AKB15-C457'], status: 'Contemporaneous coverage establishes four nights, 25 songs nightly, fan-voted top 100, and daily ranks secret until the show; 2010 voting rules and total votes remain unknown.', access: 'A fan can follow one night, all four if time and travel allow, hear later summaries, avoid spoilers, or not follow. Keep the ballot mechanism unknown; do not require spending or attendance.' },
  { id: 'akb-2010-request-hour-cinema-relay', date: '2010-01-21/2010-01-24', known: '2010-01-13', kind: '24_site_japan_cinema_live_relay', names: [], sourceIds: ['AKB15-S466','AKB15-S467'], claimIds: ['AKB15-C452'], status: 'Contemporaneous schedule lists 24 named cinema sites across 16 prefectures and ¥2,400 tickets; local reach, seat availability, and player attendance unknown.', access: 'An on-site fan with sold-out venue tickets can compare a named cinema, while a worker or remote-region resident may be unable to reach an evening screening. Do not extrapolate beyond the listed Japanese sites or infer international relay access.' },
  { id: 'akb-2010-request-hour-merchandise-sales', date: '2010-01-21/2010-01-24', known: '2010-01-20', kind: 'official_goods_pre_sale_and_ticketless_venue_access', names: [], sourceIds: ['AKB15-S464'], claimIds: ['AKB15-C450'], status: 'Official product/time announcement includes advance sales without a concert ticket; stock and purchase are not verified.', access: 'Ticketless merchandise pre-sale is a possible short outing, but not a concert entry, member meet-and-greet, or guaranteed item availability.' },
  { id: 'akb-2010-request-hour-online-merch-delivery-cutoff', date: '2010-01-13/2010-01-15', known: '2010-01-13', kind: 'region_sensitive_online_goods_payment_and_shipping_window', names: [], sourceIds: ['AKB15-S463'], claimIds: ['AKB15-C449'], status: 'Official payment deadlines differ by the stated Kanto-nearby delivery condition; weather and traffic may delay parcels.', access: 'Use the contemporaneous regional condition only; do not assume a universal address rule, overseas delivery, or completed receipt.' },
  { id: 'akb-2010-request-hour-public-rehearsal-and-pigg-title', date: '2010-01-21', known: '2010-01-22', kind: 'public_rehearsal_sakura_no_shiori_and_attributed_member_comments', names: ['高橋みなみ','前田敦子'], sourceIds: ['AKB15-S465'], claimIds: ['AKB15-C454'], status: 'ORICON reports a public rehearsal and quotes two members; title includes with アメーバピグ, but product-specific virtual-world mechanics are not evidenced.', access: 'The public comments can be encountered through entertainment news, friends, or delayed recap, subject to a player’s media access and interest.' },
  { id: 'akb-2010-request-hour-top-three-products', date: '2010-03-19', known: '2010-03-19', kind: 'official_top_three_named_on_ranked_special_box_products', names: [], sourceIds: ['AKB15-S468','AKB15-S470'], claimIds: ['AKB15-C453'], status: 'Official March 2010 product news names the three ranked box designs; later retrospective index agrees but its publication date is unknown and direct page was unavailable.', access: 'A three-song result can become a personal memory or not matter to the player; neither an unexpected ranking nor a chosen song guarantees universal fan reaction.' },
  { id: 'akb-2010-request-hour-dvd-and-countdown-book', date: '2010-03-19/2010-03-20', known: '2010-03-19', kind: 'official_five_disc_recording_and_ranked_book_replay_path', names: [], sourceIds: ['AKB15-S468','AKB15-S469'], claimIds: ['AKB15-C455'], status: 'Official sources document a five-disc, four-concert-plus-making product and a separate 144-page countdown book with distinct prices; purchase and viewing unknown.', access: 'A later replay may fit a saver, overseas fan, worker, borrower, or nobody; preserve no-purchase and delayed/no-replay choices.' },
  { id: 'akb-2010-request-hour-next-cycle-voting-opens', date: '2010-10-26/2010-11-30', known: '2010-10-26', kind: '2011_request_hour_ballot_opens_with_separate_eligibility_routes', names: [], sourceIds: ['AKB15-S471'], claimIds: ['AKB15-C456'], status: 'Official search index describes next year’s ballot and four eligibility routes; source page returned HTTP 503 and must be rechecked.', access: 'This next cycle can be a delayed return path; route eligibility does not prove voting, and the 2011 rules do not establish the 2010 method.' },
];

const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const discoveries = read(`${base}/member-discoveries.json`);
const people = new Map([...staged, ...discoveries].map((row) => [row.name_ja, row]));
const priorityNames = new Set(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const getMember = (name) => {
  const person = people.get(name);
  if (!person?.id || !person.cohort) throw new Error(`No canonical/source-discovered identity for ${name}`);
  const generation = Number.parseInt(person.cohort, 10);
  const historical = (person.research_priority_groups ?? []).includes('historical_kami8') || priorityNames.has(name);
  return { id: person.id, cohort: person.cohort, generation, tier: historical ? 'historical_kami8_priority_8_topics' : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics' };
};

const events = eventDefs.map((row) => ({
  id: row.id, generation: null, member_ids: row.names.map((name) => getMember(name).id), member_names_ja: row.names,
  event_date: row.date, known_since: row.known, kind: row.kind,
  source_ids: row.sourceIds, claim_ids: row.claimIds, verification_status: row.status,
  actual_attendance: 'Sources establish only the group event or public report as specified; no source establishes a fictional player’s access, attendance, purchase, ballot, or viewing.',
  playability: 'research_only; historical schedules and outcomes inform possible life conditions but are not connected to runtime, ticket services, or saves.',
  scope_note: row.access,
}));

const memberRows = [];
for (const name of ['高橋みなみ','前田敦子']) {
  const person = getMember(name);
  const topic = 'akb-2010-request-hour-public-rehearsal-and-pigg-title';
  memberRows.push({
    id: `akb15-member-${topic}-${person.id.split(':').at(-1)}`,
    generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: name,
    event_date: '2010-01-21', announcement_date: '2010-01-22', known_since: '2010-01-22',
    kind: 'public_rehearsal_sakura_no_shiori_and_attributed_member_comments',
    participation_role: name === '高橋みなみ'
      ? 'ORICON attributes a public rehearsal comment about the graduation-season choral theme of 「桜の栞」; summarize only as a public press statement.'
      : 'ORICON attributes a public rehearsal comment reflecting on AKB48’s greater recognition in 2009 and hopes for the new year; not a private fan exchange.',
    topic_group: topic, related_event_id: topic, related_event_ids: [topic], source_ids: ['AKB15-S465'],
    claim_ids: ['AKB15-C454'], verification_status: 'contemporaneous_public_press_quote_attributed_by_ORICON; no direct player interaction or universal audience response inferred',
    content_sensitivity: 'public_press_context_and_attributed_member_statement; no private or parasocial interpretation',
    member_year_counted: true, research_target_tier: person.tier,
    playability: 'research_only; public article is a possible media encounter, not guaranteed player exposure or a personalized member response.',
    date_precision: 'Event reported January 22, 2010 and described as a January 21 public rehearsal.',
    scope_note: 'Count one shared public-rehearsal topic for this member-year. The quote is summarized, not repurposed as member dialogue addressed to the player.',
  });
}

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), events));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberRows));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H67', subject: '2010年AKB48 Request Hour：四夜歌單投票倒數、影院直播、買物門檻與次屆回響', year_range: '2010–2011',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Nine official/contemporaneous sources record the four-night fan-voted top-100 countdown, 25 songs per night, ranks hidden until each show, the 24-site Japanese cinema relay and reported prices, regional/dated merchandise payment and sale gates, public rehearsal remarks, top-three products, official recording/book catch-up routes, and the opening of the separate 2011 ballot. The 2010 ballot eligibility, total votes, actual cinema capacity/access, individual player exposure, and direct retrieval of two official indexed notices remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the four-night 25-song countdown and per-night hidden ranks; do not force all-night attendance or assume ballot eligibility. Distinguish ¥4,800 SHIBUYA-AX tickets, reported sold-out status, ¥2,400 screenings at 24 named sites/16 prefectures, and ticketless official goods presales. Treat geographic reach as a dated Japanese venue list, not universal access. Keep public member statements attributable and non-private; the event title with アメーバピグ does not prove virtual-world features. Separate 2010 vote-method unknowns from the documented 2011 cycle rules. March products permit optional later replay, not assumed purchase. All narrative adaptation remains research-only; runtime, save and replay unchanged.',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, 'docs/research/akb-2010-request-hour-2010.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Direct official pages for the retrospective full ranking and next-cycle ballot returned HTTP 503; indexed records are explicitly marked. Exact 2010 vote qualifications and totals, digital/Pigg interactions, each theater’s seat sales, actual member/player attendance, travel/accommodation, and international availability remain unknown. No media is mirrored.',
}]);
matrix.counts = {
  ...matrix.counts,
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_added: sources.length, claims_added: claims.length, group_events_added: events.length, member_event_candidates_added: memberRows.length, annual_counted_candidates_added: memberRows.filter((row) => row.member_year_counted).length, matrix: matrix.counts }, null, 2));
