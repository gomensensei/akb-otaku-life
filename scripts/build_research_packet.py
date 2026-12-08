"""Serialize this session's manually reviewed research metadata. No website scraping or game execution."""
from __future__ import annotations
import csv
import hashlib
import json
from collections import Counter
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data/research/2026-10-23'
OUT.mkdir(parents=True, exist_ok=True)
CHECKED = datetime.now(timezone(timedelta(hours=8))).isoformat(timespec='seconds')

def write(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# Record the supplied specification before PROGRESS/TASKS are updated.
baseline = OUT / 'spec-baseline.json'
if not baseline.exists():
    write('spec-baseline.json', {'checked_at': CHECKED, 'files': [
        {'path': p.name, 'bytes': p.stat().st_size, 'sha256': hashlib.sha256(p.read_bytes()).hexdigest()}
        for p in sorted(ROOT.glob('*.md'))]})

SOURCES = [
 ('akb_theater_2020_notice','https://www.akb48.co.jp/news/detailpage/44345899','AKB48劇場15周年特別記念公演のお知らせ','official_primary','2020-11-15','body_reviewed','Retrospective official evidence for 2005 opening; also a 2020 announcement, not proof that its planned performance occurred.'),
 ('akb_19th_x','https://www.akb48.co.jp/news/detailpage/274381906','【19期研究生】個人Xアカウント開設のお知らせ','official_primary','2024-03-18','body_reviewed','Five original members and 2024-03-17 unveiling explicitly listed.'),
 ('akb_hanada_hiatus','https://www.akb48.co.jp/news/detailpage/450948927','AKB48メンバーの活動に関するご報告','official_primary','2026-05-01','index_body_seen_page_503','Official indexed text seen; direct web and ordinary urllib reads returned 503. Keep in review.'),
 ('akb_hanada_contract','https://www.akb48.co.jp/news/detailpage/463124441','花田藍衣との専属契約解除に関するお知らせ','official_primary','2026-06-23','index_body_seen_page_503','Only neutral separation date/type needed. Do not ingest allegations as facts. Direct page 503.'),
 ('akb_19th_weverse','https://www.akb48.co.jp/news/detailpage/310006499','【19期研究生】「Weverse」AKB48コミュニティ参加＆DM開始のお知らせ','official_primary','2024-08-21','index_body_seen_page_503','Indexed text distinguishes 2024-08-27 14:00 service opening and 17:00 onward posting. Direct rechecks 503.'),
 ('akb_19th_instagram','https://www.akb48.co.jp/news/detailpage/318949752','【AKB48 19期研究生】個人Instagramアカウント開設のお知らせ','official_primary','2024-09-29','index_body_seen_page_503','Indexed announcement names five members; direct rechecks 503.'),
 ('vr_2024','https://www.videor.co.jp/press/2024/241119.html','12の国と地域の日本タレント・アーティスト人気度調査','research_publisher','2024-11-19','body_reviewed','12,000 responses; selected ages/income/streaming access; cannot yield worldwide fan nationality shares.'),
 ('xie_2022','https://research.manchester.ac.uk/en/studentTheses/amateur-translation-and-pop-music-fandom-a-study-of-the-role-of-t/','Amateur Translation and Pop Music Fandom','academic_primary','2022-03-14','abstract_reviewed','University thesis record and abstract only; thesis chapters were not read.'),
 ('ntv_2008_dec','https://www.ntv.co.jp/AKBINGO/oa/2008/','AKBINGO! 2008年12月見どころ','broadcaster_primary',None,'body_reviewed','Five schedule-labelled dates; no complete archive denominator.'),
 ('ntv_2008_nov','https://www.ntv.co.jp/AKBINGO/oa/2008/index_2.html','AKBINGO! 2008年10–11月見どころ','broadcaster_primary',None,'body_reviewed','Five schedule-labelled dates; late-night civil-date conversion not inferred.'),
 ('ntv_2019','https://www.ntv.co.jp/AKBINGO/onair/','AKBINGO! 2019年8–9月見どころ','broadcaster_primary',None,'body_reviewed','Five dates including finale; retrospectively says series began January 2008. Predecessor/title transitions still require separate research.'),
 ('tx_majisuka_home','https://www.tv-tokyo.co.jp/majisuka/','ドラマ24 マジすか学園','broadcaster_primary',None,'body_reviewed','Historical site with 2009–2011 news; visible banner includes a rebroadcast, so do not infer first air from it.'),
 ('tx_majisuka_news','https://www.tv-tokyo.co.jp/majisuka/news/index.html','マジすか学園 NEWS','broadcaster_primary',None,'body_reviewed','Regional rollout announcements, DVD release and finale announcement are distinguishable.'),
 ('cinema_2012_dc','https://www.cinematoday.jp/news/N0040752','AKB48 ワシントン公演報道','reported_secondary','2012-03-29','body_reviewed','Contemporaneous reported overseas exposure; not attendance demographics or a population sample.'),
 ('fan_nagoya_2010','https://minkara.carview.co.jp/userid/262877/blog/20078204/','AKB48名古屋握手会参戦記','fan_testimony','2010-10-19','body_reviewed','Personal account of travel/queuing/experience. Publication date is not independently confirmed event date; no full-text mirror saved.'),
 ('fan_seitan_2018','https://kotarookinawa.hatenablog.com/entry/2018/05/21/130110','生誕祭実行委員会とは？','fan_testimony','2018-05-21','body_reviewed','Author testimony about organization, remote contributions and lack of guaranteed admission; not universal policy.'),
 ('akb_chronicle','https://www.akb48.co.jp/about/chronicle/','AKB48 Chronicle','official_primary',None,'unavailable_503','No chronology extracted. Temporary unavailability is not verified absence.'),
 ('akb_discography','https://www.akb48.co.jp/about/discography/','AKB48 Discography','official_primary',None,'landing_seen_recheck_503','Landing page was returned; no individual release rows reviewed or ingested.'),
 ('akb_overseas','https://www.akb48.co.jp/overseas/','Legacy overseas theater application entry','official_primary',None,'unavailable_503','No effective years or current eligibility inferred.'),
 ('akb_2025_tour','https://www.akb48.co.jp/news/detailpage/368569975','AKB48 20th Year Live Tour 2025 開催決定','official_primary','2025-05-05','index_body_seen_page_503','Announcement visible in official search index; announced plans are not confirmed completion.'),
 ('akb_tickets','https://www.akb48.co.jp/theater/tickets','AKB48劇場観覧までの流れ','official_primary',None,'landing_seen_recheck_503','Do not apply the present entry point to past ticket systems.'),
 ('akb_online_2020','https://www.akb48.co.jp/news/detailpage/43744912','オンラインお話し会 開催詳細（10/11更新）','official_primary','2020-10-07','body_reviewed','Official replacement-event announcement. Update dates and ticket eligibility matter; not proof every planned event occurred.'),
 ('akb_handshake_2023','https://www.akb48.co.jp/news/detailpage/220615881','62ndシングル 個別握手会・オンラインお話し会開催案内','official_primary','2023-07-28','index_body_seen_page_503','Indexed text announces physical handshake return with 62nd release; original page 503.'),
 ('fan_shift_2011','https://hitbit2009.blog.fc2.com/blog-entry-264.html','AKB48コンサートin西武ドーム千秋楽遠征記','fan_testimony',None,'body_reviewed','Account labels 2011-07-24 and describes night-shift overtime changing departure, transit and food plans. Posting timestamp not established.'),
 ('japanexpo_2009_retrospective','https://www.japan-expo-paris.com/en/actualites/japan-expo-20-ans-danecdotes-10e-impact_108046.htm','Japan Expo 20 years of fun facts: 10th Impact','organizer_primary','2019-12-06','index_body_seen_page_timeout','Organizer indexed retrospective names AKB48 as a 2009 guest of honor. Direct page timed out; exact date range contains an apparent typo and is not normalized.'),
 ('fan_multi_interest_2025','https://minkara.carview.co.jp/userid/1561605/blog/c1176380/','48グループライブ遠征・イベント 日記一覧','fan_testimony',None,'body_reviewed','Reviewed visible 2019/2021/2025 entries: transport, work, other hobbies and in-person/remote participation coexist. No occupational label inferred.'),
]
sources = [dict(source_id=i, url=u, title=t, source_type=k, published_at=d, retrieval_status=r,
                checked_at=CHECKED, rights_status='metadata_only', source_content_hash=None,
                note=n) for i,u,t,k,d,r,n in SOURCES]
write('sources.json', sources)

claims = []
def claim(cid, sid, text, date=None, status='verified_official', category='HISTORICAL_FACT', module='HISTORICAL_EVENTS', **extra):
    claims.append(dict(id=cid, source_ids=[sid], paraphrase_zh=text, event_date=date, date_precision='day' if date else 'unknown',
                       announced_at=extra.pop('announced_at', None), known_since=extra.pop('known_since', None),
                       valid_from=date, valid_to=None, verification_status=status, claim_type=category,
                       module=module, sensitivity='normal', rights_status='metadata_only', **extra))

claim('C001','akb_theater_2020_notice','官方2020年公告回顧AKB48於2005-12-08從秋葉原劇場起步。','2005-12-08',
      note='2020來源的發表日不能冒充2005年的最早公開消息日。')
claim('C002','akb_19th_x','19期研究生於2024-03-17披露；翌日官方列出原始五人。','2024-03-17',module='MEMBERS',announced_at='2024-03-18',
      member_names=['伊藤百花','奥本カイリ','川村結衣','白鳥沙怜','花田藍衣'])
claim('C003','akb_hanada_hiatus','官方索引可見2026-05-01花田藍衣活動休止公告；原頁待重抓。','2026-05-01','unverified',
      category='PUBLIC_STATEMENT',sensitivity_note='只記公開狀態，不推斷醫療或私人原因。',research_status='blocked')
claim('C004','akb_hanada_contract','官方索引可見2026-06-23專屬契約解除公告；不能寫成卒業。','2026-06-23','unverified',
      category='PUBLIC_STATEMENT',departure_type='contract_terminated',research_status='blocked')
claim('C005','akb_19th_weverse','19期Weverse服務計劃8月27日14:00開始，公告是8月21日。','2024-08-27','unverified',
      category='PUBLIC_STATEMENT',module='FAN_SYSTEMS',announced_at='2024-08-21',valid_from_timestamp='2024-08-27T14:00:00+09:00',research_status='blocked')
claim('C006','akb_19th_weverse','同公告另列19期投稿8月27日17:00以後開始。','2024-08-27','unverified',
      category='PUBLIC_STATEMENT',module='FAN_SYSTEMS',announced_at='2024-08-21',valid_from_timestamp='2024-08-27T17:00:00+09:00',research_status='blocked')
claim('C007','akb_19th_instagram','官方索引可見2024-09-29五位19期Instagram開設公告。','2024-09-29','unverified',
      category='PUBLIC_STATEMENT',module='FAN_SYSTEMS',research_status='blocked')
claim('C008','vr_2024','調查對12地區指定所得及串流可及條件的15–59歲網民收集12,000份樣本。',status='unverified',category='RESEARCH_FINDING',module='LIFE_SIMULATION',
      survey_from='2024-07-17',survey_to='2024-07-25',not_supported=['全球粉絲國籍比例','2005至2026各年固定曝光率'])
claim('C009','vr_2024','該調查顯示AKB48等在印尼、泰國受歡迎；可作地域研究線索。',status='unverified',category='RESEARCH_FINDING',module='REGION_EXPOSURE_WINDOWS',
      note='已讀研究發布者原文；未做獨立交叉核實，不標成corroborated。')
claim('C010','xie_2022','博士論文摘要研究華語AKB48字幕群體的協作與身份形成。',status='unverified',category='RESEARCH_FINDING',module='FAN_CULTURE',
      note='只核對摘要；不是授權影片的證明，亦非普遍粉絲行為統計。')
claim('C011','ntv_2019','官方見どころ將2019-09-24節目列為最終回。','2019-09-24',module='MEDIA')
claim('C012','tx_majisuka_news','2010-03-26官方新聞標示當晚為マジすか学園最終回。','2010-03-26',module='MEDIA',
      date_semantics='broadcaster_schedule_label; after-midnight civil datetime unresolved')
claim('C013','tx_majisuka_news','2010-05-28官方新聞標示DVD-BOX発売開始。','2010-05-28',module='MEDIA')
claim('C014','tx_majisuka_news','2011-07-20公告HTV廣島電視台預定8月12日開始播映。','2011-08-12',category='PUBLIC_STATEMENT',module='REGION_EXPOSURE_WINDOWS',
      announced_at='2011-07-20',occurrence_status='announced_only',known_since='2011-07-20')
claim('C015','cinema_2012_dc','同期報道記錄2012年3月AKB48於華盛頓的公演及海外媒體接觸。',status='unverified',module='LIVE_EVENTS',
      date_precision_note='報道提及3月26至27日；此記錄不填單一假精確活動日期。',not_supported=['美國粉絲比例'])
claim('C016','fan_nagoya_2010','作者描述2010年名古屋握手活動的旅途、等候、同行與主觀互動感受。',status='testimony',category='FAN_TESTIMONY',module='FAN_TESTIMONIES',
      note='不把作者記憶中的成員對話或現場規則自動升格為已核實史實。')
claim('C017','fan_seitan_2018','作者描述遠方粉絲按能力協助生誕企劃；委員身份不等於必定入場。',status='testimony',category='FAN_TESTIMONY',module='FAN_TESTIMONIES')
claim('C018','akb_online_2020','2020年官方公告將指定延期實體活動改為線上お話し會及配信，並列參加券及登記條件。','2020-10-07',category='PUBLIC_STATEMENT',module='FAN_SYSTEMS',
      occurrence_status='announcement_confirmed_only',note='頁面另有10/11修訂，不能將修訂內容追溯為10/7已知。')
claim('C019','akb_handshake_2023','2023-07-28官方索引公告62nd相關實體握手復活及線上活動並行。','2023-07-28','unverified',category='PUBLIC_STATEMENT',module='FAN_SYSTEMS',research_status='blocked')
claim('C020','fan_shift_2011','一位作者在標示2011-07-24的紀錄中描述夜班加班改變遠征出發及交通選擇。',status='testimony',category='FAN_TESTIMONY',module='FAN_TESTIMONIES')
claim('C021','japanexpo_2009_retrospective','主辦方索引回顧AKB48為2009年Japan Expo嘉賓；只保留年份線索。',status='unverified',module='LIVE_EVENTS',research_status='blocked',event_year=2009)
claim('C022','fan_multi_interest_2025','可讀日記並列工作、其他興趣、交通、現場與回家看配信等參與方式。',status='testimony',category='FAN_TESTIMONY',module='FAN_TESTIMONIES')
for c in claims:
    if c['verification_status']=='unverified' and 'research_status' not in c:
        c['research_status']='needs_crosscheck'
    c['content_review_status']='publisher_text_reviewed' if next(s for s in sources if s['source_id']==c['source_ids'][0])['retrieval_status'] in ('body_reviewed','abstract_reviewed') else 'index_or_landing_only'
write('claims.json', claims)

episodes = []
for sid, dates in [
 ('ntv_2008_dec',['2008-12-31','2008-12-24','2008-12-17','2008-12-10','2008-12-03']),
 ('ntv_2008_nov',['2008-11-26','2008-11-19','2008-11-12','2008-11-05','2008-10-29']),
 ('ntv_2019',['2019-09-24','2019-09-17','2019-09-10','2019-09-03','2019-08-27'])]:
 for d in dates:
  episodes.append(dict(id='akbingo_'+d, media_id='AKBINGO', schedule_date=d, episode_no=None, source_ids=[sid],
      verification_status='verified_official', date_precision='day', date_semantics='broadcaster_schedule_label',
      actual_datetime_jst=None, member_appearances_status='not_researched', regional_availability_status='not_researched',
      exposure_ready=False, rights_status='metadata_only'))
write('media-samples.json', episodes)

story_specs = [
 ('F01','家庭耳濡目染',['family_interest','media_window','child_age'],'一起看節目／做自己的事','家庭共同記憶、未來可重新理解','家庭曝光不早於2005及相應媒體可得日期'),
 ('F02','大學與有限資源',['student','cash_shortfall','access_opportunity'],'在宅／兼職儲蓄／放棄此場','學習、疲勞、儲蓄與期待','無票或資源不足時不產生已入場記憶'),
 ('F03','初入職場的支撐',['new_job','work_stress','media_exposure'],'保留興趣時間／找朋友／調整工作','應對方式與支持網絡','偶像不是醫療效果或保證康復'),
 ('F04','孤獨與新朋友',['social_isolation','community_contact'],'加入討論／只閱讀／慢慢認識一人','具名字的虛構NPC關係','退坑後NPC仍可聯絡'),
 ('F05','回坑及生誕責任',['dormant_interest','new_exposure','available_time'],'普通參與／協助企劃／婉拒負責','責任、信任、時間壓力','委員身份不給入場保證'),
 ('F06','病中仍有完整人生',['fictional_npc','health_burden','existing_interests'],'看演出消息／陪家人／休息','喜好、家人及告別選擇','不沿用原型精確病情和可辨識日期'),
 ('F07','有限體力與現場願望',['accessibility_need','verified_event_access','care_resources'],'可行現場方案／在宅／延期','體力、支援、願望與替代回憶','未核實活動無障礙條件時不假定可入場'),
 ('F08','以書寫溝通',['communication_preference','supported_event_rule'],'準備短字卡／請支援／選字幕內容','自主溝通和參與方式','不以聽力狀況扣除智慧或社群價值'),
 ('F09','社群戀愛與界線',['fictional_npc','mutual_interest','consent'],'慢慢了解／保持朋友／尊重拒絕','雙方關係和其他生活','沒有把女飯當獎品的攻略數值'),
 ('F10','負債與恢復',['debt_pressure','spending_habit'],'訂預算／降低參與／尋求協助','債務、壓力與信任修復','無課金換取偶像私人愛意機制'),
 ('F11','把預算留給見面',['discretionary_budget','event_opportunity'],'Goods／現場／留作生活','不同回憶組合','不以消費品類設真飯等級'),
 ('F12','生活品質與追星預算',['essentials_shortfall','purchase_intent'],'保留基本生活／降低購買／延後','可用資源、精力與生活品質','不因少吃而發獎勵或給特殊互動'),
 ('F13','偏遠農務與第一次遠征',['rural_job','seasonal_work','savings_goal'],'等農閒／請人協助／本次不去','跨年儲蓄、錯過與第一次現場','季節工作與旅程日數同時可行才成行'),
 ('F14','育兒與夫妻協商',['partner','new_child','care_schedule'],'分工安排／減少遠征／一起規劃','照顧責任、關係與淡出','不能只因配偶反對就強制關係終止'),
 ('F15','跨國關係的現實',['fictional_relationship','distance','work_constraints'],'維持遠距／共同規劃／誠實分開','居住與職涯取捨','不假定簽證資格或精確移居成本'),
 ('F16','認知的期待與誤讀',['recognition_perception','spending_pressure'],'反思期待／保持界線／找朋友談','主觀確信、界線和自我理解','不儲存真實成員private_affection或虛構私密對話'),
 ('F17','創作、字幕與頻道',['creative_interest','language_or_editing','available_time'],'志願協作／原創分析／暫停更新','技能、人脈、時間與利益衝突','歷史字幕活動只作研究，不提供侵權素材')
]
stories = [dict(id=i, title=t, story_origin='composite_fiction', inspiration_source='PROJECT_GOAL.md:'+i,
    prerequisites=p, choice_directions=c, persistent_consequences=o, acceptance_rule=a,
    design_status='proposed', implementation_status='not_implemented', test_status='not_run',
    source_classification='user_supplied_story_seed_not_population_fact') for i,t,p,c,o,a in story_specs]
write('story-designs.json', stories)

weights = {'JP':890000,'CN':25000,'TW':20000,'HK':15000,'KR':20000,'ID':8000,'TH':6000,'MY':3000,'SEA_OTHER':3000,
           'US':2000,'FR':1500,'PL':1000,'BR':1000,'WORLD_OTHER':4500}
write('geo-presets.research.json', {'revision':'research-v0.1','runtime_ready':False,'mode':'FAN_LIFE',
    'evidence_level':'game_assumption','total_weight_units':1000000,'weights':weights,
    'group_ids':['SEA_OTHER','WORLD_OTHER'],'child_weights':None,
    'blocking_gap':'Grouped regions require researched or explicitly assumed leaf-country allocations before a character can be created.',
    'not_for_mode':'WORLD_PERSON','conditioning_semantics':'needs_owner_design_resolution; opportunity vs ever_fan are distinct',
    'exploratory_group_weights':{'JP':800000,'CN_TW_HK_KR':80000,'SEA':100000,'OTHER_WORLD':20000}})

modules = ['MEMBERS','GROUP_RELATIONS','MUSIC','MEDIA','MEDIA_EPISODES','LIVE_EVENTS','FAN_SYSTEMS','HISTORICAL_EVENTS',
           'FAN_CULTURE','FAN_TESTIMONIES','LIFE_SIMULATION','NARRATIVE_EVENTS']
coverage = []
for year in range(2005,2027):
 for module in modules:
  cs=[c for c in claims if c['module']==module and c.get('event_date','') and c['event_date'].startswith(str(year))]
  es=[e for e in episodes if module=='MEDIA_EPISODES' and e['schedule_date'].startswith(str(year))]
  coverage.append(dict(year=year,category=module,expected_count='unknown',count_basis='reviewed research records, not complete entity inventory',
    collected_count=len(cs)+len(es),verified_official_count=sum(c['verification_status']=='verified_official' for c in cs)+len(es),
    pending_count=sum(c['verification_status']=='unverified' for c in cs),
    research_status='sampled' if cs or es else 'not_researched',
    denominator_note='No reliable all-year denominator established; blank years are not verified absent.'))
with (OUT/'coverage_manifest.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(coverage[0]));w.writeheader();w.writerows(coverage)

queue = [dict(id='RECHECK-'+s['source_id'],source_id=s['source_id'],status='blocked',reason=s['retrieval_status'],
    next_action='Review the original public page when available. Preserve index observations as unverified; do not bypass access restrictions.',
    reason_for_outage='not_established',last_checked=CHECKED) for s in sources if '503' in s['retrieval_status'] or 'timeout' in s['retrieval_status']]
queue += [dict(id='GAP-'+m,category=m,status='not_researched',next_action='Establish a primary source inventory and measurable denominator for 2005–2026.') for m in modules]
write('research_queue.json',queue)
write('summary.json',dict(batch='R01',scope='Frozen research-only snapshot before the game implementation; current status is PROGRESS.md and output/r02-summary.json',checked_at=CHECKED,sources=len(sources),source_statuses=dict(Counter(s['retrieval_status'] for s in sources)),
    claims=len(claims),claim_statuses=dict(Counter(c['verification_status'] for c in claims)),
    verified_episode_date_samples=len(episodes),story_designs=len(stories),implemented_story_mechanisms=0,
    year_module_rows=len(coverage),historical_database_implemented=False,playable_game=False))
print((OUT/'summary.json').read_text(encoding='utf-8'))

if __name__ == '__main__':
    pass  # Serialization above is deliberately explicit and reproducible.
