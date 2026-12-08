import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const files = {
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  summary: 'output/r15-summary.json', readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md',
  inventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md', qa: 'docs/qa/history-interactions.md',
};
const backupDir = 'output/r15/backups/H508-2026-11-18-prefinalize';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const path of Object.values(files)) {
    const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}
const coverage = json(files.coverage);
const summary = json(files.summary);
const validation = json('output/r15/research-validation.json');
must(summary.latest_research_batch === 'H508' && validation.passed === 515 && validation.failed === 0, 'H508 research validator must pass 515/515 before finalizing current-status documents.');
must(coverage.counts.source_member_event_candidate_rows === 5403 && coverage.counts.member_years_meeting_assigned_topic_target === 695 && coverage.counts.member_years_below_assigned_topic_target === 603, 'H508 indexes must remain synchronized with the validated member-year ledger.');

const checkpointZh = `## H508｜劇場觀眾安全公告與售票數調整（研究驗收515/515 PASS）\n\n- 新增1份官方2006年5月劇場安全／票務公告、1項主張、1個匿名group-only事件及1項矩陣缺口；公告刊登日只確認到月份。\n- 公告把不同時期票務數字分開：曾由按購票先後改為抽選；其後座席調整時售票數300改275，另稱入場者數改為240；本次匿名觀眾碰撞後再暫定售票數250。240不是本次事故場次的獨立點算數；上限生效日及結束日unknown。\n- 公告稱一名女性觀眾不適、由工作人員陪同到醫院，檢查無大礙；沒有公布姓名、長期後果或獨立事故調查。敘事只呈現匿名安全與票務政策，不作事故奇觀或歸責。\n- 全索引2070來源／2183主張／1554群體事件／5403成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期presence；矩陣495列／494 checks／477 gaps。[H508研究稿](docs/research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md)屬research-only，runtime／存檔／replay／凍結v0.11未改。\n- 僅執行node scripts/validate-r15-research.mjs：515/515 PASS、0 FAIL；只驗研究資料及凍結版本完整性，未做build／game／browser tests。\n\n`;
const checkpointEn = `## Latest research checkpoint — H508 (validator 515/515 PASS)\n\nH508 directly opens an official May 2006 AKB48 blog safety and ticketing notice; the exact posting day remains unknown. The post separates several policy figures: entry changed from purchase-order to lottery; a prior seating change reduced tickets from 300 to 275 and separately stated 240 entries; after an anonymous audience collision, the provisional ticket-sales limit was reduced to 250. The 240 figure is not an independently audited count for the incident show; effective dates and the cap end date are unknown. The official post says an unnamed woman felt unwell and staff accompanied her to hospital; it reports no serious issue after examination but supplies no identity, long-term outcome, or independent investigation. One group-only event and one matrix gap; no member, member-year, or date-presence rows. Runtime/save/replay/frozen v0.11 unchanged; validator 515/515 PASS, not gameplay. See [H508 report](docs/research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md).\n\n`;
const inventorySection = `## H508新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2072 | AKB48 Official Blog，〈本日〉及官方2006年5月月檔 | https://ameblo.jp/akihabara48/entry-10012769645.html | A；直接開啟的同期官方安全／售票公告。正文刊登日只標示「本日」，月份由官方月檔定位。記錄匿名觀眾事故及數次票務政策；300、275、240、250各有不同用途，不把240推成事故場實際出席數。 |\n\n`;
const summaryZh = `# H508研究摘要｜劇場觀眾安全與售票政策變更\n\n官方2006年5月網誌記錄一名未具名觀眾在公演期間碰撞後不適，並由工作人員陪同就醫；公告稱檢查無大礙，沒有交代姓名、長期結果或獨立調查。售票史須分開處理：按購票先後改抽選；椅席調整時售票數300改275，另述入場數240；事故後暫定售票數250。240並非事故場次的獨立點算出席數，刊登精確日、政策生效日與上限結束日均unknown。新增1來源、1主張、1個group-only事件及1矩陣缺口；0成員、人年與日期presence新增。索引2070來源／2183主張／1554群體事件／5403成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣495列／494 checks／477 gaps。研究驗收515/515 PASS，research-only，未接runtime。詳見[H508](docs/research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md)。\n\n`;
const prependOnce = (path, text, marker) => { const current = read(path); if (!current.includes(marker)) write(path, text + current); };
prependOnce(files.readme, checkpointEn, 'Latest research checkpoint — H508');
prependOnce(files.progress, checkpointZh, '## H508｜');
prependOnce(files.tasks, checkpointZh, '## H508｜');
prependOnce(files.codexHandoff, checkpointEn, 'Latest checkpoint — H508');
prependOnce(files.debugHandoff, checkpointEn, 'Latest checkpoint — H508');
prependOnce(files.inventory, inventorySection, '## H508新增來源');
prependOnce(files.researchReport, summaryZh, '# H508研究摘要');

let qa = read(files.qa);
must(qa.includes('494列／493項檢查／476項研究缺口') && qa.includes('H487–H507增補'), 'QA matrix baseline text changed unexpectedly.');
qa = qa.replace('494列／493項檢查／476項研究缺口', '495列／494項檢查／477項研究缺口');
qa = qa.replace('H487–H507增補', 'H487–H508增補');
const oldTail = '[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)、[H506拍攝完成及劇場招待券規則](../research/akb-2006-densha-otoko-shoot-followup-h506.md)、[H507拍攝日前130人報告及成員幕後工作](../research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md)均屬研究／創作草案；尚無runtime';
must(qa.includes(oldTail), 'QA matrix H21 reference tail changed unexpectedly.');
qa = qa.replace(oldTail, '[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)、[H506拍攝完成及劇場招待券規則](../research/akb-2006-densha-otoko-shoot-followup-h506.md)、[H507拍攝日前130人報告及成員幕後工作](../research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md)、[H508匿名觀眾事故與劇場售票政策](../research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md)均屬研究／創作草案；尚無runtime');
write(files.qa, qa);

summary.h508_validated = true; summary.h508_validation_passed = validation.passed; summary.h508_validation_failed = validation.failed; summary.h508_validation_scope = validation.scope;
summary.member_year_coverage ??= {};
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  unique_member_identity_records: coverage.counts.unique_member_identity_records,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_completed_member_topics: 0,
  latest_batch_member_names: [],
  latest_batch_member_year_pairs: [],
  latest_batch_member_years_added: 0,
  latest_batch_scheduled_only_member_candidates: 0,
});
put(files.summary, summary);
console.log(JSON.stringify({ batch: 'H508', validator: `${validation.passed}/${validation.passed + validation.failed}`, docsUpdated: Object.keys(files), matrix: { rows: 495, checks: 494, gaps: 477 }, backup: backupDir }, null, 2));
