import {workloadContext} from './workload';
import {studentWorkContext} from './student-work';
import {age,DOMAINS,type State} from '../sim/engine';
import { formatLifeMoney } from '../sim/annual-life';

const pausedReason={money:'預算不足',time:'時間不足',energy:'需要休息'};
export function learningSummary(s:State):string|null {
  const c=s.learning;if(!c)return null;
  return c.status==='active'?`正在累積${DOMAINS[c.domain]}經驗；進度 ${c.completed}/6 個參與月份。`:
    `${DOMAINS[c.domain]}進修暫停：${pausedReason[c.status]}。已完成 ${c.completed}/6 個參與月份，已學到的能力保留。`;
}
export function resourceContext(s:State):{title:string;text:string}[] {
  const notes=[];const peak=workloadContext(s);if(peak)notes.push(peak);const work=studentWorkContext(s);if(work)notes.push(work);const c=s.learning;
  if(c&&c.status!=='active'){
    const cause={money:'先應付基本生活與現有缺口，再預留課程費',time:'未能留出課程需要的 4 小時',energy:'未達參與課程所需的體力 20'}[c.status];
    notes.push({title:`${DOMAINS[c.domain]}進修暫停 · ${pausedReason[c.status]}`,
      text:`已完成 ${c.completed}/6 個參與月份，已學到的能力保留。上次月度結算${cause}；暫停月份不扣課程費。${s.ended?'已到資料截止日，進度保留在回顧中。':'下個月會重新檢查時間、預算和體力。'}`});
  }
  if(age(s)>=18&&s.income<s.livingCost)notes.push({title:`目前收支每月不足 ${formatLifeMoney(s, s.livingCost-s.income)}`,
    text:`每月收入 ${formatLifeMoney(s, s.income)}，生活費 ${formatLifeMoney(s, s.livingCost)}。日常開支會先用儲蓄支付。可以重新安排工時、家用或進修，留出下次活動的旅費。`});
  return notes;
}
