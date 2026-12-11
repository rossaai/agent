export * as Provider from "./provider.js"

import { Context, Effect, Layer, Option, Schema, Stream, Struct } from "effect"
import { Provider } from "@rossa-agent/schema/provider"
import { Model } from "@rossa-agent/schema/model"
import { makeLocationNode } from "@rossa-agent/util/effect/app-node"
import { HttpTimeout, type LanguageModel } from "@rossa-agent/ai/effect"
import { Npm } from "@rossa-agent/util/npm"
import type { DeepMutable } from "./schema.js"
import { importModule, resolveModule } from "@rossa-agent/util/runtime-import"
import { Bus } from "./bus.js"
import { Integration } from "./integration.js"
import { State } from "./state.js"
import { IntegrationConnection } from "./integration/connection.js"
import { Credential } from "@rossa-agent/schema/credential"
import { Location } from "./location.js"
import { freeze } from "immer"
import { AISDKNative } from "./aisdk-native.js"
import { RossaEnv } from "./rossa/env.js"

export { AISDK_PREFIX, aisdk, isAISDK, mergeHeaders, mergeOverlay, packageName } from "./aisdk-native.js"

export const ID = Provider.ID
export type ID = typeof ID.Type

export class LoadError extends Schema.TaggedError<LoadError>()("Provider.LoadError", {
  package: Schema.String,
  cause: Schema.Defect(),
}) {}

const packages = new Map<string, Promise<unknown>>()
const builtins = new Map<string, () => Promise<unknown>>([
  ["@rossa-agent/ai/providers/alibaba", () => import("@rossa-agent/ai/providers/alibaba")],
  ["@rossa-agent/ai/providers/alibaba/chat", () => import("@rossa-agent/ai/providers/alibaba/chat")],
  ["@rossa-agent/ai/providers/alibaba/messages", () => import("@rossa-agent/ai/providers/alibaba/messages")],
  ["@rossa-agent/ai/providers/alibaba/responses", () => import("@rossa-agent/ai/providers/alibaba/responses")],
  ["@rossa-agent/ai/providers/alibaba/images", () => import("@rossa-agent/ai/providers/alibaba/images")],
  ["@rossa-agent/ai/providers/alibaba/embeddings", () => import("@rossa-agent/ai/providers/alibaba/embeddings")],
  ["@rossa-agent/ai/providers/amazon-bedrock", () => import("@rossa-agent/ai/providers/amazon-bedrock")],
  ["@rossa-agent/ai/providers/amazon-bedrock/mantle", () => import("@rossa-agent/ai/providers/amazon-bedrock/mantle")],
  [
    "@rossa-agent/ai/providers/amazon-bedrock/mantle/chat",
    () => import("@rossa-agent/ai/providers/amazon-bedrock/mantle/chat"),
  ],
  [
    "@rossa-agent/ai/providers/amazon-bedrock/mantle/messages",
    () => import("@rossa-agent/ai/providers/amazon-bedrock/mantle/messages"),
  ],
  [
    "@rossa-agent/ai/providers/amazon-bedrock/mantle/responses",
    () => import("@rossa-agent/ai/providers/amazon-bedrock/mantle/responses"),
  ],
  ["@rossa-agent/ai/providers/anthropic", () => import("@rossa-agent/ai/providers/anthropic")],
  ["@rossa-agent/ai/providers/anthropic-compatible", () => import("@rossa-agent/ai/providers/anthropic-compatible")],
  ["@rossa-agent/ai/providers/azure", () => import("@rossa-agent/ai/providers/azure")],
  ["@rossa-agent/ai/providers/azure/chat", () => import("@rossa-agent/ai/providers/azure/chat")],
  ["@rossa-agent/ai/providers/azure/responses", () => import("@rossa-agent/ai/providers/azure/responses")],
  ["@rossa-agent/ai/providers/azure/images", () => import("@rossa-agent/ai/providers/azure/images")],
  ["@rossa-agent/ai/providers/azure/embeddings", () => import("@rossa-agent/ai/providers/azure/embeddings")],
  ["@rossa-agent/ai/providers/azure/messages", () => import("@rossa-agent/ai/providers/azure/messages")],
  ["@rossa-agent/ai/providers/baseten", () => import("@rossa-agent/ai/providers/baseten")],
  ["@rossa-agent/ai/providers/baseten/decisions", () => import("@rossa-agent/ai/providers/baseten/decisions")],
  ["@rossa-agent/ai/providers/byteplus/videos", () => import("@rossa-agent/ai/providers/byteplus/videos")],
  ["@rossa-agent/ai/providers/cerebras", () => import("@rossa-agent/ai/providers/cerebras")],
  ["@rossa-agent/ai/providers/cloudflare-ai-gateway", () => import("@rossa-agent/ai/providers/cloudflare-ai-gateway")],
  [
    "@rossa-agent/ai/providers/cloudflare-ai-gateway/decisions",
    () => import("@rossa-agent/ai/providers/cloudflare-ai-gateway/decisions"),
  ],
  ["@rossa-agent/ai/providers/cloudflare-workers-ai", () => import("@rossa-agent/ai/providers/cloudflare-workers-ai")],
  [
    "@rossa-agent/ai/providers/cloudflare-workers-ai/decisions",
    () => import("@rossa-agent/ai/providers/cloudflare-workers-ai/decisions"),
  ],
  [
    "@rossa-agent/ai/providers/cloudflare-workers-ai/images",
    () => import("@rossa-agent/ai/providers/cloudflare-workers-ai/images"),
  ],
  ["@rossa-agent/ai/providers/cohere", () => import("@rossa-agent/ai/providers/cohere")],
  ["@rossa-agent/ai/providers/cohere/chat", () => import("@rossa-agent/ai/providers/cohere/chat")],
  ["@rossa-agent/ai/providers/cohere/embeddings", () => import("@rossa-agent/ai/providers/cohere/embeddings")],
  ["@rossa-agent/ai/providers/deepgram/transcriptions", () => import("@rossa-agent/ai/providers/deepgram/transcriptions")],
  ["@rossa-agent/ai/providers/deepinfra", () => import("@rossa-agent/ai/providers/deepinfra")],
  ["@rossa-agent/ai/providers/deepinfra/embeddings", () => import("@rossa-agent/ai/providers/deepinfra/embeddings")],
  ["@rossa-agent/ai/providers/deepseek", () => import("@rossa-agent/ai/providers/deepseek")],
  ["@rossa-agent/ai/providers/digitalocean", () => import("@rossa-agent/ai/providers/digitalocean")],
  ["@rossa-agent/ai/providers/digitalocean/decisions", () => import("@rossa-agent/ai/providers/digitalocean/decisions")],
  ["@rossa-agent/ai/providers/digitalocean/embeddings", () => import("@rossa-agent/ai/providers/digitalocean/embeddings")],
  ["@rossa-agent/ai/providers/digitalocean/images", () => import("@rossa-agent/ai/providers/digitalocean/images")],
  ["@rossa-agent/ai/providers/digitalocean/responses", () => import("@rossa-agent/ai/providers/digitalocean/responses")],
  ["@rossa-agent/ai/providers/fireworks", () => import("@rossa-agent/ai/providers/fireworks")],
  ["@rossa-agent/ai/providers/fireworks/embeddings", () => import("@rossa-agent/ai/providers/fireworks/embeddings")],
  ["@rossa-agent/ai/providers/google", () => import("@rossa-agent/ai/providers/google")],
  ["@rossa-agent/ai/providers/google/decisions", () => import("@rossa-agent/ai/providers/google/decisions")],
  ["@rossa-agent/ai/providers/google/interactions", () => import("@rossa-agent/ai/providers/google/interactions")],
  ["@rossa-agent/ai/providers/google/embeddings", () => import("@rossa-agent/ai/providers/google/embeddings")],
  ["@rossa-agent/ai/providers/google/images", () => import("@rossa-agent/ai/providers/google/images")],
  ["@rossa-agent/ai/providers/google/speech", () => import("@rossa-agent/ai/providers/google/speech")],
  ["@rossa-agent/ai/providers/google/transcriptions", () => import("@rossa-agent/ai/providers/google/transcriptions")],
  ["@rossa-agent/ai/providers/google/videos", () => import("@rossa-agent/ai/providers/google/videos")],
  ["@rossa-agent/ai/providers/google-vertex", () => import("@rossa-agent/ai/providers/google-vertex")],
  ["@rossa-agent/ai/providers/google-vertex/chat", () => import("@rossa-agent/ai/providers/google-vertex/chat")],
  ["@rossa-agent/ai/providers/google-vertex/gemini", () => import("@rossa-agent/ai/providers/google-vertex/gemini")],
  [
    "@rossa-agent/ai/providers/google-vertex/interactions",
    () => import("@rossa-agent/ai/providers/google-vertex/interactions"),
  ],
  ["@rossa-agent/ai/providers/google-vertex/messages", () => import("@rossa-agent/ai/providers/google-vertex/messages")],
  ["@rossa-agent/ai/providers/google-vertex/mistral", () => import("@rossa-agent/ai/providers/google-vertex/mistral")],
  ["@rossa-agent/ai/providers/google-vertex/responses", () => import("@rossa-agent/ai/providers/google-vertex/responses")],
  ["@rossa-agent/ai/providers/google-vertex/embeddings", () => import("@rossa-agent/ai/providers/google-vertex/embeddings")],
  ["@rossa-agent/ai/providers/google-vertex/images", () => import("@rossa-agent/ai/providers/google-vertex/images")],
  ["@rossa-agent/ai/providers/google-vertex/speech", () => import("@rossa-agent/ai/providers/google-vertex/speech")],
  [
    "@rossa-agent/ai/providers/google-vertex/transcriptions",
    () => import("@rossa-agent/ai/providers/google-vertex/transcriptions"),
  ],
  ["@rossa-agent/ai/providers/google-vertex-messages", () => import("@rossa-agent/ai/providers/google-vertex-messages")],
  ["@rossa-agent/ai/providers/groq", () => import("@rossa-agent/ai/providers/groq")],
  ["@rossa-agent/ai/providers/meta", () => import("@rossa-agent/ai/providers/meta")],
  ["@rossa-agent/ai/providers/meta/chat", () => import("@rossa-agent/ai/providers/meta/chat")],
  ["@rossa-agent/ai/providers/meta/images", () => import("@rossa-agent/ai/providers/meta/images")],
  ["@rossa-agent/ai/providers/meta/messages", () => import("@rossa-agent/ai/providers/meta/messages")],
  ["@rossa-agent/ai/providers/meta/responses", () => import("@rossa-agent/ai/providers/meta/responses")],
  ["@rossa-agent/ai/providers/minimax", () => import("@rossa-agent/ai/providers/minimax")],
  ["@rossa-agent/ai/providers/minimax/chat", () => import("@rossa-agent/ai/providers/minimax/chat")],
  ["@rossa-agent/ai/providers/minimax/images", () => import("@rossa-agent/ai/providers/minimax/images")],
  ["@rossa-agent/ai/providers/minimax/messages", () => import("@rossa-agent/ai/providers/minimax/messages")],
  ["@rossa-agent/ai/providers/minimax/responses", () => import("@rossa-agent/ai/providers/minimax/responses")],
  ["@rossa-agent/ai/providers/minimax/videos", () => import("@rossa-agent/ai/providers/minimax/videos")],
  ["@rossa-agent/ai/providers/mistral", () => import("@rossa-agent/ai/providers/mistral")],
  ["@rossa-agent/ai/providers/moonshot", () => import("@rossa-agent/ai/providers/moonshot")],
  ["@rossa-agent/ai/providers/moonshot/chat", () => import("@rossa-agent/ai/providers/moonshot/chat")],
  ["@rossa-agent/ai/providers/moonshot/messages", () => import("@rossa-agent/ai/providers/moonshot/messages")],
  ["@rossa-agent/ai/providers/moonshot/responses", () => import("@rossa-agent/ai/providers/moonshot/responses")],
  ["@rossa-agent/ai/providers/openai", () => import("@rossa-agent/ai/providers/openai")],
  ["@rossa-agent/ai/providers/openai/chat", () => import("@rossa-agent/ai/providers/openai/chat")],
  ["@rossa-agent/ai/providers/openai/decisions", () => import("@rossa-agent/ai/providers/openai/decisions")],
  ["@rossa-agent/ai/providers/openai/responses", () => import("@rossa-agent/ai/providers/openai/responses")],
  ["@rossa-agent/ai/providers/openai/speech", () => import("@rossa-agent/ai/providers/openai/speech")],
  ["@rossa-agent/ai/providers/openai/transcriptions", () => import("@rossa-agent/ai/providers/openai/transcriptions")],
  ["@rossa-agent/ai/providers/openai/images", () => import("@rossa-agent/ai/providers/openai/images")],
  ["@rossa-agent/ai/providers/openai/embeddings", () => import("@rossa-agent/ai/providers/openai/embeddings")],
  ["@rossa-agent/ai/providers/openai-compatible", () => import("@rossa-agent/ai/providers/openai-compatible")],
  [
    "@rossa-agent/ai/providers/openai-compatible/responses",
    () => import("@rossa-agent/ai/providers/openai-compatible/responses"),
  ],
  ["@rossa-agent/ai/providers/openai-compatible/images", () => import("@rossa-agent/ai/providers/openai-compatible/images")],
  [
    "@rossa-agent/ai/providers/openai-compatible/decisions",
    () => import("@rossa-agent/ai/providers/openai-compatible/decisions"),
  ],
  [
    "@rossa-agent/ai/providers/openai-compatible/embeddings",
    () => import("@rossa-agent/ai/providers/openai-compatible/embeddings"),
  ],
  ["@rossa-agent/ai/providers/openai-compatible/speech", () => import("@rossa-agent/ai/providers/openai-compatible/speech")],
  [
    "@rossa-agent/ai/providers/openai-compatible/transcriptions",
    () => import("@rossa-agent/ai/providers/openai-compatible/transcriptions"),
  ],
  [
    "@rossa-agent/ai/providers/openai-compatible-responses",
    () => import("@rossa-agent/ai/providers/openai-compatible-responses"),
  ],
  ["@rossa-agent/ai/providers/rossa/decisions", () => import("@rossa-agent/ai/providers/rossa/decisions")],
  ["@rossa-agent/ai/providers/rossa/transcriptions", () => import("@rossa-agent/ai/providers/rossa/transcriptions")],
  ["@rossa-agent/ai/providers/openrouter", () => import("@rossa-agent/ai/providers/openrouter")],
  ["@rossa-agent/ai/providers/openrouter/decisions", () => import("@rossa-agent/ai/providers/openrouter/decisions")],
  ["@rossa-agent/ai/providers/openrouter/embeddings", () => import("@rossa-agent/ai/providers/openrouter/embeddings")],
  ["@rossa-agent/ai/providers/openrouter/images", () => import("@rossa-agent/ai/providers/openrouter/images")],
  ["@rossa-agent/ai/providers/openrouter/videos", () => import("@rossa-agent/ai/providers/openrouter/videos")],
  ["@rossa-agent/ai/providers/openrouter/responses", () => import("@rossa-agent/ai/providers/openrouter/responses")],
  ["@rossa-agent/ai/providers/togetherai", () => import("@rossa-agent/ai/providers/togetherai")],
  ["@rossa-agent/ai/providers/typesafe-ai/decisions", () => import("@rossa-agent/ai/providers/typesafe-ai/decisions")],
  ["@rossa-agent/ai/providers/venice", () => import("@rossa-agent/ai/providers/venice")],
  ["@rossa-agent/ai/providers/venice/responses", () => import("@rossa-agent/ai/providers/venice/responses")],
  ["@rossa-agent/ai/providers/volcengine/videos", () => import("@rossa-agent/ai/providers/volcengine/videos")],
  ["@rossa-agent/ai/providers/vercel-ai-gateway", () => import("@rossa-agent/ai/providers/vercel-ai-gateway")],
  ["@rossa-agent/ai/providers/vercel-ai-gateway/chat", () => import("@rossa-agent/ai/providers/vercel-ai-gateway/chat")],
  [
    "@rossa-agent/ai/providers/vercel-ai-gateway/messages",
    () => import("@rossa-agent/ai/providers/vercel-ai-gateway/messages"),
  ],
  [
    "@rossa-agent/ai/providers/vercel-ai-gateway/responses",
    () => import("@rossa-agent/ai/providers/vercel-ai-gateway/responses"),
  ],
  [
    "@rossa-agent/ai/providers/vercel-ai-gateway/decisions",
    () => import("@rossa-agent/ai/providers/vercel-ai-gateway/decisions"),
  ],
  ["@rossa-agent/ai/providers/vercel-ai-gateway/images", () => import("@rossa-agent/ai/providers/vercel-ai-gateway/images")],
  [
    "@rossa-agent/ai/providers/vercel-ai-gateway/embeddings",
    () => import("@rossa-agent/ai/providers/vercel-ai-gateway/embeddings"),
  ],
  ["@rossa-agent/ai/providers/xai", () => import("@rossa-agent/ai/providers/xai")],
  ["@rossa-agent/ai/providers/xai/images", () => import("@rossa-agent/ai/providers/xai/images")],
  ["@rossa-agent/ai/providers/xai/videos", () => import("@rossa-agent/ai/providers/xai/videos")],
  ["@rossa-agent/ai/providers/zai", () => import("@rossa-agent/ai/providers/zai")],
  ["@rossa-agent/ai/providers/zai/chat", () => import("@rossa-agent/ai/providers/zai/chat")],
  ["@rossa-agent/ai/providers/zai/images", () => import("@rossa-agent/ai/providers/zai/images")],
  ["@rossa-agent/ai/providers/zai-coding-plan", () => import("@rossa-agent/ai/providers/zai-coding-plan")],
  ["@rossa-agent/ai/providers/zai-coding-plan/chat", () => import("@rossa-agent/ai/providers/zai-coding-plan/chat")],
  ["@rossa-agent/ai/providers/zai-coding-plan/messages", () => import("@rossa-agent/ai/providers/zai-coding-plan/messages")],
  [
    "@rossa-agent/ai/providers/zai-coding-plan/responses",
    () => import("@rossa-agent/ai/providers/zai-coding-plan/responses"),
  ],
])

/** Native `@rossa-agent/ai/providers/*` entrypoints bundled with Core and loadable by name from config. */
export const builtinPackages: ReadonlySet<string> = new Set(builtins.keys())

/** What a provider package path exports: `model(modelID, settings)`. */
export interface Package {
  readonly model: (modelID: string, settings: Readonly<Record<string, unknown>>) => LanguageModel
}

export const loadPackage = Effect.fn("Provider.loadPackage")(function* (input: string, npm?: Npm.Interface) {
  const specifier = AISDKNative.packageName(input)
  const builtin = builtins.get(specifier)
  if (builtin) return yield* importPackage(specifier, specifier, builtin)
  const resolved = yield* Effect.sync(() => {
    if (specifier.startsWith("file://") || specifier.startsWith("@rossa-agent/ai/")) return specifier
    try {
      return import.meta.resolve(specifier)
    } catch {
      return undefined
    }
  })
  if (resolved) return yield* importPackage(specifier, resolved)
  if (!npm) {
    return yield* new LoadError({
      package: specifier,
      cause: new Error(`Provider package ${specifier} is not installed`),
    })
  }
  const parts = specifier.split("/")
  const root = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier)
  const installed = yield* npm.add(root).pipe(Effect.mapError((cause) => new LoadError({ package: specifier, cause })))
  const entrypoint = yield* Effect.try({
    try: () => resolveModule(specifier, installed.directory),
    catch: (cause) => new LoadError({ package: specifier, cause }),
  })
  return yield* importPackage(specifier, entrypoint)
})

const settingsKeys = Struct.keys(Provider.Settings.schema.fields)
const providerOnlyKeys = settingsKeys.filter((key) => !(key in Model.Settings.schema.fields))

/** The provider options: every settings key ROSSA doesn't read itself. */
export function nativeSettings(settings: Settings) {
  return Struct.omit(settings, settingsKeys)
}

/** Settings a model inherits from its provider. */
export function modelSettings(settings: Settings | undefined) {
  return settings && Struct.omit(settings, providerOnlyKeys)
}

const decodeTimeout = Schema.decodeUnknownOption(HttpTimeout)

/** Applied to `headerTimeout` when provider settings leave it unset or invalid. */
export const DEFAULT_TIMEOUT_MS = 300_000

/**
 * Replaces `DEFAULT_TIMEOUT_MS` for model families that can send no response headers for minutes: Gemini while it
 * thinks before a large tool call, and DeepSeek while a request waits in its queue.
 */
export const LONG_HEADER_TIMEOUT_MS = 600_000
const longHeaderFamilies = ["gemini", "deepseek"]

/**
 * Applied to `chunkTimeout` when provider settings leave it unset or invalid. Some providers, such as DeepSeek, have
 * specifically asked clients to allow at least 15 minutes, because their models can stream nothing for minutes while
 * they reason.
 */
export const DEFAULT_CHUNK_TIMEOUT_MS = 900_000

/** One timeout setting without a default; invalid values are dropped. */
export function timeout(value: unknown) {
  return Option.getOrUndefined(decodeTimeout(value))
}

/**
 * Request timeouts from provider settings, resolved for every route. `timeout` has no default. The model's catalog
 * `family` (`gemini-pro`, `deepseek-flash`, ...) picks the `headerTimeout` default.
 */
export function timeouts(settings: Readonly<Record<string, unknown>>, family?: string) {
  return {
    timeout: timeout(settings.timeout),
    // ROSSA: in park mode a parked request waits without a connection, so no timer may end that wait.
    headerTimeout:
      timeout(settings.headerTimeout) ??
      (RossaEnv.parkPort() ? false : undefined) ??
      (longHeaderFamilies.some((prefix) => family?.startsWith(prefix)) ? LONG_HEADER_TIMEOUT_MS : DEFAULT_TIMEOUT_MS),
    chunkTimeout: timeout(settings.chunkTimeout) ?? (RossaEnv.parkPort() ? false : DEFAULT_CHUNK_TIMEOUT_MS),
  }
}

const decodeEncoding = Schema.decodeUnknownOption(Provider.Encoding)

/** Request body encoding from provider or model settings; invalid values are dropped. */
export function encoding(settings: Readonly<Record<string, unknown>>) {
  return Option.getOrUndefined(decodeEncoding(settings.encoding))
}

const decodeTls = Schema.decodeUnknownOption(Provider.Tls)

/** Client certificate from provider settings. An empty `cert` or `key`, such as a missing `{file:}`, leaves it unset. */
export function tls(settings: Readonly<Record<string, unknown>>) {
  const value = Option.getOrUndefined(decodeTls(settings.tls))
  return value?.cert && value.key ? value : undefined
}

export const Request = Provider.Request
export type Request = Provider.Request

export const Compaction = Provider.Compaction
export type Compaction = Provider.Compaction

export const Cache = Provider.Cache
export type Cache = Provider.Cache

export const Transport = Provider.Transport
export type Transport = Provider.Transport

export const Settings = Provider.Settings
export type Settings = Provider.Settings

export const Info = Provider.Info
export type Info = Provider.Info

export type MutableInfo = DeepMutable<Info>

export { Event } from "@rossa-agent/schema/provider"

/** Provider metadata owns its drafts; model definitions remain immutable inputs. */
export type Definition = {
  readonly provider: Info
  readonly models: ReadonlyMap<Model.ID, Model.Info>
  readonly sourceConnection?: IntegrationConnection.Info
}

export interface Editor {
  readonly list: () => readonly Definition[]
  readonly get: (providerID: ID) => Definition | undefined
  readonly add: (definition: {
    readonly info: Info
    readonly models: readonly Model.Info[]
    readonly sourceConnection?: IntegrationConnection.Info
  }) => void
  readonly update: (providerID: ID, update: (provider: MutableInfo) => void) => void
  readonly remove: (providerID: ID) => void
  readonly models: {
    readonly set: (providerID: ID, models: readonly Model.Info[]) => void
    readonly update: (providerID: ID, modelID: Model.ID, update: (model: DeepMutable<Model.Info>) => void) => void
    readonly remove: (providerID: ID, modelID: Model.ID) => void
  }
}

export interface Snapshot {
  readonly records: ReadonlyMap<ID, Definition>
  readonly available: readonly Definition[]
  readonly providers: readonly Info[]
}

export interface Interface extends State.Transformable<Editor> {
  readonly get: (providerID: ID) => Effect.Effect<Info | undefined>
  readonly all: () => Effect.Effect<readonly Info[]>
  readonly available: () => Effect.Effect<readonly Info[]>
  /** Internal definition/access snapshot; raw model inventories never cross the HTTP API. */
  readonly snapshot: () => Effect.Effect<Snapshot>
}

export class Service extends Context.Service<Service, Interface>()("@rossa-agent/Provider") {}

// Every location references the same index for a shared immutable definition array.
const definitions = new WeakMap<readonly Model.Info[], Map<ID, ReadonlyMap<Model.ID, Model.Info>>>()
function index(providerID: ID, models: readonly Model.Info[]) {
  const indexes = definitions.get(models) ?? new Map<ID, ReadonlyMap<Model.ID, Model.Info>>()
  const cached = indexes.get(providerID)
  if (cached) return cached
  // Model shares these definitions without copying, so a foreign definition takes this provider's identity here.
  const result = freeze(
    new Map(models.map((model) => [model.id, model.providerID === providerID ? model : { ...model, providerID }])),
    true,
  )
  indexes.set(providerID, result)
  definitions.set(models, indexes)
  return result
}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const bus = yield* Bus.Service
    const integrations = yield* Integration.Service
    const location = yield* Location.Service
    const state = State.create<
      Map<
        ID,
        {
          provider: MutableInfo
          models: ReadonlyMap<Model.ID, Model.Info>
          sourceConnection?: IntegrationConnection.Info
        }
      >,
      Editor
    >({
      name: "provider",
      initial: () => new Map(),
      editor: (records) => {
        const maps = new WeakSet<ReadonlyMap<Model.ID, Model.Info>>()
        const models = new WeakSet<Model.Info>()
        const entry = (id: ID) => {
          const current = records.get(id)
          if (current) return current
          const added = { provider: Info.empty(id) as MutableInfo, models: new Map<Model.ID, Model.Info>() }
          records.set(id, added)
          maps.add(added.models)
          return added
        }
        const writable = (id: ID) => {
          const record = entry(id)
          if (maps.has(record.models)) return record.models as Map<Model.ID, Model.Info>
          const owned = new Map(record.models)
          record.models = owned
          maps.add(owned)
          return owned
        }
        return {
          list: () => Array.from(records.values()),
          get: (id) => records.get(id),
          add: (definition) => {
            records.set(definition.info.id, {
              provider: structuredClone(definition.info) as MutableInfo,
              models: index(definition.info.id, definition.models),
              sourceConnection: definition.sourceConnection,
            })
          },
          update: (id, update) => {
            const record = entry(id)
            update(record.provider)
            record.provider.id = id
            AISDKNative.rewrite(record.provider, {
              builtins: builtinPackages,
              specifier: record.provider.package,
              providerID: id,
              canonical: record.provider.canonical,
            })
          },
          remove: (id) => {
            records.delete(id)
          },
          models: {
            set: (id, values) => {
              entry(id).models = index(id, values)
            },
            update: (providerID, modelID, update) => {
              const record = entry(providerID)
              const target = writable(providerID)
              const current = target.get(modelID)
              const model = // An earlier add/set can publish and freeze an owned model within this fold.
                (
                  current && models.has(current) && !Object.isFrozen(current)
                    ? current
                    : current
                      ? structuredClone(current)
                      : Model.Info.default(providerID, modelID)
                ) as DeepMutable<Model.Info>
              update(model)
              model.id = modelID
              model.providerID = providerID
              AISDKNative.rewrite(model, {
                builtins: builtinPackages,
                specifier: model.package ?? record.provider.package,
                providerID,
                canonical: model.canonical ?? record.provider.canonical,
                modelID: model.modelID ?? modelID,
              })
              models.add(model)
              target.set(modelID, model)
            },
            remove: (providerID, modelID) => {
              if (!records.has(providerID)) return
              writable(providerID).delete(modelID)
            },
          },
        }
      },
      notify: () => notify,
    })
    // Registrations may outlive a borrowed service layer; their later disposal must
    // not query dependencies that have already closed.
    yield* Effect.addFinalizer(() => State.shutdown(state.reload()))
    let cached: { records: Snapshot["records"]; value: Snapshot } | undefined
    const snapshot = Effect.fn("Provider.snapshot")(function* () {
      while (true) {
        const revision = integrations.revision()
        const records = state.get()
        // Connection presence decides availability; resolving OAuth tokens belongs to execution.
        const connections = yield* integrations.list()
        // Either fold can disable a plugin that also contributed to the other domain.
        if (revision !== integrations.revision() || records !== state.get()) continue
        const byID = new Map(connections.map((integration) => [integration.id, integration]))
        const available = Array.from(records.values()).filter((record) => {
          if (record.provider.activation === "disabled") return false
          const integration = byID.get(record.provider.integrationID ?? Integration.ID.make(record.provider.id))
          // Never combine the previous account's discovered endpoints/models with a new connection.
          if (
            record.sourceConnection &&
            IntegrationConnection.key(record.sourceConnection) !==
              IntegrationConnection.key(integration?.connections[0])
          )
            return false
          if (record.provider.activation === "enabled") return true
          if (integration?.connections.length) return true
          return record.provider.integrationID === undefined && !integration
        })
        // A credential change that leaves the same definitions available is not a catalog change.
        if (
          cached?.records === records &&
          cached.value.available.length === available.length &&
          cached.value.available.every((record, index) => record === available[index])
        )
          return cached.value
        const value = freeze({ records, available, providers: available.map((record) => record.provider) }, true)
        cached = { records, value }
        return value
      }
    })
    let published: Snapshot | undefined
    const notify: Effect.Effect<void> = Effect.gen(function* () {
      const value = yield* snapshot()
      if (value === published) return
      published = value
      yield* bus.publish(
        Provider.Event.Updated,
        {},
        {
          location: { directory: location.directory, workspaceID: location.workspaceID },
        },
      )
    })
    yield* bus.subscribe([Integration.Event.Updated, Credential.Event.Switched]).pipe(
      Stream.runForEach(() => notify),
      Effect.forkScoped({ startImmediately: true }),
    )
    return Service.of({
      transform: state.transform,
      reload: state.reload,
      get: Effect.fn("Provider.get")((id) => Effect.sync(() => freeze(state.get().get(id)?.provider, true))),
      all: Effect.fn("Provider.all")(() =>
        Effect.sync(() => Array.from(state.get().values(), (record) => freeze(record.provider, true))),
      ),
      available: Effect.fn("Provider.available")(() => snapshot().pipe(Effect.map((value) => value.providers))),
      snapshot,
    })
  }),
)

export const node = makeLocationNode({ service: Service, layer, deps: [Bus.node, Integration.node, Location.node] })

const importPackage = Effect.fn("Provider.importPackage")(function* (
  specifier: string,
  entrypoint: string,
  load = () => importModule(entrypoint),
) {
  const module = yield* Effect.tryPromise({
    try: () => {
      const existing = packages.get(entrypoint)
      if (existing) return existing
      const loaded = load()
      packages.set(entrypoint, loaded)
      return loaded
    },
    catch: (cause) => new LoadError({ package: specifier, cause }),
  })
  if (typeof module !== "object" || module === null || typeof (module as { model?: unknown }).model !== "function") {
    return yield* new LoadError({
      package: specifier,
      cause: new Error(`Provider package ${specifier} does not export model(modelID, settings)`),
    })
  }
  return module as Package
})
