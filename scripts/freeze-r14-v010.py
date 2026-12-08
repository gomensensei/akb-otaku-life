from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COPIES = {
    "src/sim/random.ts": ("src/sim/random-v10.ts", []),
    "src/sim/geography.ts": ("src/sim/geography-v10.ts", [("from './random'", "from './random-v10'")]),
    "src/world/history.ts": ("src/world/history-v10.ts", []),
    "src/sim/jobs.ts": ("src/sim/jobs-v10.ts", []),
    "src/sim/workload.ts": ("src/sim/workload-v10.ts", [("from './jobs'", "from './jobs-v10'")]),
    "src/sim/workplace.ts": ("src/sim/workplace-v10.ts", [("from './jobs'", "from './jobs-v10'")]),
    "src/world/akb-moments.ts": ("src/world/akb-moments-v10.ts", []),
    "src/sim/akb-life.ts": (
        "src/sim/akb-life-v10.ts",
        [
            ("from '../world/akb-moments'", "from '../world/akb-moments-v10'"),
            ("from './engine'", "from './engine-v10'"),
        ],
    ),
    "src/sim/engine.ts": (
        "src/sim/engine-v10.ts",
        [
            ("from './random'", "from './random-v10'"),
            ("from './geography'", "from './geography-v10'"),
            ("from '../world/history'", "from '../world/history-v10'"),
            ("from './jobs'", "from './jobs-v10'"),
            ("from './akb-life'", "from './akb-life-v10'"),
            ("from './workload'", "from './workload-v10'"),
            ("from './workplace'", "from './workplace-v10'"),
        ],
    ),
}


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    records = []
    for source_rel, (target_rel, replacements) in COPIES.items():
        source, target = ROOT / source_rel, ROOT / target_rel
        content = source.read_text(encoding="utf-8")
        for old, new in replacements:
            if old not in content:
                raise SystemExit(f"Expected import not found in {source_rel}: {old}")
            content = content.replace(old, new)
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists():
            if target.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Refusing to overwrite a frozen snapshot that differs from its source: {target_rel}")
        else:
            target.write_text(content, encoding="utf-8", newline="")
        records.append({
            "source": source_rel,
            "source_sha256": digest(source),
            "frozen": target_rel,
            "frozen_sha256": digest(target),
        })

    destination = ROOT / "output/r14/freeze-v010.json"
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(
        json.dumps({"engine_version": "growth-0.10.0", "files": records}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="",
    )
    print(json.dumps({"frozen_files": len(records), "manifest": str(destination)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
