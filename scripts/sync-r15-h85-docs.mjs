import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);

function upsertLine(path, predicate, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Could not locate update line in ${path}`);
  lines[index] = line;
  writeText(path, lines.join(newline));
}

function insertAfterPrefix(path, anchor, prefix, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  if (lines.some((row) => row.startsWith(prefix))) return;
  const index = lines.findIndex((row) => row.startsWith(anchor));
  if (index < 0) throw new Error(`Could not locate ${anchor} in ${path}`);
  lines.splice(index + 1, 0, line);
  writeText(path, lines.join(newline));
}

function appendIfMissing(path, marker, block) {
  const raw = readText(path);
  if (raw.includes(marker)) return;
  writeText(path, `${raw.trimEnd()}\n\n${block}\n`);
}

const dataDir = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${dataDir}sources.json`);
const claims = readJson(`${dataDir}claims.json`);
const events = readJson(`${dataDir}events.json`);
const memberEvents = readJson(`${dataDir}member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const before2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const counted2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const yearsTo2022 = coverage.member_years.filter((row) => row.year <= 2022);
const targetDistribution = Object.fromEntries([2, 5, 8].map((target) => [
  `target_${target}`,
  coverage.member_years.filter((row) => row.required_topic_count === target).length,
]));
const matrixTotals = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap,
  refs: matrix.counts.reference_study_only,
  full: matrix.counts.fully_verified_contracts,
};
const totals = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  memberEvents: memberEvents.length,
  counted: counted.length,
  before2026: before2026.length,
  in2026: counted2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  prior: yearsTo2022.length,
  priorTwo: yearsTo2022.filter((row) => row.counted_topic_count >= 2).length,
  priorBelow: yearsTo2022.filter((row) => row.counted_topic_count < 2).length,
};

const summary = readJson('output/r15-summary.json');
summary.implementation.source_count = totals.sources;
summary.implementation.claim_count = totals.claims;
summary.implementation.early_group_event_research_rows = totals.events;
summary.implementation.early_member_event_candidates = totals.memberEvents;
summary.implementation.distinct_counted_member_topic_groups = new Set(counted.map((row) => `${row.member_id ?? row.member_name_ja}:${row.topic_group ?? row.id}`)).size;
summary.implementation.latest_batch = 'H85: 2006 Team B audition, FOMA priority access notice and provisional candidate-introduction research; no new member-year counts, research-only';
summary.implementation.history_interaction_matrix = matrixTotals;
summary.member_year_coverage.known_verified_member_year_records = totals.years;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = totals.met;
summary.member_year_coverage.member_years_below_assigned_topic_target = totals.below;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = totals.oldTwo;
summary.member_year_coverage.topic_target_distribution = targetDistribution;
summary.member_year_coverage.pre_2023_member_years = totals.prior;
summary.member_year_coverage.pre_2023_member_years_with_at_least_two_topics = totals.priorTwo;
summary.member_year_coverage.pre_2023_member_years_below_two_topics = totals.priorBelow;
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed,
  failed: validation.failed,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const progressCounts = `- R15 pack現有${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件、${totals.memberEvents}成員事件候選；${totals.counted}筆成員事件有年度計數資格（累積${totals.before2026}筆在2026年前、${totals.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const coverageLine = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const h85Zh = '- H85：AKB官方Blog直接核實2006年11月Team B二次審查預告及12月一周年UDX演出／入場公告：約200人為二次審查預計數，20人合格、18人預定公開；200名FOMA使用者優先邀請，但公告也說非FOMA可入場。同期觀演報告直連403，僅搜尋索引含18人名與現場細節；17項身份候選全部不計數，另1名未解析，沒有新增在籍切片／已核人年。新增S526–S528、C511–C513、3團體事件，research-only，見[H85研究稿](docs/research/akb-2006-team-b-audition-and-first-reveal.md)。';
const h85En = '- H85 2006 Team B audition/reveal: added S526–S528, C511–C513, three group events, and 17 provisional member-name candidates. Two official AKB48 blog notices were directly retrieved: about 200 applicants were expected at the second screening; the later notice says 20 passed, 18 were planned for UDX introduction, and 200 FOMA users had priority invitations while non-FOMA users could also enter. The same-day attendee page returns 403 and remains index-only; its names and crowd details are uncounted. Adds zero verified person-years or membership slices. Research-only; see docs/research/akb-2006-team-b-audition-and-first-reveal.md.';

upsertLine('PROGRESS.md', (row) => row.startsWith('- R15 pack現有'), progressCounts);
upsertLine('PROGRESS.md', (row) => row.startsWith('- 共用矩陣有'), coverageLine);
insertAfterPrefix('PROGRESS.md', '- H84：', '- H85：', h85Zh);
upsertLine('PROGRESS.md', (row) => row.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${targetDistribution.target_8}個8題、${targetDistribution.target_5}個5題、${targetDistribution.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.prior}個人年中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS。`);
upsertLine('PROGRESS.md', (row) => row.startsWith('- H69–H83可重跑資料整理：') || row.startsWith('- H69–H84可重跑資料整理：') || row.startsWith('- H69–H85可重跑資料整理：'), '- H69–H85可重跑資料整理：`node scripts/build-member-year-coverage.mjs`、對應H批次apply script、`node scripts/validate-r15-research.mjs`。');
upsertLine('PROGRESS.md', (row) => row.startsWith('- H47–H83沒有改runtime') || row.startsWith('- H47–H84沒有改runtime') || row.startsWith('- H47–H85沒有改runtime'), '- H47–H85沒有改runtime');

upsertLine('TASKS.md', (row) => row.startsWith('- [x] 最新總數'), `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.memberEvents} member candidates；${totals.counted}筆候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H85均有獨立來源／主張／驗收行。`);
insertAfterPrefix('TASKS.md', '- [x] H84：', '- [x] H85：', '- [x] H85：官方公告核實Team B甄選預告、20人合格、18人預定公開及FOMA優先但非獨占入場；同期觀演報告頁直連403，18姓名摘錄維持17筆不計數候選＋1筆未解析，沒有加入成員年度或在籍日期。新增3來源／3主張／3團體事件，驗收86/86；research-only。');
upsertLine('TASKS.md', (row) => row.startsWith('- [x] History matrix '), `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} PASS**，0.11 frozen hashes維持通過。`);
upsertLine('TASKS.md', (row) => row.startsWith('- [x] 覆蓋：'), `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${targetDistribution.target_8}／${targetDistribution.target_5}／${targetDistribution.target_2}；舊至少2題比較${totals.oldTwo}。H78補渡辺麻友、平嶋夏海2007 topic；H79對齊19名公告現役成員；H80記錄ひまわり組首演；H81新增四位福岡廣播嘉賓topic；H82回補2006地方排程；H83補雜誌／劇場特典；H84補首次館外演唱會；H85保存18名索引候選而不計數。完整分母unknown。2022年底前${totals.prior}人年中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);

upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- 最新pack：'), `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.memberEvents} member-event candidates；${totals.counted}筆有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- H43–H83') || row.startsWith('- H43–H84') || row.startsWith('- H43–H85'), '- H43–H85保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補早期劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組首演，H81–H82回補地方媒體排程，H83加入2006雜誌零售，H84補館外演唱會，H85補Team B甄選／FOMA入場公告與候補生公開。所有新增遭遇research-only。');
insertAfterPrefix('CODEX_HANDOFF.md', '- H84 2006 Nippon Seinenkan first night:', '- H85 2006 Team B audition/reveal:', h85En);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- Coverage：'), `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${targetDistribution.target_8}（8題）、${targetDistribution.target_5}（5題）、${targetDistribution.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.prior}中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS。`);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- 最新命令：'), '- 最新命令：`node scripts/apply-akb-2006-team-b-reveal-h85.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs`；最後86/86 PASS。H85不新增已核人年或runtime分支。0.11 frozen hashes通過；runtime、build、遊戲tests、browser及存檔replay未執行。');
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('2. H69–H83') || row.startsWith('2. H69–H84') || row.startsWith('2. H69–H85'), '2. H69–H85研究接入已完成；下一步優先選1–7期與歷代神8中尚未達年度目標、且可找到可靠公開來源的年份／成員題材；H85原始觀演頁直讀與來源轉錄身份解析仍待補。');

upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- 最新研究pack：'), `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.memberEvents} member-event candidates；${totals.counted}候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfterPrefix('DEBUG_HANDOFF.md', '- H84 2006 Nippon Seinenkan first night:', '- H85 2006 Team B audition/reveal:', h85En);
upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- Coverage：'), `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題${targetDistribution.target_8}／${targetDistribution.target_5}／${targetDistribution.target_2}；舊2題${totals.oldTwo}；2022年底前${totals.prior}中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);
upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- 下一步：'), '- 下一步：繼續自主研究1–7期與歷代神8的低覆蓋人年；對可得資料補足至少兩個獨立公開題材，來源不足即保留缺口。地方排程與玩家實際接觸仍需分開；H81福岡報告原頁403及12:50／12:55異文待查；H85 Team B觀演報告原頁403與來源拼字／18人身份待查。新研究尚未接runtime。');

upsertLine('SOURCE_INVENTORY.md', (row) => row.startsWith('此索引為R15累積來源'), `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.memberEvents}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H85涵蓋投票／握手、節目與歌曲、劇場工作限制、2006–2009紅白、海外活動與地方媒體、ひまわり組、RIVER、首屆總選舉、2006雜誌零售、館外演唱會及Team B候補生公開；玩家接觸、票務及會員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`);
appendIfMissing('SOURCE_INVENTORY.md', '### 2006年Team B甄選與候補生首次公開（H85', `### 2006年Team B甄選與候補生首次公開（H85；S526–S528及C511–C513）
- [AKB48官方Blog 11月17日二次審查公告](https://ameblo.jp/akihabara48/entry-10020089958.html)列約200名預定審查者；未具名應募者例子是作者轉述，不是認知率調查。[12月6日官方一周年活動公告](https://ameblo.jp/akihabara48/entry-10021141148.html)記12月3日20人合格、預計18人於12月9日UDX公開，200名FOMA用戶有優先邀請，並稱非FOMA使用者也可入場。票價、容量、中選率及非FOMA申請細節未知。
- [AKB官方Chronicle](https://www.akb48.co.jp/about/chronicle/index.php?year=2006)搜尋索引記Team A／K演出及Team B公開；[同期觀演報告](https://akb48.blog.fc2.com/blog-entry-333.html)本次直連HTTP 403，只有搜尋索引摘錄，保留18個轉錄姓名及單一觀眾的15:10／約1,000人記述。報告自稱人名聽取可能錯誤，故17個成員候選不計數且不加在籍日期，另1名姓名待解析。H85研究-only，詳見[Team B甄選與初公開研究](docs/research/akb-2006-team-b-audition-and-first-reveal.md)。`);

const readmeSummary = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.memberEvents}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${targetDistribution.target_8}／${targetDistribution.target_5}／${targetDistribution.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H85回補2005–2009劇場、紅白、海外活動、地方媒體、ひまわり組、《RIVER》、雜誌零售、館外演唱會及Team B候補生公開研究；H82播出完成、H83實際購買、H84個別玩家到場及H85候補名單直讀／玩家進場均未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H80ひまわり組研究](docs/research/akb-2007-himawarigumi-opening.md)、[H81福岡入口研究](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)、[H82 2006地方電視排程研究](docs/research/akb-2006-regional-tv-program-schedule.md)、[H83雜誌與劇場特典研究](docs/research/akb-2006-magazine-theater-photo-bonus.md)、[H84日本青年館首次演唱會研究](docs/research/akb-2006-first-nippon-seinenkan-concert.md)、[H85 Team B甄選與初公開研究](docs/research/akb-2006-team-b-audition-and-first-reveal.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
upsertLine('README.md', (row) => row.startsWith('研究資料更新至2026-10-26'), readmeSummary);

console.log(JSON.stringify({ totals, matrixTotals, research_validation: summary.research_validation, latest_batch: summary.implementation.latest_batch }, null, 2));
