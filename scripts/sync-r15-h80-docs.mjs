import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const dataDir = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const groupEvents = readJson(`${dataDir}/events.json`);
const memberEvents = readJson(`${dataDir}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const history = readJson('config/qa/history-interaction-matrix.json');
const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
const countedCandidates = memberEvents.filter((row) => row.member_year_counted === true);
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const h80Sources = sources.filter((row) => ['AKB15-S518', 'AKB15-S519', 'AKB15-S520'].includes(row.id));
const h80Claims = claims.filter((row) => ['AKB15-C500', 'AKB15-C501', 'AKB15-C502'].includes(row.id));
const h80Events = groupEvents.filter((row) => row.id.startsWith('akb-2007-himawarigumi-') || row.id === 'akb-2007-sato-natsuki-opening-night-birthday-segment');
const h80Candidates = memberEvents.filter((row) => row.id.includes('himawarigumi-'));
const counts = {
  sources: sources.length,
  claims: claims.length,
  groupEvents: groupEvents.length,
  memberEvents: memberEvents.length,
  countedCandidates: countedCandidates.length,
  before2026: countedCandidates.filter((row) => Number((row.event_date ?? '').slice(0, 4)) < 2026).length,
  in2026: countedCandidates.filter((row) => Number((row.event_date ?? '').slice(0, 4)) === 2026).length,
  memberYears: coverage.counts.known_verified_member_year_records,
  atTarget: coverage.counts.member_years_meeting_assigned_topic_target,
  belowTarget: coverage.counts.member_years_below_assigned_topic_target,
  oldTwoTopic: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  rows: history.counts.rows,
  checks: history.counts.checks,
  partial: history.counts.partial_mechanism,
  gaps: history.counts.gap,
  references: history.counts.reference_study_only,
  full: history.counts.fully_verified_contracts,
  through2022: through2022.length,
  through2022TwoPlus: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022BelowTwo: through2022.filter((row) => row.counted_topic_count < 2).length,
};
const requiredTierCounts = Object.fromEntries([8, 5, 2].map((target) => [target, coverage.member_years.filter((row) => row.required_topic_count === target).length]));

function setLine(path, prefix, value) {
  const lines = readText(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) {
    if (lines.includes(value)) return;
    throw new Error(`${path}: missing line prefix ${prefix}`);
  }
  if (lines[index] === value) return;
  lines[index] = value;
  writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

function insertAfter(path, predicate, marker, addition) {
  const source = readText(path);
  if (source.includes(marker)) return;
  const lines = source.split(/\r?\n/);
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`${path}: insertion anchor not found`);
  lines.splice(index + 1, 0, addition);
  writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

function setAfterHeading(path, heading, value) {
  const lines = readText(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line === heading);
  if (index < 0 || index + 1 >= lines.length) throw new Error(`${path}: section heading not found: ${heading}`);
  let target = index + 1;
  while (target < lines.length && !lines[target].trim()) target += 1;
  if (target >= lines.length) throw new Error(`${path}: no content after ${heading}`);
  lines[target] = value;
  writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

function removeDuplicateExactLines(path, exact) {
  const lines = readText(path).split(/\r?\n/);
  let seen = false;
  const filtered = lines.filter((line) => {
    if (line !== exact) return true;
    if (seen) return false;
    seen = true;
    return true;
  });
  writeText(path, `${filtered.join('\n').replace(/\n*$/, '')}\n`);
}

const h80Progress = `- H80：新增${h80Sources.length}來源、${h80Claims.length}主張、${h80Events.length}團體事件、${h80Candidates.length}成員題材。官方混編／double standby及16人首演排程與單一同期觀演報告分層；保留18時官方預定、19時10分觀演記錄、名單與實際出場差異。新增17個2007-07-01日期切片，其中倉持明日香、佐藤亜美菜新增2007人年；不推正式加入日、完整cast或玩家到場。所有內容research-only，詳見[H80研究稿](docs/research/akb-2007-himawarigumi-opening.md)。`;
const h80Task = `- [x] H80：${h80Sources.length}來源／${h80Claims.length}主張／${h80Events.length}團體事件／${h80Candidates.length}成員候選；官方混編、double standby、16人預定首演名單、票價／購票本人入場規則與單一同日觀演記錄分層。保留18時官方排程與19:10觀演者報告差異、預定名單與實際出場差異；新增17個日期切片及倉持明日香、佐藤亜美菜兩個2007人年。research-only，詳見[H80研究稿](docs/research/akb-2007-himawarigumi-opening.md)。`;
const h80Handoff = `- H80 2007 Himawarigumi opening: ${h80Sources.length} sources／${h80Claims.length} claims／${h80Events.length} group-event rows／${h80Candidates.length} member-topic candidates. The official mixed Team A/K format and double standby plan are separate from the 16-name advance lineup and one same-night attendee report. Preserve the official 18:00 schedule versus 19:10 report, the planned-versus-reported cast difference, and the attendee’s subjective account; no complete cast, ticket availability, player access or attendance is inferred. Adds 17 date-specific 2007 slices and new 2007 year rows for 倉持明日香 and 佐藤亜美菜. Research-only; see docs/research/akb-2007-himawarigumi-opening.md.`;

const progressPack = `- R15 pack現有${counts.sources}來源、${counts.claims}主張、${counts.groupEvents}團體事件、${counts.memberEvents}成員事件候選；${counts.countedCandidates}筆成員事件有年度計數資格（累積${counts.before2026}筆在2026年前、${counts.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const progressYears = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${counts.memberYears}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const progressMatrix = `- History matrix ${counts.rows}列（${counts.partial}局部機制、${counts.gaps}缺口、${counts.references}參考研究；計數欄${counts.checks}項、不含H19參考列，完整驗收${counts.full}）；${counts.memberYears}個已核人年中${counts.atTarget}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）；分層為${requiredTierCounts[8]}個8題、${requiredTierCounts[5]}個5題、${requiredTierCounts[2]}個至少2題。舊至少2題基準${counts.oldTwoTopic}；2022年底前${counts.through2022}個人年中${counts.through2022TwoPlus}達至少2題、${counts.through2022BelowTwo}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator 81/81 PASS。`;

setLine('PROGRESS.md', '- R15 pack現有', progressPack);
setLine('PROGRESS.md', '- 共用矩陣有', progressYears);
insertAfter('PROGRESS.md', (line) => line.startsWith('- H79：'), '- H80：', h80Progress);
setLine('PROGRESS.md', '- History matrix', progressMatrix);
setLine('PROGRESS.md', '- H69–H79可重跑資料整理：', '- H69–H80可重跑資料整理：');
setLine('PROGRESS.md', '- 研究資料驗收 **80/80 PASS**', '- 研究資料驗收 **81/81 PASS**');
setLine('PROGRESS.md', '- H47–H79沒有改runtime', '- H47–H80沒有改runtime');
setAfterHeading('PROGRESS.md', '### 下一步', '繼續由2007年及1–7期／歷代優先成員未達所屬分層參考線的人年找有來源的題材；優先核對同期官方排程、地方媒體入口與個人公開活動，分開預定／完成、事件日期／玩家得知日期。下一批先沿2007年Team B、劇場與新飯接觸題材延伸，並保留H80的18:00／19:10差異。');

const taskTotals = `- [x] 最新總數${counts.sources} sources／${counts.claims} claims／${counts.groupEvents} group events／${counts.memberEvents} member candidates；${counts.countedCandidates}筆候選有年度計數資格（累積${counts.before2026}筆2026年前、${counts.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H80均有獨立來源／主張／驗收行。`;
setLine('TASKS.md', '- [x] 最新總數', taskTotals);
setLine('TASKS.md', '- [x] 統一成員／年度矩陣：', '- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現有412 canonical members、414 identity/candidate records、381 unique member-years、49 cohort rows（22 numbered＋27 special/history paths）。232數字期別姓名／409全部路徑姓名仍非官方完整名冊。');
insertAfter('TASKS.md', (line) => line.startsWith('- [x] H79：'), '- [x] H80：', h80Task);
setLine('TASKS.md', '- [x] History matrix', `- [x] History matrix ${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.references}參考／${counts.full}完整；計數欄${counts.checks}）；研究validator **81/81 PASS**，0.11 frozen hashes維持通過。`);
setLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${counts.memberYears}已核人年，${counts.atTarget}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）；8／5／至少2題分層${requiredTierCounts[8]}／${requiredTierCounts[5]}／${requiredTierCounts[2]}；舊至少2題比較${counts.oldTwoTopic}。H78為渡辺麻友、平嶋夏海各補一個2007 topic；H79為19名公告現役成員補共用topic；H80增18個人／題材群組、17個日期切片及兩個2007人年。完整分母unknown。2022年底前${counts.through2022}人年中${counts.through2022TwoPlus}達至少2題、${counts.through2022BelowTwo}低於所列比較線（不代表待補）。`);
const taskLines = readText('TASKS.md').split(/\r?\n/);
const h80ResearchTask = taskLines.find((line) => line.includes('H80') && line.startsWith('- [x] H80：'));
const taskResearch = taskLines.find((line) => line.startsWith('- [ ] 續查2007'));
if (taskResearch && !taskResearch.includes('H80')) {
  const i = taskLines.indexOf(taskResearch);
  taskLines[i] = taskResearch.replace('H79公告生效日期及19人全年的連續在籍仍未知；', 'H79公告生效日期及19人全年的連續在籍仍未知；H80官方18時與觀演者19:10開演差異、首演完整cast及地方接觸未知；');
  writeText('TASKS.md', `${taskLines.join('\n').replace(/\n*$/, '')}\n`);
}

const sourceIntro = `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${counts.sources}來源／${counts.claims}主張／${counts.groupEvents}團體事件／${counts.memberEvents}成員事件候選，其中${counts.countedCandidates}筆有年度計數資格（2026年前${counts.before2026}筆、2026年${counts.in2026}筆）。統一矩陣有412個canonical members、414個身份／候選記錄、${counts.memberYears}個已核member-years、49列cohort索引；${counts.atTarget}人年達所屬分層參考線、${counts.belowTarget}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H80含投票／握手、節目與歌曲、劇場工作限制、2007–2009紅白與海外接觸、ひまわり組混編與首演、RIVER及首屆總選舉投票／政見影片／排名；玩家接觸、票務及會員條件逐案核實。矩陣${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.references}參考研究／${counts.full}完整；計數欄${counts.checks}、不含H19）；R15研究驗收81/81 PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
setLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', sourceIntro);
setLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、${counts.memberYears} unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。${counts.atTarget}人年達所屬分層參考線／${counts.belowTarget}低於參考線（非待辦）；8／5／至少2題層分別${requiredTierCounts[8]}／${requiredTierCounts[5]}／${requiredTierCounts[2]}；舊2題基準${counts.oldTwoTopic}。2022年底前${counts.through2022}人年中${counts.through2022TwoPlus}達至少2題、${counts.through2022BelowTwo}低於參考線（非待辦）。細節見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`);
const h80Inventory = `### 2007年ひまわり組「僕の太陽」：混編與首演（H80；S518–S520）\n\n- [AKB48 Official Blog 6月4日公告](https://ameblo.jp/akihabara48/entry-10035630766.html)說明Team A／Team K混編、16人公演及double standby；成員按日輪替是制度安排，管理方列出新組合與外務時維持16人的構想理由，不代表每場已實現。\n- [官方6月24日首演排程](https://ameblo.jp/akihabara48/entry-10037698564.html)列7月1日18時及16名預定出演者，也公告票價改為一般男性3,000円、一般女性／小中高生2,000円與購票本人入場規則。這是排程及公告，不是實際全員cast、抽選或售票紀錄。\n- [同日觀演者速報](https://akb48.blog.fc2.com/blog-entry-618.html)記錄19:10開演、20:59結束、佐藤夏希生誕祭及公告名單以外的小嶋陽菜出場；18時／19:10差異未解，個人報告不作完整cast或普遍觀眾反應。\n- 18筆成員候選／18個人題材群組；17個日期切片，其中倉持明日香、佐藤亜美菜增加2007人年。資料全為research-only；玩家票源、地方接觸及是否入場未知。詳見[H80研究稿](docs/research/akb-2007-himawarigumi-opening.md)。\n`;
const inventory = readText('SOURCE_INVENTORY.md');
if (!inventory.includes('H80；S518–S520')) {
  const marker = '### 2007-07-03官方事務所所屬公告名冊核對（H79；既有S324／C314）';
  if (!inventory.includes(marker)) throw new Error('SOURCE_INVENTORY.md: H79 section anchor missing');
  writeText('SOURCE_INVENTORY.md', inventory.replace(marker, `${h80Inventory}\n${marker}`));
}

const readme = readText('README.md');
const indexStart = readme.indexOf('### 最新研究索引（R15）');
const matrixRuleStart = readme.indexOf('共用矩陣執行規則：', indexStart);
if (indexStart < 0 || matrixRuleStart < 0) throw new Error('README.md: R15 research index boundaries not found');
const readmeIndex = `### 最新研究索引（R15）\n\n研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${counts.sources}來源、${counts.claims}主張、${counts.groupEvents}團體事件及${counts.memberEvents}成員事件候選，其中${counts.countedCandidates}筆有年度題材計數資格（2026年前${counts.before2026}筆、2026年${counts.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${counts.memberYears}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${counts.atTarget}/${counts.memberYears}人年達所屬分層參考線、${counts.belowTarget}低於參考線（非待辦）；8／5／至少2題層分別有${requiredTierCounts[8]}／${requiredTierCounts[5]}／${requiredTierCounts[2]}人年；舊至少2題基準${counts.oldTwoTopic}，完整母數unknown，不報完成率。H70–H80回補2005–2009劇場、紅白、海外活動、ひまわり組混編／首演、《RIVER》與首屆總選舉研究；H80保留官方18時排程與同期觀演者19:10記錄、預定cast與報告出場差異。以上研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H74 RIVER研究](docs/research/akb-2009-river-first-weekly-no1.md)、[H75巴黎Japan Expo研究](docs/research/akb-2009-paris-japan-expo.md)、[H76第一屆總選舉接入研究](docs/research/akb-2009-election-voting-access-and-appeal-comments.md)、[H77速報至中間排名研究](docs/research/akb-2009-election-rank-progression.md)、[H78北京海外Live研究](docs/research/akb-2007-beijing-first-overseas-live.md)、[H79事務所公告名冊研究](docs/research/akb-2007-agency-affiliations.md)、[H80ひまわり組研究](docs/research/akb-2007-himawarigumi-opening.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。\n\n`;
writeText('README.md', `${readme.slice(0, indexStart)}${readmeIndex}${readme.slice(matrixRuleStart)}`);
setLine('README.md', '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；`cohorts`只存群組摘要和ID索引、不嵌入姓名清單或逐人審查，`member_years`以人ID與年份唯一去重。R15研究驗收器81/81 PASS，並核對0.11 frozen hashes。這是資料一致性與版本凍結檢查，不代表已接入runtime或完成browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');

const handoffPack = `- 最新pack：${counts.sources} sources／${counts.claims} claims／${counts.groupEvents} group-event rows／${counts.memberEvents} member-event candidates；${counts.countedCandidates}筆有年度計數資格（累積${counts.before2026}筆2026年前、${counts.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${counts.memberYears} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`;
setLine('CODEX_HANDOFF.md', '- 最新pack：', handoffPack);
setLine('CODEX_HANDOFF.md', '- H43–H79', '- H43–H80保留官方公告、同期媒體、現場報道與玩家接觸差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳；H59–H69補跨媒體、節目、活動及商品接觸；H70–H73回補2005–2009劇場／紅白脈絡；H74補《RIVER》榜單與握手報道；H75–H78校對巴黎與北京海外場次、首屆投票資格與政見影片、速報／中間名次；H79對齊2007官方所屬公告；H80補ひまわり組混編、double standby、票務公告與首演的排程／觀演差異。所有新增遭遇research-only。');
const h79HandoffLine = '- H79 2007-07-03 agency-affiliation notice: existing official source S324/C314 names 19 current members and separately labels three graduates. Added 12 missing member-event rows, one shared topic per name, and 19 date-specific presence slices; 梅田彩佳 adds the only new member-year. Notice date is not an affiliation effective date or continuous membership interval. All content remains research-only; see docs/research/akb-2007-agency-affiliations.md.';
removeDuplicateExactLines('CODEX_HANDOFF.md', h79HandoffLine);
insertAfter('CODEX_HANDOFF.md', (line) => line === h79HandoffLine, 'H80 2007 Himawarigumi opening', h80Handoff);
setLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${counts.rows}列（${counts.partial} partial／${counts.gaps} gap／${counts.references} reference-only／${counts.full} full；計數欄${counts.checks}）；${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於參考線（非待辦）；參考線分層${requiredTierCounts[8]}（8題）、${requiredTierCounts[5]}（5題）、${requiredTierCounts[2]}（至少2題）；舊兩題比較${counts.oldTwoTopic}；2022年底前${counts.through2022}個人年中${counts.through2022TwoPlus}達至少兩題、${counts.through2022BelowTwo}低於參考線（非待辦）；完整分母unknown。研究驗收81/81 PASS。`);
const codexMatrixLine = `- History matrix ${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.references}參考／${counts.full}完整；計數欄${counts.checks}），研究驗收81/81 PASS；覆蓋${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）。`;
if (readText('CODEX_HANDOFF.md').split(/\r?\n/).some((line) => line.startsWith('- History matrix'))) {
  setLine('CODEX_HANDOFF.md', '- History matrix', codexMatrixLine);
} else {
  insertAfter('CODEX_HANDOFF.md', (line) => line.startsWith('- Coverage：'), '- History matrix ', codexMatrixLine);
}
setLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：H80由`node scripts/apply-akb-2007-himawarigumi-h80.mjs`接入，`node scripts/build-member-year-coverage.mjs`重建共用矩陣，`node scripts/sync-r15-h80-docs.mjs`同步文件，最後`node scripts/validate-r15-research.mjs`，81/81 PASS。資料只增來源、主張、事件、候選及日期切片；runtime、0.11凍結內容與存檔版本未改。');
const codexLines = readText('CODEX_HANDOFF.md').split(/\r?\n/).map((line) => line.replace('H69–H79已完成本輪資料接入', 'H69–H80已完成本輪資料接入'));
writeText('CODEX_HANDOFF.md', `${codexLines.join('\n').replace(/\n*$/, '')}\n`);

const debugPack = `- 最新研究pack：${counts.sources} sources／${counts.claims} claims／${counts.groupEvents} group events／${counts.memberEvents} member-event candidates；${counts.countedCandidates}候選有年度計數資格（累積${counts.before2026}筆2026年前、${counts.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${counts.memberYears} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`;
setLine('DEBUG_HANDOFF.md', '- 最新研究pack：', debugPack);
const debug79Line = '- H79 2007-07-03 agency-affiliation notice: existing official source S324/C314 names 19 current members and separately labels three graduates. Added 12 missing member-event rows, one shared topic per name, and 19 date-specific presence slices; 梅田彩佳 adds the only new member-year. Notice date is not an affiliation effective date or continuous membership interval. All content remains research-only; see docs/research/akb-2007-agency-affiliations.md.';
removeDuplicateExactLines('DEBUG_HANDOFF.md', debug79Line);
insertAfter('DEBUG_HANDOFF.md', (line) => line === debug79Line, 'H80 2007 Himawarigumi opening', h80Handoff);
setLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）；${requiredTierCounts[8]}（8題）、${requiredTierCounts[5]}（5題）、${requiredTierCounts[2]}（至少2題）。舊2題比較${counts.oldTwoTopic}；2022年底前${counts.through2022}中${counts.through2022TwoPlus}達至少2題、${counts.through2022BelowTwo}低於所列比較線（不代表待補）。完整母數unknown.`);
setLine('DEBUG_HANDOFF.md', '- History matrix', `- History matrix ${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.references}參考／${counts.full}完整；計數欄${counts.checks}），研究驗收81/81 PASS；覆蓋${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）。`);
setLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：繼續核2007年劇場／媒體及低曝光成員的人年題材，沿1–7期與歷代優先組缺口找可追來源的相鄰事件。保留H76日期異文、H77選舉topic、H78觀眾口徑、H79公告生效日，以及H80首演18時／19:10差異。');

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readText(timelinePath);
const duplicateH79Prefix = '| 2007-07-03（18:21 JST官方公告） | 事務所所屬安排公告列19名現役成員';
timeline = timeline.split(/\r?\n/).filter((line) => !line.startsWith(duplicateH79Prefix)).join('\n');
const timelineRows = [
  '| 2007-06-04 | AKB48 Official Blog公布ひまわり組：Team A與Team K混編，每場16人；unit採double standby，出演者依日期變化 | [官方公演制度公告](https://ameblo.jp/akihabara48/entry-10035630766.html)並說明運營方提出的新組合與行程覆蓋構想 | 是制度公告，不是每場實際cast或品質證據；未確認玩家當年是否看得到日文Blog。H80研究-only。',
  '| 2007-06-24／07-01 | 官方排定「僕の太陽」首演7月1日18時並公布16人名單；同日觀演者報告19:10開演、20:59結束，記載佐藤夏希生誕祭及名單外的小嶋陽菜出場 | [AKB48官方排程／票價公告](https://ameblo.jp/akihabara48/entry-10037698564.html)、[同日觀演報告](https://akb48.blog.fc2.com/blog-entry-618.html)。官方列一般男性3,000円、一般女性／小中高生2,000円及購票本人入場 | 18時與19:10差異未解；預定名單不等於完整實際cast，目擊為單一粉絲報告；票源、當選率與玩家到場未知。H80研究-only。',
];
if (!timeline.includes('H80研究-only')) {
  const anchor = timeline.split(/\r?\n/).findIndex((line) => line.startsWith('| 2007-06-06'));
  if (anchor < 0) throw new Error('timeline: June 2006/2007 insertion anchor not found');
  const lines = timeline.split(/\r?\n/);
  lines.splice(anchor + 1, 0, ...timelineRows);
  timeline = `${lines.join('\n').replace(/\n*$/, '')}\n`;
}
writeText(timelinePath, timeline);

summary.implementation.source_count = counts.sources;
summary.implementation.claim_count = counts.claims;
summary.implementation.early_group_event_research_rows = counts.groupEvents;
summary.implementation.early_member_event_candidates = counts.memberEvents;
summary.implementation.early_member_event_candidates_counted = counts.countedCandidates;
summary.implementation.distinct_counted_member_topic_groups = new Set(countedCandidates.filter((row) => row.member_year_counted).map((row) => `${row.member_id}|${row.topic_group ?? row.id}`)).size;
summary.implementation.history_matrix_checks = counts.checks;
summary.implementation.history_matrix_partial = counts.partial;
summary.implementation.history_matrix_gap = counts.gaps;
summary.implementation.history_matrix_reference_only = counts.references;
summary.implementation.member_years_verified = counts.memberYears;
summary.implementation.member_years_meeting_assigned_topic_target = counts.atTarget;
summary.implementation.member_years_below_assigned_topic_target = counts.belowTarget;
summary.implementation.member_years_at_least_two_topics = counts.oldTwoTopic;
summary.implementation.member_years_through_2022 = counts.through2022;
summary.implementation.member_years_through_2022_at_least_two_topics = counts.through2022TwoPlus;
summary.implementation.member_years_through_2022_below_two_topics = counts.through2022BelowTwo;
summary.implementation.research_batch_2007_himawarigumi_sources_added = h80Sources.length;
summary.implementation.research_batch_2007_himawarigumi_claims_added = h80Claims.length;
summary.implementation.research_batch_2007_himawarigumi_group_events_added = h80Events.length;
summary.implementation.research_batch_2007_himawarigumi_member_candidates_added = h80Candidates.length;
summary.implementation.research_batch_2007_himawarigumi_member_date_slices_added = 17;
summary.implementation.research_batch_2007_himawarigumi_new_member_years_added = 2;
summary.implementation.latest_batch = 'H80: 2007 ひまわり組 mixed-stage format, advance lineup, ticket rule and attributed opening-night report; research-only';
writeJson(summaryPath, summary);

console.log(JSON.stringify({ counts, targetDistribution: requiredTierCounts, h80: { sources: h80Sources.length, claims: h80Claims.length, groupEvents: h80Events.length, memberCandidates: h80Candidates.length }, updated: ['PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','README.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','docs/research/akb-2005-2008-timeline.md','output/r15-summary.json'] }, null, 2));
