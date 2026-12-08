"""Embed verified command plans into standalone Playwright CLI functions."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
template = (root / 'scripts/browser-recovery.template.cjs').read_text(encoding='utf-8')
assert template.count('__RECOVERY_PLAN__') == 1
for kind in ['money', 'time', 'energy', 'reduced-budget']:
    plan = json.loads((root / f'output/r05/routes/{kind}-route.json').read_text(encoding='utf-8'))
    plan['birthChecksum'] = json.loads((root / f'output/r05/routes/{kind}-birth.json').read_text(encoding='utf-8'))['checksum']
    target = root / f'output/r05/browser-{kind}.cjs'
    target.write_text(template.replace('__RECOVERY_PLAN__', json.dumps(plan, ensure_ascii=False)), encoding='utf-8')
    print(kind, len(plan['commands']), 'UI commands from birth')
