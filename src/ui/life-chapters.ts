import { beginPlayerJournal } from '../sim/player-journal';
import './life-chapters.css';
import { command, create, ENGINE_VERSION, JOURNAL_142_VERSION, JOURNAL_141_VERSION, JOURNAL_140_VERSION, JOURNAL_139_VERSION, JOURNAL_138_VERSION, JOURNAL_137_VERSION, JOURNAL_136_VERSION, JOURNAL_135_VERSION, JOURNAL_134_VERSION, JOURNAL_133_VERSION, birthEngineVersion, JOURNAL_132_VERSION, JOURNAL_131_VERSION, JOURNAL_130_VERSION, JOURNAL_129_VERSION, JOURNAL_128_VERSION, JOURNAL_127_VERSION, JOURNAL_126_VERSION, type Session } from '../sim/engine';
import { randomBirth } from './random-birth';
import routes from './life-chapter-routes.json';

export type LifeChapterId = keyof typeof routes;
const chapterVersion = JOURNAL_135_VERSION;

export const lifeChapters = [
  {
    id: 'handshake', place: '2019 年 · 千葉県', title: '放工後，把參加券放進銀包',
    story: '29 歲的你在服務業輪班。《サステナブル》的幕張握手會就在縣內。普通盤、附券版，還是把錢留到出糧後？',
  },
  {
    id: 'distant', place: '2019 年 · 香港', title: '同一場握手會，隔著一程飛機',
    story: '17 歲的你在香港讀書，也聽說了幕張那一場。你算得出一張《サステナブル》的錢，來回日本的時間卻要另外想辦法。',
  },
  {
    id: 'hk', place: '2011 年 · 香港', title: '最後一堂課之後',
    story: '16 歲的你還在讀中學。同學聊起西九龍中心的 AKB48 官方店活動。你想聽聽這段報道，還是跟同學交換彼此的喜好？',
  },
  {
    id: 'single', place: '2009 年 · 栃木県', title: '輪班之間的一首《10年桜》',
    story: '49 歲，在服務業輪班。今天路過時記住了一個歌名。你會花點時間聽歌、買張唱片，還是照常下班回家？',
  },
  {
    id: 'concert', place: '2012 年 · 埼玉県', title: '八月哪一天能去東京ドーム？',
    story: '27 歲的你提早收到輪班表。東京ドーム有三個演出日，你可以選擇日期申請，也可以把週末留給自己。',
  },
  {
    id: 'modern', place: '2025 年 · 奈良県', title: '武道館的六場約定',
    story: '22 歲，二十周年公演的公告傳來。先研究一般販售日程、留意消息，或暫時把這件事放下，都來得及。',
  },
] as const satisfies readonly { id: LifeChapterId; place: string; title: string; story: string }[];

export function chapterMenu(): string {
  return `<section class="life-chapters" aria-labelledby="chapters-heading">
    <h2 id="chapters-heading" tabindex="-1">從人生片段開始</h2>
    <p>接續其中一人的經歷，從眼前這個抉擇玩下去。</p>
    <div class="chapter-grid">${lifeChapters.map(chapter => `<button type="button" class="chapter-card" data-chapter="${chapter.id}">
      <small>${chapter.place}</small><strong>${chapter.title}</strong><span>${chapter.story}</span>
    </button>`).join('')}</div>
  </section>`;
}

export function chapterForSession(game: Session): LifeChapterId | undefined {
  const chapter = lifeChapters.find(entry => routes[entry.id].seed === game.initial.seed);
  if (!chapter || game.initial.healthStories) return undefined;
  const original = randomBirth(game.initial.seed, false);
  if (game.initial.birthYear !== original.birthYear || game.initial.preset !== original.preset ||
      game.initial.country || game.initial.prefecture || game.initial.admin1 || game.initial.locality ||
      !['growth-0.124.0', 'growth-0.125.0', JOURNAL_126_VERSION, JOURNAL_127_VERSION, JOURNAL_128_VERSION, JOURNAL_129_VERSION, JOURNAL_130_VERSION, JOURNAL_132_VERSION, JOURNAL_131_VERSION, JOURNAL_133_VERSION, JOURNAL_134_VERSION, chapterVersion, JOURNAL_136_VERSION, JOURNAL_137_VERSION, JOURNAL_138_VERSION, JOURNAL_139_VERSION, JOURNAL_140_VERSION, JOURNAL_141_VERSION, JOURNAL_142_VERSION, ENGINE_VERSION].includes(game.state.version)) return undefined;
  const { choices } = routes[chapter.id];
  const expectedLength = choices.length * 2 + 1;
  if (game.commands.length < expectedLength) return undefined;
  for (let i = 0; i < expectedLength; i++) {
    const action = game.commands[i];
    const matches = i % 2 === 0 ? action.type === 'advance' && action.months === 1200
      : action.type === 'choose' && action.id === choices[(i - 1) / 2];
    if (!matches) return undefined;
  }
  return chapter.id;
}

export function restartLife(game: Session): Session {
  const chapter = chapterForSession(game);
  const originalVersion=birthEngineVersion(game.commands,game.state.version);
  if(!chapter)return create(game.initial,originalVersion);
  const reset=openLifeChapter(chapter,originalVersion);
  return game.state.annual?.heavyHealthConsent===true
    ?command(beginPlayerJournal(reset),{type:'allowHeavyHealth'}):reset;
}

export function openLifeChapter(id: string, version: string = chapterVersion): Session {
  const chapter = lifeChapters.find(entry => entry.id === id);
  if (!chapter) throw new Error('找不到這個人生片段。');
  const route = routes[chapter.id];
  // These choices were made through an ordinary random birth. Replay the prelude
  // so imports, restarts, resources and family memories follow the same rules.
  let game = create(randomBirth(route.seed, false), version);
  for (const choice of route.choices) {
    game = command(game, { type: 'advance', months: 1200 });
    game = command(game, { type: 'choose', id: choice });
  }
  game = command(game, { type: 'advance', months: 1200 });
  if (game.state.date !== route.date || game.state.pending?.rule !== route.rule) {
    throw new Error('這個人生片段的前情未能還原。');
  }
  return game;
}
