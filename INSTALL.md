# Laurier purple theme and appearance editor

This is a **small additive update** for your existing GES Explorer v2 GitHub Pages repository. It does not replace the course planner, academic data, or JavaScript.

## 1. Add five files
Upload to the repository root:
- `theme.css`
- `theme.js`
- `theme-editor.html`
- `theme-editor.js`

Upload `data/site-config.json` inside the existing `data/` folder.

## 2. Update `index.html`
In the `<head>`, directly after `<link rel="stylesheet" href="styles.css">`, add:

```html
<link rel="stylesheet" href="theme.css">
```

Before the closing `</body>`, add:

```html
<script src="theme.js" defer></script>
```

Keep the existing `app.js` script tag intact. The theme script does not replace it.

## 3. Update `admin.html` (optional but recommended)
After its `styles.css` link add:

```html
<link rel="stylesheet" href="theme.css">
```

Before `</body>` add:

```html
<script src="theme.js" defer></script>
```

Add a link anywhere in the administrator instructions:

```html
<p><a href="theme-editor.html">Edit website appearance</a></p>
```

## 4. Preview
After GitHub Pages redeploys, open `/theme-editor.html` at the end of your site's URL. Choose colours, title and subtitle. The initial primary colour is **#55008C**. The editor previews changes immediately, but **does not publish them**.

## 5. Publish changes
Click **Download site-config.json**. In GitHub, open `data/site-config.json`, click Edit, paste the downloaded file's contents, and commit through your usual review process. The student page reads this configuration on each page load.

## Files and roles
- `data/site-config.json`: only file staff normally need to change for colours and site title.
- `theme.css`: CSS mappings to the configuration variables.
- `theme.js`: reads the JSON and applies the colours to the published website.
- `theme-editor.html` and `theme-editor.js`: public, local-only visual editor; cannot commit to GitHub.

## Quality checks
1. On the student site, the header and primary buttons should use purple `#55008C`.
2. The course selector, semester planner and export should work exactly as before.
3. The theme editor should display eight colour inputs and editable title/subtitle.
4. Download a config, upload it to GitHub, and verify that the student site reflects the new palette after redeployment.
5. Test both mobile and desktop, including keyboard focus outlines and colour contrast.
6. If the theme doesn't update, hard refresh and check that `data/site-config.json` is valid JSON and `theme.js` loads.

**Note:** Do not put credentials, student data, private URLs, or unpublished syllabus materials in the public configuration. The editor is intentionally not an authenticated CMS.
