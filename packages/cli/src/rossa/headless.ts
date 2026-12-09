// ROSSA runs this binary headless on a machine that bills memory and CPU while awake. The file watcher and the
// in-process file index serve an editor's live view, which no ROSSA session has, so they start off; setting either
// variable to 0 turns it back on.
process.env.ROSSA_AGENT_DISABLE_FILEWATCHER ??= "1"
process.env.ROSSA_AGENT_DISABLE_FFF ??= "1"
