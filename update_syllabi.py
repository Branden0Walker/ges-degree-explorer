#!/usr/bin/env python3
"""Update data/syllabi.json from filenames in syllabi/.
Run in your local GitHub repository root: python update_syllabi.py
Accepted: GG333_2026f.pdf, GG369_2025w.pdf, GESC450_2026s.pdf
Also: GG333_Fall_2026.pdf, GG333_2026_Fall.pdf
Never automatically approves a new PDF for public release.
"""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent
pdf_dir = root / 'syllabi'
json_file = root / 'data' / 'syllabi.json'
if not pdf_dir.is_dir() or not json_file.is_file():
    raise SystemExit('Run from your downloaded repository: syllabi/ and data/syllabi.json must exist.')

existing = json.loads(json_file.read_text(encoding='utf-8'))
if not isinstance(existing, list):
    raise SystemExit('syllabi.json must be a JSON array.')

patterns = [
    re.compile(r'^([A-Za-z]{2,6}\d{2,4})_(20\d{2})([fws])$', re.I),
    re.compile(r'^([A-Za-z]{2,6}\d{2,4})_(Fall|Winter|Spring)_(20\d{2})$', re.I),
    re.compile(r'^([A-Za-z]{2,6}\d{2,4})_(20\d{2})_(Fall|Winter|Spring)$', re.I),
]
terms = {'f':'Fall','w':'Winter','s':'Spring'}
known = {(str(x.get('code','')).upper(), int(x.get('year',0)), str(x.get('term','')).lower(), x.get('file','')) for x in existing}
added = []
skipped = []
for pdf in sorted(pdf_dir.glob('*.pdf')):
    stem = pdf.stem
    parsed = None
    for i, pattern in enumerate(patterns):
        m = pattern.fullmatch(stem)
        if m:
            code = m.group(1).upper()
            year = int(m.group(2 if i != 1 else 3))
            raw_term = m.group(3 if i != 1 else 2)
            term = terms.get(raw_term.lower(), raw_term.capitalize())
            parsed = (code,year,term)
            break
    if parsed is None:
        skipped.append(pdf.name)
        continue
    code, year, term = parsed
    file_path = 'syllabi/' + pdf.name
    key = (code,year,term.lower(),file_path)
    if key in known:
        continue
    # If the same code/year/term has a different PDF, flag it for review.
    if any(k[:3] == key[:3] for k in known):
        skipped.append(pdf.name + ' (another PDF is already registered for this term)')
        continue
    entry = {'code':code,'year':year,'term':term,'file':file_path,'approved':False}
    existing.append(entry)
    known.add(key)
    added.append(pdf.name)

existing.sort(key=lambda x: (str(x.get('code','')), -int(x.get('year',0)), str(x.get('term',''))))
if added:
    backup = json_file.with_suffix('.json.bak')
    backup.write_text(json_file.read_text(encoding='utf-8'), encoding='utf-8')
    json_file.write_text(json.dumps(existing, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
print('Added:', len(added))
for name in added: print(' +', name)
print('Skipped:', len(skipped))
for name in skipped: print(' !', name)
print('New entries have approved=false. Review and change to true only when cleared for public sharing.')
