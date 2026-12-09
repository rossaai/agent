// ROSSA's server starts this binary with the adapter it uses for the upstream agent. Each legacy variable it sets is
// read as `ROSSA_AGENT_<X>` when that is unset, then removed so no child process inherits the old name. Imported first.
const legacy = "OPENCODE_" // rossa-rebrand: keep

for (const [name, value] of Object.entries(process.env)) {
  if (!name.startsWith(legacy) || name === "OPENCODE_PTY_SOCKET_DIR") continue
  const current = `ROSSA_AGENT_${name.slice(legacy.length)}`
  if (process.env[current] === undefined) process.env[current] = value
  delete process.env[name]
}
