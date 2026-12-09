## [API](https://rossa.ai/docs/build/api)

ROSSA exposes an HTTP API from its server.

Use your built-in tools first (including `tools.rossa.*` and other Code Mode
namespaces in `search(...)`). Only fall back to `fetch("rossa:///api/...")`
for things they do not cover. It reaches this ROSSA server,
already signed in, and uses the session's directory. `current` in place of a
session ID names the calling session:

```js
const session = await (await fetch("rossa:///api/session/current")).json()
```

Read `skill://rossa/api.md` for the available endpoints, then the file it
points to for the group you need.
