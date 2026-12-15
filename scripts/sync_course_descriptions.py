#!/usr/bin/env python3
"""Import calendar descriptions from exact URLs already in data/courses.json.
Run by GitHub Actions. Never overwrites departmental overrides.
Review imported text and comply with source reuse permissions before public display.
"""
import datetime
import json
import re
import urllib.request
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
COURSES = ROOT / 'data/courses.json'
OUTPUT = ROOT / 'data/course-descriptions.json'


def extract_description(html, code):
    soup = BeautifulSoup(html, 'html.parser')
    heading = next((h for h in soup.find_all(['h1', 'h2']) if re.search(r'\b'+re.escape(code)+r'\b', h.get_text(' ', strip=True))), None)
    if not heading:
        raise ValueError('Course heading not found')
    # The calendar typically places descriptive paragraphs after the course heading,
    # optionally following an Hours per week section, before Additional Course Information.
    texts = []
    for node in heading.next_elements:
        if getattr(node, 'name', None) in ('h1', 'h2', 'h3'):
            title = node.get_text(' ', strip=True)
            if 'Additional Course Information' in title or ('Course Offerings' in title):
                break
        if getattr(node, 'name', None) == 'p':
            text = node.get_text(' ', strip=True)
            if text and not text.lower().startswith(('hours per week', 'lecture/discussion:', 'lab:')):
                texts.append(text)
        if len(texts) > 8:
            break
    result = '\n\n'.join(dict.fromkeys(texts)).strip()
    if len(result) < 35 or len(result) > 8000:
        raise ValueError('Description extraction did not pass length validation')
    return result


def main():
    courses = json.loads(COURSES.read_text(encoding='utf-8'))
    db = json.loads(OUTPUT.read_text(encoding='utf-8'))
    db.setdefault('courses', {})
    updated = 0
    failed = []
    for c in courses:
        code = c.get('code', '')
        url = c.get('calendarUrl', '')
        if not url.startswith('https://academic-calendar.wlu.ca/course.php?'):
            continue
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'GES-Degree-Explorer-Calendar-Review/1.0'})
            with urllib.request.urlopen(req, timeout=20) as response:
                html = response.read().decode('utf-8', errors='replace')
            description = extract_description(html, code)
            record = db['courses'].setdefault(code, {})
            record.update({'calendarUrl': url, 'calendarYear': db.get('calendarYear', '2026/27'), 'officialDescription': description, 'verifiedOn': datetime.date.today().isoformat()})
            record.setdefault('override', '')
            updated += 1
            print('IMPORTED', code, len(description), 'characters')
        except Exception as exc:
            failed.append((code, str(exc)))
            print('REVIEW NEEDED', code, str(exc))
    if updated:
        OUTPUT.write_text(json.dumps(db, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
    print(f'Imported {updated}; failed {len(failed)}. Review every imported record before public release.')
    if not updated:
        raise SystemExit('No course descriptions imported; no data file was changed')


if __name__ == '__main__':
    main()
