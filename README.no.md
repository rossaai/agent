<p align="center">
  <a href="https://rossa.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="ROSSA logo">
    </picture>
  </a>
</p>
<p align="center">AI-kodeagent med åpen kildekode.</p>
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

### Installasjon

```bash
# YOLO
curl -fsSL https://rossa.ai/v2/install | bash

# Pakkehåndterere
npm i -g @rossa-agent/cli@latest      # eller bun/pnpm/yarn
brew install anomalyco/tap/rossa-v2 # macOS og Linux (anbefalt, alltid oppdatert)
brew install rossa              # macOS og Linux (offisiell brew-formel, oppdateres sjeldnere)
sudo pacman -S rossa            # Arch Linux (Stable)
paru -S rossa-beta              # Arch Linux (Latest from AUR)
mise use -g rossa               # alle OS
nix run github:rossaai/agent  # Nix
```

> [!TIP]
> Fjern versjoner eldre enn 0.1.x før du installerer.

### Desktop-app (BETA)

ROSSA er også tilgjengelig som en desktop-app. Last ned fra [rossa.ai/download](https://rossa.ai/download).

| Plattform             | Nedlasting                         |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `rossa-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `rossa-desktop-mac-x64.dmg`     |
| Windows               | `rossa-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm` eller AppImage      |

```bash
# macOS (Homebrew)
brew install --cask rossa-desktop
```

#### Installasjonsmappe

Installasjonsskriptet installerer ROSSA i `$HOME/.rossa-agent/bin`.

### Agents

ROSSA har to innebygde agents du kan bytte mellom med `Tab`-tasten.

- **build** - Standard, agent med full tilgang for utviklingsarbeid
- **plan** - Skrivebeskyttet agent for analyse og kodeutforsking
  - Nekter filendringer som standard
  - Spør om tillatelse før bash-kommandoer
  - Ideell for å utforske ukjente kodebaser eller planlegge endringer

Det finnes også en **general**-subagent for komplekse søk og flertrinnsoppgaver.
Den brukes internt og kan kalles via `@general` i meldinger.

Les mer om [agents](https://rossa.ai/docs/agents).

### Dokumentasjon

For mer info om hvordan du konfigurerer ROSSA, [**se dokumentasjonen**](https://rossa.ai/docs).

### Bidra

Hvis du vil bidra til ROSSA, les [contributing docs](./CONTRIBUTING.md) før du sender en pull request.

### Bygge på ROSSA

Hvis du jobber med et prosjekt som er relatert til ROSSA og bruker "rossa" som en del av navnet; for eksempel "rossa-dashboard" eller "rossa-mobile", legg inn en merknad i README som presiserer at det ikke er bygget av ROSSA-teamet og ikke er tilknyttet oss på noen måte.

---

**Bli med i fellesskapet** [Discord](https://discord.gg/rossa) | [X.com](https://x.com/rossa)
