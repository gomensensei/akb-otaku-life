import { hasStoryJournal } from '../sim/journal-editions';
import { formatLifeMoney, lifeVitals } from '../sim/annual-life';
import { fanHeat } from '../sim/fan-life';
import type { Choice, State } from '../sim/engine';
import { playerText } from './player-copy';

function feltChange(before: State, after: State, choice: Choice): string {
  const was = before.akb;
  const now = after.akb;
  if (was && now) {
    if (now.visits.length > was.visits.length) return '散場後踏出大門，你還捨不得走快一點。回去時，這段路也成了今晚的一部分。';
    if (now.missed.length > was.missed.length) return '到了原本該出門的時間，你又看了一眼時鐘。票費已付，今晚只能從別人的散場消息想像現場。';
    if (now.booking && !was.booking) return '名額確定了。你在日曆圈起那一天，開始想，怎樣才能把那天空出來？';
    if (now.draws.length > was.draws.length) {
      const draw = now.draws.at(-1)!;
      if (!draw.count) return '把班表和活動時間再對一遍，還是排不出空檔。你把申請頁關上了。';
      return draw.wins ? '你把結果重讀了一遍。真的中了！報名時沒想過，現在反而緊張起來。' : '你從頭把結果讀到尾，沒有自己的名額。一時之間也不太想回覆朋友。';
    }
    if (now.scheduled && !was.scheduled) return '你把申請日期記下來。這次只是準備，心裡卻已經在想像出發那天。';
    if (now.cds.length > was.cds.length) return '拆開封套時，你把指紋輕輕擦掉。買之前想的是價錢，到手才發現自己有多期待。';
  }
  if (after.annual?.feeling && after.annual.feeling !== before.annual?.feeling) return after.annual.feeling;
  const action = choice.effect.akb;
  if (action?.type === 'member_focus') return '再看那份名單時，你的目光停在同一個名字。下一次看到她的消息，大概也會先點進去。';
  if (action?.type === 'react' && action.response === 'listen') return '你本來只想聽一聽。忙完手上的事，那段旋律卻又自己冒了出來。';
  if (action?.type === 'react' && action.response === 'note') return '你在名字旁邊留了一行字。下次再遇見這個話題，今天這一頁就能接得上。';
  if (choice.id === 'akb-echo') return '當時只是隨手留下的名字，重讀才想起，那陣子的自己為甚麼在意。';
  if (after.friends.length > before.friends.length) return '離開之後，通訊錄裡多了一個名字。想起剛才聊過的話題，你已經想到下次可以怎樣開口。';
  if (!before.fan.active && after.fan.active) return '以後再聽到這個團名，你也有一段自己的故事可以說了。';
  if (before.fan.active && !after.fan.active) return '把行程暫時空下來，有一點不習慣，也終於鬆了口氣。';
  if (choice.effect.practice || choice.effect.training) return '今天試過一次，下次再坐到這裡，至少知道從哪裡開始。';
  if (choice.effect.career) return '答應這份工作那一刻，你先想到第一天上班的路，再想到月底終於可以怎樣安排。';
  if (choice.effect.study) return '你給新生活留了一頁空位。接下來要學的東西很多，心裡有點緊張，也有些期待。';
  if (choice.effect.pauseFan || choice.id === 'rest') return '今天留給自己。把手上的安排放下後，原來可以慢慢呼一口氣。';
  if (after.energy < before.energy - 3) return '事情辦妥了，坐下來才察覺自己有多累。';
  if (after.wellbeing > before.wellbeing) return '事情過後，你的心情比出門前輕了一點。';
  return '';
}

function presentReaction(before: State, after: State, choice: Choice): string {
  if (!hasStoryJournal(after.version)) return feltChange(before, after, choice);
  const written = after.log.slice(before.log.length);
  const newRows = written.filter(row => row.kind === 'life');
  if (choice.id === 'akb-attend' || choice.id === 'akb-miss') {
    const scene = newRows.at(-1);
    if (scene) return playerText(scene.text);
  }
  const response = newRows.find(row => row.id.includes(':response:'));
  if (response) return response.text;
  if (choice.id === 'dec26-names') return '寫下第五個名字，筆尖又回到第一行。剛才看過就忘的字，現在每個都認得了。';
  if (choice.id === 'dec26-times') return '十二時半、六時半。你把這兩個時間寫在自己的日程旁，再看一次那天原來要做甚麼。';
  if (choice.id === 'dec26-pass') return '你闔上了公告。今天手上那件還沒做完的事，終於接得下去。';
  const action = choice.effect.akb;
  const fan = written.filter(row => row.id.includes(':fan:')).at(-1);
  if (fan) return playerText(fan.text);
  const draw = after.akb?.draws.at(-1);
  if (draw?.count === 0 && (after.akb?.draws.length ?? 0) > (before.akb?.draws.length ?? 0)) {
    if (before.savings < draw.pool.ticket + draw.pool.travel) return '你把票費和來回的路費加了一遍。錢還未夠，這回先收起申請的資料。';
    if (before.freeHours < draw.pool.hours || before.leave < draw.pool.leave) return '把要去的日子跟自己的日曆並排一看，這回空不出整趟旅程。';
    return '這回沒有送出申請。日曆上原本考慮過的那一格，你先留了下來。';
  }
  if (action?.type === 'react' && action.response === 'listen' && !/聽歌|聽一首|重聽/.test(choice.label)) {
    if (/名單|成員/.test(choice.label)) return '第一遍只看到自己認得的名字。再讀一遍，才發覺剛剛一眼略過了好幾個人。';
    if (/取消/.test(choice.label)) return '你原本想知道誰會站上台，讀完才發現，眼前要等的是下一則消息。';
    if (/公演|舞台|報道/.test(choice.label)) return '讀到一半，你回頭把前面幾行看了一遍。現在再想起這件事，已經多記得了一點當天的經過。';
    return '這次你把消息從頭讀完了。下次有人提起這件事，你知道自己最想問哪一段。';
  }
  // A familiar choice may have changed only the player's resources this time.
  if ((choice.id === 'rest' || choice.effect.peak || choice.effect.roster || choice.effect.friend) &&
      before.log.some(row => row.id.includes(':response:') && row.text === after.annual?.feeling)) return '';
  if (after.annual?.feeling && after.annual.feeling !== before.annual?.feeling &&
      !choice.effect.akb) return after.annual.feeling;
  if (choice.id === 'rest' || choice.effect.peak || choice.effect.roster || choice.effect.friend) return '';
  return feltChange(before, after, choice);
}

/** What the protagonist felt and what this single decision actually changed. */
export function choiceAftermath(before: State, after: State, choiceId: string): string {
  const choice = before.pending?.choices.find(option => option.id === choiceId);
  if (!choice) return '';
  const oldVitals = lifeVitals(before);
  const newVitals = lifeVitals(after);
  const measures = [
    ['狀態', newVitals.condition - oldVitals.condition],
    ['健康', newVitals.health - oldVitals.health],
    ['幸福', newVitals.happiness - oldVitals.happiness],
    ['知識', newVitals.knowledge - oldVitals.knowledge],
    ['人際關係', newVitals.relationships - oldVitals.relationships],
  ] as const;
  const signed = (value: number) => (value > 0 ? '+' : '−') + Math.abs(value);
  const effects = measures.filter(([, value]) => value).map(([name, value]) => name + ' ' + signed(value));
  const nowHeat = fanHeat(after);
  const priorHeat = fanHeat(before);
  if (nowHeat != null && nowHeat !== priorHeat) effects.push(priorHeat == null ? '粉絲熱度 ' + nowHeat : '粉絲熱度 ' + signed(nowHeat - priorHeat));
  const savings = after.savings - before.savings;
  if (savings) effects.push('儲蓄 ' + (savings > 0 ? '+' : '−') + formatLifeMoney(after, Math.abs(savings)));
  const debt = after.debt - before.debt;
  if(debt)effects.push('欠款 ' + (debt>0?'+':'−') + formatLifeMoney(after,Math.abs(debt)));
  const time = after.freeHours - before.freeHours;
  if (time) effects.push('空閒時間 ' + signed(time) + ' 小時');
  const leave = after.leave - before.leave;
  if (leave) effects.push('假期 ' + signed(leave) + ' 日');
  const reaction = presentReaction(before, after, choice);
  const fallback = effects.length && hasStoryJournal(after.version) ? '' : '你選了「' + playerText(choice.label) + '」。';
  return [reaction || fallback, effects.join(' · ')].filter(Boolean).join(' ');
}
