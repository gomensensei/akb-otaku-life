import {AKB_MOMENTS as V78} from './akb-moments-v78';
import type {AkbMoment} from './akb-moments-v12';
export * from './akb-moments-v78';
export const KASHIWAGI_SHORTCAKE_RELEASE='akb-2013-kashiwagi-short-cake-solo-debut-single-release';
export const KASHIWAGI_BIRTHDAY_WEDDING_RELEASE='akb-2013-kashiwagi-birthday-wedding-solo-single-release';
export const KASHIWAGI_SHORTCAKE_CHART_NOTICE='akb-2013-kashiwagi-shortcake-oricon-daily-no1-notice';
export const KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE='akb-2013-kashiwagi-second-solo-live-bluray-release';
const kashiwagiWorks=V78.map((m):AkbMoment=>{
 if(m.id===KASHIWAGI_SHORTCAKE_RELEASE)return {...m,sources:['AKB15-S2323'],text:'Avex官方唱片目錄列柏木由紀個人出道單曲「ショートケーキ」於2013年2月6日發售。作品可成為當日接觸或日後補認識的入口；目錄日期不證明你聽過、買過或取得活動券。'};
 if(m.id===KASHIWAGI_BIRTHDAY_WEDDING_RELEASE)return {...m,sources:['AKB15-S2323','AKB15-S2325'],text:'Avex官方目錄列「Birthday wedding」於2013年10月16日發售。官方商品頁另列六種形態及抽選／隨機特典；這些是頁面所示條款，不代表個人應募、抽中、購買或出席。可以聽歌、讀規則、略過或稍後回看。'};
 return m;
});
export const KASHIWAGI_SOLO_WORK_MOMENTS:AkbMoment[]=[
 {id:KASHIWAGI_SHORTCAKE_CHART_NOTICE,kind:'report',available:'2013-02-07',date:'2013-02-06',publiclyKnownFrom:'2013-02-07',title:'Avex公布：「ショートケーキ」2/6付 ORICON 日榜第一',text:'Avex於2013年2月7日公告，柏木由紀solo debut單曲「ショートケーキ」在2/6付ORICONデイリーチャート獲第1位。這是唱片公司公告的日榜消息；沒有銷量枚數或週榜名次。你可以免費讀公告、只記日期、稍後再查或略過。',sources:['AKB15-S2324'],mode:'news',memberIds:['akb-person:d05fc2cc24fd']},
 {id:KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE,kind:'release',available:'2013-06-19',date:'2013-06-19',title:'柏木由紀 2nd ソロライブ Blu-ray 商品目錄列示發售',text:'Avex現行官方目錄列「柏木由紀 2nd ソロライブ 寝ても覚めてもゆきりんワールド ～夢中にさせちゃうぞっ♡～」Blu-ray於2013年6月19日發售。原始頁刊載時間未保留；這是後來可查的家庭回看商品線索，不推定演出日期、玩家買到、借到、播放或所在地供應。',sources:['AKB15-S2323'],mode:'news',memberIds:['akb-person:d05fc2cc24fd']},
];
export const AKB_MOMENTS:AkbMoment[]=[...kashiwagiWorks,...KASHIWAGI_SOLO_WORK_MOMENTS];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
