import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const files = { sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`, matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json' };
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
assert(data.sources.length === 1406 && data.claims.length === 1414 && data.events.length === 1087 && data.matrix.counts.rows === 322 && data.summary.latest_research_batch === 'H334', 'H335 corpus baseline changed; reconcile before applying.');
assert(data.summary.research_validation_passed === 338 && data.summary.research_validation_failed === 0, 'H335 requires the passed H334 research validation baseline.');

const ids = { sources: ['AKB15-S1408', 'AKB15-S1409'], claims: ['AKB15-C1415', 'AKB15-C1416'], event: 'akb-2010-moscow-japan-pop-culture-festival', matrix: 'H335' };
const urls = [
  'https://www.ru.emb-japan.go.jp/APP/PopCulture%20Festival%202010%20Program%20Jap.pdf',
  'https://www.ru.emb-japan.go.jp/APP/PopCulture%20Festival%202010%20Jap%20Rep.pdf',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H335 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H335 claim, event or matrix ID already exists.');

const sourceRows = [
  {
    id: ids.sources[0], title: '在ロシア日本国大使館：Japan Pop-Culture Festival 2010節目表', url: urls[0], published_at: null,
    publication_date_status: 'The official embassy programme PDF gives event dates but no document publication date.', retrieved_at: '2026-11-16',
    source_level: 'A_official_embassy_event_program_directly_opened',
    observed_via: 'Directly opened the official Embassy of Japan in Russia programme PDF. It shows the 2010-11-20 and 2010-11-21 schedules for Japan Pop-Culture Festival 2010 at the 35mm theatre in Moscow. On Nov 20 it lists anime GUNDAM 00, an anime lecture, fashion and hair presentations, Street Fighter demonstration, Hatsune Miku and MIYAVI film-concert blocks, AKB48 concert 18:50-19:50 and later activities. The document gives no publication date and does not state ticket price, entry rules, language access or audience count. It is a programme, not proof every listed activity occurred.',
    content_sensitivity: 'Public government festival programme and event schedule.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'Official Embassy of Japan in Russia programme PDF opened; event schedule is legible, publication date and admission terms are not stated.',
  },
  {
    id: ids.sources[1], title: '在ロシア日本国大使館：Japan Pop-Culture Festival 2010結果概要', url: urls[1], published_at: null,
    publication_date_status: 'The official embassy retrospective PDF states the event dates 2010-11-20 and 2010-11-21 but shows no separate report publication date.', retrieved_at: '2026-11-16',
    source_level: 'A_official_embassy_event_outcome_retrospective_directly_opened',
    observed_via: 'Directly opened the official Embassy of Japan in Russia retrospective PDF titled Japan Pop-Culture Festival 2010: results overview. It states that the two-day event was held at the 35mm cinema in Moscow on Nov 20-21, 2010, and that an AKB48 concert was held on Nov 20. It also says the festival ran anime screenings and lecture, Harajuku fashion and hair shows, film concerts by Hatsune Miku and MIYAVI, Street Fighter demonstration and TENORI-ON DJ live. It names no AKB48 performers and gives no attendance count, ticket result or fan-reaction measure.',
    content_sensitivity: 'Public government festival retrospective and event photographs.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Official Embassy of Japan in Russia results overview opened; confirms the concert occurred at group level; report publication date is unknown.',
  },
];
const claimRows = [
  {
    id: ids.claims[0],
    claim: '在ロシア日本國大使館的Japan Pop-Culture Festival 2010官方節目表，把莫斯科35mm戲院的活動排在2010-11-20及21日。11月20日同一日程包括《GUNDAM 00》放映、動畫講座、俄羅斯Lolita／髮型／原宿時裝環節、《Street Fighter》展示、初音ミク與MIYAVI的film concert，AKB48演出則排在18:50至19:50，之後有卡拉OK及TENORI-ON DJ live。節目表沒有標示文件公開日期、入場費、售票條件、場地語言、觀眾人數或節目是否全數照表執行。',
    source_ids: [ids.sources[0]], event_date: '2010-11-20', known_since: null,
    date_precision: 'The programme assigns the listed items to Nov 20 and Nov 21, 2010; its publication date is not stated, so exact public knowledge date is unknown.',
    verification_status: 'Direct official embassy programme directly lists the two-day Moscow event and AKB48 concert time; schedule alone does not prove performance completion.',
    scope: 'Do not infer access, ticket price, local language, audience composition or an individual player attending. Interest-based discovery via anime, fashion, games or Japanese music is fictional design; public awareness/popularity in Moscow is not measured.',
  },
  {
    id: ids.claims[1],
    claim: '在ロシア日本國大使館的事後結果概要確認Japan Pop-Culture Festival 2010於2010-11-20至21日在莫斯科35mm戲院舉行，並明確表示AKB48演唱會於11月20日實際舉行。報告另列活動中的動畫放映與講座、時裝／髮型表演、初音ミク和MIYAVI影像演出、《Street Fighter》展示及TENORI-ON DJ live。它沒有列AKB48演出成員姓名、觀眾數或粉絲反應。',
    source_ids: [ids.sources[1]], event_date: '2010-11-20', known_since: null,
    date_precision: 'The retrospective explicitly gives festival dates and says the AKB48 concert took place on Nov 20, 2010; the PDF report publication date is unknown.',
    verification_status: 'Official Embassy of Japan in Russia results overview confirms event occurrence and the AKB48 concert at group level.',
    scope: 'The official result overview does not establish individual members, attendance volume or local fan response. It is not a survey or proof that any city resident learned about or attended the festival.',
  },
];
const groupEvent = {
  id: ids.event, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-11-20', known_since: null,
  kind: 'japan_pop_culture_festival_moscow_with_akb48_concert', source_ids: ids.sources, claim_ids: ids.claims,
  verification_status: 'Official embassy programme lists the Nov 20 AKB48 concert in the two-day Moscow programme; the embassy results overview separately confirms the concert actually took place on Nov 20.',
  actual_attendance: 'The concert is confirmed as having taken place; no individual performer names, audience count, or player attendance are documented in these sources.',
  playability: 'research_only; an optional fictional player may enter the festival through an existing anime, fashion, game, or Japanese-music interest and then decide whether to stay for the AKB48 concert, leave earlier for work/family/transport, or skip the event. Other routes can lead to no awareness or later indirect awareness; no local fan reach or entry success is assumed.',
  scope_note: 'Group-only event. The official program gives the concert slot 18:50-19:50 on Nov 20 and places it alongside several other Japanese pop-culture activities; the embassy outcome report confirms the concert occurred. Ticket price, admission eligibility, public-language access, citywide awareness, actual audience size, named performer roster, and individual player presence remain unknown. The report publication/knowledge date is not printed.',
};
const matrixRow = {
  id: ids.matrix, subject: '2010莫斯科Japan Pop-Culture Festival：多興趣入口與AKB48晚間演出', year_range: '2010-11-20/2010-11-21',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: '在ロシア日本國大使館節目表列11月20日18:50–19:50 AKB48演出，與《GUNDAM 00》、動畫講座、時裝／髮型、遊戲展示、初音ミク／MIYAVI影像及TENORI-ON DJ等共享節日行程；大使館事後報告確認當日演出實際發生。票價、入場規則、語言接觸、觀眾數、個別成員及地方傳播未知。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '若實裝此歷史節日遭遇，可由玩家已知興趣（動漫、遊戲、服裝、日語音樂或AKB48）決定是否留到11月20日18:50–19:50演出；同日工作、學業、照護與返家時間可造成提早離場、未能入場、路過或日後補知，亦可完全沒有接觸。不得推定票價、入場資格、俄語／日語／英語普及、AKB48在莫斯科的知名度、觀眾人數、名單或玩家必然看完整個節目。全為research-only，未接runtime／存檔／replay。',
  evidence: [`${corpus}/sources.json#${ids.sources[0]}`, `${corpus}/sources.json#${ids.sources[1]}`, `${corpus}/claims.json#${ids.claims[0]}`, `${corpus}/claims.json#${ids.claims[1]}`, `${corpus}/events.json#${ids.event}`, 'docs/research/akb-2010-moscow-japan-pop-culture-festival-h335.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'This source set confirms an overseas group concert in a broader multi-interest festival, but supplies no admission or audience evidence. A fictional discovery route is optional design, not documented local fan behavior.',
};

const reportPath = 'docs/research/akb-2010-moscow-japan-pop-culture-festival-h335.md';
const report = [
  '# H335｜莫斯科的日本流行文化節：AKB48只是同日其中一站',
  '',
  '**研究日期：2026-11-16｜資料狀態：在ロシア日本國大使館節目表與事後概要已直讀；玩家發現AKB48的路線research-only。**',
  '',
  '## 同一個週六，不同興趣走進同一場節日',
  '',
  '官方節目表把Japan Pop-Culture Festival 2010安排在莫斯科35mm戲院兩天。11月20日白天有《GUNDAM 00》、動畫講座、俄羅斯Lolita、髮型示範、原宿時裝秀、《Street Fighter》展示、初音ミク與MIYAVI影像演出；AKB48在18:50–19:50演出，之後仍有卡拉OK和TENORI-ON DJ。11月21日的節目表又不同。它呈現的是一個能把多種興趣放在同一個場地／行程的節日，不等於每個來場者都是偶像粉絲。[日本大使館節目表](https://www.ru.emb-japan.go.jp/APP/PopCulture%20Festival%202010%20Program%20Jap.pdf)',
  '',
  '在ロシア日本國大使館的結果概要確認節日於11月20–21日在莫斯科35mm戲院舉行，並明確記錄AKB48演唱會於20日實際舉辦；也概述動漫、時裝、遊戲、初音ミク／MIYAVI影像及TENORI-ON等活動。這是演出存在的事後官方證據，沒有個別表演者名單、觀眾人數、入場率或莫斯科粉絲反應。[日本大使館結果概要](https://www.ru.emb-japan.go.jp/APP/PopCulture%20Festival%202010%20Jap%20Rep.pdf)',
  '',
  '## 可改寫的人生交叉點（未實裝）',
  '',
  '在地玩家可以先因動漫、格鬥遊戲、街頭服飾或日本流行音樂留在節目現場，之後才第一次看到AKB48的演出；已經認識AKB48的人可能反而只為演出安排那一天。也有人只能參加下午一段、要趕工作或家中安排而提早離開，或者不去此節日、事後才從別人談起而知道。這些是遊戲創作的可選遭遇，不是2010莫斯科群眾的可證行為模式。',
  '',
  '兩份官方PDF都沒有提供票價、入場資格、各語言服務、當地宣傳觸及或參加人口資料，所以本批不推算可買票的居民母數，也不假定俄語圈人人知道AKB48。若未來加入玩家路徑，需另查個人地區、語言、出勤／家庭時段及活動可及性；不要求玩家一定由此入坑，也不把沒看到演出寫成失敗。',
  '',
  '## 入庫與缺口',
  '',
  '- 新增2份大使館官方來源／2項主張／1個莫斯科群體事件；無個人候選、身份、人年或日期presence。預定演出與實際舉辦分別保留來源層級。',
  '- 節目表與結果概要的文件公開日均未載明；只能按活動日期建立兩日行程，不製造玩家當時得知日。',
  '- admission、票價、觀眾數、演出者名單、當地受眾反應及俄語／日語／英語資訊可及性未核。玩家分支仍research-only，runtime／存檔／replay／0.11凍結未改。',
  '',
].join('\n');

const backupDir = path.resolve(root, 'output/r15/backups/h335-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
copyFileSync(path.resolve(root, 'scripts/validate-r15-research.mjs'), path.join(backupDir, 'validate-r15-research.mjs'));
data.sources.push(...sourceRows); data.claims.push(...claimRows); data.events.push(groupEvent); data.matrix.rows.push(matrixRow); data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), `${report}\n`, 'utf8');
for (const key of Object.keys(files).filter((key) => key !== 'summary')) write(files[key], data[key]);
const latest = 'H335: The official Russian embassy program lists an AKB48 concert from 18:50–19:50 on Nov 20 within a Moscow two-day Japan Pop-Culture Festival alongside anime, games, fashion and other music; an official embassy outcome overview confirms the concert occurred. Access, audience and fan discovery remain unknown and all player paths are research-only.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H335', latest_batch: 'H335', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [], latest_batch_topic_counts: {},
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H335 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H335', additions: { sources: 2, claims: 2, groupEvents: 1, memberTopics: 0, identities: 0, personYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.summary.member_event_candidates, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
