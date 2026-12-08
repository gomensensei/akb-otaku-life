import { AKB_CONCERT_SCHEDULE_OVERRIDES as V03 } from './akb-concert-schedules-v03';

// H819 source-backed dates and venues; odds, companion arrangements and travel costs remain game assumptions.
export const AKB_CONCERT_SCHEDULE_OVERRIDES = {
  ...V03,
  'akb-2016-yukirin-1st-tour-2016': {
    sourceIds: ['AKB15-S2365'],
    opensDate: '2016-03-30',
    opensTime: '10:00',
    closesDate: '2016-04-03',
    closesTime: '10:00',
    ticketPriceJpy: 6480,
    planningNote: 'Avex公告列一般指定席¥6,480及每宗申請最多4張；本作只模擬一位玩家選一場、申請一張，不把此簡化說成官方場次上限。公告僅稱超額時抽選，沒有公布中籤率或容量；每場8%及各場獨立是遊戲假設。遊戲票費12是抽象生活單位，沒有按日圓換算；交通、行程時間與休假按地域層級估算，不是實際票價或僱主批准。公告另列4月5日初回結果及4月8日候補結果；遊戲使用既有抽選流程，沒有重現候補二次抽選。海外申請資格與同行票數不在模型內。',
    sessions: [
      { dateTime: '2016-04-14T19:00', label: '4月14日｜新潟県民会館 大ホール｜開場18:15／開演19:00' },
      { dateTime: '2016-04-21T19:00', label: '4月21日｜フェスティバルホール（大阪）｜開場18:00／開演19:00' },
      { dateTime: '2016-04-22T19:00', label: '4月22日｜名古屋市公会堂 大ホール｜開場18:15／開演19:00' },
      { dateTime: '2016-05-11T19:00', label: '5月11日｜NHKホール（東京）｜開場18:00／開演19:00' },
      { dateTime: '2016-05-12T19:00', label: '5月12日｜NHKホール（東京）｜開場18:00／開演19:00' },
      { dateTime: '2016-05-29T18:00', label: '5月29日｜鹿児島市民文化ホール 第1ホール｜開場17:15／開演18:00' },
    ],
  },
} as const;
