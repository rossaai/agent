export * as CodeModeApi from "./api.js"

import { makeGlobalNode } from "@rossa-agent/util/effect/app-node"
import { Context, Effect, Layer } from "effect"

export interface Interface {
  readonly fetch: (request: Request) => Effect.Effect<Response, Error>
}

/** Sends a Code Mode `rossa://` request to this process's ROSSA API. The server provides the real one. */
export class Service extends Context.Service<Service, Interface>()("@rossa-agent/CodeModeApi") {}

const failing = (message: string): Interface => ({ fetch: () => Effect.fail(new Error(message)) })

export const unavailable = failing("rossa:// URLs are unavailable in this environment.")

export const disabled = failing(
  'rossa:// URLs are off. In a local or dev build, enable them with ROSSA_AGENT_FLAGS=rossa_api or "experimental": { "rossa_api": true }.',
)

export const node = makeGlobalNode({
  service: Service,
  layer: Layer.succeed(Service, unavailable),
  deps: [],
})

/**
 * The API path and query an `rossa:///api/...` URL names, with `/api/session/current` naming the calling session.
 * Only that form is accepted: no host (which keeps `rossa://<host>/` free for reaching another server later) and
 * nothing outside `/api/`.
 */
export function path(raw: string, sessionID: string) {
  const parsed = URL.parse(raw)
  if (!parsed || !raw.startsWith("rossa:///") || !parsed.pathname.startsWith("/api/"))
    return Effect.fail(
      new TypeError(`Invalid rossa URI "${raw}": use rossa:///api/..., for example "rossa:///api/session".`),
    )
  const pathname = parsed.pathname.replace(/^\/api\/session\/current(?=\/|$)/, `/api/session/${sessionID}`)
  return Effect.succeed(`${pathname}${parsed.search}`)
}
