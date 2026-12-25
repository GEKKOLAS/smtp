# 15 — Landing page and GIPHY

Post-MVP. Two frontend-only additions: a public page at `/`, and GIF search in the template editor.

## L1 — Landing page

| | |
|---|---|
| Route | `/`, public, rendered on the server. `frontend/src/app/landing.tsx` with its own `landing.module.css` |
| Signed in | Visitors with the `mth_csrf` cookie go through a session check: valid → `/dashboard` (`/inbox` on phones), stale → landing page. Visitors without it get the page at once |
| Hero | "Your inbox, by design.", an illustrated envelope, **Create a template** → `/register` |
| Demo | Three sample briefs (invitation, launch, newsletter), each with a ready-made design and a **Mobile** width. It calls no AI, and says the content is a sample |
| Tour | Visual editor, brand kit and analytics, as screenshots with sample data (`frontend/public/landing/`) |
| Themes | Its own palette, with a day/night button for the hero and footer. Independent of the app's Mailroom/Nocturne setting, and not remembered |
| Motion | The envelope's entrance and hovers; off with `prefers-reduced-motion` |

**Copy rules.** Only claims the product keeps: no invented customers, figures or prices.

**Not included:** privacy policy and terms. Google's OAuth verification needs both, linked from
this page (12 §P7.3).

## G1 — GIFs from GIPHY

**Add a GIF** in the editor's Images panel opens a search dialog: trending first, then results as
you type. Picking one shows its description (editable, becomes the `alt` text) and file size.

| Where | What happens |
|---|---|
| Visual tab | The GIF goes after the selected block, or in a new section at the end |
| MJML, HTML and Preview tabs | It goes at the end of the body |

### Rules from GIPHY, and what they mean here

From the [API docs](https://developers.giphy.com/docs/api/), read 2026-12-18:

| Rule | Consequence |
|---|---|
| Call the API from the client; don't proxy calls or media | The browser calls `api.giphy.com`. No backend endpoint. The key is public by design |
| Don't cache responses or store copies of the media | A GIF is never an asset and never reaches our bucket. Results leave memory when the dialog closes |
| Don't modify media URLs or strip their query | The URL is saved as it came. `TemplateRendererTests` guards it through MJML, sanitizing and inlining |
| Don't reorder, filter or mix results with other sources | A plain grid in GIPHY's order, separate from the asset library |
| Show "Powered By GIPHY" where the API is used | Official marks in the dialog (`frontend/public/giphy/`) |
| Report views and clicks | Sent with a random id kept in `localStorage`, with nothing about the user |

### Choices

- **Rating G only.** These emails go to clients and recruiters.
- **The `downsized` rendition** (at most 2 MB) goes in the email, at most 480 px wide.
- **Some Outlook versions for Windows show only the first frame.** The dialog says so.
- **Configuration:** `NEXT_PUBLIC_GIPHY_API_KEY`, read at build time (`frontend/.env.example`).
  Without it the button is hidden; in development it explains the setup.

### Risks

| Risk | Mitigation |
|---|---|
| New keys are beta: 100 calls an hour for the whole app | Typing is debounced and the limit has its own message. Ask GIPHY for a production key before launch; they review the app and discuss price |
| **Open:** the docs say nothing about GIFs in emails, and the Terms of Service couldn't be read automatically | Read the terms, or ask when requesting the production key, before using it commercially |
| GIPHY removes a GIF, and emails already sent lose it | Inherent to linking. The `alt` text stays |
| Recipients' mail clients load the image from GIPHY | Inherent to linking; belongs in the privacy policy |
