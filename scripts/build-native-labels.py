"""Use licensed GeoNames Japanese names verbatim; never transliterate or rewrite saved IDs."""
from pathlib import Path
import hashlib,io,json,urllib.request,zipfile
ROOT=Path(__file__).resolve().parents[1]
url='https://download.geonames.org/export/dump/alternatenames/JP.zip'
raw=ROOT/'data/geography/raw/JP-alternateNames.zip'
if not raw.exists():
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'AKB-Otaku-Life-Research/0.10 metadata'}),timeout=40) as response:
        raw.write_bytes(response.read())
areas=json.loads((ROOT/'data/verified/geography/JP-areas.json').read_text(encoding='utf-8'))
cities=json.loads((ROOT/'data/verified/geography/JP-cities.json').read_text(encoding='utf-8'))
ids={str(c[0]) for c in cities}|{v['geonameId'] for kind in ('admin1','admin2') for v in areas[kind].values()}
found={}
with zipfile.ZipFile(io.BytesIO(raw.read_bytes())) as archive:
    for line in archive.read('JP.txt').decode('utf-8').splitlines():
        p=line.split('\t')
        if len(p)<8 or p[1] not in ids or p[2]!='ja' or p[7]=='1':continue
        rank=(p[4]!='1',p[5]=='1',p[6]=='1',int(p[0]))
        if p[1] not in found or rank<found[p[1]][0]:found[p[1]]=(rank,p[3],p[0])
out={'version':'geonames-ja-display-2026-10-25','basis':'current_names_not_historical_boundaries','source_url':url,'license':'CC BY 4.0','labels':{k:v[1] for k,v in sorted(found.items())}}
(ROOT/'data/verified/geography/jp-native-labels.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
report={'source_url':url,'retrieved_at':'2026-10-25','download_sha256':hashlib.sha256(raw.read_bytes()).hexdigest(),'bytes':raw.stat().st_size,
    'requested_ids':len(ids),'labels':len(found),'city_ids':len(cities),'cities_with_ja':sum(c[0] in found for c in cities),
    'missing_ids':sorted(ids-found.keys()),'license':'CC BY 4.0','license_url':'https://creativecommons.org/licenses/by/4.0/',
    'selection':'JP.txt explicitly; isoLanguage ja; exclude historic; prefer preferred, non-short and non-colloquial; original labels preserved',
    'historical_names_verified':False}
(ROOT/'data/geography/native-labels-manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='missing_ids'}))
