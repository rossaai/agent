// `debug paths db` with a relative `ROSSA_AGENT_DB`, which resolves against the data directory.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "paths", "db"],
  env: { ROSSA_AGENT_DB: "../custom/./my.db" },
})
