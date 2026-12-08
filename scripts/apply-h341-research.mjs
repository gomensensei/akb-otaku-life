import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`, memberEvents: `${corpus}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'validator').map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(data.sources.length === 1424 && data.claims.length === 1429 && data.events.length === 1091 && data.memberEvents.length === 4078, 'H341 corpus baseline changed; reconcile before applying.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null && data.roster.counts.member_date_evidence_facts === 2623, 'H341 chronology baseline changed.');
assert(data.matrix.counts.rows === 328 && data.matrix.counts.checks === 327 && data.matrix.counts.gap === 311 && data.summary.latest_research_batch === 'H340' && data.summary.research_validation_passed === 344 && data.summary.research_validation_failed === 0, 'H341 requires the passed H340 baseline.');

const ids = {
  sources: ['AKB15-S1426', 'AKB15-S1427'], claims: ['AKB15-C1430', 'AKB15-C1431', 'AKB15-C1432'],
  event: 'akb-2010-beginner-hiroshima-handshake-completed-and-access',
  topic: 'akb_2010_beginner_hiroshima_event_work_access_and_ticket_recovery', matrix: 'H341',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/6328',
  'https://www.akb48.co.jp/news/detailpage/5245',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H341 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H341 claim, event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.topic_group === ids.topic), 'H341 member topic already exists.');

const cast = [
  { name: '高橋みなみ', slug: 'takahashi-minami', kind: 'named_member_rehearsal_coordination_at_beginner_hiroshima_event', role: 'The official after-action report says rehearsal began with Takahashi at its centre after the party reached the venue. This supports a date-specific public-work presence and the report’s observation; it does not establish that she greeted any particular fan.' },
  { name: '小嶋陽菜', slug: 'kojima-haruna', kind: 'named_member_preparation_at_beginner_hiroshima_event', role: 'The official after-action report says Kojima began preparing earlier than the staff narrator expected. The narrator speculates about her reason; this record keeps only the reported preparation observation and does not turn the speculation into a personality fact.' },
].map((row) => {
  const identity = data.coverage.members.find((candidate) => candidate.name_ja === row.name);
  const year = identity && data.coverage.member_years.find((candidate) => candidate.member_id === identity.id && candidate.year === 2010);
  assert(identity && year && !year.counted_topic_ids.includes(ids.topic), `H341 requires an uncounted canonical 2010 topic for ${row.name}.`);
  assert(!identity.membership_intervals_verified.some((fact) => fact.activity_presence_at === '2010-11-21' && fact.source_ids.includes(ids.sources[0])), `H341 point presence already exists for ${row.name}.`);
  return { ...row, identity, year };
});

const sourceRows = [
  {
    id: ids.sources[0], title: 'AKB48官方：2010-11-21廣島「Beginner」握手活動事後報告', url: urls[0], published_at: '2010-11-30',
    publication_date_status: 'Official AKB48 news page displays 2010-11-30; it describes a recently held Hiroshima Beginner event. The exact event date is linked to the 2010-11-16 official schedule rather than inferred from the phrase “recently”.',
    retrieved_at: '2026-11-16', source_level: 'A_official_contemporaneous_post_event_staff_report_directly_opened',
    observed_via: 'Directly opened official AKB48 report titled 広島握手会イベントレポ, dated 2010-11-30. It says the Beginner AKB祭り event in Hiroshima had taken place; the 2010-11-16 official schedule identifies the date as 2010-11-21. The report names Takahashi in rehearsal coordination and says Kojima started preparing early, then describes a mini-live, a しゃもじ物ボケ challenge, research students joining 消毒液とシュシュ, a women/children/family priority area and a priority handshake path for wheelchair users. Its author says small fans were present and calls attendance a record, but gives no count. It also acknowledges overnight queues, litter and irregular ticket-call behaviour. This is one organizer-side retrospective, not a complete event log or attendee survey.',
    content_sensitivity: 'Public event operations, accessibility information, and organizer observations; keep participant counts and representativeness unknown.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ids.claims.slice(0, 2),
    retrieval_status: 'Official article directly opened and read. Exact event date comes from the linked advance notice AKB15-S954; no complete attendance count, final full cast, participant survey or individual fan account is supplied.',
  },
  {
    id: ids.sources[1], title: 'AKB48官方：10月11日東京《ヘビーローテーション》未消化整理券的指定場次換券規則', url: urls[1], published_at: '2010-11-12',
    publication_date_status: 'Official page displays 2010-11-12.', retrieved_at: '2026-11-16',
    source_level: 'A_official_contemporaneous_ticket_remedy_notice_directly_opened',
    observed_via: 'Directly opened official notice. It concerns people holding an already exchanged numbered ticket from the 2010-10-11 Tokyo Heavy Rotation nationwide handshake who could not complete one or more handshakes. It allows use at listed Beginner regional events including Hiroshima on 2010-11-21; the old ticket must be exchanged at a designated transfer counter for that venue’s ticket. The transfer is limited to a group handshake with two members actually working that venue, not an individual member-selectable handshake. The notice does not identify anyone who used this route, establish how many did, or guarantee a named member.',
    content_sensitivity: 'Period-specific ticket remedy and group-handshake access; do not generalize to all ticket holders or later events.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[2]],
    retrieval_status: 'Official page directly opened. Eligibility, eligible dates, venue-counter exchange and two-member group-handshake restriction were legible; actual use and number of eligible fans remain unknown.',
  },
];

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'AKB48官方2010-11-30事後報告確認「Beginner」AKB祭り廣島活動已舉行；連同2010-11-16事前公告，可將場次定於11月21日廣島グリーンアリーナ。報告記載抵達後由高橋みなみ居中開始彩排、小嶋陽菜較預期早準備，之後有迷你live、しゃもじ物ボケ挑戰及研究生參加的「消毒液とシュシュ」環節。小嶋原因是作者猜想，不當作事實；研究生沒有在該文逐名列出。',
    source_ids: ['AKB15-S954', ids.sources[0]], event_date: '2010-11-21', known_since: '2010-11-30',
    date_precision: 'The after-action report is dated 2010-11-30 and calls the event recently held; the exact 2010-11-21 event date is supplied by the official 2010-11-16 advance notice AKB15-S954.',
    verification_status: 'Official advance schedule and directly opened official event report; actual event completion and the two specifically named backstage work observations are confirmed. The final full handshake cast and individual fan interactions remain unknown.',
    valid_from: '2010-11-21', valid_to: '2010-11-21', content_sensitivity: 'Named members’ public-work observations; do not infer private motives or fan interactions.',
    scope: 'Count only Takahashi and Kojima as date-specific named presences because the after-action report identifies them in context. Do not promote all twelve scheduled names to actual attendees. Do not turn the author’s guess about Kojima’s excitement into a verified mental state; the research students’ group skit has no named individual cast.',
  },
  {
    id: ids.claims[1],
    claim: '同一官方事後報告展示婦女、兒童及家庭優先區，並回覆輪椅使用者可參加及握手時獲優先安排；作者又稱現場有不少年幼粉絲，但沒有年齡或人數統計。作者亦稱該場到訪人數創過去紀錄、並承認徹夜排隊、垃圾及整理券呼び込み秩序出現問題，表示會增加垃圾袋與清潔人手。這些是單篇主辦方回顧和作者觀察，沒有數字、分母或代表性調查。',
    source_ids: [ids.sources[0]], event_date: '2010-11-21', known_since: '2010-11-30',
    date_precision: 'Official post-event report dated 2010-11-30; exact event date is linked through official schedule AKB15-S954.',
    verification_status: 'Direct official organizer-side post-event description; no numerical crowd count, accessibility outcome audit or attendee survey is given.',
    valid_from: '2010-11-21', valid_to: '2010-11-21', content_sensitivity: 'Public accessibility and crowd-operation concerns; avoid spectacle and universalizing fan behaviour.',
    scope: 'The report’s “record” is unquantified and its operation issues are organizer-reported. The advance notice prohibited overnight queuing. Do not imply that all fans littered, queued overnight, violated rules, encountered the same barrier, or received a guaranteed wheelchair wait time.',
  },
  {
    id: ids.claims[2],
    claim: 'AKB48官方2010-11-12公告為持有10月11日東京《ヘビーローテーション》全國握手會已換領編號整理券、但未能完成全部握手的參加者，列出11月21日廣島等可用《Beginner》全國握手會的指定替代場次。舊券須在會場的「東京整理券振替引換所」換成當地券；只能參加當天實際工作的兩名成員組成的團體握手，不是個別選人。公告不能證明任何人使用此路線或與指定成員握手。',
    source_ids: [ids.sources[1]], event_date: '2010-11-21', known_since: '2010-11-12',
    date_precision: 'Official remedy notice dated 2010-11-12, nine days before the listed Hiroshima option.',
    verification_status: 'Direct official ticket-remedy notice; eligible prior-ticket group, Hiroshima as an option and venue exchange procedure are documented. Actual redemption remains unknown.',
    valid_from: '2010-11-12', valid_to: '2010-11-21', content_sensitivity: 'Period-specific participation eligibility; no claim of individual interaction or entitlement beyond the notice.',
    scope: 'This is a narrow remedy for prior Tokyo ticket holders, not a general Hiroshima ticket, not a guarantee of travel or entry, and not a member-selectable handshake. The actual Hiroshima roster used for the two-person group is not reconstructed here.',
  },
];

const memberIds = cast.map((row) => row.identity.id);
const memberNames = cast.map((row) => row.name);
const event = {
  id: ids.event, generation: null,
  group_relation: 'Completed Hiroshima date within the Beginner nationwide handshake series; kept separate from its 2010-11-16 advance schedule and from other regional dates.',
  member_ids: memberIds, member_names_ja: memberNames, event_date: '2010-11-21', known_since: '2010-11-30',
  kind: 'completed_regional_handshake_mini_live_nemousu_segment_and_access_report',
  source_ids: [...ids.sources, 'AKB15-S954'], claim_ids: ids.claims,
  verification_status: 'The official 2010-11-30 staff report confirms the Hiroshima event took place; the advance schedule supplies the exact date and published roster. The report specifically names two members in preparation/rehearsal observations; all other actual attendance and individual handshake outcomes remain unknown.',
  actual_attendance: 'Event completion is confirmed. 高橋みなみ and 小嶋陽菜 are the only individually counted date-specific presences in this batch, based on the official after-action report. The report calls attendance a record but supplies no count. It does not verify the full handshake cast, audience total or any player’s attendance.',
  playability: 'research_only; a character with an eligible ticket may weigh travel to Hiroshima, a Sunday shift, school, caregiving, public transport and crowd tolerance. A person holding an eligible unused 2010-10-11 Tokyo Heavy Rotation ticket could consider the documented transfer-counter route, but only as a two-member group handshake. Women/children/families and wheelchair users may encounter the officially described priority arrangements; exact waits or outcomes are not guaranteed. The character may attend only part of the mini-live, leave, skip an overnight queue, decline merchandise or travel, or read the organizer’s report later. No ticket, attendance, member selection or personal interaction is assumed.',
  related_event_ids: ['akb-2010-beginner-hiroshima-national-handshake', 'akb-2010-beginner-national-handshake-regional-schedule', 'akb-2010-beginner-single-release'],
  scope_note: 'Keep the planned twelve-person handshake list from AKB15-S954 separate from actual attendance; only Takahashi and Kojima are named in the official after-action account, and their cited work is rehearsal/preparation, not a confirmed handshake with a player. The record-high statement has no number. Accessibility, young-fan presence and crowd issues are organizer observations, not a representative survey. This research task adds no merchandise or ticket price because the direct goods page was not retrieved.',
};

const memberEventRows = cast.map(({ name, slug, identity, year, kind, role }) => ({
  id: `akb15-member-h341-${slug}-beginner-hiroshima-2010-11-21`, generation: year.generation, cohort: year.cohort_label,
  member_id: identity.id, member_name_ja: name, event_date: '2010-11-21', announcement_date: '2010-11-16', known_since: '2010-11-30',
  kind, participation_role: role, topic_group: ids.topic, related_event_id: ids.event,
  related_event_ids: [ids.event, 'akb-2010-beginner-hiroshima-national-handshake', 'akb-2010-beginner-national-handshake-regional-schedule'],
  source_ids: ['AKB15-S954', ids.sources[0]], claim_ids: [ids.claims[0]],
  verification_status: 'Official schedule establishes the date and maps the abbreviated surname in the after-action report to the named planned member; the report itself describes this member’s event preparation/rehearsal. This is not evidence of an individual handshake or private response.',
  content_sensitivity: 'public_group_event_work; exclude the staff author’s inferred private motive and do not invent member-to-player dialogue',
  member_year_counted: true, research_target_tier: year.assigned_priority_groups.includes('historical_kami8') ? 'historical_kami8_8_topics' : year.generation >= 1 && year.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  playability: 'research_only; a fictional viewer may notice this backstage preparation only through a later official report, may attend the mini-live without knowing the rehearsal detail, may miss the event, or may remember the access route rather than any member. This point appearance grants no proof of personal recognition or affection.',
  date_precision: 'The official report published 2010-11-30 refers to the recent Hiroshima event; the official 2010-11-16 schedule identifies it as 2010-11-21. This is a date-specific work observation, not a continuous membership boundary.',
  scope_note: 'One shared event-work topic. For 小嶋陽菜, retain only the staff narrator’s reported earlier preparation; the sentence suggesting she was excited is speculation and not stored as a member fact.',
}));

const matrixRow = {
  id: ids.matrix, subject: '2010廣島「Beginner」AKB祭り：事後可及安排、粉絲秩序與前次東京未消化整理券補救路線', year_range: '2010-11-12/2010-11-30',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB48官方11月16日公告是預告名單與入場規則；11月30日事後報告確認活動完成並記錄兩名具名成員的彩排／準備、迷你live、ネ申環節、輪椅優先握手及主辦方觀察的場務問題。官方11月12日另列前次10月11日東京《ヘビーローテーション》未消化整理券可換至廣島等指定場次，但只限兩人團體握手。沒有全體實到名單、數字出席統計、個人觀眾證言或玩家實際使用證據。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '如未來實裝，需分清11月16日預告與11月30日事後報告；只有正式公布的活動券／前次合資格未消化券可進場。按區域距離、公共交通、休假、學校、照護、兒童同行、輪椅優先需求及擁擠接受度建模；可改票路線、去或不去、提早離場、只看部分、遵守不得徹夜排隊、於事後才讀官方報告。輪椅優先安排及家庭優先區有官方描述但無等待時間或實際個人結果；官方所稱最高人數無數值，垃圾／徹夜／整理券秩序問題只屬主辦方事後觀察。不得把十二人預告名單變成實到名單、把兩名彩排具名者寫成握手對象、把主辦方觀察當觀眾調查、或保證成員指定、入場及互動。全部仍research-only，未接runtime／存檔／replay。',
  evidence: [...ids.sources.map((id) => `${corpus}/sources.json#${id}`), `${corpus}/sources.json#AKB15-S954`, ...ids.claims.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${ids.event}`, `${corpus}/events.json#akb-2010-beginner-hiroshima-national-handshake`, ...memberEventRows.map((row) => `${corpus}/member-events.json#${row.id}`), ...cast.map(({ identity }) => `${chronology}/member-year-coverage.json#${identity.id}@2010`), `${chronology}/member-roster-register.json#2010-11-21-hiroshima-rehearsal-named-work`, 'docs/research/akb-2010-beginner-hiroshima-access-after-action-and-ticket-remedy-h341.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one distinct completed event linked to the existing scheduled Hiroshima event, two directly named member-work topics, and one prior-ticket transfer route. No identity or person-year is added; all player routes remain research-only.',
};

const reportPath = 'docs/research/akb-2010-beginner-hiroshima-access-after-action-and-ticket-remedy-h341.md';
const report = `# H341｜廣島「Beginner」握手會：事後可及安排、粉絲秩序與舊券補救路線

**研究日期：2026-11-16｜資料狀態：AKB48官方11月16日事前公告與11月30日事後報告可直讀；11月12日舊券補救公告可直讀。活動完成、預告陣容、具名工作、主辦方觀察和虛構玩家路線分開記錄。**

## 先分清「預定」和「後來報告」

AKB48於2010年11月16日公布「Beginner」通常盤全國握手會中國場，預定11月21日在廣島グリーンアリーナ舉行。公告列出12名預定握手成員和6名協助的研究生，並給出換券及活動時間、隨機區域、同行者一起換券、有限的女性／兒童優先區、公共交通與禁止徹夜排隊等規則。它是行前公告，不是實到記錄。[AKB48官方事前公告](https://www.akb48.co.jp/news/detailpage/5239)

11月30日的官方「広島握手会イベントレポ」確認活動已舉行。報告說到場後以高橋みなみ為中心開始彩排，也記載小嶋陽菜比作者預期更早準備；作者猜想她「大概也很期待」，這是作者推測，不當成小嶋本人說過或感受到的事。報告接著描述迷你live、用しゃもじ做物ボケ的「ネ申」環節，以及研究生參加的「消毒液とシュシュ」。但文中沒有列出完整實到握手成員表；本批只記錄報告直接提到的兩名成員工作，不把其餘預告名單提升為實到名單。[AKB48官方事後報告](https://www.akb48.co.jp/news/detailpage/6328)

## 讓家庭同行與行動需求進入玩法

官方報告展示女性、兒童與家庭優先空間，並回覆輪椅使用者可以參加，握手時會優先安排。這是一條官方曾公開的可及安排，適合成為玩家詢問或選擇優先服務的入口；來源沒有提供實際等待時間、個別服務完成紀錄或完整無障礙設施清單，因此玩法不能保證每位玩家都得到相同結果。

官方作者亦說場內有不少年幼粉絲，但沒有年齡統計；他稱此次是到場人數紀錄，卻沒有報出數字。報告同時承認徹夜排隊、垃圾與整理券呼び込み秩序出現問題，並提到有粉絲主動拾垃圾，主辦方打算增加垃圾袋和清潔人手。這些是主辦方的現場觀察，不是全場問卷，也不能推成「粉絲都不守規矩」或普遍擁擠程度。

## 前一次未完成，不一定只能當作遺憾

11月12日的官方公告提供一條相鄰事件路線：在10月11日東京《ヘビーローテーション》全國握手會已換領編號整理券、但未能完成握手的指定參加者，可把該票帶到包括11月21日廣島在內的後續指定場次，於專用窗口換成當地整理券。補救只適用於符合公告資格的舊券，並且是當地兩名實際工作成員的團體握手，不是個別指定成員。[AKB48官方換券公告](https://www.akb48.co.jp/news/detailpage/5245)

這條歷史連結可以寫成「前一場剩下的票，是否值得為廣島重新排交通」：角色可能持有合資格舊券、另有普通活動券、沒有任何票，或只聽朋友提到。是否能用舊券、是否能請假和負擔交通仍分開判斷；不能預設任何玩家中籤、入場或見到推し。

## 可供遊戲研究的生活條件分支

- 廣島附近的學生拿著合資格活動券，衡量週一課堂和回程列車；可以只看迷你live、參加活動、提前離場，或乾脆留在家等朋友轉述。
- 帶孩子的家庭可以查看有限的優先區規則；希望同行者留在同一區域，就需留意事前公告的同時換券安排。孩子是否真的喜歡AKB、家人是否願意同行，都由玩家生活史決定。
- 輪椅使用者看到官方公布優先握手安排，可以決定詢問工作人員、只進入可行的活動區域、由同行者了解流程，或因交通與人潮不去；研究資料不預設實際接駁或等待結果。
- 從遠方來的人可選公共交通，不可把禁止徹夜排隊改寫成一種「搶先」獎勵。主辦方事後提到曾出現徹夜排隊和整理券呼び込み問題，玩家可遵守規則、遇到秩序疑慮時詢問工作人員，或放棄排隊。
- 持有10月11日東京舊券者可以比較去廣島、選其他公告替代日期，或因工作／家庭不便放棄；沒有舊券者仍可依廣島場原本的通常盤活動券路線判斷，但兩種資格不能混寫。

以上選擇是原創玩家情境，不是歷史參加者證言。角色也可未入坑、略過握手活動、幾年後才讀官方回顧，或完全不以成員握手為興趣。此批不設好感加成、不創作具名成員對玩家的反應，也不以花錢、排通宵或忽視安全作為成功條件。

## 成員資料與驗收邊界

- 事後報告直接提到高橋みなみ和彩排的關係，以及小嶋陽菜的準備時間；只為兩人新增同一場共享題材和11月21日日期限定工作存在，不延伸成連續在籍日期或個別握手。
- 官方事前預定12名握手成員仍保留在原活動預告紀錄；6名研究生的協助安排不等於6名握手成員。事後提及研究生參與短劇，但沒有可按來源逐一確認的個人名單。
- 本批新增2來源／3主張／1個完成活動／2名成員共享年度題材／2筆日期限定presence；沒有新增身份或人年。總數1,426來源／1,432主張／1,092團體事件／4,080成員事件候選；421身份、991已核人年（完整分母unknown）、2,625日期事實。matrix 329列（328 checks／312 gap／16 partial／1 reference／0 full）。
- 指定研究validator將於套用後執行。本稿路線仍為research-only，沒有連接runtime、存檔、replay或凍結0.11。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h341-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), reportPath]) {
  const original = path.resolve(root, file);
  if (existsSync(original)) copyFileSync(original, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
data.events.push(event);
data.memberEvents.push(...memberEventRows);
const scheduleSource = data.sources.find((row) => row.id === 'AKB15-S954');
assert(scheduleSource, 'H341 requires the original official Hiroshima schedule source.');
scheduleSource.claims = [...new Set([...(scheduleSource.claims ?? []), ids.claims[0]])];
const scheduled = data.events.find((row) => row.id === 'akb-2010-beginner-hiroshima-national-handshake');
assert(scheduled, 'H341 requires the existing advance-schedule event.');
scheduled.related_event_ids = [...new Set([...(scheduled.related_event_ids ?? []), ids.event])];

for (const { name, identity, year, kind, slug } of cast) {
  identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
  identity.source_ids = [...new Set([...identity.source_ids, 'AKB15-S954', ids.sources[0]])];
  identity.membership_intervals_verified.push({
    activity_presence_at: '2010-11-21', valid_from: null, valid_to: null, source_ids: ['AKB15-S954', ids.sources[0]],
    interval_type: 'date-specific backstage preparation/rehearsal mentioned in the official post-event report; no continuous membership interval inferred',
    verification_status: 'Official post-event report names this member in preparation/rehearsal context; the advance schedule links its Hiroshima event to 2010-11-21. No handshake with a player is inferred.',
  });
  identity.roster_source_status += '; H341 supports a named 2010-11-21 Hiroshima event-work point presence from the official after-action report; this does not verify a personal handshake or extend membership dates';
  identity.member_event_candidates.push({
    id: `akb15-member-h341-${slug}-beginner-hiroshima-2010-11-21`, event_date: '2010-11-21', event_year: 2010,
    kind, topic_group: ids.topic, source_ids: ['AKB15-S954', ids.sources[0]], verification_status: 'Official report names an event-work preparation/rehearsal observation; no player interaction or continuous membership boundary is inferred.',
    counted_toward_member_year_target: true,
  });
  year.counted_topic_ids.push(ids.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  data.roster.date_evidence.push({
    member_id: identity.id, cohort_label: year.cohort_label, cohort_path_labels: [year.cohort_label], fact_type: 'date_specific_public_activity_presence',
    date_value: '2010-11-21', date_precision: 'day', source_ids: ['AKB15-S954', ids.sources[0]],
    status: 'Official after-action report names this member in backstage event-work context; AKB15-S954 supplies the event date. This is not a handshake or a continuous membership record.',
    interpretation: `One date-specific public-event work observation for ${name}; it does not verify a continuous membership start/end or a fan interaction.`,
  });
  const cohort = data.roster.cohorts.find((row) => row.cohort_label === year.cohort_label);
  assert(cohort, `H341 roster cohort ${year.cohort_label} is missing.`);
  cohort.date_specific_presence_fact_count += 1;
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.updated_at = '2026-11-16';
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.updated_at = '2026-11-16';

data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], data[key]);
const latest = 'H341: The 2010-11-21 Beginner Hiroshima event is separated from its advance schedule and linked to the official after-action report and a narrow prior-ticket transfer route. Only Takahashi and Kojima are counted as named event-work presences; accessibility and crowd-operation statements remain organizer observations without attendee counts. All player routes remain research-only.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: data.coverage.counts.verified_member_year_denominator,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 2, latest_batch_claims_added: 3,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: 2, latest_batch_member_event_candidates_added: 2, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 2, latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: memberNames,
  latest_batch_member_year_pairs: memberNames.map((name) => `${name}@2010`), latest_batch_topic_counts: { [ids.topic]: 2 }, latest_batch_date_presence_facts_added: 2,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H341 data ingested; run the permitted R15 research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H341', added: { sources: 2, claims: 3, groupEvents: 1, groupEventsUpdated: 1, memberTopics: memberEventRows.length, identities: 0, personYears: 0, dateFacts: memberEventRows.length }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.memberEvents.length, identities: data.coverage.counts.unique_member_identity_records, personYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, memberYears: cast.map(({ name, year }) => ({ name, topics: year.counted_topic_count, target: year.required_topic_count, reference: year.reference_topic_count })), backup: backupDir, report: reportPath }, null, 2));
