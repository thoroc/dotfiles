<!-- DOCTOC SKIP -->

# Where a tool's install goes, per platform

Prefer, in order: mise (prebuilt binary, `github:` or registry backend) > brew formula or cask (macOS only) > apt (Linux
system packages) > the tool's own installer (guarded with `command -v`).

| Platform    | Where it goes                                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| all         | `dot_config/mise/config.toml.tmpl` (only if a prebuilt binary exists on every arch/OS; test with an isolated `MISE_DATA_DIR`) |
| optional    | one tool group in `.chezmoidata/tool-groups.yaml` (`mise`, `brew` or `cask` list), never also in the base config              |
| macOS only  | inline bundle in `.chezmoiscripts/run_onchange_darwin-install-packages.sh.tmpl` (and `Brewfile`)                              |
| Linux only  | `.chezmoiscripts/run_onchange_after_linux-install-packages.sh.tmpl` (apt list)                                                |
| desktop app | macOS cask only (`tools.apps`); gate Linux off                                                                                |

Prove a prebuilt binary exists before choosing mise:

```sh
MISE_DATA_DIR=$(mktemp -d) MISE_GLOBAL_CONFIG_FILE=/dev/null mise install <backend>:<tool>@<version>
```

Check a cask's architecture before offering it on Intel:
`brew info --json=v2 --cask <cask> | jq '.casks[0].depends_on'`. Tools backed by `conda:` or an asdf plugin build or
repackage software; leave them out of the move-to-mise allowlist.
