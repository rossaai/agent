import path from "node:path"
import { ROSSA_AGENT_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.ROSSA_AGENT_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(ROSSA_AGENT_CHANNEL) ||
    process.env.ROSSA_AGENT_DISABLE_CHANNEL_DB === "1" ||
    process.env.ROSSA_AGENT_DISABLE_CHANNEL_DB === "true"
      ? "agent.db"
      : `rossa-${ROSSA_AGENT_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
