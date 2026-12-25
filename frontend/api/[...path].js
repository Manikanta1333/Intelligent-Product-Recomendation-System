const allowedPath = /^\/api\/(?:recommendations|products(?:\/\d+)?)$/;

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Only GET requests are supported." });
  }

  const backendValue = process.env.BACKEND_URL;
  if (!backendValue) {
    return res.status(503).json({ error: "The backend URL has not been configured." });
  }

  let backend;
  try {
    backend = new URL(backendValue);
  } catch (error) {
    console.error("BACKEND_URL is invalid:", error.message);
    return res.status(500).json({ error: "The backend URL is invalid." });
  }
  if (backend.protocol !== "https:" && backend.hostname !== "localhost") {
    return res.status(500).json({ error: "BACKEND_URL must use HTTPS." });
  }

  const requestUrl = new URL(req.url, "https://vercel.local");
  if (!allowedPath.test(requestUrl.pathname)) {
    return res.status(404).json({ error: "API route not found." });
  }

  const upstreamUrl = new URL(`${requestUrl.pathname}${requestUrl.search}`, backend);
  try {
    const upstream = await fetch(upstreamUrl, {
      method: "GET",
      headers: { Accept: "application/json" }
    });
    const contentType = upstream.headers.get("content-type");
    if (contentType) res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "no-store");
    return res.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error("Backend request failed:", error.message);
    return res.status(502).json({ error: "The backend is currently unavailable." });
  }
};
