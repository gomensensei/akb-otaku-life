import {AKB_CONCERT_SCHEDULE_OVERRIDES as V01,type ScheduledConcertOverride as V01Override} from './akb-concert-schedules-v01';

// growth-0.21.0 adds exact source-backed session times where a shared day contains multiple shows.
type ScheduledConcertOverride=Omit<V01Override,'opensDate'|'opensTime'|'closesDate'|'closesTime'|'ticketPriceJpy'|'planningNote'>&Partial<Pick<V01Override,'opensDate'|'opensTime'|'closesDate'|'closesTime'|'ticketPriceJpy'|'planningNote'>>;
export const AKB_CONCERT_SCHEDULE_OVERRIDES:Readonly<Record<string,ScheduledConcertOverride>>={
  ...V01,
  'akb-2024-17th-miyagi-tour-plan':{
    sourceIds:['AKB15-S235','AKB15-S245'],
    planningNote:'AKB48官方17期昇格記念LIVE頁列出宮城県／SENDAI GIGS於2024年7月21日14:00及18:30開演；遊戲保留同日不同場次。每場5%為既有遊戲假設，非官方中籤率；月度空檔不代表僱主逐日批准。',
    sessions:[
      {dateTime:'2024-07-21T14:00',label:'宮城県・SENDAI GIGS 昼公演（14:00開演）'},
      {dateTime:'2024-07-21T18:30',label:'宮城県・SENDAI GIGS 夜公演（18:30開演）'},
    ],
  },
};
