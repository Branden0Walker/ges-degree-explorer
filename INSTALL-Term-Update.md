# GES Degree Explorer: term-aware planning

## Install directly on GitHub.com

1. Back up `data/offerings.json` before changing it.
2. In your repository root, use **Add file > Upload files** to upload `term-rules.js`, `course-term-editor.html`, and `course-term-editor.js`. Commit.
3. In `data/`, replace `offerings.json` with the supplied file (GitHub pencil editor, paste contents, commit). **If your current file has changed since the version you pasted into chat, merge those newer records before replacing it.**
4. Edit `index.html`. Add `<script src="term-rules.js" defer></script>` **after** `<script src="app.js" defer></script>`. Keep all existing scripts.
5. Optionally add `<a href="course-term-editor.html">Manage course term restrictions</a>` in `admin.html`. The editor opens at `/course-term-editor.html` and downloads an updated `offerings.json` to publish via GitHub.
6. Commit and hard-refresh the deployed explorer.

## Test

- GG333: Fall permitted, Winter blocked with message.
- GG282: Winter permitted, Fall blocked.
- GESC398: Fall and Winter permitted.
- GG101: both permitted; online designation also allows Spring in a future Spring planner.
- Generate example: no courses in disallowed terms. Check prerequisites and audit.
- Courses absent from `termPatterns` are provisional, not blocked.

## Scope and caveats

- Uses 2026-27 spreadsheet as a recurring **planning pattern**, not proof of future timetable availability.
- Online courses are treated as any term by department request, regardless of actual section timing.
- Eight-semester planner remains Fall/Winter only, starting Fall 2026.
- Existing historical records preserved, including GG281 Fall 2027 (possibly inconsistent with the spreadsheet's Fall 2026 listing). Review in the editor/timetable.
- `term-rules.js` is an additive integration based on the `app.js` pasted in chat. If you later replace `app.js` or use a different planner, recheck integration.
- If your existing availability-rules.js enforces inactive status, it is consulted when it exposes `GESAvailability.check`. Otherwise explicit `not_offered` records are enforced. Review inactive-course integration before production.
- The term editor changes term patterns only; existing administration tools remain available for other course fields.
