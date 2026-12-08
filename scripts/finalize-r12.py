"""Join actual R12 workload/UI evidence without replacing older version proofs."""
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


base, unit = read('output/r12-baseline.json'), read('output/r12-tests.json')
assert base['numPassedTests'] == 145 and not base['numFailedTests']
assert unit['success'] and unit['numPassedTests'] == unit['numTotalTests'] == 158 and not unit['numFailedTests']
assert 'built in' in (ROOT / 'output/r12/build.log').read_text(encoding='utf-8-sig')
frozen = {}
for version, count in [('v03', 49), ('v04', 51), ('v05', 53), ('v06', 55), ('v07', 59), ('v08', 64)]:
    deps = read(f'tests/fixtures/{version}-dependencies.json')['sha256']
    assert len(deps) == count
    for path, fingerprint in deps.items():
        assert sha(path) == fingerprint, path
    frozen[version] = count
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path'] != 'TASKS.md':
        assert sha(row['path']) == row['sha256'], row['path']
before = read('output/r12/runtime-baseline-hashes.json')
changed = sorted(path for path, fingerprint in before.items() if sha(path) != fingerprint)
assert changed == sorted(['src/sim/engine.ts', 'src/sim/save.ts', 'src/ui/main.ts',
                          'src/ui/resource-context.ts', 'package.json', 'package-lock.json']), changed
new = ['src/sim/engine-v08.ts', 'src/sim/jobs-v08.ts', 'src/sim/workplace-v08.ts',
       'src/sim/workload.ts', 'src/ui/workload.ts', 'src/world/school-exposure-v09.ts',
       'data/verified/exposure/school-local-news-r12.json']
names = read('output/r12/browser-plans.json')
assert len(names) == 19
results, proofs, commands, checks, seeds = {}, {}, 0, 0, set()
for name in names:
    text = (ROOT / f'output/r12/browser-{name}.log').read_text(encoding='utf-8-sig')
    match = re.search(r'### Result\s*\n([^\n]+)', text)
    assert match, name
    result = json.loads(match[1])
    assert not result['errors'] and all(c['status'] == 'PASS' for c in result['results']), name
    plan = read(f'output/r12/routes/{name}-route.json')
    save = read(f'output/r12/{name}-browser.json')
    assert save == read(f'output/r12/routes/{name}-final.json'), name
    assert save['checksum'] == plan['finalChecksum'] and save['commands'] == plan.get('allCommands', plan['commands'])
    assert result['commands'] == len(plan['commands'])
    for mark in plan['checkpoints']:
        assert any(o['name'] == mark['name'] and o['index'] == mark['index'] and o['date'] == mark['date'] for o in result['observed'])
        path = f"output/r12/routes/{name}-{mark['name']}.json"
        snapshot = read(path)
        assert snapshot['checksum'] == mark['checksum'] and snapshot['engine'] == 'growth-0.9.0'
        proofs[f"R12/{name}#{mark['name']}"] = {'file': path, 'checksum': mark['checksum'], 'date': mark['date'],
            'engine': 'growth-0.9.0', 'engine_verified': True, 'ui_verified': True}
    commands += result['commands']
    checks += len(result['results'])
    seeds.add(result['seed'])
    results[name] = result
    write(f'output/r12/browser-{name}-result.json', result)
historical = read('output/r11-summary.json')['proofs']
for ref, proof in historical.items():
    assert read(proof['file'])['checksum'] == proof['checksum'], ref
proofs.update(historical)
matrix = read('config/qa/story-matrix-r11.json')
matrix['version'] = 'story-matrix-6-r12'
matrix['current_engine'] = 'growth-0.9.0'
matrix['historical_evidence_engines'] = ['growth-0.8.0', 'growth-0.7.0', 'growth-0.6.0', 'growth-0.4.0']
matrix['workload_supplement'] = {
    'scope': 'Six current mechanism checks, separate from the original 68 story cells and old v08 workplace checks',
    'engine': 'growth-0.9.0',
    'checks': {
        'trigger': ['R12/peak-keep#peak-review'] + [f'R12/sector-{job}#sector-peak' for job in ['cook', 'warehouse', 'office', 'itsupport', 'designer']],
        'no_trigger': ['R12/peak-not-triggered#no-peak-before-tenure'],
        'sharing_or_refusal': ['R12/peak-share#shared-planned', 'R12/peak-share#shared-effective', 'R12/peak-declined#request-declined'],
        'reduced_work_and_income': ['R12/peak-reduced#reduced-month', 'R12/peak-reduced#reduced-after-peak'],
        'learning_recovery_or_stop': ['R12/peak-course-recovery#before-peak-active-course', 'R12/peak-course-recovery#course-time-paused',
            'R12/peak-course-recovery#course-resumed', 'R12/peak-course-recovery#course-completed', 'R12/peak-course-stop#course-stopped',
            'R12/peak-course-stop#ended-course-stays-stopped'],
        'fan_deferral': ['R12/peak-fan-defer#fan-time-blocked', 'R12/peak-fan-defer#fan-deferred',
                         'R12/peak-fan-defer#fan-capacity-returned', 'R12/peak-fan-defer#fan-home-again']}}
for section in ['workplace_supplement', 'workload_supplement']:
    for refs in matrix[section]['checks'].values():
        assert all(ref in proofs for ref in refs)
partial = gaps = 0
for row in matrix['rows']:
    assert not row['full_story_verified']
    for cell in row['checks'].values():
        if cell['status'] == 'gap':
            gaps += 1
            assert not cell['evidence']
        else:
            partial += 1
            assert all(ref in proofs for ref in cell['evidence'])
assert (partial, gaps) == (32, 36)
matrix['historical_interactions_research_matrix'] = {
    'file': 'config/qa/history-interaction-matrix.json',
    'checks': 18, 'runtime_verified': 0,
    'note': 'Separate research/design acceptance contracts; do not add to original 68 story cells.'}
write('config/qa/story-matrix-r12.json', matrix)

def state(name, mark):
    return read(f'output/r12/routes/{name}-{mark}.json')['checkpoint']

a, b = state('peak-share', 'shared-effective'), state('peak-keep', 'peak-second-month')
assert a['date'] == b['date'] and a['job'] == b['job'] and a['income'] == b['income']
assert a['freeHours'] - b['freeHours'] == 14 and a['workload']['active']['shared']
course = state('peak-course-recovery', 'course-time-paused')
assert course['learning']['status'] == 'time' and course['learningHours'] == 0 and course['freeHours'] < 4
defer = state('peak-fan-defer', 'fan-deferred')
blocked = state('peak-fan-defer', 'fan-time-blocked')
assert defer['fan'] == blocked['fan'] and defer['fan']['active'] and defer['freeHours'] == blocked['freeHours']
research = 'data/research/2026-10-25-r12-workload/'
sources, claims = read(research + 'sources.json'), read(research + 'claims.json')
assert len(sources) == len(claims) == 5 and all(s['verification_status'] == 'verified_primary' for s in sources)
coverage, grid = read(research + 'coverage.json'), read(research + 'era-region-research-grid.json')
assert coverage['school_pilot_regions'] == 6 and coverage['remaining_regions'] == 15
assert len(grid['cells']) == 105 and grid['complete_cells'] == 0
topics = read('data/verified/exposure/school-local-news-r12.json')
assert len(topics['topics']) == 7 and len(topics['sources']) == 6 and len({t['country'] for t in topics['topics']}) == 6
audit = read('output/r12-simulation-audit.json')
assert audit['count'] == audit['uniqueChoiceTrajectories'] == 200
summary = {'batch': 'R12', 'date': '2026-10-25', 'ui_version': '0.9.0', 'engine_version': 'growth-0.9.0',
    'world_cutoff': '2026-10-23', 'scope': 'Short work peaks/deadlines, negotiated sharing, reduced work, course recovery/stop and neutral fandom deferral; KR news background',
    'tests': {'baseline': 145, 'total': 158, 'passed': 158, 'failed': 0},
    'browser': {'branches': 19, 'current_newborn_branches': 13, 'legacy_branches': 6, 'distinct_birth_seeds': len(seeds),
                'commands': commands, 'checks_passed': checks, 'page_errors': []},
    'frozen_dependencies_verified': frozen, 'original_owner_documents_preserved': True,
    'runtime_changed': changed, 'new_runtime_sha256': {path: sha(path) for path in new}, 'historical_proofs_preserved': len(historical),
    'research': {'sources': 5, 'claims': 5, 'verified_primary': 5, 'runtime_school_topics': 7,
                 'runtime_school_primary_sources': 6, 'school_pilot_regions': 6, 'existing_regions': 21,
                 'remaining_regions': 15, 'era_region_cells': 105, 'complete_cells': 0, 'playable_jobs_unchanged': 42,
                 'specific_legal_job_peak_paths': ['service', 'cook', 'warehouse', 'office', 'itsupport', 'designer']},
    'matrix': {'partial_mechanism_cells_indexed': 32, 'gap_cells': 36, 'complete_stories_verified': 0,
               'current_v09_story_cells': 0, 'historical_v07_cells': 4, 'historical_v06_cells': 4, 'historical_v04_cells': 24,
               'historical_workplace_checks_v08': 5, 'separate_current_workload_checks': 6},
    'smoke': {'lives': 200, 'unique_trajectories': 200, 'rules_reached': len(audit['reachedRules']),
              'rules_total': len(audit['reachedRules']) + len(audit['unreachedRules']), 'unreached_rules': audit['unreachedRules']},
    'design_assumptions': read(research + 'design-assumptions.json'), 'proofs': proofs,
    'not_tested': ['legal peak plus long-term health/energy-pause/unpaid-leave intersections (isolated causal checks only)',
        'all 42 job/context combinations in browser', 'US/KR school-circle newborn browser branches (temporal guards only)',
        'real occupational pay/overtime law or country-era calibration', 'on-call/travel/professional qualifications',
        'full old matrix/resources under v09', 'R08 time-paused course plus family invitation', 'real event dates/tickets',
        'physical devices/safe areas', 'Safari/Firefox', 'screen readers', 'native scene PNG rerun']}
write('output/r12-summary.json', summary)
lines = ['# R12：短期工作高峰與人生安排', '', '2026-10-25。UI／engine 0.9.0；world截止仍2026-10-23。', '',
    f'145基線→158 tests PASS／0 FAIL；strict／build PASS。19條Chrome分支，13條新版randomBirth出生＋6代真實舊檔延續，{commands}正常命令／{checks} checks PASS／0 pageerror，無state注入。', '',
    '## 實玩路徑', '', '| 分支 | seed | 命令 |', '|---|---|---|']
for name, result in results.items():
    lines.append(f"| {name} | {result['seed']} | {result['commands']} |")
lines += ['', '全部完整匯出、commands、checkpoint與引擎相同；reload／UI完整replay／匯入通過。停課點另驗中途匯出匯入，六代舊檔restart／backup及另開0.9亦驗。49／51／53／55／59／64依賴與原用戶四主文SHA保持，R11所索引舊proof全核對。', '',
    '## 因果與反例', '',
    'r12-worker-0：1991-01起服務業，首兩月未到最低在職期可完全沒有高峰。1991-12遇較難配合的高峰，商量未獲同意，沒有罰款／額外扣薪；原期1992-02結束。1993-05另一高峰可分攤，5月只花1h、計劃不退款；6月同工作同收入下分攤支線比原安排多14h；7月兩者都移除高峰。減時支線月入75而非100，結束高峰後仍保留減時，需另作恢復。', '',
    'r12-learning-5：餐飲工作、家庭責任下，2003-07課程active，8月高峰後time暫停、不扣費／累積；10月容量恢復後繼續，2004-02完成。另一支8月主動停止，保留能力／當月時間，10月高峰結束也不重開課程。這是2005前普通人生，不虛構AKB曝光。此真實路徑沒有長期健康需要，不能冒充健康交錯實玩；健康保留、時間及部分月邊界另有隔離因果fixture。', '',
    'r12-fan-6：2013-05仍有粉絲關注，但高峰令免費在宅所需3h也不足。實際UI停用該選項，仍可選0成本「今次不新增安排」，原fan狀態不變；6月高峰結束，2014-05下個合條件粉絲抉擇再明確選在宅。沒有強迫退坑或自動恢復參與。', '',
    '正常成長、能力／體力門檻及工作機會下另驗餐飲cook、倉務warehouse、文職office、IT支援itsupport及設計designer的高峰與結束。各職場有固定／輪班／彈性差異，非只改名字；42工作的通用高峰邏輯有單元測試，非全部42組合Chrome完成。', '',
    '## UI與範圍', '',
    '320×780分攤／拒批、停課及粉絲時間不足dialog與摺疊高峰詳情、1440×1000桌面、Escape保留pending已驗。停課多項資源說明推低選項的問題，已改為收摺摘要並重跑兩分支，展開仍可讀真實進度。既有生活欄摺疊放完整資訊，沒有新HUD；Tool48字型、紅綠文字語義、全隨機出生保持。長內容仍可內部捲動，未縮字。', '',
    '可讀性★★★★☆4/5是viewport設計判斷。主要焦點：抉擇★★★★★、場景／故事★★★★☆、資源★★★☆☆。首30秒：✔隨機出生、✔時間推進、✔選擇及退出，新增機制在就業後才出現；繼續意願4/5僅設計推測。', '',
    'UI Score：Readable 8/10、UX 8/10；Accessibility未完整評分，Commercial／Google Play Risk不適用本機網頁。P0／P1本批未見阻擋；P2長內容內捲及實機觸控／安全區待驗，P3／P4無新裝飾。未驗完整720×1280／1080×2400矩陣、六吋實機、其他browser／screen reader或12 PNG。', '',
    '每合條件月8%、兩月高峰、六個月冷卻、最低在職三月、18／4h與4／1體力、50%分攤空間全是遊戲假設。減時沿既有假定可批准toy模型；不代表實際勞動權利或加班工資。截止不足整月不抽新高峰或啟用分攤，已存在且未到期的狀態可留在回顧。', '',
    '新增韓國2010-11-09官方回顧，只有日期／地域guard，未有US／KR學齡Chrome出生分支。7背景／6一手來源／6地仍局部，105研究格完整0。故事矩陣32局部／36缺／完整0/17保留原版本，另6個0.9高峰補充及歷史5個0.8職場補充，不把它們當全故事。', '',
    '## 重跑', '', '```powershell', 'npm test -- --reporter=json --outputFile=output/r12-tests.json',
    'npm run build | Tee-Object -FilePath output/r12/build.log', 'python scripts/build-workload-browser.py',
    'npx --yes --package @playwright/cli playwright-cli -s=otaku-r12 open http://127.0.0.1:4174/ --browser chrome',
    '# 對output/r12/browser-plans.json逐條執行，只用隔離profile；模板先goto再等介面ready。',
    'npx --yes --package @playwright/cli playwright-cli -s=otaku-r12 run-code --filename=output/r12/browser-peak-share.cjs | Tee-Object -FilePath output/r12/browser-peak-share.log',
    'python scripts/finalize-r12.py', '```', '',
    '舊finalizer不在0.9覆寫。下版改runtime前先凍結0.9及workload／workplace各自對應jobs快照、新school helper／JSON。最新用戶優先史實／名場面接觸、興趣與延後回響切片，見history-interactions.md及獨立18項矩陣，玩法仍0項驗收。高峰與健康／停工交叉、US／KR學齡出生反例繼續列缺口。']
(ROOT / 'docs/qa/workload.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(json.dumps({k: summary[k] for k in ['tests', 'browser', 'frozen_dependencies_verified', 'matrix', 'smoke']}, ensure_ascii=True))
