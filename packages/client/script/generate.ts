import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@rossa-agent/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  deprecatedClientPaths,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@rossa-agent/protocol/client"
import { Agent } from "@rossa-agent/schema/agent"
import { Artifact } from "@rossa-agent/schema/artifact"
import { Automation } from "@rossa-agent/schema/automation"
import { BlobStore } from "@rossa-agent/schema/blob-store"
import { Command } from "@rossa-agent/schema/command"
import { Config } from "@rossa-agent/schema/config"
import { Credential } from "@rossa-agent/schema/credential"
import { EnvSecret } from "@rossa-agent/schema/env-secret"
import { Event } from "@rossa-agent/schema/event"
import { EventLog } from "@rossa-agent/schema/event-log"
import { FileDiff } from "@rossa-agent/schema/file-diff"
import { FileSystem } from "@rossa-agent/schema/filesystem"
import { Form } from "@rossa-agent/schema/form"
import { Generate } from "@rossa-agent/schema/generate"
import { Instruction } from "@rossa-agent/schema/instruction"
import { InstructionEntry } from "@rossa-agent/schema/instruction-entry"
import { Integration } from "@rossa-agent/schema/integration"
import { Job } from "@rossa-agent/schema/job"
import { Location } from "@rossa-agent/schema/location"
import { Mcp } from "@rossa-agent/schema/mcp"
import { Model } from "@rossa-agent/schema/model"
import { Money } from "@rossa-agent/schema/money"
import { Permission } from "@rossa-agent/schema/permission"
import { PermissionSaved } from "@rossa-agent/schema/permission-saved"
import { Plugin } from "@rossa-agent/schema/plugin"
import { Project } from "@rossa-agent/schema/project"
import { Worktree } from "@rossa-agent/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@rossa-agent/schema/prompt"
import { PromptInput } from "@rossa-agent/schema/prompt-input"
import { Provider } from "@rossa-agent/schema/provider"
import { Pty } from "@rossa-agent/schema/pty"
import { Push } from "@rossa-agent/schema/push"
import { PtyTicket } from "@rossa-agent/schema/pty-ticket"
import { Question } from "@rossa-agent/schema/question"
import { Reference } from "@rossa-agent/schema/reference"
import { AbsolutePath, RelativePath } from "@rossa-agent/schema/schema"
import { Session } from "@rossa-agent/schema/session"
import { SessionContextUsage } from "@rossa-agent/schema/session-context-usage"
import { SessionMessage } from "@rossa-agent/schema/session-message"
import { SessionInbox } from "@rossa-agent/schema/session-inbox"
import { Shell } from "@rossa-agent/schema/shell"
import { Skill } from "@rossa-agent/schema/skill"
import { Snapshot } from "@rossa-agent/schema/snapshot"
import { UsageLimits } from "@rossa-agent/schema/usage-limits"
import { Vcs } from "@rossa-agent/schema/vcs"
import { WebSearch } from "@rossa-agent/schema/websearch"
import { Workspace } from "@rossa-agent/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@rossa-agent/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@rossa-agent/schema/artifact", Artifact),
  ...namespaceTypes("BlobStore", "@rossa-agent/schema/blob-store", BlobStore),
  ...namespaceTypes("Automation", "@rossa-agent/schema/automation", Automation),
  ...namespaceTypes("Command", "@rossa-agent/schema/command", Command),
  ...namespaceTypes("Config", "@rossa-agent/schema/config", Config),
  ...namespaceTypes("Credential", "@rossa-agent/schema/credential", Credential),
  ...namespaceTypes("EnvSecret", "@rossa-agent/schema/env-secret", EnvSecret),
  ...namespaceTypes("Event", "@rossa-agent/schema/event", Event),
  ...namespaceTypes("EventLog", "@rossa-agent/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@rossa-agent/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@rossa-agent/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@rossa-agent/schema/form", Form),
  ...namespaceTypes("Generate", "@rossa-agent/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@rossa-agent/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@rossa-agent/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@rossa-agent/schema/integration", Integration),
  ...namespaceTypes("Job", "@rossa-agent/schema/job", Job),
  typeReference("Location.PublicRef", "@rossa-agent/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@rossa-agent/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@rossa-agent/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@rossa-agent/schema/model", Model),
  ...namespaceTypes("Money", "@rossa-agent/schema/money", Money),
  ...namespaceTypes("Permission", "@rossa-agent/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@rossa-agent/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@rossa-agent/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@rossa-agent/schema/project", Project),
  ...namespaceTypes("Worktree", "@rossa-agent/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@rossa-agent/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@rossa-agent/schema/provider", Provider),
  ...namespaceTypes("Pty", "@rossa-agent/schema/pty", Pty),
  ...namespaceTypes("Push", "@rossa-agent/schema/push", Push),
  ...namespaceTypes("PtyTicket", "@rossa-agent/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@rossa-agent/schema/question", Question),
  ...namespaceTypes("Reference", "@rossa-agent/schema/reference", Reference),
  ...namespaceTypes("Session", "@rossa-agent/schema/session", Session),
  ...namespaceTypes("SessionContextUsage", "@rossa-agent/schema/session-context-usage", SessionContextUsage),
  ...namespaceTypes("SessionMessage", "@rossa-agent/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@rossa-agent/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@rossa-agent/schema/shell", Shell),
  ...namespaceTypes("Skill", "@rossa-agent/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@rossa-agent/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@rossa-agent/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@rossa-agent/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@rossa-agent/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@rossa-agent/schema/workspace", Workspace),
  typeReference("Prompt", "@rossa-agent/schema/prompt", Prompt),
  typeReference("PromptMention", "@rossa-agent/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@rossa-agent/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@rossa-agent/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@rossa-agent/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@rossa-agent/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "ROSSAEvent",
              import: 'import type { ROSSAEvent } from "@rossa-agent/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
