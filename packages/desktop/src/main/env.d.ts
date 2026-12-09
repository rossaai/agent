interface ImportMetaEnv {
  readonly ROSSA_AGENT_CHANNEL: string
  readonly ROSSA_AGENT_VERSION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
