import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const names = ['北原里英', '高城亜樹', '藤江れいな', '河西智美', '倉持明日香', '小林香菜', '多田愛佳', '指原莉乃', '仁藤萌乃', '菊地あやか', '小森美果', '佐藤すみれ'];
const cohortPath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const coverage = readJson(cohortPath);

const sources = [
  {
    id: 'AKB15-S620',
    title: 'アニメ！アニメ！：AKB48 カンヌの国際番組見本市でパフォーマンス決定',
    url: 'https://animeanime.jp/article/2009/07/29/5027.html',
    published_at: '2009-07-29',
    publication_date_status: 'The article is dated 2009-07-29 and reports a July 28 announcement by MIPCOM operator Reed Exhibitions.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_trade_event_announcement_report_directly_accessed',
    observed_via: 'Directly read the article. It schedules AKB48 at the MIPCOM 25th-anniversary opening party on Oct. 5, describes MIPCOM as a trade event for broadcasters and content companies, and distinguishes it from the consumer-facing Japan Expo. It is advance scheduling, not proof of performance or public ticket access.',
    content_sensitivity: 'Contemporaneous event announcement report; distinguish schedule from completion and do not infer public admission',
    claims: ['AKB15-C611', 'AKB15-C613'],
  },
  {
    id: 'AKB15-S621',
    title: 'ライブドアニュース：新しいアイドルグループの形、AKB48がフランス上陸',
    url: 'https://news.livedoor.com/article/detail/4384381/',
    published_at: '2009-10-07',
    publication_date_status: 'The article page is dated 2009-10-07 at 18:45 JST and gives a post-event account of the Cannes trip.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_post_event_media_report_directly_accessed',
    observed_via: 'Directly read the complete event passage and participant list. The report describes performances and a conference, lists twelve people as Cannes participants, and says the group arrived on Oct. 3 and was expected home on Oct. 8. Within the same article, the chronology places the opening party on Oct. 5 but a later paragraph calls it the Oct. 6 party; the named travel participants are not a verified cast for every set.',
    content_sensitivity: 'Contemporaneous media report; preserve its internal date conflict and attribute the named roster to the report',
    claims: ['AKB15-C612', 'AKB15-C613'],
  },
  {
    id: 'AKB15-S622',
    title: 'Japan Zone：AKB48 at MIPCOM in Cannes',
    url: 'https://www.japan-zone.com/news/2009/10/07/',
    published_at: '2009-10-07',
    publication_date_status: 'The page is dated Oct. 7, 2009; it says the performance happened “yesterday,” implying Oct. 6, unlike the advance Oct. 5 schedule.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_English_language_media_report_directly_accessed',
    observed_via: 'Directly read the short report. It places a MIPCOM opening-party performance on the day before publication (Oct. 6) and says twelve members performed in English. This is a separate contemporary report, not an official final roster or a reliable resolution of the conflicting party date.',
    content_sensitivity: 'Contemporaneous secondary report; date wording conflicts with the advance schedule and another report',
    claims: ['AKB15-C613'],
  },
];

const claims = [
  {
    id: 'AKB15-C611',
    claim: 'アニメ！アニメ！於2009-07-29轉述MIPCOM主辦方Reed Exhibitions前一日公告：AKB48預定於10月5日MIPCOM 25周年開幕派對表演。報道將MIPCOM描述為廣播及內容業界人士參與的國際節目交易展，並與面向消費者的Japan Expo作區分。這是預告與活動定位，不證明實際表演、派對入場政策或一般粉絲能否購票。',
    source_ids: ['AKB15-S620'],
    event_date: '2009-10-05',
    known_since: '2009-07-29',
    date_precision: 'Advance schedule names Oct. 5, 2009; later contemporary accounts disagree about the actual opening-party date.',
    verification_status: 'directly_accessed_contemporaneous_advance_schedule_and_trade_event_description',
    valid_from: '2009-07-29',
    valid_to: null,
    content_sensitivity: 'Scheduled public event metadata; public ticket access and completed performance remain separate unknowns',
    scope: 'Do not turn an industry-facing invitation into a claim that the event was legally closed to all members of the public. No public fan-ticket route was located in these sources; actual access, player eligibility, travel, cost and attendance are unknown.',
  },
  {
    id: 'AKB15-C612',
    claim: 'AKB48官方2010-01-20海外遠征DVD公告回顧2009年10月カンヌMIPCOM的guest live，稱其收錄於DVD；2009-10-07的Livedoor報道另列12名「AKB48 in Cannes」行程參加者。這支持MIPCOM現場活動已發生及這12人被該報道列為坎城行程參加者，但不證明每人登上每一場表演，也不把團員名單當作各場完整演出名單。',
    source_ids: ['AKB15-S618', 'AKB15-S621'],
    event_date: '2009-10',
    known_since: '2009-10-07',
    date_precision: 'The official retrospective specifies October but not a day. Livedoor describes the evening of Oct. 5 and the Oct. 6 conference, then elsewhere labels a party Oct. 6; retain the conflict.',
    verification_status: 'completed_mipcom_group_engagement_official_retrospective_plus_contemporaneous_trip_roster_report',
    valid_from: '2009-10',
    valid_to: null,
    content_sensitivity: 'Publicly reported group trip and guest live; no private thoughts or individual stage reactions inferred',
    scope: 'The twelve names are the Livedoor article’s trip-participant list. Do not infer stage-specific attendance, a full cast, exact individual schedules, or personal reactions. Normalize 菊地彩香 in that 2009 report to the existing canonical identity 菊地あやか; preserve the reported spelling in the source note.',
  },
  {
    id: 'AKB15-C613',
    claim: 'MIPCOM開幕派對日期存在同期報道差異：2009-07-29的預告列10月5日；Livedoor 10月7日正文前段稱5日晚派對及6日會議，後段卻寫「6日のオープニングパーティ」；Japan Zone同日稱演出在「yesterday」即10月6日。故只確認2009年10月坎城MIPCOM期間有guest live，不把派對／各段表演日寫成已解決的單一日期。',
    source_ids: ['AKB15-S620', 'AKB15-S621', 'AKB15-S622'],
    event_date: '2009-10',
    known_since: '2009-10-07',
    date_precision: 'Month-level only for the completed group engagement; Oct. 5 is an advance schedule and Oct. 5/6 reports conflict.',
    verification_status: 'contemporaneous_date_conflict_preserved_not_resolved',
    valid_from: '2009-10',
    valid_to: null,
    content_sensitivity: 'Historical date disagreement; preserve source wording and avoid false precision',
    scope: 'A date discrepancy is a known unknown. Do not select one date based on preference or silently treat the advance schedule as an as-performed report.',
  },
];

const roster = names.map((name) => {
  const person = coverage.members.find((row) => row.name_ja === name);
  const year = coverage.member_years.find((row) => row.member_id === person?.id && row.year === 2009);
  if (!person || !year) throw new Error(`Missing canonical 2009 member-year for ${name}`);
  return { person, year };
});
const eventId = 'akb-2009-cannes-mipcom-trade-show-engagement';
const topicId = 'akb_2009_cannes_mipcom_shared_trip_participation';
const memberRows = roster.map(({ person, year }) => ({
  id: `akb15-member-h111-${person.id.replace(':', '-')}`,
  generation: year.generation,
  cohort: year.cohort_label,
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: '2009-10',
  announcement_date: '2009-07-29',
  known_since: '2009-10-07',
  kind: 'member_named_as_cannes_trip_participant_in_contemporaneous_report',
  participation_role: 'One of twelve people listed by Livedoor as an AKB48 in Cannes participant; participation in any particular set is not established.',
  topic_group: topicId,
  related_event_id: eventId,
  related_event_ids: [eventId],
  source_ids: ['AKB15-S620', 'AKB15-S621', 'AKB15-S622', 'AKB15-S618'],
  claim_ids: ['AKB15-C611', 'AKB15-C612', 'AKB15-C613'],
  verification_status: 'contemporaneous_report_names_person_as_trip_participant; no day-specific or set-specific appearance inferred',
  content_sensitivity: 'Public event roster metadata; no invented member dialogue, reaction, or private relationship',
  member_year_counted: true,
  research_target_tier: '1–7期 five-topic reference is non-mandatory; one shared trip topic only',
  playability: 'research_only; trade-event access is not a public fan ticket route in the sources reviewed; later DVD viewing is an optional separate encounter, not 2009 attendance',
  date_precision: 'Month-level October 2009 trip participation as reported; opening-party day conflicts between contemporaneous accounts; no individual set time or continuous membership interval inferred.',
  scope_note: 'This row represents one shared group trip topic. The source lists the person as a Cannes participant; it does not establish individual performance in every set, audience visibility, the player’s awareness, or an independent member highlight.',
}));

const newEvent = {
  id: eventId,
  generation: null,
  member_ids: roster.map(({ person }) => person.id),
  member_names_ja: names,
  event_date: '2009-10',
  known_since: '2009-10-07',
  kind: 'mipcom_trade_fair_guest_live_and_business_presentation',
  source_ids: ['AKB15-S618', 'AKB15-S620', 'AKB15-S621', 'AKB15-S622'],
  claim_ids: ['AKB15-C611', 'AKB15-C612', 'AKB15-C613'],
  verification_status: 'October 2009 MIPCOM guest live confirmed by official retrospective; advance schedule and contemporaneous reports conflict on the opening-party day; twelve trip participants attributed to Livedoor, not promoted to a per-set final cast.',
  actual_attendance: 'The group engagement occurred; individual player attendance, exact party date, public entry availability, and attendance figures are unknown.',
  playability: 'research_only; possible media discovery and later DVD route are design references, not runtime triggers, public ticket access, or guaranteed entry.',
  scope_note: 'Distinguish this trade-facing MIPCOM engagement from the July consumer-facing Japan Expo and the September New York overseas solo concert. The listed names are shared October-trip participants, not a verified cast for every set. Preserve the Oct. 5/6 reporting conflict and treat the day as month-level unknown.',
};

const matrixRow = {
  id: 'H111',
  title: '2009年坎城 MIPCOM：業界展演、共用行程名單與派對日期異文',
  year_range: '2009–2010',
  claim_ids: ['AKB15-C611', 'AKB15-C612', 'AKB15-C613'],
  claim_source: `${dataRoot}/claims.json`,
  research_status: 'The July 2009 contemporaneous schedule describes an industry-facing MIPCOM appearance. An official 2010 retrospective confirms a Cannes MIPCOM guest live was recorded; a contemporaneous report lists twelve trip participants. The opening-party date conflicts (Oct. 5 vs. Oct. 6) and remains unresolved.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep MIPCOM distinct from consumer-facing Japan Expo and the New York concert. Treat the source-listed twelve as a shared trip topic, not a per-set cast or individual highlight. Store only month-level completed engagement; preserve the Oct. 5/6 conflict. Industry-facing framing does not prove general-public exclusion or a fan ticket route. Later official DVD access is a separate optional encounter. Research-only: no runtime, ticket guarantee, player awareness, purchase, attendance, or exact set date is verified.',
  evidence: [
    `${dataRoot}/sources.json#AKB15-S618`,
    `${dataRoot}/sources.json#AKB15-S620`,
    `${dataRoot}/sources.json#AKB15-S621`,
    `${dataRoot}/sources.json#AKB15-S622`,
    `${dataRoot}/claims.json#AKB15-C611`,
    `${dataRoot}/claims.json#AKB15-C612`,
    `${dataRoot}/claims.json#AKB15-C613`,
    `${dataRoot}/events.json#${eventId}`,
    ...memberRows.map((row) => `${dataRoot}/member-events.json#${row.id}`),
    'docs/research/akb-2009-cannes-mipcom-industry-showcase-h111.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds three sources, three claims, one completed month-level group engagement, and twelve shared trip-participant topics; no exact day, set-specific roster, runtime content, or live-play proof.',
};

const reportPath = 'docs/research/akb-2009-cannes-mipcom-industry-showcase-h111.md';
const report = `# 2009年坎城 MIPCOM：面向業界的海外接觸與延後認識（H111）

更新：2026-10-27。史實研究已整理；玩家遭遇只是原創設計研究，未接runtime、未驗存檔replay或browser實玩。

## 史實與證據界線

- 2009-07-29，アニメ！アニメ！轉述MIPCOM主辦方公告，預告AKB48於10月5日在25周年開幕派對表演，並把MIPCOM描述為廣播／內容業界的交易展，與面向消費者的Japan Expo區分。這是預告，不是完成證據。
- 2009-10-07，Livedoor刊出坎城行程後記，列北原里英、高城亜樹、藤江れいな、河西智美、倉持明日香、小林香菜、多田愛佳、指原莉乃、仁藤萌乃、菊地彩香、小森美果、佐藤すみれ為「AKB48 in Cannes」參加者。名單只支持共用行程題材；不證明每人參與每一個set，也不提供完整最終出演陣容。
- 同一篇Livedoor前段稱10月5日晚開幕派對、翌日會議；後段卻把「開幕派對」寫成10月6日。Japan Zone於10月7日稱AKB48「昨日」演出，即10月6日。同期7月預告列10月5日。故完成活動可確認在10月MIPCOM期間，精確派對／演出日保持未解；群體及成員題材只記為10月，不假裝日級準確。
- AKB48官方2010-01-20海外遠征DVD公告回顧坎城MIPCOM guest live並稱已完整收錄。這是延後回看路徑；不能變成玩家2009年親歷，也不代表玩家當時知道或買到DVD。

## 玩家遭遇設計草稿（非已實作）

MIPCOM不是一場可假設全城粉絲都能買票入場的演唱會。來源只支持業界展演定位和邀請描述，未找到一般粉絲公開購票路徑；也不能反向斷言任何公眾都被法律或場地規則禁止入場。

> 新聞欄出現一則短訊：AKB48去了法國坎城，為電視節目業界人士表演。你可能第一次聽到「會いに行けるアイドル」被當成一套可向海外業界介紹的團體模式，也可能只把它當成離自己很遠的商業新聞。

- **當年仍在讀書、住在日本以外**：沒有去坎城的時間／旅費，仍可透過本地報紙、論壇轉載或完全未接觸這則消息；地域只影響資訊到達機會，不預設玩家看得懂日文。
- **日本地方城市的新飯**：即使離秋葉原近，也不代表能進入業界派對；可以追讀新聞、把注意力留給地方電視或劇場，也可以略過。
- **媒體／影視／商業內容工作者**：活動的業界定位可能令玩家注意到製作、授權或跨國企劃，但這是玩家職涯帶來的視角，不宣稱當年每位粉絲都如此理解。
- **多年後才入坑或回坑**：2010年官方DVD提供另一個可選回看入口；預算、發售渠道、庫存與所在地都可能令玩家只看到新聞、借到碟、稍後才看，或不感興趣。

可延後的回響不是強制加粉絲度：當玩家後來遇上劇場公演、海外分團或媒體合作時，才可選擇把MIPCOM當成早期海外推廣線索。沒讀過這則新聞的人沒有記憶旗標；不購買DVD、不出國或不關注商業模式都不扣角色價值。成員沒有對玩家說話或私下回應。

## 驗收邊界

- 新增3來源（S620–S622）、3主張（C611–C613）、1個月級團體事件及12筆共享的2009年行程題材；12人都已能對應唯一canonical身份與2009人年，沒有新增人年。
- 菊地彩香依既有canonical身份對應為菊地あやか；保留來源原寫法，不新建重複人物。
- 開幕派對日期與每位成員的逐場演出情況均未解；來源列名不擴張成每場完整cast、個人名場面或玩家接觸證據。
- 故事仍research-only；沒有改runtime、存檔或replay。只跑研究資料validator，不作遊戲實玩宣稱。

## 來源

- [アニメ！アニメ！：AKB48 カンヌの国際番組見本市でパフォーマンス決定](https://animeanime.jp/article/2009/07/29/5027.html)（2009-07-29，預告）
- [ライブドアニュース：新しいアイドルグループの形、AKB48がフランス上陸](https://news.livedoor.com/article/detail/4384381/)（2009-10-07，活動後記與行程參加者名單）
- [Japan Zone：AKB48 at MIPCOM in Cannes](https://www.japan-zone.com/news/2009/10/07/)（2009-10-07，將演出寫為前一日）
- [AKB48官方：DVD MAGAZINE VOL.3「AKB48 海外遠征2009」](https://www.akb48.co.jp/news/detailpage/5864)（2010-01-20，MIPCOM回顧與後來收錄）
`;

function upsert(path, rows) {
  const current = readJson(path);
  for (const row of rows) {
    const index = current.findIndex((candidate) => candidate.id === row.id);
    if (index < 0) current.push(row);
    else if (JSON.stringify(current[index]) !== JSON.stringify(row)) {
      const existing = current[index];
      if (path.endsWith('/sources.json') || path.endsWith('/events.json')) {
        const listField = path.endsWith('/sources.json') ? 'claims' : null;
        if (listField) {
          const { [listField]: _existingLinks, ...existingBase } = existing;
          const { [listField]: _proposedLinks, ...proposedBase } = row;
          if (JSON.stringify(existingBase) !== JSON.stringify(proposedBase) || !row[listField].every((id) => existing[listField].includes(id))) {
            throw new Error(`${path} has incompatible ${row.id}; refusing overwrite.`);
          }
        } else {
          const { source_ids: _existingSources, claim_ids: _existingClaims, ...existingBase } = existing;
          const { source_ids: proposedSources, claim_ids: proposedClaims, ...proposedBase } = row;
          if (JSON.stringify(existingBase) !== JSON.stringify(proposedBase) || !proposedSources.every((id) => existing.source_ids.includes(id)) || !proposedClaims.every((id) => existing.claim_ids.includes(id))) {
            throw new Error(`${path} has incompatible ${row.id}; refusing overwrite.`);
          }
        }
      } else {
        throw new Error(`${path} already has different ${row.id}; refusing overwrite.`);
      }
    }
  }
  writeJson(path, current);
}

upsert(`${dataRoot}/sources.json`, sources);
upsert(`${dataRoot}/claims.json`, claims);
upsert(`${dataRoot}/member-events.json`, memberRows);
upsert(`${dataRoot}/events.json`, [newEvent]);

const allMemberRows = readJson(`${dataRoot}/member-events.json`);
coverage.counts.source_member_event_candidate_rows = allMemberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.counted_topic_count >= row.required_topic_count).length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

const sourceRows = readJson(`${dataRoot}/sources.json`);
const official = sourceRows.find((row) => row.id === 'AKB15-S618');
if (!official) throw new Error('Missing official 2010 DVD source AKB15-S618');
if (!official.claims.includes('AKB15-C612')) official.claims.push('AKB15-C612');
writeJson(`${dataRoot}/sources.json`, sourceRows);

for (const { person, year } of roster) {
  if (!year.counted_topic_ids.includes(topicId)) year.counted_topic_ids.push(topicId);
  year.counted_topic_count = year.counted_topic_ids.length;
}
coverage.updated_at = '2026-10-27';
writeJson(cohortPath, coverage);

const matrix = readJson('config/qa/history-interaction-matrix.json');
const existing = matrix.rows.find((row) => row.id === matrixRow.id);
if (!existing) matrix.rows.push(matrixRow);
else if (JSON.stringify(existing) !== JSON.stringify(matrixRow)) {
  const { claim_ids: existingClaims, evidence: existingEvidence, research_status: existingResearch, acceptance_contract: existingContract, note: existingNote, ...existingBase } = existing;
  const { claim_ids: baseClaims, evidence: baseEvidence, research_status: baseResearch, acceptance_contract: baseContract, note: baseNote, ...base } = matrixRow;
  if (JSON.stringify(existingBase) !== JSON.stringify(base) || !baseClaims.every((id) => existingClaims.includes(id)) || !baseEvidence.every((ref) => existingEvidence.includes(ref)) || !existingResearch.startsWith(baseResearch) || !existingContract.startsWith(baseContract) || !existingNote.includes('twelve shared trip-participant topics')) {
    throw new Error('Different H111 matrix row already exists; refusing overwrite.');
  }
}
matrix.counts.rows = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.checks = matrix.rows.length - matrix.counts.reference_study_only;
writeJson('config/qa/history-interaction-matrix.json', matrix);

const reportFile = resolve(root, reportPath);
try {
  const existingReport = readFileSync(reportFile, 'utf8');
  const conference = '- 2009-09-17，World Screen預告秋元康會在MIPCOM說明AKB48成功構想；アニメ！アニメ！安排10月6日conference，Livedoor事後摘要列出「会いに行けるアイドル」、專用劇場每日公演、三隊並行及粉絲投票決定選拔／曲目。這是媒體摘要，不是講稿，不證明海外合作成交。';
  const sourceLine = '- [World Screen：MIPCOM Unveils Talent Roster](https://worldscreen.com/mipcom-unveils-talent-roster/)（2009-09-17，預告秋元康的conference內容）';
  const normalized = existingReport.replace(`${conference}\n`, '').replace(`${sourceLine}\n`, '');
  if (normalized !== `${report}\n`) throw new Error(`Refusing to overwrite different ${reportPath}`);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  writeFileSync(reportFile, `${report}\n`, 'utf8');
}

console.log(JSON.stringify({ h111: 'upserted', sources: sources.length, claims: claims.length, group_events: 1, shared_member_topics: memberRows.length, new_member_years: 0, matrix: matrix.counts, report: reportPath }, null, 2));
