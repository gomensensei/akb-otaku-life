"""Build QA-only browser functions from verified R06 command branches."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
template = (root / 'scripts/browser-story-matrix.template.cjs').read_text(encoding='utf-8')
assert template.count('__STORY_PLAN__') == 1
names=[]
for path in sorted((root / 'output/r06/routes').glob('*-route.json')):
    plan=json.loads(path.read_text(encoding='utf-8'))
    plan['birthChecksum']=json.loads((root / f"output/r06/routes/{plan['name']}-birth.json").read_text(encoding='utf-8'))['checksum']
    (root / f"output/r06/browser-{plan['name']}.cjs").write_text(template.replace('__STORY_PLAN__',json.dumps(plan,ensure_ascii=False)),encoding='utf-8')
    names.append(plan['name'])
(root / 'output/r06/browser-plans.json').write_text(json.dumps(names,indent=2),encoding='utf-8')
print(len(names),'branches ready')
