import { AKB_MOMENTS as V91, AKB_MOMENT_SOURCES as V91_SOURCES, akbSourceLink as v91SourceLink } from './akb-moments-v91';
import type { AkbMoment } from './akb-moments-v12';

export const CENTER_EXAM_NOTICE = 'akb-2018-center-exam-results-stream-notice';
export const CENTER_EXAM_RESULTS = 'akb-2018-center-exam-results-top16-report';
export const CENTER_EXAM_SONG = 'akb-2018-center-exam-kimi-wa-boku-no-kaze-release';
export const CENTER_EXAM_MOMENTS = [CENTER_EXAM_NOTICE, CENTER_EXAM_RESULTS, CENTER_EXAM_SONG] as const;

const notice: AkbMoment = {
  id: CENTER_EXAM_NOTICE,
  kind: 'report',
  available: '2018-03-13',
  date: '2018-03-15',
  publiclyKnownFrom: '2018-03-13',
  title: '2018 AKB48グループセンター試験：成績發表直播預告',
  text: 'AKB48官方於3月13日預告，3月15日21:00至21:45（予定）在SHOWROOM公布成員成績，並列出岩立沙穂、川本紗矢、込山榛香、田北香世子、中西智代梨、樋渡結依、福岡聖菜、向井地美音八名預定出演者。這是預告名單，不證明八人全部實際出演；也不證明玩家當晚有平台、網絡、語言或時間條件。',
  sources: ['AKB15-S929'],
  mode: 'news',
  exposureChance: 0.18,
};

const results: AkbMoment = {
  id: CENTER_EXAM_RESULTS,
  kind: 'report',
  available: '2018-03-15',
  date: '2018-03-15',
  publiclyKnownFrom: '2018-03-15',
  title: 'センター試験結果：向井地美音157／200分，16人特別選拔誕生',
  text: '日刊スポーツ3月15日同期報道記載成員成績在SHOWROOM公布：向井地美音157／200分第一，岩立沙穂與柏木由紀135分並列第二；前16名構成特別選拔。報道所列16人為向井地美音、岩立沙穂、柏木由紀、渕上舞、村雲颯香、福岡聖菜、日下部愛菜、横山由依、佐々木優佳里、川本紗矢、荒井優希、小田えりな、坂口理子、都築里佳、指原莉乃、入山杏奈。這是知識測驗成績，不是粉絲投票；不同報道的考生總量口徑不一，本事件不採用總數。',
  sources: ['AKB15-S930', 'AKB15-S932'],
  mode: 'news',
  exposureChance: 0.18,
};

const song: AkbMoment = {
  id: CENTER_EXAM_SONG,
  kind: 'release',
  available: '2018-05-30',
  date: '2018-05-30',
  publiclyKnownFrom: '2018-05-30',
  title: '「君は僕の風」發行：センター試験選拔的16人歌唱名單',
  text: 'AKB48官方唱片目錄列「君は僕の風」為52nd Single「Teacher Teacher」的AKB48グループセンター試験選拔歌曲，發行日為2018年5月30日，由向井地美音擔任Center。官方列出16名歌唱成員；本作可選名單只列其中九名AKB48本隊成員，另外七名姊妹團成員仍保留在歌曲史實中。作品名單不代表玩家購買、播放或曾見過錄音。',
  sources: ['AKB15-S932', 'AKB15-S930'],
  mode: 'news',
  memberRoster: { groupLabels: ['「君は僕の風」AKB48本隊歌唱成員'], groupSize: 9, selectableThrough: '2018-12-31' },
  exposureChance: 0.18,
};

const addedMoments: AkbMoment[] = [notice, results, song];
const moments: AkbMoment[] = [...V91, ...addedMoments];

export const AKB_MOMENT_SOURCES = [...V91_SOURCES] as const;
export const AKB_MOMENTS: readonly AkbMoment[] = moments.sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v91SourceLink(id);
