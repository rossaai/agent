import { afterEach, describe, expect, test } from "bun:test"
import { RossaPark } from "@rossa-agent/core/rossa/park"

const SSE = 'event: message_stop\ndata: {"type":"message_stop"}\n\n'

// A stand-in for the model API: it parks a request that carries a park ID when `parks` is true.
function api(parks: boolean) {
  const seen = Promise.withResolvers<{ id: string; callback: string | null; body: string }>()
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: async (request) => {
      const id = request.headers.get("x-rossa-park-id")
      seen.resolve({ id: id ?? "", callback: request.headers.get("x-rossa-park-callback"), body: await request.text() })
      if (parks && id) return new Response(null, { status: 202 })
      return Response.json({ streamed: true })
    },
  })
  return { url: `http://127.0.0.1:${server.port}/v1/messages`, seen: seen.promise, stop: () => server.stop(true) }
}

const cleanup: Array<() => void> = []
afterEach(() => cleanup.splice(0).forEach((stop) => stop()))

function setup(parks: boolean, wake?: () => Promise<void>) {
  const listener = RossaPark.listen(0, wake)
  const model = api(parks)
  cleanup.push(listener.stop, model.stop)
  const request = new Request(model.url, { method: "POST", body: '{"stream":true}' })
  return { listener, model, request }
}

const callback = (listener: RossaPark.Listener, id: string, body: string, headers: Record<string, string> = {}) =>
  fetch(`http://127.0.0.1:${listener.port}/park/${id}`, { method: "POST", body, headers })

describe("RossaPark.send", () => {
  test("waits for a 202 answer's callback and streams its body", async () => {
    const parked: string[] = []
    // The Sprite task must be held before the callback is answered, or the Sprite pauses again.
    const { listener, model, request } = setup(true, async () => {
      parked.push("wake")
    })
    const response = RossaPark.send(listener, request, {
      callbackBase: "https://env.example/",
      onParked: () => {
        parked.push("start")
        return () => parked.push("end")
      },
    })
    const seen = await model.seen
    expect(seen.id).toMatch(/^[0-9a-f]{32}$/)
    expect(seen.callback).toBe(`https://env.example/api/agent/park/${seen.id}`)
    expect(seen.body).toBe('{"stream":true}')
    const answer = await callback(listener, seen.id, SSE)
    expect(answer.status).toBe(200)
    expect(await answer.json()).toEqual({ ok: true })
    const result = await response
    expect(result?.status).toBe(200)
    expect(result?.headers.get("content-type")).toBe("text/event-stream")
    expect(await result?.text()).toBe(SSE)
    expect(parked).toEqual(["start", "wake", "end"])
  })

  test("passes any other answer through untouched", async () => {
    const { listener, model, request } = setup(false)
    const result = await RossaPark.send(listener, request, {})
    expect(result?.status).toBe(200)
    expect(await result?.json()).toEqual({ streamed: true })
    // The ID is forgotten, so a late callback for it is unknown.
    expect((await callback(listener, (await model.seen).id, SSE)).status).toBe(404)
  })

  test("resolves with the error status and body a callback reports", async () => {
    const { listener, model, request } = setup(true)
    const response = RossaPark.send(listener, request, {})
    const error = '{"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}'
    await callback(listener, (await model.seen).id, error, { "x-rossa-park-status": "529" })
    const result = await response
    expect(result?.status).toBe(529)
    expect(await result?.text()).toBe(error)
  })

  test("answers 404 for an unknown park ID", async () => {
    const { listener } = setup(true)
    const answer = await callback(listener, "0".repeat(32), SSE)
    expect(answer.status).toBe(404)
  })
})

describe("RossaPark.coalesce", () => {
  const event = (type: string, data: object) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`
  const delta = (index: number, value: object) => event("content_block_delta", { index, delta: value })

  test("joins each run of one block's deltas and keeps every other event", () => {
    const sse = [
      event("message_start", { message: { id: "m" } }),
      event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }),
      delta(0, { type: "text_delta", text: "Hello " }),
      delta(0, { type: "text_delta", text: "there " }),
      delta(0, { type: "text_delta", text: "world" }),
      event("content_block_stop", { index: 0 }),
      event("content_block_start", { index: 1, content_block: { type: "tool_use", id: "t", name: "shell" } }),
      delta(1, { type: "input_json_delta", partial_json: '{"command":' }),
      delta(1, { type: "input_json_delta", partial_json: '"true"}' }),
      event("content_block_stop", { index: 1 }),
      event("message_stop", {}),
    ].join("")
    expect(RossaPark.coalesce(sse)).toBe(
      [
        event("message_start", { message: { id: "m" } }),
        event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }),
        delta(0, { type: "text_delta", text: "Hello there world" }),
        event("content_block_stop", { index: 0 }),
        event("content_block_start", { index: 1, content_block: { type: "tool_use", id: "t", name: "shell" } }),
        delta(1, { type: "input_json_delta", partial_json: '{"command":"true"}' }),
        event("content_block_stop", { index: 1 }),
        event("message_stop", {}),
      ].join(""),
    )
  })

  test("leaves deltas it does not know and a body that is not event data as they are", () => {
    const signature = delta(0, { type: "signature_delta", signature: "abc" })
    expect(RossaPark.coalesce(signature + signature)).toBe(signature + signature)
    expect(RossaPark.coalesce('{"type":"message"}')).toBe('{"type":"message"}')
  })
})
