import {
  evaluatePluginBundle,
  inertModule,
  mainOnlyModule,
  type PluginModule,
  type Entry,
} from "@rossa-agent/plugin/gui/host"

// Plugin bundles share the host's module instances, so tokens, contexts and schemas they import are the same objects
// the host checks against. In a window, the main SDK's name resolves to the window SDK.
const modules = {
  effect: () => import("effect"),
  "@rossa-agent/plugin/gui": () => import("@rossa-agent/plugin/gui"),
  "@rossa-agent/plugin/gui/main": () => import("@rossa-agent/plugin/gui"),
  "@rossa-agent/plugin/gui/file": () => import("@rossa-agent/plugin/gui/file"),
  "@rossa-agent/plugin/gui/review": () => import("@rossa-agent/plugin/gui/review"),
  "@rossa-agent/plugin/gui/browser": () => import("@rossa-agent/plugin/gui/browser"),
  "@rossa-agent/plugin/rpc": () => import("@rossa-agent/plugin/rpc"),
  "@rossa-agent/schema/rpc": () => import("@rossa-agent/schema/rpc"),
  "@rossa-agent/client": () => import("@rossa-agent/client"),
  "@rossa-agent/client/effect": () => import("@rossa-agent/client/effect"),
  "@rossa-agent/client/solid": () => import("@rossa-agent/client/solid"),
  "solid-js": () => import("solid-js"),
  "solid-js/web": () => import("solid-js/web"),
  "solid-js/store": () => import("solid-js/store"),
} satisfies Record<PluginModule, () => Promise<object>>

/**
 * Builds a host `Entry` for a plugin's `./gui-experimental` bundle, read from the desktop app's own server. The
 * bundle is evaluated here so the host reads its `Plugin.define` declarations (`os`, `stores`, `i18n`) before it
 * activates the plugin. A plugin with only a `main` setup gets an empty window setup, so it still lists as active. It
 * takes the server plugin's id. A bundle that fails to evaluate becomes an entry that fails, so Extensions › Plugins
 * reports it.
 */
export async function pluginDefinition(id: string, code: string): Promise<Entry> {
  const loaded = new Map<string, object>(
    await Promise.all(Object.entries(modules).map(async ([name, load]) => [name, await load()] as const)),
  )

  const bundle = await Promise.try(() =>
    evaluatePluginBundle(code, {
      process: "window",
      require: (name) => {
        const module = loaded.get(name)

        if (module) return module

        if (mainOnlyModule(name)) return inertModule(name)

        throw new Error(`Plugin GUI bundle requires a module the app does not share: ${name}`)
      },
    }),
  ).then(
    (value) => ({ ok: true as const, value }),
    (cause: unknown) => ({ ok: false as const, cause }),
  )

  if (!bundle.ok) return { id, windowEntry: () => Promise.reject(bundle.cause) }

  const setup = bundle.value.setup

  // A setup's returned cleanup reaches the host, which runs it when the plugin goes away.
  return { ...bundle.value.definition, id, windowEntry: async () => ({ default: (ctx: never) => setup?.(ctx) }) }
}
