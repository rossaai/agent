#!/usr/bin/env bun
// Maps OpenCode's names to ROSSA's across a checkout. Deterministic and idempotent: the `rossa` branch is this
// script's output for an upstream release plus ROSSA's own commits, and a second run changes nothing.
// Usage: bun script/rossa-rebrand.ts [directory]   (defaults to the current directory; works on tracked files)

import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, renameSync, rmdirSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"

// Names of real third-party packages, binaries and data formats the code depends on. They keep their spelling.
const PROTECTED = [
  "@opencode/pty", // npm package (and its per-platform packages) that ships the PTY daemon
  "opencode-pty", // that daemon's executable name
  "OPENCODE_PTY_SOCKET_DIR", // read by that daemon
  "@opencode-ai/", // older npm scope of published packages
  "@textjs/opencode",
  '"opencodeDark"', // theme name defined by @textjs/react
  "vite-plugin-opencode",
  "opencodeai", // field name in the models.dev catalog format
  "opencode-link", // machine link handshake shared with upstream's worker binary
  "OpenCode mobile notifications", // push encryption context shared with upstream's mobile app
]

const FILE: Record<string, string> = { opencode: "agent", OPENCODE: "AGENT", OpenCode: "Agent" }
const DIRECTORY: Record<string, string> = { opencode: ".rossa-agent", OPENCODE: ".ROSSA-AGENT", OpenCode: ".Rossa-Agent" }

// Ordered: specific names first, then the case-preserving catch-alls.
const RULES: ReadonlyArray<readonly [RegExp, string | ((...match: string[]) => string)]> = [
  [/(?:github\.com\/)?(?:anomalyco|sst)\/opencode(?![\w-])/g, "rossaai/agent"],
  [/opencode(\\*)\.ai\b/g, "rossa$1.ai"],
  [/\b(opencode|OPENCODE|OpenCode)(\\*)\.(jsonc?|JSONC?|db|log)\b/g, (_: string, name: string, slash: string, ext: string) => `${FILE[name]}${slash}.${ext}`],
  // Directory names: the project's `.opencode`, the XDG and system directories, and the app directory constant.
  [/(?<![\w$\]).)?])(?<!\w\\)\.(opencode|OPENCODE|OpenCode)(?![\w])/g, (_: string, name: string) => DIRECTORY[name]!],
  [
    /(\.config|\.local\/share|\.local\/state|\.cache|Application Support|\/etc|ProgramData|\$?XDG_[A-Z_]+)([\\/]+)opencode\b/g,
    "$1$2rossa-agent",
  ],
  [/((?:\.config|\.local|share|state|\.cache|cache|Application Support|ProgramData)["'],\s*)(["'])opencode\2/g, "$1$2rossa-agent$2"],
  [/(\bconst app = )"opencode"/g, '$1"rossa-agent"'],
  [
    /\bopencode(?= (?:serve|run|auth|mcp|service|pair|api|debug|upgrade|uninstall|acp|models|stats|plugin|session|machine|mini|login|export|import|github|--))/g,
    "agent",
  ],
  [/`opencode`/g, "`agent`"],
  [/@opencode(\\?)\//g, "@rossa-agent$1/"],
  [/OPENCODE_/g, "ROSSA_AGENT_"],
  [/OPENCODE/g, "ROSSA"],
  [/OpenCode/g, "ROSSA"],
  [/Opencode/g, "Rossa"],
  [/openCode(?=[A-Z])/g, "rossa"],
  [/opencode/g, "rossa"],
]

// ROSSA's own files that name OpenCode on purpose (the merge procedure, the license notice), upstream data copied
// from third parties, and patches against third-party packages. A line marked `rossa-rebrand: keep` is left as is.
const KEEP = "rossa-rebrand: keep"
const SKIP = [
  /^LICENSE$/,
  /^ROSSA\.md$/,
  /^script\/rossa-rebrand\.ts$/,
  /^patches\//,
  /^packages\/core\/src\/models-dev\/snapshot\.txt$/,
]

export function map(text: string): string {
  if (text.includes(KEEP))
    return text
      .split("\n")
      .map((line) => (line.includes(KEEP) ? line : map(line)))
      .join("\n")
  const held: string[] = []
  let out = text
  for (const token of PROTECTED)
    out = out.replaceAll(token, () => `\u0000${held.push(token) - 1}\u0000`)
  for (const [pattern, replacement] of RULES) out = out.replace(pattern, replacement as string)
  return out.replace(/\u0000(\d+)\u0000/g, (_, index) => held[Number(index)]!)
}

const binary = (bytes: Buffer) => bytes.subarray(0, 8000).includes(0)
const integrity = (text: string) => (text.match(/sha512-[A-Za-z0-9+/=]+/g) ?? []).join("\n")

if (import.meta.main) {
  const root = path.resolve(process.argv[2] ?? ".")
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
    .split("\0")
    .filter((file) => file && !SKIP.some((pattern) => pattern.test(file)) && existsSync(path.join(root, file)))
  let edited = 0
  let moved = 0
  for (const file of files) {
    const full = path.join(root, file)
    const bytes = readFileSync(full)
    if (!binary(bytes)) {
      const before = bytes.toString("utf8")
      const after = map(before)
      if (after !== before) {
        if (file.endsWith(".lock") && integrity(after) !== integrity(before))
          throw new Error(`${file}: a package integrity hash would change`)
        writeFileSync(full, after)
        edited += 1
      }
    }
    const target = map(file)
    if (target === file) continue
    if (existsSync(path.join(root, target))) throw new Error(`${file} -> ${target}: target exists`)
    mkdirSync(path.dirname(path.join(root, target)), { recursive: true })
    renameSync(full, path.join(root, target))
    moved += 1
    // Drop directories the move left empty.
    for (let dir = path.dirname(full); dir.startsWith(root) && dir !== root; dir = path.dirname(dir)) {
      if (readdirSync(dir).length > 0) break
      rmdirSync(dir)
    }
  }
  console.log(`rossa-rebrand: ${edited} files edited, ${moved} files moved, ${files.length} files checked`)
}
