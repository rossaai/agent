#!/usr/bin/env bash
# render-winget.sh <sign-windows dir> <sign-desktop-windows-installer dir> <out dir>: writes the WinGet manifests for
# Anomaly.ROSSA and Anomaly.ROSSA.Desktop. Submission to microsoft/winget-pkgs is paused until the packages
# are accepted, so the workflow only uploads them.
. "$(dirname "$0")/lib.sh"

cli=$1 desktop=$2 out=$3
sum() { sha256 "$1" | cut -c1-64 | tr a-f A-F; }
base="https://rossa.ai/files/bin/$ROSSA_AGENT_VERSION"
date=$(date -u +%F)
header() {
  printf '# yaml-language-server: $schema=https://aka.ms/winget-manifest.%s.1.12.0.schema.json\n\nPackageIdentifier: %s\nPackageVersion: %s\n' \
    "$2" "$1" "$ROSSA_AGENT_VERSION"
}
footer() { printf 'ManifestType: %s\nManifestVersion: 1.12.0\n' "$1"; }
manifests() {
  local id=$1 name=$2 description=$3 moniker=$4
  shift 4
  mkdir -p "$out/$id"
  { header "$id" version; echo "DefaultLocale: en-US"; footer version; } > "$out/$id/$id.yaml"
  { header "$id" installer; printf '%s\n' "$@" "ReleaseDate: $date"; footer installer; } > "$out/$id/$id.installer.yaml"
  {
    header "$id" defaultLocale
    printf '%s\n' "PackageLocale: en-US" "Publisher: ROSSA" "PublisherUrl: https://anoma.ly/" \
      "PublisherSupportUrl: https://rossaai/agent/issues" "PrivacyUrl: https://rossa.ai/legal/privacy-policy" \
      "PackageName: $name" "PackageUrl: https://rossa.ai/" "License: MIT" "LicenseUrl: https://rossaai/agent/blob/HEAD/LICENSE" \
      "ShortDescription: $description" "Moniker: $moniker" "Tags:" "- ai" "- coding-agent" "- developer-tools" \
      "Documentations:" "- DocumentLabel: Docs" "  DocumentUrl: https://rossa.ai/docs"
    footer defaultLocale
  } > "$out/$id/$id.locale.en-US.yaml"
}

manifests Anomaly.ROSSA "ROSSA CLI" "The open source AI coding agent for the terminal." rossa \
  "InstallerType: zip" "NestedInstallerType: portable" "NestedInstallerFiles:" \
  "- RelativeFilePath: rossa.exe" "  PortableCommandAlias: rossa" "Commands:" "- rossa" "Installers:" \
  "- Architecture: x64" "  InstallerUrl: $base/rossa-windows-x64-baseline.zip" "  InstallerSha256: $(sum "$cli/rossa-windows-x64-baseline.zip")" \
  "- Architecture: arm64" "  InstallerUrl: $base/rossa-windows-arm64.zip" "  InstallerSha256: $(sum "$cli/rossa-windows-arm64.zip")"

# The display name and uninstall key match what the NSIS installer registers for ai.rossa.desktop.
manifests Anomaly.ROSSA.Desktop "ROSSA" "The open source AI coding agent as a desktop app." rossa-desktop \
  "InstallerType: nullsoft" "Scope: user" "UpgradeBehavior: install" "ProductCode: d074f30d-5f88-5885-b075-be1348cc7676" \
  "Protocols:" "- rossa" "Installers:" \
  "- Architecture: x64" "  InstallerUrl: $base/rossa-desktop-win-x64.exe" "  InstallerSha256: $(sum "$desktop/rossa-desktop-win-x64.exe")" \
  "- Architecture: arm64" "  InstallerUrl: $base/rossa-desktop-win-arm64.exe" "  InstallerSha256: $(sum "$desktop/rossa-desktop-win-arm64.exe")"
tail -n +1 "$out"/*/*
