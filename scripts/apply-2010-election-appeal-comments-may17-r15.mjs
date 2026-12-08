import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const sourceId = 'AKB15-S405';
const claimId = 'AKB15-C388';
const eventId = 'akb-2010-election-appeal-comment-distribution-2010-05-17';

const source = {
  id: sourceId,
  title: 'AKB48官方：2010-05-17總選アピールコメント名單及DMM觀看條件',
  url: 'https://www.akb48.co.jp/news/detailpage/5604',
  published_at: '2010-05-17',
  publication_date_status: 'Official news page is dated 2010-05-17; no publication time is shown.',
  retrieved_at: '2026-10-26',
  source_level: 'A_official_contemporaneous_daily_video_distribution_notice',
  observed_via: 'Opened the official notice. Its lead sentence says the following three names, but the body visibly lists six people across AKB48 Team A, K, B, research students, SKE48 Team S, and Team KII. It lists three viewing routes for free viewing by registered users: AKB48 LIVE!! ON DEMAND monthly members, DMM.com free members, or email registration to the AKB48 newsletter on the election special page. The notice specifies 1MB streaming, no 3MB stream, and no download. These are the notice’s stated routes and stream terms for this dated page, not proof of playback, universal availability, total account cost, device compatibility, or access in every region.',
  content_sensitivity: 'public_campaign_member_listing_and_video_access_metadata; no video, transcript, photograph, or private member response copied',
  claims: [claimId],
};

const claim = {
  id: claimId,
  claim: 'AKB48官方2010-05-17的「総選挙アピールコメント配信メンバー」頁首句稱以下「3名」，正文卻逐項列出六名：AKB48チームA前田亜美、チームK宮澤佐江、チームB増田有華、SKE48チームS矢神久美、チームKⅡ向田茉夏、AKB48チーム研究生山内鈴蘭。頁面列出的免費觀看登記路徑為AKB48 LIVE!! ON DEMAND月額會員、DMM.com免費會員，或在總選特設頁登記AKB48版電子郵件；同頁稱影片採1MB串流、不提供3MB版本及下載。標題／首句的三人與正文六名不一致，保留為頁面內部矛盾；個別具名只證明官方頁將其列入當日配信名單，不證明特定玩家實際觀看、每條路徑的總費用、裝置支援或地域可用性。',
  source_ids: [sourceId],
  event_date: '2010-05-17',
  known_since: '2010-05-17',
  date_precision: 'Official page is dated 2010-05-17; the page gives no publication time or timezone.',
  verification_status: 'verified_official_page_body_lists_six_names_but_lead_says_three; access_routes_and_stream_terms_are_page_specific',
  scope: 'The six body-list entries are saved as named distribution candidates with a page-internal count conflict. The notice is not a complete candidate roster, a ballot-rights rule, a viewing log, an individual video transcript, or proof that a player could connect. Do not infer total cost, successful playback, download access, or all-region availability.',
};

const people = [
  { id: 'akb-person:d3e528ee5c4d', name_ja: '前田亜美', generation: 7, cohort: '7期', intervalSource: 'staged' },
  { id: 'akb-person:6e30a19da54e', name_ja: '宮澤佐江', generation: 2, cohort: '2期', intervalSource: 'staged' },
  { id: 'akb-candidate:2ki-masuda-yuka', name_ja: '増田有華', generation: 2, cohort: '2期', intervalSource: 'discovery' },
  { id: 'akb-candidate:ske-team-s-yagami-kumi', name_ja: '矢神久美', generation: null, cohort: 'SKE48 チームS', intervalSource: 'new_discovery' },
  { id: 'akb-candidate:ske-team-k2-mukaida-manatsu', name_ja: '向田茉夏', generation: null, cohort: 'SKE48 チームKⅡ', intervalSource: 'new_discovery' },
  { id: 'akb-person:cf99e21c2a6c', name_ja: '山内鈴蘭', generation: 9, cohort: '9期', intervalSource: 'staged' },
];

const presence = (person) => ({
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2010-05-17',
  interval_type: 'date-specific official election appeal-comment distribution listing; confirms only that the official dated page named the person under the printed team or trainee label, not formal accession, full roster, or a continuous membership interval',
  source_ids: [sourceId],
  verification_status: 'verified_official_named_distribution_listing_on_2010-05-17; page lead says three while its body lists six',
});

const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
for (const person of people.filter((row) => row.intervalSource === 'staged')) {
  const row = staged.find((item) => item.id === person.id && item.name_ja === person.name_ja);
  if (!row) throw new Error(`Missing staged canonical member ${person.name_ja} (${person.id})`);
  row.source_ids = [...new Set([...(row.source_ids ?? []), sourceId])];
  row.membership_years_verified = [...new Set([...(row.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
  row.membership_intervals_verified ??= [];
  if (!row.membership_intervals_verified.some((item) => item.activity_presence_at === '2010-05-17' && item.source_ids?.includes(sourceId))) {
    row.membership_intervals_verified.push(presence(person));
  }
  row.verification_status = `${row.verification_status ?? 'staged_secondary_requires_interval_review'}; ${person.name_ja}: official 2010-05-17 campaign distribution page lists the member under a team/trainee label; date-specific presence only, no continuous interval inferred`;
}
write(stagedPath, staged);

const discoveriesPath = `${base}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const masuda = discoveries.find((item) => item.id === 'akb-candidate:2ki-masuda-yuka' && item.name_ja === '増田有華');
if (!masuda) throw new Error('Missing existing 増田有華 source-discovery row');
masuda.source_ids = [...new Set([...(masuda.source_ids ?? []), sourceId])];
masuda.membership_years_verified = [...new Set([...(masuda.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
masuda.membership_intervals_verified ??= [];
if (!masuda.membership_intervals_verified.some((item) => item.activity_presence_at === '2010-05-17' && item.source_ids?.includes(sourceId))) {
  masuda.membership_intervals_verified.push(presence(people.find((person) => person.name_ja === '増田有華')));
}
masuda.verification_status = `${masuda.verification_status}; official 2010-05-17 campaign distribution page lists 増田有華 under Team B; date-specific presence only, no continuous interval inferred`;

for (const person of people.filter((row) => row.intervalSource === 'new_discovery')) {
  const old = discoveries.find((item) => item.id === person.id);
  const addition = {
    id: person.id,
    name_ja: person.name_ja,
    cohort: person.cohort,
    cohort_labels: [person.cohort],
    source_ids: [sourceId],
    verification_status: `official 2010-05-17 campaign page names ${person.name_ja} under ${person.cohort}; exact intake generation, accession, and continuous membership interval remain unresolved; page heading/body count conflict retained`,
    joined_at: null,
    last_enrolled_at: null,
    content_sensitivity: 'public_member_metadata',
    next_action: 'Verify the person identity and the cohort/team history from independent official sources; preserve this dated public-listing slice without inferring the join date, full team roster, or continuous membership.',
    membership_years_verified: [2010],
    membership_intervals_verified: [presence(person)],
  };
  if (old) {
    old.name_ja = addition.name_ja;
    old.cohort = addition.cohort;
    old.cohort_labels = [...new Set([...(old.cohort_labels ?? []), person.cohort])];
    old.source_ids = [...new Set([...(old.source_ids ?? []), sourceId])];
    old.verification_status = addition.verification_status;
    old.membership_years_verified = [...new Set([...(old.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
    old.membership_intervals_verified ??= [];
    if (!old.membership_intervals_verified.some((item) => item.activity_presence_at === '2010-05-17' && item.source_ids?.includes(sourceId))) old.membership_intervals_verified.push(presence(person));
  } else discoveries.push(addition);
}
write(discoveriesPath, discoveries);

const memberEventRows = people.map((person) => ({
  id: `akb15-member-election-appeal-comment-${person.id.split(':').at(-1)}-2010-05-17`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: '2010-05-17',
  announcement_date: '2010-05-17',
  known_since: '2010-05-17',
  kind: 'officially_listed_election_appeal_comment_distribution_member',
  topic_group: 'akb_2010_election_appeal_comments_2010-05-17',
  related_event_id: eventId,
  related_event_ids: [eventId],
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'official_2010-05-17_page_body_lists_the_named_person_for_daily_appeal_comment_distribution; lead_sentence_count_conflict_is_retained',
  content_sensitivity: 'public_campaign_member_listing_metadata',
  member_year_counted: true,
  research_target_tier: person.generation !== null && person.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_to_3_topics',
  playability: 'research_only; official listing is not proof the player saw the page, played the clip, had a compatible device, or could access the service from their region',
  date_precision: 'Official page date 2010-05-17; no publication time or timezone is stated.',
  scope_note: `Counts as one personal public-campaign listing topic for ${person.name_ja}; the official page lead says three while the body lists six. A listed appearance does not reproduce the video or prove playback. For the SKE48 team paths, exact numbered intake and continuous service dates remain unresolved.`,
}));
const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H55',
  subject: '2010-05-17逐日選舉アピールコメント名單、DMM觀看登記與串流限制',
  year_range: '2010',
  claim_ids: [claimId],
  research_status: 'Official dated notice lists six named distribution participants in its body but says three in its lead sentence; this internal count conflict is preserved. It lists DMM monthly member, DMM free member, or email registration as viewing paths and specifies 1MB streaming without 3MB or download. Six named date-specific member slices are linked, without claiming individual playback.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留官方2010-05-17頁首句「3名」與正文六位名單的內部矛盾；六位分別保存為日期限定具名配信名單候選，不推團體完整候選數。只記頁面列出的DMM月額會員、DMM免費會員、總選特設頁登記AKB48版郵件等觀看路徑，以及1MB串流、不提供3MB或下載；不推裝置／瀏覽器相容、網路／地域實際可用、總帳戶成本或個人已成功播放。AKB成員與SKE48隊伍成員掛回同一member-year表；兩位SKE個人的期別與連續在籍仍unknown，只建立官方所列チームS／チームKⅡ日期切片。每人該系列最多計一個2010 topic；不拆影片、名單、串流規格補題。全部research-only，runtime未接入。',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', `${base}/member-discoveries.json`, 'data/research/2026-10-25-member-chronology/member-year-coverage.json', 'docs/research/akb-2010-election-appeal-comments-may17.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. This supplements H53’s generic announcement with a dated named distribution page and its page-specific access instructions; it does not validate ballot entitlement or actual playability.',
};
const index = matrix.rows.findIndex((row) => row.id === 'H55');
if (index >= 0) matrix.rows[index] = matrixRow;
else matrix.rows.push(matrixRow);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'reference_study_only' || row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const report = `# 2010-05-17 總選アピールコメント逐日名單與觀看條件（H55）

**狀態：來源研究與原創遭遇稿／research-only。** H53記錄總選宣傳影片格式，H55補上當日具名名單及該頁列出的觀看路徑；不把頁面列名當作玩家播放證明，也不把觀看規格當作投票資格。

## 官方頁面記錄

- AKB48官方新聞頁標示日期為 **2010-05-17**，標題為「総選挙アピールコメント配信メンバー」。頁面開首寫「以下の3名」，正文則逐項列出六人：AKB48チームA **前田亜美**、チームK **宮澤佐江**、チームB **増田有華**、SKE48チームS **矢神久美**、チームKⅡ **向田茉夏**、AKB48チーム研究生 **山内鈴蘭**。保留「3名／六列名」矛盾，並以正文直接列名建立六筆日期限定候選。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5604)
- 同頁列出可免費觀看的登記途徑：AKB48 LIVE!! ON DEMAND 月額見放題會員、DMM.com 免費會員，或在總選舉特設頁登記AKB48版郵件地址。這些是該頁列出的路徑；不代表每種路徑總費用相同、所有人都可登記或海外網絡一定可連線。
- 頁面標示影片採 **1MB串流**，不提供3MB版本及下載。這只按來源原文保存規格，不推算實際檔案大小、流量費、手機型號、瀏覽器相容或影片後續留存。
- 這是發言／觀看名單，不是投票資格名單；同一系列在每位成員的2010年最多計一個topic。投票權和「ポニーテールとシュシュ」各版本的附贈內容必須另查。

## 六位成員日期切片

| 官方頁列名 | 頁面所列隊伍 | 身份及人年處理 |
|---|---|---|
| 前田亜美 | AKB48 Team A | 掛回7期既有canonical身份；只補2010-05-17這個公開名單日期，不推入團日或連續區間。 |
| 宮澤佐江 | AKB48 Team K | 掛回2期身份；補一個同日內容topic，不延伸有效期。 |
| 増田有華 | AKB48 Team B | 掛回來源發現的2期身份；補2010年日期切片，既有未核區間仍保留。 |
| 矢神久美 | SKE48 Team S | 以來源發現身份加入共用人年表；此頁支持隊伍標籤及單日列名，SKE期別、加入日和連續在籍均unknown。 |
| 向田茉夏 | SKE48 Team KII | 同用共用人年表；只保存官方標示的Team KII與單日列名，不推SKE期別或連續在籍。 |
| 山内鈴蘭 | AKB48研究生 | 掛回9期既有身份；只補公開名單日期，研究生身份不等於當日已升格。 |

六筆候選共用 akb_2010_election_appeal_comments_2010-05-17 一個topic group。頁面列名不重複計「影片一題、串流一題、觀看規則一題」。

## 原創玩家遭遇

2010年5月的一天，網站把新一批一分鐘アピールコメント排上選舉特設頁。午休只剩幾分鐘、家中電腦要共用、手機流量和網頁認證都未必配合；你可以先看名單、選一段已確認能開的影片、只記住一個名字，也可以關掉頁面去趕下一班車。頁面列出的帳戶路徑並不證明你的地區、裝置和網絡一定能播。

- **中學生在圖書館上網**：可以先讀官方列出的六個名字；若公開電腦不能播放或不適合登入帳戶，留待回家再看，或者只記下感興趣的成員。沒有成功播放，就不寫成「你看了她的影片」。
- **輪班中的上班族**：只有下班後才有空，可查看當天是否仍有可驗證的官方頁面；若找不到，就保留「看過名單」或直接錯過，不保證存檔一直存在。
- **只有功能手機／共用手機的人**：公告列1MB串流並排除3MB與下載，但沒有裝置表，所以遊戲按當時角色的實際頁面結果分流；無法播放、放棄或稍後從已核實媒體得知都成立。
- **海外新飯**：可以嘗試官方頁面列的電郵或DMM路徑，但沒有來源證明地域可用；未能登入時可只讀名單、等候其他有來源新聞或不參與。
- **一直支持某人的老飯**：可以只看熟悉成員，也可以趁每日名單留意新名字；不把播放行為換成投票承諾、消費回報或成員私下好感。

故事的記憶只跟隨角色實際看過的內容：只讀名單者記得名單；成功播放者才可記得那段公開影片；忙到錯過者可在速報、開票或同學談話時再接觸選舉。所有玩家分支均屬原創情境，非實際粉絲普查。

## 驗收與仍未知

- 新增1來源、1主張、1團體事件和6名具名成員候選；AKB四人掛回原身份，SKE兩人以官方列出的隊伍路徑進入同一共用人年表，沒有填入期別或連續在籍日期。
- 2010-05-17每一個具名候選只計一個共享系列topic；H55 history matrix維持gap，runtime未改。
- 仍未知：實際逐段上載或播放記錄、六人列表矛盾原因、總選完整參選人名冊、DMM各帳戶路徑的費用／地區與裝置支援、影片保存期及單獨投票資格。
- 沒有複製影片、截圖、文章全文或逐字發言；未跑build、遊戲測試、browser、runtime或舊檔replay。
`;
writeFileSync(resolve(root, 'docs/research/akb-2010-election-appeal-comments-may17.md'), report, 'utf8');

const eventsPath = `${base}/events.json`;
const event = {
  id: eventId,
  generation: null,
  member_ids: people.map((person) => person.id),
  member_names_ja: people.map((person) => person.name_ja),
  event_date: '2010-05-17',
  known_since: '2010-05-17',
  kind: 'official_daily_election_appeal_comment_distribution_roster',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'official_page_lists_six_named_people_in_body_but_lead_sentence_says_three; preserves page-internal discrepancy',
  actual_attendance: 'not_applicable; page lists video-distribution names but does not identify this player’s viewing or any in-person attendance',
  playability: 'research_only; a character may view a listed one-minute appeal if their actual registration path, device, network and region permit; may defer due to school/work/family timing, fail to reach the stream, read only the list, skip, or hear of the election later. No cost total, successful playback, vote, purchase, or private member relationship is assumed.',
  scope_note: 'The dated official notice’s lead says three names but its body lists six. Preserve both facts. It specifies DMM monthly-member, DMM free-member, or email-registration routes for free viewing and 1MB streaming only, with neither 3MB nor download. No device/browser/network/region guarantee, total account cost, later archive proof, ballot right, or individual player access is established.',
};
write(eventsPath, upsert(read(eventsPath), [event]));

const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
write(sourcePath, upsert(read(sourcePath), [source]));
write(claimPath, upsert(read(claimPath), [claim]));
const memberEventPath = `${base}/member-events.json`;
write(memberEventPath, upsert(read(memberEventPath), memberEventRows));

console.log(JSON.stringify({source: sourceId, claim: claimId, event: eventId, member_candidates: people.map((person) => ({name_ja: person.name_ja, member_id: person.id, cohort: person.cohort})), matrix: 'H55', runtime: 'unchanged'}, null, 2));
