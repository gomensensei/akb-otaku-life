"""Stage factual roster metadata for review. Never infer debut from promotion or open-ended membership."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib,json,re,urllib.parse,urllib.request
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/research/2026-10-25-member-chronology';OUT.mkdir(parents=True,exist_ok=True)


class Tables(HTMLParser):
    def __init__(self):
        super().__init__();self.tables=[];self.rows=[];self.row=None;self.cell=None;self.depth=0;self.span=1;self.colspan=1;self.suppress=0
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='table':
            self.depth+=1
            if self.depth==1:self.rows=[]
        elif self.depth==1 and t=='tr':self.row=[]
        elif self.depth==1 and t in ('td','th'):
            self.cell=[];self.span=int(a.get('rowspan','1'));self.colspan=int(a.get('colspan','1'))
        elif self.cell is not None and t=='br':self.cell.append(' ')
        elif t=='sup':self.suppress+=1
    def handle_data(self,s):
        if self.cell is not None and not self.suppress:self.cell.append(s)
    def handle_endtag(self,t):
        if t=='sup':self.suppress=max(0,self.suppress-1)
        elif self.depth==1 and t in ('td','th') and self.cell is not None:
            if self.row is not None:self.row.append((''.join(self.cell).strip(),self.span,self.colspan))
            self.cell=None
        elif self.depth==1 and t=='tr' and self.row is not None:self.rows.append(self.row);self.row=None
        elif t=='table':
            if self.depth==1:self.tables.append(self.expand(self.rows))
            self.depth-=1
    @staticmethod
    def expand(rows):
        result=[];spans={}
        for row in rows:
            cells={};next_spans={}
            for col,(text,left) in spans.items():
                cells[col]=text
                if left>1:next_spans[col]=(text,left-1)
            col=0
            for text,height,width in row:
                while col in cells:col+=1
                for offset in range(width):
                    cells[col+offset]=text
                    if height>1:next_spans[col+offset]=(text,height-1)
                col+=width
            result.append([cells.get(i,'') for i in range(max(cells,default=-1)+1)])
            spans=next_spans
        return result


sources=[];records=[];queue=[]
for key,title in [('current','AKB48メンバー一覧'),('former','AKB48元メンバー一覧')]:
    url='https://48pedia.org/'+urllib.parse.quote(title)
    req=urllib.request.Request(url,headers={'User-Agent':'AKB-Otaku-Life-Research/0.10 public factual metadata'})
    with urllib.request.urlopen(req,timeout=30) as response:body=response.read()
    parser=Tables();parser.feed(body.decode('utf-8'))
    table=next(t for t in parser.tables if t and '名前' in t[0] and ('加入期' in t[0]))
    header=table[0];source_id='roster-stage-'+key
    sources.append(dict(source_id=source_id,url=url,retrieved_at='2026-10-25',sha256=hashlib.sha256(body).hexdigest(),
        verification_status='secondary_fan_encyclopedia_metadata_only',rows=len(table)-1,
        note='Source index reviewed; each membership interval still needs source/date review. HTML/media not mirrored.'))
    for n,row in enumerate(table[1:],1):
        if len(row)!=len(header):queue.append(dict(source_id=source_id,row=n,reason='unexpected_column_count',columns=len(row)));continue
        value=dict(zip(header,row));original=value['名前'];name=re.split(r'[（(]',original)[0].strip();name=re.sub(r'\s+','',name)
        if not name or name=='名前':continue
        cohort=value.get('加入期','');end=value.get('最終在籍日','') if key=='former' else ''
        match=re.fullmatch(r'(\d{4})年(\d{1,2})月(\d{1,2})日',end)
        ended_at='-'.join([match[1],match[2].zfill(2),match[3].zfill(2)]) if match else None
        record=dict(id='akb-person:'+hashlib.sha256(name.encode()).hexdigest()[:12],name_ja=name,
            source_ids=[source_id],source_row=n,cohort=cohort,source_membership_status=key,
            visible_from=None,joined_at=None,last_enrolled_at=ended_at,last_enrolled_original=end or None,
            departure_type='unknown',promotion_date_original=value.get('昇格日') or None,
            verification_status='staged_secondary_requires_interval_review',eligible_for_runtime=False,
            content_sensitivity='public_member_metadata',valid_from=None,valid_to=None)
        if cohort=='19期':
            record.update(visible_from='2024-03-18',joined_at='2024-03-17',official_join_source_ids=['akb_19th_x'],
                join_note='All five original 19th members preserved; prior official research, conservative public knowledge date.')
        if name=='花田藍衣':
            record.update(visible_from='2024-03-18',joined_at='2024-03-17',last_enrolled_at='2026-06-23',
                departure_type='contract_terminated',official_override_source_ids=['akb_19th_x','akb_hanada_hiatus','akb_hanada_contract'],
                note='Official prior research overrides generic former-member classification; not ordinary graduation. Still not a complete runtime roster.')
        records.append(record)
        if key=='former' and not match:queue.append(dict(id=record['id'],reason='last_enrollment_date_not_exact',original=end))
duplicates={name for name in (r['name_ja'] for r in records) if sum(x['name_ja']==name for x in records)>1}
for name in sorted(duplicates):queue.append(dict(name_ja=name,reason='multiple_rows_or_reentry_preserve_intervals_not_deduplicate_away'))
prior=json.loads((ROOT/'data/research/2026-10-23/sources.json').read_text(encoding='utf-8'))
for id in ['akb_19th_x','akb_hanada_hiatus','akb_hanada_contract']:
    s=next(s for s in prior if s['source_id']==id)
    sources.append(dict(source_id=id,url=s['url'],verification_status='official_prior_research',reference='data/research/2026-10-23/sources.json'))
for filename,value in [('sources.json',sources),('staged-members.json',records),('review-queue.json',queue)]:
    (OUT/filename).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
report=dict(date='2026-10-25',scope='secondary roster metadata staging, not runtime selection',rows=len(records),
    unique_names=len({r['name_ja'] for r in records}),current_rows=sum(r['source_membership_status']=='current' for r in records),
    former_rows=sum(r['source_membership_status']=='former' for r in records),exact_last_enrollment_rows=sum(bool(r['last_enrolled_at']) for r in records),
    runtime_eligible_rows=0,unknown_join_dates=sum(r['joined_at'] is None for r in records),review_items=len(queue),
    note='No invented Jan-1/Dec-31 joins; promotion dates are not debut. Coverage completeness denominator unknown.')
(OUT/'summary.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=True))
