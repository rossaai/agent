<p align="center">
  <a href="https://rossa.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="ROSSA logo">
    </picture>
  </a>
</p>
<p align="center">El agente de programación con IA de código abierto.</p>
<p align="center">
  <a href="https://rossa.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/@rossa-agent/cli"><img alt="npm" src="https://img.shields.io/npm/v/@rossa-agent/cli?style=flat-square" /></a>
  <a href="https://rossaai/agent/actions/workflows/release.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/rossaai/agent/release.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

[![ROSSA Terminal UI](services/site/public/v1/docs/assets/lander/screenshot.png)](https://rossa.ai)

---

### Instalación

```bash
# YOLO
curl -fsSL https://rossa.ai/v2/install | bash

# Gestores de paquetes
npm i -g @rossa-agent/cli@latest      # o bun/pnpm/yarn
brew install anomalyco/tap/rossa-v2 # macOS y Linux (recomendado, siempre al día)
brew install rossa              # macOS y Linux (fórmula oficial de brew, se actualiza menos)
sudo pacman -S rossa            # Arch Linux (Stable)
paru -S rossa-beta              # Arch Linux (Latest from AUR)
mise use -g rossa               # cualquier sistema
nix run github:rossaai/agent  # Nix
```

> [!TIP]
> Elimina versiones anteriores a 0.1.x antes de instalar.

### App de escritorio (BETA)

ROSSA también está disponible como aplicación de escritorio. Descárgala desde [rossa.ai/download](https://rossa.ai/download).

| Plataforma            | Descarga                           |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `rossa-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `rossa-desktop-mac-x64.dmg`     |
| Windows               | `rossa-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm`, o AppImage         |

```bash
# macOS (Homebrew)
brew install --cask rossa-desktop
```

#### Directorio de instalación

El script de instalación instala ROSSA en `$HOME/.rossa-agent/bin`.

### Agentes

ROSSA incluye dos agentes integrados que puedes alternar con la tecla `Tab`.

- **build** - Por defecto, agente con acceso completo para tareas de desarrollo
- **plan** - Agente de solo lectura para análisis y exploración de código
  - Deniega ediciones de archivos por defecto
  - Pide permiso antes de ejecutar comandos bash
  - Ideal para explorar codebases desconocidas o planificar cambios

Además, incluye un subagente **general** para búsquedas complejas y tareas de varios pasos.
Se usa internamente y se puede invocar con `@general` en los mensajes.

Más información sobre [agentes](https://rossa.ai/docs/agents).

### Documentación

Para más información sobre cómo configurar ROSSA, [**ve a nuestra documentación**](https://rossa.ai/docs).

### Contribuir

Si te interesa contribuir a ROSSA, lee nuestras [docs de contribución](./CONTRIBUTING.md) antes de enviar un pull request.

### Proyectos basados en ROSSA

Si estás trabajando en un proyecto basado en ROSSA y usas "rossa" como parte del nombre, por ejemplo, "rossa-dashboard" u "rossa-mobile", agrega una nota en tu README para aclarar que no está hecho por el equipo de ROSSA y que no está afiliado con nosotros de ninguna manera.

---

**Únete a nuestra comunidad** [Discord](https://discord.gg/rossa) | [X.com](https://x.com/rossa)
