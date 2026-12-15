# Background-image theme editor: installation

This is a targeted replacement for the existing theme system, not the course planner. It retains Laurier purple `#55008C` and adds background-image controls to `data/site-config.json`.

## Upload to GitHub
Replace these existing files in your repository root:
- `theme.css`
- `theme.js`
- `theme-editor.html`
- `theme-editor.js`

Replace `data/site-config.json` with the included example **only if you have not made other theme edits**. Otherwise copy the `backgroundImage` object from the included file into your existing config and preserve your colours/title.

Upload `contour-background.png` to the repository root, alongside `index.html`. This is a renamed copy of your supplied contour image.

Your `index.html`, `admin.html`, and `theme-editor.html` should load `styles.css` followed by `theme.css`. The student and admin pages should also load `theme.js` (after other scripts is fine). If the old contour `body` CSS is still in a different stylesheet, remove that old duplicate rule to avoid conflicts.

## Edit in the browser
Open `https://branden0walker.github.io/ges-degree-explorer/theme-editor.html` after deployment.
- Enable or disable the background image.
- Change the image filename, size, repeat, position and scrolling.
- Change content-card opacity from 75% to 100%.
- Preview changes live and click **Download site-config.json**.
- Upload the downloaded JSON to `data/site-config.json` through GitHub and commit.

The editor cannot upload a new image or directly commit changes. To use a different image, first upload it to the repository root with a simple filename such as `contour-background.png` or `watershed.jpg`, then select that filename in the editor.

## Data schema
```
"backgroundImage": {
  "enabled": true,
  "file": "contour-background.png",
  "size": "500px auto",
  "position": "center top",
  "repeat": "repeat",
  "attachment": "fixed",
  "cardOpacity": 0.94
}
```

The `background` theme colour remains a fallback behind the image. The header remains purple. On small screens, the image scrolls with the page for better browser compatibility.

## Test
1. The student page shows contour lines behind translucent cards.
2. `admin.html` and `theme-editor.html` use the same background when their `theme.css` and `theme.js` references are present.
3. Disable the image in the editor and verify the fallback colour appears.
4. Change card opacity and verify readability.
5. Download the JSON and verify the new `backgroundImage` object is present.
6. Commit it to GitHub and hard-refresh the public site.

**Note:** This is a local-only public editor, not an authenticated CMS. No student data or passwords should be included in the configuration.
