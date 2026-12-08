import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendUnique = (rows, values) => [...new Set([...(rows ?? []), ...values])];
const appendOnce = (text, marker, note) => text.includes(marker) ? text : `${text} ${note}`;
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};

const sourceRows = [
  {
    id: 'AKB15-S574',
    title: 'スポニチ：前田敦子「私のことが嫌いな方もＡＫＢのことは嫌いにならないで」',
    url: 'https://www.sponichi.co.jp/entertainment/news/2011/06/10/kiji/K20110609000991220.html',
    published_at: '2011-06-10T01:37:00+09:00',
    publication_date_status: 'The directly accessed contemporary page displays 2011-06-10 01:37 JST and attributes the statement to 前田敦子 after the 2011-06-09 third election result.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_named_news_report_directly_accessed',
    observed_via: 'The article reports 前田敦子’s post-result remarks and gives a longer wording of the request not to dislike AKB48 even if the speaker is disliked. This is a journalist’s contemporary report of spoken remarks, not an independently verified full transcript or recording.',
    content_sensitivity: 'public attributed speech; use only a short excerpt or paraphrase; reported wording can vary',
    claims: ['AKB15-C565'],
  },
  {
    id: 'AKB15-S575',
    title: '共同通信：ＡＫＢ総選挙、前田敦子が首位奪還 昨年の覇者大島優子は惜しくも２位',
    url: 'https://tvfan.kyodo.co.jp/news/4802',
    published_at: '2011-06-09T21:38:00+09:00',
    publication_date_status: 'The directly accessed contemporary report displays 2011-06-09 21:38; it describes the same day’s 日本武道館 result event.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_wire_news_report_directly_accessed',
    observed_via: 'The report confirms 前田敦子 returned to first place and attributes a shorter version of her request to reporters. Its phrasing differs from next-day Sponichi; preserve both as reported variants, not one definitive transcript.',
    content_sensitivity: 'public attributed speech; short excerpt or paraphrase only; reported wording can vary',
    claims: ['AKB15-C565'],
  },
];

const claim = {
  id: 'AKB15-C565',
  claim: '2011-06-09日本武道館での第3回選抜総選挙後、1位に返り咲いた前田敦子は、本人を嫌う人がいてもAKBのことは嫌いにならないでほしいという趣旨を報道陣に語った。翌日付スポニチは「私のことが嫌いな方もいると思いますが……AKB48のことは嫌いにならないでください」と長めに記し、同日21:38付共同通信は「私のことが嫌いな人もいると思うけど、AKBのことは嫌いにならないで」と短く報じた。いずれも同期報道による発言の記録で、逐語録・録音の検証ではない。後年に広まった短縮形だけを唯一の原文として固定しない。これは前田の個人的な発言であり、全ファンの共通感情やプレイヤーへの語りかけではない。',
  source_ids: ['AKB15-S574', 'AKB15-S575'],
  event_date: '2011-06-09',
  known_since: '2011-06-09T21:38:00+09:00',
  date_precision: 'The public remarks are reported immediately after the June 9 counting event; the Kyodo page gives 21:38 JST and Sponichi followed at 01:37 JST on June 10.',
  verification_status: 'two_contemporaneous_media_reports_agree_on_core_sentiment_but_wording_varies; not_a_verified_full_transcript',
  scope: 'Attach this speech to the existing shared 2011 third-election topic and 前田敦子 member row. Do not create a second 2011 election event or member-year topic. Treat later rediscovery, live access, and player reaction as optional fiction; no private member-player relationship is implied.',
};

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const memberEventPath = `${milestones}/member-events.json`;
const sources = read(sourcePath);
const claims = read(claimPath);
write(sourcePath, upsert(sources, sourceRows));
write(claimPath, upsert(claims, [claim]));

const eventId = 'akb-3rd-senbatsu-election-result-2011-06-09';
const events = read(eventPath);
const event = events.find((row) => row.id === eventId);
if (!event) throw new Error(`Missing existing 2011 election event ${eventId}`);
event.source_ids = appendUnique(event.source_ids, sourceRows.map((row) => row.id));
event.claim_ids = appendUnique(event.claim_ids, [claim.id]);
event.scope_note = appendOnce(event.scope_note, 'H102 speech-context note:', 'H102 speech-context note: two contemporary reports of 前田敦子’s post-result request have differing wording and are not a verified full transcript. Keep this within the same election topic.');
write(eventPath, events);

const memberRows = read(memberEventPath);
const maeda = memberRows.find((row) => row.id === 'akb15-member-sousenkyo-2011-6df6b6046973');
if (!maeda) throw new Error('Missing the existing 前田敦子 2011 shared election member row');
maeda.source_ids = appendUnique(maeda.source_ids, sourceRows.map((row) => row.id));
maeda.claim_ids = appendUnique(maeda.claim_ids, [claim.id]);
maeda.scope_note = appendOnce(maeda.scope_note, 'H102 speech-context note:', 'H102 speech-context note: the same shared topic includes two contemporary, slightly different reports of her post-result request that people who dislike her should not dislike AKB; this is not a verified verbatim transcript or a statement to the player.');
write(memberEventPath, memberRows);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H102',
  title: '2011年第3回選抜総選挙：前田敦子の結果後発言と報道された言い回し',
  year_range: '2011',
  claim_ids: [claim.id],
  claim_source: `${milestones}/claims.json`,
  research_status: 'Two contemporary reports date and describe 前田敦子’s post-result request after her return to first place. They agree on the core sentiment but differ in wording; no complete independently verified transcript is claimed. This adds speech context to the existing shared election event and member-year topic.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the June 9, 2011 result event and the speech as one shared election topic; do not add a second event or duplicate 前田敦子’s member-year topic. Preserve both contemporary phrasings as attributed reports, not one exact canonical transcript; do not inflate the short later catchphrase into a full verbatim quote. Player routes may include live access only when the fictional character has a sourced access route, a next-day report, later rediscovery, no exposure, or no interest. The official retrospect says the count was also shown in 86 Japanese cinema locations and simultaneously in Taiwan, Hong Kong, and Korea, but this does not establish a specific player’s venue, ticket, language access, or attendance. Reactions remain player-specific; no consumption reward, universal fandom response, invented member-to-player dialogue, or parasocial claim. Research-only; no runtime/save/replay change.',
  evidence: [
    `${milestones}/sources.json#AKB15-S574`,
    `${milestones}/sources.json#AKB15-S575`,
    `${milestones}/sources.json#AKB15-S60`,
    `${milestones}/sources.json#AKB15-S61`,
    `${milestones}/claims.json#AKB15-C565`,
    `${milestones}/events.json#${eventId}`,
    `${milestones}/member-events.json#akb15-member-sousenkyo-2011-6df6b6046973`,
    'docs/research/akb-2011-maeda-speech-h102.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H102 adds two sources and one claim to an existing election event and existing member row. No new group event, member-event candidate, member-year, runtime choice, save field, or replay behavior is created.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = `# H102：前田敦子的2011年総選挙後スピーチ

研究更新：2026-10-27。歷史資料截止日仍為2026-10-23。**Research-only；未接入runtime、存檔或replay。**

## 先核對日期與報道措辭

- 第3回選抜総選挙的開票活動在2011-06-09於日本武道館舉行。這點已有官方及同期來源記錄；前田敦子以139,892票得第一、再度成為單曲選拔中心，沿用既有事件與資料列，不另立一場「名場面事件」。[AKB48官方活動回顧](https://www.akb48.co.jp/news/detailpage/6279) [ORICON同期報道](https://www.oricon.co.jp/news/88653/full/)
- 共同通信於當晚21:38報道，前田在結果後表示，即使有人不喜歡她，也希望不要因此討厭AKB；同期短引句有「AKBのことは嫌いにならないで」。翌日01:37的《スポニチ》刊出較長版本，寫成「AKB48のことは嫌いにならないでください」。兩篇報道的字詞、語尾和長短有差異，所以資料庫記錄共同意思與各自的歸因措辭，不宣稱存在已核對錄音的唯一逐字稿。[共同通信](https://tvfan.kyodo.co.jp/news/4802) [スポニチ](https://www.sponichi.co.jp/entertainment/news/2011/06/10/kiji/K20110609000991220.html)
- 玩家常見轉述「私のことは嫌いでも、AKBは嫌いにならないでください」是簡短流傳版本；本批不把它固定成同期報道唯一逐字原文。前田的這句公開發言亦不代表所有粉絲立場，更不是成員對玩家個人的話。
- AKB48官方回顧稱開票在日本86個影院及台灣、香港、韓國同步中繼，合計約3萬5千名觀眾；ORICON亦記下海外中繼。這只說明官方／媒體記錄的傳播範圍，不足以推出各地每位玩家可觀看、買到何種門票、能否理解語言或有空到場。[官方回顧](https://www.akb48.co.jp/news/detailpage/6279) [ORICON](https://www.oricon.co.jp/news/88653/full/)

## 可改寫成的玩家遭遇（創作，不是史實）

沿用同一個「2011年第3回総選挙」年度題材，依玩家在當時的年齡、所在地、資訊管道、作息與既有興趣選擇是否觸發：

1. **有跟到直播或中繼**：你在結果公布後聽見前田敦子談到對AKB的請求。可以把它記成當晚的一段公開演說、只記得排名、或忙著和身邊的人談另一位成員。能否觀看取決於已核實的當地傳播途徑與玩家的時間，不自動視作到場。
2. **第二天才看到報道**：夜班、補習、照顧家人或住得遠，令你錯過現場資訊。翌日從新聞標題或朋友轉述得知；可追看完整報道、只看選舉名次，或略過。後來的認知不改寫成親歷現場。
3. **多年後才遇到名言**：新飯或回坑者從剪輯、回顧文、同好談話認識這段話，並發現不同媒體版本的措辭不完全相同。可保存作團體記憶、去找同期報道核對，或覺得短句已足夠而繼續看其他年份。
4. **沒有接觸到／當時未入坑**：事件沒有進入玩家生活；將來可由團友、媒體或回顧內容重新接上，也可以不接。不要強迫每名角色都在AKB成立初期入坑。

選擇回響可記為玩家自己的「記得這次結果／只看排名／後來補看／略過」和當時的心情變化，不以購買CD、投票數量或熬夜換取成員好感。其後任何成員變動只能由有來源的後續史實觸發；當年個人感受不推定全體飯圈反應。以上遭遇只是待設計與實玩驗收的研究草稿，尚未接入玩法。

## 入庫與邊界

- 新增S574–S575、C565；把來源與主張附加到既有2011年總選舉事件及前田敦子的既有成員列。
- 團體事件數維持462；成員題材候選仍1492；不新增人年或第二個總選題材。H102在驗收矩陣是新的研究驗收列，runtime狀態仍為gap。
- 官方86個影院與台灣／香港／韓國中繼的場景細節可支持後續地域研究；本批沒有各城市票務、字幕、訊號、放映場次或可用性證據。
- 沒有修改0.11凍結runtime、存檔或舊版replay。`;
writeFileSync(resolve(root, 'docs/research/akb-2011-maeda-speech-h102.md'), `${report}\n`, 'utf8');

console.log(JSON.stringify({ batch: 'H102', sources_added: sourceRows.length, claims_added: 1, event_count: events.length, member_event_candidate_count: memberRows.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }, null, 2));
