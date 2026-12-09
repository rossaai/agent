export * as RossaCatalog from "./catalog.js"

// The models.dev catalog names this agent's provider packages under the upstream scope; they load under ROSSA's.
// The upstream company's own gateways are left out: ROSSA never routes a model through them.
const scope = '"@opencode/ai/' // rossa-rebrand: keep
const gateways = new Set(["opencode", "opencode-go"]) // rossa-rebrand: keep

export const text = (raw: string) => raw.replaceAll(scope, '"@rossa-agent/ai/')

export const omit = (catalog: Readonly<Record<string, unknown>>) =>
  Object.fromEntries(Object.entries(catalog).filter(([id]) => !gateways.has(id)))
