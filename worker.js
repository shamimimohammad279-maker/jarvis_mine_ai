// Cloudflare Worker برای جارویس
// متغیرهای محیطی لازم: IRANROUTER_KEY (کلید API) و اختیاری UPSTREAM
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);
    if (request.method === "GET") {
      return new Response("Jarvis proxy is running", { headers: CORS });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: CORS });
    }
    const upstream = (env.UPSTREAM || "https://iranrouter.net/api/v1").replace(/\/+$/, "");
    const target = upstream + "/chat/completions";
    const body = await request.text();
    const res = await fetch(target, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + env.IRANROUTER_KEY,
      },
      body,
    });
    const headers = new Headers(CORS);
    headers.set("Content-Type", res.headers.get("content-type") || "application/json");
    return new Response(res.body, { status: res.status, headers });
  },
};
