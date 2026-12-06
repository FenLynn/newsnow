import { useQueryClient } from "@tanstack/react-query"
import { newsEmbed, NEWS_BRIDGE, postNewsState } from "~/utils/embed"

export function useNewsEmbed() {
  const client = useQueryClient()
  const [active, setActive] = useAtom(newsActiveAtom)
  useEffect(() => {
    let parentVisible = true
    const visibility = () => setActive(parentVisible && document.visibilityState !== "hidden")
    const message = (event: MessageEvent) => {
      if (event.origin !== newsEmbed.parentOrigin || event.source !== window.parent || event.data?.channel !== NEWS_BRIDGE) return
      if (event.data.type === "visibility") { parentVisible = event.data.visible === true; visibility() }
      if (event.data.type === "ping") postNewsState("ready")
    }
    const access = () => postNewsState("access-required")
    window.addEventListener("message", message)
    window.addEventListener("newsnow:access-required", access)
    document.addEventListener("visibilitychange", visibility)
    postNewsState("ready")
    return () => {
      window.removeEventListener("message", message)
      window.removeEventListener("newsnow:access-required", access)
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.newsActive = String(active)
    window.dispatchEvent(new Event("newsnow:visibility"))
    if (!active) void client.cancelQueries({ predicate: query => ["source", "entire"].includes(String(query.queryKey[0])) })
  }, [active, client])
  return active
}
