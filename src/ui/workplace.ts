import type {State} from '../sim/engine';
import {workplaceLabel,WORKPLACE_RULES} from '../sim/workplace';

export function workplaceDetails(s:State):string[]{
  const w=s.workplace;if(!s.job||!w)return [];
  return [workplaceLabel(w),
    `這份工作的條件由 ${w.startedAt} 起記錄。職業名稱相同，職場安排仍可不同。`,
    w.next?`已安排下個完整月份${w.next==='advance'?'起預早確認班表':'起返回原排班方式'}；本月已用時間及空檔不退還。`:
      w.advance?'正在按已協商的預早班表安排；可於下次檢視選擇返回原排班。':'目前按這個職場原有方式排班。',
    w.lastRequest==='declined'?'上次預早排班要求未獲同意；沒有減薪、罰款或直接改變你的粉絲參與。':
      w.lastRequest==='accepted'?'上次已同意預早排班；這不代表保證活動當日有空。':'排班協商與減時／減薪安排分開。',
    `每 ${WORKPLACE_RULES.reviewMonths} 個月可檢視；職場每 ${WORKPLACE_RULES.policyMonths} 個月重新檢查協商空間。既有協議不會因此自動撤回。`,
    '排班、通知期及協商結果為遊戲假設，非各國歷史就業制度。協商只減少臨時調動負擔，不增加收入，也不給予正式活動入場資格。'];
}
