import { describe, expect, test } from "bun:test"
import { linkSegments } from "./link-segments"

describe("linkSegments", () => {
  test("marks URLs in shell output", () => {
    expect(linkSegments("Created https://rossaai/agent/pull/57302\n")).toEqual([
      { text: "Created " },
      {
        text: "https://rossaai/agent/pull/57302",
        href: "https://rossaai/agent/pull/57302",
      },
      { text: "\n" },
    ])
  })

  test("leaves trailing punctuation outside the link", () => {
    expect(linkSegments("(see https://example.com/a).")).toEqual([
      { text: "(see " },
      { text: "https://example.com/a", href: "https://example.com/a" },
      { text: ")." },
    ])
  })

  test("returns text without URLs as one run", () => {
    expect(linkSegments("no links here")).toEqual([{ text: "no links here" }])
    expect(linkSegments("")).toEqual([])
  })
})
