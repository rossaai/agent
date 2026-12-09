export * as RossaPark from "./park.js"

import { define } from "@rossa-agent/plugin/effect/plugin"
import { Effect, Stream } from "effect"
import { existsSync } from "node:fs"
import { RossaEnv } from "./env.js"

// Park mode lets a ROSSA Sprite freeze while the model works. Each Anthropic request goes out with a park ID; an API
// that answers 202 later POSTs the whole response to this process's loopback listener, which thaws the Sprite. The
// 202 itself stays open and silent until then; a frozen Sprite's open outbound call costs nothing. A Sprite task tells the Sprite when this process has local work.

const SPRITE_SOCKET = "/.sprite/api.sock"
const SPRITE_TASK = "http://sprite/v1/tasks/rossa-agent"
const SERVER_TURN_TASK = "http://sprite/v1/tasks/rossa-turn"
const TASK_REFRESH_MS = 60_000
// A Sprite bills each awake second, so the task goes right after a park. ROSSA's server is frozen with this process
// and reads any event it had not read yet at the next wake. After the last execution ends the server takes its own
// task as soon as it reads that end, and this one only has to outlast that.
const RELEASE_AFTER_PARK_MS = 20
const RELEASE_AFTER_END_MS = 250
// A Sprite pauses again about 100 ms after the response that woke it, so the task must exist before the callback is
// answered; the cap keeps a broken socket from hanging the callback.
const WAKE_CAP_MS = 1_000

export type Listener = ReturnType<typeof listen>

/** The loopback listener that receives parked responses at `POST /park/<id>`. */
export function listen(port: number, wake: () => Promise<void> = () => Promise.resolve()) {
  const waiters = new Map<string, (response: Response) => void>()
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port,
    fetch: async (request) => {
      const id = /^\/park\/([0-9a-f]{32})$/.exec(new URL(request.url).pathname)?.[1]
      const resolve = id === undefined || request.method !== "POST" ? undefined : waiters.get(id)
      if (id === undefined || resolve === undefined) return Response.json({ ok: false }, { status: 404 })
      waiters.delete(id)
      await wake()
      const status = Number(request.headers.get("x-rossa-park-status") ?? 200)
      const body = await request.text()
      resolve(
        status >= 200 && status < 300
          ? new Response(coalesce(body), { status: 200, headers: { "content-type": "text/event-stream" } })
          : new Response(body, { status, headers: { "content-type": "application/json" } }),
      )
      return Response.json({ ok: true })
    },
  })
  return {
    port: server.port ?? port,
    /** Waits for the response parked under `id`; registered before the request goes out, so no callback is missed. */
    wait: (id: string, signal?: AbortSignal) => {
      const { promise, resolve, reject } = Promise.withResolvers<Response>()
      // A wait that is forgotten and then aborted rejects with nobody listening.
      promise.catch(() => undefined)
      waiters.set(id, resolve)
      signal?.addEventListener("abort", () => {
        waiters.delete(id)
        reject(signal.reason)
      })
      return { response: promise, forget: () => waiters.delete(id) }
    },
    stop: () => server.stop(true),
  }
}

// The fields that carry a content block's streamed piece, by delta type.
const PIECES: Record<string, string> = { text_delta: "text", input_json_delta: "partial_json", thinking_delta: "thinking" }

/**
 * Joins each run of consecutive deltas of one content block into one delta. A parked answer arrives whole, so
 * hundreds of per-word events would each cross the stream pipeline for nothing.
 */
export function coalesce(sse: string) {
  if (!/^event:/m.test(sse)) return sse
  const out: string[] = []
  let open: { index: number; type: string; delta: Record<string, unknown>; data: Record<string, unknown> } | undefined
  const close = () => {
    if (open) out.push(`event: content_block_delta\ndata: ${JSON.stringify(open.data)}\n\n`)
    open = undefined
  }
  for (const event of sse.split(/\r?\n\r?\n/)) {
    if (!event.trim()) continue
    const data = /^data: ?(.*)$/m.exec(event)?.[1]
    const parsed = data && /^event: ?content_block_delta\r?$/m.test(event) ? parse(data) : undefined
    const delta = parsed?.delta
    const field = isRecord(delta) && typeof delta.type === "string" ? PIECES[delta.type] : undefined
    if (!parsed || !isRecord(delta) || !field || typeof parsed.index !== "number" || typeof delta[field] !== "string") {
      close()
      out.push(`${event}\n\n`)
      continue
    }
    if (open && open.index === parsed.index && open.type === delta.type) {
      open.delta[field] = `${open.delta[field]}${delta[field]}`
      continue
    }
    close()
    open = { index: parsed.index, type: delta.type as string, delta, data: parsed }
  }
  close()
  return out.join("")
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const parse = (text: string) => {
  try {
    const value: unknown = JSON.parse(text)
    return isRecord(value) ? value : undefined
  } catch {
    return undefined
  }
}

/**
 * Sends `request` with a park ID. A 202 answer parks it: `onParked` runs, and the returned response is the one the
 * callback delivers. Any other answer is returned untouched. Undefined when the request could not be sent.
 */
export async function send(
  listener: Listener,
  request: Request,
  options: { readonly callbackBase?: string; readonly signal?: AbortSignal; readonly onParked?: () => () => void },
) {
  const id = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("hex")
  const headers = new Headers(request.headers)
  headers.set("x-rossa-park-id", id)
  if (options.callbackBase)
    headers.set("x-rossa-park-callback", `${options.callbackBase.replace(/\/+$/, "")}/api/agent/park/${id}`)
  const parked = listener.wait(id, options.signal)
  const response = await fetch(request.url, {
    method: request.method,
    headers,
    body: await request.arrayBuffer(),
    signal: options.signal,
  }).catch(() => undefined)
  if (response?.status !== 202) {
    parked.forget()
    return response
  }
  const done = options.onParked?.()
  // The API keeps the 202 open until it has posted the answer, because its own work ends when this call ends. The body
  // stays empty apart from comment lines, unless the post failed: then the answer is in it.
  const kept = response.text().then(
    (text) =>
      text.replace(/^:.*$/gm, "").trim()
        ? new Response(text, { status: 200, headers: { "content-type": "text/event-stream" } })
        : parked.response,
    () => parked.response,
  )
  return Promise.race([parked.response, kept]).finally(() => {
    parked.forget()
    done?.()
  })
}

/** Holds the `rossa-agent` Sprite task while some running session is not waiting on a parked response. */
export function work(input: { readonly socket: string; readonly log: (message: string, cause: unknown) => void }) {
  const running = new Set<string>()
  const parked = new Map<string, number>()
  const state: { held: boolean; refresh?: Timer; release?: Timer; logged: boolean } = { held: false, logged: false }

  const call = (method: "PUT" | "DELETE") =>
    fetch(SPRITE_TASK, {
      method,
      unix: input.socket,
      ...(method === "PUT"
        ? { headers: { "content-type": "application/json" }, body: JSON.stringify({ expire: "5m" }) }
        : {}),
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Sprite task ${method} answered ${response.status}`)
      })
      .catch((cause) => {
        if (state.logged) return
        state.logged = true
        input.log("failed to update the Sprite task", cause)
      })

  // ROSSA's server holds this task from the moment it creates a run until this process holds its own.
  const takeOver = () =>
    fetch(SERVER_TURN_TASK, { method: "DELETE", unix: input.socket }).then(
      () => undefined,
      () => undefined,
    )

  const hold = () => {
    clearTimeout(state.release)
    state.release = undefined
    if (state.held) return Promise.resolve()
    state.held = true
    state.refresh = setInterval(() => void call("PUT"), TASK_REFRESH_MS)
    return call("PUT").then(takeOver)
  }

  const update = (delay: number) => {
    if (!existsSync(input.socket)) return
    const busy = Array.from(running).some((sessionID) => !parked.get(sessionID))
    if (busy) {
      void hold()
      return
    }
    if (!state.held || state.release) return
    state.release = setTimeout(() => {
      state.release = undefined
      state.held = false
      clearInterval(state.refresh)
      void call("DELETE")
      // ROSSA's server takes its 10 second task again when it answers a request of this run. This process had the
      // run the whole time, so that task would only keep the Sprite awake after the work is parked or done.
      void takeOver()
    }, delay)
  }

  return {
    /** Holds the task until the PUT returns (at most a second), before a parked response is answered. */
    wake: () => {
      if (!existsSync(input.socket)) return Promise.resolve()
      return Promise.race([hold(), Bun.sleep(WAKE_CAP_MS)])
    },
    started: (sessionID: string) => {
      running.add(sessionID)
      update(RELEASE_AFTER_PARK_MS)
    },
    ended: (sessionID: string) => {
      running.delete(sessionID)
      update(RELEASE_AFTER_END_MS)
    },
    /** Marks `sessionID` as waiting on a parked response; the returned function ends the wait. */
    park: (sessionID: string) => {
      parked.set(sessionID, (parked.get(sessionID) ?? 0) + 1)
      update(RELEASE_AFTER_PARK_MS)
      return () => {
        const count = (parked.get(sessionID) ?? 1) - 1
        if (count > 0) parked.set(sessionID, count)
        else parked.delete(sessionID)
        update(RELEASE_AFTER_PARK_MS)
      }
    },
  }
}

// One listener and one task per process: every Location's plugin instance shares them.
let shared: { readonly listener: Listener; readonly work: ReturnType<typeof work> } | undefined

export const Plugin = define({
  id: "rossa.park",
  effect: Effect.fn("RossaPark.Plugin")(function* (ctx) {
    const port = RossaEnv.parkPort()
    if (port === undefined) return
    const runFork = Effect.runForkWith(yield* Effect.context())
    shared ??= (() => {
      const task = work({
        socket: SPRITE_SOCKET,
        log: (message, cause) => runFork(Effect.logWarning(message, { cause })),
      })
      return { listener: listen(port, task.wake), work: task }
    })()
    const park = shared
    yield* ctx.session.hook(
      "http.request",
      (event) =>
        Effect.gen(function* () {
          if (event.request.method !== "POST" || !new URL(event.request.url).pathname.endsWith("/messages")) return
          // ROSSA's server keeps this file while a client is attached. A parked answer arrives in one piece, and an
          // attached client keeps the Sprite awake anyway, so a watched call streams the normal way.
          if (existsSync(`/tmp/rossa-agent-${port}.attended`)) return
          const response = yield* Effect.promise((signal) =>
            send(park.listener, event.request, {
              callbackBase: RossaEnv.parkCallbackBase(),
              signal,
              onParked: () => park.work.park(event.sessionID),
            }),
          )
          // A request that could not be sent goes out the normal way, so the usual transport error and retry apply.
          if (response) event.response = response
        }),
      { providerID: "anthropic" },
    )
    yield* ctx.event
      .subscribe({
        types: [
          "session.execution.started",
          "session.execution.succeeded",
          "session.execution.failed",
          "session.execution.interrupted",
        ],
      })
      .pipe(
        Stream.runForEach((event) =>
          Effect.sync(() =>
            event.type === "session.execution.started"
              ? park.work.started(event.data.sessionID)
              : park.work.ended(event.data.sessionID),
          ),
        ),
        Effect.forkScoped({ startImmediately: true }),
      )
  }),
})
