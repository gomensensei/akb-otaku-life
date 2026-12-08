import {AKB_CONCERT_SCHEDULE_OVERRIDES as V02} from './akb-concert-schedules-v02';

type ScheduledConcertSession={dateTime:string;label:string};
type ScheduledConcertOverride={sourceIds:string[];opensDate?:string;opensTime?:string;closesDate?:string;closesTime?:string;ticketPriceJpy?:number;planningNote?:string;sessions:ScheduledConcertSession[]};

// growth-0.22 adds the official six-show December schedule; lottery odds and abstract costs remain game assumptions.
export const AKB_CONCERT_SCHEDULE_OVERRIDES:Readonly<Record<string,ScheduledConcertOverride>>={
  ...V02,
  'budokan-20':{
    sourceIds:['AKB13-S11'],
    opensDate:'2025-09-26',
    closesDate:'2025-10-07',
    ticketPriceJpy:11000,
    planningNote:'AKB48官方公告列出六場開演時間及一般席¥11,000；遊戲只用公告一般販售日期作申請窗口，抽選率8%、生活票費12及各場獨立性均為遊戲假設。每場按所在地與當月生活容量評估；同日午、晚場分開選取。',
    sessions:[
      {dateTime:'2025-12-04T18:30',label:'12月4日｜リクエストアワー セットリストベスト20（18:30）'},
      {dateTime:'2025-12-05T18:30',label:'12月5日｜20周年記念コンサート Part1（18:30）'},
      {dateTime:'2025-12-06T12:00',label:'12月6日｜〜PARTYが始まるよ ツアーファイナル Part1〜（12:00）'},
      {dateTime:'2025-12-06T18:30',label:'12月6日｜20周年記念コンサート Part2（18:30）'},
      {dateTime:'2025-12-07T12:00',label:'12月7日｜〜PARTYが始まるよ ツアーファイナル Part2〜（12:00）'},
      {dateTime:'2025-12-07T18:30',label:'12月7日｜20周年記念コンサート Part3（18:30）'},
    ],
  },
};
