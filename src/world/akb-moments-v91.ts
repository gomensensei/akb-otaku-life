import { AKB_MOMENTS as V90, AKB_MOMENT_SOURCES as V90_SOURCES, akbSourceLink as v90SourceLink } from './akb-moments-v90';
import type { AkbMoment } from './akb-moments-v12';

export const TEAM8_THIRD_TICKET_NOTICE = 'akb-2017-team8-third-anniversary-ticket-notice';
export const TEAM8_THIRD_SSA_REPORT = 'akb-2017-team8-third-anniversary-ssa-report';
export const TEAM8_THIRD_THEATER_REPORT = 'akb-2017-team8-third-anniversary-theater-report';
export const TEAM8_THIRD_MOMENTS = [TEAM8_THIRD_TICKET_NOTICE, TEAM8_THIRD_SSA_REPORT, TEAM8_THIRD_THEATER_REPORT] as const;

const ticketNotice: AkbMoment = {
  id: TEAM8_THIRD_TICKET_NOTICE,
  kind: 'report',
  available: '2017-03-16',
  date: '2017-04-02',
  publiclyKnownFrom: '2017-03-16',
  title: 'Team 8結成3周年前夜祭：售票、四區攤位與一小時限制',
  text: 'Team 8官方公布4月2日さいたまスーパーアリーナ前夜祭的指定席票價為7,800円，每次最多申請兩張；申請多於名額時抽選，受理期為3月17日至19日，3月20日起公布結果。入場時會隨機派發四種區域參加證，每張只可在所屬區域選一個攤位；祭典在開場後一小時結束。官方沒有提供抽選率或各區機率；公告不表示你申請、中選、赴場或能請假。',
  sources: ['AKB15-S841'],
  mode: 'news',
  exposureChance: 0.16,
};

const ssaReport: AkbMoment = {
  id: TEAM8_THIRD_SSA_REPORT,
  kind: 'report',
  available: '2017-04-27',
  date: '2017-04-02',
  publiclyKnownFrom: '2017-04-27',
  title: 'Team 8結成3周年前夜祭：さいたまスーパーアリーナ官方回顧',
  text: 'Team 8官方於4月27日回顧4月2日在さいたまスーパーアリーナ舉行的前夜祭，報道記載47名成員聚集、20種部活主題攤位、車椅子籃球與ボッチャ體驗、晝夜不同的前座節目，以及髙橋彩音帶領關東成員演出的舞台安排。這是官方事後報道，不代表你曾在場、參與攤位或接觸到成員。',
  sources: ['AKB15-S842'],
  mode: 'news',
  exposureChance: 0.16,
};

const theaterReport: AkbMoment = {
  id: TEAM8_THIRD_THEATER_REPORT,
  kind: 'report',
  available: '2017-05-02',
  date: '2017-04-03',
  publiclyKnownFrom: '2017-05-02',
  title: 'Team 8結成3周年劇場公演：五位成員首次登上AKB48劇場舞台',
  text: 'Team 8官方於5月2日回顧4月3日在AKB48劇場舉行的三周年特別公演，並記載47名成員首次全員在該劇場集合。野田陽菜乃、平野ひかる、髙橋彩香、寺田美咲、山田杏華五人首次登上該劇場舞台，共演「7時12分の初恋」；官方文章亦描述野田陽菜乃在自我介紹時落淚。可以從五人日文姓名中自選、延期或略過；這只表示玩家想多認識誰，不推定私人性格、回應或正式在籍日期。',
  sources: ['AKB15-S843'],
  mode: 'news',
  memberRoster: { groupLabels: ['Team 8三周年劇場初出演'], groupSize: 5, selectableThrough: '2017-12-31' },
  exposureChance: 0.16,
};

const moments: AkbMoment[] = [...V90, ticketNotice, ssaReport, theaterReport];
const addedSources = [
  { id: 'AKB15-S841', title: 'AKB48 Team 8官方：三周年前夜祭售票與攤位規則', url: 'https://www.akb48team8.jp/news/kanto/20170316-591438971039211.php' },
  { id: 'AKB15-S842', title: 'AKB48 Team 8官方：さいたまスーパーアリーナ三周年前夜祭回顧', url: 'https://www.akb48team8.jp/report/kanto/20170427-358811657695090.php' },
  { id: 'AKB15-S843', title: 'AKB48 Team 8官方：三周年劇場公演與五位成員初出演', url: 'https://www.akb48team8.jp/report/kanto/20170502-875586714734653.php' },
].filter(source => !V90_SOURCES.some(existing => existing.id === source.id));

export const AKB_MOMENT_SOURCES = [...V90_SOURCES, ...addedSources] as const;
export const AKB_MOMENTS: readonly AkbMoment[] = moments.sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v90SourceLink(id);
