import type { FileSystem } from "@rossa-agent/core/filesystem"
import { Bus } from "@rossa-agent/core/bus"
import { Image } from "@rossa-agent/core/image"
import { LocationServiceMap } from "@rossa-agent/core/location-service-map"
import { makeLocationServiceMap } from "./location-service-map"
import type { LocationServices } from "@rossa-agent/core/location-services"
import { Plugin } from "@rossa-agent/core/plugin"
import { PluginHooks } from "@rossa-agent/core/plugin/hooks"
import { Skill } from "@rossa-agent/core/skill"
import type { Location } from "@rossa-agent/schema/location"
import { makeGlobalNode } from "@rossa-agent/util/effect/app-node"
import { LayerNode } from "@rossa-agent/util/effect/layer-node"
import { Effect, Layer } from "effect"

// Plain-prompt unit fixtures use virtual directories.
export const promptLocationNode = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      return yield* makeLocationServiceMap(
        (_ref: Location.Ref) =>
          LayerNode.compile(LayerNode.group([PluginHooks.node, Image.node, Skill.node, Plugin.node]), {
            replacements: [
              Bus.node.replace(Layer.succeed(Bus.Service, bus)),
              Plugin.node.replace(Layer.mock(Plugin.Service, { awaitActivation: Effect.void })),
            ],
          }) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [Bus.node],
})
