"""Persist bounded FootLife observations and historical encounter research, not runtime coverage."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
F = ROOT / 'data/research/2026-10-25-footlife'
H = ROOT / 'data/research/2026-10-25-history-interactions'
H.mkdir(parents=True, exist_ok=True)


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def source(id, url, status, note, date=None):
    return dict(id=id, url=url, retrieved_at='2026-10-25', verification_status=status,
                publication_date=date, note=note)


sources = [
    source('S01', 'https://www.kingrecords.co.jp/cs/g/gKIZM-25/', 'verified_official_page',
           '10年桜發售2009-03-04、KIZM-25～6。現頁價格不可直接當2009各地售價。'),
    source('S02', 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=24&po=5',
           'verified_official_page', '劇場盤發售2011-05-25，NMAX-1111；各版券不混用。'),
    source('S03', 'https://www.akb48.co.jp/news/detailpage/4950', 'verified_official_page',
           '21st劇場盤購買抽選申請與持券活動分開；7月2、3、10日東京Big Sight為公告預定。', '2011-04-07'),
    source('S04', 'https://news.livedoor.com/article/detail/5622205/',
           'verified_contemporaneous_media_report', '6月9日20:25的排名／發言報道；並非官方逐字稿，未另核原片。', '2011-06-09'),
    source('S05', 'https://www.oricon.co.jp/news/78203/full/', 'verified_chart_provider_report',
           '報道從10年桜起六作連續銷量超過十萬，未提供首次跨門檻日期或十萬櫻稱呼。', '2010-07-16'),
    source('S06', 'https://moegirl.icu/zh-hk/AKB48', 'observed_secondary_fan_term',
           '現存中文粉絲百科有十萬櫻稱呼；不證明2009已使用、首創者、全體fans共識或流行程度。'),
    source('S07', 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=36',
           'official_page_unavailable', '本次原官頁503；同日發售資料另由S01全文核實，不以snippet代替。'),
    source('S08', 'https://store.kingrecords.co.jp/shop/g/gKIZM-37/',
           'indexed_excerpt_not_reproduced_in_opened_body', '搜尋摘要提10年桜累計十萬，已開正文沒有該段；不升格全文已核實。'),
    source('S09', 'https://footlife-eta.vercel.app/', 'public_client_download_and_bounded_ui',
           '0.77.0公開客戶端與5次正常選擇；不推定後端、全生涯或延後回響已實玩。'),
]
write(H / 'sources.json', sources)


def claim(id, text, ids, status, valid_from=None, note=''):
    return dict(id=id, text=text, source_ids=ids, verification_status=status,
                valid_from=valid_from, valid_to=None, content_sensitivity='public_cultural_history', note=note)


claims = [
    claim('C01', '10年桜於2009-03-04發售。', ['S01'], 'verified_official', '2009-03-04'),
    claim('C02', 'Everyday、カチューシャ劇場盤於2011-05-25發售。', ['S02'], 'verified_official', '2011-05-25'),
    claim('C03', '2011-04-07公告預定7月2、3、10日於東京Big Sight舉辦指定成員握手。',
          ['S03'], 'verified_scheduled_announcement', '2011-04-07',
          '抽選的是劇場盤購買申請，持相應有效券的握手本身不是再抽一次；未核最後變更或實際全數舉行。'),
    claim('C04', '前田敦子2011-06-09總選舉公開發言的同期報道。', ['S04'],
          'verified_contemporaneous_report', '2011-06-09', '引句集中quotes.json，中文為譯意；不虛構玩家獲單獨對話。'),
    claim('C05', 'Oricon於2010-07-16報道，從10年桜起六張單曲連續銷量超過十萬。',
          ['S05'], 'verified_report_at_publication', '2010-07-16',
          '不等於2009-03-04已破十萬；首次、首週、累計、出貨認證與確切跨門檻日須另核。'),
    claim('C06', '十萬櫻是現存中文粉絲百科收錄的戲稱。', ['S06'],
          'observed_fan_term_historical_date_unknown', None, '用戶亦提供同一用語；未核最早出現日期，不能倒填2009當年已流行。'),
    claim('C07', '公告要求指定日期／成員／時段、券與身份確認；未成年及小學生有監護人條件。',
          ['S03'], 'verified_official_eligibility_dimensions', '2011-04-07',
          '海外配送、購買申請各輪期限仍未核。遊戲只存虛構資格旗標，無須玩家真實證件。'),
]
write(H / 'claims.json', claims)
write(H / 'quotes.json', [dict(id='Q01', speaker='前田敦子', event_date='2011-06-09',
    source_ids=['S04'], verification_status='contemporaneous_report_not_official_transcript',
    original='私のことが嫌いでも、AKBのことは嫌いにならないでください。',
    translation_zh_hk='即使討厭我，也不要討厭AKB。', translation_status='paraphrased_translation',
    context='總選舉公開致辭；不是對虛構玩家說話。', valid_from='2011-06-09', valid_to=None,
    content_sensitivity='public_statement', media_mirrored=False)])
write(H / 'review-queue.json', [
    dict(id='R01', item='十萬櫻最早見證及地域語境', status='known_unknown', source_ids=['S06'],
         next='找可定年的當時fan／媒體實例；保留現存百科與用戶證詞，不等於verified absent。'),
    dict(id='R02', item='首張突破十萬／首次跨門檻日期與銷量口徑', status='partially_supported', source_ids=['S05','S08'],
         next='找同期榜單或唱片公司完整公告，區分首週、累計、出貨與認證。'),
    dict(id='R03', item='前田敦子原始官方影像／逐字稿與第三屆名稱交叉核對', status='not_yet_cross_checked', source_ids=['S04'],
         next='目前可引用同期報道層級，勿宣稱官方逐字稿。'),
    dict(id='R04', item='2011購買申請期限、海外配送、最終變更', status='not_researched', source_ids=['S03'],
         next='未齊前只可規劃／查詢，不自動當有效入場。'),
])
write(H / 'owner-input.json', dict(origin='direct_user_design_steering', date='2026-10-25',
    examples=['十萬櫻', '前田敦子總選舉公開名言'], scope='non_exhaustive_seeds',
    note='自主延伸其他公開名場面、媒體現象及fans文化；不把例子封成完整名單。'))

r = json.loads((F / 'rea-focus.json').read_text(encoding='utf-8-sig'))['normalized_result']
assert r['statistics']['parse_failures'] == 0
full = json.loads((F / 'rea-static.json').read_text(encoding='utf-8-sig'))
study = dict(date='2026-10-25', version_observed='0.77.0', source='public/client-inline.js',
    source_sha256=hashlib.sha256((F/'public/client-inline.js').read_bytes()).hexdigest(),
    public_client_only=True, backend_verified=False,
    rea=dict(full_application_status='provider_timeout', focus_status='parsed_static_subset',
             statistics=r['statistics'], semantic_nodes=len(r['semantic_graph']['nodes']),
             semantic_relations=len(r['semantic_graph']['relations']),
             initial_focus_status='parse_failure_due_to_truncated_excerpts_preserved'),
    browser=dict(normal_choices_observed=5, max_requested_first_script=14, page_errors_first_script=[],
                 continuation_status='harness_timeout_at_training_card_selection',
                 continuation_successful_extra_choices_verified=0, save_observed=None,
                 note='訓練課是可點卡片，下一步按鈕需先選課。腳本只找enabled button，逾時非證明網站壞。未驗完整賽季存檔或多年回響。'),
    static_findings=[
      dict(lines='17-29', finding='Seeded RNG；同seed及同選擇可重現的客戶端設計。'),
      dict(lines='466-485', finding='S.fans為球員受球迷歡迎程度，不是自己追星興趣。'),
      dict(lines='950-962', finding='資料式選項含文字、說明、disabled、callback。'),
      dict(lines='2892-2939', finding='依條件過濾選項、近門檻鎖定提示；近期12則去重及情境加權。allPoor例外不可搬入本作硬資源門檻。'),
      dict(lines='3099-3104', finding='記憶鍵＋經過年數窗口＋額外條件生成回聲；最後窗口優先。僅靜態確認。'),
      dict(lines='3408-3417', finding='每條arc先推最早未完成一節，保存done與last。'),
      dict(lines='3725-3731,4360-4375', finding='季前／中／末佇列，主事件、支線與免選小故事混合。'),
      dict(lines='7766-7775', finding='狀態與RNG存檔；舊版提示未來可能不同。本作須保留更嚴格的凍結版本重播。'),
    ], incorporated_into_akb_runtime=False)
write(F/'study-summary.json', study)

specs = [
 ('H01','發售日期來源與未來資訊阻隔',['C01','C02'],'verified_source_only','發售前不出現，之後經個人接觸才可知；出生前不獲個人記憶。'),
 ('H02','公開名言來源、譯文與公開語境',['C04'],'verified_report_only','原文集中引句檔，譯文有標示，不當私人對話或保證好感。'),
 ('H03','十萬銷量口徑與跨門檻時點',['C05'],'partial_source','不混首週／累計／出貨，不在發售當日預知，未核確切門檻日不觸發當年捷報。'),
 ('H04','fans用語首次見證及地域',['C06'],'partial_source','百科收錄不等於當年已普及，時間未知保留待核。'),
 ('H05','公告、發售、申請、持券、活動分階段',['C02','C03','C07'],'verified_announcement_only','4月公告可規劃，5月發售與7月活動不混；購買抽選非持券後再抽握手。'),
 ('H06','地域與當前居住地',[],'design_only','相同生日不同居住地可不同媒體／交通選項，出生地不永久綁定；無證據不宣稱當地店播。'),
 ('H07','童年接觸與監護人', ['C07'],'design_only','孩子可聽聞／略過；不能繞過家人、金錢或監護資格。'),
 ('H08','隱藏興趣與免費參與',[],'design_only','從aware／interest／active分開，免費接觸可累積，不以花錢多少認證真fans。'),
 ('H09','零興趣／其他興趣／略過',[],'design_only','史實存在不強迫入坑、不扣忽略懲罰，不連續強制popup。'),
 ('H10','CD版本、成本與保留預算',[],'design_only','選前明示成本、版本、庫存假設；不足硬停用且有免費選擇；不重複扣錢。'),
 ('H11','工作、收入、排班及休假',[],'design_only','同職業不同職場可不同可行性；有錢未必有假，有假未必有錢。'),
 ('H12','健康、家務及資源恢復',[],'design_only','錯過本場不改史實、不強迫淡出；容量恢復可接觸新事件，過期活動不復活。'),
 ('H13','記憶及延後回響',[],'design_only','有接觸記憶才回扣；無接觸對照不可假稱曾在場；周年回顧不等於當年知道。'),
 ('H14','去重、節奏及時間窗口',[],'design_only','每月背景與重要選擇分開，近期去重；有期限與無觸發分支，機率明示為設計假設。'),
 ('H15','史實不可改、感受可分岔',[],'design_only','玩家買CD不改真實銷量／總選排名；可感動、無感或之後改變感受。'),
 ('H16','舊檔、seed與重播',[],'design_only','新runtime前凍結0.9依賴；0.3至0.9舊檔保持，新版整檔replay／匯出匯入相等。'),
 ('H17','字型、色義及手機抉擇框',[],'design_only','Tool48字型配色與紅綠語義；長引句／來源可摺疊，320px選項及鍵盤可達。'),
 ('H18','公開原作研究的證據界線',[],'bounded_study_complete','公開client下載SHA、5次選擇、局部REA圖；未驗後端／全生涯／多年回聲。'),
]
rows=[dict(id=i,title=t,claim_ids=c,research_status=s,runtime_status='not_implemented',
           runtime_verified=False,acceptance_contract=a,evidence=['data/research/2026-10-25-footlife/study-summary.json'] if i=='H18' else [])
      for i,t,c,s,a in specs]
rows[-1]['runtime_status']='not_applicable_reference_study'
matrix=dict(version='historical-interactions-research-1',date='2026-10-25',runtime='growth-0.9.0_unchanged',
    source_claims='data/research/2026-10-25-history-interactions/claims.json',
    previous_story_matrix='config/qa/story-matrix-r12.json',full_story_claims=False,
    counts=dict(checks=18,runtime_verified=0,runtime_not_implemented=17,reference_study_only=1),rows=rows)
write(ROOT/'config/qa/history-interaction-matrix.json',matrix)
lines=['# 史實、集體記憶與互動：下一階段驗收矩陣','','2026-10-25。18項新增契約：17項玩法未實作、1項參考研究；**runtime驗收0項**。不能混加原68故事格的32局部／36缺，完整故事仍0/17。',
       '', '資料來源已讀到也不等於玩法已可玩。每項實作後須附合法出生seed、日期、正常UI選擇、反例及匯出／重播證據。',
       '', '| ID | 驗收面向 | 研究證據 | runtime |', '|---|---|---|---|']
lines += [f"| {x['id']} | {x['title']} | {x['research_status']} | {x['runtime_status']} |" for x in rows]
lines += ['', '[機讀矩陣](../../config/qa/history-interaction-matrix.json)、[設計契約](../design/historical-encounters.md)、[研究](../research/footlife-history-interactions.md)。']
(ROOT/'docs/qa/history-interactions.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps(dict(sources=len(sources),claims=len(claims),matrix=matrix['counts'],rea_parse_failures=r['statistics']['parse_failures']),ensure_ascii=False))
