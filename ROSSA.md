# ROSSA's agent

This repository is ROSSA's fork of [OpenCode](https://github.com/anomalyco/opencode). ROSSA (https://rossa.ai) runs the built `rossa-agent` binary as its own agent, named ROSSA, in headless mode only: `rossa-agent serve --hostname=127.0.0.1 --port=4096`. ROSSA's server talks to it over the `@opencode/client` HTTP API on loopback. The TUI, desktop app and web app are not shipped.

## What the fork changes

- **Branding.** The base prompt, binary name, `--version`, user agent, model request headers (`x-rossa-*`), provider attribution, MCP client name, MCP OAuth client metadata and the OAuth callback page say ROSSA.
- **No calls to OpenCode's services by default.** `serve` uses the bundled models snapshot unless `OPENCODE_MODELS_URL` is set.
- **Compact request profile** (`packages/core/src/rossa/compact.ts`), on by default, off with `ROSSA_AGENT_COMPACT=0`. It sends a short ROSSA prompt and five direct tools (`shell`, `read`, `write`, `edit`, `execute`); every other tool is found with `search(...)` inside `execute`.
- **Park mode** (`packages/core/src/rossa/park.ts`), on when `ROSSA_AGENT_PARK_PORT` is set. Anthropic requests carry `x-rossa-park-id` (and `x-rossa-park-callback` when `ROSSA_AGENT_PARK_CALLBACK_BASE` is set). An API that answers 202 delivers the response later to `POST 127.0.0.1:$ROSSA_AGENT_PARK_PORT/park/<id>`. The `rossa-agent` Sprite task is held through `/.sprite/api.sock` while a session has local work.

Deliberately unchanged, because they are code-level or loopback names: the `@opencode/*` package scope, `OPENCODE_*` environment variables, the config and data directories (`~/.config/opencode`, ...), the basic-auth user `opencode`, and the TUI, desktop and web packages.

## Branches

- `rossa` is the fork: upstream's release tag plus ROSSA's commits on top. Push here; never force-push.
- `dev` mirrors upstream's default branch and is never touched.

ROSSA's logic lives in new files under `packages/core/src/rossa/` and `packages/core/test/rossa/`. Upstream files only get hooks of a few lines.

## Merging a new upstream release

```sh
git fetch upstream --tags
git checkout rossa
git merge v<new-version>        # resolve conflicts in the files listed below only
cd packages/core && bun run typecheck && bun run test test/rossa
```

Then check that every hook below still sits where it decides what it claims to decide (`Tool.snapshot` placement, `SessionModelRequest.prepare` after the context hooks, `Provider.timeouts`).

## Building

Bun ^1.4.4 is required.

```sh
bun install
cd packages/cli
OPENCODE_CHANNEL=rossa OPENCODE_VERSION=<version>-rossa.<n> OPENCODE_TARGET=linux-x64 bun run script/build.ts --skip-web-ui
# packages/cli/dist/cli-linux-x64/bin/rossa-agent
```

## Upstream files the fork touches

| File | Why |
| --- | --- |
| `packages/cli/script/build.ts` | binary name, CLI name, compiled user agent |
| `packages/cli/src/server-process.ts` | models catalog fetch only with `OPENCODE_MODELS_URL` |
| `packages/core/src/app.ts` | user agent |
| `packages/core/src/generate.ts` | `x-rossa-session` on stateless generation |
| `packages/core/src/mcp/client.ts` | MCP client name fallback |
| `packages/core/src/mcp/oauth.ts` | MCP OAuth client metadata |
| `packages/core/src/oauth/page.ts` | OAuth callback page text and wordmark |
| `packages/core/src/plugin/internal.ts` | registers the park plugin |
| `packages/core/src/plugin/provider/attribution.ts` | attribution headers |
| `packages/core/src/plugin/provider/claude-agent/language-model/request-kind.ts` | reads `x-rossa-session-id` |
| `packages/core/src/plugin/skill.ts` | built-in skill descriptions |
| `packages/core/src/provider.ts` | no header or chunk timeout in park mode |
| `packages/core/src/session/model-request.ts` | `x-rossa-*` headers, compact rewrite hook |
| `packages/core/src/session/runner/prompt/system.txt` | base prompt names ROSSA |
| `packages/core/src/tool.ts` | compact tool placement hook |
| `packages/core/src/tool/plugin/opencode.ts` | namespace description |
| `packages/core/src/tool/plugin/webfetch.ts` | webfetch user agent |
| `packages/core/src/tool/plugin/websearch.ts` | permission question text |
| `packages/server/src/routes.ts` | MCP client name |
| `packages/core/test/preload.ts` | upstream tests run with the compact profile off |
| `packages/core/test/{app,generate,session-compaction,session-runner,session-title,tool-webfetch,tool-websearch}.test.ts`, `packages/core/test/mcp/oauth.test.ts` | expectations for the renamed strings |
