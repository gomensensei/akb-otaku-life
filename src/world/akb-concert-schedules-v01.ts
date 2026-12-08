// Source-backed schedules for the current runtime; older engine snapshots do not import this overlay.
export type ScheduledConcertSession={dateTime:string;label:string};
export type ScheduledConcertOverride={sourceIds:string[];opensDate:string;opensTime:string;closesDate:string;closesTime:string;ticketPriceJpy:number;planningNote:string;sessions:ScheduledConcertSession[]};

export const AKB_CONCERT_SCHEDULE_OVERRIDES:Readonly<Record<string,ScheduledConcertOverride>>={
  'akb-2026-spring-four-concept-concerts':{
    sourceIds:['AKB15-S2254'],
    opensDate:'2026-02-06',
    opensTime:'18:00',
    closesDate:'2026-02-15',
    closesTime:'23:59',
    ticketPriceJpy:12000,
    planningNote:'官方一般受付為2月6日18:00至2月15日23:59（日本時間）；遊戲只按日期判斷截止，不模擬當日下單時刻。一般指定席官方票價為¥12,000；遊戲票費是抽象生活單位，不作日圓換算。',
    sessions:[
      {dateTime:'2026-04-03T18:00',label:'向井地美音卒業コンサート'},
      {dateTime:'2026-04-04T18:00',label:'「私たちだけじゃダメですか？」Part1：Again'},
      {dateTime:'2026-04-05T12:00',label:'「私たちだけじゃダメですか？」Part2：Kokokara'},
      {dateTime:'2026-04-05T18:00',label:'「私たちだけじゃダメですか？」Part3：Beyond'},
    ],
  },
};
