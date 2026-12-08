import type {State} from '../sim/engine';
import {fandomLabel} from '../sim/akb-life';
import {akbMoment} from '../world/akb-moments-v108';
import {akbMember} from '../world/akb-members-v52';
import {formatLifeMoney} from '../sim/annual-life';
import {FAN_HANDSHAKES} from '../world/fan-handshakes';

function earnedJourneyTitles(s:State):string[]{
  const a=s.akb;if(!a)return [];
  const years=new Set(a.memories.map(memory=>memory.observed.slice(0,4)));
  const titles:string[]=[];
  if(a.memories.length)titles.push('初次相遇｜把一段公開消息留成自己的記憶');
  if(a.memberFocus?.length)titles.push('名字寫進手帳｜記下想繼續認識的成員');
  if(a.draws.some(draw=>draw.count>0))titles.push('抽選手帳｜送出過一次模擬申請');
  if(a.visits.some(visit=>visit.kind==='theater'))titles.push('劇場帰り｜曾把一場劇場行程走完');
  if(a.visits.some(visit=>visit.kind==='concert'))titles.push('大舞台の帰り道｜曾完成一次演唱會行程');
  if(a.memories.some(memory=>memory.echoed))titles.push('舊記憶再敲門｜一段曾經的接觸在後來再次出現');
  if(years.size>=3)titles.push('三年回憶｜在三個不同年份留下接觸記錄');
  if(a.projects.length)titles.push('應援手帖｜把興趣放進筆記、練習或創作');
  return titles;
}

export function akbDetails(s:State):string[]{
  const a=s.akb;if(!a)return [];
  const titles=earnedJourneyTitles(s);
  const shelf = s.fanLife ? Object.entries(s.fanLife.copies).filter(([,count]) => count>0)
    .map(([title,count]) => `《${title}》×${count}`).join('、') : a.cds.map(id=>akbMoment(id)?.title??id).join('、');
  const handshakeVisits = s.fanLife?.recall.filter(item => item.kind==='show').length ?? 0;
  const planned = FAN_HANDSHAKES.find(event=>event.id===s.fanLife?.reserved);
  return [fandomLabel(s),
    `歷程稱號（${titles.length}）：${titles.join('；')||'尚未解鎖。稱號按實際走過的路徑形成，沒有消費排名。'}`,
    ...(a.scheduled?[`已整理：${a.scheduled.pool.title}，待${a.scheduled.submitAt}開放才送出${a.scheduled.count}場遊戲申請；尚未知道結果。`]:[]),
    ...(a.booking?[`已為「${a.booking.pool.title}」保留 ${a.booking.pool.eventMonth} 的名額，票費 ${formatLifeMoney(s, a.booking.paid)} 已付。到時再安排交通、請假。`]:[]),
    ...(planned?[`你已為 ${planned.date} 的${planned.place}握手會留起參加券。`]:[]),
    ...(!a.booking&&!planned?['目前沒有保留的現場行程。']:[]),
    `唱片架上有${shelf||'零張唱片'}。`,
    `接觸消息 ${a.memories.length} 次，抽選 ${a.draws.length} 輪。劇場及演唱會成行 ${a.visits.length} 次，握手會成行 ${handshakeVisits} 次。`,
    ...(a.memberFocus?.length?[`想多認識的公開成員：${a.memberFocus.map(item=>`${akbMember(item.memberId)?.nameJa??item.memberId}（自${item.firstNotedAt}）`).join('、')}。這是玩家興趣紀錄，不代表正式單推或成員私人回應。`]:[]),
    ...a.memories.slice(-3).map(m=>`${m.observed}：${akbMoment(m.id)?.title??m.id}${m.echoed?'（後來再回想過）':''}`),
    ...a.visits.slice(-3).map(v=>`${v.date}：${v.kind==='concert'?'演唱會':'劇場'}行程（虛構玩家紀錄）`),
    `應援／筆記／語言練習：${a.projects.length} 段，不是粉絲排名。`,
    '抽選率、模擬檔期、生活單位與月度請假代理均為遊戲設定；沒有連接真實票務。',
  ];
}
