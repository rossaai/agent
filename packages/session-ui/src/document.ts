import type { FileDiffInfo, SessionMessageInfo, SessionStatus } from "@rossa-agent/client/promise"

export type SessionDocument = {
  sessionID: string
  messages: SessionMessageInfo[]
  status: SessionStatus
  diffs: FileDiffInfo[]
}
