"""Verify R07 evidence and retain the engine/version boundary of historical proofs."""
import hashlib
import json
import re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(path):return json.loads((ROOT/path).read_text(encoding='utf-8-sig'))
def write(path,value):(ROOT/path).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
unit=read('output/r07-tests.json');baseline=read('output/r07-baseline.json')
assert unit['numFailedTests']==0 and unit['numTotalTests']==unit['numPassedTests']
assert baseline['numPassedTests']==95 and baseline['numFailedTests']==0
frozen={}
for version in ['v03','v04']:
    deps=read(f'tests/fixtures/{version}-dependencies.json')['sha256']
    for path,sha in deps.items():assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==sha,path
    frozen[version]=len(deps)
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path']!='TASKS.md':assert hashlib.sha256((ROOT/row['path']).read_bytes()).hexdigest()==row['sha256'],row['path']
assert 'built in' in (ROOT/'output/r07/build.log').read_text(encoding='utf-8-sig')
names=read('output/r07/browser-plans.json');results={};proofs={};commands=0;checks=0;seeds=set()
for name in names:
    log=(ROOT/f'output/r07/browser-{name}.log').read_text(encoding='utf-8-sig');assert '\0' not in log
    match=re.search(r'### Result\s*\n([^\n]+)',log);assert match,name
    result=json.loads(match[1]);assert not result['errors'] and all(r['status']=='PASS' for r in result['results'])
    plan=read(f'output/r07/routes/{name}-route.json');save=read(f'output/r07/{name}-browser.json');expected=read(f'output/r07/routes/{name}-final.json')
    assert save==expected and save['commands']==plan.get('allCommands',plan['commands']) and save['checksum']==plan['finalChecksum']
    assert result['commands']==len(plan['commands'])
    for mark in plan['checkpoints']:
        assert any(o['name']==mark['name'] and o['date']==mark['date'] for o in result['observed'])
        checkpoint=read(f"output/r07/routes/{name}-{mark['name']}.json");assert checkpoint['checksum']==mark['checksum']
        proofs[f"R07/{name}#{mark['name']}"]={'file':f"output/r07/routes/{name}-{mark['name']}.json",'checksum':mark['checksum'],'date':mark['date'],'engine':save['engine'],'engine_verified':True,'ui_verified':True}
    commands+=result['commands'];checks+=len(result['results']);seeds.add(result['seed']);results[name]=result
    write(f'output/r07/browser-{name}-result.json',result)
historical=read('output/r06-summary.json')['proofs']
for ref,proof in historical.items():
    snapshot=read(proof['file']);assert snapshot['checksum']==proof['checksum'] and snapshot['engine']=='growth-0.4.0',ref
    proofs[f'R06/{ref}']={**proof,'engine':'growth-0.4.0','evidence_batch':'R06; retained, not rerun in the R07 browser'}
matrix=read('config/qa/story-matrix.json');matrix['version']='story-matrix-2-r07';matrix['engine']='mixed-version-evidence-index'
matrix['current_engine']='growth-0.5.0';matrix['historical_evidence_engine']='growth-0.4.0'
for row in matrix['rows']:
    row['tested_engine']='growth-0.4.0'
    for cell in row['checks'].values():cell['evidence']=['R06/'+ref for ref in cell['evidence']]
f01=matrix['rows'][0];assert f01['id']=='F01';f01['tested_engine']='growth-0.5.0'
missing=['家庭成員各自的興趣／改變與互動尚未細分','共同媒體只有泛用虛構介紹，具體年代／地區節目可及性未研究','家人本身淡出、照顧者更替與完整家庭生命歷程未實作']
f01['missing_story_requirements']=missing
contracts={
    'trigger':('家人已有興趣，六歲共同接觸留下童年印象，沒有預配技能／工作或自動入坑。',['family-share#shared-no-membership','family-overseas#overseas-decline']),
    'no_trigger':('同一家庭邀請可拒絕或嘗試其他興趣，不自動形成AKB興趣／參與，家人原有喜好保留。',['family-decline#declined','family-other#own-interest']),
    'exit':('少年由另外選項參與後可淡出；童年印象保留，成年邀請仍可拒絕。',['family-adult-decline#teen-exit','family-adult-decline#adult-declined']),
    'recovery':('童年拒絕後可改變心意；成年再聽介紹不自動啟動，另選在宅才參與。',['family-changed-mind#changed-mind','family-adult-return#adult-shared','family-adult-return#adult-return'])}
for phase,(contract,refs)in contracts.items():f01['checks'][phase]={'status':'partial_mechanism','contract':contract,'evidence':['R07/'+ref for ref in refs],'missing':missing}
partial=0;gaps=0
for row in matrix['rows']:
    assert row['full_story_verified'] is False
    for cell in row['checks'].values():
        if cell['status']=='gap':gaps+=1;assert not cell['evidence']
        else:
            partial+=1;assert cell['evidence'] and all(ref in proofs for ref in cell['evidence'])
assert partial==32 and gaps==36
write('config/qa/story-matrix-r07.json',matrix)
summary={'batch':'R07','date':'2026-10-24','ui_version':'0.5.0','engine_version':'growth-0.5.0','world_cutoff':'2026-10-23',
    'scope':'F01 minimal household taste and child agency; no complete story claim',
    'tests':{'baseline':95,'total':unit['numTotalTests'],'passed':unit['numPassedTests'],'failed':unit['numFailedTests']},
    'browser':{'branches':len(names),'newborn_family_branches':7,'legacy_branches':2,'distinct_birth_seeds':len(seeds),'commands':commands,'checks_passed':checks,'page_errors':[]},
    'matrix':{'rows':17,'cells':68,'partial_mechanism_cells_indexed':partial,'current_v05_cells_verified':4,'historical_v04_cells_retained':28,'gap_cells':gaps,'rows_with_partial_evidence':10,'complete_stories_verified':0},
    'frozen_dependencies_verified':frozen,'historical_r06_proof_checksums_preserved':len(historical),'original_owner_documents_preserved':True,
    'design_assumptions':{'at_birth_household_interest_chance':0.25,'later_monthly_interest_chance':0.002,'choice_minimum_age':6,'cooldown_months':24,'overseas_reference_start':'2010-01-01','interpretation':'Game assumptions, not real prevalence or evidence of historical absence'},
    'proofs':proofs,'not_tested':['physical devices/safe areas','Safari/Firefox','screen readers','all combinations','all 28 historical cells under v05','formal ticketing','per-family-member taste changes','historical media availability','native scene PNG rerun']}
write('output/r07-summary.json',summary)
lines=['# F01家庭接觸：R07可執行驗收','','2026-10-24。UI／engine 0.5.0；schema1與world截至2026-10-23不變。',
    '',f"95項基線→{unit['numPassedTests']} tests PASS；{len(names)}條Chrome分支（7條從randomBirth出生＋2條真實舊存檔延續）、{commands} UI命令、{checks} checks PASS、0 pageerror。沒有state／localStorage注入。",
    '', '## 真正可玩的分支','','| 分支 | 命令數 | 起點 |','|---|---|---|']
for name,result in results.items():lines.append(f"| {name} | {result['commands']} | {result['seed']} |")
lines+=['','每條匯出完整checkpoint及commands與引擎檔完全相同，reload／匯入／UI完整replay均驗；舊版另驗同起點restart保留版本及備份，另開人生才用0.5。',
    '', '## 四類F01局部contract','','| 類別 | 已驗機制 |','|---|---|']
for phase,(contract,refs)in contracts.items():lines.append(f"| {phase} | {contract} |")
lines+=['','## 矩陣版本界線','','config/qa/story-matrix-r07.json是QA索引，runtime不會讀取或分配F故事。合計32格局部、36格缺：只有F01的4格本批於0.5驗證；另外28格保留R06的0.4證據，並非全部已升級驗證。完整故事仍0/17。R06原配置、報告、截圖及28格證據不改寫。',
    '', '## UI與限制','','320×780童年及成年dialog、1440×1000桌面；17px選項、79px首按鈕、可展開影響、內部捲動、Tab焦點、Escape不丟pending／checksum均驗。可讀性★★★★☆4/5僅為viewport設計判斷；未驗實機觸控、瀏海、screen reader或其他browser。新增資訊在既有家庭詳情內，片刻數再摺疊；主要焦點仍為抉擇、場景／紀錄、資源。',
    '', '25%出生抽樣、每月0.2%後來興趣、六歲起、24月冷卻、海外2010參考門檻全部是遊戲假設，非粉絲人口統計，也不是2010年前海外沒有接觸的史實結論。沒有新增節目、歌曲、具名成員引言或外部史實。尚欠個別家庭成員、家人淡出與具體媒體可及性研究。',
    '', '## 重跑','','```powershell','npm test -- --reporter=json --outputFile=output/r07-tests.json','npm run build | Tee-Object -FilePath output/r07/build.log','python scripts/build-family-culture-browser.py','npx --yes --package @playwright/cli playwright-cli -s=otaku-r07 open http://127.0.0.1:4174/ --browser chrome','# 對browser-plans.json每個名稱執行；只用隔離profile。','npx --yes --package @playwright/cli playwright-cli -s=otaku-r07 run-code --filename=output/r07/browser-family-share.cjs | Tee-Object -FilePath output/r07/browser-family-share.log','python scripts/finalize-r07.py','```',
    '', 'R05／R06生成測試已鎖定0.4，保留歷史證據；一般engine與diversity測試用目前0.5。舊R06 finalizer只供舊runtime快照，勿在新版本用它覆寫歷史摘要。']
(ROOT/'docs/qa/family-culture.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({key:summary[key]for key in ['tests','browser','matrix','frozen_dependencies_verified']},ensure_ascii=False))
