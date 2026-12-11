import { Provider } from "../../provider.js"
import { rossa } from "../rossa.js"

export type Settings = Provider.SettingsOf<typeof rossa, "openai-transcription">

export const model = Provider.entrypoint(rossa, { api: "openai-transcription" })
