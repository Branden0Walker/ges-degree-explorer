#!/usr/bin/env python3
"""Index syllabus PDFs into data/syllabi.json.

Preferred: GG333-F26.pdf, GG333A-F26.pdf, GG333VA-F26.pdf.
Trailing A or VA is removed from the *indexed course code*, not the PDF filename.
Also accepts older underscore naming conventions.
Run from scripts/update_syllabi.py via GitHub Actions or from repository root.
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent if HERE.name == 'scripts' else HERE
PDF_DIR = ROOT / 'syllabi'
JSON_FILE = ROOT / 'data' / 'syllabi.json'
TERMS = {'f': 'Fall', 'w': 'Winter', 's': 'Spring'}

# Course code must end in digits; optional A or VA is a section suffix.
CODE = r'(?P<code>[A-Za-z]{2,6}\d{2,4})(?P<section>VA|A)?'
PATTERNS = [
    re.compile(rf'^{CODE}-(?P<term>[FWS])(?P<yy>\d{{2}})$', re.I),
    re.compile(rf'^{CODE}_(?P<year>20\d{{2}})(?P<term>[FWS])$', re.I),
    re.compile(rf'^{CODE}_(?P<term>Fall|Winter|Spring)_(?P<year>20\d{{2}})$', re.I),
    re.compile(rf'^{CODE}_(?P<year>20\d{{2}})_(?P<term>Fall|Winter|Spring)$', re.I),
]


def parse_pdf(pdf):
    for pattern in PATTERNS:
        match = pattern.fullmatch(pdf.stem)
        if match:
            parts = match.groupdict()
            year = 2000 + int(parts['yy']) if parts.get('yy') else int(parts['year'])
            raw_term = parts['term'].lower()
            term = TERMS.get(raw_term, raw_term.capitalize())
            return parts['code'].upper(), year, term, (parts.get('section') or '').upper()
    return None


def main():
    if not PDF_DIR.is_dir() or not JSON_FILE.is_file():
        raise SystemExit('Missing syllabi/ or data/syllabi.json in repository root.')
    original = JSON_FILE.read_text(encoding='utf-8')
    entries = json.loads(original)
    if not isinstance(entries, list):
        raise SystemExit('data/syllabi.json must be a JSON array.')

    existing_paths = {e.get('file') for e in entries}
    existing_terms = {
        (str(e.get('code', '')).upper(), int(e.get('year', 0)), str(e.get('term', '')).lower())
        for e in entries
    }
    added, skipped = [], []
    for pdf in sorted(PDF_DIR.iterdir()):
        if not pdf.is_file() or pdf.suffix.lower() != '.pdf':
            continue
        parsed = parse_pdf(pdf)
        if parsed is None:
            skipped.append(f'{pdf.name}: unrecognized filename')
            continue
        code, year, term, section = parsed
        path = 'syllabi/' + pdf.name
        if path in existing_paths:
            continue
        key = (code, year, term.lower())
        if key in existing_terms:
            skipped.append(f'{pdf.name}: {code} {term} {year} already indexed; review alternate sections manually')
            continue
        entry = {'code': code, 'year': year, 'term': term, 'file': path, 'approved': False}
        entries.append(entry)
        existing_paths.add(path)
        existing_terms.add(key)
        added.append(f'{pdf.name} -> {code} {term} {year}' + (f' (section {section} removed)' if section else ''))

    if added:
        entries.sort(key=lambda e: (str(e.get('code', '')), -int(e.get('year', 0)), str(e.get('term', ''))))
        # Backup is local only; don't commit .bak to the public repository.
        JSON_FILE.with_suffix('.json.bak').write_text(original, encoding='utf-8')
        JSON_FILE.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print('Added:', len(added))
    for x in added: print(' +', x)
    print('Skipped:', len(skipped))
    for x in skipped: print(' !', x)
    print('New entries have approved=false. Review before publishing.')


if __name__ == '__main__':
    main()
