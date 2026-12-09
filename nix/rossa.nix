{
  lib,
  stdenvNoCC,
  callPackage,
  bun,
  nodejs,
  sysctl,
  makeBinaryWrapper,
  models-dev,
  ripgrep,
  wayland,
  installShellFiles,
  versionCheckHook,
  writableTmpDirAsHomeHook,
  node_modules ? callPackage ./node_modules.nix { },
}:
stdenvNoCC.mkDerivation (finalAttrs: {
  pname = "rossa";
  inherit (node_modules) version src;
  inherit node_modules;

  nativeBuildInputs = [
    bun
    nodejs # for patchShebangs node_modules
    installShellFiles
    makeBinaryWrapper
    models-dev
    writableTmpDirAsHomeHook
  ];

  postPatch = ''
    # NOTE: Relax Bun version check to be a warning instead of an error
    substituteInPlace packages/script/src/index.ts \
      --replace-fail 'throw new Error(`This script requires bun@''${expectedBunVersionRange}' \
                     'console.warn(`Warning: This script requires bun@''${expectedBunVersionRange}'
  '';

  configurePhase = ''
    runHook preConfigure

    cp -R ${finalAttrs.node_modules}/. .
    patchShebangs node_modules
    patchShebangs packages/*/node_modules

    runHook postConfigure
  '';

  env.MODELS_DEV_API_JSON = "${models-dev}/dist/_api.json";
  env.ROSSA_AGENT_DISABLE_MODELS_FETCH = true;
  env.ROSSA_AGENT_VERSION = finalAttrs.version;
  env.ROSSA_AGENT_CHANNEL = "prod";
  env.NODE_OPTIONS = "--max-old-space-size=4096";

  buildPhase = ''
    runHook preBuild

    cd ./packages/cli
    bun --bun ./script/build.ts --single --skip-install --skip-ripgrep

    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall

    install -Dm755 dist/cli-*/bin/rossa $out/bin/rossa

    # OpenTUI dlopens Wayland for clipboard images.
    wrapProgram $out/bin/rossa \
      --prefix PATH : ${
        lib.makeBinPath (
          [
            ripgrep
          ]
          # bun runs sysctl to detect if running on rosetta2
          ++ lib.optional stdenvNoCC.hostPlatform.isDarwin sysctl
        )
      } ${lib.optionalString stdenvNoCC.hostPlatform.isLinux ''
        --prefix LD_LIBRARY_PATH : ${lib.makeLibraryPath [ wayland ]}
      ''}

    ln -s rossa $out/bin/rossa2

    runHook postInstall
  '';

  postInstall = lib.optionalString (stdenvNoCC.buildPlatform.canExecute stdenvNoCC.hostPlatform) ''
    # v2 dropped the `completion` subcommand; --completions is the global flag.
    # --completions also accepts sh, which emits the same script as bash.
    # staged to files, substitute below rejects anything that is not a regular file
    $out/bin/agent --completions bash > rossa.bash
    $out/bin/agent --completions zsh > _rossa
    $out/bin/agent --completions fish > rossa.fish

    installShellCompletion --cmd rossa \
      --bash rossa.bash \
      --fish rossa.fish \
      --zsh _rossa

    # ROSSA_AGENT_CLI_NAME is a build-time define, so the rossa2 copies are
    # renamed rather than regenerated. --replace-fail is a global literal
    # substitution, so any lowercase rossa that later appears in a
    # description or help text ships as rossa2 in the rossa2 copy.
    substitute rossa.bash rossa2.bash --replace-fail rossa rossa2
    substitute _rossa _rossa2 --replace-fail rossa rossa2
    substitute rossa.fish rossa2.fish --replace-fail rossa rossa2

    installShellCompletion --cmd rossa2 \
      --bash rossa2.bash \
      --fish rossa2.fish \
      --zsh _rossa2
  '';

  nativeInstallCheckInputs = [
    versionCheckHook
    writableTmpDirAsHomeHook
  ];
  doInstallCheck = true;
  versionCheckKeepEnvironment = [ "HOME" "ROSSA_AGENT_DISABLE_MODELS_FETCH" ];
  versionCheckProgramArg = "--version";

  passthru = {
    env = finalAttrs.env;
  };

  meta = {
    description = "The open source coding agent";
    homepage = "https://rossa.ai";
    license = lib.licenses.mit;
    mainProgram = "rossa";
    inherit (node_modules.meta) platforms;
  };
})
