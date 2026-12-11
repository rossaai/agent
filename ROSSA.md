# ROSSA's agent

This repository is ROSSA's agent, a fork of [OpenCode](https://github.com/anomalyco/opencode) by ROSSA AI, LLC. ROSSA (https://rossa.ai) runs the built `agent` binary in headless mode only: `agent serve --hostname=127.0.0.1 --port=4096`. ROSSA's server talks to it over the `@rossa-agent/client` HTTP API on loopback. The TUI, desktop app and web app are not shipped.

## Names

`script/rossa-rebrand.ts` maps every upstream name in the tree. Nothing the agent prints or sends names the upstream project or company.

| Thing | Name |
| --- | --- |
| Binary and CLI | `agent` (`agent --version` prints `agent v<version>`) |
| Product and company | ROSSA, ROSSA AI, LLC, https://rossa.ai |
| Config directory | `~/.config/rossa-agent/`, files `agent.json` and `agent.jsonc`; project directory `.rossa-agent/` |
| Data directory | `~/.local/share/rossa-agent/`, database `agent.db` on every release channel, log `log/agent.log` |
| Environment | `ROSSA_AGENT_<X>` |
| Package scope | `@rossa-agent/*` |
| Model request headers | `x-rossa-*` |
| Basic-auth user | `rossa` |

Data written by an upstream build under `~/.local/share/opencode` is not moved.

### What stays accepted from the upstream agent

ROSSA's server still starts this binary with its adapter for the upstream agent. These are accepted and never sent on:

- `packages/cli/src/rossa/legacy-env.ts`: each `OPENCODE_<X>` becomes `ROSSA_AGENT_<X>` when that is unset, and is then removed, so child processes never see it.
- `packages/server/src/rossa/legacy.ts`: the basic-auth user `opencode`, and inbound `x-opencode-*` headers, which become `x-rossa-*`.

### What keeps an upstream name, and why

The rebrand script leaves a name alone when it belongs to someone else or to a format: third-party packages (`@opencode-ai/*`, `opencode-pty` and its `OPENCODE_PTY_SOCKET_DIR`, `@textjs/opencode`, `vite-plugin-opencode`), the models.dev catalog field `opencodeai`, and the byte strings pinned by the machine-link and push crypto. A line carrying `rossa-rebrand: keep` is also left alone. `LICENSE` keeps the original copyright line.

## What the fork changes

- **No calls to the upstream company's services.** `serve` uses the bundled models snapshot unless `ROSSA_AGENT_MODELS_URL` is set. The upstream Console, Zen and Go provider is not registered, its models are dropped from the catalog (`packages/core/src/rossa/catalog.ts`), and the built-in skills that point at upstream's docs are not registered. Telemetry exports only to a configured OTLP endpoint; the updater runs only in the TUI and `upgrade`, which ROSSA does not ship.
- **Headless defaults** (`packages/cli/src/rossa/headless.ts`). The file watcher and the in-process file index are off; `ROSSA_AGENT_DISABLE_FILEWATCHER=0` or `ROSSA_AGENT_DISABLE_FFF=0` turns them back on. Per-step git snapshots (undo and revert) are off unless `ROSSA_AGENT_SNAPSHOTS=1` or config `snapshots: true`.
- **Compact request profile** (`packages/core/src/rossa/compact.ts`), on by default, off with `ROSSA_AGENT_COMPACT=0`. It sends a short ROSSA prompt and five direct tools (`shell`, `read`, `write`, `edit`, `execute`); every other tool is found with `search(...)` inside `execute`.
- **Park mode** (`packages/core/src/rossa/park.ts`), on when `ROSSA_AGENT_PARK_PORT` is set. Anthropic requests carry `x-rossa-park-id` (and `x-rossa-park-callback` when `ROSSA_AGENT_PARK_CALLBACK_BASE` is set). An API that answers 202 delivers the response later to `POST 127.0.0.1:$ROSSA_AGENT_PARK_PORT/park/<id>`. The delivered stream is merged into one delta per content block before it is parsed. The `rossa-agent` Sprite task is held through `/.sprite/api.sock` while a session has local work.

## Branches

- `rossa` is the fork: upstream's release tag, rebranded, plus ROSSA's commits on top. Push here; never force-push.
- `dev` mirrors upstream's default branch and is never touched.

ROSSA's logic lives in new files under `packages/*/src/rossa/` and `packages/core/test/rossa/`. Upstream files only get hooks of a few lines.

## Merging a new upstream release

Each upstream release is rebranded on its own commit, whose parents are the previous rebrand commit and the upstream tag. Merging that commit into `rossa` then only carries upstream's real changes, already renamed. The last rebrand commit is `3ad193f468` (OpenCode v2.5.1).

```sh
git fetch upstream --tags
git checkout -b rebrand-v<new> <last rebrand commit>
git merge --no-commit -s ours v<new>          # record the tag as a parent
git read-tree --reset -u v<new>               # take the tag's tree as it is
git show rossa:script/rossa-rebrand.ts > ../rossa-rebrand.ts
bun ../rossa-rebrand.ts .                     # rename the tag's tree
git add -A && git commit -m "chore: rebrand OpenCode v<new> for ROSSA"
bun ../rossa-rebrand.ts .                     # must print "0 files edited, 0 files moved"
git checkout rossa
git merge rebrand-v<new>                      # resolve conflicts in the files listed below only
bun script/rossa-rebrand.ts                   # renames any new upstream text ROSSA's commits brought back
bun install --frozen-lockfile
cd packages/core && bun run typecheck && bun run test test/rossa
```

Then check that every hook below still sits where it decides what it claims to decide (`Tool.snapshot` placement, `SessionModelRequest.prepare` after the context hooks, `Provider.timeouts`), and update the last rebrand commit above.

When the script meets a new upstream name it does not map well, add a rule or a protected string to the script, not a hand edit.

## Building

Bun ^1.4.4 is required.

```sh
bun install
cd packages/cli
ROSSA_AGENT_CHANNEL=rossa ROSSA_AGENT_VERSION=<version>-rossa.<n> ROSSA_AGENT_TARGET=linux-x64 bun run script/build.ts --skip-web-ui
# packages/cli/dist/cli-linux-x64/bin/agent
```

## Upstream files the fork touches by hand

Every file is also renamed by the script; this table lists only the hand changes.

| File | Why |
| --- | --- |
| `packages/cli/script/build.ts` | binary name, CLI name, compiled user agent |
| `packages/cli/src/database-path.ts` | one database name on every channel |
| `packages/cli/src/index.ts` | imports the legacy environment and headless defaults first |
| `packages/cli/src/server-process.ts` | models catalog fetch only with `ROSSA_AGENT_MODELS_URL` |
| `packages/core/src/app.ts` | user agent |
| `packages/core/src/generate.ts` | `x-rossa-session` on stateless generation |
| `packages/core/src/mcp/client.ts` | MCP client name fallback |
| `packages/core/src/mcp/oauth.ts` | MCP OAuth client metadata |
| `packages/core/src/models-dev.ts` | catalog decode goes through `RossaCatalog` |
| `packages/core/src/oauth/page.ts` | OAuth callback page text and wordmark |
| `packages/core/src/plugin/internal.ts` | registers the park plugin, drops the built-in skills |
| `packages/core/src/plugin/provider.ts` | drops the upstream gateway provider |
| `packages/core/src/plugin/provider/attribution.ts` | attribution headers |
| `packages/core/src/plugin/provider/claude-agent/language-model/request-kind.ts` | reads `x-rossa-session-id` |
| `packages/core/src/plugin/skill.ts` | built-in skill descriptions |
| `packages/core/src/provider.ts` | no header or chunk timeout in park mode |
| `packages/core/src/session/model-request.ts` | `x-rossa-*` headers, compact rewrite hook |
| `packages/core/src/session/runner/prompt/system.txt` | base prompt names ROSSA |
| `packages/core/src/snapshot.ts` | snapshots start off |
| `packages/core/src/tool.ts` | compact tool placement hook |
| `packages/core/src/tool/plugin/rossa.ts` | namespace description |
| `packages/core/src/tool/plugin/webfetch.ts` | webfetch user agent |
| `packages/core/src/tool/plugin/websearch.ts` | permission question text |
| `packages/server/src/auth.ts` | accepts the legacy basic-auth user |
| `packages/server/src/process.ts` | accepts legacy headers |
| `packages/server/src/routes.ts` | MCP client name |
| `packages/core/test/preload.ts` | upstream tests run with the compact profile off and snapshots on |
| `packages/core/test/{app,generate,session-compaction,session-runner,session-store,session-title,tool-model-policy,tool-webfetch,tool-websearch}.test.ts`, `packages/core/test/mcp/oauth.test.ts`, `packages/core/test/plugin/supervisor.test.ts` | expectations for the renamed strings and removed plugins |
