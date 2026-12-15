# Geography & Environmental Studies Explorer: Administrator handbook

## Deployment to GitHub Pages
1. Create a GitHub repository, e.g. `ges-degree-explorer`.
2. Upload the **contents** of this folder to the repository root, preserving `data/` and `syllabi/`.
3. In repository **Settings > Pages**, choose **Deploy from a branch**, `main`, `/ (root)` and save. Wait for the GitHub Pages URL to appear.
4. Open the site and test the program selector, calendar links, add/remove courses, prerequisites, export, and mobile layout.
5. Do not open `index.html` via `file://`: browsers restrict JSON loading. For local preview, run `python3 -m http.server 8000` in the repository folder and visit `http://localhost:8000`.
6. For a university domain or official branding, obtain university communications/IT approval first. This package is explicitly labelled a prototype.

## File inventory
- `index.html`: page structure.
- `styles.css`: layout, colours, accessibility and mobile styling.
- `app.js`: interface, validation, course selection and export.
- `data/courses.json`: course catalogue and official calendar links, prerequisites, exclusions.
- `data/programs.json`: program selection and example required cores; **not a degree-audit rules engine**.
- `data/pathways.json`: staff-recommended interest-based course lists.
- `data/offerings.json`: actual term availability records.
- `data/syllabi.json`: approved public historical syllabus links.
- `syllabi/`: approved PDF syllabi.

## Updating courses
Edit `data/courses.json` in GitHub (pencil icon), or in a text editor and commit. Every entry needs a unique `code`, accurate `title`, numeric `credits`, and an **exact verified** `calendarUrl`. Do not guess course IDs. Use the official calendar's direct course page. For an unverified link, leave `calendarUrl` empty. `description` may be a short department-authored summary; the authoritative description is linked from the calendar.

Prerequisite status is `unreviewed` until an administrator has inspected the relevant **2026/27** course page. Use `prerequisiteStatus: "verified"` only after verifying the entire rule, including alternatives, corequisites and restrictions. Simple rule example: `"prerequisites":{"all":["GESC251","GESC254"]}`. Alternative: `{"any":["ES110",{"all":["ES101"],"any":["ES102","UU101"]}]}`. Set `{"all":[]}` only when the calendar explicitly lists no prerequisite. **The prototype evaluator checks course sequence only; it does not implement grades, permissions, credits-in-progress, equivalencies, or corequisites.** Record exclusions in `exclusions`, but note that they are not yet automatically audited.

## Term availability
Open LORIS > Browse Classes, choose the exact academic term, and confirm course and campus. Only then add a record to `data/offerings.json` under `records`:

`{"code":"GG333","year":2027,"term":"Fall","status":"confirmed","source":"LORIS Browse Classes","verifiedOn":"2027-06-01"}`

Here `year` is the calendar year in which the term occurs, not the academic year start. Allowed statuses: `confirmed`, `historical`, `not_offered`. **Do not use `not_offered` merely because no result was found:** it requires explicit authoritative confirmation. No record means `unknown`. Recheck schedules after timetable changes. The package deliberately ships with **zero fabricated offering records**.

## Historical syllabi
1. Ask the instructor/department for a previous-year syllabus PDF and permission for public distribution.
2. Remove student names, emails, private links, personal phone numbers, sensitive data and third-party material not cleared for redistribution.
3. Name the file `GG333_Fall_2025.pdf` and place it in `syllabi/`.
4. Add to `data/syllabi.json`:

`{"code":"GG333","year":2025,"term":"Fall","file":"syllabi/GG333_Fall_2025.pdf","approved":true}`

5. Check the PDF opens from the public site. Clearly label the document historical; it does not promise future assessments or delivery. No actual PDFs are included in this package.

## Pathways and programs
`data/pathways.json` contains **suggested** thematic course lists, not formal transcript specializations. `data/programs.json` provides verified program calendar links and **selected core examples**. Staff must not present these as complete graduation requirements. Full auditing needs a separate machine-readable rules model covering electives by category, upper-year credit minima, GPA, residence, substitutions, exclusions, minors/options, and entry-year calendars.

## Annual review and approvals
- **Before Fall registration:** academic coordinator verifies calendar year, prerequisites, programs, electives, and links; scheduling administrator verifies LORIS offerings.
- **Each timetable publication/change:** scheduling administrator refreshes offerings.
- **Annually:** faculty approve example syllabi and thematic pathways.
- **Before public release:** designated academic reviewer approves GitHub pull request or branch changes.
- Keep a change log in GitHub commits. Protect `main`, require at least one reviewer, and give edit access only to authorized staff.
- Public GitHub repositories expose their data and documents. Do not include student records or unpublished instructor materials.

## Acceptance tests before release
- Open each official course link; confirm code and calendar year.
- Add GG369 without GESC251 and GESC254 in earlier terms: prerequisite conflict should appear.
- Add both prerequisites in earlier terms: conflict should clear.
- Add GG333 without GESC251: conflict should appear.
- Add GG381 without GG281: conflict should appear.
- Unreviewed courses must say **unreviewed**, not 'no prerequisites'.
- All term offerings must read **unverified** until data is entered.
- Course cannot be added twice; credit total updates after removal; JSON export works.
- Test at 320px width and keyboard navigation.
- Validate JSON syntax after every edit; invalid JSON prevents the site from loading.

## Data governance and next development
This is a public, client-side static website. It does **not** save plans to a server, authenticate students, synchronize with SharePoint, or provide official academic eligibility. Students may export plans manually. For an in-house Microsoft Lists workflow, export approved Lists data into these JSON schemas using a controlled publishing script/Power Automate flow and publish via a reviewed GitHub commit. Do not expose SharePoint credentials or API tokens in browser JavaScript.

## Source pages
- https://academic-calendar.wlu.ca/department.php?cal=1&d=3243&s=1170&y=93
- https://academic-calendar.wlu.ca/program.php?cal=1&d=3242&p=7507&s=1170&y=93
- https://students.wlu.ca/programs/science/geography-and-environmental-studies/programs-and-courses/index.html#undergraduate

**Status:** deployable advisory prototype, not a certified degree-audit or complete course database.

## Version 2 additions

### Suggested four-year plans
Students choose a degree and interest pathway, then click **Generate four-year example**. The generator places selected named required courses and recommended pathway courses into eight semester boxes, respecting the verified prerequisite rules in the local dataset where possible. Remaining capacity is displayed as **unassigned elective spaces**, not invented courses. It does not know live term schedules, course exclusions, or all prerequisites, so every suggested semester must be checked by an academic advisor.

### Requirements overview
`data/programs.json` now includes `requiredCourses` and `requirementGroups`. The student interface shows required-course coverage and **potential** matches for restricted-elective groups. These groups may overlap and are not automatically allocated. Do not present the counts as an official degree audit. Full program requirements, category exclusivity, upper-year thresholds, GPA and minor/option rules require a formal rules engine and independent review.

### Course descriptions
`data/courses.json` contains short summaries for a small set of individually checked course entries. These are paraphrases, not reproduced calendar text. All other course descriptions remain pending and should be reviewed and summarized by staff. The course inspector always links to the official calendar page when its URL is verified.

### Browser-based staff editor
Open `admin.html` from the deployed website. Select a course, edit fields, click **Apply changes locally**, then **Download courses.json**. Upload the downloaded file to `data/courses.json` on GitHub through a pull request. The editor **does not write to GitHub**, does not provide authentication, and cannot safely edit complex prerequisite expressions. All changes require academic approval before publication. For non-course datasets use a JSON-aware editor or a GitHub web edit.

### Critical review items
- The five program summaries are a starting transcription of the 2026/27 calendar, not complete executable degree rules. In particular, group credits, electives outside the major, level limits, and overlapping requirements require manual validation.
- The BSc Environmental Science supporting BI/CH/ENVX course titles and direct links remain incomplete; do not use its generated pathway for advising without completing those records.
- Historical syllabus PDFs and actual term offerings remain unpopulated.
- For new academic years, create a new version of the datasets and program requirements rather than silently overwriting an earlier cohort's calendar.


## Course contact hours and offerings (integrated update)
In `admin.html`, select a course and enter its **lecture/discussion, lab and optional tutorial/seminar hours per week**. Blank means not specified; 0 means explicitly no hours. Mark verified only after checking the official calendar, then click **Apply changes locally** and **Download courses.json**. Replace `data/courses.json` in GitHub through review. The student course inspector displays the hours.

Initially verified from the 2026/27 calendar: GG333 (1 lecture, 3 lab), GG369 (2 lecture, 2 lab), GESC254 (3 lecture, 2 lab). All other records remain unverified; do not infer missing hours as zero.

The same admin page has a separate **Manage course offerings** section. Choose course, year, Fall/Winter/Spring, delivery mode and status; click **Add or update offering** and **Download offerings.json**. Replace `data/offerings.json` in GitHub. Spring offerings appear in course information, but the four-year planner still models Fall and Winter only.

The Laurier purple theme (`#55008C`) is included. Edit appearance via `theme-editor.html` and publish `data/site-config.json`. This is a local editor, not a protected CMS.
