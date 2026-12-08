# Spider Confidence Workbook: sales test site

A small website that presents the workbook with a price and a **Buy** button, then honestly says it is not on sale yet and offers to email people when it is. It measures interest without selling anything.

## What it counts

Cloudflare Web Analytics counts page views per address, but it cannot count button clicks. So each action leads to its own page, and the page views are your numbers:

| Page | What a view means |
| --- | --- |
| `/` | Someone saw the offer |
| `/buy/` | Someone clicked **Buy for €9**, knowing the price. Your best signal. |
| `/notify/` | Someone wants to hear more but did not click Buy |
| `/thanks/` | Someone left their email |

The emails themselves are stored in your own Cloudflare account (Workers KV), one entry per address, with the button that brought them (`buy` or `notify`) and the date.

## Before you upload: three edits

1. In `privacy/index.html`, replace **YOUR NAME** with your name.
2. In `privacy/index.html` and `thanks/index.html`, replace **your-email@example.com** with the address people can write to.
3. To change the price, edit `index.html`: it says **€9** in three places (the two Buy buttons and the big price in the price card).

## Put it online (free)

The email form needs Cloudflare to run a small piece of code (`functions/api/signup.js`). Drag-and-drop uploads in Cloudflare do not run that code, so the site goes through GitHub.

1. **GitHub:** create a new repository, for example `spider-workbook-site`. Private is fine. Upload everything in this folder, including the `functions` folder and the `_headers` file. Drag the contents in, not the folder itself.
2. **Cloudflare, create the site:** Workers & Pages, then Create application, then Pages, then Connect to Git. Pick the repository. Build settings: framework preset **None**, build command **empty**, build output directory **/** (the top of the repository). Save and Deploy. Your free address will look like `spider-workbook-site.pages.dev`.
3. **Web Analytics:** already built in. Every page carries the Cloudflare Web Analytics snippet with this site's token, so leave the Web Analytics site in its manual ("JS snippet") mode. Do not also turn on automatic setup, or each visit is counted twice. To use a different Cloudflare site, replace the token in the `<head>` of each HTML page.
4. **Create the email list:** in the Cloudflare dashboard, open Workers KV (under Storage and databases) and create a namespace called `workbook-signups`.
5. **Connect the list to the site:** in the Pages project, Settings, then Bindings, then Add, then KV namespace. Variable name: **EMAILS** (exactly like that). KV namespace: `workbook-signups`. Save.
6. **Deploy once more** so steps 3 and 5 take effect: in the project's Deployments, open the latest one and choose Retry deployment (or upload any small change to GitHub).
7. **Test it yourself:** open your `.pages.dev` address, click Buy, leave your own email and tick the box. You should land on "You are on the list." Then open Workers KV, `workbook-signups`, and you should see one entry. Delete it so it does not count.

If the form says "The sign-up list is not connected yet", step 5 or 6 is missing.

## Reading the results

- **Web Analytics** (in the Pages project, Metrics): filter or group by **Path** to see views of `/`, `/buy/`, `/notify/` and `/thanks/`.
- **Emails:** the number of entries in `workbook-signups`. Each entry shows whether the person came through Buy or Notify.
- Your own visits count too, so test sparingly.
- Decide your goal **before** you look, so the numbers cannot talk you into it. For example: "If at least 1 in 20 visitors clicks Buy, and at least half of those leave an email, I take the next step." These numbers are only an example; pick ones that make sense for your costs.
- You need visitors you did not invite personally. A small ad budget aimed at fear of spiders, or an honest post in a community about it, gives a cleaner signal than friends.

## Privacy and the rules

- Cloudflare Web Analytics sets no cookies and stores nothing in the browser, so there is no cookie banner.
- The privacy page promises to delete the emails after the launch email, or after 12 months if there is no launch. Set yourself a reminder.
- People can ask for their email to be deleted: find the entry `email:their@address` in Workers KV and delete it.
- This is not legal advice. Before you take real payments, check the EU rules on collecting emails and on how a self-help app for fear may be described (it should not be presented as a treatment).

## Files

| File | What it is |
| --- | --- |
| `index.html` | The offer: pitch, how it works, screenshots, price, questions |
| `buy/`, `notify/` | The honest "not on sale yet" page with the email form |
| `thanks/` | After the email is left |
| `privacy/` | What is kept and why |
| `404.html` | Page not found |
| `site.css` | Styles, same calm colours as the app, light and dark |
| `img/` | Four screenshots of the app. None shows a spider. |
| `functions/api/signup.js` | Receives the form and stores the email in Workers KV |
| `_headers` | Basic security headers |
