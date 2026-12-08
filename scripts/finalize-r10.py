"""Audit R10 school/work evidence without regenerating historical batches."""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8-sig'))


def write(path, value):
    (ROOT / path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def sha(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


baseline, unit = read('output/r10-baseline.json'), read('output/r10-tests.json')
assert baseline['numPassedTests'] == 119 and baseline['numFailedTests'] == 0
assert unit['success'] and unit['numPassedTests'] == unit['numTotalTests'] == 134
assert unit['numFailedTests'] == 0
assert 'built in' in (ROOT / 'output/r10/build.log').read_text(encoding='utf-8-sig')
frozen = {}
for version, count in [('v03', 49), ('v04', 51), ('v05', 53), ('v06', 55)]:
    deps = read(f'tests/fixtures/{version}-dependencies.json')['sha256']
    assert len(deps) == count
    for path, fingerprint in deps.items():
        assert sha(path) == fingerprint, path
    frozen[version] = len(deps)
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path'] != 'TASKS.md':
        assert sha(row['path']) == row['sha256'], row['path']

before = read('output/r10/runtime-baseline-hashes.json')
changed = sorted(path for path, fingerprint in before.items() if sha(path) != fingerprint)
assert changed == sorted(['src/sim/engine.ts', 'src/sim/save.ts', 'src/ui/main.ts',
                          'src/ui/resource-context.ts', 'package.json', 'package-lock.json']), changed
new_dependencies = ['src/ui/student-work.ts', 'src/world/school-exposure.ts',
                    'data/verified/exposure/school-local-news-r10.json']
names = read('output/r10/browser-plans.json')
assert len(names) == 13
results, proofs, commands, checks, seeds = {}, {}, 0, 0, set()
for name in names:
    log = (ROOT / f'output/r10/browser-{name}.log').read_text(encoding='utf-8-sig')
    match = re.search(r'### Result\s*\n([^\n]+)', log)
    assert match and '\0' not in log, name
    result = json.loads(match[1])
    assert not result['errors'] and all(c['status'] == 'PASS' for c in result['results']), name
    plan = read(f'output/r10/routes/{name}-route.json')
    save = read(f'output/r10/{name}-browser.json')
    expected = read(f'output/r10/routes/{name}-final.json')
    assert save == expected and save['checksum'] == plan['finalChecksum'], name
    assert save['commands'] == plan.get('allCommands', plan['commands'])
    assert result['commands'] == len(plan['commands'])
    for mark in plan['checkpoints']:
        assert any(o['name'] == mark['name'] and o['index'] == mark['index']
                   and o['date'] == mark['date'] for o in result['observed']), (name, mark)
        file = f"output/r10/routes/{name}-{mark['name']}.json"
        snapshot = read(file)
        assert snapshot['checksum'] == mark['checksum'] and snapshot['engine'] == 'growth-0.7.0'
        proofs[f"R10/{name}#{mark['name']}"] = {
            'file': file, 'checksum': mark['checksum'], 'date': mark['date'],
            'engine': 'growth-0.7.0', 'engine_verified': True, 'ui_verified': True}
    commands += result['commands']
    checks += len(result['results'])
    seeds.add(result['seed'])
    results[name] = result
    write(f'output/r10/browser-{name}-result.json', result)

historical = read('output/r09-summary.json')['proofs']
for ref, proof in historical.items():
    assert read(proof['file'])['checksum'] == proof['checksum'], ref
proofs.update(historical)
matrix = read('config/qa/story-matrix-r09.json')
matrix['version'] = 'story-matrix-4-r10'
matrix['current_engine'] = 'growth-0.7.0'
matrix['historical_evidence_engines'] = ['growth-0.6.0', 'growth-0.4.0']
matrix.pop('historical_evidence_engine', None)
f02 = matrix['rows'][1]
assert f02['id'] == 'F02'
f02['tested_engine'] = 'growth-0.7.0'
missing = ['獎學金／各地學制及學費薪資校準', '字幕組協作', '正式票務／海外遠征資格',
           '完整學業／心理故事與所有工作資源交叉']
f02['missing_story_requirements'] = missing
contracts = {
    'trigger': ('在學可選兼職計劃；先不預支，實際參與月份才以時間及體力換取收入。',
                ['student-work#work-planned', 'student-work#first-paid']),
    'no_trigger': ('同一升學起點可不兼職；沒有收入亦不被分配工作或粉絲身份。',
                   ['student-no-work#work-declined', 'student-no-work#same-month-without-work']),
    'exit': ('可停止兼職，保留當月已賺收入與已用工時；體力不足停做時亦可取消計劃。',
             ['student-stop-return#work-stopped', 'student-stop-return#month-without-work',
              'student-fatigue-stop#fatigue-work-stopped']),
    'recovery': ('可以重新安排後在合條件月份復工；體力暫停可恢復，完成升學後不額外發薪或保證就業。',
                 ['student-stop-return#work-restarted', 'student-fatigue#work-resumed',
                  'student-work#study-completed'])}
for phase, (contract, refs) in contracts.items():
    f02['checks'][phase] = {'status': 'partial_mechanism', 'contract': contract,
                          'evidence': ['R10/' + ref for ref in refs], 'missing': missing}
f13 = matrix['rows'][12]
assert f13['id'] == 'F13'
f13['expansion_context'] = {
    'owner_direction': '農務、律師、醫護及其餘提及職業均為例子，職業與工作條件持續交叉擴展',
    'research': 'data/research/2026-10-25-r10-school-work/occupational-archetypes.json',
    'implementation': 'R10未新增專業職業或候召／出差引擎；F13仍僅原0.4證據'}
partial = gaps = 0
for row in matrix['rows']:
    assert not row['full_story_verified']
    for cell in row['checks'].values():
        if cell['status'] == 'gap':
            gaps += 1
            assert not cell['evidence']
        else:
            partial += 1
            assert cell['evidence'] and all(ref in proofs for ref in cell['evidence'])
assert (partial, gaps) == (32, 36)
write('config/qa/story-matrix-r10.json', matrix)

research = 'data/research/2026-10-25-r10-school-work/'
sources, claims = read(research + 'sources.json'), read(research + 'claims.json')
coverage = read(research + 'coverage.json')
patterns, occupations = read(research + 'occupational-archetypes.json'), read(research + 'occupational-contracts.json')
grid = read(research + 'era-region-research-grid.json')
topics = read('data/verified/exposure/school-local-news-r10.json')
assert len(sources) == 20 and len(claims) == 17
assert len(occupations['roles']) == 10 and len(patterns['archetypes']) == 12
assert patterns['overlap_allowed'] and not patterns['is_fixed_character_assignment']
assert len(grid['cells']) == 105 and grid['complete_cells'] == 0
assert len(topics['topics']) == 5 and len(topics['sources']) == 4
assert len({t['country'] for t in topics['topics']}) == 4
assert next(c for c in claims if c['id'] == 'R10C06')['runtime_use'] == 'not_enabled'
source_ids = {s['source_id'] for s in sources}
assert all(set(c['source_ids']) <= source_ids for c in claims)
audit = read('output/r10-simulation-audit.json')
assert audit['count'] == audit['uniqueChoiceTrajectories'] == 200
summary = {
    'batch': 'R10', 'date': '2026-10-25', 'ui_version': '0.7.0', 'engine_version': 'growth-0.7.0',
    'world_cutoff': '2026-10-23',
    'scope': 'Student work and sourced regional school-news encounters; broader occupational research remains open, not new professional jobs',
    'tests': {'baseline': 119, 'total': 134, 'passed': 134, 'failed': 0},
    'browser': {'branches': len(names), 'current_newborn_branches': 9, 'legacy_branches': 4,
                'distinct_birth_seeds': len(seeds), 'commands': commands, 'checks_passed': checks, 'page_errors': []},
    'frozen_dependencies_verified': frozen, 'original_owner_documents_preserved': True,
    'runtime_changed': changed, 'new_runtime_dependencies_sha256': {p: sha(p) for p in new_dependencies},
    'historical_proofs_preserved': len(historical),
    'research': {'sources': 20, 'claims': 17, 'runtime_topics': 5, 'runtime_primary_sources': 4,
                 'school_pilot_regions': 4, 'existing_regions': 21, 'remaining_regions': 17,
                 'era_region_cells': 105, 'complete_cells': 0, 'occupational_reference_roles': 10,
                 'open_overlapping_patterns': 12, 'playable_jobs_unchanged': 42,
                 'museum_primary': 'unavailable_not_runtime_enabled'},
    'smoke': {'lives': 200, 'unique_trajectories': 200, 'rules_reached': len(audit['reachedRules']),
              'rules_total': len(audit['reachedRules']) + len(audit['unreachedRules']),
              'unreached_rules': audit['unreachedRules']},
    'matrix': {'rows': 17, 'cells': 68, 'partial_mechanism_cells_indexed': 32,
               'current_v07_cells_verified': 4, 'historical_v06_cells_retained': 4,
               'historical_v04_cells_retained': 24, 'gap_cells': 36, 'complete_stories_verified': 0},
    'design_assumptions': {'work_income': 24, 'work_hours': 24, 'work_energy': 10, 'work_min_energy': 25,
                           'work_review_months': 3, 'school_ages': '6-17', 'school_chance': 0.12,
                           'school_cooldown_months': 12, 'news_relevance_months': 12,
                           'interpretation': 'Uncalibrated fictional mechanics; news window is not a venue operating interval'},
    'proofs': proofs,
    'not_tested': ['legal student work time-paused recovery (isolated causal fixtures only)',
                   'all era/region school exposure or fan prevalence', 'professional qualifications/new job recruitment',
                   'independent on-call/travel/workplace context runtime', 'real wages/prices/education systems',
                   'full older matrix/resource intersections under v07', 'R08 time-paused course plus family invitation',
                   'physical devices/safe areas', 'Safari/Firefox', 'screen readers', 'native scene PNG rerun']}
assert commands == 458 and checks == 428
write('output/r10-summary.json', summary)
lines = ['# R10：學生兼職、中小學交流與年代地域參考', '',
         '2026-10-25。UI／engine 0.7.0；schema1、核心world截止2026-10-23不變。', '',
         '119項基線→134 tests PASS／0 FAIL；strict typecheck／build通過。13條Chrome分支、458正常UI命令、428 checks PASS／0 pageerror。9條新版從randomBirth零命令出生，4條真實0.3／0.4／0.5／0.6舊檔延續，無state注入。', '',
         '## 實玩分支', '', '| 路徑 | 命令 | 起點 |', '|---|---|---|']
for name, result in results.items():
    lines.append(f"| {name} | {result['commands']} | {result['seed']} |")
lines += ['', '全部完整匯出檔、commands與引擎預期相同；reload／完整UI replay／匯出匯入均驗。舊版另驗同起點restart／備份，另開才0.7。疲勞暫停點亦驗中途匯出匯入。', '',
          '## 兼職守恆與退出', '',
          'r10-student-1：2008-03升學，4月選兼職時不即時收錢或扣工時；5月才實際參與。與不兼職支線比較，每個實際月份多24生活單位、少24小時及10體力，沒有額外技能、全職工作或粉絲身份。簡化升學至2010-03完成前共22個兼職月／528單位，不保證每位學生做滿24月。', '',
          '2008-07停止仍保留當月已賺收入與已用時間；8月不再參與，10月重新安排，11月才復工。r10-fatigue-99在2023-08體力不足停做、不發薪及不扣工時，10月可取消計劃；另一支12月恢復，原健康需要仍在。lastReview代表上次結算，之後生活負擔可再改體力。', '',
          '六個明示隔離因果fixture另驗24／23小時門檻、體力25、工作先於選修進修、完成升學與截止日不足整月不額外發薪；不匯出成人生，不當Chrome合法時間暫停路徑。', '',
          '## 學齡參與與不參與', '',
          'r10-hk-school-531是1995香港出生，2011-02仍15歲在中學，遇香港店開幕公告背景的虛構同學介紹。可聽、交換自己的興趣或略過；聽只增加認識，技能／工作／粉絲參與不自動指定。3月另選免費在宅才成為小粉絲，2012-03可再淡出。', '',
          'r10-jp-school-49是2005日本出生，2012-01六歲在小學接觸2011銷售榜消息；2月明確選在宅、2013-02可退出。十八歲前不提供付費飯友出行選項。史實只支持背景新聞，不能聲稱真有該班同學或普遍學生都知道。', '',
          '首批5個背景來自4份一手來源、覆蓋香港／日本／台灣／新加坡4/21地區。12月只是遊戲新聞相關窗口，不是店舖營業期。台灣／新加坡時序guard有測試，沒有本批Chrome出生分支；香港資料館原一手頁未讀到，不啟用入場或營業區間。', '',
          '## UI、重播與限制', '',
          '320×780兼職抉擇、疲勞資源說明及學校dialog，1440×1000桌面、Escape保留pending已驗。保留Tool48字型／色、正綠負紅文字語義、全隨機出生及native dialog。兼職詳情在原有生活摺疊欄，無新增HUD。可讀性4/5是viewport設計判斷，非玩家測試；長內容需捲動，實機／安全區／其他browser／screen reader未驗。12原生PNG未重跑。', '',
          '49／51／53／55凍結依賴及原用戶四份主文SHA保持；R09及所索引歷史proof checksum保持。一般200條0.7 smoke各異，達12/14規則；family_exposure／school_circle由針對性歷史／本批路徑補充，不能寫成一般smoke全達。', '',
          '矩陣仍32局部／36缺／完整故事0/17；F02四格本批0.7，F01四格保留R09／0.6，其餘24格保留R06／0.4。F13未重跑或提升；10職業研究角色與12重疊型態不等於新增可玩職業，現有仍42。', '',
          '## 重跑', '', '```powershell',
          'npm test -- --reporter=json --outputFile=output/r10-tests.json',
          'npm run build | Tee-Object -FilePath output/r10/build.log',
          'python scripts/build-student-school-browser.py',
          'npx --yes --package @playwright/cli playwright-cli -s=otaku-r10 open http://127.0.0.1:4174/ --browser chrome',
          '# 對output/r10/browser-plans.json各名稱執行；只用隔離QA profile。',
          'npx --yes --package @playwright/cli playwright-cli -s=otaku-r10 run-code --filename=output/r10/browser-student-work.cjs | Tee-Object -FilePath output/r10/browser-student-work.log',
          'python scripts/finalize-r10.py', '```', '',
          '舊finalizer只適用各自runtime快照，不在0.7覆寫。下一版凍結0.7時必須把school-exposure.ts及其verified JSON納入transitive依賴，不能只沿55檔加engine／jobs。']
(ROOT / 'docs/qa/student-school.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(json.dumps({key: summary[key] for key in ['tests', 'browser', 'research', 'matrix']}, ensure_ascii=True))
