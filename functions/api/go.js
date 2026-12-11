// Cloudflare Pages Function: counts a tap on a button of the site, then opens where it leads.
//   /api/go?to=open    -> the workbook app (set APP_URL in the project settings)  stored as click:open:<time>:<random>
//   /api/go?to=notify  -> the "new workbooks" email form  stored as click:notify:<time>:<random>
// Same KV namespace as the emails (binding EMAILS). Nothing about the person is stored:
// no IP address, no browser details, no cookie. Entries delete themselves after about 13 months.

const BOTS = /bot|crawl|spider|slurp|preview|headless|curl|wget|python|httpclient|monitor/i;
const KEEP_SECONDS = 400 * 24 * 60 * 60;

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const to = url.searchParams.get("to");
  if (to === "open" && !env.APP_URL) {
    return new Response("The workbook's address is not set yet. Add APP_URL in the site's Cloudflare settings.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const targets = { open: env.APP_URL, notify: "/notify/" };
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
