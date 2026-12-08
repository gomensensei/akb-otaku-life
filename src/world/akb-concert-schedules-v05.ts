import { AKB_CONCERT_SCHEDULE_OVERRIDES as V04 } from './akb-concert-schedules-v04';

// H822 adds date-separated simulated draws; it does not reproduce the official ticket system or historical odds.
export const AKB_CONCERT_SCHEDULE_OVERRIDES = {
  ...V04,
  'akb-2016-yukirin-1st-tour-2016': {
    ...V04['akb-2016-yukirin-1st-tour-2016'],
    planningNote: 'Avex公告列一般指定席¥6,480及每宗申請最多4張；本作只模擬一位玩家選一場、申請一張，不把此簡化說成官方場次上限。公告僅稱超額時抽選，沒有公布中籤率或容量；每場8%與候補另一次8%均為遊戲假設。遊戲票費12是抽象生活單位，沒有按日圓換算；交通、行程時間與休假按地域層級估算，不是實際票價或僱主批准。公告列4月5日初回與4月8日キャンセル待ち結果；本作只在月度時鐘的這兩個日期顯示兩次模擬抽選，不仿真官方票務或結果時刻。海外申請資格與同行票數不在模型內。',
  },
} as const;
