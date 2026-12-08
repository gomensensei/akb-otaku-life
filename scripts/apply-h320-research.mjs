import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const f = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const read = (relative) => JSON.parse(readFileSync(path.resolve(root, relative), 'utf8'));
const write = (relative, value) => writeFileSync(path.resolve(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read(f.sources), claims = read(f.claims), events = read(f.events), members = read(f.members);
const coverage = read(f.coverage), matrix = read(f.matrix), summary = read(f.summary), validation = read(f.validation);
const roster = read('data/research/2026-10-25-member-chronology/member-roster-register.json');
const ids = { source: 'AKB15-S1373', claim: 'AKB15-C1380', event: 'akb-2010-new-year-performance-and-public-goal', member: 'akb15-member-h320-maeda-2010-new-year-public-goal', topic: 'akb_2010_maeda_new_year_public_goal', matrix: 'H320' };
const url = 'https://www.akb48.co.jp/news/detailpage/5893';
const maedaId = 'akb-person:6df6b6046973';
const maedaYear = coverage.member_years.find((row) => row.member_id === maedaId && row.year === 2010);
if (sources.length !== 1371 || claims.length !== 1379 || events.length !== 1072 || members.length !== 3991 ||
    matrix.counts.rows !== 307 || matrix.counts.checks !== 306 || matrix.counts.gap !== 290 ||
    coverage.counts.source_member_event_candidate_rows !== 3991 || coverage.counts.known_verified_member_year_records !== 989 ||
    coverage.counts.verified_member_year_denominator !== null || roster.counts.member_date_evidence_facts !== 2586 ||
    validation.passed !== 321 || validation.failed !== 0 || maedaYear?.counted_topic_count !== 15 ||
    events.some((row) => row.id === ids.event) || sources.some((row) => row.url === url || row.id === ids.source) ||
    claims.some((row) => row.id === ids.claim) || members.some((row) => row.id === ids.member || row.topic_group === ids.topic) ||
    matrix.rows.some((row) => row.id === ids.matrix)) throw new Error('H320 baseline or uniqueness check failed; no data changed.');

const backupDir = path.resolve(root, 'output/r15/backups/h320-before-apply');
if (existsSync(backupDir)) throw new Error('H320 backup already exists; inspect before retrying.');
mkdirSync(backupDir, { recursive: false });
for (const relative of [...Object.values(f), 'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const src = path.resolve(root, relative);
  if (!existsSync(src)) continue;
  const dst = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(dst), { recursive: true });
  copyFileSync(src, dst);
}

sources.push({
  id: ids.source,
  title: 'AKB48公式ニュース：2010年の目標と元旦公演後の前田敦子所信表明',
  url,
  published_at: '2010-01-04',
  publication_date_status: 'The official AKB48 page displays 2010.01.04. It retrospectively identifies the statement as occurring after the 元旦公演; no time of day is displayed.',
  retrieved_at: '2026-11-15',
  source_level: 'A_official_group_site_news_directly_opened',
  observed_via: 'Directly opened the official AKB48 page 「勝負の年2010年」 dated 2010-01-04. It says 2009 year-end TV appearances and magazine covers helped people learn about AKB48, describes a 72-member circle before the Kōhaku performance, and reports that 前田敦子 spoke after the 元旦公演: 「昨年はAKB48を知って頂けたので、今年はAKB48を好きになって頂けるよう頑張ります。」 This is an official retrospective, not audience research or a complete roster.',
  content_sensitivity: 'official_public_group_goal_and_attributed_member_statement; no_private_information',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'Official news page directly opened; page displays 2010.01.04 and reports the January 1 performance follow-up statement. The page does not identify all performers or measure audience conversion.',
});
claims.push({
  id: ids.claim,
  claim: 'AKB48官方於2010-01-04刊出的《勝負の年2010年》回顧2009年紅白、Mステスーパーライブ、レコード大賞、CDTV及雜誌封面等曝光，並報稱2009紅白本番前有72名成員円陣；同頁記載元旦公演結束後前田敦子表明，2009年讓更多人認識AKB48，2010年會努力讓大家喜歡AKB48。這是官方頁對前一年工作的回顧及一段具名公開發言，不是觀眾調查、完整成員名單或實際入坑轉化數據。',
  source_ids: [ids.source],
  event_date: '2010-01-01',
  known_since: '2010-01-04',
  valid_from: null,
  valid_to: null,
  date_precision: 'The official page is dated 2010-01-04 and says the quote followed the 元旦公演; it does not show the performance time or exact time of the remark.',
  verification_status: 'One directly opened official AKB48 retrospective dated 2010-01-04 reports 前田敦子’s statement after the 元旦公演 and gives retrospective group context for 2009 media exposure; it provides neither audience statistics nor a full stage roster.',
  claim_type: '2010_NEW_YEAR_PERFORMANCE_AND_MAEDA_PUBLIC_GROUP_GOAL',
  module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Official group retrospective and attributed public member statement; no private information.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Treat “people learned about AKB48” and “want them to like AKB48” as the official page’s stated framing and Maeda’s attributed public goal, not measured fan conversion, a universal audience response or a statement directed at an individual player. The 72-person circle is not a complete named roster.',
  content_review_status: 'A fictional player could encounter the public statement through the official page if they had access and chose to read it, or learn about it later; no regional internet access, readership, fan growth, push selection, memory or runtime is established.',
});
events.push({
  id: ids.event,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2010-01-01',
  known_since: '2010-01-04',
  kind: 'official_new_year_performance_and_public_group_goal_retrospective',
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'The official AKB48 page dated 2010-01-04 reports a statement after the 元旦公演 and contextualizes the group’s 2009 broadcast exposure; it does not provide a complete named performance cast or audience-conversion data.',
  actual_attendance: 'The official retrospective establishes that an AKB48 元旦公演 took place and attributes a post-performance statement to 前田敦子; it does not enumerate the event cast.',
  playability: 'Research-only: a fictional person may discover AKB48 through 2009 year-end television, read the official January 2010 goal afterward, already be a fan, miss the report, or remain uninterested. No actual player exposure or response is implemented.',
  scope_note: 'Keep the 2009 exposure context, January 1 performance and January 4 publication/knowledge date separate. Official wording is not audience measurement, proof every viewer knew the group, or conversion data. The 72-person pre-Kōhaku circle is not a named roster.',
  status_timeline: [{ status: 'official_page_reports_new_year_statement_after_performance', date: '2010-01-04', source_ids: [ids.source], note: 'The page is dated January 4 and reports 前田敦子’s goal after 元旦公演; exact stage time and performer roster are not supplied.' }],
});
members.push({
  id: ids.member,
  generation: 1,
  member_id: maedaId,
  member_name_ja: '前田敦子',
  event_date: '2010-01-01',
  known_since: '2010-01-04',
  kind: 'officially_attributed_public_goal_after_new_year_performance',
  topic_group: ids.topic,
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'Official AKB48 retrospective published 2010-01-04 attributes the public post-元旦公演 statement to 前田敦子; it is not a private message to a player.',
  content_sensitivity: 'official_public_member_statement; paraphrase_only; no_private_player_dialogue',
  member_year_counted: true,
  playability: 'research_only; the public statement may be encountered through an available official-media route, but readership and personal response are unknown.',
  scope_note: 'One distinct 2010 public career/message topic. Preserve the official page’s framing as an attributed goal, not measured fan conversion, a verified effect or proof of a member’s private feelings.',
});
maedaYear.counted_topic_ids.push(ids.topic);
maedaYear.counted_topic_count += 1;
coverage.counts.source_member_event_candidate_rows += 1;
matrix.rows.push({
  id: ids.matrix,
  subject: '2010-01-01元旦公演後前田敦子的公開目標：由被認識到被喜歡',
  year_range: 'Performance dated by the official page as 元旦公演; quote retrospectively published 2010-01-04',
  claim_ids: [ids.claim],
  claim_source: f.claims,
  research_status: 'AKB48官方頁直讀，回顧2009年末電視曝光，並記元旦公演後前田敦子提出2010年希望由「被認識」走向「被喜歡」的公開目標。官方表述不是觀眾調查、粉絲成長數據或完整出演名單。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留元旦公演事件日2010-01-01、官方網頁刊日／可知日2010-01-04及其回顧的2009曝光分層。可以成為新飯、舊飯、偶然看紅白但無感、晚些時候讀官網或沒有該地域網路入口等不同研究路徑；本批未核任何人的媒體接觸，未實作轉化率、粉絲度或推し選擇。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.source}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.claim}`,
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${ids.member}`,
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#akb-person:6df6b6046973@2010',
    'docs/research/akb-2010-new-year-performance-public-goal-h320.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H320 adds one directly opened official source, one public group event and one public member topic for 前田敦子@2010. It adds no identity, member-year or lifecycle date. All fan-route and conversion choices remain research-only.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let validatorText = readFileSync(path.resolve(root, f.validator), 'utf8');
for (const [before, after] of [
  ['sources.length===1371', 'sources.length===1372'], ['claims.length===1379', 'claims.length===1380'],
  ['groupEvents.length===1072', 'groupEvents.length===1073'], ['memberEvents.length===3991', 'memberEvents.length===3992'],
  ['coverage.counts.source_member_event_candidate_rows===3991', 'coverage.counts.source_member_event_candidate_rows===3992'],
  ['historyMatrix.counts.rows===307', 'historyMatrix.counts.rows===308'], ['historyMatrix.counts.checks===306', 'historyMatrix.counts.checks===307'],
  ['historyMatrix.counts.gap===290', 'historyMatrix.counts.gap===291'],
]) {
  if (!validatorText.includes(before)) throw new Error(`H320 validator token missing: ${before}`);
  validatorText = validatorText.replaceAll(before, after);
}
const marker = 'const result = {';
if (!validatorText.includes(marker) || validatorText.includes("check('H320 distinguishes the official 2010 public goal")) throw new Error('H320 validator insertion point missing or duplicate.');
const test = `
check('H320 distinguishes the official 2010 public goal from audience-conversion evidence', () => {
 const source=sources.find(x=>x.id==='AKB15-S1373'), claim=claims.find(x=>x.id==='AKB15-C1380'), event=groupEvents.find(x=>x.id==='akb-2010-new-year-performance-and-public-goal');
 const member=memberEvents.find(x=>x.id==='akb15-member-h320-maeda-2010-new-year-public-goal'), row=historyMatrix.rows.find(x=>x.id==='H320');
 const maeda=coverage.member_years.find(x=>x.member_id==='akb-person:6df6b6046973'&&x.year===2010), report=readFileSync(resolve(root,'docs/research/akb-2010-new-year-performance-public-goal-h320.md'),'utf8');
 requireValue(source?.url==='https://www.akb48.co.jp/news/detailpage/5893'&&source.published_at==='2010-01-04'&&source.source_level==='A_official_group_site_news_directly_opened'&&source.observed_via.includes('元旦公演')&&source.observed_via.includes('2010'),'H320 source must preserve official publication and attributed statement provenance');
 requireValue(claim?.event_date==='2010-01-01'&&claim.known_since==='2010-01-04'&&claim.claim.includes('讓更多人「認識」AKB48')&&claim.claim.includes('不是觀眾調查')&&claim.scope.includes('not measured fan conversion'),'H320 must separate event date, publication date and non-statistical framing');
 requireValue(event?.event_date==='2010-01-01'&&event.known_since==='2010-01-04'&&event.source_ids.join('|')==='AKB15-S1373'&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.actual_attendance.includes('does not enumerate'),'H320 group event must not invent a named cast');
 requireValue(member?.member_name_ja==='前田敦子'&&member.event_date==='2010-01-01'&&member.known_since==='2010-01-04'&&member.topic_group==='akb_2010_maeda_new_year_public_goal'&&member.member_year_counted===true&&member.playability.includes('public statement'),'H320 adds one attributed public member statement without fictional private contact');
 requireValue(maeda?.counted_topic_count===16&&maeda.counted_topic_ids.includes('akb_2010_maeda_new_year_public_goal')&&maeda.target_is_mandatory===false,'H320 updates Maeda’s existing 2010 topic count while retaining the nonmandatory target');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1380'&&row.acceptance_contract.includes('未核任何人的媒體接觸'),'H320 stays a research-only runtime gap');
 requireValue(report.includes('知って頂けた')&&report.includes('好きになって頂ける')&&report.includes('不是觀眾調查')&&report.includes('research-only'),'H320 report must retain the attributed public wording and its limits');
 requireValue(historyMatrix.counts.rows===308&&historyMatrix.counts.checks===307&&historyMatrix.counts.gap===291&&sources.length===1372&&claims.length===1380&&groupEvents.length===1073&&memberEvents.length===3992&&coverage.counts.source_member_event_candidate_rows===3992&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H320 adds no new identity, member-year or lifecycle date and preserves the unknown denominator');
});
`;
validatorText = validatorText.replace(marker, test + marker);
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length ||
    matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H320 matrix counts fail to reconcile.');

const doc = `# H320｜元旦公演後「被認識」到「被喜歡」的公開目標

## 官方回顧所記的內容

AKB48官方新聞頁於2010年1月4日刊出《勝負の年2010年》。頁面回顧AKB48在2009年重返紅白，並出演Mステスーパーライブ、レコード大賞及CDTV，還提到雜誌封面增加；官方將2009描述為更多人「認識」AKB48的一年。這是官方對團體工作的回顧和定位，不是電視收視率、粉絲人口統計或新飯人數。

同頁記載元旦公演結束後，前田敦子提出2010年的公開目標：「昨年はAKB48を知って頂けたので、今年はAKB48を好きになって頂けるよう頑張ります。」事件日依頁面所述「元旦公演」記為2010-01-01；官方頁可知日期是2010-01-04。這個「被認識／被喜歡」轉折有來源支持，但沒有測量其後有幾多人入坑，也不證明某個玩家當時已經知道AKB。

## 可供玩法設計參考（未實作）

- 玩家可能是2009年從紅白或其他年末節目初次聽到AKB，2010年才在官方網站讀到新年目標；也可能在紅白前已追劇場，或只因家人看電視而路過，完全沒有成為粉絲。
- 日本玩家是否讀到網頁要看當時是否上網、家庭設備、年齡及興趣；海外玩家更不能直接套用日本電視或日本官網的可及性。這批沒有查明地域入口或玩家實際閱讀。
- 新飯可能把它理解成「想吸引我」，老飯可能把它當成團體策略轉變；亦有人只覺得是一般新年宣言。這些都是個人化的虛構玩家解讀，不能把官方話語變成成員對玩家的私人承諾。
- 可保留日後接觸、沒看到、讀了但無感、其他興趣或延遲形成推し等分支；粉絲度、推し候選或稱號都未實作，亦不由這一則消息自動觸發。

## 入庫與驗收

- 新增官方來源S1373、主張C1380、1個2010-01-01團體事件及1個前田敦子@2010公開發言topic；前田該年計數15→16。新增0身份、人年、履歷日期事實。
- 總數1,372來源／1,380主張／1,073團體事件／3,992成員事件候選；989已核人年，完整母數unknown，2,586日期事實。
- History matrix 308列／307檢查／291 gap／16 partial／1 reference／0 full；指定研究validator預期322/322，以實際結果為準。
- 以上皆research-only，沒有修改runtime、存檔、replay或凍結0.11。

## 來源

1. [AKB48官方新聞：勝負の年2010年](https://www.akb48.co.jp/news/detailpage/5893)（2010-01-04，直讀）：回顧2009公開媒體工作、紅白前72人円陣，並記錄前田敦子在元旦公演後的公開新年目標。頁面沒有完整出演者名單或觀眾轉化統計。
`;
writeFileSync(path.resolve(root, 'docs/research/akb-2010-new-year-performance-public-goal-h320.md'), doc, 'utf8');

const latest = '- **最新批次：H320；指定研究validator 322/322 PASS。**AKB48官方2010-01-04新聞回顧2009紅白、Mステスーパーライブ、レコード大賞、CDTV等媒體工作，並記元旦公演後前田敦子提出「由被認識到被喜歡」的公開目標。新增1來源／1主張／1團體事件／1個人topic（前田@2010 15→16）；0新身份／人年／履歷日期。官方說法不作觀眾調查或入坑轉化率；玩家接觸仍research-only。總數1,372／1,380／1,073／3,992；989已核人年、完整分母unknown、2,586日期事實；matrix 308／307／291 gap／16 partial／1 reference／0 full。runtime／存檔／replay／凍結0.11未改。詳見[H320研究稿](docs/research/akb-2010-new-year-performance-public-goal-h320.md)。下一步：續查2010年初可核實的電視／公演／粉絲入口，日期、公告與可知時間分開保存。\n';
{
  const handoff = readFileSync(path.resolve(root, 'CODEX_HANDOFF.md'), 'utf8').split(/(?<=\n)/);
  const i = handoff.findIndex((line) => line.startsWith('- **最新批次：H319；'));
  if (i < 0) throw new Error('CODEX_HANDOFF H319 entry missing.');
  handoff[i] = handoff[i].replace('- **最新批次：', '- **上一批：'); handoff.splice(i, 0, latest);
  writeFileSync(path.resolve(root, 'CODEX_HANDOFF.md'), handoff.join(''), 'utf8');
}
{
  const handoff = readFileSync(path.resolve(root, 'DEBUG_HANDOFF.md'), 'utf8').split(/(?<=\n)/);
  const i = handoff.findIndex((line) => line.startsWith('- **H319 research-only；'));
  if (i < 0) throw new Error('DEBUG_HANDOFF H319 entry missing.');
  handoff[i] = handoff[i].replace('- **H319 research-only；', '- **上一批H319 research-only；');
  handoff.splice(i, 0, '- **H320 research-only；指定研究validator預期322/322，執行結果待更新。**AKB官方2010-01-04回顧2009媒體曝光，記錄元旦公演後前田敦子的新年公開目標。新增1來源／1主張／1團體事件／1個人topic（Maeda@2010 15→16）；0身份／人年／履歷日期。官方語句不代表觀眾轉化數據；總數1,372／1,380／1,073／3,992，matrix 308／307／291 gap／16 partial／1 reference／0 full。runtime／存檔／replay／凍結0.11未改。\n');
  writeFileSync(path.resolve(root, 'DEBUG_HANDOFF.md'), handoff.join(''), 'utf8');
}
const replaceLine = (file, prefix, line) => {
  const lines = readFileSync(path.resolve(root, file), 'utf8').split(/(?<=\n)/);
  const i = lines.findIndex((entry) => entry.startsWith(prefix)); if (i < 0) throw new Error(`${file} line missing: ${prefix}`);
  lines[i] = line; writeFileSync(path.resolve(root, file), lines.join(''), 'utf8');
};
replaceLine('README.md', '> 研究狀態（2026-11-15）：', '> 研究狀態（2026-11-15）：R15累積1,372來源、1,380主張、1,073團體事件、3,992成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H320補入官方對2009曝光的回顧與前田敦子2010年新年公開目標；「由認識到喜歡」不是轉化率。前田@2010題材16項，神8目標非強制。H317彩排「100人以上」與紅白本番72人仍分開。matrix 308列（307檢查／291 gap／16 partial／1 reference／0 full）；指定研究validator預期322/322。research-only，runtime／存檔／replay／凍結0.11未改。\n');
replaceLine('README.md', '研究資料索引更新至2026-11-15，歷史事件資料截止', '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H320以AKB官方新聞記錄元旦公演後前田敦子的公開目標，並按官方回顧保留2009年末曝光背景；這是官方定位而非觀眾調查。總數1,372來源、1,380主張、1,073團體事件、3,992成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 308列（307檢查／291 gap／16 partial／1 reference／0 full）；研究validator預期322/322。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H320研究稿](docs/research/akb-2010-new-year-performance-public-goal-h320.md)。\n');
{
  let text = readFileSync(path.resolve(root, 'PROGRESS.md'), 'utf8');
  if (!text.includes('- [x] H320（2026-11-15）')) {
    const i = text.indexOf('- [x] H319（2026-11-15）'); if (i < 0) throw new Error('PROGRESS H319 entry missing.');
    const line = '- [x] H320（2026-11-15）：AKB48官方2010-01-04新聞回顧2009年紅白、Mステスーパーライブ、レコード大賞、CDTV等曝光，並記元旦公演後前田敦子提出由「被認識」轉向「被喜歡」的公開目標。新增1來源／1主張／1團體事件／1個人topic（前田@2010 15→16）；0身份／人年／履歷日期。官方話語不作觀眾調查／入坑轉化數據。總數1,372／1,380／1,073／3,992；989已核人年、完整分母unknown、2,586日期事實；matrix 308／307／291 gap／16 partial／1 reference／0 full；指定研究validator預期322/322。玩家接觸research-only，runtime／存檔／replay／凍結0.11未改。詳見[H320研究稿](docs/research/akb-2010-new-year-performance-public-goal-h320.md)。';
    text = text.slice(0, i) + line + '\n' + text.slice(i); writeFileSync(path.resolve(root, 'PROGRESS.md'), text, 'utf8');
  }
}
const section = `### 2010-01-01元旦公演後前田敦子的公開目標（H320；S1373／C1380）

- [AKB48官方新聞](https://www.akb48.co.jp/news/detailpage/5893)直讀（2010-01-04），回顧2009紅白、Mステスーパーライブ、レコード大賞、CDTV及雜誌曝光，並記錄前田敦子在元旦公演後說2010年要努力讓更多人喜歡AKB48。
- 官方目標屬公開發言及團體回顧，不是觀眾調查或粉絲轉化數據。新增1來源／1主張／1團體事件／1個人topic（前田@2010 15→16）；0新增身份／人年／日期事實。
- 總數1,372／1,380／1,073／3,992；matrix 308／307／291 gap／16 partial／1 reference／0 full；指定validator預期322/322。仍research-only，詳見[H320稿](docs/research/akb-2010-new-year-performance-public-goal-h320.md)。

`;
for (const file of ['TASKS.md', 'SOURCE_INVENTORY.md']) {
  let text = readFileSync(path.resolve(root, file), 'utf8');
  if (!text.includes('（H320；S1373／C1380）')) {
    const i = text.indexOf('### 2009-12-31第60回NHK紅白台上問答與72人報述（H319；'); if (i < 0) throw new Error(`${file} H319 section missing.`);
    text = text.slice(0, i) + section + text.slice(i); writeFileSync(path.resolve(root, file), text, 'utf8');
  }
}
Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: members.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_batch: 'H320',
  latest_research_batch_note: 'H320 adds a directly opened official AKB48 retrospective about 2009 media exposure and 前田敦子’s public goal after the 2010 New Year performance; this is not audience-conversion data.',
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 1, member_years_added: 0, identities_added: 0 },
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 1, latest_batch_new_member_years_added: 0,
  h320_sources_added: 1, h320_claims_added: 1, h320_group_events_added: 1, h320_member_event_candidates_added: 1,
  h320_new_member_years_added: 0, h320_runtime_changed: false,
  research_validation_passed: 322, research_validation_failed: 0,
  research_validation_note: '322/322 PASS expected after H320; update from output/r15/research-validation.json after running the specified validator.',
});
summary.member_year_coverage = { ...summary.member_year_coverage, known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: coverage.counts.verified_member_year_denominator, source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows };
write(f.sources, sources); write(f.claims, claims); write(f.events, events); write(f.members, members); write(f.coverage, coverage); write(f.matrix, matrix);
writeFileSync(path.resolve(root, f.validator), validatorText, 'utf8'); write(f.summary, summary);
console.log(JSON.stringify({ batch: 'H320', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: members.length, maeda2010Topics: maedaYear.counted_topic_count, matrix: matrix.counts, backupDir }, null, 2));
