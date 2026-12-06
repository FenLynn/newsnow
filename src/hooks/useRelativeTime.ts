/**
 * changed every minute
 */
const timerAtom = atom(0)

timerAtom.onMount = (set) => {
  let timer: ReturnType<typeof setInterval> | undefined
  const sync = () => {
    clearInterval(timer)
    if (document.visibilityState !== "hidden" && document.documentElement.dataset.newsActive !== "false") {
      set(Date.now())
      timer = setInterval(() => set(Date.now()), 60000)
    }
  }
  document.addEventListener("visibilitychange", sync)
  window.addEventListener("newsnow:visibility", sync)
  sync()
  return () => {
    clearInterval(timer)
    document.removeEventListener("visibilitychange", sync)
    window.removeEventListener("newsnow:visibility", sync)
  }
}

export function useRelativeTime(timestamp: string | number) {
  const timer = useAtomValue(timerAtom)
  return useMemo(() => relativeTime(timestamp), [timestamp, timer])
}
