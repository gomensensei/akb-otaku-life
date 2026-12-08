import type {State} from '../sim/engine';
type Culture=NonNullable<State['familyCulture']>;

export function familyCultureLabel(c:Culture):string {
  if(!c.akbInterest)return c.knownSince?'家人暫時少了關注 AKB48':'尚未形成這份家庭興趣';
  if((c.returns??0)>0)return '家人再次關注 AKB48';
  return c.presentAtBirth?'出生時已有人關注 AKB48':'家人後來開始關注 AKB48';
}
export function familyCultureChanges(c:Culture):string|null {
  if(c.lastChanged===undefined)return null;
  if(!c.lastChanged)return '家人的關注近況尚未改變。';
  return `最近變化 ${c.lastChanged}；淡出 ${c.pauses??0} 次，再接觸 ${c.returns??0} 次。首次接觸與一起留下的印象仍保留。`;
}
