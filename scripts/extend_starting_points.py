"""Research-only multidimensional origins and counterexamples, not a character generator."""
import hashlib
import json
from datetime import datetime, timezone, timedelta
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/research/2026-10-23'
def write(name,data): (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
write('spec-current-reviewed.json',{'reviewed_at':datetime.now(timezone(timedelta(hours=8))).isoformat(timespec='seconds'),
 'scope':'Re-read all five owner-updated documents after the 02:00:54 revision; append progress separately.',
 'files':[{'path':name,'sha256':hashlib.sha256((ROOT/name).read_bytes()).hexdigest()} for name in
 ['PROJECT_GOAL.md','WORLD_MODEL.md','TASKS.md','AGENTS.md','README.md']]})

axes={
 'birth_and_residence':['出生國家','出生地區／城鄉','現居地','遷居歷史','國內交通接近性','時差','語言環境'],
 'cohort_and_stage':['出生年代','當下年齡','就學','初入職場','職涯穩定／轉換','建立伴侶關係','育兒','照顧家人','退休'],
 'interests':['旋律／演唱','舞蹈','樂器／編曲','動漫／遊戲','綜藝／戲劇','日文／翻譯','設計／手作','攝影','鐵路／旅行','飲食','運動','資料整理／歷史'],
 'work_and_resources':['學生','固定工作日受薪','輪班','零售／餐飲','季節性農務','自由接案','技術／創意工作','自僱小店','照顧工作','求職／失業','退休','無酬家務與照顧'],
 'household_and_relations':['獨居','與父母同住','伴侶同住','育兒','照顧長輩','手足影響','家人本來是飯','家人支持','家人中立','需要協商支出／時間'],
 'access_and_constraints':['可動用預算','儲蓄與債務','假期','班表可預測性','照顧替代人手','精力','裝置與網絡','日文理解','溝通／無障礙需要','私人空間'],
 'encounter_channels':['家庭接觸','朋友分享','當地有據播出','已發行影音媒體','語言／文化社群','官方公開內容','有據海外活動','已成立姊妹團連結','原有興趣牽引','遷居後新環境']}
write('starting-point-dimensions.json',{'evidence_class':'GAME_ASSUMPTION','status':'design_proposal','axes':axes,
 'layers':['origin_background','current_life_snapshot','possible_encounter'],
 'probabilities':None,'independent_uniform_sampling_allowed':False,'archetype_or_ending_id':None,
 'rules':['Infants have no occupation; later occupations require life-stage-consistent transitions.',
          'Birth region and current residence are distinct.',
          'A historic media record does not prove regional access.',
          'A possible encounter can be missed, declined or leave no lasting interest.',
          'F01–F17 do not select a character, job, personality or ending.',
          'Employment limits availability; it never determines fan identity or moral worth.',
          'Missing research means unknown availability, not a country-level ban.',
          'Do not multiply the axis counts into a claim of implemented or reachable biographies.']})

# Every example is invented for design review, never a claim about a real fan or a default region stereotype.
rows=[
 ('東京高中生',2010,16,'JP','JP','學生','旋律／演唱','與父母同住','朋友分享','金錢有限，近現場仍有年齡與時間限制'),
 ('東京夜班受薪者',2011,26,'JP','JP','輪班','綜藝／戲劇','獨居','朋友分享','有收入但出勤及睡眠令選擇不同'),
 ('福島農務青年',2012,23,'JP','JP','季節性農務','鐵路／旅行','與父母同住','已發行影音媒體','農忙、國內交通與儲蓄形成不同代價'),
 ('沖繩小店工作者',2018,28,'JP','JP','零售／餐飲','設計／手作','伴侶同住','朋友分享','遠距協作與跨海遠征都需按條件開放'),
 ('大阪育兒家庭',2010,32,'JP','JP','固定工作日受薪','旋律／演唱','育兒','家庭接觸','自由時間碎片化；家人未必與自己同樣喜歡'),
 ('青森工廠輪班者',2012,20,'JP','JP','輪班','樂器／編曲','與父母同住','已發行影音媒體','收入、加班及音樂興趣並非同一條軸'),
 ('北海道交通工作者',2020,35,'JP','JP','輪班','鐵路／旅行','伴侶同住','官方公開內容','線上活動另需當年資格、裝置及安靜時段'),
 ('日本大學生與飯家庭',2024,19,'JP','JP','學生','運動','家人本來是飯','家庭接觸','家人喜歡不保證本人喜歡'),
 ('日本退休攝影愛好者',2025,66,'JP','JP','退休','攝影','伴侶同住','原有興趣牽引','有時間但攝影只在明確許可範圍成立'),
 ('日本家務與照顧者',2023,41,'JP','JP','無酬家務與照顧','綜藝／戲劇','育兒','官方公開內容','照顧替代人手比總工時更關鍵'),
 ('香港中學生',2010,16,'HK','HK','學生','動漫／遊戲','與父母同住','朋友分享','共享裝置、語言、家長及旅行條件'),
 ('香港受薪專業人士',2013,29,'HK','HK','固定工作日受薪','旋律／演唱','獨居','原有興趣牽引','預算寬鬆也未必有連續假期'),
 ('香港餐飲工作者',2018,34,'HK','HK','零售／餐飲','飲食','伴侶同住','朋友分享','週末繁忙與平日休息會改變機會'),
 ('香港自由剪接工作者',2020,25,'HK','HK','自由接案','設計／手作','獨居','官方公開內容','有技能但案量與收入起伏；不預設免費素材'),
 ('香港雙職育兒家庭',2024,38,'HK','HK','固定工作日受薪','綜藝／戲劇','育兒','家庭接觸','家庭出遊與個人遠征可能協商也可能分開'),
 ('香港出生在日留學生',2011,21,'HK','JP','學生','日文／翻譯','與父母同住','遷居後新環境','birth=HK與residence=JP；住處應另記海外家庭聯繫，不能當同屋'),
 ('台北小店青年',2012,20,'TW','TW','自僱小店','旋律／演唱','與父母同住','朋友分享','收入與能否有人代店互相制約'),
 ('台灣東部受薪者',2015,26,'TW','TW','固定工作日受薪','鐵路／旅行','獨居','原有興趣牽引','先到國際交通節點的時間需要獨立計算'),
 ('中國內地初職者',2010,23,'CN','CN','固定工作日受薪','動漫／遊戲','獨居','朋友分享','具體歷史字幕及裝置可及性仍須查證'),
 ('華語雙語工作者',2019,28,'CN','CN','技術／創意工作','日文／翻譯','伴侶同住','語言／文化社群','語言能力提供協作機會，不保證喜歡偶像'),
 ('韓國技術工作者',2014,24,'KR','KR','技術／創意工作','樂器／編曲','獨居','朋友分享','可因音樂而接觸；不可把國籍寫成品味'),
 ('印尼學生',2013,18,'ID','ID','學生','舞蹈','與父母同住','已成立姊妹團連結','姊妹團路徑需另查成立、演出與接觸窗口'),
 ('泰國平日受薪者',2018,31,'TH','TH','固定工作日受薪','舞蹈','伴侶同住','已成立姊妹團連結','地方粉絲生活與赴日並非同一預算'),
 ('馬來西亞自由工作者',2020,27,'MY','MY','自由接案','日文／翻譯','獨居','語言／文化社群','時差、網絡、支付／資格不能用國家一刀切'),
 ('新加坡酒店工作者',2024,28,'SG','SG','零售／餐飲','鐵路／旅行','伴侶同住','原有興趣牽引','旅遊愛好與服務業班表可互相衝突'),
 ('美國文化活動訪客',2012,19,'US','US','學生','動漫／遊戲','與父母同住','有據海外活動','華盛頓報道可作接觸線索，非人人成為粉絲'),
 ('法國展會觀眾',2009,22,'FR','FR','學生','動漫／遊戲','獨居','有據海外活動','2009 Japan Expo原頁待讀；目前不可作已核實觸發'),
 ('波蘭日文學習者',2016,20,'PL','PL','學生','日文／翻譯','與父母同住','語言／文化社群','長期在宅也可有友誼與技能進展'),
 ('巴西舞蹈愛好者',2015,24,'BR','BR','固定工作日受薪','舞蹈','伴侶同住','原有興趣牽引','時差與跨洲成本不抹去日常敘事'),
 ('美國中年家長',2019,39,'US','US','固定工作日受薪','綜藝／戲劇','育兒','家庭接觸','文化興趣與孩子喜好可以不同'),
 ('法國文化研究工作者',2024,35,'FR','FR','技術／創意工作','資料整理／歷史','獨居','原有興趣牽引','學術興趣、娛樂興趣和收入分開抽樣'),
 ('日本手足影響的孩子',2011,11,'JP','JP','學生','動漫／遊戲','手足影響','家庭接觸','初期只有背景印象，不授予成人消費自由'),
 ('香港偏好文字溝通者',2016,20,'HK','HK','學生','日文／翻譯','與父母同住','語言／文化社群','溝通需要是額外維度，不等於智力或人格'),
 ('台灣照顧長輩的職員',2023,43,'TW','TW','固定工作日受薪','旋律／演唱','照顧長輩','官方公開內容','照顧責任可能變化，不永久封鎖現場'),
 ('香港轉職中的人',2025,55,'HK','HK','求職／失業','資料整理／歷史','伴侶同住','原有興趣牽引','興趣可保留也可擱置；不預設絕望或痊癒'),
 ('日本多興趣輪班者',2018,30,'JP','JP','輪班','運動','獨居','朋友分享','追星與運動、朋友、休息共用有限時間'),
 ('AKB粉絲家庭的新生兒',2008,0,'HK','HK',None,None,'家人本來是飯','家庭接觸','只有童年環境，沒有工作、正式推し或本人消費政策'),
 ('AKB成立前的音樂少年',2003,12,'JP','JP','學生','旋律／演唱','與父母同住',None,'先有普通人生；2005前禁止AKB接觸'),
 ('2005年的海外少年',2005,13,'CN','CN','學生','動漫／遊戲','與父母同住',None,'初期無有據渠道時可正常生活，日後再檢查接觸'),
 ('台灣退休但仍有家庭責任者',2025,66,'TW','TW','退休','設計／手作','照顧長輩','家庭接觸','退休不等於無限時間或固定經濟條件')]
examples=[]
for i,(title,year,age,born,live,job,interest,house,channel,note) in enumerate(rows,1):
 examples.append(dict(id=f'P{i:02}',label=title,start_year=year,age_years_at_start=age,birth_region=born,residence_region=live,
  occupation=job,interest=interest,household_context=house,possible_encounter=channel,constraint_note=note,
  story_origin='composite_fiction',historical_activation_status='requires_verified_window',
  selected_life_script=None,assigned_ending=None,forces_fandom=False,person_exists_in_real_world=False))
# Remove the internally inconsistent co-residence label from the migration example explicitly.
examples[15]['household_context']='海外求學；家人居香港'
write('starting-point-examples.json',examples)

variants={
 'F01':(['共同看節目','只留下童年印象，成年後再接觸','對AKB無興趣而培養別的愛好'],'家庭沒有可接觸內容或孩子沒有注意','F14家人成為照顧者後重看童年','曾喜歡亦可淡出，家人不能決定品味'),
 'F02':(['兼職後首次遠征','長期在宅並協作翻譯','投入學業／戀愛而減少追星'],'未形成興趣，或沒有當年可得渠道','F04友情與F15異地關係','收入改善可參與增加；也可繼續選擇低消費'),
 'F03':(['興趣成為日常支點','與同事或其他興趣共同分擔壓力','追星壓力增加後降低投入'],'未接觸或沒有共鳴','F17創作與F04友誼','轉工或生活改善後參與方式可變'),
 'F04':(['找到持續朋友','嘗試社群後偏好獨處','成為熟悉但不深交的圈內人'],'沒有互動機會或選擇不參與','F09親密關係','朋友可淡聯又重逢，也可在退坑後維繫'),
 'F05':(['小規模協助生誕','承擔責任後建立協作','評估負荷後保留普通參與'],'回坑未發生或沒有組織機會','F13地域與F14家庭','可卸任、重新分工、復原後再參與'),
 'F06':(['在宅關心並保留其他興趣','病情與支援改善後改變參與','減少追星，把時間留給家人'],'沒有相關健康負擔或停用敏感內容','F04友誼與家庭','不預定死亡；依實際狀態處理休息、復原與告別'),
 'F07':(['有可行支援而參與現場','選擇線上／在宅','延期或改另一個願望'],'沒有願望、活動不適合或無相關條件','F11預算與F14照顧','可反覆改計劃，不能以一次受阻鎖死以後'),
 'F08':(['使用允許的文字溝通','採其他支援參與','偏好字幕內容而不參加見面'],'不需要該支援或活動條件不成立','F17字幕與創作','溝通方式可調整；不是克服障礙才算成功'),
 'F09':(['相互有意願後發展關係','保持朋友','尊重拒絕後投入其他生活'],'雙方無意或沒有相遇','F15地緣與F14育兒','關係可維持、分開、重建；不是抽到女飯就有戀愛'),
 'F10':(['及早調整支出','尋求支援並逐步恢復','減少或暫停消費但保留興趣'],'投入較多但財務穩健，未形成債壓','F11消費策略','負債不是必然退坑，減債後仍可選擇任何參與方式'),
 'F11':(['重現場輕Goods','以在宅媒體為主','均衡分配或先儲蓄'],'沒有可自由分配的預算或興趣','F13交通與F17創作','偏好可隨生活階段改變，不設固定飯籍'),
 'F12':(['優先保留生活需要','降低購買或延期','調整收入／支援後再評估'],'沒有生活開支缺口','F10預算與F02學業','不獎勵健康犧牲，壓力減少後可改策略'),
 'F13':(['跨年儲蓄後第一次現場','遠距協作保持參與','選擇其他人生目標不遠征'],'沒有相關工作／地緣限制或未入坑','F05生誕責任','農忙與工作可變，搬遷或朋友協作亦可改變機會'),
 'F14':(['共同分工後保留個人活動','全家選擇其他旅行方式','暫停遠征而保留或放下興趣'],'沒有相關家庭照顧變化','F01家庭傳承與F09關係','育兒階段改變後可回坑，也可不回'),
 'F15':(['維持遠距','在條件允許後共同遷居','及早誠實分開'],'無相互意願或沒有異地關係','F02學業與F09社群','不預設失敗，職涯／居住條件變化可重談'),
 'F16':(['一直保持界線','誤讀後重新理解','降低投入並建立其他支持'],'被記住但從未推斷私人感情','F10支出與F04朋友','主觀期待可修正，不生成實名成員的私人愛意'),
 'F17':(['志願協作','經營原創評論','保留小規模創作或停止更新'],'沒有創作意願或時間','F02技能與F05組織','可換平台、減量、重新開始；不預定商業化')}
f=OUT/'story-designs.json';stories=json.loads(f.read_text(encoding='utf-8'))
for s in stories:
 directions,none,cross,reverse=variants[s['id']]
 s.update(possible_directions=directions,no_trigger_case=none,cross_theme_case=cross,reversal_or_recovery=reverse,
          trajectory_assignment=False,exhaustive_story_catalog=False,related_test_ids=[])
write('story-designs.json',stories)

md=['# 起點生成空間：40個設計檢查例\n',
 '這些全部是匿名虛構的輸入快照，展示可組合維度；不是40種角色職業、預製人生線，亦未實作生成器。實際接觸要再查當年地域渠道。起點數量沒有上限。\n',
 '| ID | 當下起點 | 年／歲 | 出生→現居 | 工作／興趣 | 生活限制與接觸條件 |','|---|---|---|---|---|---|']
for p in examples:
 md.append(f"| {p['id']} | {p['label']} | {p['start_year']}／{p['age_years_at_start']} | {p['birth_region']}→{p['residence_region']} | {p['occupation'] or '無'}／{p['interest'] or '未形成'} | {p['constraint_note']} |")
(ROOT/'STARTING_POINTS.md').write_text('\n'.join(md)+'\n',encoding='utf-8')
md=['# F01–F17：機制的反例與交叉檢查\n','下列為設計假設，沒有聲稱已找到所有對應真人證言或已跑通故事。這份表不是全部人生起點。\n',
 '| 種子 | 至少三個方向 | 不觸發 | 交叉 | 逆轉／復原 |','|---|---|---|---|---|---|']
for s in stories: md.append(f"| {s['id']} | {'；'.join(s['possible_directions'])} | {s['no_trigger_case']} | {s['cross_theme_case']} | {s['reversal_or_recovery']} |")
(ROOT/'STORY_COUNTEREXAMPLES.md').write_text('\n'.join(md)+'\n',encoding='utf-8')
summary=json.loads((OUT/'summary.json').read_text(encoding='utf-8'))
summary.update(starting_point_axes=len(axes),starting_point_examples=len(examples),starting_point_generator_implemented=False,
               story_designs_with_counterexamples=len(stories))
write('summary.json',summary)
print(json.dumps({'starting_point_axes':len(axes),'starting_point_examples':len(examples),'counterexample_designs':len(stories)}))
