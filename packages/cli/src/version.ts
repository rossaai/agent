import { Option, Schema } from "effect"

declare const ROSSA_AGENT_VERSION: string
declare const ROSSA_AGENT_CHANNEL: string
declare const ROSSA_AGENT_ARTIFACT: string
declare const ROSSA_AGENT_RELEASE_HIGHLIGHTS: string

const version = typeof ROSSA_AGENT_VERSION === "string" ? ROSSA_AGENT_VERSION : "local"
const channel = typeof ROSSA_AGENT_CHANNEL === "string" ? ROSSA_AGENT_CHANNEL : "local"
const artifact = typeof ROSSA_AGENT_ARTIFACT === "string" ? ROSSA_AGENT_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof ROSSA_AGENT_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(ROSSA_AGENT_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as ROSSA_AGENT_VERSION,
  channel as ROSSA_AGENT_CHANNEL,
  artifact as ROSSA_AGENT_ARTIFACT,
  highlights as ROSSA_AGENT_HIGHLIGHTS,
}
export const ROSSA_AGENT_LOCAL = channel === "local"
