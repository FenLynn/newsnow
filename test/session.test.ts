import { describe, expect, it } from "vitest"
import { syncFailureKind, sourceStatus } from "../shared/session"
import { readEmbedSearch } from "../shared/embed"

describe("news sessions and cached source status", () => {
  it("keeps embed flags after the router parses numeric query strings", () => {
    expect(readEmbedSearch({ embed: 1, parentOrigin: "https://660415.xyz", authReturn: 1 })).toEqual({ embed: 1, parentOrigin: "https://660415.xyz", authReturn: 1 })
    expect(readEmbedSearch({ embed: true }).embed).toBeUndefined()
  })
  it("never treats network or Access redirects as an expired app account", () => {
    expect(syncFailureKind({ statusCode: 502 })).toBe("network")
    expect(syncFailureKind({ code: "ACCESS_REQUIRED" })).toBe("access")
    expect(syncFailureKind({ status: 401 })).toBe("unauthorized")
    expect(syncFailureKind({ statusCode: 506 })).toBe("disabled")
  })
  it("shows refresh failure even when the old content has an update time", () => {
    expect(sourceStatus(true, true, "5分钟前")).toBe("更新失败 · 沿用5分钟前的数据")
    expect(sourceStatus(true, false)).toBe("获取失败，可重试")
    expect(sourceStatus(false, true, "刚刚")).toBe("刚刚更新")
  })
})
