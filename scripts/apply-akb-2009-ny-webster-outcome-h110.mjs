import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const reportPath = 'docs/research/akb-2009-new-york-webster-hall-outcome-h110.md';

const sources = [
  {
    id: 'AKB15-S618',
    title: 'AKB48公式ニュース：DVD MAGAZINE VOL.3「AKB48 海外遠征2009」',
    url: 'https://www.akb48.co.jp/news/detailpage/5864',
    published_at: '2010-01-20',
    publication_date_status: 'The official news page is dated 2010-01-20; this is a retrospective product notice published after the 2009 New York events.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_retrospective_product_notice_directly_accessed',
    observed_via: 'Directly read the official AKB48 news page. It describes the September 2009 New York trip, calls the Webster Hall performance the group’s first overseas solo concert, says the NY and Cannes trips are fully recorded, and lists the DVD setlist including 「BINGO!（英語ver.）」「桜の花びらたち（仏語ver.）」「大声ダイヤモンド（英語ver.）」. It also lists a ¥6,000 tax-included price and separate online/mobile and later in-person sales windows. This retrospective is evidence of the completed group event, not 2009 advance knowledge, a player’s attendance, or a verified complete live cast.',
    content_sensitivity: 'Official retrospective and product metadata; paraphrase only; no purchase or attendance inferred',
    claims: ['AKB15-C607', 'AKB15-C608', 'AKB15-C610'],
  },
  {
    id: 'AKB15-S619',
    title: 'The Anime Almanac：AKB48 – Cute Girls in the City（New York Anime Festival現場回顧）',
    url: 'https://animealmanac.com/2009/10/09/akb48-cute-girls-in-the-city/',
    published_at: '2009-10-09',
    publication_date_status: 'The page states it was posted Friday, October 9, 2009 at 1:04 pm; it recounts the September 27 Webster Hall concert and the prior Saturday convention appearance.',
    retrieved_at: '2026-10-27',
    source_level: 'C_contemporaneous_event_report_firsthand_directly_accessed',
    observed_via: 'Directly read the reporter’s post-event account. It describes sixteen performers on the Webster Hall stage, the red handkerchiefs and glow sticks handed to attendees, the author’s view that many New York attendees had not encountered the group before, and the author’s impression that visiting Japanese fans were especially loud. The piece also describes the Saturday Q&A and preview performance. These are one reporter’s observations and interpretation, not an audited attendance count, complete performer roster, survey, or general fan consensus.',
    content_sensitivity: 'Public event report; paraphrase and attribute subjective observations to the writer',
    claims: ['AKB15-C609'],
  },
];

const claims = [
  {
    id: 'AKB15-C607',
    claim: 'AKB48官方於2010-01-20發布「海外遠征2009」DVD消息，回顧2009年9月紐約行程，將Webster Hall演出描述為AKB48首次海外單獨演唱會，並稱相關現場收錄於DVD。這確認團體演出曾完成；「首次海外單獨演唱會」是官方回顧中的限定分類，不代表AKB48此前沒有海外演出。',
    source_ids: ['AKB15-S506', 'AKB15-S618', 'AKB15-S619'],
    event_date: '2009-09-27',
    known_since: '2009-10-09',
    date_precision: 'The concert date is given in the dated pre-event notice and the contemporaneous October 9 report; the official retrospective/product notice appeared on 2010-01-20.',
    verification_status: 'completed_group_concert_confirmed_by_directly_accessed_official_retrospective_and_contemporaneous_attendee_report',
    valid_from: '2009-09-27',
    valid_to: null,
    content_sensitivity: 'Public group event; no individual player presence inferred',
    scope: 'Preserve the official wording “first overseas solo concert.” H78 documents contemporaneous reports of an earlier 2007 Beijing Team B overseas live. Do not resolve the promoter’s separate “first international appearance” phrase, infer a complete final cast from the pre-event travel roster, or backdate the 2010 DVD as 2009 player knowledge.',
  },
  {
    id: 'AKB15-C608',
    claim: 'AKB48官方DVD商品頁列出Webster Hall演出曲目，當中明確標示「BINGO!（英語ver.）」「桜の花びらたち（仏語ver.）」及「大声ダイヤモンド（英語ver.）」；這些是官方收錄曲目的版本標籤，不證明台下每位觀眾理解歌詞或形成相同感受。',
    source_ids: ['AKB15-S618'],
    event_date: '2009-09-27',
    known_since: '2010-01-20',
    date_precision: 'Setlist and language-version labels are documented by the official DVD notice dated 2010-01-20.',
    verification_status: 'directly_accessed_official_retrospective_product_setlist',
    valid_from: '2009-09-27',
    valid_to: null,
    content_sensitivity: 'Song titles and official version labels; no lyrics reproduced',
    scope: 'Retain the original Japanese song titles and label the language versions as the official product notice does. Do not infer translation accuracy, audience comprehension, a complete broadcast version, or player attendance.',
  },
  {
    id: 'AKB15-C609',
    claim: '一名The Anime Almanac記者於2009-10-09回顧Webster Hall演出，描述入場者獲派紅手帕及螢光棒、台上有16位表演者，並稱在該作者觀察中不少紐約觀眾此前不熟悉AKB48、日本隨團粉絲較為喧鬧。這是單一報道者的現場印象，不是觀眾調查、完整出演名單、經核實售罄／入場數字或粉絲整體反應。',
    source_ids: ['AKB15-S619'],
    event_date: '2009-09-27',
    known_since: '2009-10-09',
    date_precision: 'The post is timestamped October 9, 2009 and retrospectively describes the September 27 show.',
    verification_status: 'one_contemporaneous_reporter_event_account; counts_and_audience_characterization_attributed_not_independently_audited',
    valid_from: '2009-09-27',
    valid_to: null,
    content_sensitivity: 'Public event account; subjective audience descriptions attributed to one writer',
    scope: 'Do not turn “many attendees were unfamiliar” or “Japanese fans were loud” into population-wide facts. The reported count of sixteen is not a final official cast list. “Sold out” language in the article is not a venue-certified attendance number.',
  },
  {
    id: 'AKB15-C610',
    claim: 'AKB48官方於2010-01-20公布「AKB48 海外遠征2009」DVD商品資訊，列稅入價格6,000日圓、網頁／手機銷售當日開放，翌日起於SHIBUYA-AX Request Hour會場及全國中繼電影館販售，AKB48 SHOP則預定1月25日開始販售。這些是發售渠道與公告排程，不證明玩家買到、各地庫存、郵寄到達時間或每間影院均有貨。',
    source_ids: ['AKB15-S618'],
    event_date: '2010-01-20',
    known_since: '2010-01-20',
    date_precision: 'Official dated product notice; online/mobile opening is Jan. 20, physical event/cinema sales start Jan. 21, and the AKB48 SHOP date is Jan. 25.',
    verification_status: 'directly_accessed_official_product_price_and_distribution_schedule',
    valid_from: '2010-01-20',
    valid_to: null,
    content_sensitivity: 'Historical retail price and sales notice; do not imply purchase or availability',
    scope: 'Use the ¥6,000 listed price only for this DVD notice. Keep purchase, inventory, shipping, local currency, and access as unknown/player-specific conditions; later viewing is a new encounter and cannot become 2009 firsthand attendance.',
  },
];

const newEvent = {
  id: 'akb-2009-new-york-webster-hall-concert-completed',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2009-09-27',
  known_since: '2009-10-09',
  kind: 'webster_hall_overseas_solo_concert_completed',
  source_ids: ['AKB15-S618', 'AKB15-S619'],
  claim_ids: ['AKB15-C607', 'AKB15-C608', 'AKB15-C609', 'AKB15-C610'],
  verification_status: 'Completed group performance confirmed by an official 2010 retrospective product notice and a directly read contemporaneous October 2009 event account; neither establishes the individual player’s attendance or the full final cast.',
  actual_attendance: 'The group event is confirmed; no individual player attendance or audited audience count is inferred.',
  playability: 'research_only; possible local age/RSVP/time routes and later DVD access are design research, not runtime mechanics or guaranteed entry.',
  scope_note: 'Keep this completed concert separate from the September 1 advance-announcement record. The official 2010 source calls it the first overseas solo concert; H78 records earlier 2007 Beijing Team B overseas live reports. The New York promoter’s “first international appearance” phrase remains unresolved and attributed. The pre-event sixteen-person travel roster may have changed; no member rows or full final lineup are created.',
};

const matrixRow = {
  id: 'H110',
  title: '2009 New York Webster Hall海外單獨演唱會：活動完成、多語言曲目與觀眾視角',
  year_range: '2009–2010',
  claim_ids: ['AKB15-C607', 'AKB15-C608', 'AKB15-C609', 'AKB15-C610'],
  claim_source: `${dataRoot}/claims.json`,
  research_status: 'A directly accessed official 2010 retrospective product notice confirms the completed 2009-09-27 group concert, its official “first overseas solo concert” framing, language-labelled song versions, ¥6,000 listed DVD price, and dated sales windows. A contemporaneous October 2009 reporter account describes one attendee-facing view; audience characterization and attendance language are not audited.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the Sep. 1 future announcement separate from the completed Sep. 27 concert and from the Jan. 20, 2010 DVD release. Attribute “first overseas solo concert” to the official retrospective, retain H78’s earlier Beijing overseas-live reports, and leave the New York promoter’s “first international appearance” wording unresolved. Preserve the official language-version labels and original song titles. Treat the Anime Almanac article as one reporter’s local impression, not a survey or fan consensus; do not convert its “sold out” wording into audited attendance. Do not infer a final lineup from a changeable pre-event roster or create member/year candidates without sourced final participation. Research-only: no runtime, save, replay, RSVP probability, ticket guarantee, purchase, inventory, shipping or player attendance is verified. Keep opt-in, under-18, travel/time-cost, no-entry, later-DVD, skip and no-interest routes available for future implementation.',
  evidence: [
    `${dataRoot}/sources.json#AKB15-S618`,
    `${dataRoot}/sources.json#AKB15-S619`,
    `${dataRoot}/claims.json#AKB15-C607`,
    `${dataRoot}/claims.json#AKB15-C608`,
    `${dataRoot}/claims.json#AKB15-C609`,
    `${dataRoot}/claims.json#AKB15-C610`,
    `${dataRoot}/events.json#akb-2009-new-york-webster-hall-show-announced`,
    `${dataRoot}/events.json#akb-2009-new-york-webster-hall-concert-completed`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds two sources, four claims, and one completed group event. It does not add member event rows, member-years, runtime content, or live-play proof.',
};

const report = `# 2009年紐約 Webster Hall：海外單獨演唱會完成紀錄與延後回看（H110）

更新：2026-10-27。狀態：歷史來源已核對；玩家遭遇與記憶分支仍為research-only，未接runtime、未做browser實玩或存檔replay。

## 史實與何時知道

| 日期 | 可確認內容 | 當時知識限制 |
|---|---|---|
| 2009-09-01 | 主辦宣傳稿預告9月27日紐約 Webster Hall 免費、18+、需RSVP演出；當時公布的16人遠征名單明示可能變更。 | RSVP不保證入場；不把預告 roster 當最終出席名單。主辦方所稱巴黎「first international appearance」保留為主辦方措辭。 |
| 2009-09-26 | 同期宣傳資料預告NYAF的Q&A、簽名會及mini live；一位10月記者回顧亦描述前一日的Q&A與preview concert。 | 入場與交通依NYAF活動條件；報道不能代替完整票務規則或每位玩家的資格。 |
| 2009-09-27 | Webster Hall演出實際完成。AKB48官方於2010年回顧並稱其為「首次海外單獨演唱會」；一位紐約現場記者亦於10月寫下觀演描述。 | 此限定詞指「海外單獨演唱會」；H78另有2007年Team B北京海外Live同期報道。兩者並不互相抹除。主辦方「首次國際亮相」與其他活動的範圍仍未釐清。 |
| 2009-10-09 | The Anime Almanac現場記者文章刊出。作者記錄台上16位表演者、入場者獲派紅手帕與螢光棒，並形容其觀察中的紐約觀眾熟悉度及日本隨團粉絲聲量。 | 「很多人此前不熟悉」與「日本粉絲最響」是單一作者的觀察，不是觀眾調查或普遍粉絲反應；文中「sold out」不等於經核數的實到人數。 |
| 2010-01-20–25 | 官方海外遠征DVD資料公布價格6,000日圓，網頁／手機銷售由1月20日開放，1月21日起列演唱會及中繼影院售賣，AKB48 SHOP列1月25日開始；商品頁有演出曲目與語言版本。 | 官方排程不證明個人買到、庫存、郵寄或地區通路。看DVD是後來新的接觸，不會倒變成2009親歷。 |

官方DVD列出「BINGO!（英語ver.）」「桜の花びらたち（仏語ver.）」及「大声ダイヤモンド（英語ver.）」等版本。歌名保留日文；語言標籤只按官方商品頁記載，不推斷台下誰聽懂歌詞。

## 玩家遭遇草稿：同一場演出，接觸條件各異

以下是原創設計推演，並非歷史人物的對話或已實作事件。

> 你看到公告：星期日下午五時，Webster Hall。免費，但限18歲以上，還要先RSVP。朋友傳來一句：「好像是日本那個在劇場演出的團。」你下星期一還要返工，去不去不只看票價。

- **住在紐約附近且符合18+**：可查RSVP、試著安排交通／請假，也可因抽選或名額不明先不承諾；公告沒有保證入場，遊戲不能把RSVP當中籤。
- **未滿18歲**：Webster Hall這條公告路徑不適用；可選擇其他符合年齡與票務條件的NYAF活動、日後看報道，或完全跳過。不可自動繞過年齡限制。
- **遠地居民或旅客**：把車票、住宿、照顧安排、學業／工時和其他人生目標一起計算；免費入場不等於免費抵達。拒絕遠行不扣粉絲身分。
- **多年後才認識AKB48**：2010年可在官方公布的DVD發售路徑中遇到這段影像；能否取得取決於玩家當時所在地、預算與庫存。可以借看、讀曲目、略過或不感興趣；不能把回看記成2009到場。

若曾看過同一場，作者形容的紅手帕、螢光棒或英語／法語版本，可在玩家自己的回顧裡成為辨認點；若沒去過，玩家也可以只把它當成一次地理上很遠的新聞。現場文章不替所有美國觀眾或日本粉絲發言。

## 驗收邊界

- 事前公告與完成演出分成兩個事件節點；官方DVD及同期現場文章在演出後才使「已完成」成為可知事實。
- 官方資料採「海外單獨演唱會」限定說法。2007北京海外Live、巴黎相關宣傳措辭不被重寫成同一概念。
- 不新增成員候選列：事前名單可變，DVD曲目頁未提供完整最終出演名冊，現場文章的16人總數也不是姓名清單。
- 新增2來源、4主張、1個完成演出團體事件；成員候選、人年、runtime、存檔及replay均無變更。驗收只依研究validator及0.11 frozen hashes，不代表可玩。

## 來源

- [AKB48官方：DVD MAGAZINE VOL.3「AKB48 海外遠征2009」](https://www.akb48.co.jp/news/detailpage/5864)（2010-01-20）
- [The Anime Almanac：AKB48 – Cute Girls in the City](https://animealmanac.com/2009/10/09/akb48-cute-girls-in-the-city/)（2009-10-09現場記者回顧）
- [New York Tokyo：2009年9月1日紐約演出預告](https://newyork-tokyo.com/akb48/)（已記錄為S506；保留其未標日期後記與宣傳措辭限制）
- [Livedoor News：AKB48初海外單獨Live預告](https://news.livedoor.com/article/detail/4360971/)（2009-09-24；事前名單註明可能變更）
- [2007北京海外Live研究（H78）](akb-2007-beijing-first-overseas-live.md)
`;

function upsertRows(path, rows) {
  const current = readJson(path);
  for (const row of rows) {
    const index = current.findIndex((candidate) => candidate.id === row.id);
    if (index < 0) current.push(row);
    else if (JSON.stringify(current[index]) !== JSON.stringify(row)) {
      throw new Error(`${path} already contains a different record for ${row.id}; refusing to overwrite it.`);
    }
  }
  writeJson(path, current);
}

upsertRows(`${dataRoot}/sources.json`, sources);
upsertRows(`${dataRoot}/claims.json`, claims);
upsertRows(`${dataRoot}/events.json`, [newEvent]);

const sourcePath = resolve(root, `${dataRoot}/sources.json`);
const sourceRows = readJson(`${dataRoot}/sources.json`);
const announcementSource = sourceRows.find((row) => row.id === 'AKB15-S506');
if (!announcementSource) throw new Error('Expected the existing dated Sep. 1 announcement source AKB15-S506.');
if (!announcementSource.claims.includes('AKB15-C607')) announcementSource.claims.push('AKB15-C607');
writeFileSync(sourcePath, `${JSON.stringify(sourceRows, null, 2)}\n`, 'utf8');

const matrix = readJson('config/qa/history-interaction-matrix.json');
const existingRow = matrix.rows.find((row) => row.id === matrixRow.id);
if (!existingRow) matrix.rows.push(matrixRow);
else if (JSON.stringify(existingRow) !== JSON.stringify(matrixRow)) {
  throw new Error('History matrix already contains a different H110 row; refusing to overwrite it.');
}
matrix.counts.rows = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.checks = matrix.rows.length - matrix.counts.reference_study_only;
writeJson('config/qa/history-interaction-matrix.json', matrix);

if (existsSync(resolve(root, reportPath))) {
  const existingReport = readFileSync(resolve(root, reportPath), 'utf8');
  if (existingReport !== `${report}\n`) throw new Error(`Refusing to overwrite a different report at ${reportPath}.`);
} else {
  writeFileSync(resolve(root, reportPath), `${report}\n`, 'utf8');
}

console.log(JSON.stringify({
  h110: 'upserted',
  sources_added_or_verified: sources.length,
  claims_added_or_verified: claims.length,
  completed_group_events_added_or_verified: 1,
  member_event_rows_added: 0,
  member_years_added: 0,
  matrix: matrix.counts,
  report: reportPath,
}, null, 2));
