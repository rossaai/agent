import { Provider } from "../../provider.js"
import { rossa } from "../rossa.js"

export type Settings = Provider.SettingsOf<typeof rossa, "system-one">

export const model = Provider.entrypoint(rossa, { api: "system-one" })
