import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8'), write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8'), json=p=>JSON.parse(read(p));
const must=(ok,message)=>{if(!ok)throw Error(message);};
const replaceBetween=(s,a,b,r,label)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);must(i>=0&&j>i,label+' anchors missing');return s.slice(0,i)+r+s.slice(j);};

const result=json('output/r15/research-validation.json'), summary=json('output/r15-summary.json');
must(result.passed===461&&result.failed===0&&summary.latest_research_batch==='H453'&&summary.sources===1885&&summary.claims===1955&&summary.group_event_research_rows===1439&&summary.member_event_candidates===4929&&summary.known_verified_member_year_records===1240&&summary.member_date_evidence_facts===3310&&summary.history_matrix_rows===441&&summary.history_matrix_checks===440&&summary.history_matrix_gaps===423,'H453 validator artifact or corpus totals mismatch.');
const acceptance='3新來源／5主張／5個群體事件／16筆預定成員候選（scheduled-only、不計實演題材）；0筆新增身份／人年／日期presence。';
const totals='總庫1885／1955／1439／4929；421身份／1240點狀人年（完整分母unknown）／3310日期；矩陣441／440／423 gap。';
const validation='node scripts/validate-r15-research.mjs：461/461 PASS、0 FAIL（R15研究資料索引與凍結v0.11完整性檢查，不代表模擬或瀏覽器實玩）。';
const researchOnly='research-only；runtime／存檔／replay／凍結v0.11未改。';

let report=read('docs/research/akb-2019-aichi-tour-night-stream-and-local-access-h453.md');
must(report.includes('研究驗收待跑。'),'H453 report pending marker missing.');
report=report.replace('研究驗收待跑。',validation);

let progress=read('PROGRESS.md');
progress=replaceBetween(progress,'## H453研究批次','## H452研究批次','## H453研究批次\n\n- [x] '+acceptance+totals+' '+validation+' '+researchOnly+'\n- 官方預定16人名單與用戶投稿歌單不等於實演名冊；夜場ニコ生只記公告，海外資格、實播與回放未知。愛知昼場遊戲時間已按9月2日更正為10:00–11:45。\n- 16名scheduled-only候選全部連回既有identity；沒有新身份、人年或日期presence。完整成員／人年母數仍unknown。\n- 下一步：沿巡演時間線查2019-09-12東京場，核當日兩場Team K／Team A、成員名單與不同入場路徑。','PROGRESS');

let tasks=read('TASKS.md');
tasks=replaceBetween(tasks,'## H453研究整理／驗收待跑','## H452完成／已驗收','## H453完成／已驗收\n\n- [x] '+acceptance+totals+' '+researchOnly+'\n- [x] '+validation+'\n- [x] 預定名單候選不計實演；ニコ生公告不推定實播、海外資格或回放；LiveFans用戶歌單保留準確性警語。\n- [x] 愛知昼場遊戲窗口使用官方9月2日更正值10:00–11:45；夜場17:00–18:20需持夜場票。\n- [ ] H454：查2019-09-12東京巡演兩場，將Team K／Team A預定與實演、票務及在地公開場面分開。\n\n','TASKS');

let readme=read('README.md');
readme=replaceBetween(readme,'## 最新研究批次｜H453','\n\n## 最新研究批次｜H452','## 最新研究批次｜H453\n\n- [x] '+acceptance+totals+' '+validation+' '+researchOnly+'詳見[H453](docs/research/akb-2019-aichi-tour-night-stream-and-local-access-h453.md)。\n\n> 研究索引驗收通過；未接入runtime，亦非實玩驗收。');

let index=read('RESEARCH_REPORT.md');
index=replaceBetween(index,'### H453｜2019愛知巡演：夜場直播與平日票外入口','### H452｜2019福岡巡演：入場與內容的多重路線','### H453｜2019愛知巡演：夜場直播與平日票外入口\n\n- '+acceptance+totals+' '+validation+' '+researchOnly+'官方預定名單、直播預告、物販、遊戲更正時窗與用戶投稿歌單分開；16人只作非計年候選。詳見[H453研究稿](docs/research/akb-2019-aichi-tour-night-stream-and-local-access-h453.md)。\n\n','RESEARCH_REPORT');

let handoff=read('CODEX_HANDOFF.md');
handoff=replaceBetween(handoff,'## Latest checkpoint — H453','## Previous checkpoint — H452','## Latest checkpoint — H453\n- '+acceptance+' '+totals+'\n- '+validation+'\n- Official planned roster remains separate from the user-submitted LiveFans list; all 16 schedule candidates have `member_year_counted:false`, no named as-run member facts or new point-years/date facts.\n- Dwango night stream was announced for 18:30–20:30; actual airing, viewers, territory and replay unknown. Goods can be ticketless in eligible windows; exact times remain untranscribed. Aichi day game uses the corrected 10:00–11:45 no-ticket window; night window requires the night-show ticket.\n- '+researchOnly+' Next: inspect 2019-09-12 Tokyo and preserve scheduled versus reported cast boundaries.','CODEX_HANDOFF');

let debug=read('DEBUG_HANDOFF.md');
debug=replaceBetween(debug,'## Current checkpoint — after H453','## Previous checkpoint — after H452','## Current checkpoint — after H453\n- '+acceptance+' '+totals+'\n- '+validation+'\n- '+researchOnly+' No build/game/browser tests.\n- Next: research 2019-09-12 Tokyo tour and run only the designated R15 research verifier after applying the next batch.','DEBUG_HANDOFF');

summary.latest_research_validator_result={command:'node scripts/validate-r15-research.mjs',passed:result.passed,failed:result.failed,scope:result.scope};
summary.research_validation_passed=result.passed;
summary.research_validation_failed=result.failed;
summary.research_validation_note='461/461 PASS after H453; research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.';
summary.research_validation_run_at=new Date().toISOString();
summary.latest_batch_note='H453 researches the 2019-09-04 Aichi national-tour stop. Three new sources/five claims and five group records: official goods, planned Niconico night stream, corrected ticketless day-game window and a user-submitted setlist with an explicit accuracy disclaimer. Sixteen planned member names are non-counted candidates only; no as-run named member facts, new identity, person-year or date-presence facts. Research-only; runtime/save/replay/frozen v0.11 unchanged.';

write('docs/research/akb-2019-aichi-tour-night-stream-and-local-access-h453.md',report);
write('PROGRESS.md',progress);write('TASKS.md',tasks);write('README.md',readme);write('RESEARCH_REPORT.md',index);write('CODEX_HANDOFF.md',handoff);write('DEBUG_HANDOFF.md',debug);
write('output/r15-summary.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({recorded:'H453',passed:result.passed,failed:result.failed,sources:summary.sources,claims:summary.claims,group_events:summary.group_event_research_rows,member_candidates:summary.member_event_candidates,point_years:summary.known_verified_member_year_records,date_facts:summary.member_date_evidence_facts,matrix:{rows:summary.history_matrix_rows,checks:summary.history_matrix_checks,gaps:summary.history_matrix_gaps},research_only:true,runtime_save_replay_frozen_v011_changed:false},null,2));
