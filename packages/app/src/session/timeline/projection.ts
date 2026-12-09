import { createReactiveTimelineProjection } from "@rossa-agent/session-ui/timeline/projection"

export { reuseTimelineRows } from "@rossa-agent/session-ui/timeline/projection"

export function createTimelineProjection(input: Parameters<typeof createReactiveTimelineProjection>[0]) {
  return createReactiveTimelineProjection(input)
}
