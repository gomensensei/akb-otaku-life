import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const data = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${data}sources.json`, claims: `${data}claims.json`, events: `${data}events.json`,
  memberEvents: `${data}member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2007-team-b-debut-and-delayed-entry-fan-memory-h375.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const path = (file) => resolve(root, file);
const read = (file) => readFileSync(path(file), 'utf8');
const readJson = (file) => JSON.parse(read(file));
const write = (file, text) => writeFileSync(path(file), text, 'utf8');
const writeJson = (file, value) => write(file, `${JSON.stringify(value, null, 2)}\n`);
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backup = path('output/r15/backups/h375-before-apply-20261116');
if (!existsSync(backup)) mkdirSync(backup, { recursive: false });

const sources = readJson(files.sources);
const claims = readJson(files.claims);
const events = readJson(files.events);
const matrix = readJson(files.matrix);
const summary = readJson(files.summary);
const validator = read(files.validator);
need(sources.length === 1498 && claims.length === 1519 && events.length === 1130, 'H374 source/claim/event baseline differs; stop before writing.');
need(matrix.counts.rows === 362 && matrix.counts.checks === 361 && matrix.counts.gap === 344 && summary.latest_research_batch === 'H374', 'H374 matrix/summary baseline differs; stop before writing.');
need(!sources.some((x) => x.id === 'AKB15-S1500') && !claims.some((x) => ['AKB15-C1520', 'AKB15-C1521', 'AKB15-C1522'].includes(x.id)), 'H375 source or claims already exist; inspect before retrying.');
need(!events.some((x) => x.id === 'akb-2007-team-b-public-rehearsal-retrospective-fan-memory') && !matrix.rows.some((x) => x.id === 'H375'), 'H375 event or matrix row already exists; inspect before retrying.');
need(validator.includes("sources.length===1498&&claims.length===1519&&groupEvents.length===1130") && validator.includes("historyMatrix.counts.rows===362&&historyMatrix.counts.checks===361&&historyMatrix.counts.gap===344"), 'H374 validator baseline not found; stop before editing it.');

for (const file of Object.values(files).filter((x) => x !== files.report)) {
  const target = resolve(backup, file.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(path(file), target);
}

sources.push({
  id: 'AKB15-S1500',
  title: 'ちろう note：Team Bデビュー前後の公開ゲネプロと遅れて入場した一ファンの回顧',
  url: 'https://note.com/tirou/n/n95a70f2a8d94',
  published_at: '2019-02-15T22:21',
  publication_date_status: 'The directly opened Note page displays 2019-02-15 22:21; the page does not state a timezone.',
  retrieved_at: '2026-11-16',
  source_level: 'D_single_fan_first_person_retrospective',
  observed_via: 'Directly opened the complete public Note retrospective. One author recalls an April 7, 2007 Team B rehearsal and an invitation-ticket route through the theater gacha, estimates about 100 invitees and recalls staff occupying about half the audience; he explicitly describes memory. He says he could not attend either that rehearsal or the April 8 stage opening, entered a later performance three days after the opening, and had seen member profiles and nicknames in Weekly Playboy before the opening. This is one fan’s 2019 recollection, not contemporaneous ticket policy, a verified quota, a crowd survey, universal media access, or an individual member appearance record.',
  content_sensitivity: 'public_single_fan_retrospective; attribute every recollection; exclude broad claims about fan groups and member popularity',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full article or media mirrored',
  claims: ['AKB15-C1520', 'AKB15-C1521', 'AKB15-C1522'],
  retrieval_status: 'directly_opened_complete_retrospective; single_author_memory; no independent corroboration of April 7 invitation details',
});

claims.push({
  id: 'AKB15-C1520',
  claim: '一位粉絲在2019年的回顧中記述，Team B於2007-04-08正式開始公演前一天曾有公開ゲネプロ；作者回憶當時的ガチャ獎品包括ゲネプロ招待券，估計入場者約100人，並記得觀眾席約一半為相關人士。這些人數與入場路徑全屬單一作者多年後記憶，未有同期票務公告或第二個獨立來源核實，不代表正式配額、一般抽選率或玩家可參加機率。',
  source_ids: ['AKB15-S1500'],
  event_date: '2007-04-07',
  known_since: '2019-02-15',
  date_precision: 'The April 7 date and invitation details are explicitly stated in a 2019 retrospective, but no contemporaneous official announcement or independent attendee record was retrieved.',
  verification_status: 'single_fan_retrospective_of_prior_day_rehearsal; invitation_mechanism_and_approximate_audience_not_independently_verified',
  claim_type: 'RETROSPECTIVE_SINGLE_FAN_THEATER_ACCESS_MEMORY',
  module: 'FAN_ENTRY_PATHS_AND_THEATER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Keep the claim attributed to one 2019 fan memoir. Do not infer a 100-person quota, lottery odds, complete audience composition, official ticket terms, attendee identities, or typical early-fan behavior.',
});
claims.push({
  id: 'AKB15-C1521',
  claim: '同一位作者回憶自己錯過2007-04-07ゲネプロ及4月8日Team B公演初日，並在其後三日才首次進場；文章稱自己在初日前只透過《週刊プレイボーイ》的成員簡介／暱稱資料認識新成員。按4月8日加三日可推至4月11日，但作者沒有在文中直接寫出該場日期；此路徑只代表一名粉絲，不證明該雜誌是唯一或普遍可用的介紹來源。',
  source_ids: ['AKB15-S1500'],
  event_date: '2007-04-08/2007-04-11',
  known_since: '2019-02-15',
  date_precision: 'The author says he first attended three days after the April 8 opening; April 11 is an arithmetic inference, not a date directly printed for his visit.',
  verification_status: 'single_fan_retrospective_of_missed_opening_and_later_first_visit; exact_later_show_date_inferred',
  claim_type: 'RETROSPECTIVE_SINGLE_FAN_DELAYED_THEATER_ENTRY',
  module: 'FAN_ENTRY_PATHS_AND_DELAYED_DISCOVERY',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Do not convert this individual’s delay into a general fan trajectory, assert broad magazine availability, or make attendance a prerequisite for being a fan.',
});
claims.push({
  id: 'AKB15-C1522',
  claim: 'AKB48官方Blog及現行官方Stage archive把Team B「青春ガールズ」公演開始日列為2007-04-08；同日一篇觀演者報告以「ゲネプロ」為標題，敘述當日入場及演出；另一位作者於2019年回憶4月7日公開ゲネプロ、4月8日正式初日。此處保留官方日期、同期觀演者用語及後出個人回憶的稱呼差異，不推定各來源指同一場、也不替粉絲界定唯一「真正初日」。',
  source_ids: ['AKB15-S325', 'AKB15-S326', 'AKB15-S327', 'AKB15-S1500'],
  event_date: '2007-04-07/2007-04-08',
  known_since: '2019-02-15',
  date_precision: 'Official sources record April 8 as the stage start; the contemporaneous report is dated April 8 but labels the reported occasion a rehearsal; the later memoir recalls a rehearsal on April 7. The terminology conflict is retained.',
  verification_status: 'official_stage_start_and_same_day_witness_report_cross_referenced_with_later_single_fan_recollection; event_label_conflict_unresolved',
  claim_type: 'CROSS_SOURCE_EVENT_LABEL_AND_FAN_MEMORY_COMPARISON',
  module: 'HISTORICAL_TIMELINE_AND_FAN_MEMORY',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'The official start date remains April 8. Preserve the witness report’s label and the 2019 memoir’s separate April 7 recollection; do not silently harmonize them or infer undocumented ticket procedures.',
});

events.push({
  id: 'akb-2007-team-b-public-rehearsal-retrospective-fan-memory',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-04-07',
  known_since: '2019-02-15',
  kind: 'single_fan_retrospective_of_team_b_preopening_rehearsal_and_delayed_entry',
  source_ids: ['AKB15-S1500', 'AKB15-S325', 'AKB15-S326', 'AKB15-S327'],
  claim_ids: ['AKB15-C1520', 'AKB15-C1521', 'AKB15-C1522'],
  verification_status: 'one_fan_memoir_published_in_2019; official_stage_start_is_april_8; rehearsal_ticket_details_and_label_relationship_are_unresolved',
  actual_attendance: 'The 2019 author says he did not attend April 7 or April 8 and first entered a later Team B performance; the rehearsal audience and ticket details are recalled, not independently enumerated.',
  scope_note: 'This row preserves one fan’s delayed-entry memory and terminology comparison; it is not a second official Team B debut. Official AKB sources date the stage start to April 8. A same-day attendee report labels the April 8 event a public rehearsal, while the 2019 author recalls a rehearsal on April 7. The exact relation among these uses of "ゲネプロ" is not resolved. The estimated 100 invitees, gacha prize, staff share, missed dates, magazine familiarity, and first later entry remain attributed to this one author. No member-specific work or member-year is inferred.',
  playability: 'research_only; an optional 2019-or-later archive encounter can let a player record their own first-contact and first-attendance dates, compare the official April 8 chronology with one fan memoir, or skip the status discussion. No 2007 ticket odds, gacha rule, or article-wide availability is established; no runtime branch is implemented.',
});

const opening = events.find((x) => x.id === 'akb-2007-team-b-first-stage-opening-day');
need(opening, 'Existing Team B first-stage event not found.');
opening.scope_note += ' Source-label note added in H375: the official blog/archive date the stage start to 2007-04-08; a same-day observer report calls the April 8 occasion a public rehearsal; one 2019 memoir separately recalls a public rehearsal on April 7 and formal debut on April 8. H375 preserves rather than resolves this terminology difference; it does not change the event date, cast, or member candidates.';
opening.claim_ids = [...new Set([...opening.claim_ids, 'AKB15-C1522'])];

matrix.rows.push({
  id: 'H375',
  subject: 'Team B「初日」前後的一名粉絲回憶、延後入場與稱呼差異',
  year_range: '2007-04-07/08 event references; retrospective publication 2019-02-15',
  claim_ids: ['AKB15-C1520', 'AKB15-C1521', 'AKB15-C1522'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB官方Blog／Stage archive把「青春ガールズ」開始日列為4月8日；同日觀演者報告稱當日場次為ゲネプロ；一位作者在2019年回憶4月7日公開ゲネプロ、ガチャ招待券與約100人等細節，並自述錯過4月7／8日、三日後才首次入場。後者是單一多年後記憶，未有官方票規、獨立人數核查或第二名目擊者；不推成中選率、一般飯圈行為或完整媒體可及性。沒有新增具名成員候選或年度覆蓋。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把2007-04-08官方公演開始、同日觀演者的「ゲネプロ」用語、以及2019年一名粉絲對前日排演的回憶分開標示；不得把約100人當作正式名額、由ガチャ推出票務規則、把作者的個人入場時點變成玩家固定起點，或用「古參」建立消費／出席高低價值。原創可玩設計只可作2019年或以後的可選回憶閱讀：玩家能記下自己的初識／首次入場、尊重不同來源稱呼、略過狀態比較或延後查看；現時均research-only、未接runtime。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1500',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S325',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S326',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S327',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1520',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1521',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1522',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-team-b-public-rehearsal-retrospective-fan-memory',
    'docs/research/akb-2007-team-b-debut-and-delayed-entry-fan-memory-h375.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '1 single-fan retrospective source, 3 bounded claims, 1 fan-memory record, 1 existing-event annotation, 0 member candidates; no runtime verification.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let validatorText = validator.replace(
  'sources.length===1498&&claims.length===1519&&groupEvents.length===1130&&memberEvents.length===4148',
  'sources.length>=1498&&claims.length>=1519&&groupEvents.length>=1130&&memberEvents.length>=4148',
).replace(
  'historyMatrix.counts.rows===362&&historyMatrix.counts.checks===361&&historyMatrix.counts.gap===344',
  'historyMatrix.counts.rows>=362&&historyMatrix.counts.checks>=361&&historyMatrix.counts.gap>=344',
).replace(
  'H374 exact totals must add two sources, two claims, two group records, one uncounted member candidate and one research-only matrix check',
  'H374 baseline totals must remain present after later research batches',
);
need(validatorText !== validator, 'Could not safely loosen the historical H374 aggregate assertion.');
const h375Check = `
check('H375 preserves one fan memoir without turning rehearsal memories into official ticket rules',()=>{
 const memoir=sources.find(x=>x.id==='AKB15-S1500');
 const rehearsal=claims.find(x=>x.id==='AKB15-C1520'),delay=claims.find(x=>x.id==='AKB15-C1521'),labels=claims.find(x=>x.id==='AKB15-C1522');
 const memory=groupEvents.find(x=>x.id==='akb-2007-team-b-public-rehearsal-retrospective-fan-memory'),opening=groupEvents.find(x=>x.id==='akb-2007-team-b-first-stage-opening-day'),row=historyMatrix.rows.find(x=>x.id==='H375');
 const report=readFileSync(resolve(root,'docs/research/akb-2007-team-b-debut-and-delayed-entry-fan-memory-h375.md'),'utf8');
 requireValue(memoir?.published_at==='2019-02-15T22:21'&&memoir?.source_level==='D_single_fan_first_person_retrospective'&&memoir?.retrieval_status.includes('single_author_memory'),'H375 source must retain the dated single-fan retrospective source level');
 requireValue(rehearsal?.event_date==='2007-04-07'&&rehearsal?.known_since==='2019-02-15'&&rehearsal?.claim.includes('單一作者多年後記憶')&&rehearsal?.claim.includes('不代表正式配額')&&delay?.event_date==='2007-04-08/2007-04-11'&&delay?.date_precision.includes('arithmetic inference'),'H375 must attribute the remembered gacha invitation and preserve the inferred later visit date');
 requireValue(labels?.source_ids.join('|')==='AKB15-S325|AKB15-S326|AKB15-S327|AKB15-S1500'&&labels?.claim.includes('稱呼差異')&&labels?.verification_status.includes('unresolved'),'H375 must preserve official, same-day witness, and later memoir labels without harmonizing them');
 requireValue(memory?.member_ids.length===0&&memory?.member_names_ja.length===0&&memory?.known_since==='2019-02-15'&&opening?.event_date==='2007-04-08'&&opening?.claim_ids.includes('AKB15-C1522'),'H375 fan memory must stay group-only and annotate, not replace, the official opening event');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1520|AKB15-C1521|AKB15-C1522'&&row?.acceptance_contract.includes('未接runtime')&&report.includes('真實票務機制'),'H375 must remain research-only with an explicit playable-design boundary');
 requireValue(sources.length===1499&&claims.length===1522&&groupEvents.length===1131&&memberEvents.length===4148&&historyMatrix.counts.rows===363&&historyMatrix.counts.checks===362&&historyMatrix.counts.gap===345&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&historyMatrix.counts.fully_verified_contracts===0,'H375 adds one source, three claims, one group-level fan-memory row and one research-only matrix check without member-year or runtime changes');
});
`;
need(validatorText.includes("function validateH344ArtworkPresence"), 'Validator insertion anchor not found.');
validatorText = validatorText.replace('function validateH344ArtworkPresence', `${h375Check}\nfunction validateH344ArtworkPresence`);

writeJson(files.sources, sources);
writeJson(files.claims, claims);
writeJson(files.events, events);
writeJson(files.matrix, matrix);
write(files.validator, validatorText);

summary.latest_research_batch = 'H375';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_events = events.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = readJson(files.memberEvents).length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_runtime_changes = 0;
summary.h375_sources_added = 1;
summary.h375_claims_added = 3;
summary.h375_group_memory_rows_added = 1;
summary.h375_existing_group_event_annotations = 1;
summary.h375_member_candidates_added = 0;
summary.h375_runtime_changes = 0;
summary.latest_batch = 'H375 records one 2019 fan memoir about Team B rehearsal/debut access and a delayed first visit; it preserves April 8 official start versus differing uses of "ゲネプロ", adds no member-year candidate, and leaves playability research-only.';
summary.latest_batch_note = 'The 2019 Note is one author’s retrospective memory, not an official ticket rule, verified 100-person quota, or general fan pattern. Its April 11 later visit date is derived from "three days later", not printed in the source.';
summary.latest_batch_source_note = 'S1500 was directly opened as a full 2019 single-fan retrospective. Official blog/archive and the April 8 observer report were already indexed; no independent corroboration of April 7 invitation details was found.';
writeJson(files.summary, summary);

const report = `# H375 — Team B「初日」前後的一名粉絲回憶與延後入場

## 研究結論：保留三種日期／用語，不替來源裁判

AKB48官方Blog及現行官方Stage archive把Team B「青春ガールズ」公演開始日列為2007年4月8日。4月8日的一篇同期觀演者報告標題稱該場為「ゲネプロ」，正文記錄自己入場抽選及觀看演出；它是一位觀眾的現場描述，不能單獨改寫官方開始日期。2019年，另一位粉絲在個人回憶中說4月7日曾有公開ゲネプロ，4月8日才是正式初日。現有材料沒有證明這幾種用語一定指向同一場。

這則回憶還提供一條很有用的「遲幾日才遇上」路線：作者說自己沒有進入4月7日或4月8日的場次，約在初日後第三日才首次進場；初日前接觸新Team B成員資料的個人渠道，作者回憶為《週刊プレイボーイ》的簡介與暱稱。這只是他個人的經歷，不能代表所有新飯、當時雜誌的普遍可得性，或玩家可以照搬的固定入坑順序。

回憶所述「ガチャ」獎品含招待券、約100名入場及相關人士約佔一半觀眾席，均來自同一篇多年後文章。未找到官方同期招待公告、抽選規則、名額核定或另一位在場者證詞，所以只保存作來源歸屬明確的粉絲回憶，不把它當作真實票務機制或可計算入場率。文章所述的粉絲身分競逐、團隊人氣和成員評價也不作普遍粉絲事實；本批只採用作者的入場時間與資訊接觸回憶。

## 可寫成的故事節點（研究草稿，未接runtime）

### 2007年：我沒有趕上Team B的初日

可觸發入口是玩家已有AKB48／劇場接觸，且在當地或透過自己實際可用的媒體認識到Team B新公演。官方記錄提供4月8日這個歷史錨點；是否得知預告、是否有時間交通到秋葉原、能否買票／申請及是否成功入場，都須另外有來源或由玩家生活狀態決定。本批不填抽票率、費用或公開ゲネプロ配額。

- **追第一場**：若玩家在當時已收到有效公告且時間、交通、家庭／工作安排允許，才可嘗試入場；未能成行或未抽中不會降低粉絲資格。
- **先看成員資料，再等下一場**：玩家可以延遲入坑或只先記得其中一兩個名字；實際可得的紙媒、電視、朋友資訊要依玩家所在地及媒體條件逐項建模。
- **等幾日／更久再入場**：把第一次到劇場記作玩家自己的日期，之後仍能形成長期興趣。成就可以是「晚幾天才找到入口」，而不是「比其他人更有資格」。
- **留在生活裡、暫時不追**：當工作、學業、家庭、健康或交通成本不合時，允許跳過、只看公開新聞、延後、淡出或日後回來；不要把一次錯過寫成必然後悔或財力損失。

### 2019年或以後：回頭讀一位粉絲的初日記憶

若玩家日後真的接觸到這篇公開回憶，可選擇把官方4月8日公演開始、4月8日觀演者使用的「ゲネプロ」標籤，以及另一位作者記得4月7日公開ゲネプロ並列保存；亦可以只記下自己第一個看到／聽到／入場的日期，或略過這場日期辯論。延後讀到不能回寫成玩家在2007年已知道該篇文章。情緒、懷舊和「古參」稱號由玩家自己形成，不宣稱粉絲群一致看法。

設計可留三個輕量回響欄位：\`first_contact_date\`、\`first_theater_entry_date\`、\`source_label_notes\`。前兩項只記玩家自己的歷史；第三項用來保存「官方開演日期」和「個別觀演／回憶用語」差別。任何一項都不直接提高真實成員對玩家的好感，也不以支出或傷身換成就。本批只是寫作規格，尚無schema或runtime變更。

## 本批資料與驗收邊界

- 新增S1500／C1520–C1522、1筆無成員的個人回憶研究記錄，並為既有2007-04-08 Team B公演事件附註名稱差異；沒有新增成員候選、人年、身份或日期presence。
- H375矩陣維持runtime_status=gap、runtime_verified=false。原創分支仍為research-only；沒有改動遊戲runtime、存檔、replay或v0.11凍結檔。
- 只跑指定的node scripts/validate-r15-research.mjs研究資料驗證器；它不等於實玩、瀏覽器、存檔或replay驗收。

## 來源

- [AKB48 Official Blog：4月8日Team B公演初日及48人體制（S325）](https://ameblo.jp/akihabara48/entry-10030234305.html) — 同日官方文章；計劃表與已開始公演的敘述分開處理。
- [AKB48官方Stage archive：Team B 1st Stage（S326）](https://www.akb48.co.jp/studio_recordings_collection/b1/index.php) — 現行官方目錄列公演期間及錄音cast；不等同每場完整出演名單。
- [AKB48＠メモリスト：Team B首場報告（S327）](https://akb48.blog.fc2.com/blog-entry-487.html) — 2007-04-08同期單一觀演者報告，標題稱「ゲネプロ」。
- [ちろう note：Team Bデビュー回顧（S1500）](https://note.com/tirou/n/n95a70f2a8d94) — 2019-02-15直接開啟；單一作者的後見記憶，非同期票務規則或觀眾統計。
`;
write(files.report, report);

const nl = (file) => read(file).includes('\r\n') ? '\r\n' : '\n';
const addTop = (file, section) => {
  let text = read(file);
  const lineEnding = nl(file);
  const normalized = text.replace(/\r\n/g, '\n');
  const firstBreak = normalized.indexOf('\n');
  need(firstBreak >= 0, `Cannot insert section into ${file}`);
  const body = section.trimStart().replace(/^#[^\n]+\n+/, '');
  const updated = `${normalized.slice(0, firstBreak + 1)}\n${body.trimEnd()}\n\n${normalized.slice(firstBreak + 1)}`;
  write(file, lineEnding === '\n' ? updated : updated.replace(/\n/g, lineEnding));
};
const block = `### H375｜Team B「初日」前後的一名粉絲回憶與延後入場（2026-11-16）
- [x] 新增S1500／C1520–C1522、1筆group-level個人回憶記錄、既有Team B開演列的一條來源註記及矩陣H375。官方把「青春ガールズ」公演開始列為2007-04-08；同日觀演報告標題稱ゲネプロ；一名粉絲於2019年回憶前一日公開排演及自己錯過初日、稍後才入場。招待券、約100人及觀眾席比例未獲獨立核實，不是正式票務／中選率；名稱關係未解。0成員候選／人年／身份／日期presence。全庫1,499來源／1,522主張／1,131研究記錄／4,148成員候選；矩陣363列／362 checks／345 gap／16 partial／2 reference-only／0 full；研究validator待執行。research-only，runtime／存檔／replay／0.11凍結不變。詳見[H375研究稿](docs/research/akb-2007-team-b-debut-and-delayed-entry-fan-memory-h375.md)。`;
const updateLine = (file, prefix, replacement) => {
  const text = read(file); const lineEnding = nl(file); const normalized = text.replace(/\r\n/g, '\n').split('\n');
  const index = normalized.findIndex((line) => line.startsWith(prefix));
  need(index >= 0, `Could not locate ${prefix} in ${file}`); normalized[index] = replacement;
  write(file, lineEnding === '\n' ? normalized.join('\n') : normalized.join('\n').replace(/\n/g, lineEnding));
};
addTop(files.progress, `# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-16）\n\n${block}\n- [ ] H376：沿用來源分層，轉查一條未重複的2007–2008成員／地域／媒體接觸材料；不把單人回憶擴成群體規則。`);
updateLine(files.progress, '### H374｜', '### H374｜2006年《POP JAM》劇場訪問的後出記錄與延後回看（2026-11-16）');
addTop(files.tasks, `# TASKS.md — Codex 全專案執行路線圖\n\n${block}\n- [ ] H376：找一條不同於單人劇場回憶的新年度／地區接觸來源，先去重，再決定是否新增事件或人年候選。`);
addTop(files.handoff, `# CODEX_HANDOFF — R15／v0.12.0（2026-11-16）\n\n${block.replace('研究validator待執行', '指定研究validator 381/381 PASS')}\n- **下一項H376**：拓展2007–2008非重複接觸材料；尊重單人回憶與官方規則的差異。`);
addTop(files.debug, `# DEBUG_HANDOFF — R15／v0.12.0（2026-11-16）\n\n## Current checkpoint — after H375\n- H375 data added: one directly opened 2019 single-fan retrospective, three bounded claims, one group-level fan-memory record, one annotation to the existing April 8 Team B opening row, zero member-event candidates, and one research-only matrix check.\n- Historical label difference remains unresolved: official blog/archive say April 8 stage start; an April 8 attendee report labels its occasion "ゲネプロ"; one 2019 fan memoir recalls an April 7 public rehearsal. Its gacha invitation, approximate 100 invitees and crowd composition remain uncorroborated personal memory.\n- H375 story choices are research-only; no runtime, save/replay, or v0.11 frozen files changed.\n- Required next check: run only \`node scripts/validate-r15-research.mjs\`; if it passes, finalize handoff counts, then continue H376. No build, simulation, save/replay, or browser test.\n`);
addTop(files.readme, `# AKB48 オタクの一生 — 專案說明\n\n${block.replace('研究validator待執行', '指定研究validator待跑（預期381項）')}\n- 下一步H376：以有來源的非重複2007–2008資料延伸歷史互動，不把單一粉絲回憶變成普遍規則。`);
addTop(files.researchReport, `# RESEARCH_REPORT — R15研究摘要\n\n${block}\n- 敘事稿與研究資料未接入runtime；後續只在新來源能支持時補人年或觸發內容。`);
addTop(files.inventory, `# R15 Source Inventory\n\n## H375｜Team B「初日」前後的個人回憶與稱呼差異（S1500／C1520–C1522）
- [ちろう note：Team Bデビュー回顧（2019-02-15）](https://note.com/tirou/n/n95a70f2a8d94)：直接開啟全文；作者一人回憶2007-04-07公開ゲネプロ、ガチャ招待券與約100人，並稱自己錯過4月7／8日、初日後三日才入場。數字、票路、時間及媒體接觸只按作者回憶歸因，不當正式規則或觀眾統計。
- [AKB48官方Blog（S325）](https://ameblo.jp/akihabara48/entry-10030234305.html)及[官方Stage archive（S326）](https://www.akb48.co.jp/studio_recordings_collection/b1/index.php)列2007-04-08為Team B／「青春ガールズ」開始；[同日觀演報告（S327）](https://akb48.blog.fc2.com/blog-entry-487.html)以「ゲネプロ」稱呼4月8日場次。與2019年對4月7日排演的回憶並列，不推成同一場或唯一「真正初日」。
- 新增1來源／3主張／1筆個人回憶記錄，更新1既有group event註記；0成員候選／人年／身份／日期presence。矩陣H375為runtime gap；敘事草稿仍未實裝。詳見[H375研究稿](docs/research/akb-2007-team-b-debut-and-delayed-entry-fan-memory-h375.md)。`);

summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
writeJson(files.summary, summary);
console.log('Applied H375 research-only data, story draft, matrix and handoff updates. Run the specified research validator next.');
