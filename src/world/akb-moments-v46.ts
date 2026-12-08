import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v45';

const additions:AkbMoment[]=[
  {
    id:'akb-2006-skirt-hirari-bonus-benefit-schedule',kind:'report',date:'2006-07-05',available:'2006-07-06',
    publiclyKnownFrom:'AKB48 Official Blog的文章資料標示2006-07-05 16:50:41 JST；7月6日為本作模擬的翌日媒體接觸日。',
    availabilityNote:'官方把A賞、K賞及B賞分別說明；公告未交代玩家個人資格、抽選／名額、郵費、海外寄送或各項安排最終完成情況。',
    title:'《スカート、ひらり》特典消息：花やしき、ゲネプロ與DVD',
    text:'AKB48 Official Blog更新《スカート、ひらり》初回生産限定CD特典的進度：A賞「AKB48メンバーといく花やしき」預定7月23日舉行；K賞Team A 3rd stageゲネプロ日期待定；B賞Team A 1st Season DVD已可在劇場換取，遠方收件者的郵寄預計延至翌週末。這是官方當時的日程與履行進度，不是你的購買或得獎紀錄；個人資格、抽選方法、郵費、海外寄送及最終寄送結果沒有在此確立。',
    sources:['AKB15-S554'],mode:'news',exposureChance:0.2,
  },
  {
    id:'akb-2006-asakusa-hanayashiki-tour-and-onigiri-attendee-report',kind:'report',date:'2006-07-23',available:'2006-07-24',
    publiclyKnownFrom:'墨田ペトリ堂的日記條目日期為2006-07-23，作者稱記錄當日參加的花やしきツアー；翌日是本作模擬的讀報接觸日。',
    availabilityNote:'同日參加者的第一人稱記錄；飯糰、巴士分配、觀眾換號和強雨縮短活動都歸因該作者，非官方完整名單或全體參加者共識。',
    title:'花やしきツアー：一位參加者記下巴士抽籤與雨中改動',
    text:'一位參加者在7月23日的日記中記錄花やしきツアー：作者描述活動中的飯糰環節、以抽籤分配巴士成員、部分觀眾互換巴士號碼，以及秋葉原至淺草的短程移動；他寫到強雨令當日流程縮短。文章只列出一部分成員，也包含作者自己的觀感。這不是完整出演名單、正式特典規則、所有參加者的共同體驗或每個人都會遇到的天氣。你可閱讀這一篇個人記錄、只保存「特典落地後也可能受現場條件改變」的線索，或略過；前一則官方公告也不代表你有資格或曾到場。',
    sources:['AKB15-S555'],mode:'news',exposureChance:0.18,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S554',title:'AKB48 Official Blog：《スカート、ひらり》初回生産限定CD特典日程',url:'https://ameblo.jp/akihabara48/entry-10014354826.html'},
  {id:'AKB15-S555',title:'墨田ペトリ堂：2006-07-23「AKB48 花やしきツアー」當日觀察',url:'https://petri.tdiary.net/20060723.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
