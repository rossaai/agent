import { expect, test } from "bun:test"
import { selectTheme, selectThemeMode, supportsThemeMode, themeModes } from "@rossa-agent/theme/tui"
import { getROSSAClassicTheme } from "../../../src/theme"

test("selects complete light and dark themes independently", () => {
  const light = selectTheme(getROSSAClassicTheme(), "light")
  const dark = selectTheme(getROSSAClassicTheme(), "dark")
  expect(selectTheme(getROSSAClassicTheme())).toEqual(light)
  expect(light.hue).toEqual(getROSSAClassicTheme().light.hue)
  expect(dark.text).toEqual(getROSSAClassicTheme().base.text)
  expect(dark.hue).toEqual(getROSSAClassicTheme().dark.hue)
  expect(selectThemeMode(getROSSAClassicTheme(), "dark")).toEqual({ theme: dark, mode: "dark" })
})

test("selects the available mode when the requested mode is missing", () => {
  const lightOnly = { base: getROSSAClassicTheme().base, light: getROSSAClassicTheme().light } as const
  const darkOnly = { base: getROSSAClassicTheme().base, dark: getROSSAClassicTheme().dark } as const

  expect(themeModes(lightOnly)).toEqual(["light"])
  expect(themeModes(darkOnly)).toEqual(["dark"])
  expect(supportsThemeMode(lightOnly, "light")).toBeTrue()
  expect(supportsThemeMode(lightOnly, "dark")).toBeFalse()
  expect(selectThemeMode(lightOnly, "dark")).toEqual({ theme: selectTheme(getROSSAClassicTheme(), "light"), mode: "light" })
  expect(selectThemeMode(darkOnly, "light")).toEqual({ theme: selectTheme(getROSSAClassicTheme(), "dark"), mode: "dark" })
})
