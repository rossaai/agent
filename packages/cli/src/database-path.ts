import path from "node:path"

// ROSSA: one database name on every release channel, so a pre-release build reads the same sessions.
export function databasePath(data: string) {
  const filename = process.env.ROSSA_AGENT_DB ?? "agent.db"
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
