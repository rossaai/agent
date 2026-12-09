import { describe, expect, test } from "bun:test"
import { consoleReturnWindow } from "./deep-links"

describe("Console return deep links", () => {
  test("reads the originating Desktop window", () => {
    expect(consoleReturnWindow("rossa://console/authorized?window=window-a")).toBe("window-a")
    expect(consoleReturnWindow("rossa://console/authorized?window=window%20b")).toBe("window b")
  })

  test("rejects unrelated and malformed links", () => {
    expect(consoleReturnWindow("rossa://console/other?window=window-a")).toBeUndefined()
    expect(consoleReturnWindow("rossa://other/authorized?window=window-a")).toBeUndefined()
    expect(consoleReturnWindow("https://console/authorized?window=window-a")).toBeUndefined()
    expect(consoleReturnWindow("not a url")).toBeUndefined()
    expect(consoleReturnWindow("rossa://console/authorized")).toBeUndefined()
  })
})
