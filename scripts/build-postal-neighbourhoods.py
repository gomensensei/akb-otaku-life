"""Build the frozen playable selection from Japan Post's UTF-8 nationwide ZIP."""
import csv
import hashlib
import io
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

archive = Path(sys.argv[1])
towns = defaultdict(set)
with ZipFile(archive) as source:
    with source.open(next(name for name in source.namelist() if name.lower().endswith(".csv"))) as raw:
        for row in csv.reader(io.TextIOWrapper(raw, encoding="utf-8-sig")):
            code, municipality, town = row[0], row[7], row[8]
            if not town or re.search(r"[（）()、〜～０-９0-9]|以下に掲載|一円|次のビル|地階|対象外|を除く|無番地", town):
                continue
            towns[code[:2], municipality].add(town)
catalog = defaultdict(list)
for (pref, municipality), names in sorted(towns.items()):
    # Bound the offline payload and sample across the alphabet instead of taking its first entries.
    ranked = sorted(names, key=lambda name: hashlib.sha256((municipality + name).encode()).digest())
    catalog["JP-" + pref].append([municipality, *ranked[:4]])
assert len(catalog) == 47
target = Path("data/verified/geography/jp-postal-neighbourhoods.json")
target.write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(len(catalog), sum(map(len,catalog.values())), sum(len(row)-1 for rows in catalog.values() for row in rows), hashlib.sha256(archive.read_bytes()).hexdigest())
