// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { ROSSA } from "./client.js"

export * from "./generated/index"
export { ROSSA } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@rossa-agent/schema/agent"
export { Command } from "@rossa-agent/schema/command"
export { Config } from "@rossa-agent/schema/config"
export { Credential } from "@rossa-agent/schema/credential"
export { Event } from "@rossa-agent/schema/event"
export { EventLog } from "@rossa-agent/schema/event-log"
export { FileSystem } from "@rossa-agent/schema/filesystem"
export { Form } from "@rossa-agent/schema/form"
export { Integration } from "@rossa-agent/schema/integration"
export { Location } from "@rossa-agent/schema/location"
export { Model } from "@rossa-agent/schema/model"
export { Permission } from "@rossa-agent/schema/permission"
export { PermissionSaved } from "@rossa-agent/schema/permission-saved"
export { Project } from "@rossa-agent/schema/project"
export { Worktree } from "@rossa-agent/schema/worktree"
export { Vcs } from "@rossa-agent/schema/vcs"
export { Provider } from "@rossa-agent/schema/provider"
export { Pty } from "@rossa-agent/schema/pty"
export { Question } from "@rossa-agent/schema/question"
export { Reference } from "@rossa-agent/schema/reference"
export { WebSearch } from "@rossa-agent/schema/websearch"
export { AbsolutePath, RelativePath } from "@rossa-agent/schema/schema"
export { Session } from "@rossa-agent/schema/session"
export { SessionInbox } from "@rossa-agent/schema/session-inbox"
export { SessionMessage } from "@rossa-agent/schema/session-message"
export { Skill } from "@rossa-agent/schema/skill"
export { Prompt } from "@rossa-agent/schema/prompt"
export { PromptInput } from "@rossa-agent/schema/prompt-input"
export type { ROSSAEvent } from "@rossa-agent/protocol/groups/event"
export type ROSSAClient = Effect.Success<ReturnType<typeof ROSSA.make>>
