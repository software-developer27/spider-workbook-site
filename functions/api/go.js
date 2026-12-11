Go
 · JS
// Cloudflare Pages Function: counts a tap on a button of the site, then opens where it leads.
//   /api/go?to=open    -> the workbook app (APP_ADDRESS below)  stored as click:open:<time>:<random>
//   /api/go?to=notify  -> the "new workbooks" email form  stored as click:notify:<time>:<random>
// Same KV namespace as the emails (binding EMAILS). Nothing about the person is stored:
// no IP address, no browser details, no cookie. Entries delete themselves after about 13 months.
 
// The workbook app. A variable APP_URL in the site's Cloudflare settings overrides this, if ever needed.
const APP_ADDRESS = "https://spider-confidence-app.paulatims.workers.dev/";
const BOTS = /bot|crawl|spider|slurp|preview|headless|curl|wget|python|httpclient|monitor/i;
const KEEP_SECONDS = 400 * 24 * 60 * 60;
 
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const to = url.searchParams.get("to");
  const targets = { open: env.APP_URL || APP_ADDRESS, notify: "/notify/" };
  const target = targets[to];
  if (!target) return Response.redirect(new URL("/", request.url), 302);
 
  const agent = request.headers.get("user-agent") ?? "";
  const prefetch = /prefetch|prerender/i.test(request.headers.get("sec-purpose") ?? request.headers.get("purpose") ?? "");
 
  if (env.EMAILS && !prefetch && !BOTS.test(agent)) {
    const at = new Date().toISOString().slice(0, 19) + "Z";
    const tag = Math.random().toString(36).slice(2, 6);
    try {
      await env.EMAILS.put(`click:${to}:${at}:${tag}`, "1", { expirationTtl: KEEP_SECONDS });
    } catch {
      // Counting must never stop the person from reaching the page.
    }
  }
 
  return new Response(null, { status: 302, headers: { location: new URL(target, request.url).toString(), "cache-control": "no-store" } });
}
 
