#!/usr/bin/env python3
"""Index public, approved-for-upload course syllabus PDFs in data/syllabi.json.

Place this script at scripts/update_syllabi.py in the GitHub repository.
The GitHub Action runs: python scripts/update_syllabi.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PDF_DIR = ROOT / "syllabi"
INDEX = ROOT / "data" / "syllabi.json"

PATTERNS = [
    re.compile(r"^(?P<code>[A-Za-z]{2,6}\d{2,4})_(?P<year>20\d{2})(?P<term>[fws])$", re.I),
    re.compile(r"^(?P<code>[A-Za-z]{2,6}\d{2,4})_(?P<term>Fall|Winter|Spring)_(?P<year>20\d{2})$", re.I),
    re.compile(r"^(?P<code>[A-Za-z]{2,6}\d{2,4})_(?P<year>20\d{2})_(?P<term>Fall|Winter|Spring)$", re.I),
]
TERM_MAP = {"f": "Fall", "w": "Winter", "s": "Spring"}


def main():
    if not PDF_DIR.is_dir():
        raise SystemExit("Missing syllabi/ directory in repository root")
    if not INDEX.is_file():
        raise SystemExit("Missing data/syllabi.json in repository root")

    entries = json.loads(INDEX.read_text(encoding="utf-8"))
    if not isinstance(entries, list):
        raise SystemExit("data/syllabi.json must be a JSON array")

    existing_paths = {e.get("file") for e in entries}
    existing_terms = {(e.get("code", "").upper(), e.get("year"), e.get("term", "").lower()) for e in entries}
    added = 0
    skipped = 0

    for pdf in sorted(PDF_DIR.iterdir()):
        if not pdf.is_file() or pdf.suffix.lower() != ".pdf":
            continue
        match = next((m for pattern in PATTERNS if (m := pattern.fullmatch(pdf.stem))), None)
        if not match:
            print(f"SKIP invalid filename: {pdf.name}")
            skipped += 1
            continue

        code = match.group("code").upper()
        year = int(match.group("year"))
        raw_term = match.group("term").lower()
        term = TERM_MAP.get(raw_term, raw_term.capitalize())
        path = f"syllabi/{pdf.name}"
        if path in existing_paths:
            print(f"EXISTS: {pdf.name}")
            continue
        if (code, year, term.lower()) in existing_terms:
            print(f"SKIP duplicate course/year/term (review manually): {pdf.name}")
            skipped += 1
            continue

        entries.append({"code": code, "year": year, "term": term, "file": path, "approved": False})
        existing_paths.add(path)
        existing_terms.add((code, year, term.lower()))
        added += 1
        print(f"ADDED: {pdf.name}")

    if added:
        entries.sort(key=lambda e: (str(e.get("code", "")), -int(e.get("year", 0)), str(e.get("term", ""))))
        INDEX.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Finished: added={added}, skipped={skipped}. New entries have approved=false.")


if __name__ == "__main__":
    main()
