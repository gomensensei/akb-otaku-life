import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const files = {
  summary: 'output/r15-summary.json',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md',
  inventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  qa: 'docs/qa/history-interactions.md',
};
const backupDir = 'output/r15/backups/H509-2026-11-18-prefinalize';
if (!existsSync(resolve(root, backupDir))) mkdirSync(resolve(root, backupDir), { recursive: true });
for (const path of Object.values(files)) {
  const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const summary = json(files.summary);
const validation = json('output/r15/research-validation.json');
const coverage = json('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = json('config/qa/history-interaction-matrix.json');
must(summary.latest_research_batch === 'H509' && validation.passed === 516 && validation.failed === 0, 'H509 must pass the 516-check research validator before finalizing current-status documents.');
must(summary.sources === 2071 && summary.claims === 2185 && summary.group_event_research_rows === 1555 && summary.member_event_candidates === 5403, 'H509 corpus counters changed unexpectedly.');
must(coverage.counts.known_verified_member_year_records === 1298 && coverage.counts.verified_member_year_denominator === null && coverage.counts.member_years_meeting_assigned_topic_target === 695 && coverage.counts.member_years_below_assigned_topic_target === 603, 'H509 member-year ledger changed unexpectedly.');
must(matrix.counts.rows === 496 && matrix.counts.checks === 495 && matrix.counts.gap === 478 && matrix.counts.runtime_verified_contracts === 0, 'H509 history matrix counts changed unexpectedly.');

const checkpointZh = `## H509｜Team K劇場CAFE／SHOP突襲與一位粉絲錯過通知（研究驗收516/516 PASS）

- 官方現行Chronicle確認2006-06-10有Team K部分成員在劇場CAFE／SHOP工作並驚喜粉絲；年表沒有提供成員名單、時長、名額、總人數或通知方式。同期一位粉絲日記作者自述人在附近喫茶店、沒留意電郵、事後感到錯過；文章所述約17:50、成員分工及約20人在場均是作者標明的轉述，不是官方或目擊點算。
- 新增1份同期粉絲日記、2項分層主張、1個group-only群體事件及1項矩陣缺口；0成員候選／身份／人年／日期presence新增。虛構路線容許趕回、留在原處、錯過後聽聞或完全未觸發，不保證入場／接觸成員，也不因錯過扣粉絲度。
- 索引2071來源／2185主張／1555群體事件／5403成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣496列／495 checks／478 gaps。見[H509研究稿](docs/research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md)。
- 僅執行指定研究驗收器 node scripts/validate-r15-research.mjs：516/516 PASS、0 FAIL；研究索引與凍結版本完整性驗收，不是模擬或瀏覽器實玩。runtime／存檔／replay／凍結v0.11未改，完整故事實玩驗收仍為0。

`;
const checkpointEn = `## Latest research checkpoint — H509 (validator 516/516 PASS)

H509 reopens the current official AKB48 Chronicle: on June 10, 2006, some Team K members staffed the theater CAFE/SHOP and surprised fans. The official retrospective names no members and supplies no duration, capacity, attendance, access terms, or notice route. One same-day fan diary directly records its author being at a nearby coffee shop, missing an email, and later regretting it. The diary’s reported 17:50 timing, member roles, and roughly 20 café visitors are explicitly hearsay, not an official lineup or audited count. Added one fan source, two layered claims, one group-only event, and one matrix gap; no member/year/date-presence rows. Fictional routes include trying to return, staying put, learning later, or never triggering, without guaranteed access or a fan-status penalty. Totals: 2,071 sources / 2,185 claims / 1,555 group events / 5,403 member candidates; 421 identities / 1,298 known source-backed member-years (complete denominator unknown) / 3,612 date facts; matrix 496 rows / 495 checks / 478 gaps. Research-only; runtime/save/replay/frozen v0.11 unchanged; playable story acceptance remains zero. See [H509 report](docs/research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md).

`;
const inventorySection = `## H509新增／重開來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S308（重開） | AKB48官方Chronicle現行入口，2006年6月年表 | https://www.akb48.co.jp/about/chronicle/ | A；直接重開的現行官方回顧確認2006-06-10 Team K部分成員在CAFE／SHOP工作並驚喜粉絲。保留舊年度專頁路徑及先前503紀錄；不推個別成員、時段、名額或出席數。 |
| AKB15-S2073 | AKB48＠メモリスト：Team K公演前的劇場CAFE／SHOP同日粉絲日記 | https://akb48.blog.fc2.com/blog-entry-156.html | B；2006-06-10 23:39同期日記。作者本人附近位置、未留意電郵及失落反應是第一人稱；約17:50、成員分工與約20位咖啡店訪客由作者明言是後來聽聞。只存摘要，不保留粉絲身份或長文。 |

`;
const reportSummary = `# H509研究摘要｜Team K劇場CAFE／SHOP驚喜與一位粉絲錯過通知

AKB48現行官方Chronicle的2006年6月10日條目稱Team K部分成員曾於劇場CAFE／SHOP擔任工作並驚喜粉絲；沒有具名名單、持續時間、人數、入場規則或通知渠道。同期一位粉絲作者自述人在附近喫茶店、未留意電郵，後來感到錯過；該文的約17:50時間、成員分工與約20位訪客為作者明言的轉述。不能將之升格成官方名單、完整人流或其他粉絲共同經驗。新增1來源／2主張／1群體事件／1研究缺口；0成員、人年與日期presence新增。索引2071來源／2185主張／1555群體事件／5403成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣496列／495 checks／478 gaps。研究驗收516/516 PASS；research-only，未接入runtime、存檔、replay或UI。詳見[H509研究稿](docs/research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md)。

`;
const prependOnce = (path, text, marker) => { const current = read(path); if (!current.includes(marker)) write(path, text + current); };
prependOnce(files.readme, checkpointEn, 'Latest research checkpoint — H509');
prependOnce(files.progress, checkpointZh, '## H509｜');
prependOnce(files.tasks, checkpointZh, '## H509｜');
prependOnce(files.codexHandoff, checkpointEn, 'Latest research checkpoint — H509');
prependOnce(files.debugHandoff, checkpointEn, 'Latest research checkpoint — H509');
prependOnce(files.inventory, inventorySection, '## H509新增／重開來源');
prependOnce(files.researchReport, reportSummary, '# H509研究摘要');

let qa = read(files.qa);
must(qa.includes('495列／494項檢查／477項研究缺口') && qa.includes('H487–H508增補'), 'QA matrix baseline changed unexpectedly.');
qa = qa.replace('495列／494項檢查／477項研究缺口', '496列／495項檢查／478項研究缺口');
qa = qa.replace('H487–H508增補', 'H487–H509增補');
const oldTail = '[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)、[H506拍攝完成及劇場招待券規則](../research/akb-2006-densha-otoko-shoot-followup-h506.md)、[H507拍攝日前130人報告及成員幕後工作](../research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md)、[H508匿名觀眾事故與劇場售票政策](../research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md)均屬研究／創作草案；尚無runtime';
must(qa.includes(oldTail), 'QA matrix H21 reference tail changed unexpectedly.');
qa = qa.replace(oldTail, '[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)、[H506拍攝完成及劇場招待券規則](../research/akb-2006-densha-otoko-shoot-followup-h506.md)、[H507拍攝日前130人報告及成員幕後工作](../research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md)、[H508匿名觀眾事故與劇場售票政策](../research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md)、[H509 Team K CAFE／SHOP驚喜與錯過通知](../research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md)均屬研究／創作草案；尚無runtime');
write(files.qa, qa);

summary.h509_validated = true;
summary.h509_validation_passed = validation.passed;
summary.h509_validation_failed = validation.failed;
summary.h509_validation_scope = validation.scope;
summary.member_year_coverage ??= {};
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  unique_member_identity_records: coverage.counts.unique_member_identity_records,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 2,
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
console.log(JSON.stringify({ batch: 'H509', validator: `${validation.passed}/${validation.passed + validation.failed}`, docsUpdated: Object.keys(files), matrix: { rows: 496, checks: 495, gaps: 478 }, backup: backupDir }, null, 2));
