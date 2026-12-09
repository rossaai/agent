export * as RossaPark from "./park.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Effect, Stream } from "effect"
import { existsSync } from "node:fs"
import { RossaEnv } from "./env.js"

// Park mode lets a ROSSA Sprite freeze while the model works. Each Anthropic request goes out with a park ID; an API
// that answers 202 later POSTs the whole response to this process's loopback listener, which thaws the Sprite. Until
// then nothing here holds a connection open. A Sprite task tells the Sprite when this process has local work.

const SPRITE_SOCKET = "/.sprite/api.sock"
const SPRITE_TASK = "http://sprite/v1/tasks/rossa-agent"
const TASK_REFRESH_MS = 60_000
const TASK_RELEASE_MS = 150

export type Listener = ReturnType<typeof listen>

/** The loopback listener that receives parked responses at `POST /park/<id>`. */
export function listen(port: number) {
  const waiters = new Map<string, (response: Response) => void>()
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port,
    fetch: async (request) => {
      const id = /^\/park\/([0-9a-f]{32})$/.exec(new URL(request.url).pathname)?.[1]
      const resolve = id === undefined || request.method !== "POST" ? undefined : waiters.get(id)
      if (id === undefined || resolve === undefined) return Response.json({ ok: false }, { status: 404 })
      waiters.delete(id)
      const status = Number(request.headers.get("x-rossa-park-status") ?? 200)
      const body = await request.text()
      resolve(
        status >= 200 && status < 300
          ? new Response(body, { status: 200, headers: { "content-type": "text/event-stream" } })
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
  await response.body?.cancel()
  const done = options.onParked?.()
  return parked.response.finally(() => done?.())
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

  const update = () => {
    if (!existsSync(input.socket)) return
    const busy = Array.from(running).some((sessionID) => !parked.get(sessionID))
    if (busy) {
      clearTimeout(state.release)
      state.release = undefined
      if (state.held) return
      state.held = true
      void call("PUT")
      state.refresh = setInterval(() => void call("PUT"), TASK_REFRESH_MS)
      return
    }
    if (!state.held || state.release) return
    // The delay lets ROSSA's server read the last events before the Sprite may freeze.
    state.release = setTimeout(() => {
      state.release = undefined
      state.held = false
      clearInterval(state.refresh)
      void call("DELETE")
    }, TASK_RELEASE_MS)
  }

  return {
    started: (sessionID: string) => {
      running.add(sessionID)
      update()
    },
    ended: (sessionID: string) => {
      running.delete(sessionID)
      update()
    },
    /** Marks `sessionID` as waiting on a parked response; the returned function ends the wait. */
    park: (sessionID: string) => {
      parked.set(sessionID, (parked.get(sessionID) ?? 0) + 1)
      update()
      return () => {
        const count = (parked.get(sessionID) ?? 1) - 1
        if (count > 0) parked.set(sessionID, count)
        else parked.delete(sessionID)
        update()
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
    shared ??= {
      listener: listen(port),
      work: work({
        socket: SPRITE_SOCKET,
        log: (message, cause) => runFork(Effect.logWarning(message, { cause })),
      }),
    }
    const park = shared
    yield* ctx.session.hook(
      "http.request",
      (event) =>
        Effect.gen(function* () {
          if (event.request.method !== "POST" || !new URL(event.request.url).pathname.endsWith("/messages")) return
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
