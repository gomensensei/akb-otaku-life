import fs from 'node:fs';

const file='src/sim/akb-life.ts';
let life=fs.readFileSync(file,'utf8');
const once=(before,after,label)=>{const n=life.split(before).length-1;if(n!==1)throw new Error(`${label}: expected 1 anchor, found ${n}`);life=life.replace(before,after);};

once(
  "import {AKB_MOMENTS,akbMoment,YAKUSHIJI_NOTICE,YAKUSHIJI_LINEUP,YAKUSHIJI_LOGISTICS,YAKUSHIJI_EVENT_DAY,YAKUSHIJI_DVD,YAKUSHIJI_MOMENTS} from '../world/akb-moments-v70';",
  "import {AKB_MOMENTS,akbMoment} from '../world/akb-moments-v71';\nimport {YAKUSHIJI_NOTICE,YAKUSHIJI_LINEUP,YAKUSHIJI_LOGISTICS,YAKUSHIJI_EVENT_DAY,YAKUSHIJI_DVD,YAKUSHIJI_MOMENTS} from '../world/akb-moments-v70';\nimport {AKI_MATSURI_DAY,AKI_MATSURI_RECAP,AKI_MATSURI_MOMENTS} from '../world/akb-moments-v71';",
  'moment imports',
);
once("'yakushiji-dvd-save'|'chocolove-follow'", "'yakushiji-dvd-save'|'aki-matsuri-day-read'|'aki-matsuri-beginner-note'|'aki-matsuri-nmb-follow'|'aki-matsuri-recap-read'|'aki-matsuri-compare'|'aki-matsuri-save'|'chocolove-follow'", 'typed response union');
once(
  "const YAKUSHIJI_RESPONSES=new Set(['yakushiji-notice-read','yakushiji-notice-calendar','yakushiji-notice-save','yakushiji-lineup-read','yakushiji-lineup-calendar','yakushiji-lineup-save','yakushiji-logistics-read','yakushiji-logistics-calendar','yakushiji-logistics-save','yakushiji-day-read','yakushiji-day-reflect','yakushiji-day-save','yakushiji-dvd-read','yakushiji-dvd-compare','yakushiji-dvd-save']);",
  "const YAKUSHIJI_RESPONSES=new Set(['yakushiji-notice-read','yakushiji-notice-calendar','yakushiji-notice-save','yakushiji-lineup-read','yakushiji-lineup-calendar','yakushiji-lineup-save','yakushiji-logistics-read','yakushiji-logistics-calendar','yakushiji-logistics-save','yakushiji-day-read','yakushiji-day-reflect','yakushiji-day-save','yakushiji-dvd-read','yakushiji-dvd-compare','yakushiji-dvd-save']);\nconst AKI_MATSURI_RESPONSES=new Set(['aki-matsuri-day-read','aki-matsuri-beginner-note','aki-matsuri-nmb-follow','aki-matsuri-recap-read','aki-matsuri-compare','aki-matsuri-save']);",
  'response set',
);
once(
  'const teamBBeijingLifeCue=(s:State)=>{',
  "const akiMatsuriLifeCue=(s:State)=>{\n  const schedule=age(s)<18?'你當時仍在學；放學後讀報或只記下《Beginner》發售日都可以':s.workplace?.schedule==='rotating'?'你當時要把週末戶外活動放回輪班與休息表，不預設能換班':s.job?'你當時可按工時、照顧責任與收入選擇讀報或略過':'你當時可按家庭、學業與日常安排決定要看哪一段';\n  const place=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'活動在東京・葛西臨海公園；身在東京也不代表能到場':s.residence.prefecture==='JP-27'?'你住在大阪府，NMB48的新消息有地域吸引力；東京現場仍不等於你能遠征':'你住在日本其他地區；這張新聞卡不代表即時觸及或交通可行'):'你身在日本以外；這是模擬的個人新聞接觸，不推定當年跨境媒體、購票或旅程可達';\n  return `${schedule}；${place}；雨中演出只是一段報道，不要求你到場或冒雨追星。`;\n};\nconst teamBBeijingLifeCue=(s:State)=>{",
  'life cue',
);
once(
  "  const yakushijiFollowup=YAKUSHIJI_MOMENTS.includes(m.id as typeof YAKUSHIJI_MOMENTS[number])&&yakushijiSeenBefore?' 你把先前的公演公告／名單與這次消息連成自己的追看次序；這只記錄個人讀報回憶，不代表入會、抽選、買到周邊、赴場或成員私人回應。':'';",
  "  const yakushijiFollowup=YAKUSHIJI_MOMENTS.includes(m.id as typeof YAKUSHIJI_MOMENTS[number])&&yakushijiSeenBefore?' 你把先前的公演公告／名單與這次消息連成自己的追看次序；這只記錄個人讀報回憶，不代表入會、抽選、買到周邊、赴場或成員私人回應。':'';\n  const akiMatsuriSeenBefore=AKI_MATSURI_MOMENTS.some(id=>id!==m.id&&s.akb!.memories.some(memory=>memory.id===id&&AKI_MATSURI_RESPONSES.has(memory.response)));\n  const akiMatsuriFollowup=AKI_MATSURI_MOMENTS.includes(m.id as typeof AKI_MATSURI_MOMENTS[number])&&akiMatsuriSeenBefore?' 你把秋祭首日新聞與後來的回顧連成自己的消息順序；這不是到場、收聽或看到NMB48全體名單的證明。':'';",
  'delayed callback state',
);
once('+yakushijiFollowup;', '+yakushijiFollowup+akiMatsuriFollowup;', 'news callback');
once(
  '  ]:[];\n  const akbingo2008Choices=m.id===AKBINGO_OHORI_START?[',
  `  ]:[];
  const akiMatsuriChoices=m.id===AKI_MATSURI_DAY?[
    o('akb-aki-matsuri-day-read','讀雨中現場報道：歌、天氣與新團首次亮相','花2小時讀MANTANWEB當晚報道：兩場合計約26,000人的數字是媒體估算；雨勢接近豪雨、《Beginner》在正式發售前首度披露，NMB48一期研究生亦首次公開亮相。報道不是你的入場或收視證明。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-day-read'},0,2),
    o('akb-aki-matsuri-beginner-note','先記住《Beginner》：六種Center編舞的嘗試','花1小時留意前田敦子擔任當日Center，以及歌曲按Center不同安排六種舞步；可等10月27日官方發售資料再看，也可只留下這個舞台線索。沒有購買或聽歌要求。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-beginner-note'},0,1),
    o('akb-aki-matsuri-nmb-follow','對大阪・難波的新姊妹團多看一眼','花1小時記下同期報道所稱的NMB48公開亮相及26名一期研究生；這個報道口徑不是永久名冊，也不把NMB期別併入AKB48。你可以往後留意、先不選成員或完全略過。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-nmb-follow'},0,1),
  ]:m.id===AKI_MATSURI_RECAP?[
    o('akb-aki-matsuri-recap-read','讀10月11日回顧：白天卡拉OK、晚上演唱會','花2小時讀WEBザテレビジョン後續報道：白天有卡拉OK與才藝環節，晚上是演唱會；「每場約13,000人」仍是新聞報道數字，不當驗票結果。報道亦記錄高橋みなみ對雨勢與到場觀眾的公開致謝。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-recap-read'},0,2),
    o('akb-aki-matsuri-compare','把《Beginner》首次披露與正式發售日分開保存','花1小時整理10月9日舞台初披露與10月27日單曲發售的時間差；你可以從任何一天才認識歌曲，不需要先到東京現場。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-compare'},0,1),
    o('akb-aki-matsuri-save','存下秋祭新聞，今天留給自己的生活','花1小時只保存回顧日期或NMB48線索，也可以把時間留給課業、工作、照顧和休息。略過不會扣粉絲度或成就。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-save'},0,1),
  ]:[];
  const akbingo2008Choices=m.id===AKBINGO_OHORI_START?[`,
  'Aki choice blocks',
);
once('    ...yakushijiChoices,', '    ...yakushijiChoices,\n    ...akiMatsuriChoices,', 'news choices dispatch');
once('||YAKUSHIJI_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)', '||YAKUSHIJI_RESPONSES.has(e.response)||AKI_MATSURI_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)', 'interest accounting');
once(
  '  const yakushijiMemoryText=',
  "  const akiMatsuriMemoryText=AKI_MATSURI_RESPONSES.has(echo.response)&&AKI_MATSURI_MOMENTS.includes(echo.id as typeof AKI_MATSURI_MOMENTS[number])?(echo.id===AKI_MATSURI_DAY?'你在'+echo.observed+'讀過秋祭首日報道；回望的是你如何注意雨勢、《Beginner》與NMB48消息，不表示自己到過葛西臨海公園。':'你在'+echo.observed+'讀過WEBザテレビジョン回顧；記得的是自己的新聞接觸次序，不表示曾入場、收看現場或認識任何成員。'):null;\n  const yakushijiMemoryText=",
  'memory text',
);
once('??yakushijiMemoryText??resolvedMemoryText', '??akiMatsuriMemoryText??yakushijiMemoryText??resolvedMemoryText', 'memory dispatch');
once(
  '    if(TEAM_B_WAITING_RESPONSES.has(e.response)&&TEAM_B_WAITING_MOMENTS.includes(e.id as typeof TEAM_B_WAITING_MOMENTS[number])){',
  `    if(AKI_MATSURI_RESPONSES.has(e.response)&&AKI_MATSURI_MOMENTS.includes(e.id as typeof AKI_MATSURI_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&AKI_MATSURI_MOMENTS.includes(memory.id as typeof AKI_MATSURI_MOMENTS[number])&&AKI_MATSURI_RESPONSES.has(memory.response));
      const callback=prior?' 你之前已讀過秋祭其中一則報道；現在接上的只是你的個人回顧次序，不是現場經歷。':'';
      const text=e.id===AKI_MATSURI_DAY
        ?e.response==='aki-matsuri-beginner-note'?'你記下《Beginner》在2010年10月9日秋祭首度披露、10月27日發售；六種Center編舞是報道中的公開介紹。':e.response==='aki-matsuri-nmb-follow'?'你把大阪・難波的NMB48首次公開亮相列入自己的新聞興趣；同期報道的26人數字不等於長期官方名冊。':'你讀到同期報道稱秋祭兩場合計約26,000人，途中雨勢接近豪雨；這是媒體估算，不是你到場或當日收視記錄。'
        :e.response==='aki-matsuri-compare'?'你把10月9日初披露與10月27日正式發售日期分開保存，沒有把讀報寫成購買或收聽。':e.response==='aki-matsuri-save'?'你只保存秋祭回顧或略過這條新聞，保留了時間和生活安排。':'你讀到WEBザテレビジョン對白天卡拉OK／才藝、晚間演唱會的回顧；每場約13,000仍屬媒體估算。';
      note(s,text+callback+akiMatsuriLifeCue(s),'neutral',['AKB15-S461於2010-10-09同期報道；AKB15-S460於2010-10-11後續回顧；沒有模擬購票、交通、請假、到場、收看或成員私人回應'],m.sources);return null;
    }
    if(TEAM_B_WAITING_RESPONSES.has(e.response)&&TEAM_B_WAITING_MOMENTS.includes(e.id as typeof TEAM_B_WAITING_MOMENTS[number])){`,
  'action response handler',
);

fs.writeFileSync(file,life,'utf8');
console.log('H731 life integration added: two report moments, six free choices, source-bounded responses and delayed personal memory.');
