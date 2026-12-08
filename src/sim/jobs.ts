export const SECTORS={service:'零售・服務',industry:'製造・物流',agriculture:'農林・水產',office:'文職・商務',digital:'資訊・數碼',creative:'創作・文化'} as const;
export type Sector=keyof typeof SECTORS;
type Skill='music'|'language'|'digital'|'craft'|'care'|'movement';
type Job={name:string;sector:Sector;income:number;hours:number;leave:number;skill:Skill|null;level:number;effort:number;description:string;schedule:'fixed'|'rotating'|'flexible'|'seasonal';from:number};
function job(name:string,sector:Sector,income:number,hours:number,leave:number,skill:Skill|null,level:number,effort:number,description:string,schedule:Job['schedule']='fixed',from=1960):Job{return{name,sector,income,hours,leave,skill,level,effort,description,schedule,from};}
// Original game assumptions, not wages, qualifications or employment statistics for a country/year.
export const JOBS={
  service:job('服務業','service',100,42,2,null,0,20,'需要輪值，週末未必有空。','rotating'),
  shop:job('店舖銷售員','service',105,40,2,'care',3,18,'與客人溝通，週末經常較忙。','rotating'),
  hotel:job('旅館接待員','service',115,44,2,'language',6,18,'接待與交更，須安排假期。','rotating'),
  cook:job('餐飲廚房助手','service',110,46,1,'craft',3,28,'站立與繁忙時段較多。','rotating'),
  barista:job('咖啡店員','service',100,36,2,'care',3,16,'練習手藝，排班仍要協調。','rotating'),
  cleaner:job('清潔工作員','service',95,36,2,null,0,28,'體力工作，有早晚班安排。','rotating'),
  eventstaff:job('活動場務','service',110,42,1,'care',4,24,'工作往往碰上週末，場務身份不保證觀賞演出。','rotating'),
  libraryassistant:job('圖書館輔助員','service',100,35,3,'language',5,10,'整理與服務讀者，仍要輪值。'),
  factory:job('工廠作業員','industry',135,46,1,'craft',4,35,'班表交替，活動日可能撞班。','rotating'),
  packaging:job('包裝作業員','industry',108,40,2,null,0,24,'重複作業與趕交付的時段。','rotating'),
  assembly:job('裝配作業員','industry',120,42,2,'craft',3,26,'靠實務經驗累積熟練度。','rotating'),
  machineassistant:job('機械操作助手','industry',140,44,2,'craft',10,28,'需要跟隨培訓與注意安全。','rotating'),
  quality:job('品質檢查員','industry',125,40,3,'digital',6,15,'細心檢查、記錄與交付。'),
  woodworker:job('木工助手','industry',115,40,2,'craft',8,30,'手作與體力並重。'),
  printing:job('印刷製作員','industry',120,42,2,'craft',6,24,'交稿前可能較忙。','rotating'),
  warehouse:job('倉務員','industry',118,42,2,'movement',3,30,'搬運、分揀與早晚班。','rotating'),
  agriculture:job('農務','agriculture',105,38,3,'movement',4,40,'各縣都可尋找相關工作，農忙月份工時上升。','seasonal'),
  horticulture:job('園藝助手','agriculture',108,36,3,'craft',4,28,'戶外與植栽工作，天候影響安排。','seasonal'),
  orchard:job('果園工作員','agriculture',110,38,3,'movement',5,36,'採收期要留下更多時間。','seasonal'),
  greenhouse:job('溫室栽培助手','agriculture',112,38,3,'craft',6,28,'照看植株與設備。','seasonal'),
  farmworker:job('農場季節工','agriculture',95,40,2,null,0,38,'工作機會與忙碌程度隨季節改變。','seasonal'),
  fishingassistant:job('水產加工助手','agriculture',120,42,2,'craft',4,30,'處理與包裝工作，早班較常見。','rotating'),
  office:job('一般文職','office',125,40,3,'language',8,12,'較固定的工作日，需要溝通能力。'),
  admin:job('行政助理','office',118,38,3,'language',6,12,'整理、聯絡與跟進日常安排。'),
  customersupport:job('客戶支援員','office',115,40,2,'care',6,16,'溝通與排解問題，也可能輪值。','rotating'),
  bookkeeping:job('帳務助理','office',125,38,3,'digital',8,10,'整理帳目，結算時段較忙。'),
  marketing:job('市場企劃助理','office',135,40,3,'language',10,14,'企劃與溝通，需要時間交付。'),
  translator:job('一般翻譯接案','office',120,32,4,'language',18,10,'不涵蓋須另取認證的法律或醫療翻譯。','flexible'),
  dataentry:job('資料整理員','office',110,36,3,'digital',4,10,'把資料整理成可用紀錄。', 'fixed',1980),
  remote:job('遠端技術工作','digital',160,36,4,'digital',16,8,'時間較彈性，需要技術與可用網絡。','flexible',2000),
  webdeveloper:job('網頁開發員','digital',155,40,3,'digital',16,10,'持續學習與維護作品。','fixed',1995),
  itsupport:job('資訊支援員','digital',135,40,3,'digital',10,14,'需要排解問題，有時要當值。','rotating',1985),
  softwareqa:job('軟件測試員','digital',140,38,3,'digital',12,10,'測試與記錄問題。','fixed',1990),
  dataanalyst:job('數據分析助理','digital',145,38,3,'digital',14,10,'整理與理解資料。','fixed',1990),
  videoeditor:job('影片剪接員','digital',125,36,3,'digital',10,12,'交稿前較忙，作品會慢慢累積。','flexible',1995),
  creative:job('創作接案','creative',110,32,4,'craft',12,12,'收入波動，作品與交付需要時間。','flexible'),
  illustrator:job('插畫接案','creative',112,32,4,'craft',14,10,'練習與作品集影響機會。','flexible'),
  photographer:job('攝影助手','creative',110,38,2,'craft',8,20,'活動多在週末，器材與體力都要安排。','rotating'),
  musician:job('音樂工作者','creative',105,32,3,'music',16,14,'練習、演出與收入都會波動。','flexible'),
  writer:job('文字工作者','creative',108,30,4,'language',14,8,'靠寫作、編輯與交付累積經驗。','flexible'),
  designer:job('設計助理','creative',125,38,3,'craft',12,12,'溝通、修改與截稿。'),
  craftshop:job('手作小店','creative',100,34,3,'craft',10,20,'製作與服務客人都需要時間。','flexible')
} satisfies Record<string,Job>;
export type Career=keyof typeof JOBS;
