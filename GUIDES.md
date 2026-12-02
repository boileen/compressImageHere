# Guides publishing

`content/guides.json` holds the 100 imported editorial briefs. The first 12 are
enabled for the initial site; the other 88 have `status: "draft"` and are not
included in the generated blog. The source Word documents are unchanged.

The initial articles are short imported drafts, not a substitute for editorial
review. Review their accuracy, copy, links and relevance before public launch.
Set an article's `status` to `published` only when it is ready. Running
`python scripts/import-guides.py` again overwrites editorial edits in the JSON.

Run `npm run build` to produce static HTML in `dist/blog/`. The dev server
serves the most recently built guide pages; rebuild after changing content.
For production, set the confirmed root origin (no path) before building:

```powershell
$env:SITE_URL = 'https://your-domain.example'
npm run build
```

When `SITE_URL` is unset, canonical URLs, structured data and the sitemap are
not generated. The generated guide URLs currently assume deployment at the
domain root. Review `.htaccess` behavior and direct article URLs on cPanel.
