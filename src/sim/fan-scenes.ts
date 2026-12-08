import { hasStoryJournal } from './journal-editions';
import type { State } from './engine';
import type { FanHandshake } from '../world/fan-handshakes';

export const hasFanScenes = (s: State) => !!s.annual && hasStoryJournal(s.version);
type Contact = {id: string; name: string};
export type SchoolLoan = 'exchanged' | 'home';
type Borrowing = Contact & {disc: string; date: string; unopened: boolean; times: number; answer?: string; school?: SchoolLoan};
type Mark = {date: string; line: string};
export type Unsent = {
  opens: string; reason: string; words: string; place: string; disc: string; folded: boolean; inDiary?: boolean;
};
export type FanScenes = {
  loans?: Record<string,Borrowing>; replyTo?: string;
  motives?: Record<string,{key: string; line: string; witness?: string}>; consider?: {id: string; name: string; old?: string; alongside?: string};
  lastHeard?: string;
  sharedPage?: Contact & {title: string; date: string; release?: string};
  marks?: Mark[];
};
export function ending(s: State, from?: string): string | null {
  const marks = s.fanLife?.scenes?.marks;
  return marks?.filter(m => !from || m.date >= from).at(-1)?.line ?? null;
}
export function mark(scenes: FanScenes, date: string, line: string): void {
  (scenes.marks ??= []).push({date,line});
}
export function listener(s: State): Contact {
  const p = s.friends.find(p => p.available);
  return p ? {id:p.id,name:p.name} : {id:'household',name:'家人'};
}
export function contactLine(s: State, c: Contact, records?: FanScenes['loans']): string {
  const last = records?.[c.id];
  if (last?.answer) return last.answer;
  if (last) return last.unopened ? c.name + '上次原封交回《' + last.disc + '》時，你們都沉默了一陣。'
    : c.name + '還記得上次聽《' + last.disc + '》時，跟你爭過哪一段最好。';
  if (c.id !== 'household') return c.name + '把手上的事放一放，看着你等你開口。';
  return s.job ? '飯菜快涼了，家人還是多坐了一陣。' : '家人把電視聲調低，讓你在飯桌旁邊講。';
}
export function lendLines(s: State, records: FanScenes['loans'], c: Contact, disc: string): string {
  const old = records?.[c.id];
  if (!old) return '你把《' + disc + '》交給' + c.name + '。「聽完，告訴我你最喜歡哪首。」你本來還想介紹下去，最後只把碟盒推近一點。';
  return contactLine(s,c,records) + (old.unopened ? '這次你先問：「現在方便借你《' + disc + '》嗎？不用趕着還。」'
    : '這次輪到你問：「《' + disc + '》裡面，會不會又是你先聽出我漏了甚麼？」');
}
export function returnDisc(s: State, scenes: FanScenes, c: Contact, disc: string, unopened: boolean, school?: SchoolLoan): string {
  const times = (scenes.loans?.[c.id]?.times ?? 0) + 1;
  const line = school === 'exchanged' && unopened
    ? '放學那天，你和' + c.name + '交換各自喜歡的東西。你一直等着再問：「《' + disc + '》裡面，你最喜歡哪首？」今天' + c.name + '把碟還你，封口仍在。「我一直想找一晚好好聽。」看着原封的盒子，你把那句問話嚥了回去。'
    : school === 'home' && !unopened ? '那天放學，你聽見同學提起店裡的活動，卻把話題帶開了。回到家把《' + disc + '》借給家人，你才問出那句「最喜歡哪首」。今天家人把碟還你，拿起客廳的遙控器：「我想把這幾秒播給你聽。」你讓出了手裡的耳機。'
    : unopened ? c.name + '把《' + disc + '》還你，膠盒還是借走那天封好的樣子。「我一直想找一晚好好聽。」話說到這裡就停了。'
    : times > 1 ? c.name + '把《' + disc + '》還你，已經在紙上寫好這回想跟你爭論的地方。你見到那張紙便笑了，這是你們第 ' + times + ' 次交換唱片。'
    : c.id !== 'household' ? c.name + '把《' + disc + '》還你，遞過來的還有一張摺過兩次的紙，「我最喜歡的地方，怕回頭忘記。」'
    : s.job ? '收工回家，《' + disc + '》已擱在你的飯碗旁。家人把碟還你，等你坐下才哼出最喜歡的那兩句，連筷子都還沒拿。'
    : '家人把《' + disc + '》還你，拿起客廳的遙控器。「你從第一首播，我是從這裡開始喜歡的。」你讓出了手裡的耳機。';
  (scenes.loans ??= {})[c.id] = {...c,disc,date:s.date,unopened,times,...(school ? {school} : {})};
  scenes.replyTo = c.id; mark(scenes,s.date,line);
  return line;
}
export function replyToLoan(s: State, scenes: FanScenes, listen: boolean): {line: string; id: string} {
  const r = scenes.loans![scenes.replyTo!];
  const answer = listen ? r.unopened
    ? '你把《' + r.disc + '》收好，改問' + r.name + '：「最近睡得好不好？」' + r.name + '沒急着道歉，終於說了這陣子在忙甚麼。'
    : '你請' + r.name + '在《' + r.disc + '》播到最喜歡的位置時叫停。原來你每次跳過的那段，正是對方一直等着的那幾秒。'
    : r.unopened ? '你只對' + r.name + '說「下次有空再聽」，回家後才承認自己其實很失落。《' + r.disc + '》放回架上，碟盒上的指印還在。'
    : '你讓' + r.name + '帶走寫着《' + r.disc + '》的紙條，沒有再推下一首。這回先記住對方的選擇。';
  const context = r.school === 'exchanged' && r.unopened ? '在學校交換喜好時，你沒想過有一天會更想知道對方過得怎樣。'
    : r.school === 'home' && !r.unopened ? '放學時沒再講下去的話題，過了這些日子，家人還接得上。' : '';
  const line = (listen ? context : '') + answer;
  r.answer = listen ? r.name + (r.unopened ? '記得你上次先問近況，沒追問為何沒有聽碟。' : '一見你便想起上次按停唱片的那幾秒。')
    : r.name + '還記得你上次把《' + r.disc + '》安靜收好的樣子。';
  if (listen && !r.unopened) scenes.lastHeard = r.disc;
  delete scenes.replyTo; mark(scenes,s.date,line);
  return {line,id:r.id};
}
export function messageFor(disc: string, s: State, motive?: string): string {
  if (motive === 'company') return '「有一陣子不敢跟人說話，是這首歌讓我肯再約人出來。」';
  if (motive === 'sound') return '「我每次都等副歌前安靜下來的那一拍，今天終於說出口了。」';
  if (s.job) return '「上完最累的那一更，我還是想在回家路上聽一次《' + disc + '》。」';
  const start = s.education === 'secondary' || s.education === 'school' || s.education === 'college' ? '有一天放學' : '那天回家的路上';
  return '「' + start + '，我一直把《' + disc + '》聽到家門口，才捨得按停。」';
}
export function makeLetter(s: State, event: FanHandshake, reason: string | undefined, motive?: string): Unsent {
  const inDiary = (s.fanLife?.copies[event.single] ?? 0) <= 0;
  const words = inDiary && s.fanLife?.scenes?.lastHeard !== event.single && !motive
    ? '「留意到《' + event.single + '》的時候，連來回車程都查過了。很想有一天能親口這樣說。」' : messageFor(event.single,s,motive);
  return {opens:event.postponed?.newDate ?? event.date, place:event.place, disc:event.single, reason:reason ?? '那天決定把時間留給眼前的生活。',
    words,folded:true,...(inDiary ? {inDiary:true} : {})};
}
export function missedAnswer(s: State, scenes: FanScenes, letter: Unsent, shared: boolean): string {
  const c = listener(s);
  const line = shared ? '你把原來要帶去' + letter.place + '的紙條攤在' + c.name + '面前。' + letter.words + contactLine(s,c,scenes.loans)
    + '說完，你們就在這裡把《' + letter.disc + '》聽了一遍。'
    : '你在寫着「' + letter.place + '」的那頁背後抄回那句話。' + letter.words + (letter.inDiary ? '紙條放回手帳夾層。' : '紙條留在《' + letter.disc + '》盒裡。') + '這個晚上，只有你知道它在哪裡。';
  if (shared) scenes.lastHeard = letter.disc;
  mark(scenes,s.date,line); return line;
}
export function recordMotive(s: State, scenes: FanScenes, key: string): string {
  const {id,name,old,alongside} = scenes.consider!;
  const c = listener(s), previous = scenes.motives?.[id];
  let line: string;
  if (old) {
    const remembered = previous?.key === key;
    const reason = key === 'sound'
      ? (remembered ? '旁頁早就夾了一條紙，記着每次要倒帶的地方。' : '這次按下重播，你才留意自己先找誰。') + '以前只是多看一眼，如今整首聽完，等的竟都是那幾秒。'
      : (remembered ? '頁角還寫着那時想向' + (previous.witness ?? c.name) + '介紹這個名字。' : '你試着向' + c.name + '解釋自己最近在聽甚麼。') + '今天再念一遍，才發現自己開口叫的第一個名字已經換了。';
    line = '翻回' + old + '那一頁，你沒有把字擦掉，只把' + name + '的名字移到前面。' + reason;
  } else if (alongside) {
    const reason = key === 'sound' ? '原本只打算重聽熟悉的那段，手指卻為另一個位置按了兩次倒帶。'
      : '想向' + c.name + '介紹這首歌時才發現，若只提一個名字，會漏掉後來捨不得跳過的那一段。';
    line = '你在' + alongside + '旁邊替' + name + '多留了一行。' + reason;
  } else {
    line = '在' + name + '旁邊，你寫低第一次想再看一遍的原因。' + (key === 'sound'
      ? '聽完一段又倒回去，才發現每一次按停的位置都一樣。' : '那陣子本來連話都不想講。是你第一次想向' + c.name + '解釋為甚麼偏偏記得這個名字。');
  }
  (scenes.motives ??= {})[id] = {key,line,...(key === 'company' ? {witness:c.name} : {})}; delete scenes.consider;
  mark(scenes,s.date,line); return line;
}
