import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n','utf8');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const files=['config/qa/history-interaction-matrix.json','output/r15-summary.json'];
const dir='output/h732/pre-correction-h347-boundary-2026-11-23';
fs.mkdirSync(dir,{recursive:true});
const manifest=[];
for(const file of files){const dest=path.join(dir,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(file,dest);manifest.push({path:file,sha256:hash(file),backup_sha256:hash(dest)});}
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n','utf8');

const matrixPath=files[0],matrix=read(matrixPath),prior=read(path.join('output/h732/prewrite-2026-11-23',matrixPath));
const oldH347=prior.rows.find(x=>x.id==='H347');
const index=matrix.rows.findIndex(x=>x.id==='H347');
if(!oldH347||index<0||matrix.rows.some(x=>x.id==='H732'))throw new Error('Unexpected H347/H732 matrix state');
matrix.rows[index]=oldH347;
matrix.rows.push({
  id:'H732',
  subject:'2010《Beginner》優秀作品賞與2011《フライングゲット》大賞回聲的消息選擇與個人記憶',
  year_range:'2010-11-20/2011-12-30',
  claim_ids:['AKB15-C1451','AKB15-C1452','AKB15-C968'],
  claim_source:'data/research/2026-10-25-akb-milestones/claims.json',
  research_status:'2010提名與結果重用H347既有來源；2011「フライングゲット」大賞沿用協會官方S972。2026-11-23直接重開S1444/S1445/S1446/S972；新新聞moment與選項只作玩家接觸／記憶分支。',
  runtime_status:'partial_mechanism',
  runtime_verified:false,
  partial_mechanism_verified:false,
  tested_engine:'growth-0.82.0 code-wired; static inspection only',
  acceptance_contract:'沿用2010-11-20《Beginner》十項優秀作品賞候選與2010-12-30結果moment；另加2011-12-30官方《フライングゲット》大賞消息。明確分開類別獎與最高大賞，會前TBS預定直播不當作實際收視。提供免費保存、比較、延期、個人反思及略過選項；新飯可從2011結果入坑。學齡、輪班／工作、家庭與所在地只影響虛構玩家讀報時點，不推定地區廣播可達、到場、成員出席／私訊、普遍粉絲感受或玩家消費投票。2011回聲只有先前有個人遊戲記憶才出現。中央事件維持research_only；不新增成員名冊、人年或credit。',
  evidence:['AKB15-S1444','AKB15-S1445','AKB15-S1446','AKB15-S972','AKB15-C1451','AKB15-C1452','AKB15-C968','akb-2010-beginner-record-award-nomination','akb-2010-beginner-record-award-result','akb-2011-flying-get-record-award-result','src/world/akb-moments-v72.ts','src/sim/akb-life.ts','src/sim/engine-v81.ts','src/sim/akb-life-v81.ts','src/sim/engine.ts','src/sim/save.ts'],
  notes:'Static code-wired only. Does not amend H347 research-only source/event status; no gameplay or save/replay acceptance.'
});
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.partial_mechanism++;
matrix.date='2026-11-23';
write(matrixPath,matrix);

const summaryPath=files[1],summary=read(summaryPath),c=matrix.counts;
summary.history_matrix_rows=c.rows;summary.history_matrix_checks=c.checks;summary.history_matrix_gaps=c.gap;summary.history_matrix_partial_mechanism=c.partial_mechanism;summary.history_matrix_reference_study_only=c.reference_study_only;summary.history_matrix_full=c.fully_verified_contracts;
summary.history_matrix_gap=c.gap;summary.history_matrix_partial=c.partial_mechanism;summary.history_matrix_reference_only=c.reference_study_only;
summary.current_history_matrix={rows:c.rows,checks:c.checks,fully_verified_contracts:c.fully_verified_contracts,partial_mechanism:c.partial_mechanism,gap:c.gap,reference_study_only:c.reference_study_only,runtime_verified_contracts:c.runtime_verified_contracts};
write(summaryPath,summary);
console.log(`Restored H347 gap; added H732 row. History ${c.rows}/${c.checks}/${c.partial_mechanism}/${c.gap}/${c.reference_study_only}/0.`);
