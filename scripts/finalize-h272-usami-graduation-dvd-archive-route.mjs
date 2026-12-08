import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupDir = resolve(root, 'output/r15/backups/h272-before-apply');
const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'data/research/2026-10-25-member-chronology/staged-members.json',
  'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs',
  'PROGRESS.md', 'TASKS.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
];
mkdirSync(backupDir, { recursive: true });
for (const file of files) {
  const sourcePath = resolve(root, file);
  if (!existsSync(sourcePath)) throw new Error(`Required H272 file is missing: ${file}`);
  const backupPath = resolve(backupDir, file);
  if (!existsSync(backupPath)) {
    mkdirSync(resolve(backupPath, '..'), { recursive: true });
    copyFileSync(sourcePath, backupPath);
  }
}

const readJson = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const writeJson = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const readText = (file) => readFileSync(resolve(root, file), 'utf8');
const writeText = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const dataDir = 'data/research/2026-10-25-akb-milestones/';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const sources = readJson(`${dataDir}sources.json`);
const claims = readJson(`${dataDir}claims.json`);
const events = readJson(`${dataDir}events.json`);
const memberEvents = readJson(`${dataDir}member-events.json`);
const coverage = readJson(coveragePath);
const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const stagedMembers = readJson(stagedPath);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = readText(validatorPath);
const identityId = 'akb-person:8087b2744722';
const candidateId = 'akb15-member-2006-h90-usami-graduation-and-mc-path';
const relatedEventId = 'akb-2006-usami-graduation-announcement-and-sendoff-plan';
const sourceId = 'AKB15-S1294';
const claimId = 'AKB15-C1305';
const archiveEventId = 'akb-2006-usami-graduation-dvd-release-route';
const h20 = matrix.rows.find((row) => row.id === 'H20');
const usami = coverage.members.find((row) => row.id === identityId);
const usamiStaged = stagedMembers.find((row) => row.id === identityId);
const candidate = memberEvents.find((row) => row.id === candidateId);
const priorEvent = events.find((row) => row.id === relatedEventId);
if (!h20 || !usami || !usamiStaged || !candidate || !priorEvent) throw new Error('H272 baseline objects are missing.');
if (sources.length !== 1292 || claims.length !== 1304 || events.length !== 1036 || memberEvents.length !== 3864 || coverage.counts.known_verified_member_year_records !== 989) {
  throw new Error('H272 baseline totals differ from the reviewed H271 handoff; inspect before applying.');
}
if (sources.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) || events.some((row) => row.id === archiveEventId) || validator.includes("check('H272 adds the scheduled DVD archive route")) {
  throw new Error('H272 appears to have been applied already; refusing duplicate insertion.');
}

const source = {
  id: sourceId,
  title: 'AKB48 Official Blog：「宇佐美友紀卒業DVD完成！」',
  url: 'https://ameblo.jp/akihabara48/entry-10013939480.html',
  published_at: null,
  publication_date_status: 'The current page rendering does not display the article publication timestamp. The body announces the DVD sales date as 2006-06-26 from 16:00.',
  retrieved_at: '2026-11-06',
  source_level: 'A_contemporary_official_blog_directly_opened',
  observed_via: 'Directly opened the official AKB48 Blog on 2026-11-06. The post states that first-generation member 宇佐美友紀 remained with AKB48 through 2006-03-31, and announces a 30-minute graduation DVD, 「SPECIAL EDITION AKB48『Memories』/宇佐美友紀」, scheduled for sale from 2006-06-26 16:00 at ¥2,500 tax included. Described contents include the March 31 Team A finale, footage from audition to graduation, a special interview, and off-stage footage. This establishes the official announced offer and its listed contents, not stock, completed sale, individual attendance in the finale footage, a player’s purchase/viewing, or a continuous membership interval.',
  content_sensitivity: 'public_professional_history_and_product_announcement; no private motive or personal response inferred',
  rights_status: 'metadata_and_limited_factual_paraphrase_only_no_video_or_blog_text_mirrored',
  claims: [claimId],
  retrieval_status: 'official_blog_directly_opened_2026-11-06; article_publication_timestamp_not_displayed; announced_sale_and_contents_only',
};
const claim = {
  id: claimId,
  claim: 'AKB48官方Blog直接刊載的畢業DVD公告稱，宇佐美友紀作為1期生留籍至2006-03-31，並預告《Memories》/宇佐美友紀畢業DVD由2006-06-26 16:00起發售；列明30分鐘、含稅2,500円，內容包括3月31日Team A千秋樂、甄選至畢業的紀錄影像、特別訪問及幕後影像。公告證明官方列出的發售安排與DVD內容，不單獨證明實際供貨／售出、宇佐美當日實際登台、玩家購買或觀看，也不證明連續在籍期間。',
  source_ids: [sourceId],
  event_date: '2006-06-26',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'The official post announces sales from 2006-06-26 16:00; the article publication timestamp is not shown in the current page rendering, and actual stock/sale completion is not independently established.',
  verification_status: 'directly_opened_official_announcement_of_scheduled_graduation_dvd_sale_and_listed_contents; actual_sale_player_access_and_member_stage_attendance_unverified',
  claim_type: 'GRADUATION_DVD_RELEASE_OFFER_ANNOUNCEMENT',
  module: 'MEMBER_DEPARTURE_AND_LATER_ARCHIVAL_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public professional history and product announcement only.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'May support a later discovery/archival-access branch after the 2006 departure, but not a guaranteed purchase or completed viewing. Attach to the existing graduation topic rather than count a second member highlight.',
};
const archiveEvent = {
  id: archiveEventId,
  generation: 1,
  member_ids: [identityId],
  member_names_ja: ['宇佐美友紀'],
  event_date: '2006-06-26',
  known_since: null,
  kind: 'official_graduation_archive_dvd_scheduled_sale_announcement',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'official_blog_directly_opened; scheduled offer and described content verified; publication timestamp, stock, completed sales and player access unknown',
  actual_attendance: 'Not an attendance event. The post describes listed DVD contents but does not verify a named viewer or individual performance appearance.',
  playability: 'research_only; no product purchase, later discovery, viewing or memory branch implemented',
  scope_note: 'The official announcement lists a 2006-06-26 16:00 sale start, 30 minutes, and ¥2,500 including tax. It says the DVD includes March 31 Team A finale footage, audition-to-graduation records, interview and off-stage footage. Treat this as a possible later archive route for a fan who missed the live send-off; never assume affordability, stock, purchase or viewing.',
  related_event_ids: [relatedEventId],
  status_timeline: [{ date: '2006-06-26', status: 'scheduled_dvd_sale_announced', detail: 'The official post announces the sale from 16:00; actual availability is not separately verified.', source_ids: [sourceId] }],
};
sources.push(source);
claims.push(claim);
events.push(archiveEvent);
candidate.source_ids = [...new Set([...candidate.source_ids, sourceId])];
candidate.claim_ids = [...new Set([...candidate.claim_ids, claimId])];
candidate.verification_status = 'one counted public member topic across the graduation announcement and later official DVD archive notice; official post confirms first-generation status through 2006-03-31 and the announced DVD route; actual sale, purchase, viewing and final-stage attendance remain unverified';
candidate.scope_note += ' The 2006-06-26 DVD announcement is a later archive-access lead attached to this same graduation topic; it does not establish actual availability or player purchase/viewing, and is not a second counted member topic.';
usami.source_ids = [...new Set([...usami.source_ids, sourceId])];
usami.roster_source_status += '; H272 official DVD notice directly states she remained first-generation member through 2006-03-31; no exact accession date, continuous interval or March 31 stage attendance is inferred';
usamiStaged.source_ids = [...new Set([...(usamiStaged.source_ids ?? []), sourceId])];
usamiStaged.roster_source_status = `${usamiStaged.roster_source_status ?? ''}; H272 official DVD notice directly states she remained first-generation member through 2006-03-31; no exact accession date, continuous interval or March 31 stage attendance is inferred`;
const cYear = coverage.member_years.find((row) => row.id === `${identityId}@2006`);
if (cYear && !cYear.counted_topic_ids.includes('2006_usami_graduation_and_team_k_transition')) {
  throw new Error('H272 must attach to the existing 2006 topic without inventing a new member-year topic.');
}
h20.claim_ids = [...new Set([...h20.claim_ids, claimId])];
const evidencePath = `data/research/2026-10-25-akb-milestones/events.json#${archiveEventId}`;
if (!h20.evidence.includes(evidencePath)) h20.evidence.push(evidencePath);
const h20Clause = 'H272 adds the official announced 2006-06-26 graduation-DVD archive route to 宇佐美友紀’s existing single 2006 topic; it supports the stated last-enrolled boundary but does not add a second topic, prove actual sale/viewing, or establish a continuous interval.';
if (!h20.acceptance_contract.includes('H272 adds the official announced')) h20.acceptance_contract += ` ${h20Clause}`;

// The existing date field is unchanged. Its source list is strengthened by a
// direct official statement that she remained with the group through Mar. 31.
writeJson(`${dataDir}sources.json`, sources);
writeJson(`${dataDir}claims.json`, claims);
writeJson(`${dataDir}events.json`, events);
writeJson(`${dataDir}member-events.json`, memberEvents);
writeJson(coveragePath, coverage);
writeJson(stagedPath, stagedMembers);
writeJson('config/qa/history-interaction-matrix.json', matrix);

// Older checks compare the current corpus totals, so advance those aggregate
// expectations without changing historical event content or member-year counts.
validator = validator
  .replaceAll('sources.length === 1292', 'sources.length === 1293')
  .replaceAll('claims.length === 1304', 'claims.length === 1305')
  .replaceAll('groupEvents.length === 1036', 'groupEvents.length === 1037');
if (!validator.includes('check(\'H271 indexes')) throw new Error('H271 validator anchor is missing.');
const h272Check = `check('H272 adds the scheduled DVD archive route to the existing Usami topic and strengthens only the dated departure source', () => {
  const source = sources.find((row) => row.id === '${sourceId}');
  const claim = claims.find((row) => row.id === '${claimId}');
  const event = groupEvents.find((row) => row.id === '${archiveEventId}');
  const candidate = memberEvents.find((row) => row.id === '${candidateId}');
  const usami = coverageRaw.members.find((row) => row.id === '${identityId}');
  const year = coverage.member_years.find((row) => row.id === '${identityId}@2006');
  const h20 = historyMatrix.rows.find((row) => row.id === 'H20');
  const report = readFileSync(resolve(root, 'docs/research/akb-2006-usami-graduation-dvd-archive-route-h272.md'), 'utf8');
  requireValue(source?.published_at === null && source?.retrieval_status.includes('publication_timestamp_not_displayed') && source?.url.endsWith('entry-10013939480.html') && source?.claims.includes('${claimId}'), 'H272 must retain the direct official source and unknown publication timestamp');
  requireValue(claim?.event_date === '2006-06-26' && claim?.known_since === null && claim?.claim.includes('留籍至2006-03-31') && claim?.claim.includes('實際供貨／售出') && claim?.claim.includes('玩家購買或觀看'), 'H272 must distinguish the announced release date from actual availability and personal access');
  requireValue(event?.kind === 'official_graduation_archive_dvd_scheduled_sale_announcement' && event?.known_since === null && event?.related_event_ids.includes('${relatedEventId}') && event?.playability.startsWith('research_only'), 'H272 must connect the archival resource to the graduation arc without marking it playable');
  requireValue(candidate?.member_year_counted === true && candidate?.topic_group === '2006_usami_graduation_and_team_k_transition' && candidate?.source_ids.includes('${sourceId}') && candidate?.claim_ids.includes('${claimId}') && !memberEvents.some((row) => row.id === '${archiveEventId}'), 'H272 must enrich one existing member topic rather than add a second candidate');
  requireValue(usami?.last_enrolled_at === '2006-03-31' && usami?.source_ids.includes('${sourceId}') && year?.counted_topic_count === 1 && year?.counted_topic_ids.includes('2006_usami_graduation_and_team_k_transition') && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null, 'H272 must retain the dated boundary while adding no interval, topic or member-year');
  requireValue(h20?.claim_ids.includes('${claimId}') && h20?.evidence.includes('data/research/2026-10-25-akb-milestones/events.json#${archiveEventId}') && h20.runtime_status === 'gap' && h20.runtime_verified === false && report.includes('research-only'), 'H272 must update the matrix evidence without promoting research to runtime');
  requireValue(sources.length === 1293 && claims.length === 1305 && groupEvents.length === 1037 && memberEvents.length === 3864, 'H272 aggregate corpus totals must synchronize without adding a member candidate');
});

`;
validator = validator.replace("check('H271 indexes", `${h272Check}check('H271 indexes`);
writeText(validatorPath, validator);

const report = `# H272 — 宇佐美友紀畢業DVD公告與後續回看入口\n\n## 官方公告核讀\n\nAKB48 Official Blog的〈宇佐美友紀卒業DVD完成！〉可直接讀取。文章稱宇佐美以1期生身份留籍至2006年3月31日，並預告《Memories》/宇佐美友紀30分鐘畢業DVD於2006年6月26日16:00起發售，含稅價2,500円。公告列出的內容包括3月31日Team A千秋樂、從甄選至畢業的紀錄影像、特別訪問及幕後片段。[官方Blog](https://ameblo.jp/akihabara48/entry-10013939480.html)\n\n目前頁面未顯示文章刊出時間；公告中的發售日期與時間不等於已獨立核實實際供貨、售出或玩家可購得。內容說明也沒有點名宇佐美在千秋樂當日實際登台，故不把錄影內容當成現場出席證明。\n\n## 接回一期離隊年表與玩家回憶\n\n這一來源補強現有2006年離隊節點的兩個窄範圍欄位：1期身份及留籍至3月31日。它沒有給出正式加入日，也不能把2005年活動點與2006年3月之間推成不中斷的在籍區間。更新只把S1294接到同一身份的來源欄與既有2006年畢業題材。\n\n可供後續玩法研究的情境是：玩家可能因學校、工作、交通或家庭安排錯過3月的告別；幾個月後才得知有一套官方畢業DVD，考慮是否花費、尋找二手／借看途徑、等朋友分享感想，或不再追看。這些都是玩家虛構分支，並非史實證明其當年可用的購買渠道或任何粉絲都看過。現階段仍標research-only，沒有觸發器、金錢扣款、觀看結果或記憶狀態接入runtime。\n\n## 索引與驗收\n\n- 新增1來源（S1294）、1主張（C1305）及1個與既有畢業事件相連的團體級檔案公告事件。\n- 沿用原有宇佐美2006年唯一計數題材；新公告加入該題材，不新建成員候選、不增加人年，也不改已知2006-03-31日期欄。\n- 歷史矩陣H20增加來源與事件連結，仍為runtime gap；0.11凍結、存檔及replay未改。\n- 指定研究驗收器：node scripts/validate-r15-research.mjs；結果見output/r15/research-validation.json。\n`;
writeText('docs/research/akb-2006-usami-graduation-dvd-archive-route-h272.md', report);

function insertAfterHeading(file, heading, marker, entry) {
  let text = readText(file);
  if (text.includes(marker)) throw new Error(`${file} already contains ${marker}`);
  const index = text.indexOf(heading);
  if (index < 0) throw new Error(`${file} is missing heading: ${heading}`);
  const lineEnd = text.indexOf('\n', index) + 1;
  if (!lineEnd) throw new Error(`${file} heading has no following line.`);
  writeText(file, `${text.slice(0, lineEnd)}\n${entry}\n${text.slice(lineEnd)}`);
}
const progressEntry = '- [ ] H272（2026-11-06）：AKB48官方Blog直讀記錄宇佐美友紀以1期生留籍至2006-03-31，並預告6月26日16:00發售30分鐘、含稅2,500円畢業DVD，含Team A千秋樂與甄選至畢業影像。新增1來源／1主張／1檔案公告事件；接回同一畢業題材，0新增成員候選／人年／日期列。實際供貨、現場登台、玩家購買／觀看未知；資料與矩陣已更新，指定驗收待執行。詳見[H272研究稿](docs/research/akb-2006-usami-graduation-dvd-archive-route-h272.md)。';
insertAfterHeading('PROGRESS.md', '### 名冊、日期與人年索引更新（2026-11-06）', 'H272（2026-11-06）', progressEntry);
insertAfterHeading('TASKS.md', '## R15實際執行子項', 'H272（2026-11-06）', progressEntry.replace('[ ]', '[x]').replace('指定驗收待執行', '研究驗收H272項待執行'));
insertAfterHeading('DEBUG_HANDOFF.md', '## 最新研究資料狀態', 'H272 DVD archive route', '- **H272續接**：直接讀取官方宇佐美友紀畢業DVD公告，明列1期生留籍至2006-03-31與6月26日16:00發售安排。來源／主張／團體事件各+1，附回既有單一成員題材；人年、成員候選及日期行均不增加。頁面刊出時間、實際售出、宇佐美當日登台及玩家接觸未知。指定validator待續跑。');

let readme = readText('README.md');
readme = readme.replace('H239–H271續查2005–2006早期活動與地域接觸', 'H239–H272續查2005–2006早期活動與地域接觸');
if (!readme.includes('H272')) readme = `${readme}\n\nH272補入宇佐美友紀官方畢業DVD公告與其同一畢業題材的後續檔案入口；尚未接入runtime。\n`;
writeText('README.md', readme);

let codex = readText('CODEX_HANDOFF.md');
const handoffEntry = '- **最新批次：H272 宇佐美友紀畢業DVD後續檔案入口。**官方Blog直讀支持其1期身份留籍至2006-03-31，並公告30分鐘、含稅2,500円DVD由2006-06-26 16:00起發售；內容列千秋樂、甄選至畢業影像、訪問及幕後。新增1來源／主張／group event，接回同一成員題材，0新增候選／人年／日期行。頁面刊出時間、供貨／售出、現場登台及玩家購看未知。驗收結果待跑。詳見[H272稿](docs/research/akb-2006-usami-graduation-dvd-archive-route-h272.md)。\n';
if (codex.includes('最新批次：H272')) throw new Error('CODEX_HANDOFF already contains H272.');
codex = codex.replace('## 最新續做位置（2026-11-06）\n\n', `## 最新續做位置（2026-11-06）\n\n${handoffEntry}`);
codex = codex.replace('1,292來源／1,304主張／1,036團體事件／3,864成員候選', '1,293來源／1,305主張／1,037團體事件／3,864成員候選');
codex = codex.replace('1,292來源、1,304主張、1,036團體事件、3,864成員事件候選', '1,293來源、1,305主張、1,037團體事件、3,864成員事件候選');
codex = codex.replace('H270累計272/272 PASS', 'H271累計273/273 PASS；H272驗收待跑');
writeText('CODEX_HANDOFF.md', codex);

let inventory = readText('SOURCE_INVENTORY.md');
const inventoryEntry = `### 宇佐美友紀畢業DVD官方公告與後續檔案入口（H272；S1294／C1305）\n\n- 官方Blog直讀稱宇佐美以1期生身份留籍至2006-03-31，公告《Memories》/宇佐美友紀30分鐘DVD由2006-06-26 16:00發售，含稅2,500円，內容列Team A千秋樂、甄選至畢業影像、訪問及幕後。頁面刊出時間未顯示；實際供貨／售出、現場登台與玩家購看未核。\n- 附回既有畢業題材；1來源／主張／團體事件各+1，0新增成員候選／人年／日期列。research-only，見[H272研究稿](docs/research/akb-2006-usami-graduation-dvd-archive-route-h272.md)。\n\n`;
if (inventory.includes('（H272；S1294／C1305）')) throw new Error('SOURCE_INVENTORY already contains H272.');
inventory = inventory.replace('# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n', `# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n\n${inventoryEntry}`);
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ batch: 'H272', sourceId, claimId, eventId: archiveEventId, sourceTotal: sources.length, claimTotal: claims.length, groupEventTotal: events.length, memberCandidateTotal: memberEvents.length, personYears: coverage.counts.known_verified_member_year_records, fullDenominator: coverage.counts.verified_member_year_denominator }, null, 2));
