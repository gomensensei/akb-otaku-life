import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const reportPath = 'docs/research/akb-2014-national-stadium-home-video-h194.md';
const sourceIds = ['AKB15-S1009', 'AKB15-S1010', 'AKB15-S1011'];
const claimIds = ['AKB15-C1016', 'AKB15-C1017', 'AKB15-C1018'];
const eventIds = [
  'akb-2014-national-stadium-dvd-preorder-2014-04-30',
  'akb-2014-national-stadium-limited-dvd-presale-2014-06-05',
  'akb-2014-national-stadium-dvd-general-release-2014-06-13',
];

if (sources.some((row) => sourceIds.includes(row.id)) || claims.some((row) => claimIds.includes(row.id)) ||
    events.some((row) => eventIds.includes(row.id)) || matrix.rows.some((row) => row.id === 'H194') ||
    matrix.counts.rows !== 194 || matrix.counts.checks !== 193 ||
    !events.some((row) => row.id === 'akb-2014-national-stadium-akb-solo-performance-2014-03-29')) {
  throw new Error('H194 apply guard failed: existing records, missing H193 prerequisite, or changed baseline.');
}

sources.push(
  {
    id: sourceIds[0],
    title: 'AKB48官方：國立競技場單獨春コンDVD先行預約開始',
    url: 'https://www.akb48.co.jp/news/detailpage/15879',
    published_at: '2014-04-30',
    publication_date_status: 'Official notice directly opened and dated 2014-04-30.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_home_video_preorder_and_product_notice',
    observed_via: 'The official notice announces the March 29 AKB48 solo concert DVD, names the two-disc product, 20-page booklet and randomly enclosed photo, and gives the standard-edition preorder window (April 30–June 12) and planned June 13 general release at listed official retail channels. It describes promotional stage highlights, which remain official product copy rather than an independently audited complete setlist.',
    content_sensitivity: 'official physical home-video product and dated retail route',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: 'AKB48官方：國立單獨春コンDVD封面與購入特典公開',
    url: 'https://www.akb48.co.jp/news/detailpage/16246',
    published_at: '2014-05-23',
    publication_date_status: 'Official notice directly opened and dated 2014-05-23.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_product_package_and_benefit_notice',
    observed_via: 'The official notice distinguishes the standard package from the venue-limited original-jacket DVD, announces the June 7–8 Ajinomoto Stadium advance-sale route, its limited stock, two-disc/20-page/photo contents and ¥5,093 before tax price, with a selectable Oshima Yuko B2 poster. It states that the standard edition would be preorderable April 30–June 12 through the AKB DVD/CD catalog and Akihabara shop, and normally sold from June 13 via the listed catalog, 31 AKB48 shops and named cafes; its standard-edition benefit is three Oshima Yuko postcards. The notice says the footage was filmed March 29.',
    content_sensitivity: 'official product packaging, named merchandise and sales channels',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: 'AKB48官方：國立限定DVD於總選舉博物館及味之素球場販售細節',
    url: 'https://www.akb48.co.jp/news/detailpage/16393',
    published_at: '2014-06-04',
    publication_date_status: 'Official notice directly opened and dated 2014-06-04.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_venue_limited_product_sales_notice',
    observed_via: 'The notice schedules limited-package sales at the AKB48 election museum June 5–10 and at Ajinomoto Stadium on June 7–8, from 08:30 until about one hour after the concerts subject to conditions. Post-show sales could be stopped, end later than 22:00 and make return travel difficult; customers under 18 needed a guardian if purchasing after 22:00. Stock was limited. It says regular packages were not sold at these venues, and the two packages differed only by jacket while footage, contents and price were the same. It does not state ticket-holder qualification or prove any individual purchase.',
    content_sensitivity: 'official venue sales schedule, stock limits and travel guidance',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[2]],
  },
);

claims.push(
  {
    id: claimIds[0],
    claim: 'AKB48官方於2014-04-30公布「AKB48単独 春コン in 国立競技場～思い出は全部ここに捨てていけ！～」DVD：普通版於4月30日至6月12日接受AKB48DVD&CD Catalog及秋葉原AKB48 SHOP預約，6月13日起列AKB48DVD&CD Catalog、31間AKB48 SHOP與指定咖啡店一般販售。售價5,093円（未稅），兩張DVD、20頁小冊子及隨機封入生寫真；此為官方發售計劃，個人是否購買／觀看未知。',
    source_ids: [sourceIds[0]],
    event_date: '2014-04-30',
    known_since: '2014-04-30',
    date_precision: 'The preorder notice is dated April 30 and states the preorder and scheduled release windows.',
    verification_status: 'official_product_notice_directly_opened; planned_retail_route_and_price_verified; individual_purchase_unknown',
    claim_type: '2014_NATIONAL_STADIUM_SOLO_CONCERT_HOME_VIDEO_PREORDER_AND_RELEASE',
    module: 'DELAYED_MEMORY_AND_LAWFUL_HOME_VIDEO',
    sensitivity: 'public commercial product information',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'The official product page establishes a historical physical DVD route, not current stock, current streaming or the player’s purchase/viewing. Do not infer overseas shipping.',
  },
  {
    id: claimIds[1],
    claim: 'AKB48官方於2014-05-23公布普通版與會場限定原創封面版的DVD包裝及購入特典。普通版附大島優子明信片3張；會場購入可選兩款大島優子B2海報。公告並確認普通版與限定版同價、同影像及同套裝內容，限定版只有封面不同；商品仍為兩張DVD、20頁小冊子及隨機封入生寫真。包裝差異不能當作不同演出或必然抽中推し生寫真。',
    source_ids: [sourceIds[1]],
    event_date: '2014-05-23',
    known_since: '2014-05-23',
    date_precision: 'Official package and purchase-benefit notice dated May 23.',
    verification_status: 'official_package_notice_directly_opened; package_contents_and_benefits_verified',
    claim_type: '2014_NATIONAL_STADIUM_DVD_PACKAGE_AND_PURCHASE_BENEFITS',
    module: 'FAN_COLLECTING_AND_OPTIONAL_MEMENTO',
    sensitivity: 'public merchandise and purchase benefits',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Benefits are purchase conditions, not proof of purchase, member recognition or guaranteed random-photo contents; no extra topic is assigned to Oshima Yuko from merchandise alone.',
  },
  {
    id: claimIds[2],
    claim: 'AKB48官方2014-06-04公告：會場限定原創封面DVD在AKB48選抜総選挙ミュージアム6月5–10日及味之素スタジアム6月7–8日先行販售，數量有限；味之素球場終演後販售可因現場狀況停止，預計約一小時且可能晚於22時並影響回家交通。若未滿18歲者在22時後購買需監護人陪同。會場不售普通版；限定版與普通版僅封面不同，影像、商品內容和售價相同。來源未列持票限制，不推定個人能否進場或買到。',
    source_ids: [sourceIds[2]],
    event_date: '2014-06-04',
    known_since: '2014-06-04',
    date_precision: 'Official sales-detail notice dated June 4, listing the June 5–10 museum period and June 7–8 stadium sales.',
    verification_status: 'official_limited_sales_notice_directly_opened; conditional_sales_and_travel_warning_verified; individual_access_unknown',
    claim_type: '2014_NATIONAL_STADIUM_DVD_VENUE_LIMITED_ADVANCE_SALES',
    module: 'REGION_TIME_ACCESS_AND_PURCHASE_CONSTRAINTS',
    sensitivity: 'public venue retail schedule and travel warning',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not imply ticket-holder eligibility, guaranteed stock, sales completion, attendance, travel outcome or current availability.',
  },
);

events.push(
  {
    id: eventIds[0],
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2014-04-30',
    known_since: '2014-04-30',
    kind: 'official_dvd_preorder_announcement_for_completed_national_stadium_solo_show',
    source_ids: [sourceIds[0]],
    claim_ids: [claimIds[0]],
    actual_attendance: 'A later physical DVD product for the completed March 29 solo concert was announced. The planned standard preorder window and general release date are documented; no buyer or viewer is identified.',
    playability: 'research_only; the player may preorder, wait for a later shop release, read press coverage, ask about access, spend the money elsewhere, or skip the product. Purchase and viewing are not implied.',
    group_relation: 'Delayed lawful home-video route after the March 29 live-only event; separate from the March 30 cancelled all-group concert and not a same-day stream.',
    related_event_ids: ['akb-2014-national-stadium-akb-solo-performance-2014-03-29'],
    verification_status: 'official_notice_dated_2014-04-30; historical_physical_DVD_route_verified; personal_access_unknown',
    scope_note: 'The announced price is 5,093 yen before tax. The official listed channels do not prove overseas shipping, affordability, later stock or present-day legal streaming.',
  },
  {
    id: eventIds[1],
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2014-06-05',
    known_since: '2014-06-04',
    kind: 'venue_limited_advance_sales_of_national_stadium_concert_dvd',
    source_ids: [sourceIds[1], sourceIds[2]],
    claim_ids: [claimIds[1], claimIds[2]],
    actual_attendance: 'The official schedule offered limited-jacket DVD sales at the election museum June 5–10 and Ajinomoto Stadium June 7–8. Stock could run out; the notice does not document sales totals or any player’s access.',
    playability: 'research_only; a player already near a named venue might consider the limited edition, but can choose ordinary later retail, avoid a late return trip, skip the purchase, or continue the election-weekend plan. Do not require concert admission or imply entry rules not stated by the notices.',
    group_relation: 'The commemorative product is tied to the March 29 show but its advance-sales locations coincide with June election/concert activity; this creates a separate schedule and travel choice, not proof of attendance.',
    related_event_ids: [eventIds[0], 'akb-2014-national-stadium-akb-solo-performance-2014-03-29'],
    verification_status: 'official_notice_dates_and_locations_verified; stock_and_post_show_sales_conditional; individual_purchase_unknown',
    scope_note: 'Venue package has the same footage, set and price as the ordinary DVD and changes only the jacket. Ticket-holder qualification is not specified. After-show sales could stop or delay travel home; no story should reward ignoring safety or guardian rules.',
  },
  {
    id: eventIds[2],
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2014-06-13',
    known_since: '2014-04-30',
    kind: 'national_stadium_solo_concert_dvd_general_release',
    source_ids: [sourceIds[0], sourceIds[1]],
    claim_ids: [claimIds[0], claimIds[1]],
    actual_attendance: 'The official notices state that the ordinary two-disc DVD was scheduled for general sale from June 13 through listed official catalog, AKB48 shops and named cafes. The release notice does not verify actual stock at each outlet or any purchase/viewing.',
    playability: 'research_only; possible delayed memory route via an officially listed physical product, or no purchase and no later viewing. Current legal streaming/catalog availability remains unverified.',
    group_relation: 'This is the later home-video release of the completed March 29 AKB48 solo concert, rather than a video of the cancelled March 30 all-group show.',
    related_event_ids: [eventIds[0], 'akb-2014-national-stadium-akb-solo-performance-2014-03-29'],
    verification_status: 'official_scheduled_release_date_and_channels_verified; current_inventory_and_digital_rights_unknown',
    scope_note: 'Do not infer that an overseas fan could order internationally, that a rental or current streaming route existed, or that buying the DVD means the player watched it.',
  },
);

matrix.rows.push({
  id: 'H194',
  subject: '2014年國立競技場AKB48單獨公演的正式DVD回看：預約、會場限定封面與一般發售',
  year_range: '2014',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Three AKB48 official notices dated April 30, May 23 and June 4 document the two-disc standard DVD, preorder and general-sales windows, listed Japanese channels, venue-limited jacket, purchase benefits, limited stock and venue-specific sales schedule. The later legal physical-video route is verified; current stock, streaming, overseas ordering and any individual purchase/viewing remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the April 30 preorder notice and stated June 13 release as a historical product route, not same-day streaming. Distinguish the standard package from the venue-limited jacket: official sources say footage, set and price match, with the cover differing; distinguish the random enclosed photo from selected poster/postcard benefits. Preserve the named Japanese channels and do not infer international shipping, stock at each outlet, ticket-holder qualification, current availability, rentals, streaming or player purchase/viewing. The June 7–8 stadium sales share space/time with election concerts but do not prove the player attended them; late sales may disrupt home travel and should not reward unsafe behavior. No extra member topic is created from merchandise alone. Research-only; no runtime/save/replay or player access is claimed.',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    ...eventIds.map((id) => `data/research/2026-10-25-akb-milestones/events.json#${id}`),
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds three official sources, three claims and three dated group-event records; zero member-event rows and zero new member-years. Historical official DVD access is verified; current streaming and personal purchase/viewing are not. No runtime, save/replay or playthrough change.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write('config/qa/history-interaction-matrix.json', matrix);

const report = `# H194 — 2014年國立競技場單獨公演的正式DVD回看路徑

**狀態：research-only。** 本批只新增官方產品來源、主張、三個時間點與驗收矩陣；沒有改runtime、存檔、replay或0.11凍結內容，也沒有個人購買／觀看或可玩分支的證據。

## 時間線與可得路徑

- **4月30日：預約開始。** AKB48官方公告「AKB48単独 春コン in 国立競技場～思い出は全部ここに捨てていけ！～」製作DVD。普通版預約期為4月30日至6月12日，可經AKB48DVD&CD Catalog或秋葉原AKB48 SHOP；公告計劃6月13日起透過該目錄、31間AKB48 SHOP及列名咖啡店一般販售。這是發售路徑，不證明玩家下單或收到商品。
- **包裝與內容。** 官方列兩張DVD、20頁小冊子、隨機封入一張生寫真，5,093円未稅。普通版附大島優子原創明信片三張；會場限定版附可選兩種之一的大島優子B2海報，版本本身則只改封面，影像、內容及售價相同。隨機生寫真不保證推し，購買特典也不表示成員認得玩家。
- **5月23日：外觀與購入特典公開。** 官方公開兩種封面及普通版／會場限定特典。產品文案強調當晚舞台演出細節，但它屬商品宣傳；沒有在本研究中重建完整曲目或每一位出演者。
- **6月5–10日、6月7–8日：限量版先行販售。** 限定版在AKB48選抜総選挙ミュージアム6月5日至10日出售，並在味之素スタジアム6月7、8日相關演唱會會場先行出售。現場存量有限，味之素球場終演後販售可能停止、延至較晚並影響回家交通；公告未說明是否須持票入場，故不推定有票即可買、無票不可買或玩家買到。
- **6月13日：普通版一般發售。** 這提供了錯過3月29現場者延後回看的一條歷史合法商品路徑。官方公告沒有證明海外寄送、出租服務或現時串流；目前存貨與合法數碼觀看可得性仍是known unknown。

## 玩家遭遇設計（尚未實裝）

1. **現場以外仍可回看。** 玩家3月未能遠征或抽不到票，4月收到DVD消息後可比較5,093円未稅與生活支出、開始預約、等6月一般發售、向朋友查詢合法觀看方式、只看新聞，或完全略過；不把消費當粉絲忠誠度門檻。
2. **會場特典與回家時間。** 剛好住在東京／能到秋葉原或正參加味之素球場活動的人，可能考慮限定封面與海報；輪班、家長、未成年或要趕末班車的人，可能改去博物館時段、選普通版或不買。終演後販售有中止及延遲風險，遊戲不以熬夜或錯過交通作獎勵；實際票務入場條件未知，不寫成保證可進場。
3. **新飯、老飯和海外飯的回憶來源不同。** 親臨者可能把DVD當作珍藏副本；未到場者可第一次看見石形開場或舞台編排；多年後入坑者也可能只從新聞、借到的合法副本或官方仍有效的服務認識。當年商品發售不證明任何角色拿到或看過。
4. **次日取消延後改變商品意義，但不複製取消事件。** 官方把3月29完成演出的影像商品化，封面亦借雨景呼應場面；3月30取消的翌日場仍由既有事件承載。角色可以把它當作告別紀念、單純的演唱會紀錄或沒興趣購買的商品，不能將DVD改寫為3月30卒業セレモニー紀錄。

## 研究界線

- 三份來源均為AKB48官方公告，分別是4月30先行預約、5月23封面／特典、6月4會場販售細節；官方唱片目錄亦列2014-06-13發售，但本批以三份可直接讀取的公告作核心證據。
- 5,093円為未稅標價；稅後實付與各人運費未知。商品渠道是日本境內公告所列渠道，不推海外寄送權益。
- 兩種封面不是兩場不同公演；不將隨機封入寫成可選推し。未找到證據確認現今仍可合法串流或店舖有現貨，因此保留unknown。
- 大島優子是商品文案／特典主角，本批沒有新增她的成員事件列，避免把同一場舞台改以週邊名義湊題。
- 新增3來源／3主張／3團體事件，0成員事件、0新人年；H194仍是research-only，runtime \`gap\`。

## 來源

- [AKB48官方 2014-04-30 DVD先行預約公告](https://www.akb48.co.jp/news/detailpage/15879)
- [AKB48官方 2014-05-23 封面及購入特典公告](https://www.akb48.co.jp/news/detailpage/16246)
- [AKB48官方 2014-06-04 會場限定DVD販售公告](https://www.akb48.co.jp/news/detailpage/16393)
- [AKB48官方商品目錄：DVD發售日與商品介紹](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=54)（官方頁本次直連503，僅使用官方搜尋索引；不作本批唯一證據）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');
console.log(JSON.stringify({ added_sources: sourceIds, added_claims: claimIds, added_events: eventIds, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, report: reportPath }, null, 2));
