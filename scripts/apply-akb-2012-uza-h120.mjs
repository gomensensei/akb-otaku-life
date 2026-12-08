import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const chronologyRoot = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const addExact = (array, row, label) => {
  const old = array.find((candidate) => candidate.id === row.id);
  if (old) {
    if (JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} differs; inspect before applying`);
    return false;
  }
  array.push(row);
  return true;
};
const appendUnique = (array, values) => [...new Set([...(array ?? []), ...values])];

const sources = read(`${dataRoot}/sources.json`);
const claims = read(`${dataRoot}/claims.json`);
const events = read(`${dataRoot}/events.json`);
const memberEvents = read(`${dataRoot}/member-events.json`);
const staged = read(`${chronologyRoot}/staged-members.json`);
const discoveries = read(`${dataRoot}/member-discoveries.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const coverage = read(`${chronologyRoot}/member-year-coverage.json`);
const applySummaryPath = 'output/r15-h120-apply-summary.json';
const previousSummary = existsSync(resolve(root, applySummaryPath)) ? read(applySummaryPath) : null;
const baselineVerifiedMemberYears = previousSummary?.baseline_verified_member_year_records ?? coverage.counts.known_verified_member_year_records;

const people = [...staged, ...discoveries];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const person = (name) => {
  const found = byName.get(name);
  if (!found) throw new Error(`Missing source-backed identity/candidate for ${name}`);
  return found;
};

const fukuokaStarters = ['入山杏奈','川栄李奈','菊地あやか','篠田麻里子','高橋朱里','田野優花','松井咲子','渡辺麻友','横山由依','板野友美','大島優子','永尾まりや','柏木由紀','加藤玲奈','島崎遥香','藤江れいな'];
if (new Set(fukuokaStarters).size !== 16) throw new Error('H120 Fukuoka schedule must list 16 unique members');
for (const name of ['大島優子','松井珠理奈', ...fukuokaStarters]) person(name);

const sourceRows = [
  { id:'AKB15-S673', title:'シネマトゥデイ：じゃんけん大会直前に「UZA」初披露、ダブルセンター発表', url:'https://www.cinematoday.jp/news/N0045915', published_at:'2012-09-18T18:31:00+09:00', source_level:'B_contemporary_entertainment_news_performance_report_directly_opened', observed_via:'直接開啟當日報道，寫明日本武道館じゃんけん大会開始前先披露28th單曲「UZA」，大島優子與松井珠理奈擔任double center；「最高難度」是同期報道引用宣傳描述，不當客觀量表。', claims:['AKB15-C667'] },
  { id:'AKB15-S674', title:'AKB48官方：UZA劇場盤申購抽選與2013年大握手會時段', url:'https://www.akb48.co.jp/news/detailpage/8250', published_at:'2012-09-24', source_level:'A_official_purchase_and_event_notice_directly_opened', observed_via:'直接開啟AKB48官方公告。劇場盤1000日圓含一張發售紀念大握手會參加券及隨機成員生寫真；列幕張三日日期、全48企劃多期成員、每片指定一位成員與部次、本人照合、抽選申購與時間表。它不提供個人中選率或玩家實際可買數量。', claims:['AKB15-C668','AKB15-C669'] },
  { id:'AKB15-S675', title:'KING RECORDS：UZA Type-A產品規格、曲目與Dance ver. DVD', url:'https://www.kingrecords.co.jp/cs/g/gKIZM-173/', published_at:'2012-10-31', source_level:'A_label_catalogue_product_listing_directly_opened', observed_via:'直接開啟KING RECORDS產品頁；確認Type-A發售日、價格、UZA Dance ver. MV、Under Girls歌曲及新Team A歌曲「孤独な星空」。只以Type-A的官方列項作例，其他版本另按其頁面查證。', claims:['AKB15-C670'] },
  { id:'AKB15-S676', title:'AKB48官方Cafe & Shop：UZA發售日版本曲目與封入特典', url:'https://www.akb48.co.jp/news/detail.php?id=8671', published_at:'2012-10-31', source_level:'A_official_cafe_shop_release_day_post_directly_opened', observed_via:'直接開啟官方Cafe & Shop發售日文章，列Type-A/K/B的新Team各曲、舞蹈版本DVD與初回限定盤握手券／Request Hour投票券、通常盤隨機生寫真。舞蹈「史上最高難度」以店舖宣傳句引用，不外推為測量結論。', claims:['AKB15-C670'] },
  { id:'AKB15-S677', title:'AKB48官方：UZA劇場盤登錄不備份售規則', url:'https://www.akb48.co.jp/news/detailpage/8512', published_at:'2012-10-18', source_level:'A_official_reissue_and_payment_terms_directly_opened', observed_via:'直接開啟官方公告。列登錄不備分再販窗口、每次每成員最多5片／最多10名、可重複申請、當選後僅代引、不得變更收件地點及不接受個人取消；只描述特定再販，不代表全部普通申購規則。', claims:['AKB15-C671'] },
  { id:'AKB15-S678', title:'AKB48官方索引：UZA劇場盤握手券時間標記錯誤致歉', url:'https://www.akb48.co.jp/news/detailpage/8674', published_at:'2012-10-31', source_level:'A_official_archive_search_index_only_direct_page_unavailable', observed_via:'官方站搜尋索引列出公告標題及摘要，指出握手券時間標記有一處錯誤並致歉；本次直接開頁只回傳Internal Error，故不記錄哪一部、正確時間或補救方式，不納入可玩事件條件。', claims:['AKB15-C672'] },
  { id:'AKB15-S679', title:'AKB48官方：UZA全國握手會關東場日期、券別與參加限制', url:'https://www.akb48.co.jp/news/detail.php?c2=25&id=9702', published_at:'2013-02-06', source_level:'A_official_regional_event_schedule_directly_opened', observed_via:'直接開啟2013-02-06官方通知；記2月9/10埼玉超級アリーナ場次、參加券①／②對應、指定時段、場內握手券不得現場買、按一人一次引換與分閘名單。這是事前安排與規則，不作實際出席名冊。', claims:['AKB15-C673'] },
  { id:'AKB15-S680', title:'AKB48官方：UZA九州場福岡握手會時段、16人名單與mini FM', url:'https://www.akb48.co.jp/news/detailpage/9721', published_at:'2013-02-06', source_level:'A_official_regional_event_schedule_directly_opened', observed_via:'直接開啟官方2月11日九州場詳細通知；福岡マリンメッセ、①或②券可用、10:00換券、12:30開始、17:30結束，列16名預定參與成員及AKB放送部mini FM。官方同文禁止深夜／清晨排隊；現行頁是事前公告，不能證明最後如期或個別成員出席。', claims:['AKB15-C674'] },
  { id:'AKB15-S681', title:'日刊スポーツ：UZA首週Oricon榜與當時銷量口徑', url:'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20121106-1042968.html', published_at:'2012-11-06T07:19:00+09:00', source_level:'B_contemporary_chart_report_directly_opened', observed_via:'直接開啟同期日刊スポーツ報道，稱「UZA」初週112.9萬枚並連續第15作登上Oricon週榜首位；採該新聞對首週銷售的轉述口徑，與出貨、累計或個人購買分開。', claims:['AKB15-C675'] },
];

for (const row of sourceRows) addExact(sources, {
  ...row,
  publication_date_status:'Displayed event/publication date retained at the precision provided by the original source.',
  retrieved_at:'2026-10-27',
  content_sensitivity:'Public historical release, purchase/event rules, scheduled lineup or attributed public performance fact; no private relationship inferred.',
}, 'source');

const claimRows = [
  { id:'AKB15-C667', claim:'2012-09-18於日本武道館じゃんけん大会開始前，AKB48首次現場披露28th單曲「UZA」；同期報道記大島優子與松井珠理奈為double center。這是公開舞台安排及媒體報道，不代表玩家在場或中心位由猜拳結果決定。', source_ids:['AKB15-S673'], event_date:'2012-09-18', known_since:'2012-09-18', verification_status:'same-day report directly opened; performance preview and two named centers identified', scope:'Player may encounter it in person if separately eligible, read the next-day report, notice the two centers later, or skip the release.' },
  { id:'AKB15-C668', claim:'AKB48官方公告列UZA劇場盤1000日圓，附一張發售紀念大握手會參加券及一張隨機成員生寫真；三場預定於2013-02-02、02-03及03-10在幕張メッセ，並稱AKB1–14期、SKE1–5期、NMB1–3期、HKT1–2期成員參加。這是當時的商品與排期規則，非中選、購買或赴日證據。', source_ids:['AKB15-S674'], event_date:'2012-09-24/2013-03-10', known_since:'2012-09-24', verification_status:'official purchase notice directly opened; product price, bonus and three announced dates recorded', scope:'Allow one affordable or no-purchase path; do not model random photo as investment or private member affection.' },
  { id:'AKB15-C669', claim:'UZA劇場盤申購以抽選方式辦理，申請開始數小時網站預期繁忙；每片先指定一位成員及一個部次，官方列七個受付輪次與不同時間部，參加時會做本人照合。公告沒有提供每位成員中選率、玩家的抽選結果或所有日期最終名單。', source_ids:['AKB15-S674'], event_date:'2012-09-24/2012-11-01', known_since:'2012-09-24', verification_status:'official notice directly opened; application friction, per-disc designation, event-part hours and identity check explicit; odds remain unknown', scope:'Job shifts, school, transport, family care and identity documents can shape which part is feasible; no one must apply.' },
  { id:'AKB15-C670', claim:'UZA於2012-10-31發售。KING RECORDS Type-A列UZA、Under Girls的「次のSeason」、新Team A歌曲「孤独な星空」及UZA Dance ver. DVD；官方發售日文章列Type-A/K/B各有新Team歌曲，並列初回盤全國握手券與Request Hour 2013投票券、通常盤隨機生寫真。宣傳所稱「史上最高難度」只作原文宣傳框架，不是客觀技能評級。', source_ids:['AKB15-S675','AKB15-S676'], event_date:'2012-10-31', known_since:'2012-10-31', verification_status:'label catalogue and official release-day post opened; tracks and bonus types attributed to format', scope:'A new fan can pick one type for a coupling song, watch accessible media, wait for a later replay, or skip buying; no collection completion required.' },
  { id:'AKB15-C671', claim:'2012-10-18官方對登錄不備分再販訂出特定限制：10月19至22日申請，每次最多選10名成員且每名最多5片，可重複申請；只可代引、當選後不能改收件地址，也不接受個人取消。這只適用於不備分再販，不能套用成一般抽選的必然規則。', source_ids:['AKB15-S677'], event_date:'2012-10-18/2012-10-22', known_since:'2012-10-18', verification_status:'official notice directly opened; limited resale terms retained with scope', scope:'A player with uncertain work address, changing income or school schedule may decline this resale without losing a later group-media path.' },
  { id:'AKB15-C672', claim:'官方新聞索引在2012-10-31列出「UZA」劇場盤握手券時間標記錯誤致歉公告；原頁本次無法直接開啟，故具體錯誤部次、正確時間及處理方式均未知。只能保留為索引可見、待重新取得全文的消息，不作可玩時刻表。', source_ids:['AKB15-S678'], event_date:'2012-10-31', known_since:'2012-10-31', verification_status:'official archive search-index title and snippet only; current direct page returned Internal Error; exact correction not verified', scope:'Do not invent the affected time or make the player lose a shift because of an unknown error.' },
  { id:'AKB15-C673', claim:'AKB官方2013-02-06關東場公告列2月9、10日埼玉超級アリーナ全國握手會；特定場次只收指定封入券①或②，頁面說活動當日不售含入場券CD，並有預定開始與整理券時段及入場規則。這條路與劇場盤「事先選一位成員／部次」不同，不保證玩家地點、票券類型或入場。', source_ids:['AKB15-S679'], event_date:'2013-02-09/2013-02-10', known_since:'2013-02-06', verification_status:'official pre-event schedule and ticket distinction directly opened; no actual player event outcome', scope:'Use city distance, paid leave and ticket type as separate conditions; no overnight queue or venue-day purchase shortcut.' },
  { id:'AKB15-C674', claim:'AKB官方事前通知列2013-02-11九州場於福岡マリンメッセ舉行，活動券①或②均可，10時換券、12時30分開始、17時30分結束，公布16名預定成員並提供現場mini FM收聽資訊。通知亦明確禁止前夜／清晨排隊。這是排程，不證明活動最後完成、16人悉數出演或玩家抵達。', source_ids:['AKB15-S680'], event_date:'2013-02-11', known_since:'2013-02-06', verification_status:'official scheduled event, 16-name roster, on-site mini-FM and access instructions directly opened; individual attendance not established', scope:'A Kyushu resident has a nearer planned route than Makuhari; work shift, school, transport, family permission and ticket possession still decide feasibility.' },
  { id:'AKB15-C675', claim:'日刊スポーツ2012-11-06轉述Oricon週榜資料稱「UZA」首週112.9萬枚、連續第15作登上週榜首位。這個同期首週銷售口徑是團體商業背景，不是出貨量、累計量、每名粉絲購買量或全民都聽過的證明。', source_ids:['AKB15-S681'], event_date:'2012-11-05/2012-11-06', known_since:'2012-11-06', verification_status:'contemporary newspaper report directly opened; first-week chart wording and figure attributed to its report', scope:'Can prompt a workplace or school conversation in the fictional story, but no character is required to know, buy or like the single.' },
];
for (const row of claimRows) addExact(claims, { date_precision:'Use source date precision; distinguish scheduled event, publication, application and chart reporting dates.', ...row }, 'claim');

const revealId='akb-2012-uza-first-live-performance-and-double-center';
const theaterId='akb-2012-uza-theater-edition-lottery-and-handshake-calendar';
const releaseId='akb-2012-uza-release-formats-and-new-team-couplings';
const resaleId='akb-2012-uza-registration-error-resale-rules';
const correctionId='akb-2012-uza-ticket-time-notation-correction-index-only';
const kantoId='akb-2013-uza-kanto-national-handshake-ticket-routes';
const fukuokaId='akb-2013-uza-fukuoka-event-schedule-and-roster';
const chartId='akb-2012-uza-first-week-oricon-result-as-reported';
const eventRows = [
  { id:revealId, generation:null, group_relation:'AKB48 28th single promotion within the 29th single janken tournament', member_ids:[person('大島優子').id,person('松井珠理奈').id], member_names_ja:['大島優子','松井珠理奈'], event_date:'2012-09-18', known_since:'2012-09-18', kind:'UZA_first_live_preview_and_double_center_announcement', source_ids:['AKB15-S673'], claim_ids:['AKB15-C667'], verification_status:'Same-day report says single was performed before the tournament began and names both centers; does not state that the janken result selected them.', actual_attendance:'An audience was present at the tournament event; the source does not establish this player’s eligibility, ticket, attendance or view.', playability:'research_only; event history is not connected to runtime, save state or replay', scope_note:'A fan can encounter the first stage live, through a report, or later through a recording. Keep the song preview separate from the janken competition result.', related_event_ids:['akb-2012-29th-janken-budokan-results-and-selection'] },
  { id:theaterId, generation:null, group_relation:'UZA theater-edition lottery-purchase and individual handshake plan', member_ids:[], member_names_ja:[], event_date:'2012-09-24/2013-03-10', known_since:'2012-09-24', kind:'theater_edition_lottery_purchase_and_future_handshake_dates_announced', source_ids:['AKB15-S674'], claim_ids:['AKB15-C668','AKB15-C669'], verification_status:'Official notice specifies product price, random bonus, designated member/part, seven planned application rounds and three Makuhari dates; personal win rates and outcomes unavailable.', actual_attendance:'The source supplies planned dates, eligibility group scope and identity verification, not actual attendance or player results.', playability:'research_only; purchase and player-choice rules are not connected to runtime', scope_note:'A future event ticket is attached to the selected disc, but money, schedule, location, identity check and lottery outcome are separate gates. A no-purchase path remains valid.', related_event_ids:[releaseId] },
  { id:releaseId, generation:null, group_relation:'AKB48 28th single and new-team coupling-song release', member_ids:[], member_names_ja:[], event_date:'2012-10-31', known_since:'2012-10-31', kind:'UZA_release_with_format_specific_DVD_bonuses_and_new_team_songs', source_ids:['AKB15-S675','AKB15-S676'], claim_ids:['AKB15-C670'], verification_status:'Label catalogue and official shop release-day notice distinguish Type-A/K/B couplings and include Dance ver; promotional difficulty claims remain attributed.', actual_attendance:'Retail and broadcast reach do not prove any player purchase or exposure.', playability:'research_only; no runtime or purchase system integration', scope_note:'The choice is between song/coupling interests within a budget and schedule, not a completion contest. A fan can follow one new team or none.', related_event_ids:[revealId,'akb-2012-new-team-system-effective-date'] },
  { id:resaleId, generation:null, group_relation:'Limited UZA theater-edition resale after registration defects', member_ids:[], member_names_ja:[], event_date:'2012-10-18/2012-10-22', known_since:'2012-10-18', kind:'limited_registration_defect_resale_with_specific_payment_and_address_terms', source_ids:['AKB15-S677'], claim_ids:['AKB15-C671'], verification_status:'Official terms apply only to the registration-defect resale window and retain its stated limits.', actual_attendance:'No purchase or event attendance outcome can be inferred from a re-sale notice.', playability:'research_only; no runtime or purchase system integration', scope_note:'Offer a clear opt-out where the buyer cannot guarantee delivery address, payment or future date; do not present a resale rush as necessary loyalty.', related_event_ids:[theaterId] },
  { id:correctionId, generation:null, group_relation:'UZA theater-edition handshake ticket administration', member_ids:[], member_names_ja:[], event_date:'2012-10-31', known_since:'2012-10-31', kind:'official_indexed_apology_for_handshake_ticket_time_notation_error', source_ids:['AKB15-S678'], claim_ids:['AKB15-C672'], verification_status:'Official index title/snippet is discoverable, but the full legacy page was unavailable in current retrieval. Exact affected time remains unknown.', actual_attendance:'No correction effect on a named member or player is established.', playability:'research_only; provisional search-index evidence, not an implemented event rule', scope_note:'Keep the clue in the research gap list; do not make an unknown correction a fail state.', related_event_ids:[theaterId] },
  { id:kantoId, generation:null, group_relation:'UZA national handshake regional event route; Saitama Super Arena', member_ids:[], member_names_ja:[], event_date:'2013-02-09/2013-02-10', known_since:'2013-02-06', kind:'regional_national_handshake_event_scheduled_with_ticket_type_gates', source_ids:['AKB15-S679'], claim_ids:['AKB15-C673'], verification_status:'Official event announcement confirms the schedule, regional venue, relevant ticket types, and no venue-day ticketed CD sales; not final personal attendance evidence.', actual_attendance:'The page is a prior announcement; completed show and player attendance not independently established by this batch.', playability:'research_only; schedule and ticket conditions are not connected to runtime', scope_note:'National-event tickets differ from individual theater-edition slots. Travel, time off and which insert ticket is valid are independent constraints.', related_event_ids:[releaseId] },
  { id:fukuokaId, generation:null, group_relation:'UZA national handshake Kyushu route; Marine Messe Fukuoka', member_ids:fukuokaStarters.map((name)=>person(name).id), member_names_ja:fukuokaStarters, event_date:'2013-02-11', known_since:'2013-02-06', kind:'Fukuoka_regional_event_and_named_starting_roster_scheduled', source_ids:['AKB15-S680'], claim_ids:['AKB15-C674'], verification_status:'Official notice lists a 16-member planned roster, one-day timetable and local mini-FM; this batch does not verify completed individual attendance.', actual_attendance:'Scheduled only in this evidence set; no claim that all listed members finally appeared or the player attended.', playability:'research_only; schedule and access conditions are not connected to runtime', scope_note:'A nearer Kyushu venue may reduce distance for some lives, but work, family, school, transport and ticket type still matter. No overnight waiting.', related_event_ids:[kantoId] },
  { id:chartId, generation:null, group_relation:'AKB48 28th single commercial chart report', member_ids:[], member_names_ja:[], event_date:'2012-11-05/2012-11-06', known_since:'2012-11-06', kind:'first_week_sales_and_Oricon_weekly_rank_reported', source_ids:['AKB15-S681'], claim_ids:['AKB15-C675'], verification_status:'One contemporary newspaper report attributes the first-week sales and streak to Oricon weekly results; no causal link to any player purchase.', actual_attendance:'Not applicable; chart publication does not establish audience exposure.', playability:'research_only; commercial context only', scope_note:'A reported milestone can start a classroom/work conversation, but do not treat the figure as every fan’s contribution or a universal listening habit.', related_event_ids:[releaseId] },
];
for (const row of eventRows) addExact(events, row, 'group event');

function recordDatePresence(personRecord, date, sourceIds, description) {
  const year = Number(date.slice(0,4));
  personRecord.membership_years_verified = [...new Set([...(personRecord.membership_years_verified ?? []), year])].sort((a,b)=>a-b);
  personRecord.source_ids = appendUnique(personRecord.source_ids, sourceIds);
  personRecord.membership_intervals_verified ??= [];
  if (!personRecord.membership_intervals_verified.some((row) => row.activity_presence_at === date && sourceIds.some((id) => row.source_ids?.includes(id)))) {
    personRecord.membership_intervals_verified.push({ valid_from:null, valid_to:null, activity_presence_at:date, interval_type:description, source_ids:sourceIds, verification_status:'verified_contemporary_named_completed_public_performance_on_one_date_only; formal accession and continuous membership not inferred', scope:'The named performance supports this date only and does not establish a formal join date or continuous membership.' });
  }
  if (personRecord.cohort_memberships?.length === 1) {
    const path = personRecord.cohort_memberships[0];
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), year])].sort((a,b)=>a-b);
    path.source_ids = appendUnique(path.source_ids, sourceIds);
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((row) => row.activity_presence_at === date && sourceIds.some((id) => row.source_ids?.includes(id)))) path.membership_intervals_verified.push({ valid_from:null, valid_to:null, activity_presence_at:date, interval_type:description, source_ids:sourceIds, verification_status:'verified_contemporary_named_completed_public_performance_on_one_date_only; formal accession and continuous membership not inferred', scope:'The named performance supports this date only and does not establish a formal join date or continuous membership.' });
  }
}
recordDatePresence(person('大島優子'),'2012-09-18',['AKB15-S673'],'named performer and double center at the UZA first live preview');
recordDatePresence(person('松井珠理奈'),'2012-09-18',['AKB15-S673'],'named performer and double center at the UZA first live preview');

const memberRows=[];
function addMemberTopic(personRecord,eventId,date,sourceIds,claimIds,topicGroup,role,note,{counted=true,knownSince=null}={}) {
  const event=events.find((row)=>row.id===eventId);
  const cohort=personRecord.cohort??personRecord.cohort_labels?.[0]??'unknown';
  const numeric=Number(String(cohort).match(/\d+(?:\.\d+)?/)?.[0]??0);
  const row={
    id:`akb15-member-h120-${topicGroup}-${personRecord.id.split(':').at(-1)}`,
    generation:numeric,
    cohort,
    member_id:personRecord.id,
    member_name_ja:personRecord.name_ja,
    event_date:date,
    announcement_date:event?.known_since??date,
    known_since:knownSince??event?.known_since??date,
    kind:event?.kind??'verified_public_release_or_scheduled_group_event',
    topic_group:topicGroup,
    related_event_id:eventId,
    related_event_ids:[eventId,...(event?.related_event_ids??[])],
    source_ids:sourceIds,
    claim_ids:claimIds,
    verification_status:counted?'verified_source_named_shared_release_or_performance_topic; no private reaction inferred':'officially_announced_future_event_roster_only; individual completed attendance not verified; not counted as completed member-year activity',
    content_sensitivity:'public_member_work_and_group_activity; no private motive or player relationship inferred',
    member_year_counted:counted,
    research_target_tier:(personRecord.research_priority_groups??[]).includes('historical_kami8')?'historical_kami8_8_topics':numeric>=1&&numeric<=7?'generation_1_to_7_5_topics':'other_generations_2_topics',
    participation_role:role,
    playability:'research_only; this sourced topic is not an implemented player encounter',
    date_precision:counted?'Contemporary source names a completed public performance on this date.':'Official advance schedule names a planned participant; completion is not verified.',
    scope_note:note,
  };
  addExact(memberEvents,row,'member event');
  memberRows.push(row);
}
for (const name of ['大島優子','松井珠理奈']) addMemberTopic(person(name),revealId,'2012-09-18',['AKB15-S673'],['AKB15-C667'],'akb_2012_uza_first_live_double_center_shared_topic','one of the two named double centers at the first live preview','This is a shared public performance role, not evidence of a private fan interaction or that janken selected the center.');
for (const name of fukuokaStarters) addMemberTopic(person(name),fukuokaId,'2013-02-11',['AKB15-S680'],['AKB15-C674'],'akb_2013_uza_fukuoka_event_scheduled_roster_candidate','named in the official advance Fukuoka event roster','Schedule-only member topic: retain the announced date and roster, but do not infer individual attendance or a completed event.',{counted:false,knownSince:'2013-02-06'});

const report = `# 2012–2013：「UZA」首演、抽選握手與地方活動路線\n\n更新：2026-10-27。H120研究批次。把首演、單曲格式、劇場盤抽選、全國握手券和地方場次拆成不同通路；所有玩家遭遇仍為research-only，未接runtime／存檔／replay。\n\n## 一首歌如何穿過不同人的生活日程\n\n- **先在猜拳大會前聽到新歌**：2012年9月18日，日本武道館じゃんけん大会開始前披露「UZA」，同期報道確認大島優子與松井珠理奈雙Center。這是比賽開始前的另一段舞台，不是由猜拳結果選出Center。住在東京附近、剛入坑的中學生可以只是隔天讀報；遠方玩家可能更遲才看見表演回顧；有比賽門票也不等於每個人看過同一場面。\n- **10月31日發售，不同版本有不同接觸方式**：KING RECORDS Type-A列「UZA」「次のSeason」「孤独な星空（新Team A）」及DVD的Dance ver.；官方發售日文章列Type-A/K/B各自的新Team歌曲及初回盤、通常盤不同特典。可設計成「只選最想聽的版本」、「等電視／朋友談起」、「先不買」；宣傳的「史上最高難度」保留為當年宣傳用語，不用來評價玩家舞技。\n- **劇場盤是預先規劃的抽選與時段**：官方把一片1000日圓的劇場盤連到一位指定成員、一個部次、隨機生寫真及握手券；幕張三日排在2013年2月2、3日及3月10日。申購有七輪、網站剛開時可能繁忙；不同部次落在早上至晚上，另有本人照合。戲中可讓早班員工只考慮下午部、學生先問家人、遠方海外玩家估算路程，或不購買也保留追歌的路徑。沒有來源可給中選率，故不把任何人的申請寫成必定中選。\n- **售後再販規則只限一種例外**：10月的登錄不備分再販有每次每成員5片／最多10名、代引與地址限制；這不是一般抽選通則。官方索引同時顯示握手券時間標記曾有錯誤公告，但全文現時無法直接讀取，錯誤涉及哪個部次、正確時間及補救都留白，不可作為玩家必然錯過的陷阱。\n- **全國握手會和劇場盤是兩種入場路**：2013年2月關東場以初回限定盤附券①／②分場，官方說當天不賣附券CD；2月11日福岡場公告列16名預定成員、券①或②可用、10時換券、12:30開始、17:30結束，並可在現場收聽mini FM。這是活動前排期，未證明16人最終都出席。公告禁止前夜或清晨排隊；故事中的玩家可以安排合法日間到場、上班不請假、由附近城鎮搭車，或把預算留給家用。福岡較近不代表全九州都方便，關東居民和海外玩家的距離也不同。\n- **首週榜單是社會對話素材，不是玩家責任**：日刊スポーツ11月6日報道轉述「UZA」首週112.9萬枚、連續第15作週榜首位。這可在公司休息室或同學間成為對話開頭，也可以完全沒人提起；首週銷量不等於出貨、累計、個人購買或全民收聽。\n\n## 可供後續遊戲寫作的分支\n\n1. **先聽再決定**：從猜拳大會前的首演新聞或MV片段認識歌；喜歡舞蹈、只留意雙Center、注意新Team coupling、覺得不合口味都可成立。\n2. **一次抽選或暫不抽**：收入足夠且能配合班表時，挑一位成員與時段；資源不足時可不參加，之後仍能在電視／朋友談話／工作場合重新接觸。抽選失敗不能鎖死推し，也不降低所謂忠誠。\n3. **地區與工作版本**：居住九州者可看到福岡場公告，但可能輪班；東京附近的學生未必有當日券；海外玩家會面對遠距和活動規則，不能把握手券當跨境入場保證。每一條都保留延期、略過、改追歌曲或下一次回來的出口。\n4. **回響**：若玩家後來真的買了Type-A並看Dance ver.，可在回顧裡記成「先被編舞吸引」；若只在2013年福岡公告前才注意到「UZA」，就是延後入坑；若沒有買也沒有到場，仍可記住同事／同學提過首週榜單。稱號應由玩家實際經歷形成，不用花費或熬夜計分。\n\n## 成員與證據界線\n\n新增9個來源、9項主張、8個團體事件及18筆具名成員題材：大島優子、松井珠理奈各有一筆2012年首演雙Center題材；福岡官方預告列出的16人各有一筆2013年scheduled-only候選，不計作已完成在籍活動。未把參與對象表推成個人到場，不新增入退團區間。官方「握手券時間標記錯誤」只存索引標題，全文與具體修正未核；其餘活動均按官方公告、唱片公司產品頁或同期報道所給日期分層。首週數字保持同期報道的Oricon首週銷售口徑。玩家故事是創作例子，不宣稱每個地區、學校、家庭或粉絲都如此。\n\n## 來源\n\n- [同期報道：9月18日UZA初披露與雙Center](https://www.cinematoday.jp/news/N0045915)\n- [官方劇場盤抽選與握手日程](https://www.akb48.co.jp/news/detailpage/8250)\n- [KING RECORDS Type-A產品頁](https://www.kingrecords.co.jp/cs/g/gKIZM-173/)\n- [官方Cafe & Shop發售日曲目與特典](https://www.akb48.co.jp/news/detail.php?id=8671)\n- [官方登錄不備分再販規則](https://www.akb48.co.jp/news/detailpage/8512)\n- [官方時間標記錯誤公告索引](https://www.akb48.co.jp/news/detailpage/8674)\n- [官方關東全國握手會規則](https://www.akb48.co.jp/news/detail.php?c2=25&id=9702)\n- [官方九州／福岡場公告](https://www.akb48.co.jp/news/detailpage/9721)\n- [日刊スポーツ同期首週榜報道](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20121106-1042968.html)\n`;
const reportPath='docs/research/akb-2012-uza-release-and-event-access-h120.md';
if (existsSync(resolve(root,reportPath))) {
  if (readFileSync(resolve(root,reportPath),'utf8')!==report) throw new Error('H120 report exists with different contents; inspect before changing');
} else writeFileSync(resolve(root,reportPath),report,'utf8');

const priorJanken=events.find((row)=>row.id==='akb-2012-29th-janken-budokan-results-and-selection');
if (!priorJanken) throw new Error('H120 must retain its connection to the H118 2012 janken event');
const h120={
  id:'H120',
  subject:'2012「UZA」首演與雙Center、劇場盤抽選握手、全國握手券及福岡地方活動路線',
  year_range:'2012-2013',
  claim_ids:claimRows.map((row)=>row.id),
  claim_source:`${dataRoot}/claims.json`,
  research_status:'Same-day reporting identifies the September UZA preview and two centers. Official product and ticket notices separate the theater-edition lottery, named-member/part selection, identity checks and future Makuhari dates from Type A/B/K national-handshake ticket routes. The February 2013 Fukuoka lineup is a schedule only. A time-notation correction survives only as an official search-index title because the old page is currently unavailable. A contemporary Nikkan report gives first-week sales as a reported Oricon metric.',
  runtime_status:'gap',
  runtime_verified:false,
  acceptance_contract:'Keep the janken pre-show UZA preview separate from tournament results; preserve the double-center names. Separate theater-edition lottery purchases and per-member time parts from national-handshake insert-ticket types. Preserve the distinction between planned regional roster and completed attendance; keep the Fukuoka 16-person lineup scheduled-only and uncounted. Do not invent individual draw odds, exact time-notation correction, event-day player access, sales contribution, purchase, private member response or continuous membership. All content remains research-only.',
  evidence:[
    ...claimRows.map((row)=>`${dataRoot}/claims.json#${row.id}`),
    ...sourceRows.map((row)=>`${dataRoot}/sources.json#${row.id}`),
    ...eventRows.map((row)=>`${dataRoot}/events.json#${row.id}`),
    ...memberRows.map((row)=>`${dataRoot}/member-events.json#${row.id}`),
    `${chronologyRoot}/staged-members.json`,
    `${dataRoot}/member-discoveries.json`,
    reportPath,
  ],
  partial_mechanism_verified:false,
  tested_engine:'growth-0.12.0',
  note:'Adds nine sources, nine claims, eight group events and 18 member-topic candidates: two source-named UZA double centers and 16 names in a future Fukuoka scheduled roster, which remain uncounted. No individual attendance, lottery odds or time correction detail is inferred. No runtime/save/replay change.',
};
addExact(matrix.rows,h120,'history matrix');
matrix.counts.rows=matrix.rows.length;
matrix.counts.checks=matrix.rows.filter((row)=>row.id!=='H19').length;
matrix.counts.gap=matrix.rows.filter((row)=>row.runtime_status==='gap').length;
matrix.counts.partial_mechanism=matrix.rows.filter((row)=>row.runtime_status==='partial_mechanism').length;
matrix.counts.reference_study_only=matrix.rows.filter((row)=>['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts=matrix.rows.filter((row)=>row.runtime_status==='full'&&row.runtime_verified===true).length;

const summary={
  batch:'H120',
  sources_added:sourceRows.length,
  claims_added:claimRows.length,
  group_events_added:eventRows.length,
  member_topic_rows_added:memberRows.length,
  completed_center_presence_rows_added:2,
  scheduled_only_fukuoka_rows:16,
  baseline_verified_member_year_records:baselineVerifiedMemberYears,
  new_member_years_added:null,
  new_member_year_names:[],
};
for(const [path,value] of [
  [`${dataRoot}/sources.json`,sources],
  [`${dataRoot}/claims.json`,claims],
  [`${dataRoot}/events.json`,events],
  [`${dataRoot}/member-events.json`,memberEvents],
  [`${dataRoot}/member-discoveries.json`,discoveries],
  [`${chronologyRoot}/staged-members.json`,staged],
  ['config/qa/history-interaction-matrix.json',matrix],
  [applySummaryPath,summary],
]) write(path,value);
console.log(JSON.stringify({batch:'H120',sources_added:sourceRows.length,claims_added:claimRows.length,group_events_added:eventRows.length,member_topic_rows_added:memberRows.length,center_topics:2,fukuoka_scheduled_only:16,baseline_verified_member_year_records:baselineVerifiedMemberYears,new_member_years_added:'computed after coverage rebuild'}));
