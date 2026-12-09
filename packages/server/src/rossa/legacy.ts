export * as RossaLegacy from "./legacy"

import type { Server } from "node:http"

// ROSSA's server talks to this binary with the upstream agent's client, so that client's basic-auth user and request
// headers are accepted beside ROSSA's own. Nothing here is ever sent.
export const username = "opencode" // rossa-rebrand: keep
const prefix = "x-opencode-" // rossa-rebrand: keep

/** Reads each inbound legacy header as its `x-rossa-` name before any handler sees the request. */
export function acceptHeaders(server: Server) {
  const rename = (request: { headers: Record<string, string | string[] | undefined> }) => {
    for (const name of Object.keys(request.headers)) {
      if (!name.startsWith(prefix)) continue
      const current = `x-rossa-${name.slice(prefix.length)}`
      request.headers[current] ??= request.headers[name]
      delete request.headers[name]
    }
  }
  server.prependListener("request", rename)
  server.prependListener("upgrade", rename)
}
