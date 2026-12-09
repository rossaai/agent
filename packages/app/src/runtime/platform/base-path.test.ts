import { describe, expect, test } from "bun:test"
import { normalizeBasePath, stripBasePath, withBasePath } from "./base-path"

describe("normalizeBasePath", () => {
  test("is empty at the root", () => {
    expect(normalizeBasePath(undefined)).toBe("")
    expect(normalizeBasePath("/")).toBe("")
    expect(normalizeBasePath("")).toBe("")
  })

  test("has a leading slash and no trailing slash", () => {
    expect(normalizeBasePath("/rossa/")).toBe("/rossa")
    expect(normalizeBasePath("rossa")).toBe("/rossa")
    expect(normalizeBasePath("//a/b//")).toBe("/a/b")
  })
})

describe("withBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(withBasePath("/new-session?x=1", "")).toBe("/new-session?x=1")
  })

  test("prefixes paths with the base", () => {
    expect(withBasePath("/", "/rossa")).toBe("/rossa/")
    expect(withBasePath("/server/a/session/b#m", "/rossa")).toBe("/rossa/server/a/session/b#m")
  })
})

describe("stripBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(stripBasePath("/new-session", "")).toBe("/new-session")
  })

  test("removes the base", () => {
    expect(stripBasePath("/rossa", "/rossa")).toBe("/")
    expect(stripBasePath("/rossa/", "/rossa")).toBe("/")
    expect(stripBasePath("/rossa?draftId=1", "/rossa")).toBe("/?draftId=1")
    expect(stripBasePath("/rossa/new-session#top", "/rossa")).toBe("/new-session#top")
  })

  test("keeps paths outside the base", () => {
    expect(stripBasePath("/rossa-other/x", "/rossa")).toBe("/rossa-other/x")
    expect(stripBasePath("/elsewhere", "/rossa")).toBe("/elsewhere")
  })

  test("round-trips with withBasePath", () => {
    for (const path of ["/", "/new-session", "/server/a/session/b?q=1#h"])
      expect(stripBasePath(withBasePath(path, "/rossa"), "/rossa")).toBe(path)
  })
})
