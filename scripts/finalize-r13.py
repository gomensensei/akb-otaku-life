"""Join R13 actual browser/simulation evidence; preserve older matrix cells and world/source claims."""
from pathlib import Path
import hashlib,json,re
ROOT=Path(__file__).resolve().parents[1]
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8-sig'))
def write(p,v):
    path=ROOT/p;path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def sha(p):return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
tests=read('output/r13-tests.json');assert tests['success'] and tests['numPassedTests']==tests['numTotalTests']==176 and tests['numFailedTests']==0
assert read('output/r13-baseline.json')['numPassedTests']==158
assert 'built in' in (ROOT/'output/r13/build.log').read_text(encoding='utf-8-sig')
frozen={}
for ver,count in [('03',49),('04',51),('05',53),('06',55),('07',59),('08',64),('09',72)]:
    m=read(f'tests/fixtures/v{ver}-dependencies.json')['sha256'];assert len(m)==count
    for path,fingerprint in m.items():assert sha(path)==fingerprint,path
    frozen[ver]=count
owner=[]
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path']=='TASKS.md':continue
    assert sha(row['path'])==row['sha256'];owner.append(row['path'])
names=read('output/r13/browser-plans.json');assert len(names)==18
results={};commands=checks=0;witnesses={}
for name in names:
    text=(ROOT/f'output/r13/browser-{name}.log').read_text(encoding='utf-8-sig')
    match=re.search(r'### Result\s*\n([^\n]+)',text);assert match,name
    r=json.loads(match[1]);assert not r['errors'] and all(x['status']=='PASS' for x in r['results']),name
    assert read(f'output/r13/{name}-browser.json')==read(f'output/r13/routes/{name}-final.json'),name
    results[name]=r;commands+=r['executedCommands'];checks+=len(r['results'])
    for mark in r['observed']:
        snapshot=read(f"output/r13/routes/{name}-{mark['name']}.json")
        witnesses[snapshot['checksum']]={'branch':name,'checkpoint':mark['name']}
    write(f'output/r13/browser-{name}-result.json',r)
assert commands==1626 and checks==1034
proofs={}
for name in names:
    plan=read(f'output/r13/routes/{name}-route.json')
    for mark in plan['checkpoints']:
        path=f"output/r13/routes/{name}-{mark['name']}.json";s=read(path);assert s['checksum']==mark['checksum']
        proof={'file':path,'checksum':mark['checksum'],'date':mark['date'],'engine':'growth-0.10.0','engine_verified':True,
            'ui_verified':mark['checksum'] in witnesses,'ui_witness':witnesses.get(mark['checksum'])}
        proofs[f"R13/{name}#{mark['name']}"]=proof
native_text=(ROOT/'output/r13/browser-native-label.log').read_text(encoding='utf-8-sig');native=json.loads(re.search(r'### Result\s*\n([^\n]+)',native_text)[1]);assert native['checks']==2 and native['errors']==[]
old=read('output/r12-summary.json')
for key,value in old['proofs'].items():assert read(value['file'])['checksum']==value['checksum'],key

matrix=read('config/qa/history-interaction-matrix.json')
if not (ROOT/'config/qa/history-interaction-matrix-research-1.json').exists():write('config/qa/history-interaction-matrix-research-1.json',matrix)
refs={
 'H01':['history-election-echo#release-news','history-election-echo#election-news'],
 'H02':['history-election-echo#election-memory'],
 'H03':['history-election-echo#song-echo'],
 'H05':['history-cd#cd-owned','history-annual-calendar#anniversary-application-prepared','history-annual-calendar#anniversary-result-observed'],
 'H08':['history-free-contact#free-song-memory','history-cd#cd-owned'],
 'H09':['history-ignore#release-ignored','lottery-free-home#free-home'],
 'H10':['history-cd#cd-owned','lottery-booked-attend#ticket-reserved'],
 'H11':['lottery-booked-attend#same-planning-root','lottery-restricted-recovery#limited-dates','lottery-restricted-recovery#dates-recovered'],
 'H12':['lottery-booked-miss#trip-missed'],
 'H13':['history-election-echo#song-remembered','history-election-echo#election-memory'],
 'H14':['history-annual-calendar#annual-continues'],
 'H15':['history-ignore#release-ignored','history-annual-calendar#ten-year-review'],
 'H16':['lottery-booked-attend#trip-attended'],
 'H17':['lottery-booked-attend#same-planning-root','history-annual-calendar#twenty-year-planning'],
}
for row in matrix['rows']:
    id=row['id'];row['runtime_verified']=False # Entire contract remains broader than this slice.
    row['partial_mechanism_verified']=id in refs
    if id in refs:
        row['runtime_status']='partial_mechanism';row['tested_engine']='growth-0.10.0';row['evidence']=['R13/'+r for r in refs[id]]
        for ref in row['evidence']:assert proofs[ref]['ui_verified'],ref
    elif id!='H18':row['runtime_status']='gap'
matrix.update(version='historical-interactions-r13-2',date='2026-10-25',runtime='growth-0.10.0',
    counts={'checks':18,'fully_verified_contracts':0,'partial_mechanism':14,'gap':3,'reference_study_only':1})
matrix['remaining']=['H04 fan nickname first-attested date unknown, not runtime','H06 country-era local channel calibration incomplete','H07 sourced child/guardian event paths incomplete',
    'all real official ticket rights, identity/FC/payment/shipping rules','daily leave approval and performance calendar','repeated membership chronology and oshi selector','complete tri-language UI']
write('config/qa/history-interaction-matrix.json',matrix)
story=read('config/qa/story-matrix-r12.json');story.update(version='story-matrix-7-r13',current_engine='growth-0.10.0')
story['historical_interactions_research_matrix']={'file':'config/qa/history-interaction-matrix.json','checks':18,'partial_mechanism':14,'gap':3,'reference_study':1,'fully_verified_contracts':0}
story['oshi_and_language_matrix']={'file':'config/qa/oshi-language-matrix.json','note':'separate latest owner requirements; not complete story cells'}
write('config/qa/story-matrix-r13.json',story)

audit=read('output/r13-simulation-audit.json');assert audit['count']==audit['uniqueChoiceTrajectories']==200
members=read('data/research/2026-10-25-member-chronology/summary.json');assert members['rows']==402 and members['runtime_eligible_rows']==0
labels=read('data/geography/native-labels-manifest.json');assert labels['labels']==2464 and labels['cities_with_ja']==1227
runtime=['src/sim/engine.ts','src/sim/save.ts','src/sim/akb-life.ts','src/world/akb-moments.ts','src/ui/main.ts','src/ui/akb-life.ts','src/ui/place-label.ts','src/ui/scenes.ts','data/verified/geography/jp-native-labels.json']
summary={'batch':'R13','date':'2026-10-25','engine':'growth-0.10.0','ui':'0.10.0','world_cutoff':'2026-10-23',
    'tests':{'baseline':158,'passed':176,'failed':0},'browser':{'branches':18,'newborn_primary_runs':2,'forks_of_actual_browser_exports':9,'legacy_versions':7,'commands':commands,'checks':checks,'page_errors':0,'native_name_supplemental_checks':2},
    'frozen_dependencies_verified':frozen,'owner_documents_preserved':owner,'historical_proofs_preserved':len(old['proofs']),
    'matrix':{'original_story_cells':68,'partial_story_cells':32,'gap_story_cells':36,'complete_stories':0,'history_checks':18,'partial_history_mechanisms':14,'gap_history_checks':3,'reference_study':1},
    'content':{'sourced_moments':11,'moment_sources':11,'original_fan_projects':5,'probability_model':'fictional independent per-slot 4%; n=20 =>55.8%; not official odds','real_ticket_system':False},
    'native_labels':labels,'member_staging':members,'smoke':{'lives':200,'unique_trajectories':200,'reached_rules':len(audit['reachedRules']),'unreached':audit['unreachedRules']},
    'runtime_sha256':{path:sha(path) for path in runtime},'proofs':proofs,
    'not_done':['oshi recommendation/full dated roster selector','primary verification of all 402 staged member periods','tri-language interface','daily leave and real performance/ticket calendar','all country-era channels','physical devices/safe areas/Safari/Firefox/screen readers','full old matrix under 0.10','full historical archive','12 PNG native scene rerun']}
write('output/r13-summary.json',summary)
lines=['# R13：史實、觀覽取捨與回響驗收','','2026-10-25。UI0.10.0／growth-0.10.0，world截止仍2026-10-23。',
    '', '158項基線→176測試通過；strict／build通過。18條Chrome分支：2條零命令出生主路徑、9條從實際browser匯出點分岔、7代舊檔。1626次正常UI命令／1034 checks／0 page errors；另2項日文地名顯示／checksum檢查。全分支完整匯出＝engine，reload、完整UI replay、匯入／匯出通過。',
    '', '| 分支 | seed | 實際本次UI命令 |', '|---|---|---|']
for name,r in results.items():lines.append(f"| {name} | {r['seed']} | {r['executedCommands']} |")
lines+=['','## 因果及界線','',
    'r13-calendar-0（1985出生）2008-04-14同根：一場4.0%落選，多場20場55.8%中籤；只扣1／5h整理、不先收票費或寫入現場記憶。中籤後可不買、先付票費保留，5月再選前往或放棄。前往只扣餘下旅費、時間和空檔一次；放棄不退票費、也不扣興趣。2011-01場數受限，2011-05恢復20候選容量後可再規劃。',
    '', 'r13-history-0（1960出生）2009-03-07得知10年桜發售：免費了解／買普通CD／略過可分岔。買與免費增加相同興趣，不保證握手資格。2010-03實際過往接觸才觸發回響；2011-07得知第三屆總選舉公開發言，報道日期與個人得知日分開。此實玩為成年人，未把它當小學生分支。',
    '', '年度路徑由已實玩劇場旅程匯出接續：2012-06東京ドーム公告與三場規劃、2016-12回顧2015十周年、2024-12劇場消息、2025-08二十周年六場企劃。先保存一般販售期申請安排，尚無結果；2025-09-26提交日保留於draw，首次後續月度檢查才看到結果。工作高峰回應後同月檢查到期安排，不無故再拖一個月。',
    '', '機率／20模擬檔期／售價與旅費／班表容量代理全是遊戲設定，不代表真實中籤率、官方場次、FC／身份／券務資格或逐日請假。沒有更改世界排名或成員人生。',
    '', '## UI與平台範圍','',
    '320×780與1440×1000檢查抽選、活動月、歌曲／名言、周年長標題與場數受限；前兩個主要選項可讀，長選單內捲。興趣精確數字移出新版一般HUD，以質性文字呈現；舊版仍按原規則。資料來源與次要生活說明收摺，字型配色與紅綠語義保持。日本2,464個名稱原文可用；1,300個既有城市ID中1,227有ja標籤、73保留來源名稱。原ID／出生／舊日誌與checksum不改。',
    '', '可讀性4/5、UX4/5是viewport判斷，非實機研究。首屏焦點：抉擇★★★★★、故事／場景★★★★☆、資源★★★☆☆；無新增永久HUD。首30秒可隨機出生、推時間和作選擇，新抽選在成年關注後出現。續玩意願4/5僅設計假設；無商店／平台發行，Google Play風險不適用。P2：長內容內捲、逐日容量／實機／三語尚缺。bundle超500kB有build提示，未作實機性能量測。',
    '', '## 缺漏與矩陣','',
    '新增18契約中14項只有局部機制證據，3缺口、1參考研究，完整契約0；原68格32局部／36缺、完整故事0/17保持。推し尚未可玩：已整理402筆secondary名冊、240筆日精度最後在籍日、397筆加入日仍待核，runtime可選0；135個日期／解析review項。現有Tool48名單沒有完整歷史日期，不直接倒填。完整名單／延期選推／換推與三語要求另列驗收。',
    '', '[史實矩陣](../../config/qa/history-interaction-matrix.json)、[故事索引](../../config/qa/story-matrix-r13.json)、[推し／語言矩陣](../../config/qa/oshi-language-matrix.json)。',
    '', '## 重跑','', '```powershell','npm test -- --reporter=json --outputFile=output/r13-tests.json','npm run build','python scripts/build-akb-life-browser.py','# 按browser-plans順序：先兩條出生主路徑，再從其真實UI匯出作分岔。','npx --yes --package @playwright/cli playwright-cli -s=otaku-r13 open http://127.0.0.1:4174/ --browser chrome','npx --yes --package @playwright/cli playwright-cli -s=otaku-r13 run-code --filename=output/r13/browser-lottery-booked-attend.cjs','python scripts/finalize-r13.py','```']
(ROOT/'docs/qa/akb-life.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
human=['# 史實互動驗收矩陣：R13','','18項：14局部機制、3缺口、1參考研究；完整契約仍0。原68故事格不混加。','','| ID | 面向 | runtime |','|---|---|---|']
human += [f"| {r['id']} | {r['title']} | {r['runtime_status']} |" for r in matrix['rows']]
human+=['','[實玩證據](akb-life.md)、[機讀矩陣](../../config/qa/history-interaction-matrix.json)。']
(ROOT/'docs/qa/history-interactions.md').write_text('\n'.join(human)+'\n',encoding='utf-8')
print(json.dumps({k:summary[k] for k in ['tests','browser','matrix','smoke']},ensure_ascii=True))
