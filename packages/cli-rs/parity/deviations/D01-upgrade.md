# D01: `upgrade` upgrades nothing

TypeScript: `agent upgrade` (alias `update`) updates the TypeScript CLI it is.

Rust: `rossa-native upgrade` never delegates and upgrades nothing (`crates/cli/src/commands/upgrade.rs`). Its
flags (`--method`, the version argument) parse as in TS, with TS's errors (P-CLI `D.1/upgrade-bad-method`). Past
them, it prints one message on stderr and exits 1. A release build says to download the newest `cli-rs-v` release
from GitHub and replace the whole folder, `rossa-native` and the `agent` beside it, which were tested together.
A source build (version `local`) says to rebuild it. Both end by saying that `agent upgrade` updates a
separate TypeScript install, not this one.

An `agent` on `PATH` or named by `ROSSA_AGENT_TS_BIN` is a separate TypeScript install, and `upgrade` never runs it.
Those lookups only find the binary that starts a server and runs the other delegated commands (D.1).

After the folder is replaced, the background service may still run an older `agent`. The next `rossa-native`
(TUI) or `rossa-native mini` restarts it on the new one, as TS's client does after `agent upgrade`
(`S03-never-replace`).

Reason: the user decided (native-upgrade, after U8 of dx-fresh) that `rossa-native upgrade` must not upgrade
something else. Delegating to an `agent` on `PATH` or in `ROSSA_AGENT_TS_BIN` would update a separate install. The
bundled `agent` cannot do it either: its updater does not recognise a folder unpacked from a release archive, and
it knows only ROSSA's own releases. The D.2 update flow replaces this.