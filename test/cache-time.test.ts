import { expect, it, vi } from "vitest"
import { defineEventHandler, getQuery, createError, createEvent } from "h3"
import { sources } from "../shared/sources"
const cached = vi.hoisted(() => ({ updated: Date.now() - 5000, items: [{ id: "one", title: "旧新闻", url: "https://example.com/" }] }))
vi.mock("#/getters", () => ({ getters: { weibo: vi.fn(() => { throw new Error("fresh cache must not scrape") }) } }))
vi.mock("#/database/cache", () => ({ getCacheTable: async () => ({ get: async () => cached }) }))

it("a cache hit retains collection time instead of presenting page-open time as a fresh update", async () => {
  vi.stubGlobal("defineEventHandler", defineEventHandler)
  vi.stubGlobal("getQuery", getQuery)
  vi.stubGlobal("createError", createError)
  vi.stubGlobal("sources", sources)
  vi.stubGlobal("logger", { error: vi.fn() })
  const { default: handler } = await import("../server/api/s/index")
  const event = createEvent({ url: "/api/s?id=weibo", method: "GET", headers: { host: "news.test" } } as never, {} as never)
  const response = await handler(event)
  expect(response.updatedTime).toBe(cached.updated)
  expect(response.items).toEqual(cached.items)
})
