// Cloudflare Pages Function: counts a click on "Buy" or "Not yet", then opens that page.
// Each click becomes one entry in the same KV namespace as the emails (bound as EMAILS):
//   click:buy:2026-12-10T21:33:05Z:k3f9   or   click:notify:...
// Nothing about the person is stored: no IP address, no browser details, no cookie.
// Entries delete themselves after 13 months.

const TARGETS = { buy: "/buy/", notify: "/notify/" };
const BOTS = /bot|crawl|spider|slurp|preview|headless|curl|wget|python|httpclient|monitor/i;
const KEEP_SECONDS = 400 * 24 * 60 * 60;

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const to = url.searchParams.get("to");
  const target = TARGETS[to];
  if (!target) return Response.redirect(new URL("/", request.url), 302);

  const agent = request.headers.get("user-agent") ?? "";
  const prefetch = /prefetch|prerender/i.test(request.headers.get("sec-purpose") ?? request.headers.get("purpose") ?? "");

  if (env.EMAILS && !prefetch && !BOTS.test(agent)) {
    const at = new Date().toISOString().slice(0, 19) + "Z";
    const tag = Math.random().toString(36).slice(2, 6);
    try {
      await env.EMAILS.put(`click:${to}:${at}:${tag}`, JSON.stringify({ to, at }), { expirationTtl: KEEP_SECONDS });
    } catch {
      // Counting must never stop the person from reaching the page.
    }
  }

  return new Response(null, { status: 302, headers: { location: new URL(target, request.url).toString(), "cache-control": "no-store" } });
}
