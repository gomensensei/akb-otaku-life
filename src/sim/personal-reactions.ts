import { hasStoryJournal } from './journal-editions';
import { adjustAnnualVitals } from './annual-life';
import type { Choice, Domain, Pending, State } from './engine';
import type { VitalChange } from './annual-stories';
import { JOBS } from './jobs';

interface Reflection { text: string; change: VitalChange; tone?: 'negative'|'positive'|'mixed'|'neutral' }

const interests: Record<Domain, string> = {
  music:'跟着節拍敲了兩下桌沿，今天就練到這裏。',
  craft:'把剪剩的材料夾回本子裏，留待精神好一點再接着做。',
  care:'你先坐了一會兒。今日想照顧的人裏，也可以有自己。',
  digital:'你合上做了一半的習題，明天從圈起的那一步開始。',
  language:'你把還念不順的那個音圈起來，明天再練。',
  movement:'你把鞋帶鬆開，讓平時總想再走遠一點的雙腿歇一會兒。',
};

function breakFromPractice(s: State): string {
  if (s.health.temporaryUntil || s.energy < 35) return '肩膀還繃着。你想試的東西都還在，這一刻先讓身體歇下來。';
  const preferred = (Object.keys(interests) as Domain[]).sort((a,b) => s.interests[b]-s.interests[a])[0];
  if (s.interests[preferred] > 5) return interests[preferred];
  if (s.education === 'childhood' || s.education === 'school') return '別人還在揀今天想玩甚麼，你坐在旁邊看了一會兒。這次可以不用趕着加入。';
  if (s.education === 'secondary' || s.education === 'college') return '你把手上的書合起來。能有一段不用交功課的時間，心裏鬆了一點。';
  if (s.workload?.active) return '這陣子忙得連晚飯也在想工作。今晚吃完飯，你讓桌面空着。';
  return '原本空出來學點東西的那一晚，你沒有再填進別的事。回家時，腳步慢了下來。';
}

function restInContext(s: State, rule: string): string {
  switch (rule) {
    case 'practice': return breakFromPractice(s);
    case 'career': return s.job ? '看到別的空缺，你也猶豫過。明天仍去做' + JOBS[s.job].name + '，至少知道清早第一件事該準備甚麼。' : '翻過幾份招聘資料，這次沒挑中合意的一份。下個月的開支還在，空着的那一欄也還在。';
    case 'household_review': return s.debt>0 ? '你從頭再算一遍基本開支。手上還有缺口，這個月先不答應額外的家用。' : '你把本月給家裏和留給自己的兩筆錢分開放好。能夠應承多少，心裏已有個數。';
    case 'workplace_review': return '你沒有提出改更，先照手上的班表安排約會。輪到要答覆別人的時候，還得再看一眼日期。';
    case 'work_adjustment':
      if (s.employment?.arrangement==='leave') return '這段停工的日子，早上不用趕去交更。想到未有工資的這個月，你還是把開支又算了一遍。';
      return s.employment?.arrangement==='reduced' ? '減了工時，月底拿到的也少一點。今晚你決定留住提早下班的那段時間。' : '你先照原來的工時走。明天的鬧鐘還是那個時間，今夜想早一點睡。';
    case 'student_work': return s.studentWork?.planned ? '課表旁邊還留着兼職那一欄。下一次交功課的日子，你也順手畫了出來。' : '你把空下來的幾個鐘留給學業。這段時間沒有多一份工資，至少不用下課就趕往另一個地方。';
    case 'family': return '能幫到哪一天，你這次在飯桌上說清楚了。答應得少一些，也就少了一個會失約的晚上。';
    case 'support': return '你把今日要去的地方減走一個。少跑這一趟，回程就不用趕得那麼辛苦。';
    case 'friendship': return '這回你沒有硬湊一個日子。想見面的念頭還在，等各自忙完，再問' + (s.friends[0]?.name.replace(/（虛構）/gu,'') ?? '對方') + '哪天得閒。';
    case 'move': return '搬家的事先擱下。今晚回來經過那個熟悉的轉角，你仍然認得回家的路。';
    case 'encounter': case 'family_exposure': case 'school_circle': return '那個名字從你耳邊過去了。你把話題輕輕轉開，想聽聽對方近來自己的事。';
    default: return '';
  }
}

function moment(s: State, c: Choice, p: Pending): Reflection | null {
  if (c.id === 'rest') {
    const text = restInContext(s,p.rule);
    if (!text) return null;
    const change = c.effect.schoolTopic ? {relationships:3,knowledge:2} : {health:2};
    return {text, change, tone:p.rule==='practice' || p.rule==='support' ? 'positive' : 'mixed'};
  }
  if (c.effect.roster) {
    const answer=s.workplace?.lastRequest;
    const text=answer==='declined' ? '你問過可否早點知道更期，得到的答覆還是不行。那個一直沒敢約實的晚上，只好再空着。'
      : answer==='accepted' ? '這次提早確認班表的要求獲答允。你在下個月的那一格畫了一個圈，終於敢把日子告訴別人。'
      : '你把先前提早留起的日子重新打開。恢復原班表後，和人相約又要逐次確認。';
    return {text, change:answer==='declined'?{knowledge:1,happiness:-1}:{relationships:2},tone:answer==='declined'?'negative':answer==='accepted'?'positive':'neutral'};
  }
  if (c.effect.peak) {
    const requested=c.effect.peak==='request';
    const accepted=!!s.workload?.active?.nextShared;
    const text=requested ? (accepted ? '有人答應下個月分去一部分工作。眼前這一輪仍要自己做完，想到後面有人接手，總算鬆了口氣。' : '你說了想把工作分一點出去，對方也抽不出手。離開時，手上那一疊並沒有變薄。')
      : '你把這一輪工作接下來，先從最急的一件做起。今晚能留給自己的時間，又要往後挪一點。';
    return {text, change:requested && !accepted?{happiness:-1,knowledge:1}:{relationships:2},tone:requested ? (accepted?'positive':'negative') : 'mixed'};
  }
  const f=s.friends[0];
  if (c.effect.friend && f && !c.effect.meetup) {
    const name=f.name.replace(/（虛構）/gu,'');
    let text: string;
    if (!f.available) text=name+'只趕得及回一兩句。你正想再問，最後還是把話留到對方有空的時候。';
    else if (p.rule==='school_circle') text='說完了同學剛提的名字，你們又各自介紹了一樣喜歡的東西。原來口味不一樣也聊得下去。';
    else if (f.closeness>=65) text='有些話本來想先解釋一輪，'+name+'聽了一半就明白。你把最想講的那件小事也說了出來。';
    else if (f.closeness>=30) text='這次跟'+name+'聊天，你先問起對方的事。等到話題轉回自己，剛才一直擔心的冷場早已過去。';
    else text='你跟'+name+'提起一件平日怕說了太瑣碎的事。話講完，才覺得肯開這個口已經很好。';
    return {text,change:{relationships:f.available?4:1},tone:f.available?'positive':'mixed'};
  }
  return null;
}

/** A repeated agreement still has consequences. Put new prose in the diary only when its context changes. */
export function reflectContextualChoice(s: State, c: Choice, p: Pending): boolean {
  if (!hasStoryJournal(s.version) || !s.annual || p.rule==='annual_life' || p.rule==='fanlife' || p.akb || c.effect.akb) return false;
  const result=moment(s,c,p);
  if (!result) return false;
  adjustAnnualVitals(s,result.change);
  s.annual.feeling=result.text;
  if (s.log.some(row=>row.id.includes(':response:') && row.text===result.text)) return true;
  s.log.push({id:s.date+':response:'+p.rule+':'+s.log.length,date:s.date,kind:'life',valence:result.tone ?? 'neutral',
    text:result.text,causes:[c.label],sourceIds:[]});
  return true;
}
