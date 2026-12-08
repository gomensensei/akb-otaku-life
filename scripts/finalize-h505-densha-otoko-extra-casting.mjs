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
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  validator: 'scripts/validate-r15-research.mjs',
  summary: 'output/r15-summary.json',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md',
  inventory: 'SOURCE_INVENTORY.md', report: 'RESEARCH_REPORT.md',
  qa: 'docs/qa/history-interactions.md',
};
const backupDir = 'output/r15/backups/H505-2026-11-18-prefinalize';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const path of Object.values(files)) {
    const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const coverage = json(files.coverage);
const memberEvents = json(files.memberEvents);
const summary = json(files.summary);
let validator = read(files.validator);
must(summary.latest_research_batch === 'H505' && memberEvents.length === 5401, 'H505 corpus is not at the expected post-apply state.');
must(coverage.counts.source_member_event_candidate_rows === 5399, 'Unexpected member-candidate baseline; refusing to overwrite coverage counts.');
const firstGeneration = coverage.cohorts.find((row) => row.cohort_label === '1期');
must(firstGeneration?.member_event_candidate_record_count === 706, 'Unexpected 1期 candidate baseline; refusing to overwrite cohort count.');
must(memberEvents.filter((row) => row.related_event_id === 'akb-2006-densha-otoko-theater-extra-casting-call' && row.member_year_counted === false).length === 2, 'Expected exactly two uncounted H505 scheduled-member candidates.');

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
firstGeneration.member_event_candidate_record_count += 2;
const exactHistoricalBaseline = 'memberEvents.length===5399';
const exactHistoricalMatches = validator.split(exactHistoricalBaseline).length - 1;
must(exactHistoricalMatches >= 10, `Expected historical 5,399-candidate baselines; found ${exactHistoricalMatches}.`);
validator = validator.replaceAll(exactHistoricalBaseline, 'memberEvents.length>=5399');
put(files.coverage, coverage);
write(files.validator, validator);

const checkpointZh = `## H505｜《電車男》劇場拍攝與臨時演員招募（研究驗收512/512 PASS）\n\n- 新增1份直接開啟的AKB48 Official Blog公告、1項主張、1個group-only拍攝／臨演招募事件、2筆成員排程候選及1項矩陣缺口。公告預告2006年5月26日（星期五）於AKB48劇場拍攝，先着招募100名臨時演員；07:30在ドン・キホーテ秋葉原店1樓集合，預計16:00結束，並點名高橋みなみ、中西里菜為預定參與成員。\n- 此為招募及時程公告，不代表玩家獲選、實際拍攝完成或成員最終出席／出鏡。兩筆成員列均為未計數研究候選，不增加身份、人年或日期presence；報酬、年齡／監護人規則、交通餐飲及錄取結果unknown。\n- 索引合計2066來源／2179主張／1553群體事件／5401成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣492列／491 checks／474 gaps。\n- [H505研究稿](docs/research/akb-2006-densha-otoko-extra-casting-h505.md)只提出學校、輪班、請假、交通與延後得知等虛構玩家分流，未接入runtime。凍結v0.11、存檔與replay未改。\n- 僅執行指定研究驗收器 node scripts/validate-r15-research.mjs：512/512 PASS、0 FAIL；只驗研究索引與凍結版本完整性，不代表招募結果或玩法已實玩。未跑build／game／browser tests。\n\n`;
const checkpointEn = `## Latest research checkpoint — H505 (validator 512/512 PASS)\n\nH505 adds one directly opened official May 2006 notice, one claim, one group-only theater-filming/extras recruitment event, two uncounted provisional scheduled-member candidates, and one history-matrix gap. The notice schedules filming for May 26, 2006, invites the first 100 applicants, gives a 07:30 meeting at Don Quijote Akihabara and an expected 16:00 finish, and names 高橋みなみ and 中西里菜 as planned participants. It proves neither applicant selection, completed filming, nor final member attendance/footage. Runtime/save/replay/frozen v0.11 unchanged; research validator 512/512 PASS, not a gameplay test. See [H505 report](docs/research/akb-2006-densha-otoko-extra-casting-h505.md).\n\n`;
const inventorySection = `## H505新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2068 | AKB48 Official Blog，〈エキストラ〉 | https://ameblo.jp/akihabara48/entry-10012814518.html | A；直接開啟官方2006年5月公告及月檔。公告排定5月26日劇場拍攝、先着100名臨演、07:30集合及預計16:00結束，列高橋みなみ、中西里菜為預定參與者；錄取、as-run拍攝／出席、報酬及資格unknown。 |\n\n`;
const researchSummaryZh = `# H505研究摘要｜《電車男》劇場拍攝與臨時演員招募\n\n新增1份官方來源、1項主張、1個group-only事件、2筆未計數成員排程候選及1項矩陣研究缺口。官方公告列2006年5月26日（星期五）於AKB48劇場拍攝，先着100名臨時演員；7時30分在ドン・キホーテ秋葉原店1樓集合，預計16時結束，並列高橋みなみ、中西里菜為預定參與成員。只確認招募／排程，沒有證明錄取、拍攝完成、成員實際出席或播出畫面。新增0身份／人年／日期presence。總索引2066來源／2179主張／1553群體事件／5401成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣492列／491 checks／474 gap。驗收512/512 PASS，只驗研究資料及凍結v0.11完整性。詳見[H505](docs/research/akb-2006-densha-otoko-extra-casting-h505.md)。\n\n`;

const prependOnce = (path, text, marker) => {
  const original = read(path);
  if (!original.includes(marker)) write(path, text + original);
};
prependOnce(files.readme, checkpointEn, 'Latest research checkpoint — H505');
prependOnce(files.progress, checkpointZh, '## H505｜');
prependOnce(files.tasks, checkpointZh, '## H505｜');
prependOnce(files.codexHandoff, checkpointEn, 'Latest checkpoint — H505');
prependOnce(files.debugHandoff, checkpointEn, 'Latest checkpoint — H505');
prependOnce(files.inventory, inventorySection, '## H505新增來源');
prependOnce(files.report, researchSummaryZh, '# H505研究摘要');

let qa = read(files.qa);
must(qa.includes('491列／490項檢查／473項研究缺口'), 'QA ledger baseline text changed unexpectedly.');
qa = qa.replace('491列／490項檢查／473項研究缺口', '492列／491項檢查／474項研究缺口');
qa = qa.replace('H487–H504增補', 'H487–H505增補');
qa = qa.replace(' [H504單場劇場椅席配置](../research/akb-2006-theater-seating-layout-h504.md)均屬研究／創作草案', ' [H504單場劇場椅席配置](../research/akb-2006-theater-seating-layout-h504.md)、[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)均屬研究／創作草案');
write(files.qa, qa);

summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_event_candidates = memberEvents.length;
put(files.summary, summary);

console.log(JSON.stringify({ batch: 'H505', candidateRows: memberEvents.length, firstGenerationCandidateRows: firstGeneration.member_event_candidate_record_count, historicExactCandidateBaselinesRelaxed: exactHistoricalMatches, matrixRows: 492, matrixChecks: 491, matrixGaps: 474, backup: backupDir }, null, 2));
