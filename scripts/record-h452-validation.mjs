import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8'), write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8'), json=p=>JSON.parse(read(p));
const must=(ok,message)=>{if(!ok)throw Error(message);};
const replaceBetween=(s,a,b,r,label)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);must(i>=0&&j>i,label+' anchors missing');return s.slice(0,i)+r+s.slice(j);};

const result=json('output/r15/research-validation.json'), summary=json('output/r15-summary.json');
must(result.passed===460&&result.failed===0&&summary.latest_research_batch==='H452'&&summary.sources===1882&&summary.claims===1950&&summary.group_event_research_rows===1434&&summary.member_event_candidates===4913&&summary.known_verified_member_year_records===1240&&summary.member_date_evidence_facts===3310&&summary.history_matrix_rows===440&&summary.history_matrix_checks===439&&summary.history_matrix_gaps===422,'H452 validator artifact or corpus totals mismatch.');
const acceptance='5來源／7主張／5個新增群體事件（另補充既有十站巡演公告）／25筆具名成員題材（16名實演報導角色、5名後半巡演選拔新增者、4個具名公開場面）；新增0個人年、更新17年、17筆日期presence、0身份。';
const totals='總庫1882／1950／1434／4913；421身份／1240點狀人年（完整分母unknown）／3310日期；矩陣440／439／422 gap。';
const validation='node scripts/validate-r15-research.mjs：460/460 PASS、0 FAIL（R15研究資料與凍結v0.11完整性檢查，不代表模擬或瀏覽器實玩）。';
const researchOnly='research-only；runtime／存檔／replay／凍結v0.11未改。';

let report=read('docs/research/akb-2019-fukuoka-tour-late-summer-access-and-stage-moments-h452.md');
must(report.includes('研究驗收待跑。'),'H452 report pending marker missing.');report=report.replace('研究驗收待跑。',validation);

let progress=read('PROGRESS.md');
progress=replaceBetween(progress,'## H452研究批次','## H451研究批次','## H452研究批次\n\n- [x] '+acceptance+totals+' '+validation+' '+researchOnly+'\n- 官方先行抽選、當日券、物販、チャン玉／チャングラ與單篇同期演出報導分層保存。當日券需現金與本人確認；無票物販／昼場遊戲入口不等於免費或保證有貨／中獎。TRENVE報2,600人未交代方法與分母。\n- 成員題材全部配對既有canonical identity；大家志津香是報導所述觀眾席成員，不列入16名演出者。完整人年分母仍unknown。\n- 下一步：沿2019巡演時間線核查9月4日愛知場，先查重官方票務及遊戲規則，再找獨立as-run材料。','PROGRESS');

let tasks=read('TASKS.md');
tasks=replaceBetween(tasks,'## H452研究整理／驗收待跑','## H451完成／已驗收','## H452完成／已驗收\n\n- [x] '+acceptance+totals+' '+researchOnly+'\n- [x] '+validation+'\n- [x] 區分預定名單、同期媒體所報實演、當日券、物販及付費遊戲；保留人年分母、媒體人數口徑、售票庫存／抽選率及遊戲勝率未知。\n- [ ] H453：核查2019-09-04愛知巡演場，沿用共通規則來源，只新增該場特有規則與具來源as-run素材。','TASKS');

let readme=read('README.md');
readme=replaceBetween(readme,'## 最新研究批次｜H452','\n\n## 最新研究批次｜H451','## 最新研究批次｜H452\n\n- [x] '+acceptance+totals+' '+validation+' '+researchOnly+'詳見[H452](docs/research/akb-2019-fukuoka-tour-late-summer-access-and-stage-moments-h452.md)。\n\n> 這是研究資料驗收，不代表新事件已接入或實玩。');

let index=read('RESEARCH_REPORT.md');
index=replaceBetween(index,'### H452｜2019福岡巡演：入場與內容的多重路線','### H451｜2019神奈川Team B／Team 4雙場與チャン玉／チャングラ','### H452｜2019福岡巡演：入場與內容的多重路線\n\n- '+acceptance+totals+' '+validation+' '+researchOnly+'詳見[H452研究稿](docs/research/akb-2019-fukuoka-tour-late-summer-access-and-stage-moments-h452.md)。\n\n','RESEARCH_REPORT');

let handoff=read('CODEX_HANDOFF.md');
handoff=replaceBetween(handoff,'## Latest checkpoint — H452','## Previous checkpoint — H446','## Latest checkpoint — H452\n- '+acceptance+'\n- '+totals+' '+validation+'\n- Official 8/7 lineup/presale and a single-source TRENVE as-run report remain separate; 16 named performers plus four individual public moments. 大家志津香 is the reported audience/encore caller, not one of the 16 performers.\n- Same-day ticket: 6,800円+400円 issue fee, cash only, first-come/time/ID limits; ticketless goods purchase is reported but the exact timetable image was not transcribed; 500円 onechance grants an attempt with no stated odds or guaranteed prize.\n- '+researchOnly+' Next: check 2019-09-04 Aichi coverage and avoid duplicating tour-wide terms already sourced.','CODEX_HANDOFF');

let debug=read('DEBUG_HANDOFF.md');
debug=replaceBetween(debug,'## Current checkpoint — after H452','## Previous checkpoint — after H446','## Current checkpoint — after H452\n- '+acceptance+'\n- '+validation+'\n- '+researchOnly+' No build/game/browser tests. Preserve TRENVE single-report attribution and the 16-person performer versus 大家志津香 audience-role distinction.\n- Next: research 2019-09-04 Aichi with cross-source and duplicate checks.','DEBUG_HANDOFF');

summary.latest_research_validator_result={command:'node scripts/validate-r15-research.mjs',passed:460,failed:0,scope:result.scope};
summary.research_validation_passed=460;summary.research_validation_failed=0;summary.research_validation_note='460/460 PASS after H452; research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.';
summary.latest_batch_note='H452 2019-08-31 Fukuoka national tour. Five sources/seven claims: official planned roster and lottery, TRENVE single-source as-run setlist/remarks/estimate, separate same-day cash ticket, goods and ¥500 onechance routes. 25 member rows, 0 new point-years, 17 updated years, 17 date-presence facts, zero identities. Unknown attendance method, individual access, day-ticket inventory, exact goods timetable, game odds and outcomes. Research-only; runtime/save/replay/frozen v0.11 unchanged.';

write('docs/research/akb-2019-fukuoka-tour-late-summer-access-and-stage-moments-h452.md',report);write('PROGRESS.md',progress);write('TASKS.md',tasks);write('README.md',readme);write('RESEARCH_REPORT.md',index);write('CODEX_HANDOFF.md',handoff);write('DEBUG_HANDOFF.md',debug);write('output/r15-summary.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({recorded:'H452',passed:result.passed,failed:result.failed,sources:summary.sources,claims:summary.claims,group_events:summary.group_event_research_rows,member_topics:summary.member_event_candidates,point_years:summary.known_verified_member_year_records,date_facts:summary.member_date_evidence_facts,matrix:{rows:summary.history_matrix_rows,checks:summary.history_matrix_checks,gaps:summary.history_matrix_gaps},research_only:true,runtime_save_replay_frozen_v011_changed:false},null,2));
