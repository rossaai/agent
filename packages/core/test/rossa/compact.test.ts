import { afterAll, beforeAll, describe, expect } from "bun:test"
import { SystemPart } from "@rossa-agent/ai/effect"
import { Agent } from "@rossa-agent/core/agent"
import { AppNodeBuilder } from "@rossa-agent/core/effect/app-node-builder"
import { FileMutation } from "@rossa-agent/core/file-mutation"
import { FileWrite } from "@rossa-agent/core/file-write"
import { Formatter } from "@rossa-agent/core/formatter"
import { InstructionDiscovery } from "@rossa-agent/core/instruction-discovery"
import { Instructions } from "@rossa-agent/core/instructions/index"
import { Location } from "@rossa-agent/core/location"
import { Mcp } from "@rossa-agent/core/mcp/index"
import { Model } from "@rossa-agent/core/model"
import { IdentityPlugin } from "@rossa-agent/core/plugin/identity"
import { Provider } from "@rossa-agent/core/provider"
import { ReferenceInstructions } from "@rossa-agent/core/reference/instructions"
import { RossaCompact } from "@rossa-agent/core/rossa/compact"
import { AbsolutePath } from "@rossa-agent/core/schema"
import { Session } from "@rossa-agent/core/session"
import { SessionContext } from "@rossa-agent/core/session/context"
import { SessionSystemPrompt } from "@rossa-agent/core/session/system-prompt"
import { SkillInstructions } from "@rossa-agent/core/skill/instructions"
import { Tool } from "@rossa-agent/core/tool"
import { EditTool } from "@rossa-agent/core/tool/plugin/edit"
import { ReadTool } from "@rossa-agent/core/tool/plugin/read"
import { ShellTool } from "@rossa-agent/core/tool/plugin/shell"
import { SubagentTool } from "@rossa-agent/core/tool/plugin/subagent"
import { WriteTool } from "@rossa-agent/core/tool/plugin/write"
import { LayerNode } from "@rossa-agent/util/effect/layer-node"
import { Effect, Layer, Schema } from "effect"
import { testEffect } from "../lib/effect"
import { readInitial } from "../lib/instructions"
import { codeModeListings, registerToolPlugin } from "../lib/tool"
import { PluginTestLayer } from "../plugin/fixture"

const BUDGET = 2_400
const emptyInstructions = () => Effect.succeed(Instructions.empty)

const it = testEffect(
  Layer.mergeAll(
    PluginTestLayer,
    AppNodeBuilder.build(LayerNode.group([SessionContext.node, FileMutation.node, FileWrite.node, Formatter.node]), [
      Location.node.replace(Location.boundNode({ directory: AbsolutePath.make("/project") })),
      Mcp.node.replace(
        Layer.mock(Mcp.Service, {
          awaitStartup: () => Effect.void,
          instructions: () => Effect.succeed([]),
          tools: () =>
            Effect.succeed(
              ["thread_send", "thread_read", "preview_open"].map((name) => ({
                server: Mcp.ServerName.make("rossa"),
                name,
                description: `ROSSA ${name}`,
                inputSchema: { type: "object" },
              })),
            ),
        }),
      ),
      InstructionDiscovery.node.replace(
        Layer.mock(InstructionDiscovery.Service, { project: true, global: true, claude: true, load: emptyInstructions }),
      ),
      SkillInstructions.node.replace(Layer.mock(SkillInstructions.Service, { load: emptyInstructions })),
      ReferenceInstructions.node.replace(Layer.mock(ReferenceInstructions.Service, { load: emptyInstructions })),
    ]),
  ),
)

const previous = process.env.ROSSA_AGENT_COMPACT
beforeAll(() => {
  delete process.env.ROSSA_AGENT_COMPACT
})
afterAll(() => {
  process.env.ROSSA_AGENT_COMPACT = previous
})

// The upstream registrations of the direct tools, with their real input schemas, and the tools that leave the listing.
const setup = Effect.gen(function* () {
  const agents = yield* Agent.Service
  const providers = yield* Provider.Service
  const registry = yield* Tool.Service
  const sessions = yield* Session.Service
  const context = yield* SessionContext.Service
  yield* Effect.all([registerToolPlugin(EditTool.Plugin), registerToolPlugin(WriteTool.Plugin)])
  yield* agents.transform((editor) =>
    editor.update(Agent.defaultID, (agent) => {
      agent.mode = "primary"
    }),
  )
  yield* providers.transform((editor) =>
    editor.update(Provider.ID.make("anthropic"), (provider) => {
      provider.activation = "enabled"
    }),
  )
  yield* registry.transform((editor) => {
    const add = (name: string, input: Schema.Codec<unknown, unknown>, description: string) =>
      editor.add({
        name,
        description,
        input,
        output: Schema.String,
        options: { codemode: false },
        execute: () => Effect.succeed({ output: name }),
      })
    add("shell", ShellTool.Input, "Execute a shell command and return its output. ".repeat(20))
    add("read", ReadTool.Input, "Read a file or directory. ".repeat(30))
    add("subagent", SubagentTool.Input, SubagentTool.description)
    for (const name of ["question", "grep", "glob", "webfetch", "skill"])
      add(name, Schema.Struct({ query: Schema.String }), `The ${name} tool. `.repeat(40))
  })
  const session = yield* sessions.create({
    location: Location.Ref.make({ directory: AbsolutePath.make("/project") }),
    model: Model.Ref.make({ providerID: Provider.ID.make("anthropic"), id: Model.ID.make("claude-sonnet-4-5") }),
  })
  const selected = yield* context.select(session.id)
  const rendered = Instructions.renderInitial(selected.instructions, (yield* readInitial(selected.instructions)).values)
  const names = selected.tools.definitions.map((tool) => tool.name)
  // The parts `SessionModelRequest` sends: base prompt, model identity, instructions and the worktree hint.
  const request = RossaCompact.apply("primary", {
    sessionID: session.id,
    model: session.model!,
    messages: [],
    options: {},
    system: [
      SystemPart.make(SessionSystemPrompt.make(names)),
      SystemPart.make(IdentityPlugin.identity({ name: "Claude Sonnet 4.5", ref: session.model! })),
      SystemPart.make(Instructions.join(rendered), { metadata: { experimental: { instructions: rendered } } }),
      SystemPart.make("When you create a worktree outside the current working directory, move the session there."),
    ],
    tools: Object.fromEntries(
      selected.tools.definitions.map((tool) => [tool.name, { description: tool.description, input: tool.inputSchema }]),
    ),
  })
  return { selected, request }
})

describe("RossaCompact", () => {
  it.effect("sends five direct tools and keeps the controlled request within budget", () =>
    Effect.gen(function* () {
      const { selected, request } = yield* setup
      const tools = Object.entries(request.tools ?? {}).map(([name, tool]) => ({
        name,
        description: tool.description,
        input_schema: tool.input,
      }))
      expect(tools.map((tool) => tool.name).toSorted()).toEqual(["edit", "execute", "read", "shell", "write"])
      // Everything else stays reachable through Code Mode's search.
      const paths = codeModeListings(selected.tools.codeModeCatalog!).map((entry) => entry.path)
      for (const name of ["subagent", "question", "grep", "glob", "webfetch", "skill", "rossa.thread_send"])
        expect(paths).toContain(name)

      const system = request.system.map((part) => part.text)
      expect(system[0]).toBe(RossaCompact.PROMPT)
      expect(system.join("\n")).toContain("# Your Model")
      expect(system.join("\n")).toContain(RossaCompact.CODE_MODE)
      expect(system.join("\n")).toContain("Working directory: /project")
      expect(system.join("\n")).not.toContain("worktree")
      expect(JSON.stringify(tools)).not.toContain('"description":"Shell command')

      const total = system.reduce((sum, text) => sum + text.length, 0) + JSON.stringify(tools).length
      expect(total).toBeLessThanOrEqual(BUDGET)
    }),
  )

  it.effect("leaves the request alone when ROSSA_AGENT_COMPACT=0", () =>
    Effect.gen(function* () {
      process.env.ROSSA_AGENT_COMPACT = "0"
      const { selected, request } = yield* setup.pipe(
        Effect.ensuring(Effect.sync(() => delete process.env.ROSSA_AGENT_COMPACT)),
      )
      expect(selected.tools.definitions.map((tool) => tool.name)).toContain("subagent")
      expect(Object.keys(request.tools ?? {})).toContain("subagent")
      expect(request.system[0]?.text).not.toBe(RossaCompact.PROMPT)
    }),
  )
})
