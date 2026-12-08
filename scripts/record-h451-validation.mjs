import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8');
const json=p=>JSON.parse(read(p));
const must=(ok,message)=>{if(!ok)throw Error(message);};
const replaceBetween=(s,a,b,r,label)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);must(i>=0&&j>i,label+' anchors missing.');return s.slice(0,i)+r+s.slice(j);};

const result=json('output/r15/research-validation.json'),summary=json('output/r15-summary.json');
must(result.passed===459&&result.failed===0&&summary.latest_research_batch==='H451'&&
 summary.sources===1877&&summary.claims===1943&&summary.group_event_research_rows===1429&&
 summary.member_event_candidates===4888&&summary.known_verified_member_year_records===1240&&
 summary.member_date_evidence_facts===3293&&summary.history_matrix_rows===439&&
 summary.history_matrix_checks===438&&summary.history_matrix_gaps===421,
 'H451 validation artifact or corpus totals mismatch.');

const acceptance='2來源／5主張／4個群體事件／59筆成員題材（45筆已配對主台／開場角色，另1名未配對；3筆Team B在地段落、1筆solo、2筆Team B收尾交流、1筆吉川七瀬公開發言、3筆Team 4舞蹈挑戰、3筆Team 4生日段落、1筆Team 4收尾）；新增23個來源支持人年、更新22年、45筆日期presence、0身份。';
const totals='總庫1877/1943/1429/4888；421身份／1240點狀人年（完整分母unknown）／3293日期；矩陣439/438/421 gap。';
const validation='node scripts/validate-r15-research.mjs：459/459 PASS、0 FAIL（R15研究資料與凍結v0.11完整性檢查，不代表實玩）。';

let report=read('docs/research/akb-2019-kanagawa-tour-team-b-team4-h451.md');
must(report.includes('驗收待跑。'),'H451 report acceptance marker missing.');
report=report.replace('驗收待跑。',validation);

let progress=read('PROGRESS.md');
progress=replaceBetween(progress,'## H451研究批次','## H450研究批次',
 '## H451研究批次\n\n- [x] '+acceptance+totals+' '+validation+'research-only；runtime／存檔／replay／凍結v0.11未改。\n- Team B／Team 4媒體報導不作官方完整as-run名冊；「達家真姫宝」留原名但未配對canonical identity。500円遊戲參加物不保證中獎；1,900人數與33.3%均保留來源口徑。\n- 下一步：先查是否已有2019-08-31福岡場資料，再研究未覆蓋的巡演內容。','PROGRESS');

let tasks=read('TASKS.md');
tasks=replaceBetween(tasks,'## H451研究整理／驗收待跑','## H450完成／已驗收',
 '## H451完成／已驗收\n\n- [x] '+acceptance+totals+'research-only；runtime／存檔／replay／凍結v0.11未改。\n- [x] '+validation+'\n- [x] 保留媒體實演名單層級、付費遊戲入口條件及一名未配對名冊姓名；不推定到場、購買、中獎或完整分母。\n- [ ] H452：核對2019-08-31福岡場資料與既有同日紀錄後，補做非重複的場次研究。','TASKS');

let readme=read('README.md');
readme=replaceBetween(readme,'## 最新研究批次｜H451','\n\n## 最新研究批次｜H450',
 '## 最新研究批次｜H451\n\n- [x] '+acceptance+totals+' '+validation+'research-only；runtime／存檔／replay／凍結v0.11未改。詳見[H451](docs/research/akb-2019-kanagawa-tour-team-b-team4-h451.md)。\n\n> 這是研究資料驗收，不代表新事件已接入或實玩。');

let index=read('RESEARCH_REPORT.md');
index=replaceBetween(index,'### H451｜2019神奈川Team B／Team 4雙場與チャン玉／チャングラ','### H450｜埼玉雙場、Team A／K在地段落與昇格交接',
 '### H451｜2019神奈川Team B／Team 4雙場與チャン玉／チャングラ\n\n- '+acceptance+totals+' '+validation+'research-only；runtime／存檔／replay／凍結v0.11未改。詳見[H451研究稿](docs/research/akb-2019-kanagawa-tour-team-b-team4-h451.md)。\n\n');

let handoff=read('CODEX_HANDOFF.md');
handoff=replaceBetween(handoff,'## Latest checkpoint — H451','## Previous checkpoint — H446',
 '## Latest checkpoint — H451\n- '+acceptance+'\n- '+totals+' '+validation+'\n- Official plan: Team B 13:00 and Team 4 18:00 at カルッツかわさき; 6,800円 member presale lottery, odds unknown. Media reports show completed performances; full official as-run roster unknown.\n- Official チャン玉／チャングラ: ¥500 random sticker for a game attempt; morning route allows no concert ticket, night route requires a ticket. Inventory/results unknown; 33.3% remains a staff-attributed promotion. 達家真姫宝 remains unpaired to the canonical identity table.\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: check for existing 2019-08-31 Fukuoka coverage before selecting H452.','CODEX_HANDOFF');

let debug=read('DEBUG_HANDOFF.md');
debug=replaceBetween(debug,'## Current checkpoint — after H451','## Previous checkpoint — after H446',
 '## Current checkpoint — after H451\n- '+acceptance+'\n- '+validation+'\n- No runtime implementation or gameplay/browser tests. Runtime/save/replay/frozen v0.11 unchanged. One reported Team 4 name remains unresolved against canonical identities.\n- Next: check existing 2019-08-31 Fukuoka data before beginning H452.','DEBUG_HANDOFF');

write('docs/research/akb-2019-kanagawa-tour-team-b-team4-h451.md',report);
write('PROGRESS.md',progress);write('TASKS.md',tasks);write('README.md',readme);
write('RESEARCH_REPORT.md',index);write('CODEX_HANDOFF.md',handoff);write('DEBUG_HANDOFF.md',debug);
console.log(JSON.stringify({recorded:'H451',passed:result.passed,failed:result.failed,research_only:true,unresolved_member_name:'達家真姫宝',runtime_save_replay_frozen_v011_changed:false},null,2));
