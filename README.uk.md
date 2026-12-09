<p align="center">
  <a href="https://rossa.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="ROSSA logo">
    </picture>
  </a>
</p>
<p align="center">AI-агент для програмування з відкритим кодом.</p>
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

### Встановлення

```bash
# YOLO
curl -fsSL https://rossa.ai/v2/install | bash

# Менеджери пакетів
npm i -g @rossa-agent/cli@latest      # або bun/pnpm/yarn
brew install anomalyco/tap/rossa-v2 # macOS і Linux (рекомендовано, завжди актуально)
brew install rossa              # macOS і Linux (офіційна формула Homebrew, оновлюється рідше)
sudo pacman -S rossa            # Arch Linux (Stable)
paru -S rossa-beta              # Arch Linux (Latest from AUR)
mise use -g rossa               # Будь-яка ОС
nix run github:rossaai/agent  # Nix
```

> [!TIP]
> Перед встановленням видаліть версії старші за 0.1.x.

### Десктопний застосунок (BETA)

ROSSA також доступний як десктопний застосунок. Завантажуйте з [rossa.ai/download](https://rossa.ai/download).

| Платформа             | Завантаження                       |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `rossa-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `rossa-desktop-mac-x64.dmg`     |
| Windows               | `rossa-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm` або AppImage        |

```bash
# macOS (Homebrew)
brew install --cask rossa-desktop
```

#### Каталог встановлення

Скрипт встановлення встановлює ROSSA в `$HOME/.rossa-agent/bin`.

### Агенти

ROSSA містить два вбудовані агенти, між якими можна перемикатися клавішею `Tab`.

- **build** - Агент за замовчуванням із повним доступом для завдань розробки
- **plan** - Агент лише для читання для аналізу та дослідження коду
  - За замовчуванням забороняє редагування файлів
  - Запитує дозвіл перед запуском bash-команд
  - Ідеально підходить для дослідження незнайомих кодових баз або планування змін

Також доступний допоміжний агент **general** для складного пошуку та багатокрокових завдань.
Він використовується всередині системи й може бути викликаний у повідомленнях через `@general`.

Дізнайтеся більше про [agents](https://rossa.ai/docs/agents).

### Документація

Щоб дізнатися більше про налаштування ROSSA, [**перейдіть до нашої документації**](https://rossa.ai/docs).

### Внесок

Якщо ви хочете зробити внесок в ROSSA, будь ласка, прочитайте нашу [документацію для контриб'юторів](./CONTRIBUTING.md) перед надсиланням pull request.

### Проєкти на базі ROSSA

Якщо ви працюєте над проєктом, пов'язаним з ROSSA, і використовуєте "rossa" у назві, наприклад "rossa-dashboard" або "rossa-mobile", додайте примітку до свого README.
Уточніть, що цей проєкт не створений командою ROSSA і жодним чином не афілійований із нами.

---

**Приєднуйтеся до нашої спільноти** [Discord](https://discord.gg/rossa) | [X.com](https://x.com/rossa)
