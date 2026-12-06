export function syncFailureKind(error: { statusCode?: number, status?: number, code?: string }) {
  if (error.code === "ACCESS_REQUIRED") return "access"
  const status = error.statusCode ?? error.status
  return status === 506 ? "disabled" : status === 401 || status === 403 ? "unauthorized" : "network"
}

export function sourceStatus(isError: boolean, hasItems: boolean, time?: string) {
  if (isError) return hasItems ? `更新失败 · 沿用${time ? `${time}的数据` : "已有内容"}` : "获取失败，可重试"
  return time ? `${time}更新` : "加载中…"
}
