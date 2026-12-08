import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const newSources = [
  {
    id: 'AKB15-S759',
    title: 'AKB48官方Blog：持票粉絲「絆隊」選拔公告',
    url: 'https://ameblo.jp/akihabara48/entry-10359940296.html',
    published_at: '2009-10-08T04:02:19+09:00',
    publication_date_status: 'Search-indexed page metadata displays 2009-10-08 04:02:19 JST; the directly opened article body itself does not show its timestamp.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_group_blog_directly_opened_with_indexed_publication_timestamp',
    observed_via: 'Directly opened the official AKB48 blog. It invites ticket holders who wish to join the October 10 event’s Kizunatai; applicants are told to gather at Makuhari Event Hall east entrance from 10:00 to 11:00, wear sports-capable clothing, and expect a simple tryout whose content would be announced that day, involving light exercise and luck. It states that the Kizunatai formation would gather 16 fans, remain on the arena competition floor throughout, and could not leave or move to the second-floor area; if applications were numerous, a lottery might be used before the tryout. The article states filming for a program may occur. It does not explicitly clarify whether the stated 16-person formation repeats for every team, nor establish applicant count, selection odds, accessibility accommodations, actual final roster, ticket price, or any player’s eligibility beyond holding the event ticket.',
    content_sensitivity: 'public_fan_participation_conditions; no individual applicant or fan identity recorded',
    claims: ['AKB15-C751'],
  },
  {
    id: 'AKB15-S760',
    title: 'スポニチ：2009年チーム対抗大運動会與觀眾規模報道',
    url: 'https://www.sponichi.co.jp/entertainment/news/2009/10/11/kiji/K20091011Z00000020.html',
    published_at: '2009-10-11T07:08:00+09:00',
    publication_date_status: 'The article displays its publication date/time and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_national_sports_newspaper_report_directly_opened',
    observed_via: 'Directly opened the October 11 Sponichi report about the completed October 10 event. It describes the event as a Weekly AKB project and the last event for the then-current teams after the summer shuffle announcement; reports around 4,500 fans, five hours, team-signed T-shirts for ticket purchasers, Team K winning, and the winner performing 「転がる石になれ」. It says a two-week Weekly AKB broadcast was planned while its air dates were still undecided. Attendance is the outlet’s estimate; the report is not a full cast list or evidence every ticket-holder personally received or kept the gift.',
    content_sensitivity: 'public_group_event_and_reported_crowd_estimate; no health detail retained',
    claims: ['AKB15-C752'],
  },
  {
    id: 'AKB15-S761',
    title: 'AKB48官方新聞：團隊大運動會DVD的網上及劇場銷售安排',
    url: 'https://www.akb48.co.jp/news/detail.php?id=5935',
    published_at: '2009-12-25',
    publication_date_status: 'The official news page displays December 25, 2009; directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_product_and_sales_notice_directly_opened',
    observed_via: 'Directly opened the official AKB48 news page. It says web/mobile sales open on December 25 and AKB48 Theater sales are to start December 26 at 10:00; the special box is 15,800 yen tax-inclusive with three discs/281 minutes, five random photos and a 128-page booklet, while the DVD-only version is 13,800 yen tax-inclusive with the same three-disc content and photos but no booklet. It describes competition segments and backstage/team material. This is an announced sales route, not proof of inventory in every region, individual purchase, later streaming access, or what any player watched.',
    content_sensitivity: 'public_product_price_and_sales_window; consumer access remains unverified',
    claims: ['AKB15-C753'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C751',
    claim: 'AKB48官方Blog於2009-10-08為10月10日幕張「チーム対抗大運動会 ～絆よ 永遠に～」招募絆隊。參加者須持該活動門票，10:00–11:00到東入口報到，穿可運動服裝，接受當日才公布的簡單運動與運氣選拔；官方公告描述絆隊以16人編成，但未明言這個人數是否每隊各設一組，報名眾多時選拔前可能加抽選。入選者整場留在競技場，不能外出或移至二樓。申請人數、中選率、抽選實施、無障礙安排、最終名單和玩家資格細則未知；這是活動計畫，不代表任何玩家入選或到場。',
    source_ids: ['AKB15-S759'],
    event_date: '2009-10-10',
    known_since: '2009-10-08',
    date_precision: 'The official blog body identifies October 10 but not its publication timestamp; 2009-10-08 04:02 JST comes from indexed page metadata.',
    verification_status: 'official_fan_participation_rules_directly_opened; applicant numbers and outcomes unknown',
    scope: 'Use ticket possession, early arrival, work/school/family schedule, physical choice and stay-on-floor condition as separate optional gates. Do not infer whether the 16-person formation repeats per team, or invent selection odds, health eligibility rules, a full applicant roster or a player outcome.',
  },
  {
    id: 'AKB15-C752',
    claim: 'スポニチ於2009-10-11報道前一日幕張運動會已舉行，稱其為「週刊AKB」企劃及當時新舊隊制交替前的最後活動；報道估計約4,500名粉絲、活動歷時約5小時，並稱門票購買者獲應援隊全員簽名T-shirt、Team K奪冠及演唱「転がる石になれ」。兩週「週刊AKB」播放當時仍未公布日期；人數與贈品均只按該報歸因，不代表官方核數、每人實收或實際播出記錄。',
    source_ids: ['AKB15-S760'],
    event_date: '2009-10-10',
    known_since: '2009-10-11',
    date_precision: 'The newspaper was published October 11 and reports the October 10 event; attendance remains an attributed approximation.',
    verification_status: 'contemporary_report_of_completed_event_with_attributed_crowd_estimate_and_future_broadcast_notice',
    scope: 'Keep completed event, reported audience estimate, planned broadcast, and player participation as separate facts.',
  },
  {
    id: 'AKB15-C753',
    claim: 'AKB48官方於2009-12-25公布運動會DVD的網上／手機銷售即日開放，劇場銷售預定12月26日10:00開始；DVD單品含稅13,800円，特別版含稅15,800円，兩者均為3枚、281分鐘並附5張隨機生寫真，特別版另有128頁寫真冊。官方說明列出絆隊選拔、競賽、優勝曲和幕後素材。這是銷售安排及產品規格，不證明地區供貨、個人購買、贈品選擇或後來觀看。',
    source_ids: ['AKB15-S761'],
    event_date: '2009-12-25',
    known_since: '2009-12-25',
    date_precision: 'Official notice is dated December 25 and gives a prospective December 26 theater sales opening.',
    verification_status: 'official_product_notice_directly_opened; announced access windows not individual availability',
    scope: 'Model the DVD as optional delayed access with price/budget and actual availability gates. Do not require purchase or imply an official free stream.',
  },
];

const newEvents = [
  {
    id: 'akb-2009-kizunatai-ticketed-fan-tryout-2009-10-10',
    generation: null,
    group_relation: 'AKB48「チーム対抗大運動会 ～絆よ 永遠に～」開放持票粉絲申請各隊絆隊名額；公告使用主辦方「粉絲代表」描述。',
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-10-10',
    known_since: '2009-10-08',
    kind: 'announced_ticket_holder_only_fan_tryout_with_lottery_contingency',
    source_ids: ['AKB15-S759'],
    claim_ids: ['AKB15-C751'],
    verification_status: 'Official recruitment and conditions directly opened; actual applicant volume, tie-break lottery, final selection and selected participants are unknown in this record.',
    actual_attendance: 'This record describes the announced tryout route. It does not assert that a player reached the venue, applied, passed, or joined a team.',
    playability: 'research_only; event ticket, arrival by 11:00, clothing, work/school/transport and willingness to remain on the arena floor are separate conditions; no selection probability is modeled',
    scope_note: 'The official announcement describes a 16-person Kizunatai formation, says a simple exercise plus luck would be involved, and allows an additional lottery if applications were numerous. It does not explicitly state whether 16 is per team. The selection activities were to be announced on the day. Do not infer age, gender, health, fitness thresholds or accommodations from the notice.',
    related_event_ids: ['akb-2009-team-sports-festival-completed-2009-10-10'],
  },
  {
    id: 'akb-2009-team-sports-festival-completed-2009-10-10',
    generation: null,
    group_relation: 'AKB48三隊、絆隊參加的付費入場大運動會；Team K奪冠，為2010年新隊體制前的團體活動之一。',
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-10-10',
    known_since: '2009-10-11',
    kind: 'completed_fan_participation_team_sports_festival',
    source_ids: ['AKB15-S760'],
    claim_ids: ['AKB15-C752'],
    verification_status: 'Contemporary Sponichi report confirms the completed event and Team K result; audience count and gift account are attributed to that report.',
    actual_attendance: 'Sponichi reports about 4,500 fans and an approximately five-hour event, and says ticket purchasers received team-signed shirts. This is one outlet’s account, not audited attendance or proof of every purchaser’s receipt.',
    playability: 'research_only; a player might compete, spectate, support a team, miss the day, or later hear the result; no fan/member personal bond is inferred',
    scope_note: 'The report calls this the last event for then-current teams after the summer shuffle announcement. Keep that dated media framing separate from the future phased implementation of the new teams; no complete player, fan-team or member roster is established here.',
    related_event_ids: ['akb-2009-team-shuffle-announcement', 'akb-2009-kizunatai-ticketed-fan-tryout-2009-10-10', 'akb-2009-sports-festival-dvd-sales-window-2009-12-25'],
  },
  {
    id: 'akb-2009-sports-festival-dvd-sales-window-2009-12-25',
    generation: null,
    group_relation: 'AKB48官方開放「チーム対抗大運動会 ～絆よ 永遠に～」DVD網上／手機銷售，並預告次日劇場銷售。',
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-12-25',
    known_since: '2009-12-25',
    kind: 'official_dvd_sales_notice_and_later_viewing_route',
    source_ids: ['AKB15-S761'],
    claim_ids: ['AKB15-C753'],
    verification_status: 'Official notice and listed price/content were directly opened; regional inventory and individual purchase remain unknown.',
    actual_attendance: 'Not a live event. The official notice opens web/mobile sales on December 25 and schedules theater sales for December 26 at 10:00; the DVD-only option is 13,800 yen tax-included and the special box 15,800 yen. It does not prove a player purchased or watched the DVD.',
    playability: 'research_only; optional retrospective access depends on budget, location and actual availability; skip, borrow only if separately sourced, defer or never encounter remain valid',
    scope_note: 'Both editions list three discs/281 minutes and five random photos; the 128-page booklet is in the special box, not the 13,800-yen DVD-only version. Do not turn either price into a required spend or infer a guaranteed copy/selection.',
    related_event_ids: ['akb-2009-team-sports-festival-completed-2009-10-10'],
  },
];

const nextSources = upsert(sources, newSources);
const nextClaims = upsert(claims, newClaims);
const nextEvents = upsert(events, newEvents);
const nextMemberEvents = memberEvents;
const h132 = {
  id: 'H132',
  subject: '2009チーム対抗大運動会：持票ファンの選拔参加、現行チーム最後の舞台とDVD後看',
  year_range: '2009',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Official Kizunatai recruitment directly documents the ticket, early-arrival, tryout, possible lottery and stay-on-floor gates. Contemporary Sponichi reports the completed festival, Team K win, a roughly 4,500 crowd estimate, team-signed shirts and a then-undated two-week television plan. An official December notice lists DVD sales windows, format, price and random photos. Actual selection odds, complete member/fan rosters, broadcasts and individual access remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '分開10月8日官方招募、10月10日報到及比賽、10月11日媒體回顧、12月25–26日DVD銷售窗口。絆隊只向持票者開放，10–11時報到、運動服、簡單運動與運氣試選、官方描述16人編成但未說明是否每隊各一組，報名多時可能先抽選、入選後全程留在競技場；未核申請人數、中選率、最終名單、年齡／健康條件或無障礙安排。約4,500為スポニチ估算；簽名T-shirt是媒體報道的普遍發放說法，不推每人實收。五小時、Team K優勝及「転がる石になれ」為同期報道。兩週節目播出只作未定期預告；DVD單品13,800円、特別版15,800円皆非必需消費。生活腳本可呈現有票但不能早到、能觀賽而不參加、參加落選、入選後排班／家庭衝突、只看後來節目或DVD、不看／略過等合流路徑；全部research-only，未改runtime／存檔／replay。',
  evidence: [
    `${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`,
    'docs/research/akb-2009-kizunatai-sports-festival-h132.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Do not invent the applicant pool, tryout results, probability, final roster, ticket price, exact Weekly AKB broadcast dates or player participation.',
};
matrix.rows = upsert(matrix.rows, [h132]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, nextSources);
write(`${pack}/claims.json`, nextClaims);
write(`${pack}/events.json`, nextEvents);
write(`${pack}/member-events.json`, nextMemberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h132-apply-summary.json', {
  batch: 'H132',
  sources_added: newSources.length,
  claims_added: newClaims.length,
  group_events_added: newEvents.length,
  member_event_candidates_added: 0,
  counted_member_events_added: 0,
  new_verified_member_years: 0,
  totals: { sources: nextSources.length, claims: nextClaims.length, group_events: nextEvents.length, member_event_candidates: nextMemberEvents.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap },
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H132', sources_added: newSources.length, claims_added: newClaims.length, group_events_added: newEvents.length, member_event_candidates_added: 0, member_years_counted: 0, sources: nextSources.length, claims: nextClaims.length, group_events: nextEvents.length, member_event_candidates: nextMemberEvents.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }));
