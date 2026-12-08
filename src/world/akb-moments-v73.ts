import {AKB_MOMENTS as V72} from './akb-moments-v72';
import type {AkbMoment} from './akb-moments-v12';
export {BEGINNER_RECORD_AWARD_NOMINATION,BEGINNER_RECORD_AWARD_RESULT,FLYING_GET_RECORD_AWARD_RESULT,RECORD_AWARD_MOMENTS} from './akb-moments-v72';

export const SKE_EXCLUSIVE_ANNOUNCEMENT='ske48-jurina-exclusive-announcement-2015';
export const SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT:AkbMoment={
  id:SKE_EXCLUSIVE_ANNOUNCEMENT,
  kind:'report',
  available:'2015-10-22',
  date:'2015-10-21',
  publiclyKnownFrom:'2015-10-22',
  title:'松井珠理奈宣布以SKE48專任方向活動：七年前的W Center回到報道中',
  text:'松井珠理奈於10月21日深夜在《AKB48のオールナイトニッポン》直播時公開宣布決定以SKE48專任方向活動。ORICON於翌日報道，並明言當時正式解除AKB48兼任的日期未定；文章同時回顧她與前田敦子在2008年《大声ダイヤモンド》擔任W Center。這是媒體對公開發言的記錄，不代表她否定AKB48，也不代表所有粉絲有同一反應。她的職涯選擇會按公開時間線發展，不受玩家取捨改寫。',
  quote:'SKE専任、SKE一本で行く',
  sources:['AKB15-S364'],
  memberIds:['akb-person:d6bade0931c7'],
  mode:'news',
  audienceCountries:['JP'],
  exposureChance:0.24,
  availabilityNote:'2015-10-22是ORICON報道公開日；遊戲曝光權重是模擬參數，不是日本收聽率、全國到達率或實際粉絲比例。海外即時取得途徑未由本來源確認。'
};

export const AKB_MOMENTS:AkbMoment[]=[...V72,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
