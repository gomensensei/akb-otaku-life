import {circleClosing} from '../sim/old-fan-friends';
import {perspectiveClosing} from '../sim/fan-perspectives';
import { experienceEnding } from '../sim/lived-experiences';
import { socialEnding } from '../sim/everyday-social';
import { hasStoryJournal } from '../sim/journal-editions';
import { age, DOMAINS, JOBS, monthsBetween, type Domain, type Session, type State } from '../sim/engine';
import { akbMoment } from '../world/akb-moments-v108';
import { akbMember } from '../world/akb-members-v52';
import { SCHOOL_EXPOSURE } from '../world/school-exposure-v09';
import { chapterForSession } from './life-chapters';
import routes from './life-chapter-routes.json';
import { placeName } from './place-label';
import { fanEndingMemory } from '../sim/fan-life';
import { personalMilestones, type PersonalMilestone } from '../sim/annual-personal';
import { originEnding } from '../sim/origin-years';

function historicalClosing(game: Session): string[] {
  const state = game.state;
  const chapter = chapterForSession(game);
  const played = game.commands.filter(command => command.type === 'choose');
  const earlier = chapter ? routes[chapter].choices.length : 0;
  const choices = state.log.filter(row => row.kind === 'choice' && !row.id.includes(':fan:'))
    .map((row, index) => ({row, id: played[index]?.id})).slice(earlier);
  const firstDay = chapter ? routes[chapter].date : state.origin.birthDate;
  const akb = state.akb;
  const lines: string[] = [];
  const atAge = (date: string) => Math.floor(monthsBetween(state.origin.birthDate, date) / 12);
  const prefix = chapter ? '接續這段人生後，' : '';
  const notes = akb?.memories ?? [];
  for (const {row, id} of choices) {
    const heading = row.text.split(' → ')[0];
    const school = (id === 'school-listen' || id === 'school-exchange') && SCHOOL_EXPOSURE.topics.find(topic =>
      row.causes.some(cause => cause.includes(topic.summary)) && topic.source_ids.some(source => row.sourceIds.includes(source)));
    if (school) {
      const action = id === 'school-exchange' ? '與同學交換了彼此的喜好' : '聽同學介紹這段消息';
      lines.push(`${prefix}${atAge(row.date)} 歲時，你在校園聽到「${school.title}」，${action}。`);
      break;
    }
    const memory = notes.find(m => m.observed === row.date && akbMoment(m.id)?.title === heading);
    if (!memory || !id || id === 'akb-ignore' || id.endsWith('-pass')) continue;
    const action = memory.response === 'buy' ? `買了一張唱片，記下「${heading}」`
      : memory.response === 'note' ? `把「${heading}」這則消息記了下來` : `留意到「${heading}」這則消息`;
    lines.push(`${prefix}${atAge(row.date)} 歲時，你${action}。`);
    break;
  }
  // A successful draw is never evidence of a visit. Use the settled trip record.
  const visit = akb?.visits.filter(v => v.date >= firstDay).at(-1);
  const missed = akb?.draws.filter(d => d.appliedAt >= firstDay && d.status === 'reserved' &&
    akb.missed.includes(d.pool.id) && d.pool.ticket > 0).at(-1);
  if (missed && (!visit || missed.pool.eventMonth > visit.date.slice(0, 7))) {
    lines.push(`你為「${missed.pool.title}」付了票費，最後還是沒有成行。`);
  } else if (visit) {
    const title = akb?.draws.find(d => d.pool.id === visit.id)?.pool.title ?? akbMoment(visit.id)?.title;
    const route = visit.kind === 'theater-cafe-monitor' ? '到了劇場咖啡區觀看轉播'
      : title ? `走進「${title}」的現場` : visit.kind === 'concert' ? '走進演唱會現場' : '走進劇場看公演';
    lines.push(`${visit.date.slice(0, 4)} 年 ${Number(visit.date.slice(5, 7))} 月，你${route}。`);
  } else {
    const home = choices.filter(c => c.id === 'lottery-home' || c.id === 'pause').at(-1);
    if (home) lines.push(home.id === 'pause' ? `${atAge(home.row.date)} 歲時，你決定暫時淡出，把時間留給其他生活。`
      : `${atAge(home.row.date)} 歲時，面對一次抽票機會，你選擇留在家中關注。`);
  }
  const names = choices.filter(c => c.id === 'dec26-names' || c.id === 'dec26-times').at(-1);
  if (names?.id === 'dec26-names') {
    lines.push('年底翻開手帳，黒須遥香、長友彩海、武藤小麟、山内瑞葵和山根涼羽五個名字，還留在你抄下的16期生十周年公演名單上。');
  } else if (names?.id === 'dec26-times') {
    lines.push('年底翻開手帳，你為16期生十周年公演圈起的兩個時間仍在頁上，一場在中午十二時半，另一場在傍晚六時半。');
  } else {
    const focus = akb?.memberFocus?.filter(f => f.firstNotedAt >= firstDay).at(-1);
    const member = focus && akbMember(focus.memberId)?.nameJa;
    if (member) lines.push(`翻回自己的手帳，你曾特意留下${member}的名字，提醒自己往後多留意她的公開活動。`);
  }
  const trip = state.fanLife?.recall.filter(item => item.date >= firstDay && (item.kind === 'show' || item.kind === 'miss')).at(-1);
  if (trip) lines.push(`翻到 ${trip.date} 那一頁，手帳裏留着「${trip.title}」。`);
  const favourite = state.fanLife?.main && akbMember(state.fanLife.main);
  if (favourite) lines.push(`翻到最後一頁，你留在本命一欄的名字是${favourite.nameJa}。`);
  if (!lines.length) {
    if (chapter) lines.push(`接續片段時，你已經 ${atAge(firstDay)} 歲，從那天起，你繼續走到了 ${state.date.slice(0, 4)} 年。`);
    else lines.push(`這段人生從${placeName(state.origin.birthplace)}開始，日曆翻到了你 ${age(state)} 歲這一年。`);
  }
  if (lines.length === 1) {
    const interest = (Object.keys(DOMAINS) as Domain[]).sort((a, b) => state.interests[b] - state.interests[a])[0];
    if (interest && state.interests[interest] > 0) lines.push(`回看一路累積的興趣，${DOMAINS[interest]}是你投入最多的方向之一。`);
    else if (state.job) lines.push(`到故事的最後一頁，你正在從事${JOBS[state.job].name}的工作。`);
    else lines.push(`手帳的最後一頁寫的是你的生活，${age(state)} 歲，現居${placeName(state.residence)}。`);
  }
  return lines;
}

// These lines retell identifiable diary events. Where the detail varies, let
// the protagonist read the page they actually wrote, in their own words.
function schoolMemory(m: PersonalMilestone, years: number): string {
  const start = years + ' 歲那年，';
  if (m.text.includes('下課前，隊長')) return start + '你在場邊畫的記分表，替兩隊止了一場爭執。下課前走過來道謝的，是隊長。';
  if (m.text.includes('牆邊互相傳球')) return start + '你和一個同學靠着牆傳球。放學時傳回來的最後一句，是問你明天還來不來。';
  if (m.text.includes('輸得狼狽')) return start + '你喊了那個落單同學的名字。那場球輸了，你們在校門前擊掌，約好下次再來。';
  if (m.text.includes('假裝自己原本就想走')) return start + '球場兩邊都說人夠了。那個午休還有很久，你卻得裝作本來就打算離開。';
  if (m.text.includes('班上已有人來問')) return start + '你跑在最前面。第二天書包還未放低，同學已在問你今天帶大家玩甚麼。';
  if (m.text.includes('喊得最大聲')) return start + '你坐在場邊看出誰總在漏接。回家還把那個位置比劃了一遍。';
  return diaryPage(m.date,m.text);
}

function diaryPage(date: string, text: string): string {
  return date.slice(0,4) + ' 年的手記寫着：「' + text + '」';
}

function laterMemory(m: PersonalMilestone): string {
  const text = m.text;
  const returning = m.kind === 'rehire' && /今天你逐行讀完(.+?)的上班時間/.exec(text);
  if (returning) return '重新做' + returning[1] + '那天，你把上班時間逐行讀完，才又把鬧鐘撥好。';
  if (text.includes('三個人的筆跡')) return '飯桌上的清單，從前總是你一個人默默去做。這回你認得紙上三個人的筆跡，也認得哪一項已經有人接手。';
  if (text.includes('讓你坐着把晚飯吃完')) return '那頓飯你坐下來，從頭吃到尾。從前要你起身去辦的那件家事，這回有人看着分工表，主動替你接了。';
  if (text.includes('寫下一句「我今天不行」')) return '後來家裏臨時改了約定，你翻開清單。以前你會默默出門，這次你也有地方寫下「我今天不行」。';
  if (text.includes('還熱的湯') || text.includes('半碗湯給你')) return '記得替家裏多跑的那一趟，到家時腿很痠。飯桌上有人替你留了湯，那份照應也有回到你身上的時候。';
  if (text.includes('新人獨立做完')) return '當初你只答應教會新人。後來記得最清楚的，正是他自己做完、你在一旁看着的那一下。';
  if (text.includes('教新人用的那頁筆記')) return '教新人那一頁還在工作袋裏。後來你用鉛筆補上的，偏偏是自己當初最容易做錯的那一步。';
  if (text.includes('站在門邊不知該做甚麼')) return '爭取到準時下班的第一個下午，你回到家門口竟不知該做甚麼。那天多出來的幾個鐘，終於是自己的了。';
  if (text.includes('「甚麼時候都得」')) return '後來再有人問起你的空檔，那句「甚麼時候都得」已經留在喉間。你肯先看看自己的日曆。';
  if (text.includes('失業時那張支出表')) return '重新有了工資，失業時那張支出表仍留在手邊。以前只能劃掉的其中一項，你又圈了回來。';
  if (text.includes('在出勤表找到自己的名字')) return '失去上一份工作後，你從頭學起。出勤表上重新出現了自己的名字，日子又有了可以指望的一格。';
  if (text.includes('鬧鐘響起前醒來')) return '留下來好好睡的那一晚，清早先聽到的是窗外的鳥聲。輪到鬧鐘要響時，你已經自己醒了。';
  if (text.includes('去年擱下的那件事')) return '那次你只答應出去走半小時。兩個人繞了短短一圈，反而終於有機會說完去年擱下的事。';
  return diaryPage(m.date,text);
}

function friendMemory(s: State, firstDay: string, fan: string | null): string | undefined {
  const names = s.friends.map(friend => friend.name.replace(/（虛構）/gu,'')).filter(Boolean);
  const friendships = names.filter(name => !fan?.includes(name));
  if (!friendships.length) return;
  // A disc returned, a note read aloud, or the reply is part of this player's
  // diary only when the scene really happened to this person.
  const scenes = s.fanLife?.scenes;
  const loans = Object.values(scenes?.loans ?? {}).filter(loan => loan.date >= firstDay &&
    s.friends.some(friend => friend.id === loan.id) && friendships.includes(loan.name.replace(/（虛構）/gu,'')));
  const last = scenes?.marks?.filter(mark => mark.date >= firstDay && loans.some(loan =>
    mark.date >= loan.date && mark.line.includes(loan.name) &&
    (mark.line.includes('《' + loan.disc + '》') || mark.line === loan.answer))).at(-1);
  if (last) return last.line.replace(/（虛構）/gu,'');
  const talk = s.log.filter(row => row.date >= firstDay && row.id.includes(':response:') &&
    row.kind === 'life' && /只趕得及回一兩句|聽了一半就明白|一直擔心的冷場|怕說了太瑣碎/.test(row.text));
  const recent = talk.at(-1);
  const name = recent && friendships.find(person => recent.text.includes(person));
  if (!recent || !name) return;
  if (recent.text.includes('聽了一半就明白')) {
    const stilted = talk.some(row => row.date < recent.date && row.text.includes(name) && row.text.includes('冷場'));
    return stilted ? '起初跟' + name + '講話，你還怕半路冷場。後來那回，話講到一半對方已經明白，你索性把最想講的那件小事也說了。'
      : '那回和' + name + '說起一件小事，原以為要先解釋一輪。才開了個頭，對方已經懂了。';
  }
  return diaryPage(recent.date,recent.text);
}

export function lifeClosingLines(game: Session): string[] {
  const s = game.state;
  if (!hasStoryJournal(s.version) || !s.annual) return historicalClosing(game);
  const chapter = chapterForSession(game);
  const firstDay = chapter ? routes[chapter].date : s.origin.birthDate;
  const history = personalMilestones(s).filter(m => m.date >= firstDay);
  const entries = s.log.filter(row => row.kind === 'life' && row.date >= firstDay);
  const lines=originEnding(s,firstDay);
  const atAge = (date: string) => Math.floor(monthsBetween(s.origin.birthDate,date)/12);
  const school = history.find(m => m.domain === 'school');
  let nextSchoolPage: PersonalMilestone | undefined;
  const loss = entries.filter(row => row.causes[0] === '失去工作，下一次結算起不再領這份薪金');
  const latestLoss = loss.at(-1);
  const latestWork = history.filter(m => m.domain === 'work').at(-1);
  const latestHome = history.filter(m => m.domain === 'home').at(-1);
  if (school) {
    let memory = schoolMemory(school,atAge(school.date));
    // Feeling left out was a circumstance. Let the next thing the child
    // actually did on that playground have the last word on that afternoon.
    if (school.kind === 'outside') {
      const reply = history.find(m => m.domain === 'school' && m.date > school.date && m.kind !== 'outside');
      nextSchoolPage = reply;
      if (reply) memory += reply.text.includes('你把球傳給隊尾')
        ? '後來同學等你開球。你第一個傳給站在隊尾的人，那個位置你認得。'
        : '後來你在手帳另一頁寫下：「' + reply.text + '」';
    }
    lines.push(memory);
  }
  if (latestLoss) {
    const first = loss[0].date.slice(0,4);
    const last = latestLoss.date.slice(0,4);
    const firstJob = loss[0].text.split('的排班縮減')[0];
    const returnToWork = history.find(m => m.kind === 'rehire' && m.date >= latestLoss.date);
    const lastJob = s.annual.personal?.openLoss?.job;
    let work = loss.length === 1 ? first + ' 年，' + firstJob + '的班表上沒了你的名字。'
      : first + ' 年第一次失去' + firstJob + '的工作。到了 ' + last + ' 年，你已經第 ' + loss.length + ' 次要重新找工作。';
    if (returnToWork) work += laterMemory(returnToWork);
    else if (lastJob && !s.job) work += '手帳寫到這裏，' + JOBS[lastJob].name + '之後的下一份工作還是空白。';
    lines.push(work);
  } else if (latestWork) {
    lines.push(laterMemory(latestWork));
  }
  if (latestHome) lines.push(laterMemory(latestHome));
  const fan = fanEndingMemory(s,firstDay);
  const friend = friendMemory(s,firstDay,fan);
  if (friend) lines.push(friend);
  const historical = historicalClosing(game);
  // A historical decision with a personal stake can anchor a very short chapter.
  const ticket = historical.find(line => line.includes('付了票費') || /年 \d+ 月，你(?:走進|到了劇場)/.test(line));
  if (ticket) {
    const latest = s.akb?.memories.filter(m => m.observed >= firstDay && (m.response === 'attend' || m.response === 'missed')).at(-1);
    const visit = s.akb?.visits.at(-1);
    const missed = s.akb?.draws.filter(d => d.status === 'reserved' && s.akb?.missed.includes(d.pool.id)).at(-1);
    const sameEntry = latest && (ticket.includes('付了票費')
      ? latest.response === 'missed' && missed?.pool.moment === latest.id && latest.observed.slice(0,7) === missed.pool.eventMonth
      : latest.response === 'attend' && visit?.date === latest.observed && (s.akb?.draws.find(d => d.pool.id === visit.id)?.pool.moment ?? visit.id) === latest.id);
    lines.push(ticket + (sameEntry && latest.recollection ? latest.recollection : ''));
  }
  if (fan) lines.push(fan);
  if (school && lines.length < 3) {
    const later = history.filter(m => m.domain === 'school' && m.date > (nextSchoolPage ?? school).date).at(-1);
    if (later) lines.push(diaryPage(later.date,later.text));
  }
  if (!lines.length) {
    const lived = entries.filter(row => /^\d{4} 年的生活$/.test(row.causes[0] ?? '') || row.causes[0] === '出生那一年');
    const second = lived.at(-1);
    if (lived[0] && lived[0] !== second) lines.push(diaryPage(lived[0].date,lived[0].text));
    if (second) lines.push(diaryPage(second.date,second.text));
  }
  if (chapter === 'modern' && game.commands.some(c => c.type === 'choose' && c.id === 'dec26-pass')) {
    lines.push('年底翻到周年公演那天，日程上沒有畫圈。你看過兩個開演時間，還是把下午留給了自己。');
  }
  const stories=Object.entries(s.annual.fanPaths?.records??{})
    .filter(([,r])=>!!r.entered && r.date>=firstDay && !!r.memory)
    .sort((a,b)=>b[1].date.localeCompare(a[1].date));
  const farewell=s.annual.fanHousehold?.farewellDate;
  for(const [,r] of stories.filter(([id])=>!farewell || id!=='F06').slice(0,2).reverse()){
    if(!lines.some(line=>line.includes(r.memory)))lines.push(r.memory);
  }
  const social=socialEnding(s,firstDay);
  if(social)lines.push(social);
  const gift=s.annual.gifts?.records.filter(r=>r.date>=firstDay).at(-1);
  if(gift)lines.push(gift.reply??gift.line);
  const lived=experienceEnding(s,firstDay);
  if(lived)lines.push(lived);
  if(farewell && s.annual.fanPaths?.records.F06)lines.push(s.annual.fanPaths.records.F06.memory);
  const role=s.annual.experiences?.memories.filter(m=>m.id.startsWith('colleague-') && m.date>=firstDay).at(-1);
  const attachment=perspectiveClosing(s,firstDay);
  const personalPages=[attachment,circleClosing(s,firstDay),role && (role.recalled?role.echo:role.text)].filter((line):line is string=>!!line);
  for(const page of personalPages.reverse()){
    const duplicate=lines.indexOf(page);
    if(duplicate>=0)lines.splice(duplicate,1);
    lines.unshift(page);
  }
  if (!lines.length) return historical;
  const lastNote = historical.find(line => line.includes('16期生十周年公演'));
  if (!fan && lastNote && lines.length < 4) lines.push(lastNote);
  return lines;
}
