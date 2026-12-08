import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const write=(p,s)=>writeFileSync(resolve(root,p),s,'utf8');
const json=p=>JSON.parse(read(p));
const base='data/research/2026-10-25-akb-milestones';
const counts={sources:json(base+'/sources.json').length,claims:json(base+'/claims.json').length,events:json(base+'/events.json').length,members:json(base+'/member-events.json').length};
const matrix=json('config/qa/history-interaction-matrix.json');
const coverage=json('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const validation=json('output/r15/research-validation.json');
if(counts.sources!==1239||counts.claims!==1233||counts.events!==998||counts.members!==3708||coverage.counts.known_verified_member_year_records!==955||coverage.counts.verified_member_year_denominator!==null||matrix.counts.rows!==233||matrix.counts.checks!==232||matrix.counts.gap!==216||validation.passed!==232||validation.failed!==0) throw Error('H232 finalization requires the exact 232/232 validator pass and current corpus counts.');
const task='- [x] H232 (2026-11-03)：核《10年桜》官方發售資料、ORICON第3位／61週與DMM tie-up、IPSJ回顧表初日2.9／初週6.6／累積12.5萬、ORICON同期搜尋索引初日2.8萬（直連cache miss），保留2.8／2.9差異；RIAJ Gold為累計正味出貨10萬門檻，但本輪未核到單曲個別證書。「十万桜／10万桜」精確用語未核實，不當成已確立飯圈稱呼。補2019 AKBINGO播出／六名Team 8預告候選、ラクーア六名表演者與横山由依姐姐介紹AKB的公開回憶，以及Team 8五週年11人演出／2014合宿回響。新增9來源／6主張／4群體事件／24成員題材（6名節目預告仍scheduled-only）；18名已確認演出／center者補日期限定活動切片，新增11個去重人年（944→955），完整分母unknown。總數1239來源、1233主張、998群體事件、3708成員候選；矩陣233列（232檢查／216缺口／16局部／1參考／0完整），research validator 232/232 PASS。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H232研究稿](docs/research/akb-2009-10nen-sakura-release-and-decade-memory-h232.md)。';
const nextTask='- [ ] H233 延伸2009年學校／家庭／地方媒體的新飯入口：查證《涙サプライズ！》生日應援商品、握手或劇場活動規則、地方可及性及不同年齡玩家的可知時間；探索歌曲、生日企劃、同學分享與總選初期的交叉回響，不只以銷量或選舉為主題，也不把單一案例泛化。';
const next='下一步：H233延伸2009年學校／家庭／地方媒體的新飯入口，查證《涙サプライズ！》生日應援商品、握手或劇場活動規則、地域可及性及不同年齡玩家的可知時間，再設計可略過、延後與回流分支；所有遭遇仍research-only。';
for(const p of ['PROGRESS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md']){
 let s=read(p);const re=/^- \[x\] H231 \(2026-11-03\)：[^\r\n]*/mu;
 if(!s.includes('- [x] H232 (2026-11-03)：')){if(!re.test(s))throw Error('H231 insertion point missing in '+p);s=s.replace(re,task+'\n$&');}
 s=s.replace(/^下一步：H232[^\r\n]*/mu,next);write(p,s);
}
{
 let s=read('TASKS.md');const re=/^- \[ \] H232[^\r\n]*/mu;
 if(!re.test(s))throw Error('Pending H232 task missing.');
 s=s.replace(re,task+'\n'+nextTask);
 s=s.replace(/^- \[x\] 最新總數：[^\r\n]*/mu,'- [x] 最新總數：1239來源、1233主張、998團體事件、3708成員事件候選；49列cohort索引、955個已核人年，完整人年分母unknown。H232新增9來源／6主張／4團體事件／24成員題材、11個去重人年；矩陣233列（216缺口／16局部／1參考／0完整），research validator 232/232 PASS。');
 write('TASKS.md',s);
}
{
 let s=read('README.md');
 s=s.replace(/^> 研究狀態：[^\r\n]*/mu,'> 研究狀態：R15累積1239來源、1233主張、998團體事件、3708成員事件候選；49列cohort索引、955個已核人年，人年完整分母unknown。H232核《10年桜》發售／榜單／出貨認證口徑及2019年三個後來回響；「十万桜」未核實，Team 8節目預告與實際播出名單分開。矩陣233列（216缺口／16局部／1參考／0完整），research validator 232/232 PASS。全部research-only，未接runtime／存檔。');
 s=s.replace(/^研究資料更新至2026-11-03[^\r\n]*/mu,'研究資料更新至2026-11-03，歷史事件資料截止2026-10-23。H232補《10年桜》官方發售與ORICON產品資料、初日2.8／2.9差異、初週／回顧累積榜單及RIAJ淨出貨認證口徑；個別證書與「十万桜」稱呼都未核實。新增2019 AKBINGO、ラクーア和Team 8五週年素材。累積1239來源、1233主張、998團體事件、3708成員候選、955已核人年；完整人年分母unknown。History matrix 233列（16局部／216缺口／1參考／0完整；計數欄232），research validator 232/232 PASS。全部research-only，runtime／存檔／replay／0.11未改；詳見[H232研究稿](docs/research/akb-2009-10nen-sakura-release-and-decade-memory-h232.md)、[當前交接](CODEX_HANDOFF.md)。');
 write('README.md',s);
}
{
 let s=read('SOURCE_INVENTORY.md');
 s=s.replace(/^最新總數：[^\r\n]*/mu,'最新總數：1239來源、1233主張、998團體事件、3708成員事件候選；49列cohort索引、955個已核人年，人年完整分母unknown。History matrix 233列（16局部／216缺口／1參考／0完整；計數欄232）；research validator 232/232 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。');
 const anchor='### 第2回全日本アニソングランプリ得主與地域媒體路徑（H231；新增S1229–S1231／C1225–C1227）';
 const section='### 《10年桜》發售統計與十週年回響（H232；新增S1232–S1240／C1228–C1233）\n\n- [AKB48官方目錄](https://www.akb48.co.jp/about/discography/detail_cd/media_id-36/)與[ORICON作品頁](https://www.oricon.co.jp/prof/385015/products/804291/1/)核發售日、榜單第3／61週及商品資料；[IPSJ回顧表](https://ipsj.ixsq.nii.ac.jp/record/94689/files/IPSJ-CH13099004.pdf)列初日2.9／初週6.6／累積12.5萬。ORICON同期文章直連cache miss但搜尋索引列初日2.8萬，差異未解。\n- [RIAJ](https://www.riaj.or.jp/data/gd/)以累計正味出貨、會員公司申請認證，Gold門檻10萬；《10年桜》個別證書本批未直接核實。「十万桜／10万桜」精確用語未核實，不把搜尋不到當作不存在。\n- [日本テレビ](https://www.ntv.co.jp/AKBINGO/onair/index_6.html)確認2019-03-05《10年桜》十週年版及宮崎美穂center；[Team 8預告](https://www.akb48team8.jp/news/list/20190301-219750295841342.php)六人仍作scheduled-only。[WalkerPlus](https://www.walkerplus.com/article/182925/)記ラクーア六人演出及横山由依姐姐介紹AKB的公開回憶；[Music Culture](https://www.music-culture.info/1075/)列五週年11人演出與2014年合宿回響。新增4群體事件／24成員題材及11去重人年，research-only。詳見[H232研究稿](docs/research/akb-2009-10nen-sakura-release-and-decade-memory-h232.md)。\n\n';
 if(!s.includes('（H232；新增S1232–S1240／C1228–C1233）')){if(!s.includes(anchor))throw Error('H232 inventory anchor missing');s=s.replace(anchor,section+anchor);}
 write('SOURCE_INVENTORY.md',s);
}
{
 const p='output/r15-summary.json',s=json(p),note='H232 separates the official release and ORICON chart record, rounded IPSJ chart values, snippet-only ORICON day figure, and RIAJ net-shipment certification criteria. The exact 十万桜 nickname and title-specific RIAJ certificate remain unknown. It adds the 2019 AKBINGO aired Miyazaki center record with six advance-only Team 8 candidates, the LaQua six-person event and attributed Yokoyama sibling-introduction recollection, and the Team 8 fifth-anniversary eleven-person performance linked to 2014 camp selection. Research-only; no runtime/save/replay/frozen 0.11 changes.';
 Object.assign(s,{date:'2026-11-03',sources:1239,claims:1233,group_event_research_rows:998,member_event_candidates:3708,history_matrix_rows:233,history_matrix_checks:232,history_matrix_gaps:216,history_matrix_partial:16,history_matrix_partial_mechanism:16,history_matrix_reference_only:1,history_matrix_full:0,known_verified_member_year_records:955,verified_member_year_denominator:null,latest_research_batch:'H232',latest_research_batch_note:note,latest:note,latest_batch_sources_added:9,latest_batch_claims_added:6,latest_batch_group_events_added:4,latest_batch_member_event_rows_added:24,latest_batch_scheduled_only_member_candidates:6,latest_batch_new_member_years:11,latest_batch_new_member_year_names:['坂口渚沙','人見古都音','佐藤七海','山田菜々美','太田奈緒','宮里莉羅','服部有菜','吉川七瀬','小田えりな','横道侑里','宮崎美穂'],latest_batch_runtime_changed:false,current_history_matrix:{rows:233,checks:232,fully_verified_contracts:0,partial_mechanism:16,gap:216,reference_study_only:1},research_validation_note:'node scripts/validate-r15-research.mjs: 232 passed, 0 failed; research-data integrity only, not a playthrough or simulation test.',research_validation:{command:'node scripts/validate-r15-research.mjs',result:'PASS',passed:232,failed:0,artifact:'output/r15/research-validation.json'},h232_sources_added:9,h232_claims_added:6,h232_group_events_added:4,h232_member_event_rows_added:24,h232_scheduled_only_member_rows:6,h232_new_member_years_added:11,h232_new_member_year_names:['坂口渚沙','人見古都音','佐藤七海','山田菜々美','太田奈緒','宮里莉羅','服部有菜','吉川七瀬','小田えりな','横道侑里','宮崎美穂'],h232_runtime_changed:false});
 if(s.implementation&&'source_count'in s.implementation)s.implementation.source_count=1239;
 if(s.implementation&&'claim_count'in s.implementation)s.implementation.claim_count=1233;
 write(p,JSON.stringify(s,null,2)+'\n');
}
console.log('H232 progress, task ledger, source inventory, README, handoffs and summary synchronized to 232/232 PASS.');
