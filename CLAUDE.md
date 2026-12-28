# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A [chezmoi](https://www.chezmoi.io/) source directory for a web-dev focused machine: macOS (Intel and arm) and
Debian/Ubuntu Linux. Nothing here runs directly; files are templates/sources that chezmoi renders into `$HOME`.

The source dir is `~/.dotfiles` (set via `sourceDir` in `.chezmoi.toml.tmpl` and the generated
`~/.config/chezmoi/chezmoi.toml`). The default chezmoi path `~/.local/share/chezmoi` is not used (the old checkout was
deleted); on a fresh machine, pass `--source ~/.dotfiles` to `chezmoi init` until the generated config exists.

## Commands

Tasks are defined in `mise.toml` (`mise run <task>`):

- `mise run plan` - `chezmoi diff`, preview changes (do this before apply)
- `mise run apply` - `chezmoi apply`
- `mise run init` - `chezmoi init` (regenerates config from `.chezmoi.toml.tmpl`; re-prompts for new keys only)
- `mise run format` / `mise run lint` - prettier / rumdl on markdown
- `mise run audit-skills` - score every repo skill with `pantheon-skill-auditor` (pinned in `mise.toml`); fails below B,
  or when a skill cannot be read. The `skill-audit` workflow runs the same task. Renovate opens a PR for each auditor
  release without automerge: if the gate fails on it, the scores moved, not the skills.
- Render a single template to check syntax: `chezmoi execute-template --source ~/.dotfiles < path/to/file.tmpl`

Git hooks are managed by `hk` (`hk.pkl`, installed via `mise run prepare` and on entering the dir). They only cover
markdown: prettier (`--prose-wrap always`), rumdl, and doctoc for TOCs. There is no test suite.

## Architecture

- **`.chezmoi.toml.tmpl`** is the config source. It prompts once (`promptStringOnce`/`promptBoolOnce`) for identity,
  project dirs, shell, and feature toggles, and writes them into `[data]` in `~/.config/chezmoi/chezmoi.toml`. Every
  other template reads these as `.tools.install.*`, `.lang.*`, `.user.work/github.*`, `.os_shell`, `.homebrew_prefix`,
  etc. Adding a new toggle means adding a prompt here _and_ consuming it in templates. Because of `*Once`, existing
  machines keep old answers until the key is removed from their config.
- **chezmoi naming conventions** determine targets: `dot_` -> `.`, `private_` -> restricted permissions,
  `symlink_*.tmpl` -> a symlink whose target is the rendered content (e.g. `symlink_dot_zshrc.tmpl` links `~/.zshrc` to
  `~/.config/zsh/.zshrc`). Shell config therefore lives in `dot_config/zsh/`, not at the home root.
- **`.chezmoiscripts/`** hold `run_onchange_darwin-*` scripts that re-run whenever their rendered content changes:
  `install-packages` (conditional `brew bundle` driven by the toggles) and `configure-apps` (Homebrew bootstrap, macOS
  `defaults write`, sudo TouchID, dock, etc.). Both are wrapped in `{{ if eq .chezmoi.os "darwin" }}`. The six `sudo`
  writes to the system update settings sit behind `tools.enable.macos_updates` (default true, read with `dig`; the
  default render is byte-identical to the ungated one, so no machine re-runs the script for it). Template comment or
  brace errors here break `chezmoi apply` entirely. `run_onchange_after_darwin-install-mise` installs mise into
  `~/.local/bin` when it is missing and runs `mise install`, re-running when the rendered mise config changes (it hashes
  `includeTemplate`, so tool groups and answers count; like the Linux script); it reads the classic PAT from the
  keychain when `MISE_GITHUB_TOKEN` is unset. After-scripts run in target-name order, so it runs before the brew-to-mise
  migration and the Claude MCP registration. `run_after_register-claude-mcp` (all platforms, gated on `tools.ai.claude`)
  registers `codebase-memory-mcp` at Claude Code's user scope with the `claude` CLI, because `~/.claude/.mcp.json` only
  loads inside `~/.claude`. It is deliberately not `run_onchange_`: it renders empty once `~/.claude.json` has the right
  command, so it retries until it succeeds. The binary path is repeated in `dot_claude/dot_mcp.json.tmpl`; change both.
  The Python environment the Obsidian scripts use (`~/.claude/venvs/memory`) is not managed: README step 8 has the `uv`
  commands, which list the packages the scripts import (`mcp`, `numpy`, `sqlite-vec`, `model2vec`). Add a package there
  when an Obsidian script gains an import.
- **`Brewfile`** at the repo root is the full static package list, separate from the toggle-driven inline bundle in
  `install-packages`. Custom-tap formulae have been migrating to the mise github backend (see git log).
- **`dot_local/bin/`** (macOS only) holds fallback scripts for `node`, `npx`, `aislop`, `uv` and `uvx`, for apps that
  start without the shell's `PATH`; `docs/ZSH_ON_MAC.md` says why. All come from `.chezmoitemplates/tool-fallback.sh`.
  Do not make them links: they would override a project's pinned versions. `.chezmoiignore` drops the ones mise does not
  install.
- **`dot_config/`** holds tool configs: `zsh` (aliases, functions, profile, env, rc), `gitconfig` (main plus
  github/gitlab includes, global gitignore), `mise`, `oh-my-posh`, `lsd`, `fnox`. `mise/config.toml` is the global tool
  list (the user's installed CLIs) and sets a 7-day upgrade cooloff; do not confuse it with the repo-local `mise.toml`
  (tasks). Its versions come from `mise-tools.toml` (repo-only, mise format, kept current by Renovate): the template
  reads it once (`include "mise-tools.toml" | fromToml`) and looks each tool up, so a new tool in the template, a tool
  group or `$movable` needs a pin there too. `mise run check-pins` (also an hk step and the `mise-pins` workflow) fails
  on a missing, `latest` or unused pin; the workflow then installs the changed pins on Linux, macOS arm64 and macOS
  Intel, which gates Renovate's automerge. A pin bump changes the rendered config, so the install script re-runs
  `mise install`; `mise upgrade` and `mise use -g` no longer move global tools past their pins. Renovate cannot read the
  `java` (Temurin), `glab`, `kingfisher` and `vim` pins: bump them by hand. `.common.zsh` (sourced by `.zshenv` and
  `.zshrc`) starts with `typeset -gU path manpath`, puts Homebrew's `bin` and `sbin` on PATH explicitly (shells that
  skip `.zprofile` and `.zshrc` have no other route), then the GNU `gnubin` folders with a `(N)` glob qualifier, so a
  Mac with no GNU formulae does not abort the file. Keg-only formulae are not put on PATH; the brew Java block adds
  `openjdk@11` explicitly, and Homebrew `curl` (keg-only, newer than macOS's) keeps its own line and is installed by
  `run_onchange_darwin-install-packages`, on request, so `brew autoremove` keeps it. `.zshrc` initialises completions
  (`compinit`, dump rebuilt at most daily) right after `mise activate` and before `zoxide`; a new completion folder goes
  on `fpath` in that section, above `compinit`. The aliases are sourced last, because the `-h` and `--help` global
  aliases expand inside anything sourced after them (they broke `sdkman-init.sh`).
- **`dot_claude/`** manages the portable parts of `~/.claude`, which must be a real directory (the standard location),
  not a symlink: chezmoi would replace a symlink with a directory. It covers (`CLAUDE.md.tmpl`, `hooks/`,
  `settings.json.tmpl`, `dot_mcp.json.tmpl`, `obsidian/*.py.tmpl`). Skills, agents, plugins and runtime data are
  deliberately not managed and are excluded in `.chezmoiignore`; add new exclusions there, not by omission. Machine
  paths must use `{{ .chezmoi.homeDir }}`, never a literal home path, and secrets never go in these files (use `fnox`).
  Executable scripts need the `executable_` prefix. Everything Obsidian-related (MCP entry, two hooks, `obsidian/`) is
  gated on `.tools.notes.obsidian`, both inside the templates and in a templated block of `.chezmoiignore`. Read toggles
  with `dig "tools" "notes" "obsidian" false .` so templates still render on machines whose config predates the key.
- **Init defaults** live in `~/.config/chezmoi/init-defaults.toml` (per machine, untracked; template in
  `init-defaults.example.toml`, repo-only). `.chezmoi.toml.tmpl` reads it itself (`include`/`fromToml`, merged over the
  data as `$d`, which every `prompt*Once` call uses), so listed keys are not prompted and override stored answers. Do
  not rely on `chezmoi init --override-data-file`: it is ignored for prompts (only `execute-template` honours it). Keep
  emails, vault paths and other private values in that file, not in the repo. A key the template does not write into
  `[data]` is lost after `init`, so a defaults-file-only key (such as `git.*`) still needs a line in the data table.
- **Git identities.** The base `[user]` in `dot_config/gitconfig/dot_gitconfig.tmpl` is the GitHub identity. `git.match`
  (defaults file only, default `gitdir`) chooses how the includes are selected. `gitdir` includes `.gitconfig_gitlab`
  (work identity) for `~/<gitlab_projects_dir>/` (prompted, default `Projects/gitlab`) and `.gitconfig_github` for
  `~/Projects/<gh_projects_dir>/`. `remote` uses `includeIf "hasconfig:remote.*.url:…"` with the lists
  `git.work_remote_patterns` and `git.github_remote_patterns` (git 2.36 or later; older git ignores the condition
  silently). The base `[user]` and `.gitconfig_github` both sign with `user.github.signing_key` (default
  `~/.ssh/id_ed25519.pub`). Real remote patterns belong in `init-defaults.toml`; the repo defaults are placeholders
  (`acme`). **Git servers** (`git.servers`, a list of tables, defaults file only) replace that fixed pair: each server
  has a stub `dot_config/gitconfig/servers/<name>.gitconfig.tmpl` that calls `.chezmoitemplates/gitconfig-server`, which
  writes `~/.config/gitconfig/servers/<name>.gitconfig` signing with `~/.ssh/id_ed25519_<name>.pub` (or `signing_key`).
  The base `[user]` takes `git.default`'s identity and key, and the includes follow list order, so the last matching
  server wins. `.chezmoi.toml.tmpl` validates the list (names, a stub per server, identity, key path, quotes) and writes
  each entry by hand as `[[data.git.servers]]`, because `toJson` cannot write a list of tables. `.chezmoiignore` applies
  only the listed stubs. Without the list every file renders exactly as before; keep that, and check it by rendering
  `origin/main` and the branch with the same answers. Stub names are public: only add one for a server whose name may
  appear in this repository.
- **Already-installed apps are not asked about.** For the container runtime and LLM runners the template uses a stored
  or defaults-file answer first, then treats an existing `/Applications/<App>.app` as yes, and only then prompts
  (`promptChoice`/`promptMultichoice`, not `...Once`, because the answer is derived). Reuse that pattern for other app
  prompts. Each `prompt*Once` path must match the key the data table writes (the Python prompt used `lang.python.enable`
  while the data key is `enabled`, so it re-prompted on every init).
- **Languages** are detected, not asked about, when already installed. `.chezmoi.toml.tmpl` decides each source in the
  owner's order: mise first, then Homebrew, then the official installer. It is `mise` when the mise installs folder
  (`$MISE_DATA_DIR`, else `$XDG_DATA_HOME/mise`, else `~/.local/share/mise`) has a version folder for the language (dot
  files and dangling `latest` links do not count), `brew` on macOS when `<prefix>/opt/<formula>` exists (keg-only
  `openjdk` and `python@3.x` included), and otherwise comes from the binary `lookPath` finds (`mise`, `brew`, `rustup`,
  `sdkman`, `other`; `/usr/bin` stubs are ignored). It writes `lang.<name>.{enabled,source,migrate,manager}`; `source`
  and `manager` are recomputed at every `init`, so a language with any mise install stays on mise even when Homebrew
  also has it. `manager` (`mise`, `brew`, `rustup`, `sdkman`, `other`, `none`) is what consumers read:
  `dot_config/mise/config.toml.tmpl` only lists a language when its manager is `mise`, and the brew Java block only when
  it is `brew`. Java can be set to `sdkman` with `lang.java.manager = "sdkman"` in `init-defaults.toml` (also detected
  from a Java under `~/.sdkman`): the install script then runs the SDKMAN! installer (macOS, `rcupdate=false`) when
  `~/.sdkman` is missing and `.zshrc` loads `sdkman-init.sh` near its end. `migrate` is an opt-in prompt for
  Homebrew-sourced languages; it drives `run_onchange_after_darwin-migrate-brew-to-mise`, which runs `mise install` then
  a non-forcing `brew uninstall` (formulae with dependents stay, e.g. `python@3.x` and `openjdk` on most machines). Keep
  helper prompts (poetry, pyenv, jenv) on the same detect-first rule.
- **Brew tools moved to mise** are the multi-select `tools.migrate_to_mise` (plain names; mise and Homebrew use the same
  one). Candidates are an allowlist (`$movable` in `.chezmoi.toml.tmpl`) intersected with `brew list --formula`, so
  nothing is offered that is not installed. Only add a tool after proving it installs on both architectures from a
  prebuilt binary (use an isolated `MISE_DATA_DIR` and `MISE_CONFIG_DIR`, an empty `MISE_GLOBAL_CONFIG_FILE`, and run it
  outside the repo, whose mise hooks install its own tools; a new tool also needs a pin in `mise-tools.toml`); mise
  tools backed by `conda:` or an asdf plugin build or repackage software and are excluded. Chosen tools get a mise
  config entry and are handled by the same migration script as languages (`mise install`, then a non-forcing
  `brew uninstall`). Like the language prompts, the answer can be pre-set with `tools.migrate_to_mise = [...]` in
  `init-defaults.toml`.
- **Colima and local LLM runners.** The container runtime is one choice, `tools.container` (`docker` | `orbstack` |
  `colima` | `none`): exactly one, never several. The booleans under `tools.install.container.*` are derived from it for
  the existing consumers (casks, PATH, aliases). Detection finds Docker.app, OrbStack.app or a `colima` on PATH; one hit
  is used silently, several hits ask which, none asks with `docker` as the default. Docker Desktop and OrbStack are
  installed after the `brew bundle`, only when `/Applications/<App>.app` is missing, because a copy installed outside
  Homebrew makes `brew bundle` stop. Colima is installed with a guarded `brew install colima` and is not in the
  move-to-mise allowlist, because who runs containers is the user's choice. LLM runners are the multi-select `tools.llm`
  (`ollama`, `jan`, `msty`, plus `lm-studio` on arm64 only), default none; apps already in `/Applications` are enabled
  without asking and the install script skips them (`[ -d app ] || brew install --cask`). Verify a cask's arch
  requirement (`brew info --json=v2 --cask X | jq '.casks[0].depends_on'`) before offering it on Intel.
- **Prompt and ls replacement** are single choices (`tools.prompt`: `oh-my-posh` | `powerlevel10k` | `none`, default
  `oh-my-posh`; `tools.ls`: `eza` | `lsd` | `none`, default `eza`). They gate the mise entries
  (`dot_config/mise/config.toml.tmpl`), the zprofile init block, the aliases, and the `.config/oh-my-posh` and
  `.config/lsd` applies (`.chezmoiignore`). `powerlevel10k` is installed with Homebrew on macOS and sourced in `.zshrc`,
  with `~/.p10k.zsh` (from `p10k configure`) when it exists; that file is not managed. Templates read them with `dig`
  and defaults equal to the previous behaviour, so older configs keep working. The old `tools.enable.lsd`/`eza`/`dasel`
  toggles (dasel was never consumed) and the unused `tools.list`, `tools.shell` and `tools.editor` keys are gone; stale
  values in an existing `chezmoi.toml` are harmless.
- **Terminal emulator** is one `promptChoiceOnce` (`tools.terminal`, default `iterm2`) whose value is also the Homebrew
  cask name, installed by `run_onchange_darwin-install-packages`; `terminal` (Terminal.app) installs nothing. Adding a
  terminal means adding it to the choice list in `.chezmoi.toml.tmpl` after confirming the cask name, and its app path
  to `$terminals` in the Dock script (a missing entry pins `<no value>`). The iTerm2 `it2` agent hooks in
  `dot_claude/settings.json.tmpl` are only emitted when it is `iterm2` (or unset, for older configs); events that
  contain only that hook are omitted entirely. The primary browser is a second choice, `tools.browser` (`safari` |
  `brave` | `firefox` | `chrome` | `edge`, default `safari`), independent of the install toggles. Install toggles exist
  for Brave, Firefox, Chrome, Edge, Opera and Vivaldi (`tools.install.browser.*`, the last two default false).
  `run_onchange_after_darwin-configure-dock` (after the install script) pins the terminal, that browser and Apps.app in
  the Dock (Finder is always present; Apple's default apps are not pinned).
- **Editors/IDEs** are a multi-select stored as the list `tools.editors` (cask names, default `visual-studio-code`
  only), installed by looping over it in `run_onchange_darwin-install-packages`. `promptMultichoiceOnce` ignores stored
  and overridden lists (it would re-prompt on every `init` and ignore `init-defaults.toml`), so `.chezmoi.toml.tmpl`
  checks for an existing list with `dig`/`kindIs "slice"` and only then calls `promptMultichoice`. Templates read it
  with `dig "tools" "editors" (list "visual-studio-code") .` so older configs keep working. To test the prompt use
  `--promptMultichoice "Editors/IDEs to install=zed/cursor"` (values are `/`-separated).
- **AI coding assistants** are six independent toggles in `.chezmoi.toml.tmpl`
  (`tools.ai.claude|gemini|codex|opencode|antigravity|mistral`, default false). All but Claude Code are installed via
  mise (`dot_config/mise/config.toml.tmpl` gates each entry on its toggle: the npm gemini and codex packages,
  `opencode`, `antigravity-cli` and `github:mistralai/cli`). Claude Code ships its own installer and is usually already
  present, so the install script only runs it when `command -v` finds nothing. Never add an install for something
  already provided another way. `dot_claude/` is applied only when `tools.ai.claude` is true (a templated `.claude`
  ignore in `.chezmoiignore`). Gemini, Codex, opencode, Antigravity and Mistral have no managed config yet; add it under
  `dot_gemini/`, `dot_codex/` or `dot_config/opencode/` and gate it the same way. Existing machines must run
  `mise run init` to answer the new prompts: until then the `dig` defaults treat every assistant as off.
- **JS package managers** are the multi-select `tools.js_pm` (`bun`, `pnpm`, `yarn`, `deno`; default `bun`). NodeJS is
  separate (detected under `lang`). It gates the mise entries, the `PNPM_HOME` PATH block in `dot_common.zsh.tmpl`, the
  `yarn` alias and the bun completions in `.zshrc` (generated into `~/.cache/zsh/completions` once per bun binary, never
  committed). Templates read it with `dig "tools" "js_pm" (list "bun" "pnpm") .` so older configs keep the old bun and
  pnpm behaviour until `mise run init` is re-run. Same stored-list rule as `tools.editors`.
- **Optional tool groups and apps** are the multi-selects `tools.groups` (`shell`, `git`, `lint`, `lsp`, `ai`, `cloud`,
  `containers`, `security`, `dev`, `work`) and `tools.apps` (cask names), both empty by default with the stored-list
  rule of `tools.editors`. Each group's tools live once in `.chezmoidata/tool-groups.yaml` as `mise`, `brew` and `cask`
  lists: the mise config renders the `mise` entries (npm ones only when NodeJS is managed), and
  `run_onchange_darwin-install-packages` adds the `brew`/`cask` lines and the apps to its bundle. The config template
  cannot read `.chezmoidata`, so a new group needs its name added to the prompt there too. With both lists empty every
  rendered file and script is byte-identical to before, so existing machines see no change and the install script does
  not re-run; keep it that way (trimmed template blocks). The `shell` group also adds atuin, the safe-chain hook (when
  installed) and the Homebrew zsh plugins to `.zshrc`. A tool belongs to one group only, and never to the base mise
  config or the install script as well. A `brew` or `cask` entry from a third-party tap (`user/tap/name`) is trusted
  automatically on machines that answered yes to `tools.trust_taps`, so adding one is a trust decision: review the tap
  before committing it. `.chezmoi.toml.tmpl` asks that question (macOS, when groups or apps are set, default no, kept
  once answered) and `run_onchange_darwin-install-packages` runs `brew trust --formula` and `--cask` for the chosen
  entries before `brew bundle`. A `mise` entry renders with its version from `mise-tools.toml`; `name@version` carries
  its own pin instead (the last `@` that does not start an npm scope), for a package whose versions neither mise nor
  Renovate can list, such as `aqua:1password/cli`. Renovate does not read `tool-groups.yaml`, so bump such a pin by
  hand, and leave it out of `mise-tools.toml` (the pin check calls it unused). A group tool with no build for some
  platforms gets a `toolPlatforms` entry in `tool-groups.yaml` (`darwin`, `linux` or `<os>/<arch>`): the group loop
  leaves it out elsewhere (`github:vladkens/macmon` is Apple Silicon only, `pkl` has no Intel Mac build), and
  `check-pins` fails on a name no group lists. Language-specific dev tools (one programming language) are left to
  projects.
- **delta** is gated by `tools.enable.delta` (default true, read with `dig "tools" "enable" "delta" true .`). It gates
  the mise entries, the Rust toolchain that only exists to compile it on Intel, and the `[pager]`, `[interactive]` and
  `[delta]` sections of the gitconfig. On Intel, delta is compiled by mise (`"cargo:git-delta"`; Renovate raises its pin
  in a PR that is not merged automatically, so it only recompiles on a reviewed bump) because there is no darwin/amd64
  prebuilt; `rust` is added through mise when no other manager provides rustc. aube (the `dev` group) has no Intel Mac
  build either: there the mise config gets `[tool_alias] aube = "cargo:aube"`, so it is compiled from crates.io while
  npm: tools still find it as `aube`, Rust is added the same way, and the install script installs Homebrew `cmake`,
  which its build needs.
- **Notes tools** are three independent toggles in `.chezmoi.toml.tmpl` (`tools.notes.obsidian|notion|logseq`).
  `obsidian_vault` and `logseq_graph` paths are only prompted when the matching toggle is on. Only Obsidian is consumed
  by templates so far (including a guarded `brew install --cask obsidian` when the app is missing); Notion and Logseq
  are recorded but unused. To test prompts non-interactively:
  `chezmoi execute-template --init --promptBool "<prompt text>=true" < .chezmoi.toml.tmpl` (flags match the prompt text,
  not the key).
- **Finicky and atuin configs.** `dot_config/finicky/` is a small TypeScript project (Finicky 4 reads
  `~/.config/finicky/finicky.ts`; bun is only for its tests and the `update` script). It is applied only when `finicky`
  is in `tools.apps`. Work-specific values (Atlassian site, SharePoint tenant, hosts, the Chrome work profile) must
  never be committed: they come from the `[finicky]` table of `init-defaults.toml`, which `.chezmoi.toml.tmpl` copies
  into `[data.finicky]` and `config.local.ts.tmpl` renders, with placeholders when missing. Handlers never name a
  browser: they use the roles `WORK_BROWSER`, `PERSONAL_BROWSER` (the fallback) and `TOOLING_BROWSER` that
  `config.local.ts.tmpl` renders from `[finicky]` `*_browser` / `*_profile`, with names and bundle ids from
  `.chezmoidata/finicky-browsers.yaml` (profiles only on Chromium browsers; a bad value warns and falls back, never
  `fail`, which would stop the whole apply). `extra_work_hosts` feeds the last handler. The init-time warning about
  unset host values lives in `.chezmoi.toml.tmpl`, because `warnf` in a target template prints on every status, diff and
  apply. Test fixtures use example values only. Run its tests and Biome (the version in its `package.json`) from a
  rendered copy (`bun test`). `dot_config/atuin/private_config.toml` holds only atuin's non-default settings and is
  applied with the `shell` tool group, which installs atuin.
- **Linux** is supported with mise for CLIs and apt for system basics (no Homebrew).
  `.chezmoiscripts/run_onchange_after_linux-install-packages` (an `after_` script, because `mise install` needs the
  written mise config) installs zsh, git, curl, build tools and age with apt, bootstraps mise with `mise.run`, then runs
  `mise install`. Everything macOS-only is gated on `.chezmoi.os`: the darwin scripts, `private_Library` (ignored in
  `.chezmoiignore`), the Homebrew/gnubin/`/Applications` PATH code, `osxkeychain`, and the
  terminal/browser/editor/LLM/container-app prompts (on Linux `tools.terminal` and `tools.browser` are `"none"`, which
  also drops the `it2` hooks). `homebrew_prefix` is empty on Linux, so never use it outside a darwin guard. delta is a
  prebuilt mise tool on Linux (the cargo build is darwin/amd64 only). Shell environment shared by `.zshenv` and `.zshrc`
  lives once in `dot_config/zsh/dot_common.zsh.tmpl` (sourced by both). fnox uses the keychain on macOS and an age
  provider on Linux: the public key comes from `secrets.age_recipient` (prompted on Linux, or set in
  `init-defaults.toml`, with an optional encrypted `secrets.github_token_age`); without it `.config/fnox` is not
  applied. `secrets.manage_fnox_config = false` (defaults file only, written into `[data]` only when false) makes
  `.chezmoiignore` leave `.config/fnox/config.toml` alone on that machine, for a config that `fnox set` or a local task
  writes into; the person then keeps it current. The classic PAT is exported only as `HOMEBREW_GITHUB_API_TOKEN` and
  `MISE_GITHUB_TOKEN`, never `GITHUB_TOKEN`. gh gets short-lived GitHub App installation tokens as `GH_TOKEN` from the
  fnox `github-app` lease, via `fnox exec -- gh ...` (`github_app.user`) or `fnox -P <org> exec -- gh ...` (one profile
  per `github_app.orgs.<org>`). Each entry names its own `app_id`, `installation_id`, an optional `slug` (the bot's
  name, listed with each configured owner in the templated `~/.claude/CLAUDE.md`) and, on Linux, `key_age`; on macOS the
  key is keychain account `GITHUB_APP_PRIVATE_KEY` (user) or `GITHUB_APP_PRIVATE_KEY_<org>`. fnox reads the key only
  from the `FNOX_GITHUB_APP_PRIVATE_KEY` secret, so each org profile overrides that secret. Entries come from
  `init-defaults.toml`; none are rendered without them. On Linux git's credential helper is `gh auth git-credential` for
  github.com and gist (it reads `GH_TOKEN` under `fnox exec`; plain git is anonymous); macOS keeps `osxkeychain`.
  `chezmoi execute-template` cannot fake `.chezmoi.os`; to test Linux, run `chezmoi init` and `apply` in a Debian
  container with `CHEZMOI_INIT_DEFAULTS` pointing at a full answers file.
- **`Applist.txt`** is a snapshot of installed apps (repo-only, listed in `.chezmoiignore`).
- **`.chezmoiignore`** excludes repo-only files (README, `CLAUDE.md`, `hk.pkl`, `mise.toml`, `.prettierrc`,
  `.rumdl.toml`, `.vscode`, `Brewfile`, `renovate.json`, `docs/`) from being applied to `$HOME`. Add new repo-only files
  there, or chezmoi will copy them into `$HOME`.
- **Repo skills** live in `.claude/skills/` (never applied: chezmoi skips source entries that start with `.`).
  `migrate-tool` brings a locally configured tool into the repo. `dotfiles-setup` walks a person through the private
  values (init-defaults, SSH keys and git servers, fnox, Finicky), writes only to `init-defaults.toml` after approval,
  and never reads `~/.ssh`, `~/.config/fnox` or `~/.config/op`. When a change adds or renames a private key, update its
  chapter in `.claude/skills/dotfiles-setup/references/`. Each skill keeps a one-line `description` (the `format-skills`
  hook formats `SKILL.md` with `--prose-wrap preserve` so it stays one line) and an `evals/` folder
  (`instructions.json`, `summary.json`, three scenarios), which the `skill-audit` check scores but never runs. When a
  skill's rules change, update its `instructions.json`, the scenarios that test them, and `summary.json`, then run
  `mise run audit-skills`; the check fails below B and is required on `main`.

## Conventions

- Markdown is wrapped by prettier (`--prose-wrap always`); keep the README TOC inside the doctoc markers.
- Commit messages follow conventional commits (`feat(scope):`, `fix(scope):`, `chore:`).
- Before changing, adding, removing or gating anything, work out its blast radius and say what you checked. Do not stop
  at the line you were asked to touch:
  - **Find every consumer.** Search the whole repo (`rg`) for the key, tool, file or name being changed, in templates,
    scripts, configs, ignore files and docs. Whatever depends on it, including things that exist only to support it (a
    toolchain, a prompt, an alias, a config section), must change with it.
  - **Check what it assumes about the environment.** OS, architecture, installed tools, and the PATH and environment of
    whatever runs it. Shells, GUI clients, git hooks and install scripts do not all load your shell setup, so something
    that works in your terminal can fail there. Check for duplicate or stale copies of a binary (`type -a <tool>`).
  - **Check who else is affected.** Existing machines and stored answers, defaults that must keep the old behaviour, and
    generated files that another tool overwrites (fix the source that generates them, not the output).
  - **Verify every branch.** Exercise the changed path and its alternatives (toggle on and off, each OS or architecture,
    tool present and missing), parse or run the result, and reproduce failures in the same minimal environment they
    occur in.
  - **Keep changes scoped.** One logical change per commit, and commit only the files that belong to it
    (`git commit -o <files>`) so unrelated staged work is not swept in.
