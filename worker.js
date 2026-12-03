// Cloudflare Worker: keeps your Anthropic key off the public site.
// Deploy: dash.cloudflare.com > Workers > Create > paste this > Settings > Variables > add secret ANTHROPIC_KEY
// Set ALLOWED to your GitHub Pages origin, e.g. https://yourname.github.io
const ALLOWED = "https://nidhisharma2007.github.io";
export default {
  async fetch(req, env) {
    const cors = {
      "access-control-allow-origin": ALLOWED,
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "POST, OPTIONS",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || req.headers.get("origin") !== ALLOWED)
      return new Response("Forbidden", { status: 403, headers: cors });
    const body = await req.json();
    body.max_tokens = Math.min(body.max_tokens || 1000, 3000); // cap cost
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });
    return new Response(r.body, { status: r.status, headers: { ...cors, "content-type": "application/json" } });
  },
};
