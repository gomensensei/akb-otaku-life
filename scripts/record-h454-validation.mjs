import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8'),write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8'),json=p=>JSON.parse(read(p));
const must=(ok,msg)=>{if(!ok)throw Error(msg);};
const replaceBetween=(s,a,b,r,label)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);must(i>=0&&j>i,label+' anchors missing');return s.slice(0,i)+r+s.slice(j);};

const result=json('output/r15/research-validation.json'),summary=json('output/r15-summary.json');
must(result.passed===462&&result.failed===0&&summary.latest_research_batch==='H454'&&summary.sources===1893&&summary.claims===1966&&summary.group_event_research_rows===1448&&summary.member_event_candidates===5006&&summary.known_verified_member_year_records===1240&&summary.member_date_evidence_facts===3348&&summary.history_matrix_rows===442&&summary.history_matrix_checks===441&&summary.history_matrix_gaps===424,'H454 validator artifact or cumulative totals mismatch.');
must(summary.latest_batch_counts.member_years_added===0&&summary.latest_batch_counts.member_event_candidates_counted===44&&summary.latest_batch_counts.scheduled_only_member_candidates===33&&summary.latest_batch_counts.date_presence_facts_added===38,'H454 member accounting mismatch.');
const acceptance='8新來源／11主張／9群體事件／77筆成員列（33預定名單不計題材、44同期報導角色與具名場面計題材）；新增0身份／0人年，更新38個既有人年／38日期presence。';
const totals='總庫1893／1966／1448／5006；421身份／1240點狀人年（完整分母unknown）／3348日期；矩陣442／441／424 gap。';
const validation='node scripts/validate-r15-research.mjs：462/462 PASS、0 FAIL（R15研究資料索引與凍結v0.11完整性檢查，不代表模擬或瀏覽器實玩）。';
const researchOnly='research-only；runtime／存檔／replay／凍結v0.11未改。';

let report=read('docs/research/akb-2019-tokyo-team-k-a-dual-show-h454.md');
must(report.includes('研究驗收待跑。'),'H454 report pending marker missing.');
report=report.replace('研究驗收待跑。',validation);

let progress=read('PROGRESS.md');
progress=replaceBetween(progress,'## H454研究批次','## H453研究批次','## H454研究批次\n\n- [x] '+acceptance+' '+totals+' '+validation+' '+researchOnly+'\n- 東京官方先行名單與當日報導分開；山田杏華是原預定名單誤列，官方更正及ORICON記錄小田えりな出演。\n- 同日Team K生日／場地回憶、Team A兩位研究生昇格、官方物販／抽選／遊戲都是條件式入口；曲目數及「サステナブル」首次演出用語保留來源衝突。\n- 33筆預定列不計個人演出；44筆同期報導公開角色／場面計題材；更新38個既有人年及38筆日期presence，未新增身份或人年。\n- 下一步：沿巡演時間線核2019-09-27千葉場，分開官方預定、同期報導、票務及票外選項。','PROGRESS');

let tasks=read('TASKS.md');
tasks=replaceBetween(tasks,'## H454研究整理／驗收待跑','## H453完成／已驗收','## H454完成／已驗收\n\n- [x] '+acceptance+' '+totals+'\n- [x] '+validation+'\n- [x] 保留33筆官方預定名單為scheduled-only；44筆同期報導實演角色／具名場面計題材；不把山田杏華誤列當作上台。\n- [x] 更新38個已存在2019人年與38筆日期presence；0身份／0新point-year。\n- [x] 保存Team K曲數及「サステナブル」首次演出兩項來源衝突，未接runtime。\n- [ ] H455：查2019-09-27千葉巡演並沿用已核過的共同票務規則。\n\n','TASKS');

let readme=read('README.md');
const readmeBatch='## 最新研究批次｜H454\n\n- [x] '+acceptance+' '+totals+' '+validation+' '+researchOnly+'官方預定、更正、報導實演、公開場面、抽選與票外活動分開；兩項來源衝突保留。詳見[H454](docs/research/akb-2019-tokyo-team-k-a-dual-show-h454.md)。\n\n> 研究索引驗收通過；未接入runtime，亦非實玩驗收。\n\n';
if(readme.includes('## 最新研究批次｜H454')){
  readme=replaceBetween(readme,'## 最新研究批次｜H454','## 最新研究批次｜H453',readmeBatch,'README H454');
}else{
  must(readme.includes('## 最新研究批次｜H453'),'README latest batch anchor missing.');
  readme=readme.replace('## 最新研究批次｜H453',readmeBatch+'## 最新研究批次｜H453');
}
const health='## 目前研究資料健康狀態（2026-11-17）\n\nH454為最新研究批次：1,893來源／1,966主張／1,448群體事件／5,006成員候選；421身份／1,240已知點狀人年（完整分母unknown）／3,348日期證據；矩陣442列／441檢查／424缺口／16部分／2僅參考／0完整。指定研究驗收器462/462 PASS、0 FAIL（R15研究資料與凍結v0.11檢查，不代表實玩）；新增內容仍為research-only，尚未接入玩法。詳見[進度](PROGRESS.md)、[交接](CODEX_HANDOFF.md)及[H454](docs/research/akb-2019-tokyo-team-k-a-dual-show-h454.md)。\n\n';
const healthStart=readme.indexOf('## 目前研究資料健康狀態');
must(healthStart>=0,'README health heading missing.');
const healthEnd=readme.indexOf('\n- [x] H431',healthStart);
must(healthEnd>healthStart,'README health section boundary missing.');
readme=readme.slice(0,healthStart)+health+readme.slice(healthEnd+1);

let index=read('RESEARCH_REPORT.md');
index=replaceBetween(index,'### H454｜2019東京Team K／Team A雙場與研究生昇格','### H453｜2019愛知巡演','### H454｜2019東京Team K／Team A雙場與研究生昇格\n\n- '+acceptance+' '+totals+' '+validation+' '+researchOnly+'官方更新名單、臨場更正、Team K生日／場地回憶、Team A研究生昇格、票外物販與付費遊戲分層；兩項來源衝突保留。詳見[H454研究稿](docs/research/akb-2019-tokyo-team-k-a-dual-show-h454.md)。\n\n','RESEARCH_REPORT');

let handoff=read('CODEX_HANDOFF.md');
handoff=replaceBetween(handoff,'## Latest checkpoint — H454','## Previous checkpoint — H453','## Latest checkpoint — H454\n- '+acceptance+' '+totals+'\n- '+validation+'\n- 33 official advance names remain scheduled-only and non-counted; 44 media-reported public stage roles/moments count; 38 existing 2019 person-years and 38 date-presence facts updated; no identity or point-year added.\n- Official correction replaces the mistakenly announced 山田杏華 with intended performer 小田えりな. Team K/Team A show times, ticket lottery, identity checks, ticketless goods, random photo prizes and conditional game access are stored.\n- ORICON/WalkerPlus Team K count discrepancy and ORICON/TRENVE「サステナブル」first-performance wording conflict remain unresolved.\n- '+researchOnly+' Next: research 2019-09-27 Chiba with official plan, contemporaneous as-run material and optional access separated.','CODEX_HANDOFF');

let debug=read('DEBUG_HANDOFF.md');
debug=replaceBetween(debug,'## Current checkpoint — after H454','## Previous checkpoint — after H453','## Current checkpoint — after H454\n- '+acceptance+' '+totals+'\n- '+validation+'\n- Designated verifier confirms research-data integrity and frozen-v0.11 consistency only; no build/game/browser tests run.\n- H454 backup: `output/r15/backups/H454-2026-11-17-preapply`.\n- Next: H455 2019-09-27 Chiba; no runtime change is authorized by this research batch.','DEBUG_HANDOFF');

summary.latest_research_validator_result={command:'node scripts/validate-r15-research.mjs',passed:result.passed,failed:result.failed,scope:result.scope};
summary.research_validation_passed=result.passed;summary.research_validation_failed=result.failed;summary.research_validation_note='462/462 PASS after H454; R15 research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.';summary.research_validation_run_at=new Date().toISOString();
summary.latest_batch_counts.member_years_updated=38;summary.latest_research_batch_counts=summary.latest_batch_counts;
summary.latest_batch_note='H454 researches the 2019-09-12 Tokyo Team K/Team A double show. Eight new sources and eleven claims cover official plan/tickets, the official last-minute mistaken Team K name correction, same-day and next-day stage reports, Komiyama’s birthday, Muto sisters’ attributed memories, two promotions after an ORICON-reported 1008 days, ticketless merchandise, 72 special photo prizes and paid game windows. Thirty-three advance names remain non-counted; 44 reported stage/public-moment rows count, with 38 existing 2019 person-years updated and 38 date facts added. Two source conflicts remain unresolved. Research-only; runtime/save/replay/frozen v0.11 unchanged.';

write('docs/research/akb-2019-tokyo-team-k-a-dual-show-h454.md',report+'\n');write('PROGRESS.md',progress);write('TASKS.md',tasks);write('README.md',readme);write('RESEARCH_REPORT.md',index);write('CODEX_HANDOFF.md',handoff);write('DEBUG_HANDOFF.md',debug);write('output/r15-summary.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({recorded:'H454',passed:result.passed,failed:result.failed,sources:summary.sources,claims:summary.claims,group_events:summary.group_event_research_rows,member_candidates:summary.member_event_candidates,point_years:summary.known_verified_member_year_records,date_facts:summary.member_date_evidence_facts,matrix:{rows:summary.history_matrix_rows,checks:summary.history_matrix_checks,gaps:summary.history_matrix_gaps},new_member_identities:0,new_point_years:0,updated_counted_person_years:38,new_date_facts:38,research_only:true,runtime_save_replay_frozen_v011_changed:false},null,2));
