import { hasStoryJournal } from './journal-editions';
import type { State } from './engine';
import type { Booking } from './akb-life';

export type ConcertPage = { text: string; recollection: string; mood: number };

export function concertPage(s:State, booking:Booking, attended:boolean):ConcertPage|undefined {
  if (!hasStoryJournal(s.version) || !s.annual || booking.pool.kind!=='concert') return;
  const shared=s.workload?.active?.shared;
  if (attended && shared) return {
    text:'散場後你在車站打開電話，給分走那一更的同事寫了句「趕到了」。想了想，又加了一句：「下次到你有約，記得出聲。」',
    recollection:'票尾背後寫着同事的名字。那天散場，你在月台答應過，下次輪到對方有約就替他留個空檔。',mood:4};
  if (attended) return {
    text:'散場後大家湧向車站。你讓過幾個趕車的人，站在路邊把票尾夾進手帳，想讓剛才那一晚再慢一點過去。',
    recollection:'翻頁時掉出一截票尾。你記起散場的人一路朝車站走，自己卻特意站在路邊多留了一會。',mood:4};
  if (booking.pool.hours>s.freeHours || booking.pool.leave>s.leave) return {
    text:'你再看一遍時鐘，還是接不上那段行程。開場那一刻，票仍平平整整夾在銀包裡。這次最捨不得的，是之前以為自己趕得上。',
    recollection:'從銀包抽出那張沒有摺過的票，你記得當時只差一段空檔。這回再圈日期，想先找誰商量班表？',mood:-4};
  if (booking.pool.travel>Math.max(0,s.savings-s.livingCost)) return {
    text:'你把車費和月底的開支再對一次，把出門的鞋收回去。手裏那張已付款的票，今天還是沒用上。',
    recollection:'票旁那行來回車費還在。你記得把鞋收回去時，給日常開支留了位置。',mood:-3};
  if (s.energy<55) return {
    text:'票早已放在袋裡。你站起來試了一下，最後還是換回家裡穿的衣服，讓身體休息。',
    recollection:'你摸到袋中的舊票，想起那次站起來又坐下去的晚上。這次準備出門，也想為回家後的自己留點力。',mood:-2};
  return {text:'你把出門那一格從日曆上圈掉。到原該散場的時間，看看家裡亮着的燈，對自己那個決定有點捨不得，也有點安心。',
    recollection:'當年圈掉行程的痕跡還在。今晚讀到這裡，你又想起散場時自己留在家中的那盞燈。',mood:1};
}
