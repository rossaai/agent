#!/bin/sh
# Runs rossa-native against the elected rossa background service, as the root `dev:live` does for the
# TypeScript TUI: the dev storage channel, the service's URL, and its private password.
#
# Usage: script/live.sh [rossa-native arguments...]
set -eu

rs=$(cd "$(dirname "$0")/.." && pwd)
server=$(agent service status)
ROSSA_AGENT_PASSWORD=$(agent service get password)
ROSSA_AGENT_TUI_CHANNEL=dev
export ROSSA_AGENT_PASSWORD ROSSA_AGENT_TUI_CHANNEL
# Builds from the workspace so cargo reads .cargo/config.toml, then runs in the caller's directory.
(cd "$rs" && cargo build --quiet --bin rossa-native)
exec "$rs/target/debug/rossa-native" "$@" --server "$server"
