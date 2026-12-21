const OWNER_HASH = "24e47bbe5e6d3c5b4a67a7b6ce3354433d406cb22b158072ed97bb082f0505f7";
const ONE_TIME_HASHES = [
  "b8fea09604849dc681ef6b1291983ace5532a4763b16d65861f4257f9e9ebd27",
  "28c7af814412d27ec1b47ce7680c6bd26bf61605d11270d0d4cb0c9321965a4e",
  "656244836253aa76f0be2135b4d9b87da986f6b7af32ab22af85fb7ca8520fa3",
  "04d0ec7a973bbbe2bde439218513ad6e71014109de79f121b2a4c34e29c12a9f",
  "c0b7d92dc8f213eb6754dfd07958294d11d4c951a84ed8bfde187ec173dd093b",
  "8a4bc26c1c9619b1070899bdcee91c037cfa322b2f6eb50f075573f9a18ed3e3",
  "2df3928862e6a487d7482df09e62505825898d82744960f7b83d73efe2a12082",
  "ecd4d1b2495eabce99fdf06b89a0dddff75ba1c0ca4700a2a16be4ef859cecf8",
  "990e3e97101e041980bcc093b3531279a111cef2b9a0fad1e4b86561c150ebcc",
  "d60f6c3d0ced01b6a2b1958b7fd3659f2fbdf392e68285636e13e0e8c799f80e"
];

function corsHeaders(origin) {
  const allowed = origin && (
    origin === "https://hexyfine.cc" ||
    origin === "https://www.hexyfine.cc" ||
    origin === "https://komimsp.github.io" ||
    origin.startsWith("http://127.0.0.1:") ||
    origin.startsWith("http://localhost:")
  );
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "https://hexyfine.cc",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(origin)
    }
  });
}

function normalizeBetaCode(value) {
  return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

async function hashBetaCode(value) {
  const data = new TextEncoder().encode(normalizeBetaCode(value));
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function serveFreshPage(request) {
  const url = new URL(request.url);
  const originPath = url.pathname === "/" ? "/hexy_fine/" : "/hexy_fine" + url.pathname;
  const upstream = await fetch("https://komimsp.github.io" + originPath + url.search, {
    method: "GET",
    headers: {
      "User-Agent": request.headers.get("User-Agent") || "hexyfine-beta"
    }
  });
  const headers = new Headers(upstream.headers);
  headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  headers.set("Pragma", "no-cache");
  headers.delete("ETag");
  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return serveFreshPage(request);
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST" || (url.pathname !== "/api/beta" && url.pathname !== "/")) {
      return json({ ok: false, reason: "invalid" }, 404, origin);
    }

    let body = {};
    try {
      body = await request.json();
    } catch (err) {
      return json({ ok: false, reason: "invalid" }, 400, origin);
    }

    const hash = await hashBetaCode(body && body.code);
    if (hash === OWNER_HASH) {
      return json({ ok: true, kind: "owner" }, 200, origin);
    }
    if (ONE_TIME_HASHES.indexOf(hash) === -1) {
      return json({ ok: false, reason: "invalid" }, 403, origin);
    }

    const key = "used:" + hash;
    const existing = await env.BETA_KV.get(key);
    if (existing) {
      return json({ ok: false, reason: "used" }, 409, origin);
    }
    await env.BETA_KV.put(key, new Date().toISOString());
    return json({ ok: true, kind: "once" }, 200, origin);
  }
};
