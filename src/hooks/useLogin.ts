const userAtom = atomWithStorage<{
  name?: string
  avatar?: string
}>("user", {})

const jwtAtom = atomWithStorage("jwt", "")

const enableLoginAtom = atomWithStorage<{
  enable: boolean
  url?: string
}>("login", {
  enable: true,
})

enableLoginAtom.onMount = (set) => {
  myFetch("/enable-login").then((r) => {
    set(r)
  }).catch((e) => {
    if (e.statusCode === 506) {
      set({ enable: false })
      localStorage.removeItem("jwt")
    }
  })
}

export function useLogin() {
  const userInfo = useAtomValue(userAtom)
  const jwt = useAtomValue(jwtAtom)
  const enableLogin = useAtomValue(enableLoginAtom)
  const setJwt = useSetAtom(jwtAtom)
  const setUser = useSetAtom(userAtom)

  const login = useCallback(() => {
    const url = enableLogin.url || "/api/login"
    if (window.parent !== window) window.open(url, "_blank", "noopener,noreferrer")
    else window.location.href = url
  }, [enableLogin])

  const logout = useCallback(() => {
    setJwt("")
    setUser({})
  }, [setJwt, setUser])

  return {
    loggedIn: !!jwt,
    userInfo,
    enableLogin: !!enableLogin.enable,
    logout,
    login,
  }
}
