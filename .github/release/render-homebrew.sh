#!/usr/bin/env bash
# render-homebrew.sh <sign-macos dir> <build-archives dir> <tap dir>: writes Formula rossa-v2.rb with the
# hashes of the signed macOS and the Linux archives.
. "$(dirname "$0")/lib.sh"

macos=$1 archives=$2 tap=$3
sum() { sha256 "$1" | cut -c1-64; }
base="https://rossa.ai/files/bin/$ROSSA_AGENT_VERSION"
cat > "$tap/rossa-v2.rb" <<FORMULA
# typed: false
# frozen_string_literal: true

class RossaV2 < Formula
  desc "ROSSA V2 - the AI coding agent for the terminal"
  homepage "https://rossaai/agent"
  version "$ROSSA_AGENT_VERSION"
  license "MIT"

  depends_on "ripgrep"
  conflicts_with "rossa", because: "both install an rossa binary"

  on_macos do
    if Hardware::CPU.arm?
      url "$base/rossa-darwin-arm64.zip"
      sha256 "$(sum "$macos/rossa-darwin-arm64.zip")"
    else
      url "$base/rossa-darwin-x64-baseline.zip"
      sha256 "$(sum "$macos/rossa-darwin-x64-baseline.zip")"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "$base/rossa-linux-arm64.tar.gz"
      sha256 "$(sum "$archives/rossa-linux-arm64.tar.gz")"
    else
      url "$base/rossa-linux-x64-baseline.tar.gz"
      sha256 "$(sum "$archives/rossa-linux-x64-baseline.tar.gz")"
    end
  end

  def install
    bin.install "rossa"
  end
end
FORMULA
cat "$tap/rossa-v2.rb"
