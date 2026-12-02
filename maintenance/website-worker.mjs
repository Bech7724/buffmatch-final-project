import handler from "vinext/server/fetch-handler";

// Best-effort per-instance cap for the public course demo.
const searchWindows = new Map();
function allowSearch(request) {
  if (
    request.method !== "POST" ||
    new URL(request.url).pathname !== "/api/finder"
  )
    return true;
  const now = Date.now();
  for (const [key, window] of searchWindows) {
    if (now - window.started >= 60_000) searchWindows.delete(key);
  }
  const ip = request.headers.get("CF-Connecting-IP") || "local-preview";
  const window = searchWindows.get(ip);
  if (window) return ++window.count <= 60;
  if (searchWindows.size >= 2000) return false;
  searchWindows.set(ip, { started: now, count: 1 });
  return true;
}

export default {
  fetch(request, env, ctx) {
    if (!allowSearch(request)) {
      return Response.json(
        { error: "Please pause for a moment before starting another search." },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    }
    return handler.fetch(request, env, ctx);
  },
};
