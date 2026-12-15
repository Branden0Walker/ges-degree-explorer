# Course offerings editor: GitHub installation

## What changes
Adds a **Manage course offerings** section to `admin.html`. Administrators can select a course, calendar year, Fall/Winter/Spring, offering status, and delivery mode (in-person/virtual/hybrid/unverified). Records are downloaded as `offerings.json`, not written directly to GitHub. The student course inspector lists all published offerings, including Spring. The eight-semester degree planner remains Fall/Winter only.

## Installation
This update was built against the **Version 2** explorer files. If you have customized `admin.html` or `app.js` (including a theme editor), **do not overwrite those files blindly**. Merge the new offerings section and JavaScript changes with your current version, or preserve your customized files first. The new `offerings-admin.js` is an additive file.

1. Upload `offerings-admin.js` to the repository root.
2. Replace `admin.html` and `app.js` only if they match the Version 2 files. Otherwise merge the additions. The new `admin.html` adds `<script src="offerings-admin.js" defer></script>` near the end.
3. Keep existing `data/offerings.json` intact; do not replace it with an empty file.
4. If you installed the purple theme add-on, keep the `theme.css` and `theme.js` references in your current HTML files when merging.
5. Commit through GitHub and wait for GitHub Pages to deploy.
6. Open `admin.html`, select course and year, choose Fall, Winter or Spring, choose delivery mode and status, and click **Add or update offering**.
7. Click **Download offerings.json** and upload it to `data/offerings.json` in GitHub. The public site will show the new records after redeployment.

## Example
For a **hypothetical** GG333 Fall 2027 in-person offering, the generated record would look like:

```json
{"code":"GG333","year":2027,"term":"Fall","status":"confirmed","deliveryMode":"in-person","source":"LORIS Fall 2027 timetable","verifiedOn":"2027-06-01"}
```

Do not mark an offering confirmed without checking the actual official timetable. For historical records use `historical`, and for unavailable data leave the record absent. An absent record means **unverified**, not **not offered**. Delivery mode can differ between sections; this version records one mode per course/term, so use `hybrid` only if accurate at the course level, otherwise mark mode unverified and clarify in the source note.

## Validation checklist
- Admin page shows term choices Fall, Winter, Spring.
- Admin page shows In-person, Virtual, Hybrid, Not verified.
- Add GG333 Spring 2027 as historical/virtual and download JSON; confirm the entry is present.
- Student inspector for GG333 displays Spring 2027 historical / Virtual after publishing.
- Existing Fall/Winter planner still works.
- Changes in admin do not appear publicly until the JSON is uploaded and deployed.

## Future improvement
To let students **plan Spring courses as well as see Spring offerings**, the eight-term planner would need a 12-term (three terms per year) mode and a revised annual-credit distribution. That is intentionally not included in this update.
