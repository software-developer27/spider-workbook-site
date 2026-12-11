# Spider Confidence Workbook: the public site

The public page for the free workbook. It explains the workbook, opens the app, offers one email when a new workbook is out, and gives you all the numbers on one private page.

- **SITE** (this folder, repo `spider-workbook-site`, address `spider-confidence.pages.dev`): explains, counts taps, keeps emails.
- **APP** (repo `spider-confidence-app`, address `spider-confidence-app.paulatim.workers.dev`): the workbook itself. Built and deployed separately; see its own README.

## What it counts

| Where | What is counted | How |
| --- | --- | --- |
| Site visitors and where they came from | page views, referrers, countries | Cloudflare Web Analytics (no cookies) |
| **Open the workbook** taps | `click:open:<time>:<random>` | `functions/api/go.js`, then it opens the app |
| "Get one email when a new one is out" taps | `click:notify:<time>:<random>` | `functions/api/go.js`, then `/notify/` |
| Emails left | `email:<address>` | `functions/api/signup.js` |
| How far people get in the workbook | `app:<step>:<time>:<random>` | sent by the app (see the app's README) |

All of it is kept in one KV namespace, `workbook-signups`. Tap and step counts store nothing about the person and delete themselves after about 13 months.

## The short link to share

`https://spider-confidence.pages.dev/open` opens the workbook directly and is counted like the Open button (file `_redirects`). Share this one instead of the app's own long address.

## Search engines and link previews

- `index.html` has a search title and description, a canonical address, share-preview tags and a short structured description (free web app).
- `img/share.png` is the picture shown when the link is shared (1200 x 630, no spider).
- `robots.txt` lets search engines read the site but not the counters under `/api/`; `sitemap.xml` lists the home page.
- A new site is not found by Google until it is submitted: add `https://spider-confidence.pages.dev/` as a **URL prefix** property in Google Search Console, verify it with the HTML file Google offers (upload it to this repo), submit `sitemap.xml`, and request indexing of the home page. Bing Webmaster Tools can import it from Search Console.

## The stats page

Open `https://spider-confidence.pages.dev/api/stats?key=YOUR_KEY` and bookmark it. It shows one table for the site and one for the workbook: all time, the last 7 days and today, plus how many of the people who started reached each step. It reads only the names of the KV entries and never shows an email address.

To set it up: in the Pages project, **Settings**, **Variables and secrets**, add a secret named `STATS_KEY` with a long random value (for example 20 letters and numbers), then retry the latest deployment. Without the right key the page says "Not found".

## Before you upload

1. In `privacy/index.html`, replace **YOUR NAME** with your name.
2. The app's address is written in `functions/api/go.js` (`APP_ADDRESS`). If the app ever moves, change that line, or add a variable `APP_URL` in the site's settings and retry the deployment.

## Put it online (free)

The forms and counters need Cloudflare to run the small files in `functions/`. Drag-and-drop uploads do not run them, so the site goes through GitHub.

1. **GitHub:** upload everything in this folder to the repository, including `functions/` and `_headers`. Drag the contents in, not the folder itself.
2. **Cloudflare:** Workers & Pages, Create application, Pages, Connect to Git, pick the repository. Framework preset **None**, build command **empty**, output directory **/**.
3. **Web Analytics:** every page already carries the snippet with this site's token. Leave the Web Analytics site in manual ("JS snippet") mode.
4. **KV:** create the namespace `workbook-signups` (Workers KV) if it does not exist yet. In the Pages project, Settings, Bindings, add a KV namespace binding named **EMAILS** pointing to it.
5. **Stats key:** add the `STATS_KEY` secret (see above).
6. **Deploy once more** so the settings take effect: Deployments, latest, Retry deployment.
7. **Test:** tap **Open the workbook** once, leave your own email once, then open the stats page. Delete your test entries in KV Pairs before you share the link anywhere.

## Reading the results

- **Visitors:** Web Analytics, page views of `/`, and **Referers** for where they came from.
- **Everything else:** the stats page.
- The workbook table counts only people who left step counts on, so real use is a little higher.
- Decide what you want to see **before** you look, for example: "If 50 people start in the first month and 10 clear step 5 (the first real spider), the workbook is worth improving."

## Privacy and the rules

- Cloudflare Web Analytics sets no cookies and stores nothing in the browser, so there is no cookie banner.
- The privacy page promises to delete emails after the one email is sent, or after 12 months. Set yourself a reminder.
- People can ask for their email to be deleted: find `email:their@address` in KV Pairs and delete it.
- This is not legal advice.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page: what it is, how it works, screenshots, free to use, questions |
| `notify/` | The form for one email when a new workbook is out |
| `thanks/` | After the email is left |
| `privacy/` | What is kept and why |
| `404.html` | Page not found |
| `site.css` | Styles, same calm colours as the app, light and dark |
| `img/` | Four screenshots of the app and `share.png`, the link preview. None shows a spider. |
| `functions/api/go.js` | Counts a tap on Open or the email link, then opens it |
| `functions/api/signup.js` | Receives the form and stores the email |
| `functions/api/stats.js` | The private stats page |
| `_headers` | Basic security headers |
| `_redirects` | The short link `/open`: counts the tap, then opens the app |
| `robots.txt`, `sitemap.xml` | What search engines may read, and the page list for them |
