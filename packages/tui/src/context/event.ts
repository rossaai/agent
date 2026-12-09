import type { ROSSAEvent } from "@rossa-agent/client"
import { useClient } from "./client"

type EventMetadata = {
  directory: string | undefined
}
type ROSSAEventMap = { [Type in ROSSAEvent["type"]]: Extract<ROSSAEvent, { type: Type }> }

export function useEvent() {
  const client = useClient()

  function subscribe(handler: (event: ROSSAEvent, metadata: EventMetadata) => void) {
    return client.event.listen(({ details }) => {
      if (details.type === "server.connected") return
      handler(details, { directory: details.location?.directory })
    })
  }

  function on<T extends ROSSAEvent["type"]>(
    type: T,
    handler: (event: ROSSAEventMap[T], metadata: EventMetadata) => void,
  ) {
    return client.event.on(type, (event) => {
      handler(event, { directory: event.location?.directory })
    })
  }

  return {
    subscribe,
    on,
  }
}
