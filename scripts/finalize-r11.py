"""Verify workplace evidence, immutable legacy dependencies and mixed-version scope."""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8-sig'))


def write(path, data):
    (ROOT / path).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def sha(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


baseline, unit = read('output/r11-baseline.json'), read('output/r11-tests.json')
assert baseline['numPassedTests'] == 134 and baseline['numFailedTests'] == 0
assert unit['success'] and unit['numPassedTests'] == unit['numTotalTests'] == 145 and not unit['numFailedTests']
assert 'built in' in (ROOT / 'output/r11/build.log').read_text(encoding='utf-8-sig')
frozen = {}
for version, count in [('v03', 49), ('v04', 51), ('v05', 53), ('v06', 55), ('v07', 59)]:
    deps = read(f'tests/fixtures/{version}-dependencies.json')['sha256']
    assert len(deps) == count
    for path, fingerprint in deps.items():
        assert sha(path) == fingerprint, path
    frozen[version] = len(deps)
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path'] != 'TASKS.md':
        assert sha(row['path']) == row['sha256'], row['path']
before = read('output/r11/runtime-baseline-hashes.json')
changed = sorted(path for path, fingerprint in before.items() if sha(path) != fingerprint)
assert changed == sorted(['src/sim/engine.ts', 'src/sim/jobs.ts', 'src/sim/save.ts',
                          'src/ui/main.ts', 'package.json', 'package-lock.json']), changed
new = ['src/sim/engine-v07.ts', 'src/sim/jobs-v07.ts', 'src/sim/workplace.ts',
       'src/ui/workplace.ts', 'src/world/school-exposure-v08.ts',
       'data/verified/exposure/school-local-news-r11.json']
names = read('output/r11/browser-plans.json')
assert len(names) == 13
proofs, results, commands, checks, seeds = {}, {}, 0, 0, set()
for name in names:
    text = (ROOT / f'output/r11/browser-{name}.log').read_text(encoding='utf-8-sig')
    match = re.search(r'### Result\s*\n([^\n]+)', text)
    assert match, name
    result = json.loads(match[1])
    assert not result['errors'] and all(c['status'] == 'PASS' for c in result['results']), name
    plan = read(f'output/r11/routes/{name}-route.json')
    save = read(f'output/r11/{name}-browser.json')
    assert save == read(f'output/r11/routes/{name}-final.json'), name
    assert save['checksum'] == plan['finalChecksum'] and save['commands'] == plan.get('allCommands', plan['commands'])
    assert result['commands'] == len(plan['commands'])
    for m in plan['checkpoints']:
        assert any(o['name'] == m['name'] and o['index'] == m['index'] and o['date'] == m['date'] for o in result['observed'])
        path = f"output/r11/routes/{name}-{m['name']}.json"
        snapshot = read(path)
        assert snapshot['checksum'] == m['checksum'] and snapshot['engine'] == 'growth-0.8.0'
        proofs[f"R11/{name}#{m['name']}"] = {'file': path, 'checksum': m['checksum'], 'date': m['date'],
            'engine': 'growth-0.8.0', 'engine_verified': True, 'ui_verified': True}
    results[name] = result
    commands += result['commands']
    checks += len(result['results'])
    seeds.add(result['seed'])
    write(f'output/r11/browser-{name}-result.json', result)
assert (commands, checks) == (480, 284)
historical = read('output/r10-summary.json')['proofs']
for ref, proof in historical.items():
    assert read(proof['file'])['checksum'] == proof['checksum'], ref
proofs.update(historical)
matrix = read('config/qa/story-matrix-r10.json')
matrix['version'] = 'story-matrix-5-r11'
matrix['current_engine'] = 'growth-0.8.0'
matrix['historical_evidence_engines'] = ['growth-0.7.0', 'growth-0.6.0', 'growth-0.4.0']
matrix['workplace_supplement'] = {
    'scope': 'Five current mechanism checks, not promotions of the 68 F-story cells',
    'engine': 'growth-0.8.0',
    'checks': {
        'trigger': ['R11/roster-accept#job-started', 'R11/roster-accept#request-accepted'],
        'no_trigger': ['R11/roster-maintain#request-not-made', 'R11/roster-fixed#fixed-without-request'],
        'exit': ['R11/roster-revert#return-planned', 'R11/roster-revert#original-effective'],
        'recovery': ['R11/roster-limited-recovery#request-declined', 'R11/roster-limited-recovery#same-job-now-open',
                     'R11/roster-limited-recovery#later-effective'],
        'fan_choice_causality': ['R11/roster-fan-home#fan-trip-blocked', 'R11/roster-fan-home#home-instead',
                                'R11/roster-fan-trip#fan-trip-review', 'R11/roster-fan-trip#fan-trip-selected']}}
for refs in matrix['workplace_supplement']['checks'].values():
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
matrix['rows'][12]['expansion_context']['implementation'] = 'R11新職場條件與出行資格另有五項0.8補充；原F13農務／第一次正式現場四格仍舊版，不冒充已完成'
write('config/qa/story-matrix-r11.json', matrix)

def state(name, mark):
    return read(f'output/r11/routes/{name}-{mark}.json')['checkpoint']

a, b = state('roster-accept', 'busy-advance'), state('roster-maintain', 'busy-usual')
assert a['date'] == b['date'] and a['job'] == b['job'] == 'service' and a['income'] == b['income']
assert a['leave'] == 2 and b['leave'] == 1 and a['freeHours'] - b['freeHours'] == 6
fa, fb = state('roster-fan-trip', 'fan-trip-review'), state('roster-fan-home', 'fan-trip-blocked')
assert fa['date'] == fb['date'] == '2014-01-14' and fa['income'] == fb['income']
assert fa['job'] == fb['job'] == 'service' and fa['leave'] == 2 and fb['leave'] == 1
research = 'data/research/2026-10-25-r11-workplace/'
sources, claims = read(research + 'sources.json'), read(research + 'claims.json')
assert len(sources) == 6 and len(claims) == 3
assert len(read(research + 'coverage.json')['countries']) == 21
assert read(research + 'coverage.json')['remaining_regions'] == 16
grid = read(research + 'era-region-research-grid.json')
assert len(grid['cells']) == 105 and grid['complete_cells'] == 0
topics = read('data/verified/exposure/school-local-news-r11.json')
assert len(topics['topics']) == 6 and len(topics['sources']) == 5
assert len({t['country'] for t in topics['topics']}) == 5
audit = read('output/r11-simulation-audit.json')
assert audit['count'] == audit['uniqueChoiceTrajectories'] == 200
summary = {'batch': 'R11', 'date': '2026-10-25', 'ui_version': '0.8.0', 'engine_version': 'growth-0.8.0',
    'world_cutoff': '2026-10-23', 'scope': 'Composable workplace roster/notice/capacity, voluntary agreement and refusal/recovery; one additional US school-news background',
    'tests': {'baseline': 134, 'total': 145, 'passed': 145, 'failed': 0},
    'browser': {'branches': 13, 'current_newborn_branches': 8, 'legacy_branches': 5,
                'distinct_birth_seeds': len(seeds), 'commands': commands, 'checks_passed': checks, 'page_errors': []},
    'frozen_dependencies_verified': frozen, 'original_owner_documents_preserved': True,
    'runtime_changed': changed, 'new_runtime_sha256': {path: sha(path) for path in new},
    'historical_proofs_preserved': len(historical),
    'research': {'sources': 6, 'claims': 3, 'verified_primary_sources': 5, 'unavailable_sources': 1,
                 'runtime_school_topics': 6, 'runtime_school_primary_sources': 5, 'school_pilot_regions': 5,
                 'existing_regions': 21, 'remaining_regions': 16, 'era_region_cells': 105, 'complete_cells': 0,
                 'playable_jobs': 42, 'new_professional_roles': 0},
    'matrix': {'partial_mechanism_cells_indexed': 32, 'gap_cells': 36, 'complete_stories_verified': 0,
               'current_v08_story_cells': 0, 'historical_v07_cells': 4, 'historical_v06_cells': 4,
               'historical_v04_cells': 24, 'separate_current_workplace_checks': 5},
    'smoke': {'lives': 200, 'unique_trajectories': 200, 'rules_reached': len(audit['reachedRules']),
              'rules_total': len(audit['reachedRules']) + len(audit['unreachedRules']), 'unreached_rules': audit['unreachedRules']},
    'assumptions': read(research + 'design-assumptions.json'), 'proofs': proofs,
    'not_tested': ['US school-circle legal newborn/browser branch (temporal guards only)',
        'every occupation/workplace combination or historical labour calibration', 'on-call/travel/professional qualifications',
        'approval/refusal of pre-existing reduced-hours or unpaid-leave mechanic (still toy guaranteed arrangement)',
        'full F-story matrix or all old resource intersections under v08', 'R08 time-paused course plus family invitation',
        'real event-date calendar/ticket eligibility', 'physical devices/safe areas', 'Safari/Firefox', 'screen readers', 'native scene PNG rerun']}
write('output/r11-summary.json', summary)
lines = ['# R11：同一職業，不同職場安排', '', '2026-10-25。UI／engine 0.8.0；world截止仍2026-10-23。', '',
    '134基線→145 tests PASS／0 FAIL；strict／build PASS。13條Chrome分支，8條新版randomBirth出生＋5條真實舊檔延續，共480正常命令、284 checks PASS／0 pageerror，沒有state注入。', '',
    '## 實玩分支', '', '| 分支 | seed | 命令 |', '|---|---|---|']
for name, result in results.items():
    lines.append(f"| {name} | {result['seed']} | {result['commands']} |")
lines += ['', '所有完整匯出、commands及checkpoint與引擎相同；reload／UI完整replay／匯出匯入通過，五代舊檔restart／backup及另開0.8亦驗。49／51／53／55／59依賴與四份用戶主文SHA保持，R10所索引歷史proof均核對。', '',
    'r11-worker-3：2006-12同一服務業機會，2007-06可選預早排班或維持；2007-11忙月協議支線31小時／2日空檔，原班表25小時／1日，收入相同。2007-12可選返回原方式，2008-01才生效；轉工另產生與預覽一致的新職場，不帶走舊協議。', '',
    'r11-worker-11：2013-09被拒批，沒有減薪／罰款或自動退坑；同份工作2016-03協商空間改變，再商量成功、4月生效。r11-worker-5同為服務業但固定班及預早通知，不發無必要的協商事件。', '',
    'r11-worker-9：佐賀出生，2014-01同份工作及同收入下，原班表只有1日，真實UI飯友出行選項需2日而停用；協議支線2日可選，實際扣92生活單位／12小時／2日。另一支免費在宅仍可參與。這是虛構飯友旅程，不是AKB48票務或正式活動。', '',
    '## QA失敗及修正', '',
    '首次browser在advance1200卻用單月收支公式；保留initial-multimonth-error及finance-diagnostic。只把單月公式限於advance1，長跳轉仍核對整檔。額外飯友反例原用了奈良起點，旅程實際需1日，故未構成2日門檻；唯讀診斷後放棄該選樣假設，按既有travelTier選出佐賀合法出生。保留fan-gate-nara-diagnostic，不提高空檔或改門檻。', '',
    '最後改說明文字後，隔離頁仍持有舊bundle而checksum不符；stale-runtime-diagnostic保存舊／新script與唯一文字差異。模板先goto成品，但導航完成時動態介面尚未初始化，初始控件全0、ready後recover input才出現。改為等birth-form／life-scene再正常UI匯入，保留navigation-error及bootstrap診斷，最終13條重跑。未清localStorage或注入state。', '',
    '## UI audit與限制', '',
    '320×780工作機會、協商同意／拒批、出行停用／啟用與摺疊職場詳情，1440×1000桌面及Escape保留pending均驗。工作機會在按鈕及完整影響說明預覽班表；新增資料放原有生活摺疊欄，沒有常駐HUD卡，Tool48字型／色與紅綠文字語義保持。', '',
    '可讀性★★★★☆4/5屬viewport判斷；選項17px、長工作條件需多行但未縮字，內部捲動。視覺焦點：抉擇★★★★★、故事／場景★★★★☆、資源★★★☆☆。首30秒：✔隨機出生、✔下一抉擇、✔選擇／退出、✔時間控制，沒有新增導覽。繼續意願4/5僅設計判斷，沒有玩家留存資料。', '',
    'UI Score（viewport評估）：Readable 8/10、UX 8/10、Accessibility未作完整評分、Commercial／Google Play Risk不適用本機網頁，沒有商店預測。P0／P1本批未見阻擋；P2實機觸控／安全區與輔助科技待驗，P3／P4無額外裝飾。未驗720×1280／1080×2400全矩陣、六吋實機、Safari／Firefox、screen reader及12原生PNG，不能以桌面滑鼠代替。', '',
    '所有職場抽樣、6月檢視／12月政策、6小時臨時負擔、2日空檔都是遊戲假設，不是工時／假期法例。預早排班不加薪；原減時／停工仍為獨立保證批准的toy機制，未擴成全面勞資模型。新增美國新聞只有公開日期guard，未有US學齡Chrome出生分支。', '',
    '矩陣仍32局部／36缺／完整0/17，68個故事格保留各自0.7／0.6／0.4歷史證據；本批5項0.8職場補充另列，不把一般服務業出行冒充F13農務或第一次正式握手。一般200 smoke各異、13/15規則，另2規則未在一般smoke達到。', '',
    '## 重跑', '', '```powershell', 'npm test -- --reporter=json --outputFile=output/r11-tests.json',
    'npm run build | Tee-Object -FilePath output/r11/build.log', 'python scripts/build-workplace-browser.py',
    'npx --yes --package @playwright/cli playwright-cli -s=otaku-r11 open http://127.0.0.1:4174/ --browser chrome',
    '# 對output/r11/browser-plans.json每個分支執行，只用隔離profile。',
    'npx --yes --package @playwright/cli playwright-cli -s=otaku-r11 run-code --filename=output/r11/browser-roster-accept.cjs | Tee-Object -FilePath output/r11/browser-roster-accept.log',
    'python scripts/finalize-r11.py', '```', '',
    '舊finalizer只適用各自runtime，勿在0.8覆寫歷史。下版凍結必須包含workplace.ts、school-exposure-v08.ts與school-local-news-r11.json新增transitive依賴。']
(ROOT / 'docs/qa/workplace.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(json.dumps({key: summary[key] for key in ['tests', 'browser', 'frozen_dependencies_verified', 'matrix']}, ensure_ascii=True))
