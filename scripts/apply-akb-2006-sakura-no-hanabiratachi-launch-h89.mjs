import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, value) => writeFileSync(resolve(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const base = 'data/research/2026-10-25-akb-milestones/';
const sources = [
  {
    id: 'AKB15-S537', title: 'オリコンニュース：AKB48「桜の花びらたち」CDデビュー記念イベント告知',
    url: 'https://www.oricon.co.jp/news/10846/full/', published_at: '2006-02-01T08:00:00+09:00',
    publication_date_status: 'Directly accessed article displays Feb. 1, 2006 08:00 JST.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_news_event_schedule_directly_accessed',
    observed_via: 'Direct article lists a same-day schedule: six Tokyo locations, five temporary groups labelled チームA–E at different venues/times, then a 20:00 theater finale. The labels are event groupings in this article and are not the later official AKB48 team roster. Schedule notice alone does not prove each stop was completed, the participant lineup, ticket terms, or whether a purchase was required.',
    content_sensitivity: 'public_group_event_schedule; attendee access and lineups unknown', claims: ['AKB15-C524','AKB15-C525'],
  },
  {
    id: 'AKB15-S538', title: 'ITmedia Mobile：秋葉原で会えるアイドル～AKB48がCDデビュー',
    url: 'https://www.itmedia.co.jp/mobile/articles/0602/01/news104.html', published_at: '2006-02-01T21:19:00+09:00',
    publication_date_status: 'Direct article displays Feb. 1, 2006 21:19 JST.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_technology_press_report_directly_accessed',
    observed_via: 'Directly read the report: says 20 of the then 21 members gathered at the theater and performed for press; one absent member was named by the report as 大江朝美, absent for a school event. It also describes 「桜の花びらたち」 as a NTT DoCoMo TVCM song and the TBS drama 「ですよねぇ。」 ending theme. It does not establish which member appeared at which retail event, a player’s TV/CM exposure, or local broadcast carriage.',
    content_sensitivity: 'public_group_promotion_and_member_status; no private feelings inferred', claims: ['AKB15-C526','AKB15-C528'],
  },
  {
    id: 'AKB15-S539', title: 'オリコン作品データベース：「桜の花びらたち」',
    url: 'https://www.oricon.co.jp/prof/385015/products/640606/2/', published_at: null,
    publication_date_status: 'Current Oricon catalog record gives the release date and chart summary; original catalog publication/update timestamp is not displayed.', retrieved_at: '2026-10-26',
    source_level: 'B_oricon_primary_catalog_directly_accessed',
    observed_via: 'Directly read Oricon catalog: release date Feb. 1, 2006; listed catalog price ¥1,362 including tax; highest rank 10; eight appearances in the weekly singles TOP200; lists the NTT DoCoMo 「テレビ電話」 CM tie-in. The eight count is the catalog’s TOP200 chart-appearance metric, not weeks at No. 10, and the current page does not provide a cumulative sales total.',
    content_sensitivity: 'public_release_and_chart_metadata', claims: ['AKB15-C524','AKB15-C527','AKB15-C528'],
  },
  {
    id: 'AKB15-S540', title: 'オリコンニュース：AKB48、デビュー作が初登場TOP10入り',
    url: 'https://www.oricon.co.jp/news/11500/', published_at: '2006-02-06T21:00:00+09:00',
    publication_date_status: 'Oricon search index displays Feb. 6, 2006 21:00 JST; direct page retrieval timed out in this research pass.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_oricon_news_search_index_excerpt_only',
    observed_via: 'Search-index excerpt of the dated Oricon report says 「桜の花びらたち」 sold 2.2万 copies for the reported week and debuted at No. 10; article is not directly accessible in this pass. The separately opened Oricon catalog confirms peak position No. 10 but does not corroborate the weekly figure. Keep 2.2万 attributed to the index excerpt and do not call it cumulative sales, shipments, or the full first-week lifetime count beyond the report wording.',
    content_sensitivity: 'public_chart_report_with_access_limit', claims: ['AKB15-C527'],
  },
];

const claims = [
  {
    id: 'AKB15-C524',
    claim: 'AKB48の「桜の花びらたち」於2006-02-01發行；同期Oricon新聞稱當日為CD debut，Oricon作品目錄列同一發售日、1,362円（含稅）及最高第10位。此處指CD發行初次亮相，與2006-10-25的DefSTAR主流出道分開記錄。現行商品目錄未列累計銷量。',
    source_ids: ['AKB15-S537','AKB15-S539'], event_date: '2006-02-01', known_since: '2006-02-01',
    date_precision: 'Contemporary same-day article and Oricon catalog both give Feb. 1, 2006; catalog original update time unknown.',
    verification_status: 'release_date_and_catalog_price_directly_accessed; release-day article uses CD debut wording; later DefSTAR major debut kept distinct',
    scope: 'Do not relabel the Feb. 1 CD release as the later DefSTAR major-label debut. Price is the current Oricon catalog listing; do not assume the same cost was an entry fee for any listed event. No cumulative sales number is established here.',
  },
  {
    id: 'AKB15-C525',
    claim: 'Oricon於2006-02-01 08:00 JST刊出「桜の花びらたち」發售紀念活動當日排程：都內六個地點、17:00至19:00五個分段公開活動，分別標示「チームA」至「チームE」，再列20:00 AKB48劇場最後活動。此文的チームA–E是當日活動分組標籤，不能當成正式AKB48隊伍名冊；新聞只給排程，不能證明每站均按計劃完成、完整出演者、入場／購買條件或玩家參與。',
    source_ids: ['AKB15-S537'], event_date: '2006-02-01', known_since: '2006-02-01',
    date_precision: 'Same-day 08:00 JST article lists scheduled starting times and venues.',
    verification_status: 'directly_accessed_contemporary_schedule; completion_and_eligibility_unknown',
    scope: 'Keep six Tokyo locations and the five temporary labels distinct from later formal teams. The schedule is not proof of completed attendance or a CD purchase requirement. No performer lineup or local audience count is supplied.',
  },
  {
    id: 'AKB15-C526',
    claim: 'ITmedia於2006-02-01 21:19 JST報道，AKB48當時21名成員中20人在秋葉原劇場參與向媒體展示「桜の花びらたち」的舞台，大江朝美因學校活動缺席。這確認大江朝美於該新聞所述日期仍被列為AKB48成員，僅加入2006-02-01日期限定公開身份切片，不推正式加入日、連續在籍或她當日其他活動。',
    source_ids: ['AKB15-S538'], event_date: '2006-02-01', known_since: '2006-02-01',
    date_precision: 'Direct article published Feb. 1, 2006 at 21:19 JST and reports the day’s press performance.',
    verification_status: 'directly_accessed_contemporary_report_names_member_absent_from_press_performance_for_school_event; date_specific_status_only',
    scope: 'Record only the public press-stage absence and the reported reason. Do not infer a school type, exam, private preference, other event attendance, player similarity, or member reaction.',
  },
  {
    id: 'AKB15-C527',
    claim: 'Oricon於2006-02-06搜尋索引所示同期報道稱「桜の花びらたち」該週銷量為2.2萬枚並以第10位初登場；原文直連本輪逾時，故數字保留為索引摘錄口徑。可直接讀取的Oricon作品目錄另列最高第10位及週間單曲TOP200登場8週，但未列累計銷量。兩種來源均不能據此推出出貨量、全期總銷量或個別玩家購買。',
    source_ids: ['AKB15-S539','AKB15-S540'], event_date: '2006-02-01/2006-02-06', known_since: '2006-02-06',
    date_precision: 'Release date is Feb. 1; Oricon news index displays Feb. 6 at 21:00 JST; chart article body is not directly retrieved.',
    verification_status: 'contemporary_weekly_figure_index_excerpt_only; peak_rank_independently_matches_accessible_oricon_catalog; cumulative_sales_unknown',
    scope: 'Preserve the 2.2万 as an attributed weekly chart report with index-only access. Do not present it as an audited tally or use it to assign a universal emotional reaction to fans.',
  },
  {
    id: 'AKB15-C528',
    claim: '同日ITmedia報道把「桜の花びらたち」列為NTT DoCoMo電視電話CM歌曲及TBS劇集「ですよねぇ。」片尾曲；Oricon目錄亦列DoCoMo tie-in。來源支持兩種公開接觸媒介存在，不代表每個日本地區、海外地區或家庭都能收到該廣告／節目，也沒有證據顯示玩家曾看過。',
    source_ids: ['AKB15-S538','AKB15-S539'], event_date: '2006-02-01', known_since: '2006-02-01',
    date_precision: 'Same-day ITmedia report and current product catalog identify the tie-ins; exact campaign and regional broadcast windows remain unknown.',
    verification_status: 'contemporary_report_and_catalog_confirm_tie_in_labels; campaign_duration_and_local_reach_unknown',
    scope: 'Use a TV commercial or drama as a conditional discovery route only where the player’s place, household access and schedule allow. Do not state national reach, ratings, or that exposure creates fandom.',
  },
];

const events = [
  {
    id: 'akb-2006-sakura-no-hanabiratachi-release-day-promo-schedule', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-02-01', known_since: '2006-02-01', kind: 'independent_cd_release_day_tokyo_promotion_schedule',
    source_ids: ['AKB15-S537'], claim_ids: ['AKB15-C524','AKB15-C525'],
    verification_status: 'direct_contemporary_news_schedule; event completion, venue attendance and purchase terms unknown',
    actual_attendance: 'The article lists six Tokyo stops: five scheduled venue slots labelled チームA–E plus a 20:00 AKB48劇場 finale. The article provides no attendance or completion report.',
    playability: 'research_only; no release purchase, travel, ticket or event attendance mechanic implemented',
    scope_note: 'Potential route depends on being in or reaching Tokyo and having free time. Time, travel, household rules and money can block the player. Do not require a CD purchase to attend without evidence; do not treat the temporary A–E labels as official team rosters.',
  },
  {
    id: 'akb-2006-sakura-no-hanabiratachi-debut-press-stage', generation: null, member_ids: ['akb-person:fe8a8fca4ed9'], member_names_ja: ['大江朝美'],
    event_date: '2006-02-01', known_since: '2006-02-01', kind: 'cd_debut_press_stage_and_named_school_absence',
    source_ids: ['AKB15-S538'], claim_ids: ['AKB15-C526'],
    verification_status: 'contemporary press report says 20 of 21 members performed for press; names 大江朝美 as absent due to school event; only her date-specific status is added',
    actual_attendance: 'A press-facing performance occurred at the theater with 20 members according to ITmedia. The other 20 identities are not enumerated in this source.',
    playability: 'research_only; no press-event or member schedule simulation implemented',
    scope_note: 'The named member-side school conflict is a dated public fact, not a fictional member response. Do not infer her exact school timetable, other event attendance, or a private reason beyond the report.',
  },
  {
    id: 'akb-2006-sakura-no-hanabiratachi-first-week-chart-report', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-02-01/2006-02-06', known_since: '2006-02-06', kind: 'first_single_weekly_oricon_chart_report',
    source_ids: ['AKB15-S539','AKB15-S540'], claim_ids: ['AKB15-C527'],
    verification_status: 'Oricon indexed contemporary report attributes 2.2万 weekly sales and No. 10 debut; catalog directly lists No. 10 peak and eight TOP200 chart appearances',
    actual_attendance: 'Not an attended event. It is a dated news/chart update. The catalog’s eight appearances refer to weekly singles TOP200 chart entries, not eight weeks at rank 10.',
    playability: 'research_only; no chart trend, fandom threshold or sales-based reward implemented',
    scope_note: 'A weekly report can arrive after the release-day choice and can be learned late or missed. Do not turn the chart result into proof that every player bought a copy or that the group instantly became nationally popular.',
  },
];

const memberEvents = [{
  id: 'akb15-member-2006-h89-oe-school-event-absence', generation: 1, cohort: '1期',
  member_id: 'akb-person:fe8a8fca4ed9', member_name_ja: '大江朝美',
  event_date: '2006-02-01', announcement_date: '2006-02-01', known_since: '2006-02-01',
  kind: 'named_member_absent_from_cd_debut_press_stage_due_to_school_event',
  topic_group: '2006_sakura_no_hanabiratachi_cd_debut_and_release_events',
  related_event_id: 'akb-2006-sakura-no-hanabiratachi-debut-press-stage',
  source_ids: ['AKB15-S538'], claim_ids: ['AKB15-C526'],
  verification_status: 'direct_contemporary_report_names_Oe_as_member_and_says_school_event_prevented_press_stage_attendance; one_date_status_only',
  content_sensitivity: 'public_professional_schedule_conflict; no personal school details or private reaction inferred',
  member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; no runtime member appearance or school event branch implemented',
  date_precision: 'ITmedia publication time: 2006-02-01 21:19 JST; report describes the day’s press performance.',
  scope_note: 'Count one public 2006 topic for the named member. Do not infer formal accession, continuous interval, an exam, feelings, or attendance at the separate release-day venues.',
}];

write(`${base}sources.json`, upsert(read(`${base}sources.json`), sources));
write(`${base}claims.json`, upsert(read(`${base}claims.json`), claims));
write(`${base}events.json`, upsert(read(`${base}events.json`), events));
write(`${base}member-events.json`, upsert(read(`${base}member-events.json`), memberEvents));

const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
const oe = staged.find((row) => row.id === 'akb-person:fe8a8fca4ed9' && row.name_ja === '大江朝美');
if (!oe || oe.cohort !== '1期') throw new Error('Expected existing canonical 1期 row for 大江朝美.');
if (!oe.membership_years_verified.includes(2006)) throw new Error('Oe 2006 already must be a source-supported member-year before adding a date slice.');
oe.source_ids = [...new Set([...(oe.source_ids ?? []), 'AKB15-S538'])];
oe.membership_intervals_verified ??= [];
if (!oe.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-02-01' && row.source_ids?.includes('AKB15-S538'))) {
  oe.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2006-02-01',
    interval_type: 'date-specific 2006 CD-debut press-stage status; the report says Oe was a member but absent due to a school event; no interval inferred',
    source_ids: ['AKB15-S538'],
    verification_status: 'verified_contemporary_named_member_status_and_school_event_absence; date-only slice',
  });
}
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h89 = {
  id: 'H89',
  title: '2006 「桜の花びらたち」 release-day event geography, school schedule conflict, and first Oricon chart report',
  year_range: '2006',
  claim_ids: ['AKB15-C524','AKB15-C525','AKB15-C526','AKB15-C527','AKB15-C528'],
  research_status: 'Contemporary Oricon notice schedules six Tokyo locations for the Feb. 1 release day, with five temporary A–E event labels and a theater finale; the schedule does not prove completion or purchase/entry rules. ITmedia reports a 20-member press performance and names 大江朝美 as absent for a school event; her record receives one date-only 2006 status slice. Oricon catalog lists the release date, ¥1,362 price, No. 10 peak and eight weekly TOP200 chart appearances. A dated Oricon search-index excerpt reports 2.2万 for the week and No. 10, but the article page timed out; cumulative sales and local media exposure remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate the Feb. 1 CD release from the later DefSTAR major-label debut. Treat the six-location schedule as a notice, not proof of every stop or audience; the temporary チームA–E labels are not formal team rosters. Do not invent purchase requirements, exact performers at the retail stops, chart totals beyond the attributed weekly report, or local broadcast reach. Count only 大江朝美’s named press-stage absence as one shared public member topic and one date-only status slice; do not infer accession or continuity. Player routes may involve attending only if time, geography and independently verified access allow, seeing a CM/drama only if locally available, learning the chart result later, or having no contact. Research-only; no runtime changes.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S537',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S538',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S539',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S540',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C524',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C525',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C526',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C527',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C528',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-2006-h89-oe-school-event-absence',
    'docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Three group-event rows and one named Oe member-topic candidate/date-specific status slice. Release-day retail event outcomes, membership intervals, chart cumulative sales, player access and regional media reach remain unverified; no runtime, save or replay changes.',
};
matrix.rows = upsert(matrix.rows, [h89]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = `# H89：2006-02「桜の花びらたち」發行日、多場秋葉原活動與首週榜單回聲

## 研究焦點

由H87–H88逐步追查2006年劇場起點：團體首張CD發行時，粉絲可以在多個秋葉原場地遇見宣傳活動、從家庭媒體偶然聽到歌曲，或只在幾日後看見榜單消息。活動排程與實際接觸是兩件事；本批只把有來源的前者寫成世界事件。

## 已核事實

- Oricon於2006-02-01 08:00 JST發布當日活動排程，列都內六個地點：17:00至19:00在AKIba station PLAza、石丸電気SOFT2、石丸電気本店、SOFT1及ヤマギワソフト館安排五段活動，分組標作「チームA」至「チームE」；20:00列AKB48劇場最後活動。這五個標籤只是本文的活動分組，不能當成當時正式Team A至Team E，也沒有逐站出演名單、入場規則、購買條件或活動完成報告。[Oricon當日排程](https://www.oricon.co.jp/news/10846/full/)
- ITmedia於同日21:19報道，21名成員中20人於劇場向媒體演出；報道點名大江朝美因學校活動缺席。僅在她的2006人年加一筆2月1日日期限定身份／公開行程切片；不推加入日、連續在籍或她是否參與其他五個宣傳點。[ITmedia同期報道](https://www.itmedia.co.jp/mobile/articles/0602/01/news104.html)
- Oricon目錄列「桜の花びらたち」於2006-02-01發行，商品頁標價1,362円（含稅）、最高第10位及進入週間單曲TOP200共8週。這個8週是TOP200出現週數，不是第10位維持8週；現行目錄不提供累計銷量。[Oricon作品頁](https://www.oricon.co.jp/prof/385015/products/640606/2/)
- Oricon 2月6日新聞搜尋索引摘要報告該週2.2萬枚、第10位初登場；原文章本輪直連逾時，因此2.2萬只保留成索引摘錄所報的週銷量，不寫成累計或出貨。[Oricon同期榜單報道](https://www.oricon.co.jp/news/11500/)
- ITmedia列出NTT DoCoMo電視電話CM與TBS劇集「ですよねぇ。」片尾曲這兩種歌曲接觸管道。來源不提供CM投放窗口、地區頻道覆蓋、節目重播、收視率或玩家是否看見。此處「CD debut」是首次CD發行語境，與H88所記2006-10的DefSTAR主流出道分開。

## 玩家遭遇草稿（未接runtime）

**發售日那幾小時**：若玩家的生活圈就在東京，放學後可以考慮趕17時的活動，也可以先回家、做兼職或照顧手足；輪班者可能無法臨時換班；遠方或海外的玩家可能完全無法赴場。活動公告並未證實必須買CD或如何入場，劇情不可自造購買門票條件。

**不是每個人都在秋葉原**：玩家可能只在DoCoMo廣告或本地能收到的劇集裡聽到歌曲，也可能因家庭未用該服務、所在地播出表不同、時間不合而錯過。尚未入坑的人可略過；已經喜歡公演的人可以把它當作歌曲從劇場走到店頭的消息。觀感屬玩家自己的經歷，不套用成全民反應。

**榜單晚幾日才回來**：2月1日無法預知2月6日報道的第10位和週銷量；玩家可以日後從報紙／網頁聽到、沒留意，或只記住旋律。記憶回響可在之後看見「会いたかった」主流出道時重新連起早期CD足跡。數值不可讓玩家購買數量改寫公開榜單。

## 成員軸與資料缺口

大江朝美只有一個因同期新聞直接點名的2006年「學校活動與媒體發表會撞期」題材。這不是虛構她對偶像或學業的看法。其餘20名媒體發表會出席者未由該報道逐一列名；五個發售日店頭分組也沒有成員名單，故不補姓名或逐人成員候選。

目前不知道五個店頭場次是否全數如期完成、各場人數、抽選或購買規則、交通／店舖容量、實際銷量統計範圍、2.2萬文章原文完整上下文、CM與TBS各地播映窗口。這些保留為known unknown；不把媒體報道數字升格成經核驗的獨立銷售盤點。

## 驗收狀態

新增4筆來源、5項主張、3筆團體事件、1筆大江朝美共用成員topic及2月1日日期切片。重建共用人年表後，已核人年數保持397、完整分母unknown；全部research-only，沒有runtime、版本或存檔改動。
`;
write('docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md', report);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const marker = '| 2006-02-01／06 |';
const timelineRow = '| 2006-02-01／06 | 「桜の花びらたち」CD發行及秋葉原六地點活動排程；媒體發表會報道稱21人中20人演出、大江朝美因學校活動缺席；Oricon索引摘要報2.2萬週銷量及第10位，商品目錄列第10位最高、TOP200共8週 | [Oricon當日排程](https://www.oricon.co.jp/news/10846/full/)（五個臨時活動分組及六個東京地點；只為排程，未證明完成）；[ITmedia同期報道](https://www.itmedia.co.jp/mobile/articles/0602/01/news104.html)直讀；[Oricon作品頁](https://www.oricon.co.jp/prof/385015/products/640606/2/)直讀；[Oricon 2月6日榜單報道](https://www.oricon.co.jp/news/11500/)索引摘錄，原頁逾時 | 「チームA–E」不是正式隊伍名冊；各場參加資格、完成情況及店頭出演者未知。大江只加一筆日期限定狀態。2.2萬為新聞索引所報週銷量，與累計／出貨不同；TVCM與TBS片尾曲僅是可能接觸來源，地區播出及玩家觀看未知。H89 research-only，見[研究稿](akb-2006-sakura-no-hanabiratachi-launch-h89.md) |';
if (!timeline.includes(marker)) timeline = `${timelineRow}\n${timeline}`;
writeFileSync(resolve(root, timelinePath), timeline, 'utf8');

console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrix: matrix.counts, report: 'docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md' }, null, 2));
