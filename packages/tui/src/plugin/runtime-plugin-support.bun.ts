import { ensurePluginRuntime, provides } from "@rossa-agent/plugin/runtime"
import { Plugin, PluginContextProvider, usePlugin } from "@rossa-agent/plugin/tui"
import { ensureRuntimePluginSupport } from "@opentui/solid/runtime-plugin-support/configure"

ensurePluginRuntime()
ensureRuntimePluginSupport({
  additional: {
    "@rossa-agent/plugin/tui": { Plugin, PluginContextProvider, usePlugin },
  },
  preserve: provides,
})
