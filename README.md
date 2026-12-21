# Chezmoi dotfiles

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [New Mac](#new-mac)
- [Setup](#setup)
- [What gets applied](#what-gets-applied)
- [Claude Code config](#claude-code-config)
- [Finicky](#finicky)
- [Day-to-day](#day-to-day)
- [GitHub tokens](#github-tokens)
  - [Rate-limit token (optional)](#rate-limit-token-optional)
  - [How it works](#how-it-works)
  - [Set up an account](#set-up-an-account)
  - [Your own fnox entries (optional)](#your-own-fnox-entries-optional)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

This repository uses [chezmoi](https://www.chezmoi.io/)

**target**: macOS (Intel and Apple Silicon) with a webdev emphasis, and Debian/Ubuntu Linux, where mise installs the
CLIs, apt the system basics, and the macOS-only parts (apps, Dock, system defaults) are skipped. Windows is not
supported.

Other repositories using Chezmoi:

- <https://github.com/politician/dotfiles/>
- <https://github.com/federicober/dotfiles>
- <https://github.com/m0lson84/dotfiles>
- <https://github.com/pgumeson-fabric/dotfiles>
- <https://github.com/songkg7/dotfiles>
- <https://macos-defaults.com/>

## New Mac

Before you start, check on the old Mac that the 1Password secure note holding `~/.config/chezmoi/init-defaults.toml` is
up to date. That file holds the answers and private values (work identity, git remote patterns, `[finicky]`,
`[github_app.*]`) that never go in this repo.

1. Install the Xcode command line tools, which also provide git:

   ```sh
   xcode-select --install
   ```

2. Put your SSH keys in `~/.ssh` before applying, because commits are signed with them from the first one. Copy the key
   pairs from the old Mac (`chmod 600` on each private key), or create a new pair with `ssh-keygen -t ed25519` and add
   the public key to GitHub as both an authentication key and a signing key. The personal and GitHub identities sign
   with `~/.ssh/id_ed25519.pub` (`user.github.signing_key` changes both), the work identity with
   `~/.ssh/id_ed25519_gitlab.pub`. With a list of git servers in `init-defaults.toml` (`git.servers`, see
   `init-defaults.example.toml`), each server signs with `~/.ssh/id_ed25519_<server>.pub` instead.

3. Clone the repo. HTTPS works before your key is on GitHub; switch the remote to SSH afterwards if you will push:

   ```sh
   git clone https://github.com/thoroc/dotfiles ~/.dotfiles
   git -C ~/.dotfiles remote set-url origin git@github.com:thoroc/dotfiles.git
   ```

   To be guided through the private choices from here on (the answers file, SSH keys and git servers, fnox, Finicky),
   install [Claude Code](https://code.claude.com/docs/en/setup) with its own installer, open it in the repo and ask it
   to "set up the dotfiles". The repo's `dotfiles-setup` skill then asks one question at a time and writes only to
   `~/.config/chezmoi/init-defaults.toml`, after you approve each change:

   ```sh
   curl -fsSL https://claude.ai/install.sh | bash
   cd ~/.dotfiles && ~/.local/bin/claude
   ```

4. Copy the content of the 1Password note, then write it to the defaults file. Every key in it is used instead of a
   prompt; anything missing is asked for in step 6.

   ```sh
   mkdir -p ~/.config/chezmoi && pbpaste > ~/.config/chezmoi/init-defaults.toml
   ```

5. Set up a secrets backend for fnox. This repo's fnox config (`dot_config/fnox/config.toml.tmpl`) reads secrets from
   the macOS keychain; fnox also supports other providers (see the [fnox docs](https://github.com/jdx/fnox)), and the
   template is where to change it. With the keychain, store a classic GitHub PAT (no scopes) now: the apply in step 7
   installs the mise tools, most of them from GitHub, and uses it to avoid the anonymous rate limit. This prompts for
   the value:

   ```sh
   security add-generic-password -U -s fnox -a GITHUB_TOKEN -w
   ```

   GitHub App tokens for `gh` are set up separately: see [GitHub tokens](#github-tokens).

6. Install chezmoi into `~/.local/bin` and generate the config without applying anything, then read what would change:

   ```sh
   sh -c "$(curl -fsLS get.chezmoi.io)" -- -b ~/.local/bin init --source ~/.dotfiles
   ~/.local/bin/chezmoi diff
   ```

7. Apply. It asks for your password for the `sudo` steps. Know what it changes first:
   - `~/.claude/settings.json` is replaced whole (when Claude Code is enabled), so back up an existing one.
   - The Dock is reset: its settings, and the pinned apps become Finder, your terminal, your browser and Apps.
   - TouchID is enabled for `sudo`, and automatic macOS update checks, downloads and installs are turned on.
   - Homebrew is installed if missing, then the chosen packages and apps; mise is installed into `~/.local/bin` if
     missing, then every tool in the mise config.
   - Homebrew skips packages from third-party taps until you trust them. If you answered yes to the trust question at
     `init` (`tools.trust_taps`), the apply trusts the tap packages of your chosen groups and apps first (today
     `oktadeveloper/tap/okta` in `work` and `arthur-ficial/tap/apfel` in `ai`). If you answered no, trust one by hand
     and apply again, for example `brew trust --cask oktadeveloper/tap/okta` or
     `brew trust --formula arthur-ficial/tap/apfel`. Trust is kept in `~/.homebrew/trust.json` (or under
     `$XDG_CONFIG_HOME/homebrew/`).

   ```sh
   ~/.local/bin/chezmoi apply
   ```

   If it stops at `mise install` (a GitHub rate limit, for example), run it again: that step re-runs until it succeeds.

8. Open a new terminal, so the tools mise installed are on `PATH`, and apply once more:

   ```sh
   cd ~/.dotfiles && mise trust && mise run apply
   ```

   With Obsidian enabled, build the Python environment its MCP server and hooks use, once (`uv` comes from mise):

   ```sh
   uv venv ~/.claude/venvs/memory && uv pip install --python ~/.claude/venvs/memory/bin/python mcp numpy sqlite-vec model2vec
   ```

9. If you will commit to this repo, install the git hooks with `mise run prepare`.

On a Mac that already has chezmoi or an older dotfiles setup, these steps are not enough on their own: first move
`~/.config/chezmoi/` and any `~/.local/share/chezmoi` aside, and back up `~/.claude/settings.json`, then follow them
from step 3.

How zsh loads the shell files this repo manages is explained in [docs/ZSH_ON_MAC.md](docs/ZSH_ON_MAC.md).

## Setup

The [New Mac](#new-mac) steps run `chezmoi init` with the source pinned to `~/.dotfiles`. `init` prompts for identity
(email, username, GitHub details), project directories, shell, which notes tools you use, and which optional tools,
languages and browsers to install. Answers are stored in `~/.config/chezmoi/chezmoi.toml`, and each question is only
asked once. The config pins chezmoi's source directory to `~/.dotfiles`, so always clone there and pass
`--source ~/.dotfiles`: chezmoi's default location (`~/.local/share/chezmoi`) is not used.

To skip the prompts, copy `init-defaults.example.toml` to `~/.config/chezmoi/init-defaults.toml` and edit it (it stays
outside the repo, so private values such as vault paths are not committed). `chezmoi init` (and `mise run init`) reads
that file from the config template; keys in it are used instead of prompting and win over previously stored answers. Set
`CHEZMOI_INIT_DEFAULTS` to read a different file.

The shell prompt (`oh-my-posh` by default, `powerlevel10k` or `none`) and the `ls` replacement (`eza` by default, `lsd`
or `none`) are single choices too. Only the selected tool is installed (through `mise`, or Homebrew for powerlevel10k),
and only its config (the oh-my-posh theme, the lsd config) is applied. For powerlevel10k, run `p10k configure` once to
create `~/.p10k.zsh`.

Languages (Node, Python, Go, Rust, Java) that are already on the machine are enabled without asking. `init` records
where each one comes from (`mise`, `brew`, `rustup` or `other`; the `/usr/bin` stubs do not count) and only mise-managed
or missing languages get a mise entry, so nothing is installed twice. For a Homebrew language it offers to move it to
mise: if you accept, `mise install` runs first and the Homebrew formula is then removed unless other formulae depend on
it (that is reported, never forced). mise has no built-in migration; `mise sync node`/`ruby` can link Homebrew versions
of those two, but everything else is a fresh `mise install` followed by `brew uninstall`.

Java can also be managed by SDKMAN!: `init` detects a `java` that comes from `~/.sdkman`, or you set
`lang.java.manager = "sdkman"` in `init-defaults.toml`. The installer only runs when `~/.sdkman` is missing, and Java
then gets no mise entry.

A few Homebrew tools that mise can provide as prebuilt binaries (currently `d2` and `mas`) can be moved the same way:
`init` lists the ones you have installed with Homebrew and you pick which to move (none by default). `ffmpeg`, `make`
and `poppler` are not offered, because mise would build or repackage them rather than ship a binary.

The container runtime is exactly one of Docker Desktop, OrbStack or Colima (or none), never several. If one is already
installed it is used without asking; if more than one is installed you are asked which to use; if none is, you pick
(Docker Desktop is the default). Local LLM runners (Ollama, Jan, Msty, and LM Studio on Apple Silicon) are a
multi-select that defaults to none; any that are already installed are enabled without asking and are never installed a
second time.

The terminal emulator is a single choice (`iterm2` by default, or `ghostty`, `warp`, `alacritty`, `kitty`, `hyper`,
`wezterm`, `terminal`). The chosen one is installed as a Homebrew cask; `terminal` means the built-in Terminal.app and
installs nothing.

Editors and IDEs are a multi-select that defaults to Visual Studio Code only. Alternatives are Zed, Cursor, VSCodium,
Sublime Text, WebStorm, IntelliJ IDEA and PyCharm; each selected one is installed as a Homebrew cask. In
`init-defaults.toml` the key is `tools.editors`, a list of cask names.

AI coding assistants (Claude Code, Gemini CLI, Codex CLI, opencode, Antigravity CLI, Mistral CLI) are independent yes/no
answers that default to no. Everything except Claude Code is installed through `mise`. Claude Code is installed only
when missing: the install script checks `~/.local/bin/claude` as well as the PATH (that directory is not on the PATH
inside chezmoi scripts), runs the official installer, and falls back to Homebrew with a warning if that fails. Only
Claude Code has managed config so far (see below), and it is applied only when Claude Code is enabled.

Notes tools (Obsidian, Notion, Logseq) are independent yes/no answers, so any combination works, including none.
Obsidian additionally asks for a vault path and Logseq for a graph path; neither is asked unless that tool is selected.
The Obsidian app is installed when it is not already in `/Applications`.

Opera and Vivaldi are optional browser installs (yes/no, default no), separate from the primary browser choice.

To re-run setup on a machine that already has the config, use `mise run init` (only new keys are prompted), then
`mise run plan` and `mise run apply`. Read the plan first: `apply` overwrites any managed file that was edited in place,
for example `~/.claude/settings.json`. `run_onchange` scripts only re-run when their rendered content changes, so
`chezmoi apply --include=scripts` printing nothing means they are up to date; it does not apply config files. Apply a
single file with `chezmoi apply <target>`. The brew install step never runs `brew update` or upgrades casks, so upgrade
those yourself.

## What gets applied

- Shell config (zsh, aliases and functions, oh-my-posh theme), git config, `lsd`, `fnox`, `mise` and vim config
- Finicky URL routing (`~/.config/finicky`, when the Finicky app is chosen) and atuin history config (with the shell
  tool group)
- A toggle-driven `brew bundle` on every change (the repo `Brewfile` is a reference list and is not applied)
- One container runtime (Docker Desktop, OrbStack, Colima or none); PATH and aliases are only generated for the one you
  choose, and one that is already installed is used without asking
- macOS defaults (dock, Finder, screenshots, software update unless `tools.enable.macos_updates` is false, TouchID for
  sudo) via `run_onchange` scripts
- A OneDrive LaunchAgent plist
- Tools listed in `dot_config/mise/config.toml`, managed by `mise` (upgrades wait 7 days after release)
- Optional tool groups (`tools.groups`, listed in `.chezmoidata/tool-groups.yaml`) and GUI apps (`tools.apps`), none
  unless chosen at `init`; their third-party tap packages are trusted first when `tools.trust_taps` is yes

## Claude Code config

`dot_claude/` manages the portable parts of `~/.claude` (only when Claude Code is enabled):

- `CLAUDE.md`, the `cbm-*` hook scripts
- `settings.json` and `.mcp.json`, rendered from templates so machine paths use the home directory instead of being
  hardcoded
- With iTerm2 as the terminal only: the `it2` agent-status hooks (all other hooks are unaffected)
- With Obsidian enabled only: the Obsidian MCP server entry, its two hooks (`obsidian-context.sh`, `capture-insight.sh`)
  and the `obsidian/*.py` scripts, with the vault path filled in from your answer
- The user-scope `codebase-memory-mcp` server: Claude Code does not load user-wide servers from `~/.claude/.mcp.json`,
  so `.chezmoiscripts/run_after_register-claude-mcp` registers it with `claude mcp add` whenever the entry in
  `~/.claude.json` is missing or points elsewhere (a custom command there is replaced). If `claude` or the server binary
  is not installed yet, it says so and retries on the next apply

Not managed (see `.chezmoiignore`): skills, agents, plugins, and all runtime or session data (`projects/`,
`history.jsonl`, `cache/`, `sessions/`, `venvs/`, the Obsidian vector database, and so on). No secrets live in these
files; keep tokens in `fnox`. Changes are committed manually, with no auto-commit or auto-push hooks. Preview with
`mise run plan` before applying.

## Finicky

With `finicky` in `tools.apps`, the repo installs [Finicky](https://github.com/johnste/finicky) and renders its config
in `~/.config/finicky`. Finicky opens each link in the browser its rules choose. Three browser roles decide where:

| Role               | Default | Gets                                                                                                      |
| ------------------ | ------- | --------------------------------------------------------------------------------------------------------- |
| `work_browser`     | Firefox | Work sites the handlers know (AWS, Jira, GitLab, Snyk, SonarCloud and others) and your `extra_work_hosts` |
| `personal_browser` | Brave   | Every link no rule matches                                                                                |
| `tooling_browser`  | Chrome  | The LLM provider, GitLab Pages, local HTML files, and Microsoft sign-in (in `chrome_work_profile`)        |

Your work sites, hosts and profile names are private, so they are not in this repository. Set them in the `[finicky]`
table of `~/.config/chezmoi/init-defaults.toml` (all keys are listed in `init-defaults.example.toml`):

- Browser names: `brave`, `chrome`, `edge`, `firefox`, `opera`, `safari` or `vivaldi`. A `*_profile` only works on the
  Chromium ones (Brave, Chrome, Edge, Vivaldi). A wrong name or an unusable profile prints a warning, and the role's
  default is used.
- `personal_browser` is separate from `tools.browser`, which only chooses the browser pinned in the Dock.
- While a host value is unset, `chezmoi init` names it in a warning and its handler uses a placeholder. `warn = false`
  hides the warning.
- After changing the file, run `mise run init`, then `mise run apply`. chezmoi keeps the answers it stored, so deleting
  a key from `init-defaults.toml` does not remove it: delete it from the `[data.finicky]` table of
  `~/.config/chezmoi/chezmoi.toml` too. On another machine that already uses this repo, new keys take effect only after
  `mise run init`.
- Start Finicky once and allow it to be set as the default browser. If a change does not take effect, quit Finicky and
  start it again.

## Day-to-day

Tasks are defined in `mise.toml`:

```sh
mise run plan     # chezmoi diff
mise run apply    # chezmoi apply
mise run init     # re-run chezmoi init
mise run format   # prettier on markdown
mise run lint     # rumdl on markdown
```

Git hooks are managed by [hk](https://hk.jdx.dev/) (`hk.pkl`): [betterleaks](https://github.com/betterleaks/betterleaks)
scans every staged change for secrets, and prettier, rumdl and doctoc run on markdown files. CI
(`.github/workflows/secret-scan.yml`) runs two independent scanners, both pinned in `mise.toml`: betterleaks on the
commits each push or PR adds (the full history weekly), and [kingfisher](https://github.com/mongodb/kingfisher) on the
full history every run, which also checks whether a secret it finds is still live.

Versions in `mise.toml`, in `mise-tools.toml` and in the workflow actions are pinned exactly.
[Renovate](https://docs.renovatebot.com/) (`renovate.json`) proposes updates on Sunday nights (Europe/London) once a
release is 30 days old: minor, patch and digest updates come as one PR that merges itself when CI passes, majors as
separate PRs to review. Security fixes are opened immediately. hk is held at 2.0.1 because `hk.pkl` pins that release's
schema; bump both together by hand. No hk release has an Intel macOS build, so mise cannot install hk there.

`mise-tools.toml` holds the version of every global tool written to `~/.config/mise/config.toml` (base tools, tool
groups, languages and the move-to-mise list). Renovate groups its minor and patch updates in one PR, which merges itself
once the `mise pins` workflow has installed each changed version on Linux, macOS arm64 and macOS Intel. Languages, tools
compiled from source (`cargo:`), perl and sqlite come in a second PR to review by hand; Python stays on 3.13. Renovate
cannot read the Java (Temurin 11), `glab`, `kingfisher` and `vim` pins; bump those by hand, with `mise latest <tool>`
for the version (`mise latest java@temurin-11` for Java). After a merge, `chezmoi apply` writes the new versions and
runs `mise install`. `mise upgrade` and `mise use -g` do not move global tools past their pins any more; to drop the
versions they replace, run `mise prune`.

Some group tools do not build everywhere. `toolPlatforms` in `.chezmoidata/tool-groups.yaml` keeps them off the
platforms they cannot install on (macmon is Apple Silicon only; pkl has no Intel Mac build). aube, in the `dev` group,
has no Intel Mac build either, so an Intel Mac compiles it from source on its first apply and on each update, a few
minutes each time, with Rust from mise and `cmake` from Homebrew.

## GitHub tokens

No long-lived GitHub token is exported to the shell, so plain `gh` is not logged in. A classic PAT (no scopes needed)
can be stored for rate limits; it is exported only as `HOMEBREW_GITHUB_API_TOKEN` and `MISE_GITHUB_TOKEN`, never as
`GITHUB_TOKEN`. `gh` instead gets a short-lived (1 hour) GitHub App installation token from a
[fnox `github-app` lease](https://github.com/jdx/fnox/blob/main/docs/leases/github-app.md), set as `GH_TOKEN` for one
command only.

### Rate-limit token (optional)

mise and Homebrew download from GitHub without a token, but anonymous requests have a low hourly limit that a fresh
machine or a large `mise install` can reach. A classic token with no scopes lifts that limit and can only read public
data.

1. On GitHub: profile picture > **Settings** > **Developer settings** > **Personal access tokens** > **Tokens
   (classic)** > **Generate new token** > **Generate new token (classic)**. Fill in a **Note** (for example
   `<machine> rate limit`), pick an **Expiration**, leave every scope unticked, and click **Generate token**. Save the
   token in your password manager.

2. On macOS, store it in the keychain item fnox reads (service `fnox`, account `GITHUB_TOKEN`). Run this in a terminal
   window you can type into, and paste the token at the `password data for new item:` prompt (nothing is shown; `-U`
   replaces an existing item):

   ```sh
   security add-generic-password -U -s fnox -a GITHUB_TOKEN -w
   ```

   On Linux, put the token in a file and encrypt it as in step 4 of [Set up an account](#set-up-an-account) (the age
   command, with that file instead of the `.pem`), then set the printed ciphertext as `secrets.github_token_age` in
   `~/.config/chezmoi/init-defaults.toml` and run `mise run init && mise run apply`.

3. Open a new shell. fnox reports `+2 MISE_GITHUB_TOKEN, HOMEBREW_GITHUB_API_TOKEN`, and this prints `set`:

   ```sh
   echo ${MISE_GITHUB_TOKEN:+set}
   ```

When the token expires, generate a new one and repeat step 2.

### How it works

- Each account you want tokens for (your personal account, or an org) is one entry in
  `~/.config/chezmoi/init-defaults.toml`, pointing at a GitHub App installed on that account. The entry for your
  personal account is `github_app.user` and is used by plain `fnox exec`; each org is `github_app.orgs.<org>` and
  becomes a fnox profile, used with `fnox -P <org> exec`. One token only ever covers one installation.
- The token acts as the app, not as you: issues, comments and PRs show the author `<app-slug>[bot]`. It is narrowed to
  contents read, issues write and pull requests write, whatever else the app is allowed, so it cannot push, merge or
  change settings. Push with git over SSH as yourself.
- The token is cached and reused until 5 minutes before it expires. An account with no entry gets no lease: the command
  still runs, unauthenticated.

```sh
fnox -P <org> exec -- gh pr list --repo <org>/<repo>
fnox -P <org> exec -- gh issue create --repo <org>/<repo> --title "..." --body "..."
fnox exec -- gh repo list               # personal account (github_app.user)
fnox -P <org> lease list --active       # cached token and its expiry
fnox -P <org> lease revoke github       # revoke the cached token on GitHub now
```

### Set up an account

Do this once per account (`<owner>` is your username or the org). Creating, installing and keying an app has no API, so
steps 1 to 3 are in the browser; the URL below fills in the form for you.

1. Create a private GitHub App owned by that account. Open the URL (for your personal account, use
   `https://github.com/settings/apps/new?...` with the same parameters), change the name if it is taken (names are
   global), and click **Create GitHub App**:

   ```text
   https://github.com/organizations/<owner>/settings/apps/new?name=<owner>-cli-bot&url=https://github.com/<owner>&public=false&webhook_active=false&contents=read&issues=write&pull_requests=write
   ```

   Keep "Only on this account" (the default for `public=false`): an app that any account can install gains nothing here.
   You can reuse an app the account already has instead, if it has at least those three permissions; the lease asks for
   no more than that. Note the app's slug (the last part of its settings URL): it is the bot's login.

2. Install it: on the app's page, **Install App**, choose the account, and pick all repositories or just the ones you
   want. The installation ID is the number at the end of the URL you land on
   (`.../settings/installations/<installation_id>`). The app ID is on the app's **General** page.

3. Create a key pair: on the app's **General** page, under **Private keys** (shown as "Credentials as Key Pairs" on some
   accounts), **Generate a private key**. A `.pem` file downloads. Give each machine its own key pair, separate from any
   CI key, so you can revoke one without the others.

4. Store the key and delete the download. On macOS it goes into the keychain (service `fnox`, account
   `GITHUB_APP_PRIVATE_KEY_<org>`, or `GITHUB_APP_PRIVATE_KEY` for your personal account) through a throwaway fnox
   config, so the global one is not touched and the key is never printed:

   ```sh
   f=~/Downloads/<app-slug>.<date>.private-key.pem && d=$(mktemp -d) &&
     printf '[providers.keychain]\ntype = "keychain"\nservice = "fnox"\n' > "$d/k.toml" &&
     FNOX_CONFIG_DIR="$d" fnox -c "$d/k.toml" set K --provider keychain \
       --key-name GITHUB_APP_PRIVATE_KEY_<org> --from-file "$f" && rm -rf "$d" "$f"
   ```

   On Linux it is stored as an age ciphertext for your `secrets.age_recipient` instead. This prints the value for
   `key_age` in step 5 (ciphertext only, safe to keep in `init-defaults.toml`):

   ```sh
   f=~/Downloads/<app-slug>.<date>.private-key.pem && d=$(mktemp -d) &&
     printf '[providers.age]\ntype = "age"\nrecipients = ["%s"]\n' "<age_recipient>" > "$d/k.toml" &&
     FNOX_CONFIG_DIR="$d" fnox -c "$d/k.toml" set K --provider age --from-file "$f" &&
     sed -n 's/.*value = "\([^"]*\)".*/\1/p' "$d/k.toml" && rm -rf "$d" "$f"
   ```

5. Add the entry to `~/.config/chezmoi/init-defaults.toml` (it is outside the repo; the IDs are not secret, but they
   stay out of a public repo). See `init-defaults.example.toml`:

   ```toml
   [github_app.orgs.<org>]          # or [github_app.user] for your personal account
   app_id = "<app_id>"
   installation_id = "<installation_id>"
   slug = "<app-slug>"              # optional: names the bot in ~/.claude/CLAUDE.md
   # key_age = "<ciphertext>"       # Linux only, from step 4
   ```

6. Render it and check the token works:

   ```sh
   mise run init && mise run apply
   fnox -P <org> exec -- gh auth status    # shows <app-slug>[bot] (GH_TOKEN)
   ```

To stop using an account, delete its entry and run step 6, then delete the keychain item and the key pair on the app.
The keychain item and the key can mint tokens with every permission the app has, so treat them as high value.

### Your own fnox entries (optional)

chezmoi writes `~/.config/fnox/config.toml` from this repo, so anything you add to that file yourself is replaced at the
next apply (chezmoi asks first when the file changed since it last wrote it). If you keep your own entries there, for
example values stored with `fnox set` or by a mise task of yours, tell chezmoi to leave the file alone on that machine:

1. Add these lines to `~/.config/chezmoi/init-defaults.toml` (or the key to its existing `[secrets]` table):

   ```toml
   [secrets]
   manage_fnox_config = false
   ```

2. Run `mise run init`, so chezmoi stores the setting.

3. Run `mise run plan`: `.config/fnox/config.toml` no longer appears in it. Apply as usual.

From then on that file is yours: changes to the repo's fnox template (a new lease, a new secret name) no longer reach
it, so copy what you need by hand. Deleting the lines from `init-defaults.toml` is not enough to undo it, because
chezmoi keeps the stored answer: also remove `manage_fnox_config` from `[data.secrets]` in
`~/.config/chezmoi/chezmoi.toml`, then run `mise run init` again. Your own mise tasks in `~/.config/mise/tasks/` are
never touched: chezmoi manages only `~/.config/mise/config.toml` in that folder.
