import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const sources = [
  {
    id: 'AKB15-S334',
    title: 'AKB48 Official Blog：劇場販售《桜の花びらたち2008》隨機44款海報企劃',
    url: 'https://ameblo.jp/akihabara48/entry-10075346906.html',
    published_at: null,
    publication_date_status: 'official campaign post; original publication timestamp is not shown on the accessible page; the post lists sales dates 2008-02-26 through 2008-03-02',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_campaign_notice_publication_date_unknown',
    observed_via: 'Read the official blog notice. It says a qualifying purchase of one of three listed CD types at the AKB48 Theater Cafe would receive one poster; the 44 individual member solo designs were random and could not be selected; some signed posters existed; collecting all 44 was to qualify the purchaser for the Spring Festival. It lists the shop schedule and says distribution would end when stock ran out. The original post timestamp and complete membership roster behind the 44 designs are not shown.',
    content_sensitivity: 'public_campaign_and_commercial_terms; no individual purchase inferred',
    claims: ['AKB15-C324'],
  },
  {
    id: 'AKB15-S335',
    title: 'ITmedia NEWS：44款海報集齊邀請企劃取消及退貨安排',
    url: 'https://www.itmedia.co.jp/news/article/0802/28/1080228120/',
    published_at: '2008-02-28T21:35:00+09:00',
    publication_date_status: 'contemporary report; published 2008-02-28 21:35 JST and updated at 22:25 JST',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_report_quoting_record_label_notice',
    observed_via: 'Read the complete article. It reports that DefSTAR announced cancellation on 2008-02-28, quoting the company’s explanation that the invitation method might risk an unfair trade practice under the Antimonopoly Act. It reports cancellation of both the Spring Festival invitation plan and the poster reward, and says returns were accepted 2008-03-03 through 2008-03-31 for unopened CDs together with their posters, brought to the theater. This is not a court or regulator finding that a violation occurred.',
    content_sensitivity: 'public_campaign_correction_and_refund_terms; no player purchase inferred',
    claims: ['AKB15-C325'],
  },
  {
    id: 'AKB15-S336',
    title: 'J-CASTニュース： 《桜の花びらたち2008》特典企劃中止',
    url: 'https://www.j-cast.com/2008/02/28017254.html?p=all',
    published_at: '2008-02-28T23:03:00+09:00',
    publication_date_status: 'contemporary report; page timestamp 2008-02-28 23:03 JST',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_media_report_of_campaign_and_reaction',
    observed_via: 'Read the contemporary article. It recounts the random poster condition and cancellation; attributes online criticism and auction listings to observed web activity at the time, without surveying all fans. It states the label would accept returns from people who purchased two or more CDs. Used as attributed contemporary media context, not a fan-reaction census or legal ruling.',
    content_sensitivity: 'public_media_discussion; fan response explicitly attributed and non-universal',
    claims: ['AKB15-C325', 'AKB15-C326'],
  },
  {
    id: 'AKB15-S337',
    title: 'DefSTAR Records官方公告：《春の祭典》邀請企劃中止與商品退貨說明',
    url: 'https://www.sonymusic.co.jp/Music/Info/akb48/info/080229/index.html',
    published_at: null,
    publication_date_status: 'official record-label notice; body has no visible publication timestamp; URL path contains 080229 while two contemporary reports date the announcement to 2008-02-28',
    retrieved_at: '2026-10-26',
    source_level: 'A_primary_record_label_correction_and_refund_terms_date_ambiguous',
    observed_via: 'Read the DefSTAR Records notice hosted by Sony Music. It apologizes for the poster-completion invitation causing fan fervor, states the planned Spring Festival invitation was at risk of unfair trade treatment under the Antimonopoly Act and was cancelled, and lists the refund target, window, and requirement to bring unopened products with corresponding posters to AKB48 Theater. This is not a court or regulator finding that a violation occurred. The notice page does not show a timestamp; its URL path is 080229, while same-day ITmedia and J-CAST coverage say the announcement was made on February 28.',
    content_sensitivity: 'primary_public_correction_and_refund_terms; legal risk is not a finding of violation',
    claims: ['AKB15-C325'],
  },
];

const claims = [
  {
    id: 'AKB15-C324',
    claim: 'AKB48 Official Blog的《桜の花びらたち2008》劇場咖啡特典公告列出44款成員個人海報，購買時隨機派發、不能指定；集齊44款可獲「春の祭典」邀請資格。公告列出的劇場咖啡銷售時段為2008-02-26至02-28及03-01至03-02，售完即止；該頁原始發布時間與44名海報對象姓名未顯示。',
    source_ids: ['AKB15-S334'],
    event_date: '2008-02-26/2008-03-02',
    known_since: null,
    date_precision: 'the official campaign post shows the sale schedule but no publication timestamp; the promotion was already listed for 2008-02-26 start',
    verification_status: 'verified_official_campaign_terms; original_publication_time_unknown',
    scope: '只證明官方列出的促銷規則及計劃，不證任何玩家購買、收集、入場或成員出席。全44名個人海報不以此公告推定完整名冊。',
  },
  {
    id: 'AKB15-C325',
    claim: 'ITmedia及J-CAST於2008-02-28報道DefSTAR取消《桜の花びらたち2008》44款隨機海報集齊後邀請參加「春の祭典」的企劃；報道引述公司表示該邀請方式有觸及《独占禁止法》不公正交易風險，並非已裁定違法。同期報道列出退貨條件：購買兩張或以上者可申請退貨；需將未開封CD連同相應海報於2008-03-03至03-31帶到AKB48劇場。',
    source_ids: ['AKB15-S335', 'AKB15-S336', 'AKB15-S337'],
    event_date: '2008-02-28/2008-03-31',
    known_since: '2008-02-28',
    date_precision: 'two contemporary reports published 2008-02-28; article timestamps 21:35 and 23:03 JST; the reported refund window was 2008-03-03 through 2008-03-31',
    verification_status: 'verified_contemporary_reporting_of_cancellation_and_limited_refund_terms; legal_risk_not_adjudication',
    scope: '退款需符合報道所述購買數量、未開封及附回海報等條件；以劇場為退貨地點。不得推定個別玩家原先買過、符合條件、成功退款或有能力前往。',
  },
  {
    id: 'AKB15-C326',
    claim: 'J-CAST在2008-02-28的同期報道提到網上批評與拍賣網站海報刊登情況；這是該媒體當時的觀察，不是全體粉絲態度或爭議規模的抽樣調查。',
    source_ids: ['AKB15-S336'],
    event_date: '2008-02-28',
    known_since: '2008-02-28',
    date_precision: 'contemporary media report published 2008-02-28 23:03 JST',
    verification_status: 'verified_contemporary_attributed_media_observation_not_a_fan_census',
    scope: '玩家可被媒體、討論區或熟人告知，也可沒看見或不關心；不得把報道中的批評提升為全體粉絲共識。',
  },
];

const event = {
  id: 'akb-2008-sakura-random-poster-campaign-cancelled',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-02-26/2008-03-31',
  known_since: null,
  kind: 'random_member_poster_reward_and_event_invitation_cancelled',
  source_ids: sources.map((row) => row.id),
  claim_ids: claims.map((row) => row.id),
  verification_status: 'official campaign terms plus two contemporary reports of cancellation; announcement timestamp unknown; legal risk is not an adjudicated violation',
  actual_attendance: 'not_claimed; no player purchase, poster collection, Spring Festival attendance, or refund is inferred',
  scope_note: 'The official notice lists random distribution among 44 member solo-poster designs and a planned invitation for a complete set. Contemporary media report that DefSTAR cancelled the offer on 2008-02-28 and reported a limited return window. No individual 44-member roster is inferred from the campaign count.',
  playability: 'research_only_not_runtime_verified',
};

const groupEvents = read(`${base}/events.json`);
write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(groupEvents, [event]));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H35',
  subject: '2008「桜の花びらたち2008」隨機海報與邀請企劃取消',
  year_range: '2008',
  claim_ids: claims.map((row) => row.id),
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '官方公告列明44款成員個人海報隨機發放、集齊後擬邀請參加「春の祭典」及劇場限定時段；原公告日期未知，不把全44人名單推入成員軸。同期媒體報道2月28日撤回企劃並引述不公正交易風險；保留為風險而非違法裁決。退款只記報道的兩張以上、未開封CD連海報、3月3至31日帶回劇場條件；不推定玩家購買、退款或全體粉絲反應。玩家可買一張、略過、交換、停止收集、依資格考慮退款等均為原創設計推演，未接runtime或browser驗收。',
}]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_verified === true).length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sources: sources.length, claims: claims.length, group_event_id: event.id, matrix: matrix.counts }, null, 2));
