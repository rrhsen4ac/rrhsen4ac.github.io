# rrhsen4ac.github.io

Website for the Round Rock High School chapter of Enrichment For A Cause (En4AC).
Live at https://rrhs.en4ac.org. It is plain HTML and CSS, so you can edit it on GitHub with the pencil icon. Changes go live in a minute or two.

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `projects.html` | Progress: partner tracker, timeline, past network projects |
| `partners.html` | For Nonprofits |
| `join.html` | Join the Club |
| `blog.html` | Updates |
| `404.html` | "Page not found" page |

## Common updates

### Move a partner to a new stage
Stages: 1 Contacted, 2 Interested, 3 Discovery call, 4 Planning, 5 Building, 6 Delivered.

1. In `projects.html`, find the partner's row (each one starts with a comment like `<!-- MoonShine Wildlife Rehabilitation -->`).
2. In the `stage-bar`, segments before the current stage get `class="on"`, the current stage gets `class="now"`, and later ones have no class.
3. Update the `stage-name` text, the aria-label (`Stage 3 of 6: Discovery call`) and the "Next step" cell.
4. Status label: stages 2–3 use `status status-talks` "In talks"; 4–5 use `status status-active` "Active"; 6 uses `status status-done` "Delivered".
5. Make the same change in the "Where things stand" list in `index.html`.
6. Update the Totals box and the "Last updated" date at the top of `projects.html`.

### Add a timeline entry
In `projects.html`, copy an `<li>` inside `<ol class="timeline">`. Finished items have no class; upcoming ones use `class="upcoming"`. Labels: `status-done` Done, `status-talks` In progress, `status-planned` Planned.

### Post an update
In `blog.html`, copy one `<article class="blog-entry">` block, paste it at the top of the feed, give it a new `id`, and edit the date and text. Link to it with `blog.html#your-id`.

### Partner logos
Logos live in `assets/partners/`. Logos are hidden on `partners.html` until each organization gives written permission. To show one, add a `<div class="partner-logo"><img src="assets/partners/FILE" alt="NAME logo" /></div>` as the first thing inside that partner's card.

### Organization metadata
The Organization JSON-LD in the `<head>` of `index.html` describes RRHS En4AC for search engines. Keep its name, website, logo, email, and social links up to date when those details change.

### Project screenshots
Project screenshots live in `assets/projects/`. The MoonShine "before" screenshot is used in both `projects.html` and `blog.html`; if you replace it, keep the same filename or update both image references and their descriptive alt text.

## Before publishing
- Check the page on a phone.
- If you add a new page, add it to `sitemap.xml` and to the nav and footer on every page.
