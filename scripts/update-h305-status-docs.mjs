import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (name) => readFileSync(resolve(root, name), 'utf8');
const write = (name, text) => writeFileSync(resolve(root, name), text, 'utf8');
const summaryPath = resolve(root, 'output/r15-summary.json');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
if (validation.failed !== 0 || validation.passed !== 307) throw new Error('H305 documentation requires the expected 307/307 research-validator pass.');
if (summary.sources !== 1344 || summary.claims !== 1357 || summary.group_event_research_rows !== 1062 || summary.member_event_candidates !== 3941 || summary.history_matrix_rows !== 294 || summary.history_matrix_checks !== 293 || summary.history_matrix_gaps !== 277) throw new Error('H305 aggregate summary is not current.');

const progressLine = '- [x] H305（2026-11-15）：AKB官方Blog與電撃オンライン核對2008-08-30／31幕張メッセ「キャラホビ2008」AKB48×SKE48 booth預定節目、AKB分日名單、成人入場價及兒童免票；ZILLY’s blog同期直讀日誌記一位觀眾已抽中「當日第一場研究生公演」後改赴活動、觀看AKB live並表達事後懊悔。未把預定出演說成全員完成，SKE個別名單、live容量／整理券與最終cast仍unknown。新增3來源／2主張／1團體事件／24名AKB成員共享2008題材，0身份、人年或日期事實；研究生「當日第一場」不誤寫為歷史首演。總數1,344／1,357／1,062／3,941／989／2,586；分母unknown；matrix 294／293／277 gap／16 partial／1 reference／0 full；指定研究validator 307/307 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H305稿](docs/research/akb-2008-charahobi-cross48-booth-theatre-choice-h305.md)。';
const sourceSection = `### 2008年「キャラホビ2008」幕張・AKB48×SKE48 booth（H305；S1343–S1345／C1356–C1357）\n\n- AKB官方Blog與電撃オンライン核對8月30日AKB48、8月31日SKE48預定live及兩日booth活動，並記錄展會成人入場價與小學生以下免費。名單只作預定安排，不代表最終演出或每張展會票保證live入口；SKE個別成員名單未記錄。\n- ZILLY’s blog一篇同期直讀日誌稱作者已抽中當日第一場研究生公演，仍選擇幕張活動；作者報告看了AKB live、聽到「ひまわり2nd」曲目，事後得知劇場有自己想看的代役而懊悔。這是一位觀眾的個人選擇，不是粉絲常態；代役細節及大堀恵未參加live的觀察未列為最終cast史實。新增3來源／2主張／1團體事件／24個AKB共享2008題材，0身份、人年或履歷日期事實。保留劇場、展會、工作家庭、交通、錯過與稍後回想等原創分支草稿；research-only，未接runtime。詳見[H305研究稿](docs/research/akb-2008-charahobi-cross48-booth-theatre-choice-h305.md)。\n\n`;
const handoffLine = '- **最新批次：H305；指定研究validator 307/307 PASS。**AKB官方Blog與電撃在線核對2008年幕張「キャラホビ2008」兩日AKB×SKE booth預定節目及成人入場價；一位觀眾的同期直讀日誌報其在研究生當日首場抽選與幕張活動間選擇後者，後來懊悔未看劇場代役。這個個案不代表粉絲常態；預定名單不作最終cast，SKE個人名單／stage容量／整理券未知。新增3來源／2主張／1團體事件／24個AKB共享題材；0身份／人年／日期事實。累計1,344／1,357／1,062／3,941／989／2,586；分母unknown；matrix 294／293／277 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／0.11未改；詳見[H305研究稿](docs/research/akb-2008-charahobi-cross48-booth-theatre-choice-h305.md)。下一步：延續2008–2009地域節目／成員群體工作／媒體及生活時間衝突題材，逐項去重並維持公告、完成紀錄與個人回憶分層。';
const debugLine = '- **H305 research-only；指定研究validator 307/307 PASS。**兩篇官方／同期媒體來源確認「キャラホビ2008」預定節目及展會票價；一位觀眾的直讀日誌報其放棄已抽中的當日第一場研究生公演而赴幕張、看AKB live後對未看劇場代役感到遺憾。此為單一作者，沒有證明一般抽選率、最終出演名單、live容量或SKE個人cast。新增3來源／2主張／1團體事件／24個共享AKB題材；0身份、人年、日期事實。總數1,344／1,357／1,062／3,941／989／2,586；matrix 294／293／277 gap／16 partial／1 reference／0 full；完整分母unknown。runtime／存檔／replay／0.11未改；詳見[H305稿](docs/research/akb-2008-charahobi-cross48-booth-theatre-choice-h305.md)。';

function insertBefore(name, anchor, addition) {
  const lines = read(name).split(/\r?\n/);
  if (lines.some((line) => line.startsWith(addition.slice(0, 22)))) throw new Error(`${name}: H305 already inserted.`);
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`${name}: anchor not found: ${anchor}`);
  lines.splice(index, 0, addition);
  write(name, lines.join('\n'));
}
insertBefore('PROGRESS.md', '- [x] H304（2026-11-15）', progressLine);
insertBefore('TASKS.md', '- [x] H304（2026-11-15）', progressLine);
insertBefore('SOURCE_INVENTORY.md', '### 2008年「24時間テレビ」連動・日産本社ギャラリー活動', sourceSection);

{
  const lines = read('CODEX_HANDOFF.md').split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- **最新批次：H304；'));
  if (index < 0) throw new Error('CODEX_HANDOFF.md H304 anchor not found.');
  lines[index] = handoffLine;
  write('CODEX_HANDOFF.md', lines.join('\n'));
}
{
  const lines = read('DEBUG_HANDOFF.md').split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- **H304 research-only'));
  if (index < 0) throw new Error('DEBUG_HANDOFF.md H304 anchor not found.');
  lines[index] = debugLine;
  write('DEBUG_HANDOFF.md', lines.join('\n'));
}
{
  const lines = read('README.md').split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  if (index < 0) throw new Error('README.md research status anchor not found.');
  lines[index] = '> 研究狀態（2026-11-15）：R15累積1,344來源、1,357主張、1,062團體事件、3,941成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H305續查2005–2008早期活動及地域／生活階段線索；H305記錄「キャラホビ2008」幕張AKB×SKE兩日預定活動，以及一名觀眾放棄已抽中劇場場次後赴活動的個人回憶。成人入場票價已核對；SKE個人名單、stage容量、最終cast及整理券規則unknown。History matrix 294列（293檢查／277 gap／16 partial／1 reference／0 full）；H305後指定研究validator 307/307 PASS。相關材料research-only，runtime／存檔／replay／凍結0.11未改。';
  write('README.md', lines.join('\n'));
}

summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`;
summary.latest_research_batch = 'H305';
summary.latest_batch = 'H305';
summary.latest_batch_sources_added = 3;
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_candidates_added = 24;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = { sources: 3, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 24, member_years_added: 0, identities_added: 0 };
summary.latest_batch_topic_counts = Object.fromEntries(JSON.parse(read('data/research/2026-10-25-member-chronology/member-year-coverage.json')).members
  .filter((member) => member.member_event_candidates.some((row) => row.topic_group === 'akb_2008_charahobi_cross48_booth_live_video_games_shared_topic'))
  .map((member) => [member.name_ja, JSON.parse(read('data/research/2026-10-25-member-chronology/member-year-coverage.json')).member_years.find((year) => year.member_id === member.id && year.year === 2008)?.counted_topic_count]));
summary.research_validation_run_at = validation.generated_at ?? validation.run_at ?? null;
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({ batch: 'H305', validator: `${validation.passed}/${validation.checks.length} PASS`, filesUpdated: ['PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'output/r15-summary.json'] }, null, 2));
