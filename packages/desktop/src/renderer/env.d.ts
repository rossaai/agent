import type { ElectronNative } from "../preload/types"

declare global {
  interface ImportMetaEnv {
    readonly ROSSA_AGENT_TEST_ONBOARDING: boolean
  }

  interface Window {
    electron: ElectronNative
  }
}
