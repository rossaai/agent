import { Plugin } from "@rossa-agent/plugin/tui"
import { createMermaidCodeBlockRenderer } from "./markdown.js"
import { resolveROSSADiagramPalette } from "./palette.js"

export default Plugin.define({
  id: "rossa.merman",
  setup(context) {
    context.markdown.registerCodeBlockRenderer(
      "mermaid",
      createMermaidCodeBlockRenderer(context.renderer, () => ({
        colors: resolveROSSADiagramPalette(context.theme, context.themeMode),
      })),
    )
  },
})
