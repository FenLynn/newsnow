export const NEWS_BRIDGE = "sci-news-v1"
const DASHBOARD_ORIGINS = new Set(["https://660415.xyz", "https://www.660415.xyz"])

export function dashboardOrigin(value: string | null) {
  return value && DASHBOARD_ORIGINS.has(value) ? value : undefined
}

export function embedOptions(location: Pick<Location, "search">) {
  const params = new URLSearchParams(location.search)
  return { embedded: params.get("embed") === "1", parentOrigin: dashboardOrigin(params.get("parentOrigin")), authReturn: params.get("authReturn") === "1" }
}

export const newsEmbed = embedOptions(window.location)

// Only fixed display state crosses origins. Access cookies and app tokens stay local.
export function postNewsState(type: "ready" | "access-required") {
  const origin = newsEmbed.parentOrigin
  if (!origin) return
  if (window.parent !== window) window.parent.postMessage({ channel: NEWS_BRIDGE, type }, origin)
  if (type === "ready" && newsEmbed.authReturn && window.opener) window.opener.postMessage({ channel: NEWS_BRIDGE, type: "auth-complete" }, origin)
}
