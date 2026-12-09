export * as RossaEnv from "./env.js"

/** The compact profile is on unless `ROSSA_AGENT_COMPACT=0`, so both request shapes can be measured from one binary. */
export const compact = () => process.env.ROSSA_AGENT_COMPACT !== "0"

/** Park mode is on when `ROSSA_AGENT_PARK_PORT` names a loopback port. */
export const parkPort = () => {
  const port = Number(process.env.ROSSA_AGENT_PARK_PORT)
  return Number.isInteger(port) && port > 0 && port < 65_536 ? port : undefined
}

export const parkCallbackBase = () => process.env.ROSSA_AGENT_PARK_CALLBACK_BASE || undefined

/** Per-step git snapshots (undo and revert) are off unless `ROSSA_AGENT_SNAPSHOTS=1` or config `snapshots: true`. */
export const snapshots = () => process.env.ROSSA_AGENT_SNAPSHOTS === "1"
