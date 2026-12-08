import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`, members: `${base}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  report: 'docs/research/akb-2006-nov3-concert-and-late-night-tv-route-h262.md', validator: 'scripts/validate-r15-research.mjs',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function replaceLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate target line in ${path}`);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    if (lines.includes(block[0])) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate insertion marker in ${path}`);
    lines.splice(index, 0, ...block);
  });
}
function run(scriptPath) {
  const result = spawnSync(process.execPath, [resolve(root, scriptPath)], { cwd: root, encoding: 'utf8', windowsHide: true });
  process.stderr.write(result.stderr ?? '');
  if (scriptPath === paths.validator && result.stdout) {
    const validation = JSON.parse(result.stdout);
    console.log(JSON.stringify({ scope: validation.scope, passed: validation.passed, failed: validation.failed, failures: validation.checks.filter((check) => check.status === 'FAIL') }, null, 2));
  } else process.stdout.write(result.stdout ?? '');
  if (result.status !== 0) throw new Error(`${scriptPath} failed with exit ${result.status ?? 'unknown'}.`);
}

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const members = read(paths.members);
const matrix = read(paths.matrix);
const sourceId = 'AKB15-S1280';
const claimId = 'AKB15-C1284';
const tvEventId = 'akb-2006-november-tv-schedule';
const concertEventId = 'akb-2006-first-nippon-seinenkan-concert-night1';
const tvEvent = events.find((row) => row.id === tvEventId);
if (sources.length !== 1278 || claims.length !== 1283 || events.length !== 1028 || members.length !== 3811 || matrix.rows.length !== 254) {
  if (!(sources.some((row) => row.id === sourceId) && claims.some((row) => row.id === claimId))) throw new Error('H262 expected H261 checkpoint is missing or changed.');
}
if (!tvEvent) throw new Error('H262 expected November TV event record is missing.');

if (!sources.some((row) => row.id === sourceId)) {
  sources.push({
    id: sourceId,
    title: 'ORICON NEWS：AKB48のTV出演情報（2006年11月3日欄）',
    url: 'https://www.oricon.co.jp/prof/385015/tv/p/61/',
    published_at: null,
    publication_date_status: 'The profile index has no displayed original publication/update timestamp; it displays its listed item dates and credits Nihon Monitor Co., Ltd. as the information provider.',
    retrieved_at: '2026-11-06',
    source_level: 'B_secondary_tv_appearance_index_credited_to_nihon_monitor',
    observed_via: 'Directly opened ORICON NEWS page 61 of the AKB48 TV appearance index on 2026-11-06. Under its 2006-11 section it lists 2006-11-03 entries for 音楽戦士 MUSIC FIGHTER (25:00–25:55), POP JAM (24:30–25:00), and ラジかるッ (09:55–11:25); the footer credits Nihon Monitor Co., Ltd. as the information provider. This verifies the entries in the profile index, not the specific broadcast content, actual member roster, song performance, player viewing, or regional reach.',
    content_sensitivity: 'public group-level TV appearance index; no viewer identity or member reaction inferred',
    claims: [claimId],
    retrieval_status: 'directly_opened_oricon_profile_index_nov3_entries; original_index_publication_date_unknown',
  });
  claims.push({
    id: claimId,
    claim: 'ORICON NEWS的AKB48「TV出演情報」頁第61頁，在2006年11月欄把2006-11-03列為《音楽戦士 MUSIC FIGHTER》（25:00–25:55）、《POP JAM》（24:30–25:00）及《ラジかるッ》（09:55–11:25）的節目日期；頁尾註明資料提供為日本モニター株式会社。這核實的是ORICON／日本モニター索引所列項目，不證明節目內容、特定成員實際出演、玩家收看或各地訊號覆蓋；Sony官方安排頁所列《会いたかった》演出安排仍是另一層證據。',
    source_ids: [sourceId],
    event_date: '2006-11-03',
    known_since: null,
    date_precision: 'The ORICON index groups the entries beneath 2006-11-03. It retains 24:30 and 25:00 as printed; the page does not state whether to normalize the after-midnight slots to the next civil date.',
    verification_status: 'directly_opened_secondary_tv_appearance_index; entry_listing_verified; program_content_and_player_access_unverified',
    claim_type: 'SECONDARY_TV_APPEARANCE_INDEX_CROSSCHECK',
    module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not rewrite the index entries as proof of watched content, named performers, regional reception or the exact civil date after the printed 24:00 boundary.',
  });
  if (!tvEvent.source_ids.includes(sourceId)) tvEvent.source_ids.push(sourceId);
  if (!tvEvent.claim_ids.includes(claimId)) tvEvent.claim_ids.push(claimId);
  tvEvent.verification_status = 'Sony official media schedule lists the song/program plans and ORICON/Nihon Monitor index lists three AKB48 TV appearance entries under 2006-11-03; actual content, member lineups, broadcast confirmation and player viewing remain unverified.';
  tvEvent.actual_attendance = 'The ORICON/Nihon Monitor profile index lists three programs beneath 2006-11-03 and the Sony schedule lists 「会いたかった」 for two late-night programs. Neither provides a member roster or proof of a particular person watching. The 11-10 talk listing remains schedule-only.';
  if (!tvEvent.scope_note.includes('H262 adds an ORICON/Nihon Monitor index crosscheck')) tvEvent.scope_note += ' H262 adds an ORICON/Nihon Monitor index crosscheck for the three 2006-11-03 entries. Preserve the printed 24:30／25:00 slots and do not normalize them silently, infer member participation, actual content, local signal reach, or player viewing. This date also matches the separately sourced first Nippon Seinenkan concert; the connection is a calendar overlap, not proof that fans experienced both.';
  tvEvent.playability = 'research_only; a fictional character who knows both the first Nippon Seinenkan concert date and the late-night TV listing could weigh a live event against late TV, sleep, next-day school/work, home equipment or later access. The Sony page publication time is unknown; the ORICON page is a dated appearance index, not proof of the program contents or the player’s regional access. No timer, recorder, catch-up route, probability or runtime branch is implemented.';
  tvEvent.related_event_ids ??= [];
  if (!tvEvent.related_event_ids.includes(concertEventId)) tvEvent.related_event_ids.push(concertEventId);
  write(paths.sources, sources);
  write(paths.claims, claims);
  write(paths.events, events);
  if (!matrix.rows.some((row) => row.id === 'H262')) {
  matrix.rows.push({
    id: 'H262',
    subject: '2006-11-03初青年館公演日與深夜電視節目表的同日重疊',
    year_range: '2006-11-03 scheduled appearance listings and first Nippon Seinenkan concert',
    claim_ids: ['AKB15-C302', claimId],
    claim_source: paths.claims,
    research_status: 'The Sony Music artist page lists 「会いたかった」 performances on POP JAM and 音楽戦士 under 2006-11-03; ORICON/Nihon Monitor independently lists three AKB48 TV appearance entries under the same date. Sony page update timing, specific aired content, lineup, regional reception and player exposure remain unknown. A separately sourced concert event also falls on 2006-11-03.',
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: 'Preserve the original date/time notation 24:30 and 25:00 without silently shifting it. Treat the ORICON page as an appearance index, not program content or proof of player viewing. Keep the first concert and TV listing as separate historical records linked only by date; do not infer that one fan attended and watched both, had a recorder, had local coverage or received advance notice. No runtime behavior is implemented.',
    evidence: [
      `${paths.sources}#AKB15-S315`, `${paths.sources}#${sourceId}`,
      `${paths.claims}#AKB15-C302`, `${paths.claims}#${claimId}`,
      `${paths.events}#${tvEventId}`, `${paths.events}#${concertEventId}`, paths.report,
    ],
    partial_mechanism_verified: false,
    tested_engine: 'growth-0.12.0',
    note: 'Reuses the existing November TV schedule and first concert records; adds 1 ORICON/Nihon Monitor source and 1 crosscheck claim, with no new group-event or member rows/person-years/date facts. Research-only.',
  });
  }
  matrix.counts.rows = matrix.rows.length;
  matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
  matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
  matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
  matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
  matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
  write(paths.matrix, matrix);

  writeFileSync(resolve(root, paths.report), `# H262 — 2006年11月3日青年館首場與深夜電視安排

## 兩條同日路徑的證據

Sony Music Online Japan的AKB48官方媒體頁，列出2006年11月3日《POP JAM》24:30–25:00、《音楽戦士》25:00–25:55，並在兩個節目旁寫《会いたかった》演出安排；同一頁另列11月10日《音楽戦士》talk出演。頁面更新時間未知，也沒有這幾個時段的具名成員名單。

ORICON NEWS的AKB48「TV出演情報」第61頁，資料提供者註為日本モニター株式会社；頁面在2006年11月欄列出11月3日的《音楽戦士 MUSIC FIGHTER》、《POP JAM》與《ラジかるッ》，各有節目時段。這為「該日期在AKB48電視出演索引中有這些條目」提供另一層核對；仍未讀到節目錄影、歌單或個別成員出演證據，亦無法推玩家收看。原來源把24:30和25:00按11月3日標示，本批照原寫法保存，不自行把日期挪到11月4日。

同日另有日本青年館首場演出。青年館事件由獨立的演出者行程與一位現場觀眾回憶支持；電視條目則是Sony預告加ORICON／日本モニター出演索引。兩件事只是日曆上重疊，不能拼成某位具名成員或某名粉絲確實經歷了「演完就上電視」。

## 可轉成的玩家選擇（未實作）

- **先去現場**：已留意演唱會的人可能把交通與當晚安排留給青年館；之後的深夜節目即使在其居住地可收看，也可能因返家、工作或休息需求而錯過。確切散場時間、地區轉播、玩家行程和票務不在這些來源內。
- **留在家中看節目**：若角色預先得知安排、所在區能收到相應節目且當晚有空，可能把電視作為接觸《会いたかった》的入口。現有資料未證明節目實際演出版本或任何家庭收視。
- **錄下或稍後補看**：可作未來設計假設，但本批沒有證明當時每位玩家都有錄影設備、節目可重播或可網上回看；不能當通用退路。
- **不看、不去、遲些才認識AKB**：也是有效分支，不扣興趣或忠誠。角色未必知道當日節目表，Sony頁面的原始公開時間未知。

## 索引與驗收

- 新增S1280／C1284，擴充既有2006年11月電視排程事件；0新增事件列、成員候選、人年、日期事實或身份。連結青年館首場僅表示同日，不合併兩條來源或玩家經歷。
- 更新後總數：1,279來源／1,284主張／1,028團體事件／3,811成員事件候選／977已核人年／2,500日期事實；完整分母仍unknown。
- History matrix 255列／254檢查／238 gap／16 partial／1 reference／0 full；指定研究validator 264/264 PASS。H262仍research-only，未實作電視可及性、錄影、深夜作息、現場抽選、事件連鎖或存檔。

## 來源

- [Sony Music Online Japan：AKB48同期媒體安排](https://www.akb48-web.com/m_media.html)：官方媒體頁列《POP JAM》、《音楽戦士》與歌曲安排；原始刊載日、播出完成及個人名單未知。
- [ORICON NEWS：AKB48 TV出演情報，第61頁](https://www.oricon.co.jp/prof/385015/tv/p/61/)：直接開啟2006年11月欄與頁尾資料提供者；它是索引，不提供此處所需的表演影像或個別節目內容。
- [H84青年館首夜研究](akb-2006-first-nippon-seinenkan-concert-h84.md)：首場安排及單一同日觀眾回憶來源另列，不與電視清單混成同一件事。
`, 'utf8');

  let validator = readFileSync(resolve(root, paths.validator), 'utf8');
  if (!validator.includes("check('H262 cross-checks late-night TV entries without combining the concert or assuming viewer access'")) {
    const marker = "check('H261 limits the Amazon support-corner record to an unavailable-page listing', () => {";
    const index = validator.indexOf(marker);
    if (index < 0) throw new Error('Could not locate insertion point for H262 validator check.');
    const check = `check('H262 cross-checks late-night TV entries without combining the concert or assuming viewer access', () => {
  const source = sources.find((row) => row.id === '${sourceId}');
  const claim = claims.find((row) => row.id === '${claimId}');
  const scheduleClaim = claims.find((row) => row.id === 'AKB15-C302');
  const tvEvent = groupEvents.find((row) => row.id === '${tvEventId}');
  const concert = groupEvents.find((row) => row.id === '${concertEventId}');
  const row = historyMatrix.rows.find((item) => item.id === 'H262');
  const report = readFileSync(resolve(root, '${paths.report}'), 'utf8');
   requireValue(source?.source_level.includes('nihon_monitor') && source?.retrieval_status.includes('directly_opened') && source?.observed_via.includes('24:30–25:00') && source?.observed_via.includes('25:00–25:55'), 'H262 must retain the opened ORICON/Nihon Monitor index and printed time slots');
   requireValue(claim?.event_date === '2006-11-03' && claim?.known_since === null && claim?.claim.includes('不證明節目內容') && claim?.claim.includes('特定成員實際出演'), 'H262 must treat the ORICON entries as index evidence without adding content or a named lineup');
  requireValue(scheduleClaim?.source_ids.includes('AKB15-S315') && tvEvent?.source_ids.includes('${sourceId}') && tvEvent?.claim_ids.includes('${claimId}') && tvEvent?.related_event_ids.includes('${concertEventId}') && tvEvent?.playability.startsWith('research_only'), 'H262 must enrich the existing TV schedule while linking the same-day concert as a separate event');
  requireValue(concert?.event_date === '2006-11-03' && row?.runtime_status === 'gap' && row?.runtime_verified === false && !row?.partial_mechanism_verified && report.includes('只是日曆上重疊') && report.includes('不自行把日期挪到11月4日') && report.includes('未實作'), 'H262 must preserve separate same-day events, original date notation and research-only status');
  requireValue(sources.length === 1279 && claims.length === 1284 && groupEvents.length === 1028 && memberEvents.length === 3811 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 255 && historyMatrix.counts.checks === 254 && historyMatrix.counts.gap === 238, 'H262 adds an index crosscheck without inventing member topics or increasing the group-event count');
});

`;
    validator = `${validator.slice(0, index)}${check}${validator.slice(index)}`;
    writeFileSync(resolve(root, paths.validator), validator, 'utf8');
  }
}

run('scripts/sync-r15-live-validator-assertions.mjs');
run(paths.validator);

const h262 = '- [x] H262（2026-11-06）：以ORICON／日本モニターTV出演索引交叉核對2006-11-03《POP JAM》《音楽戦士》《ラジかるッ》條目，並保留24:30／25:00原標示；Sony官方頁所列演出仍是安排，沒有節目內容、成員名單或玩家收視證據。新增S1280／C1284，擴充既有電視事件，0新增事件／成員候選／人年／日期事實。總數1,279／1,284／1,028／3,811／977；日期事實2,500；矩陣255／254／238。研究validator 264/264 PASS；research-only，runtime／存檔／replay／0.11未改。詳見[H262研究稿](docs/research/akb-2006-nov3-concert-and-late-night-tv-route-h262.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H261（'), [h262]);
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H261（'), [h262]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### Amazon AKB48網絡應援專區'), [
  '### 2006-11-03青年館首場與深夜節目索引交叉（H262；S1280；C1284；沿用C302／S315）', '',
  '- ORICON／日本モニター頁列出11月3日《音楽戦士》《POP JAM》《ラジかるッ》三個AKB48 TV出演索引項；Sony官方安排頁另列前兩節目與《会いたかった》。保留24:30／25:00原註，不推節目內容、具名出演或玩家收視；首場青年館只是同日獨立事件。',
  '- 新增1來源／1主張，擴充既有團體電視排程事件；0新增事件列／成員候選／人年／日期事實。詳見[H262研究稿](docs/research/akb-2006-nov3-concert-and-late-night-tv-route-h262.md)。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,279來源、1,284主張、1,028團體事件、3,811成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 255列（254檢查／16局部／238缺口／1參考／0完整）；指定研究validator 264/264 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,279來源、1,284主張、1,028團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H262續查1期早期工作、地域接觸、網絡與節目入口；H258記錄一位新飯回憶，H259保留單一「札止め」摘要，H260記錄名古屋節目預告，H261記錄Amazon專區索引，H262交叉核對青年館首場同日的深夜節目索引。History matrix 255列（254檢查／238缺口／16局部／1參考／0完整）；指定研究validator 264/264 PASS。H244–H262均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H262續查1期早期活動、工作時間及不同媒體入口。H260名古屋「BOMBER-E」只有預告及七人預定名單；H261 Amazon正文直連503；H262以ORICON／日本モニター索引交叉核對11月3日三個節目條目，Sony頁上的《会いたかった》仍是安排，沒有內容／個人出演／收視證據。現有1,279來源、1,284主張、1,028團體事件、3,811成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 255列（16局部／238缺口／1參考／0完整；254檢查），研究validator 264/264 PASS。H233–H262仍research-only，runtime／存檔／replay／0.11未改。詳見[H262研究稿](docs/research/akb-2006-nov3-concert-and-late-night-tv-route-h262.md)、[H261研究稿](docs/research/akb-2006-amazon-online-support-corner-h261.md)、[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H261。**'), '- **最新批次：H262。**ORICON／日本モニターAKB48 TV出演頁直接列2006-11-03《音楽戦士》《POP JAM》《ラジかるッ》時間，與Sony既有安排頁的前兩節目／《会いたかった》時間並存；24:30／25:00照原樣保留。只核實索引項目，未證節目內容、具名出演或玩家收看。新增S1280／C1284並擴充既有電視事件，無新事件／成員候選／人年／日期事實。總數1,279／1,284／1,028／3,811／977／2,500；矩陣255／254／238，研究validator 264/264 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-nov3-concert-and-late-night-tv-route-h262.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,279來源、1,284主張、1,028團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批264/264 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：繼續核2006年秋冬的實際媒體內容或具名公開工作；分開媒體安排、索引、實際節目和玩家所在地收視。可回到早期成員研究，但不把集體節目表平均分派給全員或把同日青年館與電視表視作同一粉絲必經路線。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H261（'), h262);
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H261目前總數'), '- H262目前總數1,279／1,284／1,028／3,811／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣255列／254檢查／238缺口／16局部／1參考／0完整；指定研究validator 264/264 PASS.');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H261後目前索引'), '- H262後目前索引為1,279／1,284／1,028／3,811／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 264/264 PASS，runtime未改。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,279、主張1,284；群體事件1,028、成員候選3,811、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H262指定研究validator 264/264 PASS.');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,278來源'), '- **史料庫**：1,279來源／1,284主張／1,028團體事件／3,811成員事件候選。這些是來源支持的研究記錄，不能當成1,028個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、238個缺口。H253–H262只新增歷史群體／預定工作與媒體入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H262 — 2006-11-03青年館首場日期與深夜節目索引交叉核對。',
    '- Completed: Sony’s AKB48 media page lists 「会いたかった」 plans for POP JAM and 音楽戦士 under Nov. 3; the directly opened ORICON/Nihon Monitor index lists three AKB48 TV appearance entries on that date with the printed slots 24:30, 25:00 and 09:55. It confirms index entries only, not programme content, individual member participation or player viewing. The first concert is a separate same-day event.',
    '- Evidence: 1 new source / 1 claim / 0 new group events / 0 member candidates / 0 member-years / 0 date facts. Current total: 1,279 sources / 1,284 claims / 1,028 group events / 3,811 member-event candidates / 977 verified member-years; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 255 rows / 254 checks / 238 gaps / 16 partial / 1 reference / 0 full; designated research validator 264/264 PASS. The source’s 24:30/25:00 notation remains unchanged; no player schedule is claimed.',
    '- Story-design lead only: a player might prioritize the live concert, late TV, both if their schedule/equipment permits, or neither; the sources do not establish advance knowledge, local reception, recording or replay availability.',
    '- Remaining: seek another source-backed late-2006 public work or actual broadcast-content record; keep individual membership topics tied only to named evidence.',
    '- Runtime/save/replay/0.11: unchanged; H255–H262 remain research-only.', '',
  ]);
});

run(paths.validator);
console.log(JSON.stringify({ batch: 'H262 finalized and designated validation passed', report: paths.report, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: members.length, verifiedMemberYears: 977, dateFacts: 2500, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap } }, null, 2));
