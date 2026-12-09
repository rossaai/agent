// Every ROSSA install command the site shows: the home install row, the Terminal, Mini and SDK
// pages, the docs, llms.txt, the view-source comment, voice answers and the console API.
// Checked on 5 Nov 2026 against the release workflow on origin/dev (.github/release/publish-npm.sh,
// publish-homebrew.sh, publish-aur.sh, the repo's install script) and the live registries, where each
// one installed ROSSA 2.2.5:
// - npm: @rossa-agent/cli, dist-tag latest = 2.2.5. Its postinstall links the platform binary, so Bun
//   needs --trust and pnpm needs --allow-build. mise resolves `agent` to npm:@rossa-agent/cli.
// - https://rossa.ai/v2/install reads rossa.ai/update/api/latest/cli/npm (@rossa-agent/cli 2.2.5).
// - Homebrew: anomalyco/tap/rossa-v2 = 2.2.5. AUR: rossa-beta = 2.2.5-1.
// ROSSA 1 still lives under the old names: the rossa-ai npm package (1.19.5),
// https://rossa.ai/install, anomalyco/tap/rossa (1.19.5) and the rossa-bin AUR package
// (1.19.5). test/install-commands.test.ts keeps them out of the site.

/** The home install row, the Terminal and Mini pages, llms.txt, the console API and the view-source comment. */
export const installs = [
  { id: "curl", name: "Script", command: "curl -fsSL https://rossa.ai/v2/install | bash" },
  { id: "npm", name: "npm", command: "npm install -g @rossa-agent/cli" },
  { id: "bun", name: "Bun", command: "bun install -g --trust @rossa-agent/cli" },
  { id: "brew", name: "Homebrew", command: "brew install anomalyco/tap/rossa-v2" },
  { id: "paru", name: "AUR", command: "paru -S rossa-beta" },
] as const

/** The docs intro's install tabs: every channel that installs ROSSA 2. */
export const docsInstalls = [
  { label: "curl", code: installs[0].command },
  { label: "homebrew", code: installs[3].command },
  { label: "npm", code: installs[1].command },
  { label: "bun", code: installs[2].command },
  { label: "pnpm", code: "pnpm add -g --allow-build=@rossa-agent/cli @rossa-agent/cli" },
  { label: "yarn", code: "yarn global add @rossa-agent/cli" },
  { label: "vite+", code: "vp install -g @rossa-agent/cli" },
  { label: "aur", code: installs[4].command },
  { label: "mise", code: "mise use -g rossa" },
]

/** The v2 SDK (@rossa-agent/sdk, dist-tag latest = 2.2.5). */
export const sdkInstalls = [
  { id: "npm", command: "npm i @rossa-agent/sdk" },
  { id: "bun", command: "bun add @rossa-agent/sdk" },
] as const

/** The desktop app's Homebrew cask (rossa-desktop = 2.2.5). */
export const desktopInstall = { id: "cask", command: "brew install --cask rossa-desktop" }
