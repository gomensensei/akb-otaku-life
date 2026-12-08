import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v70';
import type {AkbMoment} from './akb-moments-v12';

export const AKI_MATSURI_DAY='akb-2010-tokyo-aki-matsuri-day-one-media-report-2010-10-09';
export const AKI_MATSURI_RECAP='akb-2010-tokyo-aki-matsuri-next-day-report-2010-10-11';
export const AKI_MATSURI_MOMENTS=[AKI_MATSURI_DAY,AKI_MATSURI_RECAP] as const;

const additions:AkbMoment[]=[
  {
    id:AKI_MATSURI_DAY,kind:'report',date:'2010-10-09',available:'2010-10-09',
    publiclyKnownFrom:'MANTANWEB於2010年10月9日21:32刊出葛西臨海公園「AKB48 東京 秋祭り」當日報道；事件日、已完成表演與報道發佈日分開理解。',
    title:'葛西臨海公園的秋祭：雨勢變大，報道傳來《Beginner》初披露',
    text:'MANTANWEB當晚報道「AKB48 東京 秋祭り」在東京・葛西臨海公園舉行，稱午場與午後場合計約26,000名觀眾，並形容途中雨勢接近豪雨。報道記錄AKB48演出10月27日才發售的《Beginner》；當天由前田敦子任Center，歌曲按不同Center設有六種編舞版本。當日亦有大阪・難波的姊妹團NMB48首次在粉絲面前公開亮相，媒體報道列出26名一期研究生；這個同期報道數字不等於永久名冊或AKB期別。',
    sources:['AKB15-S461'],mode:'news',exposureChance:0.14,
  },
  {
    id:AKI_MATSURI_RECAP,kind:'report',date:'2010-10-09',available:'2010-10-11',
    publiclyKnownFrom:'WEBザテレビジョン於2010年10月11日刊出東京秋祭回顧，分述白天卡拉OK／才藝環節、晚間演唱會、戶外雨勢及NMB48亮相。',
    title:'兩天後再看秋祭回顧：白天卡拉OK，晚上才是演唱會',
    text:'WEBザテレビジョン把9日活動分作白天卡拉OK與才藝環節、晚上演唱會，報道稱兩場各約13,000人；這是同期媒體估算，不是驗票數。文章回顧《Beginner》初披露和前田敦子談到按Center設計六種舞步，也記下高橋みなみ就惡劣天氣與仍有觀眾到場公開致謝。NMB48一期研究生的26人亮相亦在報道中出現。你可以把它當音樂、天氣或新姊妹團的第一條新聞線索，也可以此前未聽過、現在才第一次讀到。',
    sources:['AKB15-S460'],mode:'news',exposureChance:0.11,
  },
];
const sourceAdditions=[
  {id:'AKB15-S460',title:'WEBザテレビジョン同期活動報道：東京秋祭り首日、〈Beginner〉及NMB48公開',url:'https://thetv.jp/news/detail/17673/'},
  {id:'AKB15-S461',title:'MANTANWEB同期報道：東京秋祭り豪雨、〈Beginner〉初披露及NMB48初公開',url:'https://mantan-web.jp/article/20101009dog00m200029000c.html'},
];
const known=new Set(PREVIOUS_SOURCES.map(row=>row.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(row=>!known.has(row.id))];
const ids=new Set(additions.map(row=>row.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(row=>!ids.has(row.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(row=>row.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(row=>row.id===id);
