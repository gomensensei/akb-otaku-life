"""Check R08 resource-interaction witnesses without promoting missing intersections."""
import hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(path):return json.loads((ROOT/path).read_text(encoding='utf-8-sig'))
def write(path,value):(ROOT/path).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
baseline=read('output/r08-baseline.json');unit=read('output/r08-tests.json')
assert baseline['numPassedTests']==106 and baseline['numFailedTests']==0
assert unit['numFailedTests']==0 and unit['numPassedTests']==unit['numTotalTests']
for path,sha in read('output/r08/runtime-baseline-hashes.json').items():assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==sha,path
frozen={}
for version in ['v03','v04']:
    deps=read(f'tests/fixtures/{version}-dependencies.json')['sha256']
    for path,sha in deps.items():assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==sha,path
    frozen[version]=len(deps)
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path']!='TASKS.md':assert hashlib.sha256((ROOT/row['path']).read_bytes()).hexdigest()==row['sha256'],row['path']
for ref,proof in read('output/r07-summary.json')['proofs'].items():assert read(proof['file'])['checksum']==proof['checksum'],ref
assert 'built in' in (ROOT/'output/r08/build.log').read_text(encoding='utf-8-sig')
names=read('output/r08/browser-plans.json');results={};proofs={};commands=0;checks=0;seeds=set()
for name in names:
    log=(ROOT/f'output/r08/browser-{name}.log').read_text(encoding='utf-8-sig');assert '\0' not in log
    match=re.search(r'### Result\s*\n([^\n]+)',log);assert match,name
    r=json.loads(match[1]);assert not r['errors'] and all(c['status']=='PASS'for c in r['results'])
    plan=read(f'output/r08/routes/{name}-route.json');export=read(f'output/r08/{name}-browser.json');expected=read(f'output/r08/routes/{name}-final.json')
    assert export==expected and export['checksum']==plan['finalChecksum'] and export['commands']==plan['commands']
    assert r['commands']==len(plan['commands'])
    for m in plan['checkpoints']:
        assert any(o['name']==m['name'] and o['index']==m['index'] for o in r['observed'])
        p=read(f"output/r08/routes/{name}-{m['name']}.json");assert p['checksum']==m['checksum']
        proofs[f"{name}#{m['name']}"]={'file':f"output/r08/routes/{name}-{m['name']}.json",'checksum':m['checksum'],'date':m['date'],'engine':'growth-0.5.0','engine_verified':True,'ui_verified':True}
    commands+=r['commands'];checks+=len(r['results']);seeds.add(r['seed']);results[name]=r;write(f'output/r08/browser-{name}-result.json',r)
scout=read('output/r08/time-family-scout-status.json');assert scout['found'] is False
attempts=read('output/r08/time-family-scout.json')['candidates']
boundaries=read('output/r08/time-boundary-fixtures.json');assert len(boundaries)==2 and all(x['scope'].startswith('isolated')for x in boundaries)
summary={'batch':'R08','date':'2026-10-24','ui_version':'0.5.0','engine_version':'growth-0.5.0','world_cutoff':'2026-10-23',
    'scope':'Course/family resource conservation and recovery; no runtime changes or new story-completion claims',
    'tests':{'baseline':106,'total':unit['numTotalTests'],'passed':unit['numPassedTests'],'failed':unit['numFailedTests'],'new_integration_tests':4},
    'browser':{'branches':len(names),'distinct_birth_seeds':len(seeds),'commands':commands,'checks_passed':checks,'page_errors':[]},
    'runtime_package_and_geo_unchanged':True,'frozen_dependency_hashes_verified':frozen,'original_owner_documents_preserved':True,
    'proved':['same-month family choices cost 2/4/0 hours without refunding 4 course hours','family choices do not charge course fees or advance course progress','money-paused family invitation and subsequent debt clearance/course recovery','energy-paused family invitation and non-permanent recovery','voluntary course cancellation retains skills/debt/family memories','v05 time-paused course and recovery separately'],
    'not_proved':['legal time-paused course simultaneously receiving family invitation','all money/energy/time branches under all family/job combinations','all 28 old matrix cells under v05','full F01-F17 stories','physical devices/safe areas','Safari/Firefox','screen readers','native scene PNG rerun'],
    'time_boundary_evidence':{'isolated_fixtures':2,'not_used_for_browser':True,'candidate_seed_bound':6000,'birth_year_filtered_attempts':len(attempts),'time_family_intersection_found':False,'no_impossibility_claim':True},
    'matrix_unchanged':{'partial_cells_indexed':32,'gap_cells':36,'complete_stories':0,'engine_boundary':'F01 4 cells v05; other 28 retained from R06 v04'},'proofs':proofs}
write('output/r08-summary.json',summary)
lines=['# R08：家庭邀請與進修／工作資源交錯','','2026-10-24。UI與engine仍0.5.0；schema1、world截至2026-10-23。runtime／package／地域與批前SHA完全相同，沒有改機率、門檻、費用或存檔。',
    '',f"106項基線→{unit['numPassedTests']} tests PASS／0 FAIL；{len(names)}條Chrome分支、{len(seeds)}個randomBirth起點、{commands}正常命令、{checks} checks PASS／0 pageerror。所有分支出生起零技能／工作／粉絲身份，沒有UI state注入。",
    '', '## 真正驗到的路徑','','| 分支 | 命令 | 出生seed |','|---|---|---|']
for name,r in results.items():lines.append(f"| {name} | {r['commands']} | {r['seed']} |")
lines+=['','所有末狀態、commands、完整匯出檔與引擎預期相同，reload／匯出匯入／UI完整replay均驗。三個代表家庭邀請點另驗320px／desktop、Escape不跳過pending、中途reload與匯出匯入。',
    '', '## 資源與選擇','','- active三支：當月課程已用4小時，家庭陪聽再用2、另試興趣再用4、拒絕用0；沒有補回已用時間、追加學費或多領課程進度。三支均完成原六個實際參與月份。另試興趣的練習收益另計，不當課程完成獎勵。',
    '- money：同一有童年印象的家庭邀請出現時課程因預算暫停；分享／另試／拒絕均不令學費借貸或憑空還債。正常就業及生活結算清償基本生活缺口後才恢復；亦可主動停止課程並保留能力與家庭記憶。不是追星借貸。',
    '- energy：家庭邀請出現時課程因體力暫停，回應不直接改課程status；恢復由下次月結條件判斷。每次實際參與才扣2單位與4小時；曾恢復不代表之後永久active，更不代表健康需要消失。status是上次參與判斷，月末體力可因其他生活負擔再下降。',
    '- time：另一路0.5農忙／照應造成停課，工作安排改善後恢復；這條路沒有同時家庭邀請，不把兩件事混稱同一實玩交叉。',
    '', '## 未覆蓋交叉與隔離邊界','','6,000個候選seed的有界診斷，1,026個符合出生年份篩選；未命中「時間不足停課＋家庭邀請同時出現」。這不證明不可能，亦沒有改規則造覆蓋。診斷來源及結果保留output/r08/time-family-scout-source.ts、time-family-scout-status.json與time-family-scout.json；該診斷不是正式110項測試的驗收項。',
    '', '另外兩個隔離capacity fixture只驗guard：扣了4課程小時後剩2小時，陪聽可選／其他興趣不可選；剩1小時則兩者均不可選，拒絕仍可用。失敗命令不改原session，合法選擇不退課程時間。這些fixture有明確標記，沒有匯出為人生存檔或用於browser，不冒充合法遊玩證據。',
    '', '## 介面與證據界線','','可讀性★★★★☆4/5是320px viewport設計判斷，非實機。沿用原Tool48字型、原生dialog及條件式資源說明，沒有新增HUD。主要焦點為抉擇、場景／紀錄、資源；可以內部捲動並展開影響。未驗實機觸控／安全區、其他browser、screen reader或12張原生PNG。',
    '', 'F01–F17索引仍32局部／36缺／完整故事0/17：F01四格既有0.5證據加深，另外28格保留R06／0.4，沒有本批重跑全矩陣。原R05–R07的輸出與來源界線保留。無新增外部史實、真人主張、節目內容或來源校準。',
    '', '## 重跑','','```powershell','npm test -- --reporter=json --outputFile=output/r08-tests.json','npm run build | Tee-Object -FilePath output/r08/build.log','python scripts/build-family-resources-browser.py','npx --yes --package @playwright/cli playwright-cli -s=otaku-r08 open http://127.0.0.1:4174/ --browser chrome','# 對output/r08/browser-plans.json每個名稱執行，只用隔離profile。','npx --yes --package @playwright/cli playwright-cli -s=otaku-r08 run-code --filename=output/r08/browser-active-share.cjs | Tee-Object -FilePath output/r08/browser-active-share.log','python scripts/finalize-r08.py','```',
    '', '未解交叉不阻止其餘已驗守恆，但後續不得把隔離fixture當實玩、也不得把有限搜尋無命中當已排除。']
(ROOT/'docs/qa/family-resources.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({k:summary[k]for k in ['tests','browser','runtime_package_and_geo_unchanged','time_boundary_evidence']},ensure_ascii=False))
