"""Join R09 parent/child independence proofs to a version-labelled QA index."""
import hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(path):return json.loads((ROOT/path).read_text(encoding='utf-8-sig'))
def write(path,value):(ROOT/path).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
baseline=read('output/r09-baseline.json');unit=read('output/r09-tests.json')
assert baseline['numPassedTests']==110 and baseline['numFailedTests']==0
assert unit['numFailedTests']==0 and unit['numTotalTests']==unit['numPassedTests']
frozen={}
for version in ['v03','v04','v05']:
    deps=read(f'tests/fixtures/{version}-dependencies.json')['sha256']
    for path,sha in deps.items():assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==sha,path
    frozen[version]=len(deps)
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path']!='TASKS.md':assert hashlib.sha256((ROOT/row['path']).read_bytes()).hexdigest()==row['sha256'],row['path']
assert 'built in' in (ROOT/'output/r09/build.log').read_text(encoding='utf-8-sig')
names=read('output/r09/browser-plans.json');results={};proofs={};commands=0;checks=0;seeds=set()
for name in names:
    log=(ROOT/f'output/r09/browser-{name}.log').read_text(encoding='utf-8-sig');assert '\0' not in log
    match=re.search(r'### Result\s*\n([^\n]+)',log);assert match,name
    r=json.loads(match[1]);assert not r['errors'] and all(c['status']=='PASS'for c in r['results'])
    plan=read(f'output/r09/routes/{name}-route.json');save=read(f'output/r09/{name}-browser.json');expected=read(f'output/r09/routes/{name}-final.json')
    assert save==expected and save['commands']==plan.get('allCommands',plan['commands']) and save['checksum']==plan['finalChecksum']
    assert r['commands']==len(plan['commands'])
    for m in plan['checkpoints']:
        assert any(o['name']==m['name'] and o['index']==m['index']for o in r['observed'])
        p=read(f"output/r09/routes/{name}-{m['name']}.json");assert p['checksum']==m['checksum']
        proofs[f"R09/{name}#{m['name']}"]={'file':f"output/r09/routes/{name}-{m['name']}.json",'checksum':m['checksum'],'date':m['date'],'engine':'growth-0.6.0','engine_verified':True,'ui_verified':True}
    commands+=r['commands'];checks+=len(r['results']);seeds.add(r['seed']);results[name]=r;write(f'output/r09/browser-{name}-result.json',r)
historical={}
for batch in ['r07','r08']:
    for ref,p in read(f'output/{batch}-summary.json')['proofs'].items():
        assert read(p['file'])['checksum']==p['checksum'],ref
        historical[ref if batch=='r07'else 'R08/'+ref]=p
proofs.update(historical)
matrix=read('config/qa/story-matrix-r07.json');matrix['version']='story-matrix-3-r09';matrix['current_engine']='growth-0.6.0'
f01=matrix['rows'][0];assert f01['id']=='F01';f01['tested_engine']='growth-0.6.0'
missing=['家人尚未逐個NPC化，照顧者更替及多人不同興趣未實作','共同媒體只有泛用虛構介紹，具體年代／地區節目可及性未研究','家人淡出／再接觸機率及最短階段未校準，非粉絲統計']
f01['missing_story_requirements']=missing
contracts={
    'trigger':('家人已有／後來形成興趣可留下童年印象；家人之後可自行淡出及再接觸，孩子不自動切換。',['parent-return-child-active#parent-paused','parent-return-child-active#parent-returned','parent-infant-pause#parent-pauses-before-school']),
    'no_trigger':('家人未必形成興趣；回來後孩子仍可拒絕或探索其他興趣，不自動成為粉絲。',['parent-no-contact#no-parent-contact','parent-return-child-declines#child-keeps-paused','parent-return-child-other#child-chooses-other-interest']),
    'exit':('家人淡出不令孩子退出；孩子可以另外淡出，童年印象保留。',['parent-return-child-active#parent-paused','parent-return-child-declines#child-exits']),
    'recovery':('家人再接觸不替孩子回坑；孩子可先陪聽保持暫停，再另選在宅或繼續拒絕。',['parent-return-child-returns#parent-returned','parent-return-child-returns#child-shares-still-paused','parent-return-child-returns#child-chooses-return'])}
for phase,(contract,refs)in contracts.items():f01['checks'][phase]={'status':'partial_mechanism','contract':contract,'evidence':['R09/'+ref for ref in refs],'missing':missing}
partial=gaps=0
for row in matrix['rows']:
    assert not row['full_story_verified']
    for cell in row['checks'].values():
        if cell['status']=='gap':gaps+=1;assert not cell['evidence']
        else:partial+=1;assert cell['evidence'] and all(ref in proofs for ref in cell['evidence'])
assert partial==32 and gaps==36
write('config/qa/story-matrix-r09.json',matrix)
summary={'batch':'R09','date':'2026-10-25','ui_version':'0.6.0','engine_version':'growth-0.6.0','world_cutoff':'2026-10-23',
    'scope':'Minimal independent household interest pause/return; not per-person NPCs or full F-story completion',
    'tests':{'baseline':110,'total':unit['numTotalTests'],'passed':unit['numPassedTests'],'failed':unit['numFailedTests']},
    'browser':{'branches':len(names),'current_newborn_branches':6,'legacy_branches':3,'distinct_birth_seeds':len(seeds),'commands':commands,'checks_passed':checks,'page_errors':[]},
    'frozen_dependencies_verified':frozen,'original_owner_documents_preserved':True,'historical_proofs_preserved':len(historical),
    'design_assumptions':{'pause_monthly_chance':0.003,'return_monthly_chance':0.002,'minimum_phase_months':12,'birth_interest_chance':0.25,'later_first_interest_chance':0.002,'overseas_reference_start':'2010-01-01','interpretation':'Uncalibrated fictional household model, not fan prevalence or proof of historical absence'},
    'matrix':{'rows':17,'cells':68,'partial_mechanism_cells_indexed':32,'current_v06_cells_verified':4,'historical_v04_cells_retained':28,'gap_cells':36,'complete_stories_verified':0},
    'proofs':proofs,'not_tested':['per-household-member NPCs/caregiver changes','historical media availability and demographic calibration','all 28 older matrix cells under v06','full R08 resource intersections under v06','legal time-paused course plus family invitation intersection','physical devices/safe areas','Safari/Firefox','screen readers','native scene PNG rerun']}
write('output/r09-summary.json',summary)
lines=['# R09：家人自身淡出／再接觸','','2026-10-25。UI／engine 0.6.0；schema1、world截止2026-10-23不變。家人興趣的改變不代替孩子的選擇。',
    '',f"110項基線→{unit['numPassedTests']} tests PASS／0 FAIL；{len(names)}條Chrome分支、{commands}個正常UI命令、{checks} checks PASS／0 pageerror。6條0.6分支從randomBirth零技能／工作／粉絲身份出生，另3條由真實0.3／0.4／0.5存檔延續。沒有state注入。",
    '', '## 實玩分支','','| 路徑 | 命令 | 起點 |','|---|---|---|']
for name,r in results.items():lines.append(f"| {name} | {r['commands']} | {r['seed']} |")
lines+=['','每條完整匯出檔、commands與引擎預期相同；reload／完整UI重播／匯出匯入均驗。三代舊人生另驗延續、同起點restart及備份；另開人生才用0.6。',
    '', '## 同一起點的獨立選擇','','r09-family-347：家人2019-09淡出、2022-08再關注。孩子原有童年印象、音樂興趣與技能不由這兩次改變自動覆寫。孩子可一直參與，亦可於2020-06自行淡出；家人回來後仍保持暫停，可拒絕、另試興趣，或陪聽後直到2023-06另選在宅才恢復。兩條孩子政策下家人再接觸日期一致，未把孩子意願當父母開關。',
    '', 'r09-infant-95：出生時家人已有興趣，2016-08孩子六歲前家人淡出，出生已有的紀錄保留；嬰幼兒仍無固定興趣、技能或粉絲身份。r09-no-parent-13：截至2026-10-23家人未形成這份興趣，孩子亦可全程不入坑。',
    '', '## 設計值及資料界線','','家人關注時，每個可抽樣月份0.3%淡出；曾關注而目前暫停時，每個合媒體條件月份0.2%再接觸；兩次變化之間至少12月。全部是遊戲假設，不是粉絲離圈／回圈統計，沒有保證任何家庭必定淡出或必定回來。原25%出生／0.2%後來首次接觸與海外2010參考門檻亦未校準；後者不代表2010前海外沒有曝光。',
    '', 'knownSince保留首次觀察，presentAtBirth保留出生背景；lastChanged／pauses／returns只在0.6存在。舊0.5存檔不補這些欄位，0.3／0.4不補家庭興趣。0.3的49、0.4的51、0.5的53個凍結依賴指紋通過，不能刷新manifest掩蓋變動。R05／R06測試鎖0.4，R07／R08證據生成測試鎖0.5，當前一般engine／diversity另測0.6。',
    '', '## UI與驗收限制','','既有「家人與生活」欄分清尚未形成／暫時少關注／再次關注；最近變化與次數放在原有摺疊片刻詳情，沒有新增HUD。家人淡出及再接觸log都為中性日常，沒有把家人選擇標成孩子懲罰。Tool48字型、紅綠文字語義、全隨機出生與native dialog保持。',
    '', '320×780家庭詳情／再接觸dialog與1440×1000桌面已檢查，可讀性★★★★☆4/5是viewport判斷，非實機。手機長詳情需捲動；Escape不丟pending／親子狀態，匯出匯入與reload可保留。未驗實機／安全區、其他browser、screen reader或12原生PNG。',
    '', 'config/qa/story-matrix-r09.json仍32局部／36缺／完整故事0/17；F01四格本批於0.6加深，另外28格仍是R06／0.4。沒有宣稱全部R08資源交叉已在0.6重跑；R08時間停課＋家庭邀請同時出現仍未覆蓋。家人尚未逐人NPC化、照顧者更替與具體媒體年代地域未做，沒有新增真人主張或外部史實。',
    '', '## 重跑','','```powershell','npm test -- --reporter=json --outputFile=output/r09-tests.json','npm run build | Tee-Object -FilePath output/r09/build.log','python scripts/build-family-transitions-browser.py','npx --yes --package @playwright/cli playwright-cli -s=otaku-r09 open http://127.0.0.1:4174/ --browser chrome','# 對output/r09/browser-plans.json每個名稱執行，只用隔離profile。','npx --yes --package @playwright/cli playwright-cli -s=otaku-r09 run-code --filename=output/r09/browser-parent-return-child-active.cjs | Tee-Object -FilePath output/r09/browser-parent-return-child-active.log','python scripts/finalize-r09.py','```',
    '', '原R07／R08 finalizer只對當時runtime快照有效，不要在0.6覆寫歷史總結。舊proof checksum本批另核對；沒有改動原用戶四份設計主文。']
(ROOT/'docs/qa/family-transitions.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({k:summary[k]for k in ['tests','browser','frozen_dependencies_verified','matrix']},ensure_ascii=False))
