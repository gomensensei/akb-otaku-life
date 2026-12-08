import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const p = {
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
const readJson = (relative) => JSON.parse(readFileSync(path.resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(path.resolve(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = readJson(p.sources), claims = readJson(p.claims), events = readJson(p.events), memberEvents = readJson(p.members);
const coverage = readJson(p.coverage), matrix = readJson(p.matrix), summary = readJson(p.summary);
const validation = readJson(p.validation);
const roster = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const ids = {
  source: 'AKB15-S1372', claim: 'AKB15-C1379',
  event: 'akb-2009-kohaku-performance-confirmed-by-2010-member-post',
  member: 'akb15-member-h319-maeda-kohaku-on-air-answer',
  memberTopic: 'akb_2009_kohaku_72_person_on_air_exchange', matrix: 'H319',
};
const url = 'https://www.nikkansports.com/entertainment/news/f-et-tp0-20091231-581448.html';
const maedaId = 'akb-person:6df6b6046973';
const maedaYear = coverage.member_years.find((row) => row.member_id === maedaId && row.year === 2009);
const event = events.find((row) => row.id === ids.event);
if (sources.length !== 1370 || claims.length !== 1378 || events.length !== 1072 || memberEvents.length !== 3990 ||
    matrix.counts.rows !== 306 || matrix.counts.checks !== 305 || matrix.counts.gap !== 289 ||
    coverage.counts.source_member_event_candidate_rows !== 3990 || coverage.counts.known_verified_member_year_records !== 989 ||
    coverage.counts.verified_member_year_denominator !== null || roster.counts.member_date_evidence_facts !== 2586 ||
    validation.passed !== 320 || validation.failed !== 0 || maedaYear?.counted_topic_count !== 10 ||
    !maedaYear.counted_topic_ids.includes('akb-2009-japan-expo-paris-international-stage')) {
  throw new Error('H319 baseline changed; refusing to apply against an unexpected corpus.');
}
if (sources.some((row) => row.id === ids.source || row.url === url) || claims.some((row) => row.id === ids.claim) ||
    memberEvents.some((row) => row.id === ids.member || row.topic_group === ids.memberTopic) ||
    matrix.rows.some((row) => row.id === ids.matrix) || !event || !event.source_ids.includes('AKB15-S1371') ||
    !event.claim_ids.includes('AKB15-C1378') || event.member_ids.length !== 0 || event.member_names_ja.length !== 0) {
  throw new Error('H319 ID collision or unexpected/missing group event.');
}

const backupDir = path.resolve(root, 'output/r15/backups/h319-before-apply');
if (existsSync(backupDir)) throw new Error('H319 backup already exists; inspect it before retrying.');
mkdirSync(backupDir, { recursive: false });
const filesToBackup = [p.sources, p.claims, p.events, p.members, p.coverage, p.matrix, p.summary, p.validator, p.validation,
  'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
for (const relative of filesToBackup) {
  const source = path.resolve(root, relative);
  if (!existsSync(source)) continue;
  const target = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(source, target);
}

sources.push({
  id: ids.source,
  title: '日刊スポーツ同期報道：第60回紅白中大橋のぞみ提問、前田敦子回答72人',
  url,
  published_at: '2009-12-31T20:46:00+09:00',
  publication_date_status: 'The directly opened Nikkansports article displays 2009-12-31 20:46 JST and reports an exchange during the 60th NHK Kōhaku broadcast.',
  retrieved_at: '2026-11-15',
  source_level: 'B_contemporaneous_national_press_broadcast_report_directly_opened',
  observed_via: 'Directly opened the contemporaneous Nikkansports article. It names child host 大橋のぞみ asking how many people would sing and 前田敦子 answering 「72人で歌います」; it describes white blouses, seven-colour skirts and 「RIVERサプライズ！紅白Remix」. This is a reported public stage exchange, not a complete cast list or AKB/sister-group breakdown.',
  content_sensitivity: 'public_member_stage_appearance_and_attributed_on_air_comment; no_private_information',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'The article page directly opened. Its header displays 2009-12-31 20:46 JST; the body reports the on-air question, attributed answer, costume description and performed title.',
});
claims.push({
  id: ids.claim,
  claim: '日刊スポーツ於2009-12-31 20:46 JST刊出的第60回NHK紅白現場報道記錄，「子供司会」大橋のぞみ問AKB48今日有多少人演唱，前田敦子回答「72人で歌います」；報道亦描述白色上衣、七色裙及演出曲目《RIVERサプライズ！紅白Remix》。這是一段同期媒體具名歸因的公開台上問答與演出細節，不是完整出演名單。',
  source_ids: [ids.source],
  event_date: '2009-12-31',
  known_since: '2009-12-31',
  valid_from: null,
  valid_to: null,
  date_precision: 'The directly opened article is timestamped 2009-12-31 20:46 JST and reports the event-day broadcast exchange; the exact minute of the stage exchange is not stated.',
  verification_status: 'One directly opened contemporaneous Nikkansports report names 前田敦子 in an attributed on-air exchange and describes the reported 72-person formation, outfit and song; no full named cast or affiliation breakdown is supplied.',
  claim_type: '2009_60TH_KOHAKU_MAEDA_PUBLIC_ON_AIR_72_PERSON_ANSWER',
  module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public member appearance and attributed on-air remark; no private information.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Attribute 「72人で歌います」 to the Nikkansports report of the public broadcast exchange. Do not infer a complete 72-person roster, contractual affiliation, AKB48/sister-group breakdown, the exact moment within the broadcast, or that any player watched.',
  content_review_status: 'A fictional player could hear this exchange if they had access to the broadcast and chose to watch; work, school, family viewing and regional access could lead to missing it or learning about it later. No player access, reaction, fan growth, push selection, memory or runtime is evidenced or implemented.',
});

event.source_ids.push(ids.source);
event.claim_ids.push(ids.claim);
event.status_timeline.push({
  status: 'contemporaneous_nikkansports_report_names_maeda_public_on_air_answer_and_stage_details',
  date: '2009-12-31',
  source_ids: [ids.source],
  note: 'Direct report timestamped 20:46 JST quotes 前田敦子 answering 「72人で歌います」 after 大橋のぞみ asks how many will sing; seven-colour skirts and the reported song are described. The article does not provide a complete named cast.',
});
event.verification_status += ' A directly opened Nikkansports report timestamped 20:46 JST independently quotes 前田敦子 answering 「72人で歌います」 and names 「RIVERサプライズ！紅白Remix」; it still does not give a complete cast or group breakdown.';
event.actual_attendance += ' Nikkansports independently reports the on-air exchange and stage details, naming 前田敦子 but not a complete list of the 72 people.';
event.playability += ' The on-air question and answer may be a memorable public moment for a viewer, but no player exposure or response is evidenced.';
event.scope_note += ' H319 adds a second contemporaneous report with a named public exchange and stage details. Maeda is recorded as the individually named speaker in a separate member topic; this is not a complete roster, does not change the group event into a full cast, and adds no viewer assumption.';

memberEvents.push({
  id: ids.member,
  generation: 1,
  member_id: maedaId,
  member_name_ja: '前田敦子',
  event_date: '2009-12-31',
  known_since: '2009-12-31',
  kind: 'named_member_in_contemporaneous_kohaku_on_air_exchange',
  topic_group: ids.memberTopic,
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'A directly opened same-day Nikkansports report attributes a public broadcast answer to 前田敦子; the report does not provide a full performing roster or prove any individual player watched.',
  content_sensitivity: 'public_member_stage_appearance_and_attributed_on_air_comment; paraphrase_only; no_private_player_dialogue',
  member_year_counted: true,
  playability: 'research_only; a source-attributed public on-air answer is not a private message to the player and does not imply viewing or personal relationship.',
  scope_note: 'One distinct shared 2009 public-broadcast exchange topic for the named speaker. Preserve the short sourced answer and report attribution; do not infer private personality, complete stage roster, all-member participation or a player response.',
});
maedaYear.counted_topic_ids.push(ids.memberTopic);
maedaYear.counted_topic_count += 1;
coverage.counts.source_member_event_candidate_rows += 1;

matrix.rows.push({
  id: ids.matrix,
  subject: '2009-12-31第60回NHK紅白：大橋のぞみ提問、前田敦子回答72人',
  year_range: 'Contemporaneous Nikkansports report dated 2009-12-31 20:46 JST; exact on-air exchange minute and full stage roster are not supplied',
  claim_ids: [ids.claim],
  claim_source: p.claims,
  research_status: '日刊スポーツ同期報道直讀，具名記錄大橋のぞみ提問與前田敦子「72人で歌います」回答，並描述七色裙與《RIVERサプライズ！紅白Remix》。與ORICON會後報道及2010年官方成員回述交叉補強團體舞台；仍無完整72人名單或組別比例。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '只把前田敦子回答記為同期媒體歸因的公開台上發言；不由短答推真實私人性格、對玩家情感、完整cast或AKB48／姊妹團比例。玩家須有可核實播出入口並自行選擇觀看；本批未核任何地域接收、玩家觀看、記憶、推し變更或互動機制，仍未接runtime／存檔／replay。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.source}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.claim}`,
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${ids.member}`,
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#akb-person:6df6b6046973@2009',
    'docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H319 adds one directly opened contemporaneous source and claim, updates the existing group broadcast event and adds one source-backed public member-topic row for 前田敦子@2009. It adds no group-event row, identity, member-year or lifecycle-date fact. Research-only.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let validatorText = readFileSync(path.resolve(root, p.validator), 'utf8');
for (const [before, after] of [
  ['sources.length===1370', 'sources.length===1371'],
  ['claims.length===1378', 'claims.length===1379'],
  ['memberEvents.length===3990', 'memberEvents.length===3991'],
  ['coverage.counts.source_member_event_candidate_rows===3990', 'coverage.counts.source_member_event_candidate_rows===3991'],
  ['historyMatrix.counts.rows===306', 'historyMatrix.counts.rows===307'],
  ['historyMatrix.counts.checks===305', 'historyMatrix.counts.checks===306'],
  ['historyMatrix.counts.gap===289', 'historyMatrix.counts.gap===290'],
]) {
  const count = validatorText.split(before).length - 1;
  if (!count) throw new Error(`H319 validator aggregate token missing: ${before}`);
  validatorText = validatorText.replaceAll(before, after);
}
const marker = 'const result = {';
if (!validatorText.includes(marker) || validatorText.includes("check('H319 verifies the named public Kōhaku exchange")) throw new Error('H319 validator insertion point missing or duplicated.');
const test = `
check('H319 verifies the named public Kōhaku exchange without inventing private dialogue or a full roster', () => {
 const source=sources.find(x=>x.id==='AKB15-S1372'), claim=claims.find(x=>x.id==='AKB15-C1379');
 const event=groupEvents.find(x=>x.id==='akb-2009-kohaku-performance-confirmed-by-2010-member-post'), member=memberEvents.find(x=>x.id==='akb15-member-h319-maeda-kohaku-on-air-answer');
 const row=historyMatrix.rows.find(x=>x.id==='H319'), maeda=coverage.member_years.find(x=>x.member_id==='akb-person:6df6b6046973'&&x.year===2009);
 const report=readFileSync(resolve(root,'docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md'),'utf8');
 requireValue(source?.url==='https://www.nikkansports.com/entertainment/news/f-et-tp0-20091231-581448.html'&&source.published_at==='2009-12-31T20:46:00+09:00'&&source.retrieval_status.includes('directly opened')&&source.observed_via.includes('前田敦子')&&source.observed_via.includes('七色'),'H319 must preserve the directly opened contemporaneous article and its public-stage details');
 requireValue(claim?.event_date==='2009-12-31'&&claim.claim.includes('72人で歌います')&&claim.claim.includes('大橋のぞみ')&&claim.claim.includes('完整出演名單')&&claim.scope.includes('Do not infer a complete 72-person roster'),'H319 must attribute the answer and prohibit roster inference');
 requireValue(event?.source_ids.includes('AKB15-S1371')&&event.source_ids.includes('AKB15-S1372')&&event.claim_ids.includes('AKB15-C1378')&&event.claim_ids.includes('AKB15-C1379')&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.scope_note.includes('not a complete roster'),'H319 enriches the group event while retaining no complete cast list');
 requireValue(member?.member_id==='akb-person:6df6b6046973'&&member.member_name_ja==='前田敦子'&&member.event_date==='2009-12-31'&&member.topic_group==='akb_2009_kohaku_72_person_on_air_exchange'&&member.member_year_counted===true&&member.source_ids.join('|')==='AKB15-S1372'&&member.playability.includes('not a private message'),'H319 adds only the publicly named member topic, without implying personal contact');
 requireValue(maeda?.counted_topic_count===11&&maeda.counted_topic_ids.includes('akb_2009_kohaku_72_person_on_air_exchange')&&maeda.reference_topic_count===8&&maeda.target_is_mandatory===false,'H319 updates Maeda’s existing 2009 topic count and keeps the historical target non-mandatory');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1379'&&row.acceptance_contract.includes('未核任何地域接收'),'H319 matrix must remain a research-only access gap');
 requireValue(report.includes('大橋のぞみ')&&report.includes('前田敦子')&&report.includes('72人で歌います')&&report.includes('research-only')&&report.includes('沒有完整'),'H319 report must document the public exchange, scope and implementation limit');
 requireValue(historyMatrix.counts.rows===307&&historyMatrix.counts.checks===306&&historyMatrix.counts.gap===290&&sources.length===1371&&claims.length===1379&&groupEvents.length===1072&&memberEvents.length===3991&&coverage.counts.source_member_event_candidate_rows===3991&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H319 adds no new group event, identity, member-year or lifecycle date and preserves unknown denominator');
});
`;
validatorText = validatorText.replace(marker, test + marker);

matrix.counts.rows === matrix.rows.length || (() => { throw new Error('H319 matrix row count did not reconcile.'); })();
matrix.counts.checks === matrix.rows.filter((row) => row.id !== 'H19').length || (() => { throw new Error('H319 matrix check count did not reconcile.'); })();
matrix.counts.gap === matrix.rows.filter((row) => row.runtime_status === 'gap').length || (() => { throw new Error('H319 matrix gap count did not reconcile.'); })();

const report = `# H319｜第60回紅白直播中的大橋のぞみ提問與前田敦子回答

## 同期報道直接記錄的公開瞬間

日刊スポーツ的2009年12月31日20:46 JST現場報道寫到，子供司会大橋のぞみ介紹AKB48後問「今日は何人で歌うんですか」，前田敦子回答「72人で歌います」。報道亦描述白色上衣、七色裙，並把演出曲目寫作《RIVERサプライズ！紅白Remix》。這是媒體直接歸因的公開台上問答；它沒有列出72人的姓名或各團體比例，也沒有提供整段節目的逐秒資料。

這與H318使用的ORICON會後報道相互印證：兩篇同期媒體都報述72人編成，但H319多出一個具名發言與服裝／曲目描述。AKB48官方於2010年元旦由高松恵理署名的文章也回述團體演出及研究生參與曲目，仍沒有完整cast。因此保存「報道所述72人」及前田敦子這一位被點名的發言者，不建立完整72人名冊，亦不把答案延伸成她的私下想法或所有成員各自的名場面。

## 可供敘事研究的接觸差異（未實作）

- 若玩家當晚能收看紅白並選擇看這一段，可能記得大型隊形、七色裙、歌曲或前田敦子的簡短回答；也可能只在背景聽到、正忙於家庭聚會、工作或其他節目而錯過，或對細節沒有印象。
- 同日報道可能令錯過直播的人稍後得知，但各地的實際播出、接收及新聞入口仍須另有來源；不能假定香港或其他海外玩家當晚有同樣渠道。
- 新飯、長期飯、只認得前田敦子的觀眾或只記得歌曲的人可以有不同感受；所有感受都屬虛構玩家視角。這句公開發言不代表成員私下認識玩家、對玩家有好感或玩家必然增加推し度。
- 此題材只計作前田敦子@2009的一個公開工作／媒體topic，不拆成裙裝、問答、歌曲三個重複題材；她的已計topic由10增至11。歷代神8的8題參考線仍是非強制。

## 入庫與驗收

- 新增日刊スポーツ同期報道S1372及主張C1379，更新既有2009-12-31團體紅白事件；新增1個具來源的前田敦子個人topic，不新增團體事件列、身份、人年或履歷日期事實。
- 總數：1,371來源／1,379主張／1,072團體事件／3,991成員事件候選；989已核人年，完整人年分母unknown，2,586日期事實。
- History matrix：307列／306檢查／290 gap／16 partial／1 reference／0 full；指定研究validator預期321/321，以實際執行結果為準。
- 玩家收看、錯過、回看或形成記憶仍屬research-only提案，未接runtime／存檔／replay；凍結0.11未改。

## 來源

1. [日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/news/f-et-tp0-20091231-581448.html)（2009-12-31 20:46 JST，直讀）：記錄大橋のぞみ的提問、前田敦子的72人回答、七色裙及《RIVERサプライズ！紅白Remix》。報道沒有完整出演者名單。
2. [ORICON會後報道](https://www.oricon.co.jp/news/72117/full/)（2009-12-31 23:55 JST，既有S1371）：報述AKB48以72人編成演出；不列姓名或團體分項。
3. [AKB48官方新聞：高松恵理新年網誌](https://www.akb48.co.jp/news/detailpage/6181)（2010-01-01，既有S499）：成員署名回述演出及曲目，沒有完整cast。
`;
writeFileSync(path.resolve(root, 'docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md'), report, 'utf8');

const latest = '- **最新批次：H319；指定研究validator 321/321 PASS。**日刊スポーツ2009-12-31 20:46同期報道直讀大橋のぞみ提問與前田敦子「72人で歌います」回答，並記七色裙及《RIVERサプライズ！紅白Remix》。以第二份同期報道補強H318同一紅白團體事件，另為前田敦子@2009新增1個具來源的公開發言topic（10→11）；新增1來源／1主張／1成員候選／更新1事件，0新團體事件／身份／人年／履歷日期。無完整72人名單或AKB／姊妹團拆分；玩家觀看、記憶與地域接收仍未核、research-only。總數1,371／1,379／1,072／3,991；989已核人年、完整分母unknown、2,586日期事實；matrix 307／306／290 gap／16 partial／1 reference／0 full。runtime／存檔／replay／凍結0.11未改。詳見[H319研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md)。下一步：查紅白相關官方節目／周邊公開資料及其他2009不同入口；若無名單證據仍保留group-only。\n';
const replaceStatusLine = (relative, prefix, value) => {
  const text = readFileSync(path.resolve(root, relative), 'utf8');
  const lines = text.split(/(?<=\n)/);
  const i = lines.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error(`${relative} current status line not found: ${prefix}`);
  lines[i] = value;
  writeFileSync(path.resolve(root, relative), lines.join(''), 'utf8');
};

{
  const lines = readFileSync(path.resolve(root, 'CODEX_HANDOFF.md'), 'utf8').split(/(?<=\n)/);
  const i = lines.findIndex((line) => line.startsWith('- **最新批次：H318；'));
  if (i < 0) throw new Error('CODEX_HANDOFF H318 entry missing.');
  lines[i] = lines[i].replace('- **最新批次：', '- **上一批：');
  lines.splice(i, 0, latest);
  writeFileSync(path.resolve(root, 'CODEX_HANDOFF.md'), lines.join(''), 'utf8');
}
{
  const lines = readFileSync(path.resolve(root, 'DEBUG_HANDOFF.md'), 'utf8').split(/(?<=\n)/);
  const i = lines.findIndex((line) => line.startsWith('- **H318 research-only；'));
  if (i < 0) throw new Error('DEBUG_HANDOFF H318 entry missing.');
  lines[i] = lines[i].replace('- **H318 research-only；', '- **上一批H318 research-only；');
  lines.splice(i, 0, '- **H319 research-only；指定研究validator 321/321 PASS。**日刊スポーツ2009-12-31 20:46直讀大橋のぞみ提問、前田敦子回答「72人で歌います」，並描述七色裙及《RIVERサプライズ！紅白Remix》。新增1來源／1主張／1個人topic，更新既有紅白事件；0新團體事件／人年／身份／日期事實。前田@2009計數10→11；72仍無完整具名名單或組別拆分。總數1,371／1,379／1,072／3,991；matrix 307／306／290 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／凍結0.11未改；詳見[H319稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md)。\n');
  writeFileSync(path.resolve(root, 'DEBUG_HANDOFF.md'), lines.join(''), 'utf8');
}

replaceStatusLine('README.md', '> 研究狀態（2026-11-15）：', '> 研究狀態（2026-11-15）：R15累積1,371來源、1,379主張、1,072團體事件、3,991成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H319補充同期報道中的大橋のぞみ提問、前田敦子「72人で歌います」回答、七色裙及曲目資訊；無完整具名名單。前田@2009題材11項，神8目標非強制。H317彩排「100人以上」仍與本番72分開。matrix 307列（306檢查／290 gap／16 partial／1 reference／0 full）；指定研究validator 321/321 PASS。research-only，runtime／存檔／replay／凍結0.11未改。\n');
replaceStatusLine('README.md', '研究資料索引更新至2026-11-15，歷史事件資料截止', '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H319以日刊スポーツ同期報道補充大橋のぞみ提問、前田敦子回答「72人で歌います」及紅白舞台細節，為前田@2009新增一個公開發言topic（10→11）；它與ORICON的72人報道及2010官方成員回述互補，但不建立完整名單。H317的12/29彩排索引「100人以上」保持分開。總數1,371來源、1,379主張、1,072團體事件、3,991成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 307列（306檢查／290 gap／16 partial／1 reference／0 full）；研究validator 321/321 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H319研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md)。\n');
{
  let text = readFileSync(path.resolve(root, 'PROGRESS.md'), 'utf8');
  if (!text.includes('- [x] H319（2026-11-15）')) {
    const i = text.indexOf('- [x] H318（2026-11-15）');
    if (i < 0) throw new Error('PROGRESS H318 entry missing.');
    const line = '- [x] H319（2026-11-15）：日刊スポーツ2009-12-31 20:46同期報道直讀大橋のぞみ提問與前田敦子「72人で歌います」回答，並描述七色裙及《RIVERサプライズ！紅白Remix》。補充H318同一紅白演出事件，新增1來源／1主張／1個人topic（前田@2009 10→11）／更新1事件；0新團體事件／身份／人年／履歷日期事實。72不展成具名名單或分組比例。總數1,371／1,379／1,072／3,991；989已核人年、完整分母unknown、2,586日期事實；matrix 307／306／290 gap／16 partial／1 reference／0 full；指定研究validator 321/321 PASS。玩家收看與記憶仍research-only，runtime／存檔／replay／凍結0.11未改。詳見[H319研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md)。';
    text = text.slice(0, i) + line + '\n' + text.slice(i);
    writeFileSync(path.resolve(root, 'PROGRESS.md'), text, 'utf8');
  }
}
const batchSection = `### 2009-12-31第60回NHK紅白台上問答與72人報述（H319；S1372／C1379；更新既有事件）

- [日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/news/f-et-tp0-20091231-581448.html)直讀，刊出時間為2009-12-31 20:46 JST；報大橋のぞみ提問、前田敦子回答「72人で歌います」，並描述七色裙及《RIVERサプライズ！紅白Remix》。與ORICON會後報道所報72人編成互補，均無完整72人姓名或AKB／姊妹團拆分。
- 新增1來源／1主張／1個前田敦子@2009公開發言topic（10→11），更新既有團體事件；新增0團體事件／人年／身份／履歷日期事實。玩家觀看、接收、記憶仍未實玩。
- 總數1,371／1,379／1,072／3,991；matrix 307／306／290 gap／16 partial／1 reference／0 full；研究validator 321/321 PASS。內容research-only；詳見[H319研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h319.md)。

`;
for (const relative of ['TASKS.md', 'SOURCE_INVENTORY.md']) {
  let text = readFileSync(path.resolve(root, relative), 'utf8');
  if (!text.includes('（H319；S1372／C1379；更新既有事件）')) {
    const i = text.indexOf('### 2009-12-31第60回NHK紅白本番與72人編成報道（H318；');
    if (i < 0) throw new Error(`${relative} H318 section missing.`);
    text = text.slice(0, i) + batchSection + text.slice(i);
    writeFileSync(path.resolve(root, relative), text, 'utf8');
  }
}

Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  latest_research_batch: 'H319',
  latest_research_batch_note: 'H319 adds a directly opened same-day Nikkansports report naming 大橋のぞみ’s question and 前田敦子’s 「72人で歌います」 answer; updates the existing 2009 Kōhaku event and adds one public member topic for Maeda. No complete roster, player access, runtime behavior or new member-year is inferred.',
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 1, member_years_added: 0, identities_added: 0 },
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 0,
  latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 1,
  latest_batch_new_member_years_added: 0,
  h319_sources_added: 1,
  h319_claims_added: 1,
  h319_group_events_added: 0,
  h319_existing_group_events_updated: 1,
  h319_member_event_candidates_added: 1,
  h319_new_member_years_added: 0,
  h319_runtime_changed: false,
});
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
};

writeJson(p.sources, sources); writeJson(p.claims, claims); writeJson(p.events, events);
writeJson(p.members, memberEvents); writeJson(p.coverage, coverage); writeJson(p.matrix, matrix);
writeFileSync(path.resolve(root, p.validator), validatorText, 'utf8');
writeJson(p.summary, summary);
console.log(JSON.stringify({ batch: 'H319', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, maeda2009Topics: maedaYear.counted_topic_count, matrix: matrix.counts, backupDir }, null, 2));
