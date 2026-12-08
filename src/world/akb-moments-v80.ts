import { AKB_MOMENTS as V79 } from './akb-moments-v79';
import type { AkbMoment } from './akb-moments-v12';

export * from './akb-moments-v79';

export const KASHIWAGI_2016_FIRST_TOUR = 'akb-2016-yukirin-1st-tour-2016';

const kashiwagiFirstTour: AkbMoment = {
  id: KASHIWAGI_2016_FIRST_TOUR,
  kind: 'concert',
  available: '2016-03-30',
  publiclyKnownFrom: '2016-03-30',
  date: '2016-04-14',
  title: '柏木由紀 1st Tour：要不要為其中一場排出時間？',
  text: 'Avex於2016年3月30日公布柏木由紀首次日本縦断1st Tour：新潟、大阪、愛知、東京兩場及鹿児島，共六場。一般指定席每張¥6,480；公告列出3月30日10:00至4月3日10:00的一般申請期，超額時抽選，4月5日公布初回結果，候補抽選結果預定4月8日公布。未就學兒童不可入場，小學生以上須購票。現場計劃是可略過的遊戲分支；地域交通與可用時間為抽象估算。6至17歲需遊戲模型中的家庭支援達標，僅代表安排同行的虛構代理值，不是官方入場規則；陪同者票數與個人資格未模擬。',
  sources: ['AKB15-S2365'],
  mode: 'plan',
  opens: '2016-03-30',
  closes: '2016-04-03',
  memberIds: ['akb-person:d05fc2cc24fd'],
};

export const AKB_MOMENTS: AkbMoment[] = [...V79, kashiwagiFirstTour];
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
