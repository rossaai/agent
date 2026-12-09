import { createRequire } from "node:module"

declare const ROSSA_AGENT_LIBC: string | undefined

// Lazy: on workerd import.meta.url is undefined and the watcher is never
// loaded, so createRequire must not run at module scope.
export default function load() {
  const require = createRequire(import.meta.url)
  const libc = typeof ROSSA_AGENT_LIBC === "undefined" ? undefined : ROSSA_AGENT_LIBC
  return require(
    process.env.ROSSA_AGENT_PARCEL_WATCHER_PATH ??
      `@parcel/watcher-${process.platform}-${process.arch}${process.platform === "linux" ? `-${libc || "glibc"}` : ""}`,
  )
}
