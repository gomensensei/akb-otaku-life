import {STUDENT_WORK_RULES, type State} from '../sim/engine';
import { formatLifeMoney } from '../sim/annual-life';

export function studentWorkSummary(s:State):string|null {
  const w=s.studentWork;if(!w||s.education!=='college')return null;
  if(!w.planned)return w.hoursUsed?'已停止往後安排；本月已完成的兼職保留':'目前沒有兼職安排';
  if(w.lastReview==='energy')return '已安排兼職；上次月結因體力暫停';
  if(w.lastReview==='time')return '已安排兼職；上次月結因時間暫停';
  return w.lastReview==='worked'?'本月已參與兼職，下次月結再檢查':'已安排兼職，下個完整月份開始檢查';
}
export function studentWorkDetails(s:State):string[] {
  const w=s.studentWork;if(!w||s.education!=='college')return [];
  return [`這個月做了 ${w.hoursUsed} 小時，已把 ${formatLifeMoney(s, w.incomeEarned)} 兼職收入存入戶口。`,
    `做過 ${w.monthsWorked} 個月兼職，一共賺了 ${formatLifeMoney(s, w.totalEarned)}。`,
    `一個月薪酬 ${formatLifeMoney(s, STUDENT_WORK_RULES.income)}，需要 ${STUDENT_WORK_RULES.hours} 小時和 ${STUDENT_WORK_RULES.energy} 體力。體力達 ${STUDENT_WORK_RULES.minEnergy} 才可以開工，每 ${STUDENT_WORK_RULES.reviewMonths} 個月可重新安排。`,
    '這些為遊戲假設，尚未按年代、地域或真實僱傭制度校準；兼職不代表取得任何活動資格。'];
}
export function studentWorkContext(s:State):{title:string;text:string}|null {
  const w=s.studentWork;
  if(!w?.planned||s.education!=='college'||!['time','energy'].includes(w.lastReview))return null;
  return {title:`在學兼職暫停 · ${w.lastReview==='time'?'時間不足':'需要休息'}`,
    text:`上次月結${w.lastReview==='time'?`未能留出 ${STUDENT_WORK_RULES.hours} 小時`:`體力未達 ${STUDENT_WORK_RULES.minEnergy}`}，這個月沒有兼職收入或工時。學業與已賺收入保留，下個完整月份再檢查；亦可在兼職檢視選擇停止。`};
}
