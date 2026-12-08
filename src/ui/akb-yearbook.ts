import { ENGINE_VERSION, JOURNAL_127_VERSION, type LogEntry, type State } from '../sim/engine';
import { AKB_MOMENTS as catalog124 } from '../world/akb-moments-v107';
import { AKB_MOMENTS, akbMoment, DECEMBER_2026_ANNOUNCEMENT, DECEMBER_2026_RECOLLECTION } from '../world/akb-moments-v108';
import { SCHOOL_EXPOSURE } from '../world/school-exposure-v09';
import { formatLifeMoney } from '../sim/annual-life';
import { playerText } from './player-copy';
import { akbMember, eventRosterConfigFor } from '../world/akb-members-v52';
import { displayRecordedPlaces } from './place-label';

type Page = 'history' | 'encounters' | 'life';

type Article = {
  date: string;
  title: string;
  body: string;
  eventDate?: string;
  knownFrom?: string;
  availabilityNote?: string;
  sources: string[];
  personal: LogEntry[];
  journey?: string[];
  members?: {name: string; date?: string}[];
};

const escape = (value: string) => value.replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);

const labels: Record<Page, string> = {
  encounters: '我遇過的消息',
  history: 'AKB48 編年史',
  life: '我的生活',
};

const pageSize = 6;

const catalogs: Readonly<Record<string, typeof catalog124>> = {
  'growth-0.124.0': catalog124,
  'growth-0.125.0': AKB_MOMENTS,
  'growth-0.126.0': AKB_MOMENTS,
  [ENGINE_VERSION]: AKB_MOMENTS,
  [JOURNAL_127_VERSION]: AKB_MOMENTS,
};

export function makeYearbook(state: State) {
  const history: Article[] = [];
  const byTitle = new Map<string, Article | null>();
  const byDateTitle = new Map<string, Article>();
  const savedHeadings = new Map(AKB_MOMENTS.map(moment =>
    [moment.available + '|' + moment.title + '：' + moment.text, moment.title]));
  const add = (article: Article) => {
    history.push(article);
    byTitle.set(article.title, byTitle.has(article.title) ? null : article);
    byDateTitle.set(article.date + '|' + article.title, article);
  };

  // Archive older public notices even when the player was born after their publication.
  // For legacy games use the contemporary wording and source IDs retained in the save.
  const catalog = catalogs[state.version] ?? [];
  for (const moment of catalog) {
    if (moment.available > state.date || !moment.sources.length || ('playerOnly' in moment && moment.playerOnly)) continue;
    if (!state.config.healthStories && moment.id === 'akb-2006-team-k-uemura-ayako-departure-notice-report') continue;
    add({ date: moment.available, title: moment.title, body: moment.text, eventDate: moment.date,
      knownFrom: moment.publiclyKnownFrom, availabilityNote: moment.availabilityNote, sources: moment.sources, personal: [] });
  }

  const life = state.log.filter(entry => entry.kind !== 'world' && entry.date <= state.date);
  for (const entry of state.log) {
    if (entry.kind !== 'world' || entry.date > state.date || !entry.sourceIds.length) continue;
    const cut = entry.text.indexOf('：');
    // Match the entire persisted heading: several titles themselves contain a colon.
    const title = savedHeadings.get(entry.date + '|' + entry.text) ?? (cut < 0 ? entry.text : entry.text.slice(0, cut));
    if (byDateTitle.has(entry.date + '|' + title)) continue;
    add({ date: entry.date, title, body: entry.text.slice(title.length + 1), sources: entry.sourceIds, personal: [] });
  }
  const notice = akbMoment(DECEMBER_2026_ANNOUNCEMENT);
  const recall = akbMoment(DECEMBER_2026_RECOLLECTION);
  if (notice && recall && recall.available <= state.date && byTitle.get(notice.title)) {
    byTitle.set(recall.title, byTitle.get(notice.title)!);
  }
  for (const choice of life) {
    if (choice.kind !== 'choice') continue;
    const topic = choice.sourceIds.length > 0 && SCHOOL_EXPOSURE.topics.find(topic =>
      state.schoolCircle?.seenTopics.includes(topic.id) &&
      topic.available_from <= choice.date &&
      topic.source_ids.some(id => choice.sourceIds.includes(id)) &&
      choice.causes.some(cause => cause.includes(topic.summary)));
    if (topic) {
      const key = topic.available_from + '|' + topic.title;
      const school: Article = byDateTitle.get(key) ?? {date:topic.available_from, title:topic.title, body:topic.summary, knownFrom:topic.available_from, sources:topic.source_ids, personal:[]};
      if (!byDateTitle.has(key)) add(school);
      school.personal.push(choice);
      continue;
    }
    const cut = choice.text.indexOf(' → ');
    if (cut < 0) continue;
    const heading = choice.text.slice(0, cut).replace(/^後來再想起：/, '');
    const article = byTitle.get(heading);
    if (article && article.date <= choice.date) article.personal.push(choice);
  }
  for (const draw of state.akb?.draws ?? []) {
    if (!draw.pool.moment || draw.appliedAt > state.date) continue;
    const moment = akbMoment(draw.pool.moment);
    const article = moment && byDateTitle.get(moment.available + '|' + moment.title);
    if (!article) continue;
    const notes = article.journey ??= [];
    notes.push(`${draw.appliedAt} · ${draw.count ? '模擬申請 ' + draw.count + ' 場，中籤 ' + draw.wins + ' 場' : '空檔不足，這次沒有送出申請'}。`);
    if (draw.status === 'declined') notes.push('這次把中籤名額讓出，保留了原來的生活預算。');
    if (draw.status === 'reserved') {
      notes.push(`為這次行程付了 ${formatLifeMoney(state, draw.pool.ticket)} 的票費。`);
      const booking = state.akb?.booking;
      if (booking?.pool.id === draw.pool.id && booking.eventDate) notes.push(`已保留 ${booking.eventDate} 的場次。`);
    }
  }
  for (const visit of state.akb?.visits ?? []) {
    const moment = akbMoment(visit.id);
    const article = moment && byDateTitle.get(moment.available + '|' + moment.title);
    if (article && visit.date <= state.date) (article.journey ??= []).push(`${visit.date} · 你在這段人生裡完成了${visit.kind === 'concert' ? '演唱會' : '劇場'}行程。`);
  }
  for (const id of state.akb?.missed ?? []) {
    const moment = akbMoment(id);
    const article = moment && byDateTitle.get(moment.available + '|' + moment.title);
    if (article) (article.journey ??= []).push('最後沒有成行，這次的旅費和時間留給了生活。');
  }
  const rosterMoments = AKB_MOMENTS.filter(moment => moment.memberRoster || eventRosterConfigFor(moment.id));
  for (let i = 1; i < life.length; i++) {
    const entry = life[i];
    const choice = life[i - 1];
    if (entry.kind !== 'life' || choice.kind !== 'choice' || entry.date !== choice.date ||
        (!entry.text.startsWith('你決定先不急著選') && !entry.text.startsWith('你暫時不從這份名單選擇'))) continue;
    // A roster decision writes its sourced note immediately after its choice.
    const matches = rosterMoments.filter(moment => moment.available <= entry.date &&
      moment.sources.length === entry.sourceIds.length && moment.sources.every(id => entry.sourceIds.includes(id)));
    if (matches.length !== 1) continue;
    const moment = matches[0];
    const article = byDateTitle.get(moment.available + '|' + moment.title);
    if (article && !article.personal.includes(choice)) article.personal.push(choice);
  }
  for (const focus of state.akb?.memberFocus ?? []) {
    const member = akbMember(focus.memberId);
    if (!member) continue;
    for (const momentId of focus.moments) {
      const moment = akbMoment(momentId);
      const article = moment && byDateTitle.get(moment.available + '|' + moment.title);
      if (!moment || !article) continue;
      const recorded = life.find(entry => entry.kind === 'life' &&
        entry.sourceIds.some(id => moment.sources.includes(id)) &&
        entry.text.startsWith('你記下了想多了解' + member.nameJa + '。') &&
        state.akb?.memories.some(memory => memory.id === momentId &&
          memory.response === 'member_focus' && memory.observed === entry.date));
      (article.members ??= []).push({name:member.nameJa, date:recorded?.date ?? (momentId === focus.moments[0] ? focus.firstNotedAt : undefined)});
    }
  }

  history.sort((a, b) => b.date.localeCompare(a.date));
  return {
    history,
    encounters: history.filter(article => article.personal.length || article.journey?.length || article.members?.length),
    life: [...life].reverse().sort((a, b) => b.date.localeCompare(a.date)),
  };
}

function choiceNote(entry: LogEntry, state: State) {
  const cut = entry.text.indexOf(' → ');
  const selected = cut < 0 ? entry.text : entry.text.slice(cut + 3);
  const label = entry.text.startsWith('後來再想起：') ? '再想起這件事' : '我的選擇';
  const spent = entry.causes.map(cause => /^花費 (\d+)；時間 (\d+)；空檔 (\d+)$/.exec(cause)).find(match => match);
  const costs = spent ? [Number(spent[1]) && formatLifeMoney(state, Number(spent[1])), Number(spent[2]) && spent[2] + ' 小時', Number(spent[3]) && spent[3] + ' 日空檔'].filter(Boolean) : [];
  const receipt = costs.length ? '<small>用去' + costs.join('、') + '</small>' : '';
  return `<li><time>${escape(entry.date)}</time> · ${label}<p>${escape(playerText(selected, state))}</p>${receipt}</li>`;
}

function storyCard(article: Article, state: State) {
  const copy = (value: string) => escape(playerText(value, state));
  const notes = article.personal.length
    ? `<ul class="yearbook-choices">${article.personal.map(entry => choiceNote(entry, state)).join('')}</ul>`
    : article.date < state.origin.birthDate ? '<p class="hint">這段消息公開時，你還未出生。</p>' : '';
  const dates = [
    article.eventDate && '資料所述日期 ' + escape(article.eventDate),
    article.knownFrom && '消息可知日期 ' + escape(article.knownFrom),
  ].filter(Boolean);
  return `<article class="yearbook-entry"><time>${escape(article.date)} 列入遊戲時間線</time>
    <h3>${copy(article.title)}</h3>
    ${dates.length ? '<p class="hint">' + dates.join(' · ') + '</p>' : ''}
    ${article.availabilityNote ? '<p class="hint">' + escape(article.availabilityNote) + '</p>' : ''}
    ${article.body ? '<details><summary>重讀當時的遊戲情境</summary><p>' + copy(article.body) + '</p></details>' : ''}
    ${notes}${article.members?.length ? '<h4>我從這份名單記下的成員</h4><ul class="yearbook-choices">' + article.members.map(member => '<li>' + (member.date ? '<time>' + escape(member.date) + '</time> · ' : '') + escape(member.name) + '</li>').join('') + '</ul>' : ''}
    ${article.journey?.length ? '<h4>我的模擬行程</h4><ul class="yearbook-choices">' + article.journey.map(line => '<li>' + escape(line) + '</li>').join('') + '</ul>' : ''}</article>`;
}

function lifeCard(entry: LogEntry, state: State) {
  const copy = (value: string) => escape(playerText(displayRecordedPlaces(value), state));
  const labels = { life: '生活記事', choice: '我的選擇', health: '生活調整', world: '公開消息' };
  return `<article class="yearbook-entry"><time>${escape(entry.date)} · ${labels[entry.kind]}</time>
    <p>${copy(entry.text)}</p>${entry.causes.length ? '<details><summary>當時的情況</summary><ul>' + entry.causes.map(c => '<li>' + copy(c) + '</li>').join('') + '</ul></details>' : ''}</article>`;
}

export function openAkbYearbook(state: State) {
  const book = makeYearbook(state);
  const dialog = document.createElement('dialog');
  dialog.id = 'akb-yearbook';
  dialog.setAttribute('aria-labelledby', 'yearbook-title');
  dialog.innerHTML = `<header class="dialog-meta"><h2 id="yearbook-title">我的 AKB 手帳</h2><button type="button" aria-label="關閉手帳，返回人生">返回人生</button></header>
    <section class="yearbook-body"><div class="yearbook-controls">
    <label>翻閱內容<select id="yearbook-mode">${Object.entries(labels).map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
    <label>年份<select id="yearbook-year"></select></label></div>
    <p class="hint">這一生已走到 ${escape(state.date)}。翻到曾留心的消息，可以再讀當時的選擇。</p>
    <p class="hint" id="yearbook-count" role="status"></p><div id="yearbook-entries"></div>
    <nav class="yearbook-pager" aria-label="手帳翻頁"><button id="yearbook-prev">上一頁</button><button id="yearbook-next">下一頁</button></nav></section>`;
  const mode = dialog.querySelector<HTMLSelectElement>('#yearbook-mode')!;
  const year = dialog.querySelector<HTMLSelectElement>('#yearbook-year')!;
  const entries = dialog.querySelector<HTMLElement>('#yearbook-entries')!;
  const count = dialog.querySelector<HTMLElement>('#yearbook-count')!;
  const previous = dialog.querySelector<HTMLButtonElement>('#yearbook-prev')!;
  const next = dialog.querySelector<HTMLButtonElement>('#yearbook-next')!;
  const close = dialog.querySelector<HTMLButtonElement>('header button')!;
  let page = 0;
  mode.value = book.encounters.length ? 'encounters' : book.history.length ? 'history' : 'life';

  const showPage = () => {
    const kind = mode.value as Page;
    const rows = book[kind].filter(row => row.date.startsWith(year.value));
    const start = page * pageSize;
    const slice = rows.slice(start, start + pageSize);
    const range = rows.length ? `${year.value} 年 · 第 ${start + 1}–${start + slice.length} 則，共 ${rows.length} 則` : '';
    count.textContent = !rows.length ? ({ history: '這段人生仍未走到已收錄的公開消息。', encounters: '目前沒有可對照到公開消息的選擇。你可以先翻閱編年史。', life: '這一年的生活仍待寫下。' })[kind] : range;
    entries.innerHTML = slice.map(row => 'personal' in row ? storyCard(row, state) : lifeCard(row, state)).join('');
    previous.disabled = page === 0;
    next.disabled = start + pageSize >= rows.length;
    previous.parentElement!.hidden = rows.length <= pageSize;
  };
  const selectYears = () => {
    const prior = year.value;
    const years = [...new Set(book[mode.value as Page].map(row => row.date.slice(0, 4)))];
    year.innerHTML = years.map(value => `<option>${escape(value)}</option>`).join('');
    year.disabled = !years.length;
    if (years.includes(prior)) year.value = prior;
    page = 0;
    showPage();
  };
  mode.addEventListener('change', selectYears);
  year.addEventListener('change', () => { page = 0; showPage(); });
  previous.addEventListener('click', () => { page--; showPage(); entries.scrollIntoView({block:'start'}); });
  next.addEventListener('click', () => { page++; showPage(); entries.scrollIntoView({block:'start'}); });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { dialog.remove(); document.querySelector<HTMLButtonElement>('#open-yearbook')?.focus({preventScroll:true}); }, {once:true});
  selectYears();
  document.body.append(dialog);
  dialog.showModal();
}

