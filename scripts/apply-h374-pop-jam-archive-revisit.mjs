import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${dataDir}sources.json`, claims: `${dataDir}claims.json`, events: `${dataDir}events.json`,
  memberEvents: `${dataDir}member-events.json`, matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md', inventory: 'SOURCE_INVENTORY.md',
};
const path = (file) => resolve(root, file);
const readJson = (file) => JSON.parse(readFileSync(path(file), 'utf8'));
const writeJson = (file, value) => writeFileSync(path(file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const replaceLine = (file, prefix, line) => {
  const original = readFileSync(path(file), 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  const index = lines.findIndex((value) => value.startsWith(prefix));
  need(index >= 0, `Missing ${prefix} in ${file}`);
  lines[index] = line;
  writeFileSync(path(file), nl === '\n' ? lines.join('\n') : lines.join('\n').replace(/\n/g, nl), 'utf8');
};
const addTopSection = (file, section) => {
  const original = readFileSync(path(file), 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const normalized = original.replace(/\r\n/g, '\n');
  const firstBreak = normalized.indexOf('\n');
  need(firstBreak >= 0, `Missing title line in ${file}`);
  const updated = `${normalized.slice(0, firstBreak + 1)}\n${section.trimEnd()}\n\n${normalized.slice(firstBreak + 1)}`;
  writeFileSync(path(file), nl === '\n' ? updated : updated.replace(/\n/g, nl), 'utf8');
};

const sources = readJson(files.sources);
const claims = readJson(files.claims);
const events = readJson(files.events);
const memberEvents = readJson(files.memberEvents);
const matrix = readJson(files.matrix);
const summary = readJson(files.summary);
need(sources.length === 1496 && claims.length === 1517 && events.length === 1128 && memberEvents.length === 4147, 'H373 corpus baseline differs; stop before writing.');
need(matrix.counts.rows === 361 && matrix.counts.checks === 360 && matrix.counts.gap === 343 && summary.latest_research_batch === 'H373', 'H373 matrix/summary baseline differs; stop before writing.');
need(!sources.some((x) => ['AKB15-S1498', 'AKB15-S1499'].includes(x.id)) && !claims.some((x) => ['AKB15-C1518', 'AKB15-C1519'].includes(x.id)), 'H374 sources or claims already exist; inspect before retrying.');
need(!events.some((x) => ['akb-2006-pop-jam-theater-interview-retrospectively-described', 'akb-2025-nhk-greatest-hits-akb48-pop-jam-archive-revisit'].includes(x.id)) && !matrix.rows.some((x) => x.id === 'H374'), 'H374 rows already exist; inspect before retrying.');

const backup = path('output/r15/backups/h374-before-apply-20261116');
mkdirSync(backup, { recursive: false });
for (const file of Object.values(files).filter((file) => file !== files.report)) {
  const target = resolve(backup, file.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(path(file), target);
}

sources.push({
  id: 'AKB15-S1498',
  title: 'TOWER RECORDS ONLINE：NHK「ザ・グレイテスト・ヒッツ」AKB48特集事前告知',
  url: 'https://tower.jp/article/news/2025/10/28/tg006',
  published_at: '2025-10-28T18:30:00+09:00',
  publication_date_status: 'The search result displays a TOWER RECORDS ONLINE article published at 18:30 JST on October 28, 2025; direct page retrieval returned a cache miss.',
  retrieved_at: '2026-11-16',
  source_level: 'B_contemporary_music_press_schedule_notice_search_index',
  observed_via: 'Search result for the titled TOWER RECORDS ONLINE notice states that NHK would broadcast 「ザ・グレイテスト・ヒッツ」 as an AKB48 special on November 1, 2025, and that 高橋みなみ would appear as a guest. The result identifies the notice publication time as October 28, 2025. Direct page retrieval returned a cache miss, so this is retained as search-index evidence for the announcement only; it does not establish as-run content, regional carriage, archive availability, or any player viewing.',
  content_sensitivity: 'public_retro_media_schedule_notice',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: ['AKB15-C1519'],
  retrieval_status: 'search_result_notice_only_direct_page_cache_miss',
});
sources.push({
  id: 'AKB15-S1499',
  title: 'TVでた蔵：NHK「ザ・グレイテスト・ヒッツ」2025-11-01放送內容頁',
  url: 'https://datazoo.jp/tv/%E3%82%B6%E3%83%BB%E3%82%B0%E3%83%AC%E3%82%A4%E3%83%86%E3%82%B9%E3%83%88%E3%83%BB%E3%83%92%E3%83%83%E3%83%84/1827023',
  published_at: '2025-11-01',
  publication_date_status: 'The program page is explicitly labelled as a November 1, 2025 broadcast and gives its 23:30–23:45 slot; direct page retrieval returned a cache miss, while the search result exposed the episode description and segment text.',
  retrieved_at: '2026-11-16',
  source_level: 'C_contemporaneous_program_guide_transcript_search_index',
  observed_via: 'The search result reproduces the TVでた蔵 episode description for the NHK program. It says 高橋みなみ appeared as a guest for an AKB48 special and describes a 2006 「POP JAM」 segment that visited the AKB48 theater and interviewed 15-year-old 高橋. The underlying 2006 footage, original episode date, official NHK transcript, and full episode were not retrieved. This is a program-guide/transcript account, not a primary archive record or evidence of any individual viewer.',
  content_sensitivity: 'public_archival_member_media_appearance_secondary_transcription',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: ['AKB15-C1518', 'AKB15-C1519'],
  retrieval_status: 'full_search_result_description_direct_page_cache_miss_original_clip_not_retrieved',
});

claims.push({
  id: 'AKB15-C1518',
  claim: 'TVでた蔵對NHK於2025-11-01播出之「ザ・グレイテスト・ヒッツ」內容記錄稱，2006年播出的「POP JAM」曾到AKB48劇場取材，並訪問當時15歲的高橋みなみ。此為2025年節目導覽／內容轉錄對舊片段的後出描述；原始NHK片段、逐字稿、精確播出日與完整出演名單尚未取得，故只作二手候選，不推定2006觀眾或玩家曾收看。',
  source_ids: ['AKB15-S1499'],
  event_date: '2006',
  known_since: '2025-11-01',
  date_precision: 'The 2025 program guide assigns the archived POP JAM segment to 2006 but does not identify an exact original broadcast date or recording date.',
  verification_status: 'secondary_2025_program_guide_transcription_of_2006_theater_interview; original_NHK_clip_and_exact_date_not_retrieved',
  claim_type: 'RETROSPECTIVE_REPORT_OF_HISTORIC_MEMBER_INTERVIEW',
  module: 'MEMBER_PUBLIC_WORK_HISTORY_AND_DELAYED_REDISCOVERY',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Treat the named interview and age as attributed secondary program-guide text. Do not infer the exact 2006 episode date, interview wording, clip availability, complete cast, contemporary awareness, or player viewing.',
});
claims.push({
  id: 'AKB15-C1519',
  claim: 'TOWER RECORDS ONLINE於2025-10-28預告NHK「ザ・グレイテスト・ヒッツ」將於11月1日播出AKB48特集並邀請高橋みなみ；TVでた蔵頁面把該節目列為2025-11-01 23:30–23:45播出，並記述其中回看2006年「POP JAM」劇場訪問。前者本批只取到搜尋索引公告、後者為節目導覽／內容轉錄而原片未取回；兩者均不證明特定玩家收看、所在地可接收或有合法重播入口。',
  source_ids: ['AKB15-S1498', 'AKB15-S1499'],
  event_date: '2025-11-01',
  known_since: '2025-11-01',
  date_precision: 'TOWER announcement dated October 28 and TV program guide dated November 1, 2025; the broadcast time is retained as displayed.',
  verification_status: 'press_announcement_and_program_guide_record_aired_retrospective; original_NHK_as_run_log_and_archive_access_not_checked',
  claim_type: 'ARCHIVAL_TELEVISION_RETROSPECTIVE_AND_RECONTACT_ROUTE',
  module: 'FAN_MEDIA_CONTACT_AND_DELAYED_REDISCOVERY',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'This supports the dated retrospective program record only. It does not establish regional carriage, player access, catch-up streaming, or 2006 viewer awareness of the later program.',
});

events.push({
  id: 'akb-2006-pop-jam-theater-interview-retrospectively-described',
  generation: 1,
  member_ids: ['akb-person:b74d55ad9b06'],
  member_names_ja: ['高橋みなみ'],
  event_date: '2006',
  known_since: '2025-11-01',
  kind: 'historically_reported_pop_jam_theater_interview',
  source_ids: ['AKB15-S315', 'AKB15-S1499'],
  claim_ids: ['AKB15-C1518'],
  verification_status: '2006_POP_JAM_schedule_is_listed_by_the_label_and_a_2025_program_guide_attributes_a_theater_interview_to_the_2006_show; exact_episode_link_and_original_clip_unverified',
  actual_attendance: 'This row represents a later program-guide description of an archived broadcast segment, not an individual attendee or viewer record.',
  scope_note: 'The contemporaneous Sony media page lists a 2006-10-06 POP JAM artist-feature slot, but the 2025 guide does not link the recalled interview to that date. Keep the event at year precision; the 2025 guide is the only source in this batch naming 高橋みなみ in the interview. No dialogue, other cast, 2006 viewer, or local reception is established.',
  playability: 'research_only; a later-life fan may encounter this interview through the 2025 retrospective, while a 2006 player can only encounter the original show if its exact broadcast and regional access are independently established. The clip and replay route were not retrieved; skipping, missing, or discovering the item years later remain design possibilities, not implemented runtime branches.',
});
events.push({
  id: 'akb-2025-nhk-greatest-hits-akb48-pop-jam-archive-revisit',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2025-11-01',
  known_since: '2025-11-01',
  kind: 'nhk_music_archive_retrospective_group_feature',
  source_ids: ['AKB15-S1498', 'AKB15-S1499'],
  claim_ids: ['AKB15-C1519'],
  verification_status: '2025_press_notice_and_program_guide_record_an_AKB48_special_featuring_a_revisit_to_2006_POP_JAM; source_pages_not_directly_retrieved',
  actual_attendance: 'The program-guide entry records the broadcast; there is no individual viewer or audience record.',
  scope_note: 'A retrospective access point distinct from the original 2006 POP JAM. It does not establish on-demand availability or that any player watched.',
  playability: 'research_only; can inform an optional 2025 rediscovery route only if an in-world character has the broadcast available and chooses to watch; no regional availability, replay route, encounter weighting, or runtime is verified.',
});

memberEvents.push({
  id: 'akb15-member-h374-2006-pop-jam-interview-takahashi-b74d55ad9b06',
  generation: 1,
  cohort: '1期',
  member_id: 'akb-person:b74d55ad9b06',
  member_name_ja: '高橋みなみ',
  event_date: '2006',
  announcement_date: null,
  known_since: '2025-11-01',
  kind: 'secondary_program_guide_report_of_pop_jam_theater_interview',
  topic_group: 'akb_2006_pop_jam_theater_interview',
  related_event_id: 'akb-2006-pop-jam-theater-interview-retrospectively-described',
  related_event_ids: ['akb-2006-pop-jam-theater-interview-retrospectively-described', 'akb-2025-nhk-greatest-hits-akb48-pop-jam-archive-revisit'],
  source_ids: ['AKB15-S1499'],
  claim_ids: ['AKB15-C1518'],
  verification_status: 'A 2025 program-guide transcription reports that 2006 POP JAM visited the theater and interviewed 15-year-old 高橋みなみ. Original footage, precise episode date, and an official transcript were not retrieved; keep this as a secondary-source research candidate.',
  content_sensitivity: 'public_member_media_appearance_retroactively_described; no private facts or invented dialogue',
  member_year_counted: false,
  research_target_tier: 'secondary_source_candidate_non_mandatory_pending_primary_archive',
  playability: 'research_only; the guide says the interview was part of 2006 POP JAM, but no original clip, date-specific viewer route, regional carriage, or replay access was established. Do not write dialogue or imply that players knew it in 2006.',
  date_precision: 'The 2025 guide states only the year 2006 for the original POP JAM segment; exact episode and recording dates remain unknown.',
  scope_note: 'One non-mandatory candidate for 高橋みなみ’s 2006 public media work, based on a later program-guide transcription. Do not count it toward her member-year topic coverage until primary archive evidence or a directly inspectable original segment is found; do not expand the appearance to any other member.',
});

matrix.rows.push({
  id: 'H374',
  subject: '2006年「POP JAM」劇場訪問的後出記錄與2025年回顧入口',
  year_range: '2006 POP JAM segment as described in 2025; NHK retrospective listed for 2025-11-01',
  claim_ids: ['AKB15-C1518', 'AKB15-C1519'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '2025年TVでた蔵節目導覽／內容轉錄稱2006年POP JAM曾到AKB48劇場取材並訪問當時15歲的高橋みなみ；唱片公司現行媒體頁另列2006-10-06 POP JAM artist-feature安排，但沒有來源將該安排與此訪問直接連結。TOWER RECORDS ONLINE以搜尋索引預告NHK回顧特集，TV節目導覽列出2025-11-01播出。原始舊片、精確2006日期、官方逐字稿、地方接收與玩家收看未知。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把2006年舊片內容與2025年回顧節目分為兩個事件，保留成員工作為後出節目導覽所述、未經原始NHK片段核實的候選。不得將10月6日節目表條目直接等同片段日期，不編造高橋みなみ的訪問回答、不擴寫其他成員、不把此資料倒灌成2006玩家已知。玩家可以在2025年看見回顧、錯過或只在日後從資料頁得知，但實際區域可及性與重播入口未核，仍research-only；無runtime、存檔或replay驗收。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1498',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1499',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1518',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1519',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-pop-jam-theater-interview-retrospectively-described',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2025-nhk-greatest-hits-akb48-pop-jam-archive-revisit',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h374-2006-pop-jam-interview-takahashi-b74d55ad9b06',
    'docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One non-mandatory, uncounted member candidate; 2 group-level research records. Original archive, exact 2006 episode, and viewer access remain unknown.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

writeJson(files.sources, sources);
writeJson(files.claims, claims);
writeJson(files.events, events);
writeJson(files.memberEvents, memberEvents);
writeJson(files.matrix, matrix);

summary.latest_research_batch = 'H374';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_events = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gap = matrix.counts.gap;
summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 1;
summary.latest_batch_member_event_candidates_added = 1;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_runtime_changes = 0;
summary.h374_sources_added = 2;
summary.h374_claims_added = 2;
summary.h374_group_events_added = 2;
summary.h374_member_event_candidates_added = 1;
summary.h374_member_event_candidates_counted = 0;
writeJson(files.summary, summary);

const report = `# H374 — 2006年「POP JAM」劇場訪問的後出記錄與2025年回顧入口

## 一段舊影像，兩個年代的入口

TVでた蔵對NHK於2025年11月1日播出的《ザ・グレイテスト・ヒッツ》所作節目資料，稱2006年播出的《POP JAM》曾到AKB48劇場取材，並訪問當時15歲的高橋みなみ。這給早期成員軸多了一項可查的公開媒體工作，也形成一條不同於「2006年觀眾當晚收看」的後出入口：新飯或回坑者可能到2025年才由音樂節目回顧認識這段劇場影像。

目前證據仍有明確缺口。AKB48的Sony Music Online Japan媒體頁列出2006年10月6日的《POP JAM》artist-feature時段，但沒有具名訪問者，也沒有資料把該節目表項目連到2025年提及的劇場訪問。TOWER RECORDS ONLINE的2025年10月28日公告可由搜尋索引確認節目預告與高橋みなみ嘉賓資訊；TVでた蔵頁面直接開啟時回傳cache miss，本批只取到完整搜尋結果中的節目資料與內容文字。原始NHK影片、逐字稿、精確2006播出日及第二個獨立來源都未取得。

因此只加入一項高橋みなみ@2006的次級來源研究候選，member_year_counted保留false，不計入她的年度覆蓋數。沒有把10月6日推成訪問播出日，也沒有補寫訪問內容、其他成員名單或當年收視。

## 可轉成玩家遭遇的方式（仍未實裝）

- **2006年現場的年輕觀眾**：如果日後能證實精確播出日，玩家才可能在原播當晚聽到劇場被音樂節目採訪；功課、夜班、家中電視安排與地域頻道接收可決定是否遇上。現在不能用這批資料建立確定的2006觀看選項。
- **2025年才入坑的新飯**：玩家可能在NHK音樂回顧看到年少時的高橋みなみ受訪，首次把AKB劇場和大型電視節目連起來；亦可以錯過這次播出或對舊片無感。
- **老飯與回坑者**：有人重看後認出曾經見過的劇場場景，也可能只對節目感興趣而不改變推し；這些是原創玩家路線，不代表真實觀眾普遍反應。
- **延後發現**：即使2025年沒有看節目，玩家也可以在後來讀到節目資料才知道；本批沒有找到合法重播或剪輯的可用入口，不能設為人人都能按下播放。

不創作高橋みなみ的訪問引句、私下回應或對粉絲的反應；也不因這一個片段宣稱整期節目已完整保存。

## 本批變更及驗收邊界

- 新增S1498–S1499、C1518–C1519、兩筆group-level研究記錄、一筆未計數成員候選及矩陣H374。
- 新增1項高橋みなみ2006年候選，但來源只有後出節目導覽／內容轉錄，故年度覆蓋統計不增加；身份、在籍區間、日期presence與名冊沒有更改。
- 所有敘事／接觸路徑仍為research-only；沒有runtime、存檔或replay修改。指定研究validator只驗資料與既有凍結，不代表已實玩。

## 來源

- [TOWER RECORDS ONLINE：NHK《ザ・グレイテスト・ヒッツ》AKB48特集預告（2025-10-28）](https://tower.jp/article/news/2025/10/28/tg006) — 本批由搜尋索引取得，原頁cache miss。
- [TVでた蔵：NHK《ザ・グレイテスト・ヒッツ》2025-11-01內容頁](https://datazoo.jp/tv/%E3%82%B6%E3%83%BB%E3%82%B0%E3%83%AC%E3%82%A4%E3%82%B9%E3%83%86%E3%82%B9%E3%83%88%E3%83%BB%E3%83%92%E3%83%83%E3%83%84/1827023) — 搜尋結果提供節目描述與片段文字，直接開頁cache miss；不是NHK原片／官方逐字稿。
- [Sony Music Online Japan：AKB48 TV・Radio 媒體安排](https://www.akb48-web.com/m_media.html) — 現行頁列2006-10-06《POP JAM》artist-feature時段，但未具名訪問者或證明與被回顧片段相同。
`;
writeFileSync(path(files.report), report, 'utf8');

const inventory = `## H374｜《POP JAM》劇場訪問的後出描述與2025回顧入口（S1498–S1499／C1518–C1519）
- [TOWER RECORDS ONLINE：NHK《ザ・グレイテスト・ヒッツ》AKB48特集（2025-10-28）](https://tower.jp/article/news/2025/10/28/tg006)：搜尋索引列節目預告及高橋みなみ嘉賓資訊；原頁cache miss，只作公告來源。
- [TVでた蔵：NHK《ザ・グレイテスト・ヒッツ》2025-11-01內容頁](https://datazoo.jp/tv/%E3%82%B6%E3%83%BB%E3%82%B0%E3%83%AC%E3%82%A4%E3%82%B9%E3%83%86%E3%82%B9%E3%83%88%E3%83%BB%E3%83%92%E3%83%83%E3%83%84/1827023)：節目導覽／內容轉錄稱2006《POP JAM》曾到劇場訪問15歲的高橋みなみ；頁面cache miss，原片、精確舊播出日及官方逐字稿未知。Sony現行媒體頁所列10月6日時段未能與該片段直接連結，故 member-event 候選不計入年度覆蓋。
- [Sony Music Online Japan：AKB48同期TV、Radio與雜誌安排](https://www.akb48-web.com/m_media.html)：列2006-10-06 POP JAM artist-feature 時段；只核節目表文字，不核具名受訪者、播出完成或玩家收看。詳見[H374研究稿](docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md)。`;
addTopSection(files.inventory, inventory);

replaceLine(files.progress, '- [ ] H374：', '- [x] H374完成：把2006年《POP JAM》劇場訪問的2025年後出描述記作高橋みなみ非強制候選，年度計數仍為0；另存2025回顧入口。新增2來源／2主張／2群體事件／1未計數成員候選、矩陣H374。原始NHK片段、精確2006日期及玩家接收未知；research-only，runtime／存檔／replay／0.11凍結不變。見[H374研究稿](docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md)。下一步H375：查一條未重複的早期公開媒體或成員工作，先做來源去重。');
addTopSection(files.progress, `### H374｜2006年《POP JAM》劇場訪問的後出記錄與延後回看（2026-11-16）
- [x] 新增S1498–S1499／C1518–C1519、2筆group-level研究記錄、1筆未計數的高橋みなみ2006年成員候選及矩陣H374。TVでた蔵2025節目導覽／內容轉錄稱2006年《POP JAM》曾到AKB48劇場訪問15歲的高橋；TOWER預告與節目導覽支持2025回顧節目入口。兩個原頁均未能直讀，原始NHK片段、精確2006播出日及觀眾接收未知；不把Sony所列10月6日節目表等同該訪問。新候選member_year_counted=false，既有人年與身份數不變。研究validator預期**380項**；research-only，runtime／存檔／replay／0.11凍結未改。詳見[H374研究稿](docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md)。
- [ ] H375：轉查一條未重複的早期公開媒體或成員工作；先核來源層級與時間，再決定group-only或具名候選。`);

addTopSection(files.tasks, `### H374｜2006年《POP JAM》劇場訪問的後出描述與2025回顧入口
- [x] 新增S1498–S1499／C1518–C1519、2筆群體研究記錄、1筆未計數高橋みなみ候選及H374。節目資料把訪問歸於2006《POP JAM》，但沒有原片、精確日期或官方逐字稿；Sony 10月6日節目表未證明是同一段。候選member_year_counted=false，不增年度計數；2025回顧不推玩家必然收看。研究validator待跑；未改runtime／舊檔／replay／凍結0.11。詳見[H374研究稿](docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md)。
- [ ] H375：尋找不同年代／地域的未重複成員公開工作或群體接觸入口。`);
replaceLine(files.tasks, '- [ ] H374：', '- [x] H374已完成；後出節目導覽仍只作候選，原片及精確日期待核。');

addTopSection(files.handoff, `- **H374｜2006年《POP JAM》劇場訪問的後出描述與2025年回顧入口**（2026-11-16）：新增S1498–S1499／C1518–C1519、2筆group-event research records、1筆未計數高橋みなみ2006年候選及矩陣H374。TVでた蔵節目資料稱2006年《POP JAM》到AKB48劇場訪問15歲的高橋；TOWER公告預告2025年11月1日AKB48回顧特集。兩個頁面直接讀取均cache miss，本批依完整搜尋索引文字記錄；Sony媒體頁另列2006-10-06 POP JAM artist feature，但未與後出片段交叉連結。原始片段、原播精確日期、當地接收及玩家觀看未知。member_year_counted=false，不計入成員年度覆蓋。總數1,498來源／1,519主張／1,130團體事件／4,148候選；421身份／1,011來源人年（完整分母unknown）／2,695日期事實；矩陣362列／361 checks／344 gap／16 partial／2 reference-only／0 full；指定研究validator待跑（預期380項）。research-only；runtime／存檔／replay／0.11凍結不變。見[H374研究稿](docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md)。
- **下一項H375**：查一條未重複的早期媒體／成員公開工作，先核材料層級與日期；有二手候選亦明示不計數，不強行湊年度題材。`);
replaceLine(files.handoff, '- **下一項H374**', '- **H374已完成；下一項H375**');

replaceLine(files.debug, '## Current checkpoint — after H373', '## Current checkpoint — after H374');
replaceLine(files.debug, '- Latest approved research validator:', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — pending H374 run (expected 380 checks).');
replaceLine(files.debug, '- Current corpus:', '- Current corpus: 1,498 sources / 1,519 claims / 1,130 group-event research rows / 4,148 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts. H374 adds one uncounted secondary-source candidate only.');
replaceLine(files.debug, '- History matrix:', '- History matrix: 362 rows / 361 checks / 344 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H374 remain research-only; runtime, v0.11 frozen hashes, saves and replay are unchanged.');
replaceLine(files.debug, '- H373 adds', '- H374 adds two search-index-sourced records for a 2025 retrospective and a reported 2006 interview; the member candidate is uncounted pending a primary archive. No exact 2006 date, original footage, or player access is verified.');
replaceLine(files.debug, '- Next H374:', '- Next H375: select a non-duplicate early media/member-work thread, then preserve the source/date boundary. No build/game/save/replay/browser tests.');

replaceLine(files.readme, '> 研究狀態（2026-11-16', '> 研究狀態（2026-11-16，H374已整理）：R15現有1,498來源／1,519主張／1,130團體事件／4,148成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣362列（361 checks／344 gap／16 partial／2 reference-only／0 full），指定研究驗證器預期380項。H361–H374均research-only；H374加入一筆不計數的高橋みなみ2006年《POP JAM》後出資料候選，原始NHK片段、精確日期與玩家接收未知；runtime、舊存檔、replay及凍結0.11未改。');
replaceLine(files.readme, '研究資料索引更新至2026-11-16，', '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H374均保留來源層級與research-only狀態。H374新增兩筆回顧媒體資料、兩筆group-only事件及一筆未計數成員候選；未將2025回顧倒灌成2006玩家知識，也未把二手描述計入年度覆蓋。總庫1,498來源／1,519主張／1,130團體事件／4,148候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣362／361 checks／344 gap／16 partial／2 reference-only／0 full；指定研究validator待跑（預期380項）。H361–H374均未實裝，runtime／存檔／replay／凍結0.11未改。見[H374研究稿](docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md)、[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)及[當前交接](CODEX_HANDOFF.md)。');

const validatorPath = path(files.validator);
let validatorText = readFileSync(validatorPath, 'utf8');
validatorText = validatorText
  .replaceAll('sources.length===1496', 'sources.length>=1496')
  .replaceAll('claims.length===1517', 'claims.length>=1517')
  .replaceAll('groupEvents.length===1128', 'groupEvents.length>=1128')
  .replaceAll('memberEvents.length===4147', 'memberEvents.length>=4147')
  .replaceAll('historyMatrix.counts.rows===361', 'historyMatrix.counts.rows>=361')
  .replaceAll('historyMatrix.counts.checks===360', 'historyMatrix.counts.checks>=360')
  .replaceAll('historyMatrix.counts.gap===343', 'historyMatrix.counts.gap>=343');
need(!validatorText.includes('memberEvents.length===4147') && !validatorText.includes("sources.length===1496&&claims.length===1517"), 'Could not relax historical exact-total assertions for appended research batches.');
const h374Check = `check('H374 separates the 2006 POP JAM interview report from its 2025 archival rediscovery',()=>{
 const press=sources.find(x=>x.id==='AKB15-S1498'),guide=sources.find(x=>x.id==='AKB15-S1499');
 const interview=claims.find(x=>x.id==='AKB15-C1518'),retro=claims.find(x=>x.id==='AKB15-C1519');
 const original=groupEvents.find(x=>x.id==='akb-2006-pop-jam-theater-interview-retrospectively-described'),later=groupEvents.find(x=>x.id==='akb-2025-nhk-greatest-hits-akb48-pop-jam-archive-revisit');
 const member=memberEvents.find(x=>x.id==='akb15-member-h374-2006-pop-jam-interview-takahashi-b74d55ad9b06'),row=historyMatrix.rows.find(x=>x.id==='H374');
 const report=readFileSync(resolve(root,'docs/research/akb-2006-pop-jam-theater-interview-archival-revisit-h374.md'),'utf8');
 requireValue(press?.published_at==='2025-10-28T18:30:00+09:00'&&press?.retrieval_status==='search_result_notice_only_direct_page_cache_miss'&&guide?.published_at==='2025-11-01'&&guide?.retrieval_status.includes('original_clip_not_retrieved'),'H374 must label the announcement and secondary guide retrieval limits');
 requireValue(interview?.event_date==='2006'&&interview?.known_since==='2025-11-01'&&interview?.claim.includes('精確播出日')&&retro?.event_date==='2025-11-01'&&retro?.source_ids.includes('AKB15-S1498'),'H374 must keep the old interview year separate from when the retrospective became knowable');
 requireValue(original?.member_names_ja.join('|')==='高橋みなみ'&&original?.event_date==='2006'&&original?.known_since==='2025-11-01'&&later?.event_date==='2025-11-01'&&later?.member_ids.length===0,'H374 must separate the year-only archival claim from the 2025 group retrospective');
 requireValue(member?.member_id==='akb-person:b74d55ad9b06'&&member?.member_year_counted===false&&member?.event_date==='2006'&&member?.source_ids.join('|')==='AKB15-S1499'&&row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1518|AKB15-C1519'&&report.includes('member_year_counted保留false'),'H374 must retain a non-mandatory uncounted secondary member candidate and a research-only matrix row');
 requireValue(sources.length===1498&&claims.length===1519&&groupEvents.length===1130&&memberEvents.length===4148&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===362&&historyMatrix.counts.checks===361&&historyMatrix.counts.gap===344&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H374 exact totals must add two sources, two claims, two group records, one uncounted member candidate and one research-only matrix check');
});
`;
const insertBefore = 'function validateH344ArtworkPresence';
need(validatorText.includes(insertBefore) && !validatorText.includes("check('H374 separates the 2006 POP JAM interview report"), 'H374 validator insertion point missing or already applied.');
validatorText = validatorText.replace(insertBefore, `${h374Check}\n${insertBefore}`);
writeFileSync(validatorPath, validatorText, 'utf8');
console.log(`Applied H374: ${sources.length} sources, ${claims.length} claims, ${events.length} group events, ${memberEvents.length} member candidates, ${matrix.counts.rows} matrix rows.`);
