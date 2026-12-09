import { parseSessionID } from "@rossa-agent/util/session-mention"

export function looksLikeSessionID(value: string) {
  return parseSessionID(value) !== undefined
}
