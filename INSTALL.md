# Course descriptions: GitHub Pages upgrade

## What it does
- Adds a **Course Description Editor** at `description-admin.html`.
- Shows imported calendar descriptions in the student's **3. Course Information** panel via `course-description.js`.
- Allows departmental replacement descriptions without changing the imported source field.
- Provides an optional GitHub Actions import process from the exact calendar URLs in your current `data/courses.json`.

## Install (do not replace existing app.js or admin.js)
1. Upload `course-description.js`, `description-admin.html`, `description-admin.js` to the repository root.
2. Upload `data/course-descriptions.json` to `data/` **only if it does not exist**; otherwise preserve the existing file.
3. In `index.html`, before `</body>`, add `<script src="course-description.js" defer></script>` after the existing `app.js` script.
4. In `admin.html`, add `<p><a href="description-admin.html">Review and edit course descriptions</a></p>`.
5. Commit and verify the student inspector and description editor load.

## Import full calendar descriptions for review
1. Upload `scripts/sync_course_descriptions.py` and `.github/workflows/sync-course-descriptions.yml` preserving directories.
2. Open GitHub **Actions > Import calendar descriptions for review > Run workflow**.
3. After completion, open the run's **Artifacts** and download `course-descriptions-for-review`.
4. Review the extracted text carefully against the official calendar. The script uses a generic HTML parser and may occasionally include unrelated text or miss a description. Check reuse/publication permissions for full calendar text before publishing it on your site.
5. Replace `data/course-descriptions.json` with the reviewed file and commit. The workflow intentionally **does not auto-publish** scraped text.
6. Re-run after the calendar changes, and update `calendarYear` and course URLs to the correct year. Do not silently replace historical calendar records used by earlier student cohorts.

## Admin editing
- Open `/description-admin.html` on your GitHub Pages website.
- Select a course. The imported official description is read-only; the editable **Departmental replacement description** is a separate field.
- If an override is present, the student panel displays it with a clear **Departmental course description** label and a link to the authoritative calendar.
- Click **Apply local edit**, then **Download course-descriptions.json**, and commit the downloaded file to `data/course-descriptions.json`.
- Clearing the override restores the imported description.

## Important limitations
- The browser cannot reliably scrape the external academic calendar because cross-origin restrictions may apply. The import runs in GitHub Actions instead.
- The import workflow has `contents: read` only. It produces a reviewable artifact and cannot overwrite your repository.
- Full text reuse may require university authorization; if not authorized, publish departmental summaries and link directly to the official calendar for the complete description.
- The existing short description stored in `courses.json` is preserved for compatibility. The new inspector section is displayed in addition to it; if you want **only one description**, remove the legacy description paragraph from `app.js` after testing.
- If you have customized your current app, use the additive scripts rather than replacing existing files.
