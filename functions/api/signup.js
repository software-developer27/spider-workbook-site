// Cloudflare Pages Function: receives the "Tell me when it is ready" form and keeps the email
// in your own Cloudflare KV namespace (bound as EMAILS). Nothing is sent to any other service.
// One entry per email address, so the number of entries is the number of people who signed up.

const MAX_LEN = 254;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SOURCES = ["notify", "buy"];

function page(title, text, status = 400) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title><link rel="stylesheet" href="/site.css"></head><body>
<header class="site"><div class="wrap"><a href="/">Spider Confidence Workbook</a></div></header>
<main><div class="wrap stack"><h1>${title}</h1><p>${text}</p>
<p><a class="textlink" href="/notify/">Back to the form</a></p></div></main></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

export async function onRequestPost({ request, env }) {
  let form;
  try { form = await request.formData(); } catch { return page("Something went wrong", "The form could not be read. Please try again."); }

  // A hidden field that people never see; simple bots fill it in. Pretend it worked.
  if (String(form.get("website") ?? "").trim() !== "") return Response.redirect(new URL("/thanks/", request.url), 303);

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const consent = form.get("consent") === "yes";
  const source = SOURCES.includes(String(form.get("source"))) ? String(form.get("source")) : "unknown";

  if (!email || email.length > MAX_LEN || !EMAIL.test(email)) return page("Please check your email", "That does not look like an email address. Please go back and try again.");
  if (!consent) return page("One more tick", "Please tick the box to say we may send you the one email. Then try again.");
  if (!env.EMAILS) return page("Not set up yet", "The sign-up list is not connected yet. Please try again later.", 503);

  const key = `email:${email}`;
  const existing = await env.EMAILS.get(key);
  if (!existing) {
    await env.EMAILS.put(key, JSON.stringify({ email, source, consent: true, at: new Date().toISOString() }));
  }
  return Response.redirect(new URL("/thanks/", request.url), 303);
}

// Opening /api/signup in a browser just leads to the form.
export async function onRequestGet({ request }) {
  return Response.redirect(new URL("/notify/", request.url), 302);
}
