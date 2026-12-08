import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
assert(data.sources.length === 1401 && data.claims.length === 1409 && data.events.length === 1083 && data.memberEvents.length === 4026, 'H332 corpus baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === 319 && data.matrix.counts.checks === 318 && data.matrix.counts.gap === 302 && data.summary.latest_research_batch === 'H331', 'H332 matrix/latest batch baseline changed.');

const ids = {
  source: 'AKB15-S1403', claim: 'AKB15-C1410', event: 'akb-2010-akbingo-program-approved-oshimen-championship',
  topic: 'akb_2010_akbingo_program_approved_oshimen_championship', matrix: 'H332',
};
const url = 'https://www.ntv.co.jp/AKBINGO/oa/2010/';
const names = ['仲谷明香','内田眞由美','田名部生来','中塚智実','野中美郷','松井咲子','鈴木まりや','近野莉菜','佐藤夏希','小林香菜'];
assert(!data.sources.some((row) => row.id === ids.source || row.url === url), 'H332 source ID or URL already exists.');
assert(!data.claims.some((row) => row.id === ids.claim) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H332 claim, event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.topic_group === ids.topic), 'H332 scheduled member candidates already exist.');
const identities = names.map((name) => {
  const member = data.coverage.members.find((row) => row.name_ja === name);
  const year = data.coverage.member_years.find((row) => row.member_id === member?.id && row.year === 2010);
  const prior = data.memberEvents.find((row) => row.member_id === member?.id);
  assert(member && year && prior, `H332 requires the existing canonical identity/year for ${name}.`);
  assert(!member.member_event_candidates.some((row) => row.topic_group === ids.topic), `H332 duplicate coverage candidate for ${name}.`);
  return { member, year, prior };
});

const reportPath = 'docs/research/akb-2010-akbingo-program-oshimen-championship-h332.md';
const report = `# H332｜2010《AKBINGO!》番組公認推しメン選手権：平時較少出鏡的成員被列名

**研究日期：2026-11-16｜資料狀態：日本テレビ官方節目檔案列出節目及候選人；候選參與仍按預告資料處理，未核勝負結果；research-only，未接runtime、存檔或replay。**

## 節目資料記了甚麼

日本テレビ《AKBINGO!》官方2010年節目檔案把11月17日列為放送日，預告「番組公認推しメン選手権」。頁面稱這批成員平時較少有機會出演《AKBINGO!》，並把仲谷明香、内田眞由美、田名部生来、中塚智実、野中美郷、松井咲子、鈴木まりや、近野莉菜、佐藤夏希及小林香菜列為挑戰者。頁面說只有一人會獲節目公認推しメン，但文字仍是當晚節目預告，沒有指出結果。[日本テレビ官方2010節目檔案](https://www.ntv.co.jp/AKBINGO/oa/2010/)

「出演機會較少」只按官方文案限定為《AKBINGO!》這個節目，不推論她們在AKB全體工作、人氣、能力或其他媒體曝光都較少。候選姓名已對應到既有canonical身份，但頁面沒有提供每人的正式期別／加入日期，本批不改名冊與履歷。

## 這種題材如何形成玩家入口

對剛入坑的人，十位名字可能比既有主流選拔陣容陌生；玩家可以挑一人日後再搜尋、只看團體競賽，或根本不在意比賽。長期觀眾亦可能因節目把較少出現的成員放到中心而多留意一集。這些只是可選的玩家視角，不能聲稱真實觀眾因此轉推、成員因節目而走紅，或其中一人必定勝出。

遠地與海外玩家是否收看，亦不能從NTV頁面直接推定。晚間工作、上課、家庭共用電視、延遲播送或日後看摘要都可成為虛構玩家遭遇，但本來源沒有播出時刻、地方台排程、重播及串流資料。角色可以錯過、隔年才得知、選擇另一位成員或不追節目；沒有消費與熬夜要求。

## 入庫界線

- 新增1個NTV官方節目資料來源、1項主張、1個群體事件及10個對應既有canonical身份的「預告列名挑戰者」候選列。
- 十筆個人候選均標記member_year_counted=false，不增加人年題材數、不加入活動presence日期證據，也不當作已核實的實際出場／勝者名單。
- 節目結果、最終參演、冠軍、各成員表現、官方稱號後續使用、觀眾票選／反應、節目在各地域播送與個人收看均未由本批證實。
- 本批只供研究；尚未製作遊戲事件或接入runtime、存檔、replay，凍結0.11未改。
`;

const source = {
  id: ids.source, title: '日本テレビ官方《AKBINGO!》2010年節目檔案：番組公認推しメン選手権', url,
  published_at: '2010-11-17', publication_date_status: 'The official archive labels the episode as 2010-11-17 broadcast; the page publication timestamp is not shown, and the copy uses pre-broadcast future tense.',
  retrieved_at: '2026-11-16', source_level: 'A_official_broadcaster_episode_archive_directly_opened',
  observed_via: 'Directly opened Nippon TV AKBINGO! 2010 episode archive. Under the 2010-11-17 broadcast heading it describes a program-approved oshimen championship, says the listed members have fewer opportunities to appear on AKBINGO!, names ten challengers, and says one would be selected. The description uses forward-looking copy; this source supports the broadcaster’s dated preview and named candidate list, not the final aired lineup, result, winner, popularity or viewer reaction. It does not establish that these members had little work outside this television show.',
  content_sensitivity: 'Public programme preview and named group-work metadata; no private member/viewer information.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim], retrieval_status: 'Direct NTV official archive page opened; no episode footage, 2010-11-24 follow-up outcome or independent result record reviewed.',
};
const claim = {
  id: ids.claim,
  claim: '日本テレビ官方《AKBINGO!》2010節目檔案在11月17日放送欄預告「番組公認推しメン選手権」，以仲谷明香、内田眞由美、田名部生来、中塚智実、野中美郷、松井咲子、鈴木まりや、近野莉菜、佐藤夏希及小林香菜為挑戰者。頁面文案只稱她們平時較少有機會出演《AKBINGO!》，並預告將選出一人；此為節目預告名單，不證明實際出場、比賽結果、冠軍或她們在其他工作領域的曝光。',
  source_ids: [ids.source], event_date: '2010-11-17', known_since: '2010-11-17', valid_from: null, valid_to: null,
  date_precision: 'NTV archive labels 2010-11-17 as the episode date; its page publication time and the separate Nov 24 follow-up outcome are not verified.',
  verification_status: 'Direct official broadcaster archive directly names ten challengers under the Nov 17 broadcast heading; forward-looking copy makes this scheduled/preview evidence rather than a verified final participant or winner report.',
  claim_type: '2010_AKBINGO_PROGRAM_APPROVED_OSHIMEN_CHAMPIONSHIP_PREVIEW', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'Public programme preview and named challenger list.', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The phrase about limited appearances is explicitly limited to AKBINGO! in the archive. The source gives no final cast, results, winner, audience vote, ratings, general popularity or other-work comparison. Treat the ten names as scheduled-only research candidates, not counted individual topics or dated appearance facts.',
  content_review_status: 'A fictional player may notice an unfamiliar challenger, watch only the group contest, miss the broadcast or never care about the result. Do not state that the program made a real member popular or that viewers chose a winner without a result source. Research-only.',
};
const memberRows = identities.map(({ member, prior }) => ({
  id: `akb15-member-h332-oshimen-preview-${member.id.split(':').at(-1)}`,
  generation: prior.generation, cohort: prior.cohort, member_id: member.id, member_name_ja: member.name_ja,
  event_date: '2010-11-17', announcement_date: null, known_since: '2010-11-17',
  kind: 'official_broadcaster_archive_named_challenger_schedule_only',
  participation_role: 'Named in NTV’s preview as a challenger for the program-approved oshimen contest; final on-air participation and result are unverified.',
  topic_group: ids.topic, related_event_id: ids.event, related_event_ids: [ids.event], source_ids: [ids.source], claim_ids: [ids.claim],
  verification_status: 'Scheduled/preview candidate only: the official NTV archive names this member as a challenger under the dated broadcast entry, but uses pre-broadcast future tense and supplies no final participant or result report.',
  content_sensitivity: 'public_group_programme_preview; no private member reaction or audience affinity inferred',
  member_year_counted: false, research_target_tier: 'scheduled_only_candidate_non_mandatory',
  playability: 'research_only; this candidate can inform a fictional viewer route only after airing/result evidence and runtime acceptance; no player viewing or member outcome is presumed.',
  date_precision: '2010-11-17 is the broadcaster archive’s listed episode date; actual individual recording/broadcast participation is not confirmed.',
  scope_note: `NTV lists ${member.name_ja} as a challenger in the preview, which only describes relatively fewer AKBINGO! appearances. This is not evidence of low overall work/popularity, actual participation, winner status, or an individual dated activity presence.`,
}));
const event = {
  id: ids.event, generation: null, member_ids: identities.map((x) => x.member.id), member_names_ja: names,
  event_date: '2010-11-17', known_since: '2010-11-17', kind: 'official_akbingo_program_approved_oshimen_championship_preview',
  source_ids: [ids.source], claim_ids: [ids.claim],
  verification_status: 'The official NTV archive lists a Nov 17 episode and names ten challengers for an AKBINGO!-approved oshimen contest. Its forward-looking copy does not confirm final on-air participation or the selected member.',
  actual_attendance: 'The archive records a television episode entry and scheduled challenger list; no final participant report, contest result, winner, audience size or viewers are confirmed.',
  playability: 'research_only; a fictional fan can notice a less-often-featured program participant, watch the group contest, miss it or ignore it. No member is labelled unpopular and no result or audience reaction is invented.',
  scope_note: 'The official copy’s “few opportunities” wording refers only to AKBINGO! appearances. Keep all ten member rows scheduled-only and uncounted; do not infer general work, formal member-year presence, popularity, final cast or winner.',
};
const matrixRow = {
  id: ids.matrix, subject: '2010《AKBINGO!》番組公認推しメン選手権：十位較少出演該節目的挑戰者預告', year_range: '2010-11-17',
  claim_ids: [ids.claim], claim_source: files.claims,
  research_status: '日本テレビ官方節目檔案於11月17日放送欄列10名挑戰者，稱其平時較少出演AKBINGO!；預告採未來式，沒有最終出場報告、結果、冠軍或觀眾資料。不得把節目內曝光延伸推論成整體工作量、人氣或知名度。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把十名姓名連至同一canonical成員表，但全部只作scheduled-only候選：不計入年度題材、不寫成已出場、勝出或低人氣，不新增人年／日期presence。未來玩家可選擇留意其中一人、只看群體賽、錯過、事後才聽聞或略過；選擇和粉絲感受均非固定。結果和runtime尚未核，存檔/replay未接入。',
  evidence: [`${files.sources}#${ids.source}`, `${files.claims}#${ids.claim}`, `${files.events}#${ids.event}`, `${files.memberEvents}#${ids.topic}`, reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Ten named challengers are kept as uncounted scheduled candidates. Official programme wording about fewer AKBINGO! appearances is not generalized to work or popularity.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h332-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
copyFileSync(path.resolve(root, 'scripts/validate-r15-research.mjs'), path.join(backupDir, 'validate-r15-research.mjs'));
data.sources.push(source); data.claims.push(claim); data.events.push(event); data.memberEvents.push(...memberRows);
for (const row of memberRows) {
  const member = data.coverage.members.find((candidate) => candidate.id === row.member_id);
  member.member_event_candidates.push({
    id: row.id, event_date: row.event_date, event_year: 2010, kind: row.kind, topic_group: ids.topic,
    source_ids: [ids.source], verification_status: row.verification_status, counted_toward_member_year_target: false,
  });
}
data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.updated_at = '2026-11-16';
data.matrix.rows.push(matrixRow); data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only','not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
write(files.sources, data.sources); write(files.claims, data.claims); write(files.events, data.events); write(files.memberEvents, data.memberEvents); write(files.coverage, data.coverage); write(files.matrix, data.matrix);

const latest = 'H332: Nippon TV’s official AKBINGO! archive names ten challengers for the 2010-11-17 program-approved oshimen contest and describes their relatively fewer AKBINGO! appearances. All ten canonical member rows remain scheduled-only and uncounted; no result or popularity claim is made.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks,
  history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H332', latest_batch: 'H332', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 10,
  latest_batch_member_event_candidates_added: 10, latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 10, latest_batch_member_names: names,
  latest_batch_member_year_pairs: names.map((name) => `${name}@2010`), latest_batch_topic_counts: { [ids.topic]: 10 },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H332 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H332', additions: { sources: 1, claims: 1, groupEvents: 1, scheduledMemberRows: memberRows.length, countedTopics: 0, memberYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, events: data.events.length, memberEvents: data.memberEvents.length, memberYears: data.coverage.counts.known_verified_member_year_records, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
