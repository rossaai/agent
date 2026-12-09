<p align="center">
  <a href="https://rossa.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="ROSSA logo">
    </picture>
  </a>
</p>
<p align="center">Açık kaynaklı yapay zeka kodlama asistanı.</p>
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

### Kurulum

```bash
# YOLO
curl -fsSL https://rossa.ai/v2/install | bash

# Paket yöneticileri
npm i -g @rossa-agent/cli@latest      # veya bun/pnpm/yarn
brew install anomalyco/tap/rossa-v2 # macOS ve Linux (önerilir, her zaman güncel)
brew install rossa              # macOS ve Linux (resmi brew formülü, daha az güncellenir)
sudo pacman -S rossa            # Arch Linux (Stable)
paru -S rossa-beta              # Arch Linux (Latest from AUR)
mise use -g rossa               # Tüm işletim sistemleri
nix run github:rossaai/agent  # Nix
```

> [!TIP]
> Kurulumdan önce 0.1.x'ten eski sürümleri kaldırın.

### Masaüstü Uygulaması (BETA)

ROSSA ayrıca masaüstü uygulaması olarak da mevcuttur. [rossa.ai/download](https://rossa.ai/download) adresinden indirebilirsiniz.

| Platform              | İndirme                            |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `rossa-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `rossa-desktop-mac-x64.dmg`     |
| Windows               | `rossa-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm` veya AppImage       |

```bash
# macOS (Homebrew)
brew install --cask rossa-desktop
```

#### Kurulum Dizini (Installation Directory)

Kurulum betiği, ROSSA'u `$HOME/.rossa-agent/bin` dizinine kurar.

### Ajanlar

ROSSA, `Tab` tuşuyla aralarında geçiş yapabileceğiniz iki yerleşik (built-in) ajan içerir.

- **build** - Varsayılan, geliştirme çalışmaları için tam erişimli ajan
- **plan** - Analiz ve kod keşfi için salt okunur ajan
  - Varsayılan olarak dosya düzenlemelerini reddeder
  - Bash komutlarını çalıştırmadan önce izin ister
  - Tanımadığınız kod tabanlarını keşfetmek veya değişiklikleri planlamak için ideal

Ayrıca, karmaşık aramalar ve çok adımlı görevler için bir **genel** alt ajan bulunmaktadır.
Bu dahili olarak kullanılır ve mesajlarda `@general` ile çağrılabilir.

[Ajanlar](https://rossa.ai/docs/agents) hakkında daha fazla bilgi edinin.

### Dokümantasyon

ROSSA'u nasıl yapılandıracağınız hakkında daha fazla bilgi için [**dokümantasyonumuza göz atın**](https://rossa.ai/docs).

### Katkıda Bulunma

ROSSA'a katkıda bulunmak istiyorsanız, lütfen bir pull request göndermeden önce [katkıda bulunma dokümanlarımızı](./CONTRIBUTING.md) okuyun.

### ROSSA Üzerine Geliştirme

ROSSA ile ilgili bir proje üzerinde çalışıyorsanız ve projenizin adının bir parçası olarak "rossa" kullanıyorsanız (örneğin, "rossa-dashboard" veya "rossa-mobile"), lütfen README dosyanıza projenin ROSSA ekibi tarafından geliştirilmediğini ve bizimle hiçbir şekilde bağlantılı olmadığını belirten bir not ekleyin.

---

**Topluluğumuza katılın** [Discord](https://discord.gg/rossa) | [X.com](https://x.com/rossa)
