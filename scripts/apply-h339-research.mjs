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

assert(data.sources.length === 1415 && data.claims.length === 1423 && data.events.length === 1089 && data.memberEvents.length === 4061, 'H339 corpus baseline changed; reconcile before applying.');
assert(data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null && data.roster.counts.member_date_evidence_facts === 2606, 'H339 chronology baseline changed.');
assert(data.matrix.counts.rows === 326 && data.matrix.counts.checks === 325 && data.matrix.counts.gap === 309 && data.summary.latest_research_batch === 'H338' && data.summary.research_validation_passed === 342 && data.summary.research_validation_failed === 0, 'H339 requires the passed H338 baseline.');

const ids = {
  sources: ['AKB15-S1417', 'AKB15-S1418', 'AKB15-S1419', 'AKB15-S1420'],
  claims: ['AKB15-C1424', 'AKB15-C1425'],
  event: 'akb-2010-sashiko-name-change-cm-prank',
  topic: 'akb_2010_sashiko_cm_prank_and_member_response',
  memberEvent: 'akb15-member-h339-sashihara-sashiko-cm-prank-2010-08-28',
  matrix: 'H339',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/5399',
  'https://ameblo.jp/sashihara-rino/entry-10632844186.html',
  'https://uranokazumi.hatenadiary.jp/entry/20100828/p1',
  'https://www.rbbtoday.com/article/2010/08/30/70173.html',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H339 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H339 claim, group-event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.id === ids.memberEvent || row.topic_group === ids.topic), 'H339 member topic already exists.');

const identity = data.coverage.members.find((row) => row.name_ja === '指原莉乃');
const year = data.coverage.member_years.find((row) => row.member_id === identity?.id && row.year === 2010);
assert(identity?.id === 'akb-person:5c726a530349' && year?.counted_topic_count === 5 && year.required_topic_count === 5 && !year.target_is_mandatory, 'H339 requires the existing Sashihara 2010 canonical member-year at its non-mandatory five-topic reference target.');
assert(!year.counted_topic_ids.includes(ids.topic), 'H339 topic is already counted for 指原莉乃.');

const sourceRows = [
  {
    id: ids.sources[0], title: 'AKB48官方：「さしこ」改名玩笑的說明', url: urls[0], published_at: '2010-08-29',
    publication_date_status: 'The directly opened AKB48 official news page displays 2010-08-29; no publication time or timezone is shown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_contemporaneous_campaign_clarification_directly_opened',
    observed_via: 'Directly opened the official AKB48 notice 「『さしこ』問題について」 dated 2010-08-29. It explains that the campaign arose from a joke after the nickname さしこ had gained visibility on Sashihara’s blog, explicitly says she was not arbitrarily renamed, and describes the commercial and profile/name-tag changes as a joke. It also says the member appeared to be unsettled by the scale of attention; preserve this as the official notice’s characterization, not an independently verified private feeling or a message from the member to a player.',
    content_sensitivity: 'Public campaign clarification about a named member; paraphrase only and keep attributed characterization separate from private fact.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ids.claims,
    retrieval_status: 'Official news page directly opened; date and clarification wording are legible. It confirms the intended joke, not audience size, individual reception, or every broadcast slot.',
  },
  {
    id: ids.sources[1], title: '指原莉乃オフィシャルブログ：「さしこ」廣告後的公開發言', url: urls[1], published_at: null,
    publication_date_status: 'The directly opened Ameba article body does not display its publication date. It is treated as an official member-authored post; exact post date is not asserted from the page itself.', retrieved_at: '2026-11-16',
    source_level: 'A_member_official_blog_post_directly_opened_public_statement',
    observed_via: 'Directly opened Sashihara’s official Ameba post titled 「さしこ」. The author playfully frames the name-change announcement in a 24-hour-TV commercial and asks readers for honest opinions. The post gives the author’s public wording, not evidence of a permanent legal/name change or private response to any individual reader; its page body has no visible date.',
    content_sensitivity: 'Public member-authored blog text; retain only limited factual paraphrase, with no invented direct member-player exchange.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Official member blog page directly opened and body text read; no original posting date is visible in the returned page.',
  },
  {
    id: ids.sources[2], title: '同期粉絲blog：2010-08-28通勤途中看到「さしこ」版CM', url: urls[2], published_at: '2010-08-28',
    publication_date_status: 'The directly opened Hatena article page is dated 2010-08-28; its displayed time is 00:00 and no reliable exact viewing time is given.', retrieved_at: '2026-11-16',
    source_level: 'C_contemporaneous_individual_fan_viewer_report_directly_opened',
    observed_via: 'Directly opened the 2010-08-28 personal Hatena entry 「さしこのくせに」. The author says they happened to see the さしこ version of the 「ヘビーローテーション」 commercial while travelling in a car, then gives their own positive reaction to the gag. This is one dated viewer account, not proof of the exact airing time, a national audience, or common fan sentiment.',
    content_sensitivity: 'Public individual fan response; limited paraphrase, no unrelated author profile details.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'The dated fan blog article was directly opened. It records the author’s own reported viewing and opinion only.',
  },
  {
    id: ids.sources[3], title: 'RBB TODAY同期報道索引：2010-08-28至29「24時間テレビ」CM與翌日說明', url: urls[3], published_at: '2010-08-30T11:59:00+09:00',
    publication_date_status: 'The search result displays 2010-08-30 11:59 JST. The article body returned a cache miss in this research pass; preserve the index-only status.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_entertainment_press_search_excerpt_direct_page_unavailable',
    observed_via: 'The RBB TODAY search result identifies an article dated 2010-08-30 11:59 JST. Its indexed text says the CM ran within the Aug 28–29 「24時間テレビ」 broadcast, reports that Sashihara’s Aug 29 blog clarified the name change was a surprise commercial, and notes that AKB48’s official blog also explained the prank. Direct article retrieval returned a cache miss; this is an attributed secondary-media excerpt, not an audience survey or transmission log.',
    content_sensitivity: 'Public contemporaneous entertainment-news summary; index excerpt only.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0], ids.claims[1]],
    retrieval_status: 'Search result exposes article date and a substantial summary; direct page open returned cache miss. Keep all secondary details attributed to RBB.',
  },
];

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'AKB48官方2010-08-29說明將「さしこ」名義宣傳解作玩笑：由既有暱稱與一句玩笑構思廣告，並明言並非擅自正式改名。2010-08-28一篇同期個人blog記錄作者通勤途中偶然看到「さしこ」版「ヘビーローテーション」CM，並留下自己認為這個小梗有趣的反應；RBB 2010-08-30索引摘要把CM放在8月28日至29日的「24時間テレビ」播出期間。這只能支持一名作者報告曾看見廣告與官方澄清玩笑的脈絡，不能證明所有地區／家庭都播到、精確播出時刻、正式改名或普遍粉絲反應。',
    source_ids: [ids.sources[0], ids.sources[2], ids.sources[3]], event_date: '2010-08-28/2010-08-29', known_since: '2010-08-28',
    date_precision: 'The individual viewer entry is dated 2010-08-28; RBB’s search excerpt places the campaign within the Aug 28–29 program window, and the directly inspected official clarification is dated Aug 29. Exact commercial airtime and filming date are unknown.',
    verification_status: 'Direct official clarification plus one directly opened contemporaneous viewer account; RBB corroborates the reported broadcast window through a search-index excerpt whose article body was unavailable.',
    valid_from: '2010-08-28', valid_to: '2010-08-29',
    content_sensitivity: 'Public member media campaign and one attributed fan response; no private relationship or broad sentiment inference.',
    scope: 'The one fan diary describes its author’s encounter only. Do not infer national reach, station feed, ratings, a formal or lasting name change, exact airing slot, or the author’s representativeness. The official notice attributes the joke to campaign planning; it is not the member privately responding to a player.',
  },
  {
    id: ids.claims[1],
    claim: '指原莉乃官方blog頁「さしこ」以玩笑語氣寫出CM中的改名宣布，並向讀者徵詢坦率意見；頁面本身未顯示發文日期。RBB的2010-08-30索引摘要稱指原在29日後續blog說明那是surprise commercial，AKB48官網亦於29日澄清是玩笑。保存為成員公開媒體發言與翌日澄清的內容鏈，不把頁面變成成員對任何玩家的私人對話、不推定其私下情緒，也不把一位粉絲blog的評價泛化。',
    source_ids: [ids.sources[0], ids.sources[1], ids.sources[3]], event_date: '2010-08-28/2010-08-29', known_since: '2010-08-29',
    date_precision: 'The member’s article page lacks a visible post date; the official clarification is dated 2010-08-29 and the RBB index dated 2010-08-30 reports the member’s Aug 29 follow-up.',
    verification_status: 'Member-authored official blog page was directly opened; official AKB clarification was directly opened; follow-up timing is additionally attributed to an RBB search-index excerpt.',
    valid_from: '2010-08-28', valid_to: '2010-08-29',
    content_sensitivity: 'Public member-authored wording and campaign clarification; no invented personal exchange or private emotional state.',
    scope: 'Keep the first-person blog text attributed to its public post and the later date attributed to RBB where needed. The source page has no visible publication timestamp. Reader comments, how many were posted, the member’s private feelings, and her interaction with any particular fan are unknown.',
  },
];

const groupEvent = {
  id: ids.event, generation: null, member_ids: [identity.id], member_names_ja: ['指原莉乃'],
  event_date: '2010-08-28/2010-08-29', known_since: '2010-08-28',
  kind: 'heavy_rotation_cm_temporary_sashiko_name_change_joke_and_public_clarification',
  source_ids: ids.sources, claim_ids: ids.claims,
  verification_status: 'The official AKB48 notice directly explains the short-lived name-change premise as a joke and denies a unilateral formal rename. Sashihara’s official blog gives her public framing; one contemporaneous fan blog directly reports seeing the CM on Aug 28; RBB’s Aug 30 indexed article places it in the Aug 28–29 program window and reports the Aug 29 follow-up. The RBB article body was not retrievable.',
  actual_attendance: 'No in-person venue attendance is involved. One fan-blog author dated 2010-08-28 says they saw the CM while travelling in a car; this is a single reported media encounter and does not establish broadcast reach or exact airtime.',
  playability: 'research_only; a player may see the short CM, hear a classmate repeat the apparent rename, read Sashihara’s public blog, see the official clarification later, miss the whole chain, or decide it is not for them. Local television access, household control, work/school timing and interest can shape exposure; no purchase, popularity gain, personal affection, or member reply is assumed.',
  related_event_ids: ['akb-2010-heavy-rotation-release'],
  scope_note: 'The public gag used the 「さしこ」 nickname for a 「ヘビーローテーション」 commercial and prompted a dated personal fan review. AKB48’s official notice says this was a planned joke and not a permanent or arbitrary name change. The fan blog is one viewer only; Sashihara’s public blog is not a private exchange with the player. Exact ad schedule, regional carriage, audience size and filming date remain unknown.',
};

const canonical = data.memberEvents.find((row) => row.member_id === identity.id);
assert(canonical, 'H339 requires an existing canonical member-event row for 指原莉乃.');
const memberRow = {
  id: ids.memberEvent, generation: 5, cohort: '5期', member_id: identity.id, member_name_ja: '指原莉乃',
  event_date: '2010-08-28', announcement_date: null, known_since: '2010-08-28',
  kind: 'named_member_featured_in_heavy_rotation_cm_temporary_nickname_campaign',
  participation_role: 'Featured in a 「ヘビーローテーション」 commercial using the temporary 「さしこ」 name-change premise; the official notice later clarified that it was a joke. A contemporaneous viewer says they saw the CM on 2010-08-28.',
  topic_group: ids.topic, related_event_id: ids.event, related_event_ids: [ids.event, 'akb-2010-heavy-rotation-release'],
  source_ids: ids.sources, claim_ids: ids.claims,
  verification_status: 'One contemporaneous fan account identifies the さしこ version of the Heavy Rotation CM and is dated Aug 28; Sashihara’s official blog and the AKB48 official clarification support the named campaign context. This is a media appearance/date slice only, not physical attendance, a legal rename or a continuous membership interval.',
  content_sensitivity: 'public_member_media_appearance_and_staged_campaign; no invented private feeling or member-to-player interaction',
  member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; a player might hear the apparent name-change news, see a brief CM, read the member’s public blog, later see the clarification, miss the chain, or ignore it. The account does not prove the player watched, commented, received a response, or felt a specific level of attachment.',
  date_precision: 'A contemporaneous fan entry dated 2010-08-28 says the author saw the CM; exact time, station feed, filming date and whether any other household received it are unknown.',
  scope_note: 'One shared 2010 member-work topic for 指原莉乃. The short-lived commercial gag is not a formal change to her legal or stage identity. Do not generalize the one fan’s positive reaction or use the public blog as a private reply to players.',
};

const matrixRow = {
  id: ids.matrix, subject: '2010指原莉乃「さしこ」CM改名玩笑：一名通勤觀眾、成員blog與翌日澄清', year_range: '2010-08-28/2010-08-30',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB48官方2010-08-29直接澄清這是玩笑；指原莉乃官方blog公開文章可直讀但未顯示日期；一位2010-08-28粉絲直接日誌記其通勤途中看到「さしこ」版「ヘビーローテーション」CM並表達個人好評。RBB 2010-08-30搜尋索引補充24時間テレビ播出窗及29日blog澄清，但原文cache miss。這是單一粉絲媒體接觸，不是正式改名或普遍反應。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '如未來實裝，可做成「聽聞傳言／偶遇短CM／看本人公開blog／遇到官網澄清／錯過／略過」的短連鎖；按2010當時所在地電視收訊、家庭電視控制權、通勤、學業／輪班及興趣決定接觸，允許延期與多年後回望。必須明言這是宣傳玩笑、並非正式改名；不得讓角色固化相信改名、不保證任一家庭看見CM、不推估觀眾或留言數、不創作本人私下回覆／好感、也不以消費或忠誠數值作唯一結果。目前以上分支均research-only，未接runtime／存檔／replay。',
  evidence: [...ids.sources.map((id) => `${corpus}/sources.json#${id}`), ...ids.claims.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${ids.event}`, `${corpus}/member-events.json#${ids.memberEvent}`, `${chronology}/member-year-coverage.json#${identity.id}@2010`, `${chronology}/member-roster-register.json#${identity.id}@2010`, 'docs/research/akb-2010-sashihara-sashiko-cm-prank-and-viewer-memory-h339.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One named 5期 member-year receives one additional sourced topic (5→6); the existing non-mandatory 5-topic reference target remains met. One same-day dated media encounter is added, not a physical presence claim or continuous membership interval. Research only.',
};

const reportPath = 'docs/research/akb-2010-sashihara-sashiko-cm-prank-and-viewer-memory-h339.md';
const report = `# H339｜指原莉乃「さしこ」CM：一則改名玩笑如何走過觀眾、本人blog與翌日澄清

**研究日期：2026-11-16｜資料狀態：AKB48官網、指原莉乃本人blog及一位粉絲的2010-08-28日誌可直讀；RBB TODAY的2010-08-30報道只用搜尋索引，原頁cache miss。資料描述一個短期宣傳玩笑與單一觀眾經驗，不是正式改名或普遍粉絲反應。**

## 三層史料，不把玩笑寫成正式身分改變

2010-08-29，AKB48官網刊出「『さしこ』問題について」。官網解釋，指原的blog已出現「さしこ」這個叫法，工作人員半開玩笑地提到把它當藝名，之後把這個玩笑發展成CM；官網明確澄清並非擅自改名，也把官網／事務所頁面與節目名札的替換描述為玩笑的一部分。[AKB48官方說明](https://www.akb48.co.jp/news/detailpage/5399)

指原的本人blog頁「さしこ」保留了另一個公開視角：文章以戲謔方式寫出CM裏的改名宣布，請讀者說出坦率看法。Ameba頁面本身沒有顯示發文日期，因此不補造時分；文章內容也只代表公開文字，不能推成成員對某一位玩家的私人回覆。[指原莉乃オフィシャルブログ](https://ameblo.jp/sashihara-rino/entry-10632844186.html)

同日粉絲觀察留下具體的接觸畫面。Hatena日誌在2010-08-28刊出「さしこのくせに」，作者說自己在移動中的車內偶然看見「さしこ」版「ヘビーローテーション」CM，並表示喜歡這個小玩笑。這證明的是一位作者報告自己的觀影，不是全日本都看到，也不是粉絲共識。[同期粉絲日誌](https://uranokazumi.hatenadiary.jp/entry/20100828/p1)

RBB TODAY於2010-08-30的索引摘要補上時間線：CM在8月28至29日「24時間テレビ」播出期間出現，指原於29日的blog後續解釋是驚喜廣告。報道原頁在本輪cache miss，所以這部分保留為媒體索引歸因；不拿它當精確播出時刻或收視統計。[RBB TODAY搜尋索引](https://www.rbbtoday.com/article/2010/08/30/70173.html)

## 適合寫成短連鎖遭遇的原因

同一短CM可以先像真的改名消息，再由本人公開blog延長笑點，最後由官網澄清。不同人生有不同入口：

- 家中電視正播「24時間テレビ」的學生先看到CM，第二日和同學討論「真的叫さしこ嗎？」；稍後看官方說明，記住的可能只是一個笑點。
- 輪班者沒有看節目，返工途中聽同事提起；他可以找官方blog確認、把消息當普通宣傳看過就算，或完全不追。
- 一位已入坑的粉絲可跟那名通勤觀眾一樣喜歡這個小梗；新飯則可能先被「改名」標題吸引，之後才知道來自宣傳企劃。
- 居住地沒有接收到相關節目的人可能完全錯過；多年後從當年blog或剪報才遇到這段記憶，或仍不覺得有趣。

以上是原創選擇草稿，未接runtime。所有結果都不依賴購買CD、花錢投票或假設成員會回覆玩家；玩家可以相信片刻、查證、笑過、不同意、延後或不理會，並在生活事件中自然淡出或再接觸。

## 入庫與覆蓋

- 新增4來源／2主張／1團體事件；為指原莉乃既有canonical 5期身份增加1個2010年度共享topic，沒有新增身份或人年。她2010題材數由5增至6，原有非強制5題參考目標仍達標。
- 新增1筆單日「CM媒體畫面」presence，採2010-08-28粉絲日誌日期；它不表示指原當日在某個現場或地點，也不構成連續在籍區間。
- 官方宣布是玩笑；沒有長期藝名變更、全國接收、觀眾人數、留言量或全體粉絲反應的證據。RBB正文不可直讀，僅用其索引並清楚標示。
- H339事件仍research-only；runtime／存檔／replay／凍結0.11未改。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h339-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), reportPath]) {
  const original = path.resolve(root, file);
  if (existsSync(original)) copyFileSync(original, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
data.events.push(groupEvent);
data.memberEvents.push(memberRow);
data.coverage.members.find((row) => row.id === identity.id).member_event_candidates.push({
  id: memberRow.id, event_date: memberRow.event_date, event_year: 2010, kind: memberRow.kind, topic_group: ids.topic,
  source_ids: [...memberRow.source_ids], verification_status: memberRow.verification_status, counted_toward_member_year_target: true,
});
identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
identity.source_ids = [...new Set([...identity.source_ids, ...ids.sources])];
identity.membership_intervals_verified.push({
  activity_presence_at: '2010-08-28', valid_from: null, valid_to: null, source_ids: [ids.sources[0], ids.sources[2]],
  interval_type: 'date-specific on-screen media appearance reported by one contemporaneous viewer; no physical venue presence or continuous membership interval inferred',
  verification_status: 'one fan diary dated 2010-08-28 says its author saw the featured CM; official source identifies the staged campaign context; media appearance only',
});
identity.roster_source_status += '; H339 supports one 2010-08-28 on-screen CM appearance via a contemporaneous viewer report and official campaign clarification; no physical attendance or continuous membership interval inferred';

year.counted_topic_ids.push(ids.topic);
year.counted_topic_count = year.counted_topic_ids.length;
year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';

data.roster.date_evidence.push({
  member_id: identity.id, cohort_label: '5期', cohort_path_labels: ['5期'], fact_type: 'date_specific_public_activity_presence',
  date_value: '2010-08-28', date_precision: 'day', source_ids: [ids.sources[0], ids.sources[2]],
  status: 'one contemporaneous fan diary dated Aug 28 reports viewing the named member-featured CM; the official clarification identifies this as the staged さしこ campaign; media appearance only, no physical presence or continuous interval inferred',
  interpretation: 'one reported on-screen CM encounter on this date; exact airtime, viewer region/TV feed, filming date, other audience members and formal membership boundary remain unknown.',
});
const cohort = data.roster.cohorts.find((row) => row.cohort_label === '5期');
if (cohort) cohort.date_specific_presence_fact_count += 1;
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
const latest = 'H339: Official AKB48 and Sashihara blog pages, one directly opened same-day fan viewer diary, and a search-index-only RBB report document the 2010 「さしこ」 Heavy Rotation CM gag and next-day clarification. One Sashihara 2010 member topic and one date-specific on-screen media-presence fact are added; the joke is not a formal rename or general fan reaction.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: data.coverage.counts.verified_member_year_denominator,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 4, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: 1, latest_batch_member_event_candidates_added: 1, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [],
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 1, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: ['指原莉乃'], latest_batch_member_year_pairs: ['指原莉乃@2010'], latest_batch_topic_counts: { [ids.topic]: 1 },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H339 data ingested; run the permitted R15 research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H339', added: { sources: 4, claims: 2, groupEvents: 1, memberTopics: 1, identities: 0, personYears: 0, dateFacts: 1 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.memberEvents.length, identities: data.coverage.counts.unique_member_identity_records, personYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, sashihara2010: { countedTopicCount: year.counted_topic_count, requiredReferenceTopicCount: year.required_topic_count, coverageStatus: year.coverage_status }, backup: backupDir, report: reportPath }, null, 2));
