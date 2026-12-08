import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'validator').map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(data.sources.length === 1408 && data.claims.length === 1416 && data.events.length === 1088 && data.memberEvents.length === 4039, 'H336 corpus baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === 323 && data.matrix.counts.checks === 322 && data.matrix.counts.gap === 306 && data.summary.latest_research_batch === 'H335', 'H336 matrix/latest batch baseline changed.');
assert(data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null && data.coverage.counts.source_member_event_candidate_rows === 4039 && data.coverage.counts.member_years_meeting_assigned_topic_target === 495 && data.coverage.counts.member_years_below_assigned_topic_target === 496, 'H336 chronology baseline changed.');

const ids = {
  sources: ['AKB15-S1410', 'AKB15-S1411', 'AKB15-S1412', 'AKB15-S1413'],
  claims: ['AKB15-C1417', 'AKB15-C1418', 'AKB15-C1419', 'AKB15-C1420'],
  event: 'akb-2010-yakushiji-dedication-concert',
  topic: 'akb_2010_yakushiji_dedication_concert_announced_roster',
  matrix: 'H336',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/3801',
  'https://www.akb48.co.jp/news/detailpage/5354',
  'https://www.akb48.co.jp/news/detailpage/5342',
  'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=193',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H336 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H336 claim, event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.topic_group === ids.topic), 'H336 member candidates already exist.');

const names = ['片山陽加','倉持明日香','小嶋陽菜','指原莉乃','篠田麻里子','高城亜樹','高橋みなみ','前田敦子','秋元才加','板野友美','大島優子','小野恵令奈','仁藤萌乃','松井咲子','峯岸みなみ','宮澤佐江','河西智美','柏木由紀','北原里英','佐藤亜美菜','宮崎美穂','渡辺麻友'];
const identities = names.map((name) => {
  const member = data.coverage.members.find((row) => row.name_ja === name);
  const year = data.coverage.member_years.find((row) => row.member_id === member?.id && row.year === 2010);
  const prior = data.memberEvents.find((row) => row.member_id === member?.id);
  assert(member && year && prior, `H336 requires an existing canonical identity, 2010 year row and cohort link for ${name}.`);
  assert(!member.member_event_candidates.some((row) => row.topic_group === ids.topic), `H336 duplicate coverage candidate for ${name}.`);
  return { member, year, prior };
});

const sourceRows = [
  {
    id: ids.sources[0], title: 'AKB48官方：薬師寺奉納公演2010「夢の花びらたち」柱の会先行抽選公告', url: urls[0], published_at: '2010-07-24',
    publication_date_status: 'The AKB48 official page is dated 2010-07-24.', retrieved_at: '2026-11-16',
    source_level: 'A_official_event_and_ticket_announcement_directly_opened',
    observed_via: 'Directly opened AKB48 official notice dated 2010-07-24. It announces the 2010-09-26 Yakushiji performance, doors 17:15/start 18:00 at a special stage by the Great Lecture Hall, all-reserved tickets at ¥6,800 including ¥800 temple admission, same-day temple visit hours 8:30-16:30, no preschool children, and a July 24-27 Pillar of the Association advance lottery limited to members who completed payment by July 15. Application required the membership card number and registered birth date; no applicant identity or lottery result is retained.',
    content_sensitivity: 'Public event and ticket information; no personal membership data stored.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'Official AKB48 event notice opened directly; general-sale details and individual lottery outcome are not established by this page.',
  },
  {
    id: ids.sources[1], title: 'AKB48官方：薬師寺奉納公演「夢の花びらたち」出演メンバー公告', url: urls[1], published_at: '2010-09-20',
    publication_date_status: 'The AKB48 official page is dated 2010-09-20.', retrieved_at: '2026-11-16',
    source_level: 'A_official_scheduled_performer_roster_directly_opened',
    observed_via: 'Directly opened AKB48 official notice dated 2010-09-20 listing 22 planned performers for the 2010 Yakushiji concert: 片山陽加、倉持明日香、小嶋陽菜、指原莉乃、篠田麻里子、高城亜樹、高橋みなみ、前田敦子、秋元才加、板野友美、大島優子、小野恵令奈、仁藤萌乃、松井咲子、峯岸みなみ、宮澤佐江、河西智美、柏木由紀、北原里英、佐藤亜美菜、宮崎美穂、渡辺麻友. The notice explicitly warns that sudden changes may occur for illness or other reasons; this is an announced roster, not proof that every named member performed.',
    content_sensitivity: 'Public scheduled member-work notice; no private health inference.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Official dated member roster opened directly; final attendance was not verified from this notice.',
  },
  {
    id: ids.sources[2], title: 'AKB48官方：薬師寺奉納公演2010商品及境內轉場安排', url: urls[2], published_at: '2010-09-25',
    publication_date_status: 'The AKB48 official page is dated 2010-09-25 and describes sales planned for the following day.', retrieved_at: '2026-11-16',
    source_level: 'A_official_pre_event_merchandise_and_site_logistics_notice_directly_opened',
    observed_via: 'Directly opened AKB48 official notice dated 2010-09-25 for sales planned on Sep 26: T-shirt ¥2,500, tenugui ¥500, official neon stick ¥1,500; pre-sale 15:00-17:00 was open to general temple visitors; sales after doors at 17:15 required a concert ticket. The notice says everyone must leave the grounds at 17:00 for the switch from general visitation to the concert, queues may be cut if sales cannot finish by 17:00, and stock is limited. It is a pre-event plan, not proof of sales completion or sellout.',
    content_sensitivity: 'Public event merchandise, schedule and site rules.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[2]],
    retrieval_status: 'Official advance logistics notice opened directly; actual queue, inventory and sales outcome remain unknown.',
  },
  {
    id: ids.sources[3], title: 'AKB48官方目錄：AKB48 DVD MAGAZINE VOL.06 薬師寺奉納公演', url: urls[3], published_at: null,
    publication_date_status: 'The official discography lists the DVD release date as 2011-01-29; the webpage publication date is not stated.', retrieved_at: '2026-11-16',
    source_level: 'A_official_discography_and_completed_event_retrospective_directly_opened',
    observed_via: 'Directly opened AKB48 official discography page. It lists the DVD release date as 2011-01-29 and says the 2010-09-26 Yakushiji performance was held, with 120-minute runtime, backstage making-of material, a set list, and five random performance T-shirt photos in the product. The page does not name the final performers, establish player access or purchase, or provide sales data.',
    content_sensitivity: 'Public discography and product metadata.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[3]],
    retrieval_status: 'Official discography opened directly; event occurrence and DVD release are documented, individual final cast and buyer access are not.',
  },
];

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'AKB48官方於2010-07-24公布薬師寺奉納公演2010「夢の花びらたち」預定於9月26日奈良・薬師寺大講堂特設舞台舉行，17:15開場、18:00開演；全席指定6,800円含800円拝観料，當日8:30–16:30可入內參拜，未就學兒童不得入場。柱の会先行抽選於7月24日12時至27日18時受理，限7月15日前完成入會付款者；申請需會員證號及登記生日。',
    source_ids: [ids.sources[0]], event_date: '2010-09-26', known_since: '2010-07-24',
    date_precision: 'The official notice is dated 2010-07-24 and schedules the event for 2010-09-26; it does not provide individual lottery outcomes or a complete general-sale pathway.',
    verification_status: 'Direct official event announcement documents the scheduled place, time, price, temple access and limited member advance lottery.',
    scope: 'Do not infer general sale terms, odds, ticket purchase, eligibility beyond the stated advance-lottery rule, transport, lodging or individual attendance. Never ask for real membership numbers or birth dates in a game.',
  },
  {
    id: ids.claims[1],
    claim: 'AKB48官方2010-09-20公告列出薬師寺公演預定出演者共22名：片山陽加、倉持明日香、小嶋陽菜、指原莉乃、篠田麻里子、高城亜樹、高橋みなみ、前田敦子、秋元才加、板野友美、大島優子、小野恵令奈、仁藤萌乃、松井咲子、峯岸みなみ、宮澤佐江、河西智美、柏木由紀、北原里英、佐藤亜美菜、宮崎美穂及渡辺麻友。公告明言可能因體調不良等原因臨時更改，因此這是具名預定名單，不能代替最終實到名單。',
    source_ids: [ids.sources[1]], event_date: '2010-09-26', known_since: '2010-09-20',
    date_precision: 'Official roster announcement dated 2010-09-20 for the Sep 26 performance; subject to unannounced changes and not a final attendance record.',
    verification_status: 'Direct official notice names 22 planned performers and expressly warns of possible changes; no final named roster was found in the official retrospective reviewed.',
    scope: 'Use names only as scheduled-only candidates. Do not infer actual performance, individual reactions, popularity, or why a change may have occurred.',
  },
  {
    id: ids.claims[2],
    claim: 'AKB48官方2010-09-25預告翌日的藥師寺商品販售：T恤2,500円、手拭い500円、官方neon stick 1,500円。先行販售15:00–17:00無需演唱會門票；開場後17:15起販售須持票。公告要求所有人於17:00先離開境內以便由一般參拜轉為演唱會場地；若判斷隊伍未能於17:00前售完可截隊，數量有限。這些是活動前安排，沒有證明玩家購買、商品售罄或隊伍實際長度。',
    source_ids: [ids.sources[2]], event_date: '2010-09-26', known_since: '2010-09-25',
    date_precision: 'The advance logistics notice is dated 2010-09-25 and describes planned 2010-09-26 sales and a 17:00 site transition.',
    verification_status: 'Direct official advance notice gives product prices, ticket-gated opening sales, the required site-clearance time and possible queue cut-off.',
    scope: 'Prices and rules support possible schedule/resource constraints but do not imply anyone bought goods, entered the concert, or encountered a cut queue. Actual inventory and queue outcome are unknown.',
  },
  {
    id: ids.claims[3],
    claim: 'AKB48官方目錄列DVD MAGAZINE VOL.06於2011-01-29發售，明言2010-09-26薬師寺奉納公演已舉行，並列120分鐘、幕後making、set list及隨機封入5張該場演唱會T恤生写真。目錄提供演出完成的團體層回顧，沒有列最終出演者姓名、玩家觀看／購買、銷量或海外供應。',
    source_ids: [ids.sources[3]], event_date: '2010-09-26', known_since: '2011-01-29',
    date_precision: 'The official catalogue dates the DVD release to 2011-01-29 and retrospectively identifies the performance as held on 2010-09-26.',
    verification_status: 'Direct official discography confirms the performance occurred and records a later DVD release; it does not name the final cast.',
    scope: 'Treat DVD availability as a later potential memory/re-entry route, not a universal or immediate recording stream. Do not infer the 22 announced performers all attended or that any player accessed the DVD.',
  },
];

const memberRows = identities.map(({ member, prior }) => ({
  id: `akb15-member-h336-yakushiji-${member.id.replace(/^akb-(?:person|candidate):/, '')}`,
  generation: prior.generation, cohort: prior.cohort, member_id: member.id, member_name_ja: member.name_ja,
  event_date: '2010-09-26', announcement_date: '2010-09-20', known_since: '2010-09-20',
  kind: 'official_announced_performer_schedule_only',
  participation_role: 'Named in the official Sep 20 planned performer roster for the Sep 26 concert; the official notice warns the lineup could change and the final individual performance is unverified.',
  topic_group: ids.topic, related_event_id: ids.event, related_event_ids: [ids.event],
  source_ids: [ids.sources[1]], claim_ids: [ids.claims[1]],
  verification_status: 'Scheduled-only member candidate: the official notice names this member in the planned lineup, but the official later DVD catalogue reviewed confirms only the group event and does not identify the final cast.',
  content_sensitivity: 'public_scheduled_group_work; no private health inference or individual attendance claim',
  member_year_counted: false, research_target_tier: 'scheduled_only_candidate_non_mandatory',
  playability: 'research_only; roster awareness may inform an optional fictional fan route, but this row does not verify individual performance, player access, or a counted personal work topic.',
  date_precision: 'The roster was officially announced on 2010-09-20 for the Sep 26 event; changes were explicitly possible and final attendance is unknown.',
  scope_note: `The official notice includes ${member.name_ja} in the announced 22-person lineup, while explicitly warning that changes might occur. This is not proof of actual individual performance or a dated attendance fact.`,
}));

const groupEvent = {
  id: ids.event, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-09-26', known_since: '2010-07-24',
  kind: 'akb48_yakushiji_dedication_concert_2010', source_ids: ids.sources, claim_ids: ids.claims,
  verification_status: 'The July official notice scheduled the Yakushiji concert and ticket lottery; a September advance notice named a changeable 22-person planned roster and merchandise/site rules; the official January 2011 discography retrospectively confirms the Sep 26 concert took place.',
  actual_attendance: 'The group performance is confirmed as held. The 22 names remain a scheduled roster only; the reviewed official discography does not identify the final performing members. Individual player attendance is not documented.',
  playability: 'research_only; an optional fictional fan can weigh a distant temple trip, a limited member lottery, a ¥6,800 ticket, same-day temple visiting hours, work/transport constraints, pre-sale goods and the 17:00 site transition; another player may skip, miss the application, fail to obtain a ticket, leave without buying, or encounter the event later through the Jan 2011 DVD. No lottery success, purchase, entry or member outcome is presumed.',
  scope_note: 'Official sources support the schedule, stated ticket conditions, planned roster, advance merchandise logistics and later group-level completion. General-sale pathway, lottery odds, travel costs, actual queue/sellout, final named cast, audience response, individual player access and DVD availability by region remain unknown. The roster candidates are not actual attendance or counted member-year topics.',
};

const matrixRow = {
  id: ids.matrix, subject: '2010奈良・薬師寺奉納公演：會員抽選、境內時段與後來DVD回聲', year_range: '2010-07-24/2011-01-29',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB48官方先行公告列2010-09-26奈良藥師寺演出、6,800円含拝観料及柱の会有限抽選；9月20日公布22名可更改的預定出演名單；9月25日公告商品價錢、開售資格和17:00清場轉場規則。官方2011目錄確認公演舉行及DVD於1月29日發售，但沒有最終具名出演者名單。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '如未來實裝，先按玩家地點、工作／學業、假期、家庭責任、交通與可用預算呈現是否查詢或申請會員抽選；保留放棄、落選、錯過、只參拜／買到預售商品、持票留場及2011年後補看等分支。6,800円及規則只供已公告條件；不得創造抽選率、一般售票細節、旅行成本、售罄結果或海外DVD供應。22人只作scheduled-only roster candidate，不記個別實到、不加年度題材／人年／date presence。不得收集真實會員證號或生日。故事、選擇和後續全部research-only，未接runtime／存檔／replay。',
  evidence: [...ids.sources.map((id) => `${corpus}/sources.json#${id}`), ...ids.claims.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${ids.event}`, `${corpus}/member-events.json#${ids.topic}`, 'docs/research/akb-2010-yakushiji-dedication-concert-ticket-goods-and-dvd-h336.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'A culturally distinctive venue and ticketed schedule are confirmed; planned members, actual access and individual attendance remain distinct. Scene choices are research-only.',
};

const reportPath = 'docs/research/akb-2010-yakushiji-dedication-concert-ticket-goods-and-dvd-h336.md';
const report = `# H336｜薬師寺奉納公演：寺院時段、門票條件與事後記憶入口

**研究日期：2026-11-16｜資料狀態：四份AKB48官方資料已直讀。群體演出已確認舉行；22人名單只證明預定安排，不能當最終實到名單。玩家路線research-only。**

## 從公告到活動後回看

AKB48於2010年7月24日公布「薬師寺奉納公演2010『夢の花びらたち』」定於9月26日在奈良・薬師寺大講堂特設舞台舉行，17:15開場、18:00開演。全席指定6,800円包含800円拝観料；同日可於8:30至16:30參拜，未就學兒童不得進場。柱の会先行抽選限7月15日前完成入會付款者，申請期只有7月24日至27日，申請需要會員證號與登記生日。[AKB48官方先行抽選公告](https://www.akb48.co.jp/news/detailpage/3801)

9月20日官方公布22名預定出演成員，同時明言體調不良等原因可能臨時更改。這裡只把姓名存為scheduled-only候選；沒有把「體調不良」套到任何一位成員，也沒有把名單當作演出後的完整cast。[AKB48官方出演者公告](https://www.akb48.co.jp/news/detailpage/5354)

活動前一天的官方物販公告提供另一種很具體的時間壓力：T恤2,500円、手ぬぐい500円、官方neon stick 1,500円；15:00至17:00預售不需公演票，但17:15開場後購買須持票。公告要求所有人於17:00離開境內，完成一般參拜到演唱會場地的切換；若估計未能準時服務完隊伍，可截停排隊，商品數量亦有限。這些是事前規則，沒有證明排隊最終被截、商品售罄或玩家買到。[AKB48官方物販及場地安排](https://www.akb48.co.jp/news/detailpage/5342)

官方DVD目錄列2011年1月29日發售，回述9月26日的演出已舉行，並列120分鐘、公演set list、幕後making與隨機封入5張演唱會T恤生写真。它可支持一條多年後補看或重新想起活動的創作路線；目錄沒有最終出演者姓名、玩家購買、銷售量或海外供應證據。[AKB48官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=193)

## 可寫成玩家遭遇的因果，不是保證入場的劇本

住得近的玩家也要考慮工作、課業、交通和家庭安排；住得遠的人可能連抽選公告都未看到。柱の会會員可評估是否在短窗口內申請，但本研究沒有抽選中率；沒有會員的人不應被遊戲錯誤地套用這一種先行資格，亦不能從此公告推定一般販售的完整條件。

另一個抉擇不必是「買不買最多周邊」：有人可能只想日間參拜，趕在17時離開；有人可在預售時買一件、但不留看公演；持票者也可能把時間留給演出而跳過物販。工作換班、返程安排、可用現金和家庭照護會改變選項。2011年之後才接觸的人，可能由DVD或朋友回顧進入這段歷史。這些都是原創玩家遭遇，沒有一條代表所有粉絲。

## 入庫與缺口

- 新增4份AKB48官方來源、4項主張、1個群體事件及22個具名預定出演者候選；候選連到既有canonical身份，全部 member_year_counted=false。
- 沒有新增已計題材、人年或日期presence。實際演出已由後出的官方目錄證明，但22人的最終個別演出仍未核實。
- 一般售票細節、中選率、交通住宿成本、排隊與售罄結果、最終出演名單、觀眾反應及DVD地域供應未核。故事沒有接入runtime、存檔或replay，凍結0.11未改。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h336-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
data.events.push(groupEvent);
data.memberEvents.push(...memberRows);
for (const row of memberRows) {
  const member = data.coverage.members.find((candidate) => candidate.id === row.member_id);
  member.member_event_candidates.push({
    id: row.id, event_date: row.event_date, event_year: 2010, kind: row.kind, topic_group: ids.topic,
    source_ids: [ids.sources[1]], verification_status: row.verification_status, counted_toward_member_year_target: false,
  });
}
data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.updated_at = '2026-11-16';
data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'matrix']) write(files[key], data[key]);

const latest = 'H336: Four directly opened AKB48 sources document the 2010 Yakushiji dedication concert schedule, limited member lottery, changeable 22-person announced roster, merchandise/site-clearance rules and later group-level DVD confirmation. The 22 names remain uncounted scheduled-only candidates; actual named attendance and player access are unknown.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks,
  history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H336', latest_batch: 'H336', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: sourceRows.length, latest_batch_claims_added: claimRows.length,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: memberRows.length, latest_batch_member_event_candidates_added: memberRows.length,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0,
  latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 0,
  latest_batch_scheduled_only_member_candidates: memberRows.length, latest_batch_member_names: names,
  latest_batch_member_year_pairs: names.map((name) => `${name}@2010`), latest_batch_topic_counts: { [ids.topic]: memberRows.length },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H336 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H336', additions: { sources: sourceRows.length, claims: claimRows.length, groupEvents: 1, scheduledMemberCandidates: memberRows.length, countedTopics: 0, memberYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, events: data.events.length, memberEvents: data.memberEvents.length, memberYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.coverage.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
