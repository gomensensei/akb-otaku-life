"""Join declared F-story contracts to real engine/UI witnesses; gaps stay gaps."""
import hashlib
import json
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
def read(path):return json.loads((ROOT/path).read_text(encoding='utf-8-sig'))

unit=read('output/r06-tests.json');baseline=read('output/r06-baseline.json')
assert unit['numFailedTests']==0 and unit['numTotalTests']==unit['numPassedTests']
assert baseline['numFailedTests']==0
for path,digest in read('output/r06/runtime-baseline-hashes.json').items():
    assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==digest,path
for path,digest in read('tests/fixtures/v03-dependencies.json')['sha256'].items():
    assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==digest,path
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path']!='TASKS.md':assert hashlib.sha256((ROOT/row['path']).read_bytes()).hexdigest()==row['sha256'],row['path']
assert 'built in' in (ROOT/'output/r06/build.log').read_text(encoding='utf-8-sig')
names=read('output/r06/browser-plans.json');results={};proofs={};commands=0;checks=0;seeds=set()
for name in names:
    log=(ROOT/f'output/r06/browser-{name}.log').read_text(encoding='utf-8-sig');assert '\0' not in log
    match=re.search(r'### Result\s*\n([^\n]+)',log);assert match,name
    result=json.loads(match[1]);assert not result['errors'] and all(r['status']=='PASS' for r in result['results'])
    plan=read(f'output/r06/routes/{name}-route.json');save=read(f'output/r06/{name}-browser.json')
    assert save['commands']==plan['commands'] and save['initial']==plan['initial'] and save['checksum']==plan['finalChecksum']
    assert result['commands']==len(plan['commands'])
    for mark in plan['checkpoints']:
        assert any(o['name']==mark['name'] and o['index']==mark['index'] for o in result['observed'])
        proofs[f"{name}#{mark['name']}"]={'file':f"output/r06/routes/{name}-{mark['name']}.json",'commands':mark['index'],'date':mark['date'],'checksum':mark['checksum'],'contract':mark['contract'],'engine_verified':True,'ui_verified':True}
    commands+=result['commands'];checks+=len(result['results']);seeds.add(result['seed']);results[name]=result
    (ROOT/f'output/r06/browser-{name}-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
matrix=read('config/qa/story-matrix.json');engine=read('output/r06/matrix-engine.json')
assert len(matrix['rows'])==17 and engine['cells']==68 and engine['completeStories']==0
rows=[];partial=0;gaps=0
for row in matrix['rows']:
    assert row['full_story_verified'] is False
    item={**row,'checks':{}}
    for phase,cell in row['checks'].items():
        if cell['status']=='gap':
            gaps+=1;assert not cell['evidence'];item['checks'][phase]={**cell,'verification':'not_implemented'}
        else:
            partial+=1;assert cell['evidence'] and all(ref in proofs for ref in cell['evidence'])
            item['checks'][phase]={**cell,'verification':'partial_engine_and_ui_verified'}
    rows.append(item)
assert partial==28 and gaps==40
summary={'batch':'R06','date':'2026-10-24','ui_version':'0.4.2','engine_version':'growth-0.4.0','scope':'F01-F17 audit and declared supporting mechanisms; no full F-story claim',
    'tests':{'baseline':baseline['numPassedTests'],'total':unit['numTotalTests'],'passed':unit['numPassedTests'],'failed':unit['numFailedTests']},
    'matrix':{'rows':17,'cells':68,'partial_mechanism_cells_verified':partial,'gap_cells':gaps,'rows_with_partial_evidence':sum(any(c['status']=='partial_mechanism' for c in r['checks'].values()) for r in rows),'complete_stories_verified':0},
    'browser':{'branches':len(names),'distinct_birth_seeds':len(seeds),'commands':commands,'checks_passed':checks,'page_errors':[]},
    'runtime_files_unchanged':True,'legacy_dependency_hashes_verified':49,'proofs':proofs,'rows':rows,
    'not_tested':['physical devices/safe areas','Safari/Firefox','screen readers','all combinations','complete F01-F17 stories','new historical/economic/medical calibration','native scene PNG rerun']}
(ROOT/'output/r06-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
lines=['# F01–F17 可執行驗收矩陣（R06）','','2026-10-24。UI v0.4.2／engine growth-0.4.0；本批沒有修改任何runtime檔案。',
    '',f'**17組種子×4類驗收＝68格；28格只有局部機制證據，40格仍缺機制，完整故事0/17。** {len(names)}條分支來自{len(seeds)}個隨機起點，共{commands}個真正UI命令、{checks}項Chrome checks。不是17條預製人生，也不是28個完整故事。',
    '', '「局部✓」只代表該格contract文字所述條件已由合法commands及真實UI重播；原故事仍有missing。留白的玩法沒有拿普通飯友／健康flag／職業選單替代。原稿PROJECT_GOAL.md及STORY_COUNTEREXAMPLES.md保留。',
    '', '| 種子 | 觸發 | 不觸發 | 退出 | 恢復 | 原故事仍欠 |','|---|---|---|---|---|---|']
for row in rows:
    cells=['局部✓' if row['checks'][p]['status']=='partial_mechanism' else '缺機制' for p in ['trigger','no_trigger','exit','recovery']]
    lines.append('| '+ ' | '.join([row['id']+' '+row['title'],*cells,'；'.join(row['missing_story_requirements'])])+' |')
lines+=['','## 如何解讀','','- F02的college是現有抽象兩年進修階段，未代表各國真實大學／兼職／獎學金。',
    '- F03僅有在職、低體力與泛用wellbeing，沒有心理診斷或「偶像治病」。',
    '- F04是一位明示虛構的持續朋友，未模擬完整社交圈／孤獨程度。',
    '- F05有至少120個月淡出後的選擇，但特定節目、生誕委員與正式遠征仍未做。',
    '- F10所驗欠款來自基本生活缺口；消費選項仍預留生活費，沒有模擬追星借貸。',
    '- F12只驗基本生活預留，沒有伙食／營養犧牲或其醫療後果。',
    '- F13的付費旅程只見虛構飯友；不代表官方握手／抽選／入場。農忙比較用完整班表resources.hours，另外保留實際選擇已用時間。',
    '- F14只有一般家庭照應，沒有配偶／孩子；F16只有不虛構私人愛意的界線保護，沒有玩家誤讀與修正狀態。',
    '- F01／F06／F07／F08／F09／F11／F15／F17四格全缺，沒有把一般媒體／健康／友情／職業當成家庭飯籍、病程、無障礙、戀愛、Goods策略、跨國關係或頻道經營。',
    '', '## 逐格contract與證據']
phase_names={'trigger':'觸發','no_trigger':'不觸發','exit':'退出','recovery':'恢復'}
for row in rows:
    lines+=['',f"### {row['id']} {row['title']}",'']
    for phase,cell in row['checks'].items():
        refs='、'.join('`'+ref+'`' for ref in cell['evidence']) if cell['evidence'] else '無；未實作'
        lines.append(f"- {phase_names[phase]}：{cell['contract']} 證據：{refs}。")
lines+=['','## 重跑與來源界線','','測試中的Life只能呼叫create(randomBirth(seed))與command，沒有改角色state。每個branch從零命令出生存檔匯入，然後逐項按正常UI，不向localStorage注入數值。所有分支reload／UI完整重播／匯出，末狀態與命令列表均一致。',
    '', '```powershell','npm test -- --reporter=json --outputFile=output/r06-tests.json','npm run build','# 另開終端（如果4174未運行）：npm run preview -- --port 4174','python scripts/build-story-matrix-browser.py','npx --yes --package @playwright/cli playwright-cli -s=otaku-r06 open http://127.0.0.1:4174/ --browser chrome',"$storyCases = Get-Content output/r06/browser-plans.json -Raw | ConvertFrom-Json",'foreach ($storyCase in $storyCases) {','  npx --yes --package @playwright/cli playwright-cli -s=otaku-r06 run-code --filename "output/r06/browser-$storyCase.cjs" 2>&1 | Tee-Object -FilePath "output/r06/browser-$storyCase.log"','}','python scripts/finalize-r06.py','```',
    '', '只用隔離QA瀏覽器。矩陣配置config/qa/story-matrix.json；機器報告output/r06-summary.json；分支／checkpoint／匯出與截圖在output/r06/。證據ref的左側是route，右側是checkpoint；對應檔名routes/{route}-{checkpoint}.json可經遊戲正常匯入校驗。',
    '', '本批沒有新增外部來源或真實人物主張；種子是選出的設計反例，不是人口樣本。R01 frozen research仍保留原not_implemented狀態，不能拿它或本批局部證據混稱完整故事。未驗實機／其他browser／screen reader、所有交叉條件、全歷史校準或原生12場景PNG。']
(ROOT/'docs/qa/story-matrix.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({'tests':summary['tests'],'matrix':summary['matrix'],'browser':summary['browser']},ensure_ascii=False))
