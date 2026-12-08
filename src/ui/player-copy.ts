import { hasStoryJournal } from '../sim/journal-editions';
import { formatLifeMoney } from '../sim/annual-life';
import type { Choice, State } from '../sim/engine';

const entities: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};

export function escapeText(text: string): string {
  return text.replace(/[&<>"']/g, character => entities[character]);
}

/** Apply present-day display wording to text from both current and saved lives. */
export function playerText(text: string, state?: State): string {
  const story = text
    .replace(/虛構(?:的)?(?=朋友|飯友|同學|同好|同儕|玩家|家人)/gu, '')
    .replace(/（虛構）/gu, '');
  if (!state) return story;
  const priced=hasStoryJournal(state.version) && state.annual ? story.replace(/(票費|活動月旅費|已付票費) (\d+(?:\.\d+)?)(?![\d.]|\s*生活單位)/gu, (_match,label,amount) => label+' '+formatLifeMoney(state, Number(amount))) : story;
  return priced
    .replace(/([0-9]+(?:\.[0-9]+)?)\s*生活單位/gu,
      (_amount, units: string) => formatLifeMoney(state, Number(units)))
    .replace(/(月入|每月收入|兼職收入|收入合計|收入|基本生活費|生活費|現有儲蓄|家用|材料|花費) (\d+)(?=$|[／；，。、])/gu,
      (_amount, label: string, units: string) => label + ' ' + formatLifeMoney(state, Number(units)));
}

export function presentChoiceCost(state: State, choice: Choice): string {
  const costs = [
    choice.cost > 0 ? '花費 ' + formatLifeMoney(state, choice.cost) : '',
    choice.time > 0 ? choice.time + ' 小時' : '',
    choice.leave > 0 ? choice.leave + ' 日空檔' : '',
  ];
  if (!choice.cost && !choice.time && !choice.leave) return '毋須花費';
  if (!choice.cost) costs[0] = '免費';
  return costs.filter(Boolean).join(' · ');
}
