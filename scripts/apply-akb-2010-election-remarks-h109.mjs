import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const milestones = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${milestones}/sources.json`);
const claims = readJson(`${milestones}/claims.json`);
const events = readJson(`${milestones}/events.json`);
const memberEvents = readJson(`${milestones}/member-events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const reportPath = resolve(root, 'docs/research/akb-2010-election-official-response-and-member-remarks-h109.md');

const sourceIds = ['AKB15-S616', 'AKB15-S617'];
const claimIds = ['AKB15-C605', 'AKB15-C606'];
const finalEventId = 'akb-2010-senbatsu-election-results';
const takahashiRowId = 'akb15-member-sousenkyo-2010-b74d55ad9b06';
const upsert = (list, row) => {
  const index = list.findIndex((entry) => entry.id === row.id);
  if (index >= 0) list[index] = row;
  else list.push(row);
};
const addUnique = (list, value) => [...new Set([...(list ?? []), value])];
const assertBatchState = (label, rows, ids) => {
  const present = new Set(rows.map((row) => row.id));
  const existing = ids.filter((id) => present.has(id));
  if (existing.length !== 0 && existing.length !== ids.length) {
    throw new Error(`Partial H109 ${label} state; refusing to mix batch versions: ${existing.join(', ')}`);
  }
};

assertBatchState('source', sources, sourceIds);
assertBatchState('claim', claims, claimIds);
const identity = readJson('data/research/2026-10-25-member-chronology/staged-members.json')
  .find((person) => person.name_ja === '高橋みなみ');
if (!identity || identity.id !== 'akb-person:b74d55ad9b06' || identity.cohort !== '1期') {
  throw new Error('H109 must resolve 高橋みなみ to the existing 1期 canonical identity');
}
const existingFinal = events.find((row) => row.id === finalEventId);
const existingTakahashi = memberEvents.find((row) => row.id === takahashiRowId);
if (!existingFinal || !existingTakahashi || existingTakahashi.topic_group !== 'akb_2010_senbatsu_election_final_results') {
  throw new Error('H109 needs the existing 2010 result event and Takahashi member-year topic');
}

const sourceRows = [
  {
    id: 'AKB15-S616',
    title: 'AKB48 Official Blog: 本日中間発表！（2010-06-02）',
    url: 'https://ameblo.jp/akihabara48/entry-10551767754.html',
    published_at: '2010-06-02',
    publication_date_status: 'Official blog page and dated election context identify the post as the 2010-06-02 mid-campaign statement.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_blog_statement_directly_accessed',
    observed_via: 'Directly retrieved the official AKB48 blog page. The management-side author records questions raised during the vote, including why it was not one-person-one-vote and concern for members; frames the event as an “all-star” vote, says the result determines only 17th-single positions rather than all of a member’s life, and says being outside the top 40 does not mean giving up. These are the author’s public framing and do not establish how common the concerns were or whether all members agreed.',
    content_sensitivity: 'public management statement; paraphrase; do not infer population-wide opinion or private member feelings',
    claims: ['AKB15-C605'],
  },
  {
    id: 'AKB15-S617',
    title: 'AKB48 Official Blog: 選抜総選挙を終えて（event 2010-06-09; published 2010-06-10）',
    url: 'https://ameblo.jp/akihabara48/entry-10558818317.html',
    published_at: '2010-06-10',
    publication_date_status: 'Direct page metadata records 2010-06-10T00:17:05+09:00; the text retrospectively describes the 2010-06-09 count event.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_blog_retrospective_directly_accessed',
    observed_via: 'Directly retrieved the official AKB48 blog page and its publication metadata (2010-06-10 00:17 JST). The article retrospectively describes the June 9 count event, reports 大島優子’s win, describes cinema simulcast and backstage/event context, and attributes brief public remarks to SKE48’s 大矢真那 and AKB48’s 高橋みなみ. The author says they could not hear the private exchange between 大島優子 and 前田敦子; no conversation is reconstructed. This is an official blog retrospective, not an independently captured full transcript or evidence of every member’s reaction.',
    content_sensitivity: 'public event report and attributed short statements; no private dialogue or inferred personal relationship',
    claims: ['AKB15-C606'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C605',
    claim: 'AKB48官方Blog於2010-06-02中間發表當日，記錄選舉開始後收到「為何不是一人一票」及對成員感到擔心等意見。管理方作者把投票描述為「全明星」式活動，表示結果決定的是17th單曲位置而非成員整段人生，並稱未進前40不等於必須放棄夢想。這是管理方的公開解釋與價值框架，不是對意見普遍程度、粉絲共識或成員內心狀態的證明。',
    source_ids: ['AKB15-S616'],
    event_date: '2010-06-02',
    known_since: '2010-06-02',
    date_precision: 'Dated official blog publication; statement concerns the ongoing 2010 election.',
    verification_status: 'directly_accessed_official_blog_public_statement; normative framing attributed to its author',
    valid_from: '2010-06-02', valid_to: null,
    content_sensitivity: 'public management statement; no individual private reaction',
    scope: 'Do not turn the quoted questions into a prevalence estimate. The 17th-single position boundary is the author’s framing. Voting entitlements remain separately governed by the year-specific evidence already recorded in AKB15-C391 and H76/H57 access records.',
  },
  {
    id: 'AKB15-C606',
    claim: 'AKB48官方Blog於2010-06-10發布開票翌日事後記錄，報道大島優子勝出，並把兩句短發言分別歸於SKE48的大矢真那與AKB48的高橋みなみ；其中後者原文為「私は何位でも高橋みなみは高橋みなみです！」。作者亦描述前田敦子與大島優子擁抱及流淚，並明言自己聽不到兩人之間說了甚麼。上述是官方Blog作者對6月9日當日所見及成員公開發言的歸因，不是完整逐字稿，也不能推定其他成員或所有粉絲有相同感受。大矢真那保留為SKE48群體脈絡，不新增到AKB 1–22期成員軸。',
    source_ids: ['AKB15-S617'],
    event_date: '2010-06-09',
    known_since: '2010-06-10',
    date_precision: 'The retrospective was published at 2010-06-10 00:17 JST, the day after the 2010-06-09 event.',
    verification_status: 'directly_accessed_official_blog_retrospective; named remarks attributed by the author; not an independent transcript',
    valid_from: '2010-06-09', valid_to: null,
    content_sensitivity: 'public event reporting; paraphrase aside from one brief attributed public line',
    scope: 'Attach 高橋みなみ’s attributed line to her existing 2010 election topic rather than counting the same night twice. Do not register SKE48 member 大矢真那 as an AKB cohort member. Do not invent private dialogue for the reported embrace.',
  },
];

const midpoint = {
  id: 'akb-2010-election-official-midpoint-response',
  generation: null,
  member_ids: [], member_names_ja: [],
  event_date: '2010-06-02', known_since: '2010-06-02',
  kind: 'official_management_response_to_public_election_concerns',
  source_ids: ['AKB15-S616'], claim_ids: ['AKB15-C605'],
  verification_status: 'dated official blog directly accessed; author’s public interpretation is kept distinct from a verified survey of fan opinion',
  actual_attendance: 'not_applicable',
  playability: 'research_only; if the player has a historically valid information route, they may read, discuss, disagree, defer or skip; no vote eligibility is implied',
  scope_note: 'One week after the first count update, the management-side author records questions about one-person-one-vote and concern for members. The post frames ranks as an all-star selection for 17th-single positions, not a complete judgment of a career. Neither the questions’ prevalence nor universal fan/member sentiment is established.',
};
upsert(events, midpoint);

const finalScopeSuffix = ' Official management retrospective also attributes brief public remarks to 高橋みなみ and SKE48’s 大矢真那; these enrich the same 2010 election event and do not create a second Takahashi topic. The author says the private words between 大島優子 and 前田敦子 were not heard, so none are invented.';
const finalEvent = {
  ...existingFinal,
  source_ids: addUnique(existingFinal.source_ids, 'AKB15-S617'),
  claim_ids: addUnique(existingFinal.claim_ids, 'AKB15-C606'),
  scope_note: `${(existingFinal.scope_note ?? '').replace(finalScopeSuffix, '').trim()}${finalScopeSuffix}`,
};
upsert(events, finalEvent);

const takahashiScopeSuffix = ' The official retrospective attributes one short public statement to 高橋みなみ; keep it within this existing election topic and do not infer a private player relationship or universal fan response.';
const takahashi = {
  ...existingTakahashi,
  source_ids: addUnique(existingTakahashi.source_ids, 'AKB15-S617'),
  claim_ids: addUnique(existingTakahashi.claim_ids, 'AKB15-C606'),
  reported_public_statement: {
    text_ja: '私は何位でも高橋みなみは高橋みなみです！',
    source_id: 'AKB15-S617', claim_id: 'AKB15-C606',
    attribution: 'official blog retrospective; part of the existing 2010 election topic, not an additional member-year count',
  },
  scope_note: `${(existingTakahashi.scope_note ?? '').replace(takahashiScopeSuffix, '').trim()}${takahashiScopeSuffix}`,
};
upsert(memberEvents, takahashi);

for (const row of sourceRows) upsert(sources, row);
for (const row of claimRows) upsert(claims, row);

const report = `# 2010年第2回選拔總選舉：中途的疑問與結果後的公開說話（H109）

**狀態：來源核實與故事設計草稿／research-only；未接入玩法。** 本批補充既有H49／H57的結果與開票渠道資料，不另建一套投票規則、不重複計算名次題材。

## 可核實的公開材料

| 時點 | 資料 | 來源層級與限制 |
|---|---|---|
| 2010-06-02，中間發表日 | AKB48官方Blog管理方作者記錄：「為何不是一人一票」及「成員令人擔心」等意見；作者把總選比作「全明星」投票，並表示名次只決定17th單曲位置、不是成員全部人生，未入前40也不代表要放棄夢想。 | 直接讀取官方Blog。這證明管理方公開說過甚麼，不能證明提問有多普遍、成員是否同意，亦非粉絲意見調查。 |
| 2010-06-09，開票日 | 官方歷史結果與ORICON同期報道確認大島優子31,448票第1、前田敦子30,851票第2，相差597票；H49保存結果，H57保存影院與「柱の会」先行抽選限制。 | 第2回選拔結果和渠道不在本批重複計數。影院名單、票價與每個地域實際放映仍有缺口。 |
| 2010-06-09開票；官方回顧於2010-06-10 00:17 JST發布 | 官方Blog作者把「私は何位でも高橋みなみは高橋みなみです！」歸於高橋みなみ，並引用SKE48成員大矢真那的自我介紹式發言；作者報告前田敦子與大島優子擁抱及落淚，同時明言聽不到兩人的私下交談。 | 直接讀取官方Blog及頁面發布時間戳。文章發布於開票翌日；發言按作者轉述保存，不冒充獨立錄音逐字稿；前田與大島的私下對話不寫入。大矢真那屬SKE48脈絡，不加入AKB期別成員名冊。 |

## 玩家故事草案：榜單之外的一年

初夏的一週，你可能正準備考試、在輪班間隙查看留言，或剛開始認識AKB。6月2日更新出現一場爭論：如果票數代表支持，為甚麼不能人人一票？官方Blog沒有做民調；它記錄的是管理方收到的提問，並把名次限定為一張單曲的位置。

- **手上有已核實的有效投票資格與可用投票權**：可按該年度的已證實規則使用；不以購買額推算有幾票，也不把票券資格、開票席位和影院入場混為一談。
- **沒有投票權、預算或時間**：可以讀到可及的中間消息、與朋友討論、只支持自己喜歡的表演，或完全略過。此分支不降粉絲身分，也不假設每個人都曾投票。
- **不認同用名次看成員**：選擇保留距離，關注舞台、公演或其他興趣；這個立場可以隨年月改變，亦可從未參與選舉。
- **只在結果後接觸**：6月9日，你先聽到大島優子以597票差距勝出，再讀到高橋みなみ的公開回應。玩家可以把這句話記成舞台上的自我定位、只記得名次，也可以不留下特別印象；個人感受是虛構玩家記憶，並非人人共識。
- **SKE48新粉**：官方回顧亦引述大矢真那的當晚發言，讓一個以SKE48為興趣入口的玩家留意到跨團體選舉。遊戲只描寫玩家怎樣聽聞，不捏造她與玩家的互動。

同一名AKB成員的結果與一句公開說話，仍共用同一個2010總選topic；高橋みなみ的句子補充既有資料，不再加一個「名場面」湊數。回顧記憶可以形成「投票派」、「看舞台多於看名次」、「只在新聞得知結果」、「當時無法參與」等路徑，沒有任何一條需要花錢或代表較忠誠。

## 資源與解鎖條件

- 選舉消息觸發應依玩家當時可用的資訊途徑與發現時間。來源沒有證明每個日本市町村、海外地區或每種設備都能即時讀到官方Blog；未知地方不可硬開同日推送。
- 2010年可用投票權的完整資格清單仍由H49／C391標示為未知。只有另有來源驗證資格時，模擬才可提供投票按鈕；抽選、入場和影院同步直播則依H57另行判定。
- 工作、課業、照顧責任、交通與可支配收入影響玩家是否接觸消息或參加可核實活動，不會改寫史實票數。結果消息可在稍後由另一條已證實來源進入玩家生活。
- 稍後回響可保留「曾經留意選舉／曾看過高橋公開回應」的個人記憶，不把成員的感謝或公開發言當成對玩家的私人愛意。

## 入庫與驗收界線

- 新增2個官方Blog來源、2項主張、1筆2010-06-02團體級公開聲明事件。
- 2010-06-09總選結果事件增補一份於6月10日00:17發布的官方回顧來源；高橋みなみ既有同一年度總選題材加上來源，不新增member-event列、不新增已核人年。SKE48的大矢真那只在團體層引用，不納入AKB cohort表。
- H109在驗收矩陣列為\`runtime_status=gap\`、\`runtime_verified=false\`。研究驗證不代表事件已接入遊戲或經實玩。
- 不新增投票資格、票價、投票次數、影院名單、地域可用性；不推斷官方留言所述問題的普遍程度，也不重演未聽到的成員私下對話。

## 來源

1. [AKB48官方Blog：本日中間發表！（2010-06-02）](https://ameblo.jp/akihabara48/entry-10551767754.html)
2. [AKB48官方Blog：選拔總選舉結束後（2010-06-10發布，回顧6月9日）](https://ameblo.jp/akihabara48/entry-10558818317.html)
3. [AKB48／ORICON：第2回選拔總選舉結果與影院同步直播報道](https://www.oricon.co.jp/news/77055/full/)（H49既有資料）
4. [AKB48官方歷代選拔總選舉結果索引](https://www.akb48.co.jp/sousenkyo/37thsingle/history.html)（搜尋索引可讀；現網址直接存取回404，H49已記錄限制）
`;
writeFileSync(reportPath, report, 'utf8');

const h109 = {
  id: 'H109',
  title: '2010年第2回選拔總選舉：管理方的中途說明與成員公開回應',
  year_range: '2010',
  claim_ids: claimIds,
  claim_source: `${milestones}/claims.json`,
  research_status: 'Two directly retrieved official blog entries document the management author’s June 2 framing of public concerns and a June 9 retrospective with attributed short remarks by 高橋みなみ and SKE48’s 大矢真那. The post does not measure concern prevalence or provide an independent full transcript.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the June 2 text as a management-side public interpretation, not survey data or proof of member agreement. It frames the outcome as positions on one single rather than a whole career; out-of-top-40 is not stated to end a dream. Attach 高橋みなみ’s June 9 line to the existing 2010 election topic, with no duplicate member-year topic. Keep 大矢真那 attributed to SKE48 and outside the AKB cohort axis. Preserve the official author’s explicit limit that the private words between 大島優子 and 前田敦子 were not heard; invent no dialogue. Do not infer any player ballot access, vote count, spending, local internet reach, theater attendance or cinema availability. Allow no-vote, no-spend, late-awareness, disagreement, deferral and opt-out routes. Research-only; runtime/save/replay not changed.',
  evidence: [
    ...sourceIds.map((id) => `${milestones}/sources.json#${id}`),
    ...claimIds.map((id) => `${milestones}/claims.json#${id}`),
    `${milestones}/events.json#akb-2010-election-official-midpoint-response`,
    `${milestones}/events.json#${finalEventId}`,
    `${milestones}/member-events.json#${takahashiRowId}`,
    reportPath.replace(`${root}\\`, '').replaceAll('\\', '/'),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds two directly accessed official blog sources, two claims and one new dated group event; enriches the existing 2010 Takahashi election topic without adding a member-event row or verified member-year. SKE48 context is not an AKB cohort record.',
};

for (const row of sourceRows) upsert(sources, row);
for (const row of claimRows) upsert(claims, row);
matrix.rows = matrix.rows.filter((row) => row.id !== 'H109');
matrix.rows.push(h109);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_verified === true).length;

writeJson(`${milestones}/sources.json`, sources);
writeJson(`${milestones}/claims.json`, claims);
writeJson(`${milestones}/events.json`, events);
writeJson(`${milestones}/member-events.json`, memberEvents);
writeJson('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({
  batch: 'H109', sources: sourceIds.length, claims: claimIds.length,
  groupEventsAdded: 1, finalResultEventsEnriched: 1,
  memberRowsAdded: 0, existingMemberRowsEnriched: 1,
  newVerifiedMemberYears: 0, matrix: matrix.counts,
  report: 'docs/research/akb-2010-election-official-response-and-member-remarks-h109.md',
}));
