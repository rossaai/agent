# U01: a broken custom `agent` theme falls back to the built-in one

**TypeScript.** A custom theme file named `agent` replaces the built-in `agent` theme
(`packages/tui/src/theme/index.ts:42-52`), and `agent` is the theme every failed theme falls back to. When the
custom `agent` is malformed, that fallback fails too: the `selected` memo rethrows for `agent`
(`packages/tui/src/context/theme.tsx:298-308`), so the TUI stops. For example, `setCustomThemes({ rossa: { base:
{} } })` makes `parseTheme(allThemes().rossa)` throw `Invalid theme: rossa value is an invalid value`.

**Rust.** `ThemeState` (`crates/ui/src/theme/state.rs`) shows the failed theme's error toast as for any broken
theme, then loads the built-in `agent` theme and logs `custom theme rossa: <message>; using the built-in
rossa theme`. This holds whether the broken custom `agent` was selected or was the fallback of another theme
(a broken custom theme, or `system` without a terminal palette).

**Reason.** Defects the TypeScript client shares are fixed in Rust and recorded as deviations. A broken theme file should not stop the client.
