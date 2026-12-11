// Cloudflare Pages Function: a private page with all the numbers in one table.
// Open /api/stats?key=YOUR_STATS_KEY. Set STATS_KEY in the Pages project (Settings, Variables and secrets).
// It reads only the names of the KV entries (it never shows an email address) and counts them.

const SITE_ROWS = [
  ["click:open", "Opened the workbook from the site"],
  ["click:notify", "Tapped \"new workbooks\" email"],
  ["email", "Emails on the list"],
  ["click:buy", "Tapped Buy (old price test)"],
];
const APP_ROWS = [
  ["app:started", "Started (accepted the first screen)"],
  ["app:first-practice", "Saved a first practice"],
  ...Array.from({ length: 11 }, (_, i) => [`app:step-${i + 1}-cleared`, `Cleared step ${i + 1}`]),
  ["app:ladder-done", "Finished the ladder"],
  ["app:plan-made", "Made the booster plan"],
];

function page(title, body, status = 200) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title><link rel="stylesheet" href="/site.css">
<style>table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:right;padding:.45rem .5rem;border-bottom:1px solid var(--line)}th:first-child,td:first-child{text-align:left}thead th{font-size:.85rem;color:var(--muted)}</style>
</head><body><main><div class="wrap stack">${body}</div></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

async function allKeys(kv) {
  const names = [];
  let cursor;
  do {
    const res = await kv.list({ cursor, limit: 1000 });
    for (const k of res.keys) names.push(k.name);
    cursor = res.list_complete ? undefined : res.cursor;
  } while (cursor);
  return names;
}

export async function onRequestGet({ request, env }) {
  if (!env.STATS_KEY) return page("Not set up yet", "<h1>Not set up yet</h1><p>Add a secret called STATS_KEY in the Pages project settings, then deploy again.</p>", 503);
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (key !== env.STATS_KEY) return page("Not found", "<h1>Not found</h1>", 404);
  if (!env.EMAILS) return page("Not connected", "<h1>Not connected</h1><p>The KV namespace is not bound as EMAILS.</p>", 503);

  const names = await allKeys(env.EMAILS);
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const today = new Date().toISOString().slice(0, 10);
  const groups = new Map();
  for (const n of names) {
    const parts = n.split(":");
    const group = parts[0] === "email" ? "email" : `${parts[0]}:${parts[1]}`;
    const at = parts[0] === "email" ? null : Date.parse(`${parts[2]}:${parts[3]}:${parts[4]}`);
    const g = groups.get(group) ?? { total: 0, week: 0, today: 0, dated: parts[0] !== "email" };
    g.total++;
    if (at && now - at < 7 * day) g.week++;
    if (parts[2] && parts[2].startsWith(today)) g.today++;
    groups.set(group, g);
  }

  const started = groups.get("app:started")?.total ?? 0;
  const row = ([id, label], withShare) => {
    const g = groups.get(id) ?? { total: 0, week: 0, today: 0, dated: id !== "email" };
    if (id === "click:buy" && g.total === 0) return "";
    const share = withShare && started > 0 ? `${Math.round((g.total / started) * 100)}%` : "";
    return `<tr><td>${label}</td><td>${g.total}</td><td>${g.dated ? g.week : "-"}</td><td>${g.dated ? g.today : "-"}</td>${withShare ? `<td>${share}</td>` : ""}</tr>`;
  };

  const body = `<h1>Numbers</h1>
<p class="muted">Counted ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Your own tests are included.</p>
<h2>Site</h2>
<table><thead><tr><th></th><th>All</th><th>7 days</th><th>Today</th></tr></thead><tbody>${SITE_ROWS.map((r) => row(r, false)).join("")}</tbody></table>
<h2>Workbook (people who left step counts on)</h2>
<table><thead><tr><th></th><th>All</th><th>7 days</th><th>Today</th><th>of started</th></tr></thead><tbody>${APP_ROWS.map((r) => row(r, true)).join("")}</tbody></table>
<p class="small muted">Visitors to the site and where they came from: Cloudflare Web Analytics.</p>`;
  return page("Numbers", body);
}
