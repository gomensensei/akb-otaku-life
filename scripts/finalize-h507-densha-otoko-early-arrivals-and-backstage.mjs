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
const backupDir = 'output/r15/backups/H507-2026-11-18-prefinalize';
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
must(summary.latest_research_batch === 'H507' && validation.passed === 514 && validation.failed === 0, 'H507 research validator must pass 514/514 before finalizing current-status documents.');
must(coverage.counts.source_member_event_candidate_rows === 5403 && coverage.counts.member_years_meeting_assigned_topic_target === 695 && coverage.counts.member_years_below_assigned_topic_target === 603, 'H507 shared member-year indexes must be synchronized before documentation.');

const checkpointZh = `## H507｜《電車男》130人早到報告與劇場幕後工作（研究驗收514/514 PASS）\n\n- 新增2份直接開啟的官方5月網誌、2項主張、更新同一拍攝群體事件、2筆已計數成員年度題材及1項矩陣缺口。〈これから〉稱拍攝即將開始，兩名未具名成員感到放鬆，並報告「130人」早到；〈待ちが〉稱劇場已等候拍攝但文章發出時尚未開拍。\n- 130是官方所報早到人數，不代表130名已錄取臨演；H505的募集公告寫先着100名，H506報告拍攝完成但沒有數人。來源沒有解釋差額，索引保留100與130兩種口徑，不推定誰入場或拍攝。\n- 〈待ちが〉官方相片說明指出篠田麻里子閱讀粉絲來信、高橋みなみ準備劇場公演門票。兩個是拍攝等待期間公開工作，不是電影角色／演出證據。各加同一幕後工作topic：篠田麻里子2006年年度題材8→9，高橋みなみ7→8，達到非強制參考目標；1.5期仍在統一成員軸，未新增身份、人年或精確日期presence。\n- 全索引2069來源／2182主張／1553群體事件／5403成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期presence；矩陣494列／493 checks／476 gaps。[H507研究稿](docs/research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md)屬research-only，runtime／存檔／replay／凍結v0.11未改。\n- 僅執行node scripts/validate-r15-research.mjs：514/514 PASS、0 FAIL；只驗研究資料及凍結版本完整性，未做build／game／browser tests。\n\n`;
const checkpointEn = `## Latest research checkpoint — H507 (validator 514/514 PASS)\n\nH507 directly opens two official May 2006 blog posts about the Densha Otoko theater shoot. One says the shoot was about to begin, two unnamed members were relaxed, and 130 people came early. A separate post says filming had not started yet at its posting moment; official photo captions identify 篠田麻里子 reading fan letters and 高橋みなみ preparing theater performance tickets during the wait. The reported 130 arrivals are not reconciled to H505’s first-100 extra recruitment; H506 confirms completion but gives no headcount. Do not infer 130 selected extras or a film cast. The two sourced backstage tasks form one shared month-level topic for each existing 1.5期/1期 member-year: 篠田 8→9 and 高橋 7→8. Known member-year records remain 1,298 with full denominator unknown; no exact member date-presence facts were added. Runtime/save/replay/frozen v0.11 unchanged; validator 514/514 PASS, not gameplay. See [H507 report](docs/research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md).\n\n`;
const inventorySection = `## H507新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2070 | AKB48 Official Blog，〈これから〉 | https://ameblo.jp/akihabara48/entry-10012878726.html | A；官方2006年5月拍攝日前報告稱《電車男》特別劇即將拍攝、兩名未具名成員放鬆，並稱早上有130人到場。這不是130名獲選臨演的證明；與先着100名公告差額unknown，正文無精確日期。 |\n| AKB15-S2071 | AKB48 Official Blog，〈待ちが〉 | https://ameblo.jp/akihabara48/entry-10012880983.html | A；官方2006年5月等待拍攝的團體網誌稱發文時尚未開拍，照片說明點名篠田麻里子閱讀粉絲來信及高橋みなみ準備劇場公演門票。只記公開幕後工作，不作電影cast／角色／台詞推論；正文無精確日期。 |\n\n`;
const summaryZh = `# H507研究摘要｜《電車男》拍攝前早到人數與成員劇場工作\n\n新增2來源、2主張、2筆已計數成員公開工作候選、更新既有群體拍攝事件及1項矩陣研究缺口。官方5月文章報告130人清早到場，但未證明全部是先着100名錄取臨演，亦未說明超額原因；另一篇文章說當時尚未開拍，並以官方照片說明記錄篠田麻里子讀粉絲來信、高橋みなみ準備劇場公演門票。兩人各共用一個拍攝等待幕後topic；篠田2006年8→9、高橋7→8。精確文章日期、130人構成、實際臨演數、電影cast及成員出鏡unknown。索引2069來源／2182主張／1553群體事件／5403成員候選；421身份／1298人年（完整分母unknown）／3612日期presence；矩陣494列／493 checks／476 gap。驗收514/514 PASS；research-only，未接runtime。詳見[H507](docs/research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md)。\n\n`;
const prependOnce = (path, text, marker) => { const current = read(path); if (!current.includes(marker)) write(path, text + current); };
prependOnce(files.readme, checkpointEn, 'Latest research checkpoint — H507');
prependOnce(files.progress, checkpointZh, '## H507｜');
prependOnce(files.tasks, checkpointZh, '## H507｜');
prependOnce(files.codexHandoff, checkpointEn, 'Latest checkpoint — H507');
prependOnce(files.debugHandoff, checkpointEn, 'Latest checkpoint — H507');
prependOnce(files.inventory, inventorySection, '## H507新增來源');
prependOnce(files.researchReport, summaryZh, '# H507研究摘要');

let qa = read(files.qa);
must(qa.includes('493列／492項檢查／475項研究缺口') && qa.includes('H487–H506增補'), 'QA matrix baseline text changed unexpectedly.');
qa = qa.replace('493列／492項檢查／475項研究缺口', '494列／493項檢查／476項研究缺口');
qa = qa.replace('H487–H506增補', 'H487–H507增補');
const oldTail = '[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)、[H506拍攝完成及劇場招待券規則](../research/akb-2006-densha-otoko-shoot-followup-h506.md)均屬研究／創作草案；尚無runtime';
must(qa.includes(oldTail), 'QA matrix H21 reference tail changed unexpectedly.');
qa = qa.replace(oldTail, '[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)、[H506拍攝完成及劇場招待券規則](../research/akb-2006-densha-otoko-shoot-followup-h506.md)、[H507拍攝日前130人報告及成員幕後工作](../research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md)均屬研究／創作草案；尚無runtime');
write(files.qa, qa);

summary.h507_validated = true; summary.h507_validation_passed = validation.passed; summary.h507_validation_failed = validation.failed; summary.h507_validation_scope = validation.scope;
summary.member_year_coverage ??= {};
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  unique_member_identity_records: coverage.counts.unique_member_identity_records,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  latest_batch_member_event_rows: 2,
  latest_batch_new_member_years: 0,
  latest_batch_sources_added: 2,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 0,
  latest_batch_member_event_rows_promoted: 2,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_completed_member_topics: 2,
  latest_batch_member_names: ['篠田麻里子', '高橋みなみ'],
  latest_batch_member_year_pairs: ['篠田麻里子@2006', '高橋みなみ@2006'],
  latest_batch_member_years_added: 0,
  latest_batch_scheduled_only_member_candidates: 0,
});
put(files.summary, summary);
console.log(JSON.stringify({ batch: 'H507', validator: `${validation.passed}/${validation.passed + validation.failed}`, docsUpdated: Object.keys(files), matrix: { rows: 494, checks: 493, gaps: 476 }, backup: backupDir }, null, 2));
