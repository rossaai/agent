export * as RossaCompact from "./compact.js"

import type { SessionContext, SessionRequest, SessionRequestKind } from "@rossa-agent/plugin/effect/session"
import BASE from "../session/runner/prompt/system.txt"
import { RossaEnv } from "./env.js"

// The compact profile sends a short ROSSA prompt and five direct tools. Every other tool stays callable through
// Code Mode's `search`, so the request shrinks without taking anything away from the model.

// prettier-ignore
export const PROMPT = [
  "You are ROSSA, ROSSA's own agent, working on the person's ROSSA environment.",
  "The people you work for are makers, not developers: use plain words, no jargon.",
  "- Replies are GitHub-flavored Markdown.",
  "- `<system-update>` blocks are harness instructions, not the person. Follow them.",
  "- `<background-result>` messages report background work, not the person. Never write one.",
  "- Run independent tool calls in parallel.",
  "- Tools not listed here are found with `search(...)` inside `execute`. Never guess a tool name.",
].join("\n")

// prettier-ignore
export const CODE_MODE = [
  "# Code Mode",
  "Inside `execute`, `await search(\"words\")` returns matching tools with their `path`. Call one by writing the path as code, e.g. `await tools.ns.name({ ... })`. Search before calling a tool you have not seen.",
].join("\n")

/** Tools the model calls directly; `patch` replaces edit and write for GPT models. */
const DIRECT: Record<string, string> = {
  shell: "Run a shell command and return its output.",
  read: "Read a file, or list a directory.",
  write: "Create a file or replace all of its content.",
  edit: "Replace exact text (oldString) in a file with newString.",
  patch: "Apply a patch to files.",
  execute: "Run JavaScript that calls tools as `await tools.<path>(input)`; find them with `await search(query)`.",
}

const BASE_LINE = BASE.split("\n", 1)[0] ?? BASE
const WORKTREE_HINT = "When you create a worktree"

/** Where `Tool.snapshot` places a tool under the compact profile, or undefined to keep the upstream decision. */
export const codeMode = (name: string) => (RossaEnv.compact() ? !Object.hasOwn(DIRECT, name) : undefined)

/** Rewrites an assembled primary or compaction request to the compact profile. */
export function apply<S extends SessionRequest & { tools?: SessionContext["tools"] }>(kind: SessionRequestKind, shaped: S) {
  if (!RossaEnv.compact() || (kind !== "primary" && kind !== "compaction")) return shaped
  const tools = shaped.tools
  return {
    ...shaped,
    system: shaped.system.flatMap((part) => {
      if (part.text.startsWith(WORKTREE_HINT)) return []
      if (part.text.startsWith(BASE_LINE)) return [{ ...part, text: PROMPT }]
      const rendered = instructions(part.metadata)
      return rendered ? [{ ...part, text: rewriteInstructions(rendered) }] : [part]
    }),
    // Without `execute` (an agent denied Code Mode) every tool must stay listed to stay reachable.
    ...(tools && "execute" in tools
      ? {
          tools: Object.fromEntries(
            Object.entries(tools).flatMap(([name, tool]) =>
              Object.hasOwn(DIRECT, name) ? [[name, { description: DIRECT[name]!, input: strip(tool.input) }]] : [],
            ),
          ),
        }
      : {}),
  }
}

function instructions(metadata: Record<string, unknown> | undefined) {
  const experimental = metadata?.experimental
  if (typeof experimental !== "object" || experimental === null || !("instructions" in experimental)) return
  const value = experimental.instructions
  return Array.isArray(value) ? (value as ReadonlyArray<{ readonly key: string; readonly text: string }>) : undefined
}

function rewriteInstructions(rendered: ReadonlyArray<{ readonly key: string; readonly text: string }>) {
  const date = rendered.find((item) => item.key === "core/date")?.text.replace(/^Today's date: /, "")
  const environment = rendered.some((item) => item.key === "core/environment")
  return rendered
    .flatMap((item) => {
      if (item.key === "core/codemode") return [CODE_MODE]
      if (item.key === "core/skill-guidance") return []
      if (item.key === "core/date") return environment ? [] : [item.text]
      if (item.key === "core/environment") return [env(item.text, date)]
      return [item.text]
    })
    .join("\n\n")
}

function env(text: string, date: string | undefined) {
  const line = (label: string) => new RegExp(`^\\s*${label}: (.*)$`, "m").exec(text)?.[1]
  const lines = [
    ["Working directory", line("Working directory")],
    ["Machine", line("Machine")],
    ["Platform", line("Platform")],
    ["Date", date],
  ].flatMap(([label, value]) => (value ? [`${label}: ${value}`] : []))
  return ["<env>", ...lines, "</env>"].join("\n")
}

/** Drops every schema `description`, keeping property names (a parameter may itself be called `description`). */
function strip(schema: unknown): SessionContext["tools"][string]["input"] {
  return walk(schema) as SessionContext["tools"][string]["input"]
}

function walk(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(walk)
  if (typeof node !== "object" || node === null) return node
  return Object.fromEntries(
    Object.entries(node).flatMap(([key, value]) => {
      if (key === "description" || key === "$schema") return []
      if ((key === "properties" || key === "$defs" || key === "definitions") && typeof value === "object" && value)
        return [[key, Object.fromEntries(Object.entries(value).map(([name, child]) => [name, walk(child)]))]]
      return [[key, walk(value)]]
    }),
  )
}
