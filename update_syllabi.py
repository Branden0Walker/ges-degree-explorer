#!/usr/bin/env python3
"""Index syllabus PDFs into data/syllabi.json.

Preferred filenames: GG333-F26.pdf, GG369-W25.pdf, GESC450-S26.pdf
F=Fall, W=Winter, S=Spring; YY=2000+YY.
Legacy underscore formats remain supported for existing files.
Place this file at scripts/update_syllabi.py for GitHub Actions, or at the
repository root for local use. New records are NEVER auto-approved.
"""

import json
import re
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT = SCRIPT_DIR.parent if SCRIPT_DIR.name == "scripts" else SCRIPT_DIR
PDF_DIR = ROOT / "syllabi"
JSON_FILE = ROOT / "data" / "syllabi.json"

PATTERNS = [
    # New preferred convention: GG333-F26.pdf
    re.compile(r"^(?P<code>[A-Za-z]{2,6}\d{2,4})-(?P<term>[FWS])(?P<yy>\d{2})$", re.I),
    # Previously used conventions, retained so older PDFs are not lost
    re.compile(r"^(?P<code>[A-Za-z]{2,6}\d{2,4})_(?P<year>20\d{2})(?P<term>[FWS])$", re.I),
    re.compile(r"^(?P<code>[A-Za-z]{2,6}\d{2,4})_(?P<term>Fall|Winter|Spring)_(?P<year>20\d{2})$", re.I),
    re.compile(r"^(?P<code>[A-Za-z]{2,6}\d{2,4})_(?P<year>20\d{2})_(?P<term>Fall|Winter|Spring)$", re.I),
]
TERMS = {"f": "Fall", "w": "Winter", "s": "Spring"}


def parse_filename(pdf):
    for pattern in PATTERNS:
        match = pattern.fullmatch(pdf.stem)
        if match:
            values = match.groupdict()
            year = 2000 + int(values["yy"]) if values.get("yy") else int(values["year"])
            term_code = values["term"].lower()
            term = TERMS.get(term_code, term_code.capitalize())
            return values["code"].upper(), year, term
    return None


def main():
    if not PDF_DIR.is_dir() or not JSON_FILE.is_file():
        raise SystemExit("Missing syllabi/ or data/syllabi.json in the repository root.")

    original_text = JSON_FILE.read_text(encoding="utf-8")
    entries = json.loads(original_text)
    if not isinstance(entries, list):
        raise SystemExit("data/syllabi.json must contain a JSON array.")

    existing_paths = {e.get("file") for e in entries}
    existing_terms = {
        (str(e.get("code", "")).upper(), int(e.get("year", 0)), str(e.get("term", "")).lower())
        for e in entries
    }
    added = []
    skipped = []

    for pdf in sorted(PDF_DIR.iterdir()):
        if not pdf.is_file() or pdf.suffix.lower() != ".pdf":
            continue
        parsed = parse_filename(pdf)
        if parsed is None:
            skipped.append(f"{pdf.name} (unrecognized filename)")
            continue
        code, year, term = parsed
        file_path = "syllabi/" + pdf.name
        if file_path in existing_paths:
            continue
        term_key = (code, year, term.lower())
        if term_key in existing_terms:
            skipped.append(f"{pdf.name} (another PDF is indexed for {code} {term} {year})")
            continue

        entries.append({
            "code": code,
            "year": year,
            "term": term,
            "file": file_path,
            "approved": False,
        })
        existing_paths.add(file_path)
        existing_terms.add(term_key)
        added.append(pdf.name)

    if added:
        entries.sort(key=lambda e: (str(e.get("code", "")), -int(e.get("year", 0)), str(e.get("term", ""))))
        backup = JSON_FILE.with_suffix(".json.bak")
        backup.write_text(original_text, encoding="utf-8")
        JSON_FILE.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"Added: {len(added)}")
    for name in added:
        print(" +", name)
    print(f"Skipped: {len(skipped)}")
    for name in skipped:
        print(" !", name)
    print("New entries have approved=false; review PDFs before approving public display.")


if __name__ == "__main__":
    main()
