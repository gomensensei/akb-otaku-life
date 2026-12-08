import {AKB_MOMENTS as V73,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT} from './akb-moments-v73';
import type {AkbMoment} from './akb-moments-v12';
export {BEGINNER_RECORD_AWARD_NOMINATION,BEGINNER_RECORD_AWARD_RESULT,FLYING_GET_RECORD_AWARD_RESULT,RECORD_AWARD_MOMENTS} from './akb-moments-v73';
export {SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT};

export const KAMIKYOKUTACHI_ALBUM_NO1='akb-2010-kamikyokutachi-first-weekly-album-no1';
export const KAMIKYOKUTACHI_ALBUM_NO1_MOMENT:AkbMoment={
  id:KAMIKYOKUTACHI_ALBUM_NO1,
  kind:'report',
  available:'2010-04-13',
  date:'2010-04-19',
  publiclyKnownFrom:'2010-04-13',
  title:'《神曲たち》取得AKB48首次專輯週榜首位：春日合輯把舊歌放在同一張唱片',
  text:'ORICON於2010年4月13日報道，《神曲たち》在4月7日發售，登上4月19日付週間アルバムランキング首位，並以初週29.5萬枚成為AKB48首次專輯週榜第一的作品。這是ORICON的作品枚數與週榜紀錄，不是獨立買家、聽眾或新飯人數。AKB48官方目錄分列通常盤與劇場盤，兩頁目前所列內容不同；目錄資料不證明當年各地有貨、任何玩家能取得某版，或玩家曾購買。',
  sources:['AKB15-S1387','AKB15-S1388','AKB15-S1389'],
  mode:'news',
  audienceCountries:['JP'],
  exposureChance:0.2,
  availabilityNote:'新聞公開日為2010-04-13，榜期為4月19日付；0.20只是假設性遊戲抽選參數，不是歷史讀報率或粉絲比例。此批來源沒有核實2010年日本境外新聞觸及、唱片供貨或購買途徑。'
};

export const AKB_MOMENTS:AkbMoment[]=[...V73,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
