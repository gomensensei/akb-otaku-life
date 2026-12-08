import type {State} from '../sim/engine';
import {workloadLabel,WORKLOAD_RULES} from '../sim/workload';

export function workloadDetails(s:State):string[]{
  const w=s.workload;if(!w)return [];
  const p=w.active;if(!p)return [`目前沒有短期工作高峰；已記錄 ${w.episodes} 段。不是每份工作或每個月份都會忙碌。`];
  return [`${workloadLabel(p)} · ${p.from} 至 ${p.until} 前`,
    s.employment?.arrangement==='leave'?'目前停工期間不額外扣高峰時間或體力，原日曆期限仍會推進。':
      `本月高峰的原定額外負擔：${p.shared?WORKLOAD_RULES.sharedHours:WORKLOAD_RULES.hours} 小時／${p.shared?WORKLOAD_RULES.sharedEnergy:WORKLOAD_RULES.energy} 體力；減時按原有係數調整。沒有額外薪酬保證。`,
    p.nextShared?(s.ended?'已到資料截止日；分攤計劃仍未生效，不延伸未來。':'已同意分攤／延後，下個完整月份才減少負擔；本月已用時間不退還。'):
      p.shared?'目前按已同意的分攤安排參與；原定期限仍保留。':p.response==='declined'?'本次分攤／延期未獲同意；沒有罰款或額外扣薪，仍可另選減時、進修或粉絲安排。':'可以在高峰抉擇決定如何安排。',
    '高峰結束只移除額外負擔，不直接補滿體力、不清除健康需要、不自動恢復已停止的課程或粉絲參與。',
    '時長、機率及資源數值是遊戲假設；不是歷史工時、法定權利、病程或實際職場預測。'];
}
export function workloadContext(s:State):{title:string;text:string}|null {
  const p=s.workload?.active;if(!p||!s.job)return null;
  const burden=s.employment?.arrangement==='leave'?'停工期間不額外扣高峰負擔':`原定額外 ${p.shared?WORKLOAD_RULES.sharedHours:WORKLOAD_RULES.hours} 小時／${p.shared?WORKLOAD_RULES.sharedEnergy:WORKLOAD_RULES.energy} 體力，減時另計`;
  return {title:`短期工作高峰 · ${workloadLabel(p)}`,text:`至 ${p.until} 前，${burden}。${p.nextShared?(s.ended?'計劃未生效，已到截止日。':'分攤下個完整月才生效，本月不退時間。'):'不保證額外薪酬；完整安排可在家人與生活展開。'}`};
}
