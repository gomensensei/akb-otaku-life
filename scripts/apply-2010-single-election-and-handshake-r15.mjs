import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const src = {
  theater_order: 'AKB15-S406',
  theater_event: 'AKB15-S407',
  regular_events: 'AKB15-S408',
  tally_vendor: 'AKB15-S409',
  election_window: 'AKB15-S410',
};
const cid = { theater: 'AKB15-C389', regular: 'AKB15-C390', tally: 'AKB15-C391', split: 'AKB15-C392' };
const eid = {
  vote: 'akb-2010-second-election-voting-window-and-first-day-result',
  theater: 'akb-2010-16th-theater-edition-handshake-series',
  regular: 'akb-2010-16th-regular-edition-national-handshake-series',
};

const sources = [
  {
    id: src.theater_order,
    title: 'AKB48官方：16th單曲《ポニーテールとシュシュ》劇場盤預約公告',
    url: 'https://www.akb48.co.jp/news/detailpage/5688',
    published_at: '2010-04-13',
    publication_date_status: 'Official news page date is shown in its indexed result; direct page fetch returned 503 in this review.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_product_and_event_notice_indexed_text',
    observed_via: 'The AKB48 official search result exposed the dated page title and body text: 16th single theater edition NMAX-1093, 2010-05-26 release, 1,000 yen, one individual handshake ticket and a random election-poster-style member photo; Chara-ani order registration was scheduled to begin 2010-04-15 21:30 and the reservation system could refuse orders. Direct page retrieval returned 503, so retain this as official indexed text rather than independently opened page evidence.',
    content_sensitivity: 'public_product_price_and_event_terms; no copyrighted photo or article text copied',
    claims: [cid.theater],
  },
  {
    id: src.theater_event,
    title: 'AKB48官方：劇場盤個別大握手會參加辦法與日期',
    url: 'https://www.akb48.co.jp/news/detailpage/5686',
    published_at: '2010-04-14',
    publication_date_status: 'Official news page dated 2010-04-14; page was opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_theater_edition_handshake_rules',
    observed_via: 'Opened the official notice. It names NMAX-1093; lists three Makuhari dates (May 29, May 30, June 5), 8:00 opening/9:00 start/21:00 end; says a Chara-ani theater-edition CD yields one member-specific handshake pass, the pass is valid only for the selected date and any assigned member time/part, and the handshake event itself is not a lottery. It distinguishes the regular-edition national-handshake pass as unusable for this theater handshake and describes identity checks. It announces an 87-person gathering but does not provide a complete machine-readable event cast on this page.',
    content_sensitivity: 'public_event_rules_and_schedule; no member private information copied',
    claims: [cid.theater, cid.split],
  },
  {
    id: src.regular_events,
    title: 'AKB48官方：16th單曲通常盤全國握手會日程及東京參加券規則',
    url: 'https://www.akb48.co.jp/news/detailpage/5581',
    published_at: '2010-05-25',
    publication_date_status: 'Official news page dated 2010-05-25; page was opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_regular_edition_national_handshake_schedule',
    observed_via: 'Opened the official notice. It states that only the initial regular-edition press contains a national-handshake pass, in one of two types inserted at random; Tokyo dates designate one of two dates randomly, while either type can be used outside Tokyo. One pass gives one handshake with a group assigned at the venue; the page lists Tokyo, Nagoya, Kobe, Fukuoka, Hiroshima, Miyagi, and Hokkaido dates/venues, states that transport and lodging are the attendee’s cost, and publishes only partial member lists for the two Tokyo dates. This is a pre-event schedule, not proof of completed attendance.',
    content_sensitivity: 'public_event_schedule_and_ticket_rules; no private member information copied',
    claims: [cid.regular, cid.split],
  },
  {
    id: src.tally_vendor,
    title: 'MediaSeek：2010總選舉行動電話投票／集計系統事後說明',
    url: 'https://www.mediaseek.co.jp/pdf/2010/2010_0610_02.pdf',
    published_at: '2010-06-10',
    publication_date_status: 'Vendor press release dated 2010-06-10; PDF was opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_vendor_press_release_about_operated_tally_system',
    observed_via: 'The operator says it ran the mobile vote/counting system for the completed election, describes votes from fan-club members and serial ballot cards included with the 16th single, reports more than 370,000 ballots, and says encrypted serials were used to reject repeat use of the same code. This is a vendor’s contemporaneous description, not a complete official eligibility list, edition-by-edition insert rule, account-cost table, or independent audit.',
    content_sensitivity: 'public_system_and_aggregate_event_metadata',
    claims: [cid.tally, cid.split],
  },
  {
    id: src.election_window,
    title: 'ORICON：2010年第2回總選速報、投票開閉時間及中間發表日',
    url: 'https://www.oricon.co.jp/news/75651/full/',
    published_at: '2010-05-27',
    publication_date_status: 'ORICON article dated 2010-05-27; contemporaneous report opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_election_progress_report',
    observed_via: 'The article says voting began May 25 at 00:00, an interim announcement was set for June 2, voting would close June 8 at 15:00, and the count event would be held June 9 at JCB Hall. It reports the May 26 first-day results and a partial top-40 table. Times are retained as printed; no extra timezone or every-voter eligibility rule is inferred.',
    content_sensitivity: 'public_election_timeline_and_published_partial_result',
    claims: [cid.tally],
  },
];

const claims = [
  {
    id: cid.theater,
    claim: 'AKB48官方2010-04-14劇場盤公告把《ポニーテールとシュシュ》NMAX-1093的個別大握手會安排於2010-05-29、05-30及06-05的幕張メッセ；頁面稱每張劇場盤附一張已指名成員的個別握手參加券，握手活動本身不抽選，但日期、部次與成員時段受所選場次及官方時段限制。較早4月13日官方索引頁記錄劇場盤定價1,000円、抽選預約及隨機選舉海報風生寫真；該頁直接讀取在本次失敗，故條款按官方索引文本保存。此握手參加券與投票serial為不同用途；不能由公告推定劇場盤投票券是否附入。',
    source_ids: [src.theater_order, src.theater_event],
    event_date: '2010-04-13/2010-06-05',
    known_since: '2010-04-13',
    date_precision: 'Announcement dates and scheduled event dates are separate. Page 5688 was available only as official indexed text; page 5686 was directly opened.',
    verification_status: 'official_theater_handshake_terms_verified_with_order_page_fetch_limit_preserved',
    scope: 'The source establishes how this theater-edition handshake was scheduled. It does not establish ballot eligibility for the theater edition, successful order/attendance, travel cost, or the full 87-person per-date roster.',
  },
  {
    id: cid.regular,
    claim: 'AKB48官方2010-05-25通常盤全國握手會公告稱，通常盤初回生產分裝有兩種參加券之一且隨機封入；東京兩場亦以券上標示日隨機分配，東京以外場次兩種券皆可使用。一券對應一次現場分組握手，分組於活動日公布；公告列出東京、名古屋、神戶、福岡、廣島、宮城及北海道會場，並明示交通與住宿自理。公告只列兩個東京日期的部分成員，不能當完整巡迴名單或已完成出席紀錄。',
    source_ids: [src.regular_events],
    event_date: '2010-05-25/2010-07-25',
    known_since: '2010-05-25',
    date_precision: 'Official notice date 2010-05-25; event dates from 2010-06-13 to 2010-07-25. Venue-local time details are not complete in this announcement.',
    verification_status: 'verified_official_advance_schedule_and_random_ticket_date_rule; actual_attendance_unverified',
    scope: 'This is the regular-edition nationwide handshake route. It is not a theater-edition pass, a ballot serial, or proof that any named member or player completed an appearance.',
  },
  {
    id: cid.tally,
    claim: 'ORICON於2010-05-27報道第2回總選於5月25日00:00開始投票、6月2日作中間發表、6月8日15:00截止、6月9日在JCBホール開票；MediaSeek於6月10日稱其營運的行動電話投票／集計系統使用單次加密serial，並表示投票來源包括粉絲俱樂部及16th單曲內附投票券，總票數超過37萬。前者是同期媒體時間表，後者是系統供應商事後說明。現有來源未證明完整投票資格渠道、劇場盤是否包含投票serial、手機／網站可用地區、每種會籍成本或總選頁面個人實際可用性。',
    source_ids: [src.tally_vendor, src.election_window],
    event_date: '2010-05-25/2010-06-09',
    known_since: '2010-05-27',
    date_precision: 'Time and event dates are transcribed from contemporaneous Japanese-language sources; timezone is not added where the source does not state one.',
    verification_status: 'contemporaneous_voting_window_and_vendor_system_description; complete_eligibility_rules_unknown',
    scope: 'Do not copy later or previous-year membership channels into this election. Do not convert an edition’s handshake ticket into a ballot, or assume a theater-edition ballot inclusion/exclusion without evidence.',
  },
  {
    id: cid.split,
    claim: '同期資料可把2010年16th單曲活動分成至少三項不同用途：單曲投票serial、劇場盤已指名個別握手券、通常盤初回生產分裝的全國分組握手券。官方兩種握手公告直接分開握手券與場次規則；MediaSeek證明有16th單曲投票券及俱樂部投票，但尚未指出哪個CD版別帶有投票serial。故事／玩法可以分別處理「參選投票」「握手預約」「可抽到的指定日期／成員」「跨縣市交通」，但必須把未能判定的投票版別留為unknown。',
    source_ids: [src.theater_event, src.regular_events, src.tally_vendor],
    event_date: '2010-04-13/2010-07-25',
    known_since: '2010-06-10',
    date_precision: 'The span combines separate dated official notices and a later vendor statement; each claim retains its own publication date.',
    verification_status: 'ticket_mechanisms_distinguished_but_cd_ballot_edition_rule_unresolved',
    scope: 'One product campaign may create different player decisions, but the source does not establish that every disc contains every right or that every purchaser can use each route.',
  },
];

const [coverage, matrix] = [
  read('data/research/2026-10-25-member-chronology/member-year-coverage.json'),
  read('config/qa/history-interaction-matrix.json'),
];
const byName = new Map();
for (const member of coverage.members) {
  if (!byName.has(member.name_ja)) byName.set(member.name_ja, []);
  byName.get(member.name_ja).push(member);
}
const tokyoDays = [
  {
    date: '2010-06-13',
    handshake: ['秋元才加','板野友美','大島優子','小野恵令奈','仁藤萌乃','藤江れいな','峯岸みなみ','宮澤佐江','北原里英','柏木由紀','河西智美','宮崎美穂'],
    eventOnly: ['小嶋陽菜','高橋みなみ','前田敦子'],
  },
  {
    date: '2010-06-19',
    handshake: ['秋元才加','板野友美','大島優子','小野恵令奈','仁藤萌乃','峯岸みなみ','宮澤佐江','北原里英','河西智美','小森美果','宮崎美穂','渡辺麻友'],
    eventOnly: [],
  },
];
const candidates = [];
for (const day of tokyoDays) {
  for (const [participationRole, names] of [['handshake', day.handshake], ['event_only_no_handshake', day.eventOnly]]) {
    for (const name of names) {
      const matches = byName.get(name) ?? [];
      if (matches.length !== 1) throw new Error(`Expected one canonical identity for scheduled name ${name}; found ${matches.length}`);
      const member = matches[0];
      const cohort = (member.cohort_labels ?? []).find((label) => /^\d+期$/.test(label)) ?? 'AKB48 (generation not resolved in this event notice)';
      const generation = /^\d+期$/.test(cohort) ? Number(cohort.slice(0, -1)) : null;
      const memberSlug = member.id.replace(':', '-');
      candidates.push({
        id: `akb15-member-regular-handshake-${day.date}-${memberSlug}`,
        generation,
        cohort,
        member_id: member.id,
        member_name_ja: name,
        event_date: day.date,
        announcement_date: '2010-05-25',
        known_since: '2010-05-25',
        kind: 'officially_scheduled_national_handshake_event_member',
        participation_role: participationRole,
        topic_group: 'akb_2010_16th_regular_national_handshake_campaign',
        related_event_id: eid.regular,
        related_event_ids: [eid.regular],
        source_ids: [src.regular_events],
        claim_ids: [cid.regular],
        verification_status: 'official_advance_schedule_names_person_for_Tokyo_date; event_after_notice_and_actual_attendance_not_verified',
        content_sensitivity: 'public_scheduled_event_metadata',
        member_year_counted: false,
        research_target_tier: generation !== null && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_to_3_topics',
        playability: 'research_only; player attendance depends on the random ticket date, chosen or assigned group, free time, travel, entry and event completion; the advance list is not proof the member or player attended',
        date_precision: 'Scheduled date appears in an official 2010-05-25 advance notice; actual event attendance is not verified here.',
        scope_note: participationRole === 'event_only_no_handshake'
          ? 'The official notice explicitly marks this person as event-only and says they will not participate in the handshake on this date.'
          : 'The official notice lists this person for the specified Tokyo date’s handshake schedule; do not infer participation on other dates or completed attendance.',
      });
    }
  }
}

const uniqueNames = [...new Set(candidates.map((row) => row.member_name_ja))];
const eventRows = [
  {
    id: eid.vote,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-05-25/2010-06-09',
    known_since: '2010-05-27',
    kind: 'second_election_voting_window_first_day_and_announcement_timeline',
    source_ids: [src.tally_vendor, src.election_window],
    claim_ids: [cid.tally],
    verification_status: 'contemporaneous_ORICON_timeline_and_MediaSeek_vendor_system_account; full_vote_eligibility_rules_not_established',
    actual_attendance: 'not_applicable_to_player; voting, buying a CD, having a membership, seeing a速報, or attending the count is not assumed',
    playability: 'research_only; if a character independently has a verified eligible route and available time, they may vote once per valid serial or skip, miss the first-day result, or learn of it later; exact complete route costs and device/region support are unknown',
    scope_note: 'Keep 25 May 00:00 start, 8 June 15:00 deadline, 2 June interim report, 9 June count event, the vendor-reported 16th-CD serial and fan-club routes, and its 370,000-plus aggregate separate. Do not import the later 2011 six-route list or claim a complete 2010 list.',
  },
  {
    id: eid.theater,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-05-29/2010-06-05',
    known_since: '2010-04-14',
    kind: '16th_theater_edition_individual_handshake_series',
    source_ids: [src.theater_order, src.theater_event],
    claim_ids: [cid.theater, cid.split],
    verification_status: 'official_schedule_and_handshake_ticket_rules_verified; order_notice_direct_fetch_limit_retained; event completion and full cast not established',
    actual_attendance: 'not_verified; the sources announce future dates and do not prove an individual member or player attended',
    playability: 'research_only; a player may consider the selected-member and selected-date route when the reserve order is accepted and the assigned time fits work/school/permission/travel; they may skip or later choose a national event. Handshake ticket is not ballot eligibility.',
    scope_note: 'Makuhari 5/29, 5/30 and 6/5; 8:00 doors, 9:00 opening, 21:00 end. One theater-edition disc maps to one member-specific handshake pass. The notice describes 87 people gathering but no complete per-date roster was ingested.',
  },
  {
    id: eid.regular,
    generation: null,
    member_ids: uniqueNames.map((name) => byName.get(name)[0].id),
    member_names_ja: uniqueNames,
    event_date: '2010-06-13/2010-07-25',
    known_since: '2010-05-25',
    kind: '16th_regular_edition_nationwide_group_handshake_series_schedule',
    source_ids: [src.regular_events],
    claim_ids: [cid.regular, cid.split],
    verification_status: 'official_future_schedule_and_random_ticket_rules; only two Tokyo date member lists are included; attendance unverified',
    actual_attendance: 'not_verified; member list is a pre-event schedule and no player participation is inferred',
    playability: 'research_only; the randomized Tokyo date or a distant regional venue may collide with a shift, school, family permission or transport budget; players can keep the ballot-only route, wait, skip or hear results later',
    scope_note: 'The notice lists Tokyo 6/13 and 6/19, Nagoya 6/20, Kobe 6/26, Fukuoka 7/18, Hiroshima 7/19, Miyagi 7/24 and Hokkaido 7/25. It names only partial Tokyo schedules in this notice; candidate records preserve 27 person-date schedule rows but count zero as completed appearances.',
  },
];

const report = `# 2010年《ポニーテールとシュシュ》投票券、劇場盤個別握手與全國握手（H56）

**狀態：同期史料研究與原創遭遇稿／research-only，未接入玩法。** 本批把投票、劇場盤個別握手及通常盤全國握手拆成不同規則；能查到的不是完整2010投票資格表。

## 已核實的不同路徑

- **投票時間與速報**：ORICON於2010-05-27報道投票在5月25日00:00開始、6月2日中間發表、6月8日15:00截止，6月9日在JCBホール開票；5月26日已有初日速報。[ORICON同期報道](https://www.oricon.co.jp/news/75651/full/)
- **投票系統與Serial**：系統供應商MediaSeek於6月10日稱其營運行動電話投票／集計系統，投票來源包括粉絲俱樂部及16th單曲內附serial投票券，累計超過37萬票，並說明serial可防止同號重複投票。這是供應商事後說明，不是完整資格表或獨立稽核。[MediaSeek新聞稿](https://www.mediaseek.co.jp/pdf/2010/2010_0610_02.pdf)
- **劇場盤個別握手**：AKB48官方2010-04-14公告列NMAX-1093與5月29日、30日及6月5日幕張場次。每張劇場盤一張指定成員的個別握手券，活動本身不再抽選；日子／部次必須配合預約時選項與官方時段。該公告明說通常盤全國握手券不可拿來參加此劇場盤握手會。2010-04-13預約公告的直接頁面本次讀取失敗，僅按官方搜尋索引文字保存1,000円、初回抽選預約、隨機總選海報風生寫真等細節。[官方握手會規則](https://www.akb48.co.jp/news/detailpage/5686)・[官方預約公告](https://www.akb48.co.jp/news/detailpage/5688)
- **通常盤全國握手**：官方2010-05-25公告說初回生產通常盤分裝兩種全國握手券之一，隨機封入。東京兩日會隨機分配其中一天；東京以外兩種券皆可用，一券可參加一組握手，當日公布分組。旅費與住宿自付。[官方全國握手日程](https://www.akb48.co.jp/news/detailpage/5581)
- **目前仍不能下結論的事**：MediaSeek說「16th單曲」含投票券，現有材料沒有說明Type A、Type B、通常盤或劇場盤各自是否附投票serial；也未核出2010全套非CD投票途徑、帳戶成本、各地可用性或玩家裝置條件。不能把2011的票權渠道倒套到2010，也不能把握手券當投票券。

## 依生活狀態呈現的原創遭遇

2010年5月底，同學說速報出咗：你推排第幾？你手上可能只有一張CD序號，也可能只是放學回家先看到新聞。接下來幾週有多種不同安排，但不是每種安排都買同一張券就通用。

- **中學生**：若有家長同意與可用的下課時間，先考慮一張符合自己條件的唱片／會籍投票路徑；只有投票序號，不等於自動有握手會入場券。沒有零用錢、不能登入或不想投票，都可以只看速報或略過。
- **東京輪班者**：劇場盤預約要選成員與日期／部次；如班表卡住，這一輪可能放棄。即使買到指定券，也需在規定時段到幕張並帶齊核身文件，否則不保證能握手。
- **北海道、東北或九州玩家**：通常盤握手日程有札幌、仙台及福岡等地，但票種與東京場日期有差異；比較近的場次、交通費、住宿與上班日會影響選擇。公告列出會場不等於每個場次都有你想見的成員。
- **不方便遠征的人**：可以把「投一票」當成一條獨立參與路線；不購買握手券仍可關心速報、中間發表或最終名次。候選資格渠道及可用網站仍按角色當時可核實的條件決定。
- **已預約但臨時加班的人**：你可以問官方能否改用指定日期券、放棄一次機會，或把記憶停留在排班衝突；不會憑CD購買自動補出缺席的握手和成員互動。

遊戲可讓「選擇推誰握手」「投票是否參加」「能否請假」「路程和住宿」各自影響可行選項；但資料庫目前只記錄規則候選，未實作分支，也沒有推定玩家買了CD、投票、到場或收到成員回應。

## 入庫與缺口

- 新增5個來源、4項主張、3筆團體事件與27筆東京日期的官方預定成員名單候選；27筆都標記為scheduled、未計成已完成 member-year topic。東京名單只有6月13與19兩日局部名單，其他城市沒有在本批補造名單。
- H56 matrix仍為runtime gap；此批沒有改引擎、存檔或0.11凍結檔。
- 未核：2010每一類投票資格與完整時限公告、CD各版本的投票券封入規則、投票網站裝置／地域限制、全國握手各會場完整成員時段、活動最終完成與個人出席、指定成員券餘量和抽選成功記錄。
- 沒有下載或保存影片、照片或新聞全文；只保存來源metadata、必要規則摘要和原創遭遇。
`;
writeFileSync(resolve(root, 'docs/research/akb-2010-pochusshu-ballot-and-handshake-paths.md'), report, 'utf8');

const additions = [
  {
    id: eid.vote, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-05-25/2010-06-09', known_since: '2010-05-27',
    kind: 'second_election_voting_window_first_day_and_announcement_timeline', source_ids: [src.tally_vendor, src.election_window], claim_ids: [cid.tally],
    verification_status: 'contemporaneous_ORICON_timeline_and_MediaSeek_vendor_system_account; full_vote_eligibility_rules_not_established',
    actual_attendance: 'not_applicable_to_player; voting, buying a CD, having a membership, seeing a速報, or attending the count is not assumed',
    playability: 'research_only; a character may vote only through a separately verified eligible route; can also skip, miss the initial results, or learn later. Complete route costs and device/region support remain unknown.',
    scope_note: 'ORICON timeline: May 25 00:00 start, June 2 interim result, June 8 15:00 close, June 9 count event. MediaSeek later described the 16th-CD serial and fan-club channels and reported more than 370,000 votes. Do not treat either source as a complete eligibility table.',
  },
  {
    id: eid.theater, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-05-29/2010-06-05', known_since: '2010-04-14',
    kind: '16th_theater_edition_individual_handshake_series', source_ids: [src.theater_order, src.theater_event], claim_ids: [cid.theater, cid.split],
    verification_status: 'official_schedule_and_handshake_ticket_rules_verified; order notice direct-fetch limit retained; event completion and full cast not established',
    actual_attendance: 'not_verified; sources announce dates and rules but do not prove a particular member or player attended',
    playability: 'research_only; eligible member/date/part and work or school schedule constrain an optional trip; this handshake ticket is not ballot eligibility',
    scope_note: 'Makuhari May 29, May 30, June 5; one theater-edition disc maps to one member-specific handshake pass. The 87-person statement is not treated as a full per-date roster.',
  },
  {
    id: eid.regular, generation: null, member_ids: uniqueNames.map((name) => byName.get(name)[0].id), member_names_ja: uniqueNames,
    event_date: '2010-06-13/2010-07-25', known_since: '2010-05-25', kind: '16th_regular_edition_nationwide_group_handshake_series_schedule',
    source_ids: [src.regular_events], claim_ids: [cid.regular, cid.split],
    verification_status: 'official_future_schedule_and_random_ticket_rules; partial Tokyo names only; attendance unverified',
    actual_attendance: 'not_verified; member names are advance schedule records only',
    playability: 'research_only; randomly allocated Tokyo date, group assignment, transport, work, school and family constraints affect whether this optional event is feasible',
    scope_note: 'Seven regions/areas appear in the schedule. The 27 linked member/date rows cover only the two named Tokyo schedules and are all non-counted future candidates.',
  },
];
const matrixRow = {
  id: 'H56',
  subject: '2010 16th單曲投票serial、劇場盤個別握手及通常盤全國握手的分途規則',
  year_range: '2010',
  claim_ids: Object.values(cid),
  research_status: 'Official notices and contemporaneous sources establish the voting window, two separate handshake ticket routes, regional schedule constraints, and a vendor-described CD ballot serial; complete vote eligibility and edition-level ballot inserts remain unresolved.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '票券資料分清：16th單曲投票serial、劇場盤指定成員個別握手券、通常盤初回生產全國握手券；劇場握手與全國握手分日／分地／分時段，東京券的隨機日期和地方使用規則不得混用。用工時、學校／監護、預算、地域交通、請假和可得渠道調整選項，保留不買、不投、延期、錯過。投票資格完整清單和Type/通常/劇場盤各版投票券是否附入仍unknown；不得將後年規則倒填。所有活動attendance未核，runtime未接入。',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, 'docs/research/akb-2010-pochusshu-ballot-and-handshake-paths.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Official future schedules are not completed event or player attendance records. Source S406 page text was available through an official search result after direct fetch returned 503.',
};

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), eventRows));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), candidates));
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
write('config/qa/history-interaction-matrix.json', matrix);

console.log(JSON.stringify({sources: sources.map((row) => row.id), claims: claims.map((row) => row.id), events: eventRows.map((row) => row.id), scheduled_member_candidates: candidates.length, counted_member_topics: 0, history_matrix: matrix.counts, runtime: 'unchanged'}, null, 2));
