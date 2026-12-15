# Laurier GES: Single-course-database calendar import

## Purpose
Keep `data/courses.json` as the **single source** for course descriptions and prerequisite information. This is a targeted, additive GitHub update. It does not replace the planner, syllabus index, term offerings, background theme, or existing administrator pages.

## Step 1: Upload four files
Upload these paths exactly, preserving folders:
- `scripts/import_calendar.py`
- `.github/workflows/import-calendar.yml`
- `calendar-review.html`
- `calendar-review.js`
- `course-display.js`

## Step 2: Connect the student course inspector
In `index.html`, add `<script src="course-display.js" defer></script>` after `app.js` and before `</body>`.

**Remove** `<script src="course-description.js" defer></script>` after confirming the new unified display works. Otherwise two description systems may display duplicate text. Keep your `theme.js`, `fourth-year.js`, and other scripts.

In `admin.html`, add a link: `<a href="calendar-review.html">Review imported academic-calendar information</a>`.

## Step 3: Run GitHub Actions
1. Commit the new files to `main`.
2. Open **Actions** > **Prepare Laurier calendar updates** > **Run workflow** > `main`.
3. Open the completed run. Download the **calendar-proposals** artifact ZIP.
4. Extract `calendar-proposals.json` from that ZIP.

The workflow uses the official `calendarUrl` already stored for each course in `data/courses.json`. It produces proposals only; it never changes your live course database. Failed extractions are listed in the proposal file under `errors`.

## Step 4: Review and publish
1. Open `/calendar-review.html` on your GitHub Pages website.
2. Choose `calendar-proposals.json` from your computer.
3. Search GG282 or GG333 and compare the proposed description, prerequisites and hours with the linked calendar entry.
4. Tick the fields you have verified. The prerequisite wording checkbox **does not change structured prerequisite eligibility rules**; it stores the official wording for manual interpretation.
5. Click **Download reviewed courses.json**.
6. In GitHub, replace `data/courses.json` with this reviewed file, preferably through a pull request.
7. After deployment, inspect GG282 and confirm its description appears in section 3.

## Data behaviour
- `officialDescription`: approved imported description.
- `description`: optional departmental replacement. If populated, it takes precedence in the student view.
- `prerequisiteText`: calendar wording, preserved for academic review.
- `prerequisites`: structured rule used by the planner; **not automatically overwritten** by the importer.
- `contactHours`: proposed values only marked `verified:false` until a staff member verifies them.

## Accuracy and permissions
The HTML importer is a first-pass extractor. Calendar layouts and course restrictions vary. It may fail or capture extra material. Do not bulk-approve unreviewed descriptions or automatically convert prerequisite wording to an AND-list. Confirm the current calendar year and that you have university permission to republish full descriptions. Otherwise use department-authored summaries and link to the official calendar.

## Troubleshooting
- Workflow missing: check `.github/workflows/import-calendar.yml` is on `main` and Actions is enabled.
- No artifact: inspect the Action log for network or parser errors.
- Blank GG282: confirm the reviewed `courses.json` has `officialDescription` for GG282 and that `course-display.js` loads.
- Duplicate descriptions: remove the old `course-description.js` script tag from `index.html`.
- Changes lost: download from the latest published `courses.json`, and don't replace it with an older file while other staff are editing.
