export const available = true

export async function resolveBinary() {
  return process.env.ROSSA_AGENT_PTY_BIN || "opencode-pty"
}
