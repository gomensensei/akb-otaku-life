import fs from 'node:fs';
const read = p => fs.readFileSync(p,'utf8');
const write = (p,s) => fs.writeFileSync(p,s,'utf8');
function replaceRequired(text, oldText, newText, label) {
  if (text.includes(oldText)) return text.replace(oldText,newText);
  if (text.includes(newText)) return text;
  throw new Error(`Missing ${label}`);
}
function replaceLine(text, rx, next, label) {
  if (rx.test(text)) return text.replace(rx,next);
  if (next.split('\n').some(line=>line&&text.includes(line))) return text;
  return text;
}
const h202='- H202（2026-10-29）：研究2015年41st《ハロウィン・ナイト》的首披露與發售，延伸至幕張工作人員版本、企業／地方／商場改編、Sanrio Puroland、武道館萬聖節演出，以及大阪簽名抽選和札幌免費舞台／握手路徑。新增19來源／13主張／15群體事件／9筆具名成員候選；沿用既有2015年度證據，新增0個已核人年（912不變、分母unknown）。公開公告、完成報道及玩家接觸分開；Sanrio活動日期以10月26日公告與當日報道為主，影片說明仍有一天差異；釧路地方版本日期也保留未解差異。首日、首週、年榜及RIAJ認證分口徑。驗收202/202 PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H202研究稿](docs/research/akb-2015-41st-halloween-night-community-campaign-h202.md)。';
const next='下一步：H203查證2015年12月8日劇場10周年、周年節點的畢業發表與42nd《唇にBe My Baby》；先與既有500円公演期、ホテルフェスティバル、cast公告及周年公演資料去重，再補來源、日期順序、成員公開工作與可及性。分清公告／實際發生／後見資料，不推定玩家到場，也不把公告直連成私人互動；未完成查證前保持research-only。';
const insertAfter=(text,anchor,content,label)=>text.includes(content.slice(0,70))?text:replaceRequired(text,anchor,anchor+content+'\n\n',label);
let p=read('PROGRESS.md');
p=insertAfter(p,'### 已完成\n\n',h202,'progress H202');
p=replaceLine(p,/^- \[ \] 下一步：研究2015年第41張單曲《ハロウィン・ナイト》及第7回選抜総選挙的候選／投票入口、速報與最終結果、地方媒體和握手後續；先沿H201的劇場盤總選序號確認時間線與規則，再分清玩家可及性、實際參與與後見回憶。$/m,'- [ ] '+next,'progress next');
p=replaceLine(p,/^- History matrix 202列（16局部／185缺口／1參考／0完整；計數欄201），研究validator 201\/201 PASS（研究資料引用、矩陣與0\.11凍結雜湊；不代表runtime或遊戲實玩）。 H173–H201均為research-only。$/m,'- History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202），研究validator 202/202 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H202均為research-only。','progress matrix');
p=replaceLine(p,/^- 最近重跑的命令：.*$/m,'- 最近執行：H202 apply、build-member-year-coverage（912個已核人年）、validate-r15-research（202/202 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。','progress commands');
write('PROGRESS.md',p);
let t=read('TASKS.md');
t=insertAfter(t,'## R15實際執行子項\n\n','- [x] '+h202.slice(2),'tasks H202');
t=replaceLine(t,/^- \[x\] 最新總數：.*$/m,'- [x] 最新總數：1101來源、1095主張、908團體事件、3381成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H202新增19來源／13主張／15群體事件／9筆具名成員候選，新增0人年。','tasks counts');
t=replaceLine(t,/^- \[x\] History matrix 202列.*$/m,'- [x] History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202），研究validator 202/202 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。','tasks matrix');
t=replaceLine(t,/^- \[ \] 下一步：研究2015年第41張單曲《ハロウィン・ナイト》及第7回選抜総選挙的候選／投票入口、速報與最終結果、地方媒體和握手後續；先沿H201的劇場盤總選序號確認時間線與規則，再分清玩家可及性、實際參與與後見回憶。$/m,'- [ ] '+next,'tasks next');
write('TASKS.md',t);
for (const [file,anchor] of [['CODEX_HANDOFF.md','## 現行狀態\n\n'],['DEBUG_HANDOFF.md','## 現行研究／建置狀態\n\n']]) {
 let s=read(file); s=insertAfter(s,anchor,h202,`${file} H202`);
 s=replaceLine(s,/^- 最新研究pack：.*$/m,'- 最新研究pack：1101來源、1095主張、908團體事件、3381成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H202新增19來源／13主張／15群體事件／9筆具名成員候選，新增0人年。',`${file} counts`);
 s=replaceLine(s,/^- History matrix 202列（16局部／185缺口／1參考／0完整；計數欄201），研究validator 201\/201 PASS（研究資料引用、矩陣與0\.11凍結雜湊；不代表runtime或遊戲實玩）。 H173–H201均為research-only。$/m,'- History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202），研究validator 202/202 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H202均為research-only。',`${file} matrix`);
 s=replaceLine(s,/^- 最近重跑的命令：.*$/m,'- 最近執行：H202 apply、build-member-year-coverage（912個已核人年）、validate-r15-research（202/202 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。',`${file} commands`);
 s=replaceLine(s,/^下一步：研究2015年第41張單曲《ハロウィン・ナイト》及第7回選抜総選挙的候選／投票入口、速報與最終結果、地方媒體和握手後續；先沿H201的劇場盤總選序號確認時間線與規則，再分清玩家可及性、實際參與與後見回憶。$/m,next,`${file} next`);
 write(file,s);
}
let r=read('README.md');
r=replaceRequired(r,'研究狀態：R15累積1082來源、1082主張、893團體事件、3372成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。 H201新增17來源／14主張／92作品候選及13群體事件；22筆成員×題材資料依既存年度紀錄計數，新增0已核人年；研究驗收201/201 PASS；未接runtime／存檔。','研究狀態：R15累積1101來源、1095主張、908團體事件、3381成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H202新增19來源／13主張／15群體事件及9筆具名成員候選，新增0已核人年；研究驗收202/202 PASS；未接runtime／存檔。','README summary');
r=replaceRequired(r,'研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H201研究2015年40th《僕たちは戦わない》的選拔與首次披露、電影式MV、各版本作品名單、握手與總選序號分流、電視節目表及不同銷量口徑。92筆是來源具名作品候選列，不是92位不同成員；22筆既有核實年度成員×題材連結可計數，新增0個在籍年。History matrix 202列（16局部／185缺口／1參考／0完整；計數欄201），研究validator 201/201 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。詳見[H201研究稿](docs/research/akb-2015-40th-bokutachi-h201.md)、[H200研究稿](docs/research/akb-2015-39th-green-flash-h200.md)及[當前交接](CODEX_HANDOFF.md)。','研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H202研究2015年41st《ハロウィン・ナイト》的首披露、企業／地方staff版本、Puroland與武道館活動、地域握手路徑及不同榜單／認證口徑。新增19來源／13主張／15群體事件／9筆具名成員候選，新增0個在籍年；地方版本與Sanrio日期差異仍明示。累積1101來源、1095主張、908群體事件、3381成員候選與912個已核人年（分母unknown）；History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202），研究validator 202/202 PASS（不代表runtime或遊戲實玩）。詳見[H202研究稿](docs/research/akb-2015-41st-halloween-night-community-campaign-h202.md)、[H201研究稿](docs/research/akb-2015-40th-bokutachi-h201.md)及[當前交接](CODEX_HANDOFF.md)。','README index');
write('README.md',r);
let inv=read('SOURCE_INVENTORY.md');
inv=replaceRequired(inv,'最新資料：1082來源、1082主張、893團體事件、3372成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。 探索姓名不是完整roster。','最新資料：1101來源、1095主張、908團體事件、3381成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。','inventory count');
inv=replaceRequired(inv,'H34／H97及H56–H201涵蓋','H34／H97及H56–H202涵蓋','inventory range');
inv=replaceRequired(inv,'以及38th《希望的リフレイン》、39th《Green Flash》和40th《僕たちは戦わない》之活動／作品／媒體路徑。','以及38th《希望的リフレイン》、39th《Green Flash》、40th《僕たちは戦わない》與41st《ハロウィン・ナイト》之活動／作品／媒體路徑。','inventory themes');
inv=replaceRequired(inv,'History matrix 202列（16局部／185缺口／1參考／0完整；計數欄201），研究validator 201/201 PASS','History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202），研究validator 202/202 PASS','inventory matrix');
const h202Inv=`### 2015年41st《ハロウィン・ナイト》：工作人員、地方改編與秋季活動（H202；S1083–S1101／C1083–C1095）\n\n- 官方唱片目錄及ORICON同期報道支持8月26日發售、7月4日《THE MUSIC DAY》首次披露；同一曲目其後出現幕張工作人員版、企業版、テレビ大分、釧路市及アル・プラザ アミ社群版本，不能把上載觀看數寫成獨立粉絲或參與人數。\n- Sanrio官方公告與同期報道支持10月26日ピューロランド活動及八名出演者；官方影片說明另寫10月25日，保留一天差異。釧路版本的影片metadata／特設頁索引亦差一天；特設頁直連目前404。武道館HALLOWEEN LIVE的門票安排與ORICON演後報道分開；札幌公告中的免費舞台、需券握手及攝影／訪問抽選不合併成單一活動門檻。\n- 大阪握手／簽名的有效券與現場抽選規則、札幌11月活動安排、ORICON首日／首週報道、2015年年榜估值及RIAJ 8月度認證分別保存；數字不是獨立購買者。索引來源包括[官方唱片目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=287&po=8)、[首次披露報道](https://www.oricon.co.jp/news/2055359/)、[Sanrio公告](https://prtimes.jp/main/html/rd/p/000000058.000007643.html)、[Puro當日報道](https://thetv.jp/news/detail/66936/)及[RIAJ認證表](https://www.riaj.or.jp/riaj/open/open-record!file?fid=573)。\n- 新增19來源／13主張／15群體事件／9筆具名成員候選，0新增已核人年；H202互動仍research-only。索引頁直連404的S1090、S1095、S1097只作locator；精確日期歧異保持未解。詳見[H202研究稿](docs/research/akb-2015-41st-halloween-night-community-campaign-h202.md)。\n\n`;
if (!inv.includes('（H202；S1083–S1101')) inv=replaceRequired(inv,'### 2015年40th《僕たちは戦わない》首次披露、電影式MV及產品分流（H201；S1066–S1082／C1069–C1082）',h202Inv+'### 2015年40th《僕たちは戦わない》首次披露、電影式MV及產品分流（H201；S1066–S1082／C1069–C1082）','inventory H202 insertion');
write('SOURCE_INVENTORY.md',inv);

const sources=JSON.parse(read('data/research/2026-10-25-akb-milestones/sources.json'));
const claims=JSON.parse(read('data/research/2026-10-25-akb-milestones/claims.json'));
const events=JSON.parse(read('data/research/2026-10-25-akb-milestones/events.json'));
const memberEvents=JSON.parse(read('data/research/2026-10-25-akb-milestones/member-events.json'));
const matrix=JSON.parse(read('config/qa/history-interaction-matrix.json'));
const validation=JSON.parse(read('output/r15/research-validation.json'));
const summary=JSON.parse(read('output/r15-summary.json'));
const c={sources:sources.length,claims:claims.length,group_events:events.length,member_event_candidates:memberEvents.length,verified_member_years:summary.member_year_coverage.known_verified_member_year_records,verified_member_year_denominator:null,matrix_rows:matrix.counts.rows,matrix_checks:matrix.counts.checks,matrix_partial:matrix.counts.partial_mechanism,matrix_gaps:matrix.counts.gap,matrix_reference:matrix.counts.reference_study_only,matrix_full:matrix.counts.fully_verified_contracts};
if(JSON.stringify([c.sources,c.claims,c.group_events,c.member_event_candidates,c.matrix_rows,c.matrix_checks,validation.passed,validation.failed])!==JSON.stringify([1101,1095,908,3381,203,202,202,0])) throw new Error(`Totals mismatch: ${JSON.stringify(c)}`);
summary.date='2026-10-29'; Object.assign(summary,{sources:c.sources,claims:c.claims,group_event_research_rows:c.group_events,member_event_candidates:c.member_event_candidates,member_years_before_rebuild:c.verified_member_years,history_matrix_rows:c.matrix_rows,history_matrix_checks:c.matrix_checks,history_matrix_gaps:c.matrix_gaps,history_matrix_partial:c.matrix_partial,history_matrix_reference_study_only:c.matrix_reference,history_matrix_full:c.matrix_full,research_validation_passed:validation.passed,research_validation_failed:validation.failed});
summary.research_validation={command:'node scripts/validate-r15-research.mjs',result:'PASS',passed:validation.passed,failed:validation.failed,artifact:'output/r15/research-validation.json'};
Object.assign(summary.implementation,{source_count:c.sources,claim_count:c.claims,early_group_event_research_rows:c.group_events,early_member_event_candidates:c.member_event_candidates,history_matrix_checks:c.matrix_checks,history_matrix_gap:c.matrix_gaps,member_years_verified:c.verified_member_years,latest_batch:'H202 researches the 2015 41st single「ハロウィン・ナイト」through the first performance, staff and regional participatory versions, Sanrio Puroland and Budokan events, regional handshake routes, and separate ORICON/RIAJ measures. It adds 19 sources, 13 claims, 15 group events and 9 named member-work candidates; no new verified member-year or runtime behavior is claimed.'});
summary.latest_research_batch={id:'H202',date:'2026-10-29',research_only:true,runtime_changed:false,sources_added:19,claims_added:13,group_events_added:15,group_events_updated:0,member_event_rows_added:9,existing_member_rows_updated:0,duplicate_draft_rows_removed:0,member_years_added:0,verified_member_year_denominator:null,artifact:'docs/research/akb-2015-41st-halloween-night-community-campaign-h202.md'};
summary.latest_research_batch_note='H202 researches the 41st single「ハロウィン・ナイト」from first performance and release through staff/company/local versions, Sanrio and Budokan events, Osaka/Sapporo participation routes, and distinct chart/certification measures. Nineteen sources, thirteen claims, fifteen group events and nine named member-work candidates were added; no verified member-year or runtime branch was added. One-day video/event date discrepancies and indexed-only official pages remain explicit. Research-only.';
Object.assign(summary,{latest_batch_member_event_rows:9,latest_batch_new_member_years:0,latest_batch_sources_added:19,latest_batch_claims_added:13,latest_batch_group_events_added:15,latest_batch_group_events_updated:0,latest_batch_duplicate_member_rows_removed:0});
fs.writeFileSync('output/r15-summary.json',JSON.stringify(summary,null,2)+'\n','utf8');
const apply=JSON.parse(read('output/r15-h202-apply-summary.json')); apply.final_totals=c; apply.research_validation={command:'node scripts/validate-r15-research.mjs',result:'PASS',passed:validation.passed,failed:validation.failed,artifact:'output/r15/research-validation.json'}; apply.note='Research-only application and document sync complete. Runtime, save/replay and frozen v0.11 files remain untouched.'; fs.writeFileSync('output/r15-h202-apply-summary.json',JSON.stringify(apply,null,2)+'\n','utf8');
console.log(JSON.stringify(c,null,2));



