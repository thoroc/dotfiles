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
d=$(mktemp -d) && : >"$d/empty.toml" && mkdir "$d/config"
# MISE_CONFIG_DIR keeps ~/.config/mise out; run it outside the repo, whose mise hooks would install its own tools
(cd "$d" && MISE_DATA_DIR="$d/data" MISE_CONFIG_DIR="$d/config" MISE_GLOBAL_CONFIG_FILE="$d/empty.toml" \
  mise install <backend>:<tool>@<version>)
```

Every mise tool needs its exact version in `mise-tools.toml`: a base tool is written
`"<name>" = {{ index $pins "<name>" | default "latest" | quote }}` in the template, a tool group or move-to-mise entry
reads its pin through the existing loop. `mise run check-pins` fails on a missing, `latest` or unused pin, and the
`mise pins` workflow installs the new pin on Linux, macOS arm64 and macOS Intel. A group tool with no build for one of
those platforms gets a `toolPlatforms` entry in `.chezmoidata/tool-groups.yaml` (for example
`pkl: ["darwin/arm64", "linux"]`), so it is left out where it cannot install; a typo in that list fails `check-pins`.

Check a cask's architecture before offering it on Intel:
`brew info --json=v2 --cask <cask> | jq '.casks[0].depends_on'`. Tools backed by `conda:` or an asdf plugin build or
repackage software; leave them out of the move-to-mise allowlist.
