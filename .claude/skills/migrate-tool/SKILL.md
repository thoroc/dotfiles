---
name: migrate-tool
description: 'Move a tool that is configured locally on this machine into the dotfiles repo (chezmoi source), with a per-platform install path. Use when asked to "add", "migrate", "manage" or "bring <tool> into the dotfiles".'
---

<!-- DOCTOC SKIP -->

# Migrate a locally configured tool into the dotfiles

Conventions live in `CLAUDE.md` (repo root). Read its Architecture and Conventions sections first; do not restate them
here. Platforms: macOS Intel, macOS arm, Linux (Debian/Ubuntu).

## Mindset

- **The repository is public, and the source is shared by every machine.** A line added here lands on the other Mac at
  its next apply and on GitHub at the next push. Ask "who else gets this?" before "does it work here?".
- **Existing machines must not notice.** A new toggle defaults to the old behaviour, and with the toggle off every
  rendered file is byte-identical to before. Prove it by rendering `origin/main` and the branch with the same answers.
- **The blast radius is the job, not the line.** The tool's config is the easy part; its install, PATH, shell
  integration, ignore rules, prompts and docs are where migrations break.
- **Detect, do not ask.** If the tool, app or language is already installed, the template should find it rather than
  prompt.

## When to Use

- A tool is configured by hand on this machine and should come from the repo on every machine.
- A tool's install should move (for example from Homebrew to mise, or into a tool group).
- A desktop app should become an optional install.

## When Not to Use

- Setting the private values of an existing setup: use `dotfiles-setup`.
- Language-specific dev tools: they stay in each project, not in the dotfiles.
- General chezmoi questions with no tool to migrate.

## Workflow

1. **Detect how it is installed here.** `type -a <tool>` (duplicates and stale copies, such as an old `~/bin/chezmoi`
   shadowing mise's), `mise ls | rg <tool>`, `brew list --formula --cask | rg <tool>`, `/Applications`,
   `apt list --installed`. Find its config: `~/.config/<tool>`, `~/.<tool>rc`, `~/Library/Application Support`.
2. **Triage the config** into config, state, secrets, private values and self-rewriting files, and scan it before
   copying anything ([triage](references/triage.md)).
3. **Choose the install path per platform** ([install paths](references/install-paths.md)). Never add an install for
   something already provided another way. If the tool is optional, add a toggle: a prompt in `.chezmoi.toml.tmpl`
   (macOS-only prompts inside the `$darwin` guard), consumers reading it with `dig` and a default equal to the old
   behaviour, and a line in `init-defaults.example.toml`. A mise tool also gets its exact version in `mise-tools.toml`,
   and its template line reads the pin; `mise run check-pins` fails otherwise.
4. **Edit the source.** Config under `dot_config/<tool>/` (chezmoi naming: `dot_`, `private_`, `executable_`,
   `symlink_`); a `.tmpl` only when it needs data, with machine paths as `{{ .chezmoi.homeDir }}`. Gate OS-specific
   content on `.chezmoi.os` and optional content in `.chezmoiignore`. Shell integration: shared env in
   `dot_config/zsh/dot_common.zsh.tmpl`, interactive init in `dot_zshrc.tmpl` (before the aliases), login init in
   `dot_zprofile.tmpl`, aliases in `dot_aliases.zsh.tmpl`, each guarded with `command -v`. Update `CLAUDE.md` and
   `README.md` when a toggle or convention appears.
5. **Verify** (exit when all pass):
   1. `chezmoi execute-template --source ~/.dotfiles < <file>` for every touched template, then parse the output
      (`zsh -n`, a TOML or JSON parser).
   2. Render `origin/main` and the branch with the same stored answers: only the intended files change, and nothing
      changes with the toggle off.
   3. `mise run plan` (`chezmoi diff`) on this machine: only the intended files change.
   4. Linux: `execute-template` cannot fake `.chezmoi.os`; run `chezmoi init` and `apply` in a Debian container
      (`CHEZMOI_INIT_DEFAULTS` pointing at a full answers file, the repo mounted read-only).
   5. Both branches: toggle on and off, tool present and missing.
   6. Commit only the files that belong to the change (`git commit -o <files>`), conventional message, and scan the diff
      for private values before pushing.

## Anti-Patterns

### NEVER commit a private value, even in a comment

**WHY:** the repository is public, and a removal commit still shows the line. A captured sign-in URL pasted into a
comment carries organisation ids that no secret scanner flags.

```text
BAD:  // https://app.example.com/sso?redirectUrl=…login.example.net%2F<organisation-guid>%2Fsaml2…
GOOD: no captured URL; the value, if needed, comes from [finicky] in init-defaults.toml via config.local.ts.tmpl
```

**Consequence:** the value stays in the git history and in the pull request on GitHub for good.

### NEVER `fail` or `warnf` in a target template

**WHY:** a `fail` in one target stops the whole apply for every target that sorts after it; a `warnf` there prints on
every `status`, `diff` and `apply`, not once.

```text
BAD:  {{ if not (hasKey $browsers $name) }}{{ fail "unknown browser" }}{{ end }}   (in dot_config/finicky/…tmpl)
GOOD: warn and fall back to the default in the target; put validation that must stop in .chezmoi.toml.tmpl (runs at init)
```

**Consequence:** one typo in a defaults file blocks `.config/zsh`, `.zshrc` and the run scripts on that machine.

### NEVER use `promptMultichoiceOnce` for a list answer

**WHY:** it ignores stored and overridden lists, so it re-prompts on every `init` and ignores `init-defaults.toml`.

```text
BAD:  {{ $apps := promptMultichoiceOnce . "tools.apps" "Apps" $choices }}
GOOD: {{ if not (kindIs "slice" (dig "tools" "apps" "" $d)) }}{{ $apps = promptMultichoice "Apps" $choices (list) }}{{ end }}
```

**Consequence:** every `mise run init` asks again and silently drops the answer from the defaults file.

### NEVER source a new init file after the aliases in `.zshrc`

**WHY:** the `-h` and `--help` global aliases expand inside anything sourced after them; they broke `sdkman-init.sh`.

```text
BAD:  source dot_aliases.zsh … then source "$SDKMAN_DIR/bin/sdkman-init.sh"
GOOD: tool init above the aliases; the aliases stay the last thing sourced
```

**Consequence:** the tool's init fails in every new shell, with an error that does not mention the aliases.

### NEVER use `.homebrew_prefix` outside a darwin guard

**WHY:** it is empty on Linux, so the path renders as `/bin/…` or `/opt/…` relative to nothing.

```text
BAD:  export PATH="{{ .homebrew_prefix }}/opt/foo/bin:$PATH"
GOOD: {{ if eq .chezmoi.os "darwin" }}export PATH="{{ .homebrew_prefix }}/opt/foo/bin:$PATH"{{ end }}
```

**Consequence:** a broken PATH entry on every Linux machine.

### NEVER let `brew bundle` install an app that already exists outside Homebrew

**WHY:** `brew bundle` stops when the app is in `/Applications` but not installed by Homebrew, so nothing after it runs.

```text
BAD:  cask "docker" in the bundle
GOOD: after the bundle: [ -d /Applications/Docker.app ] || brew install --cask docker
```

**Consequence:** the install script fails half-way on any Mac where the app came from its own installer.

## References

| Topic                                                    | Reference                                                           | When to Use                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------- |
| Kinds of config file, the pre-copy scan, private values  | [Triage](references/triage.md)                                      | Step 2, before copying any file into the repo                 |
| Install location per platform, proving prebuilt binaries | [Install paths](references/install-paths.md)                        | Step 3, choosing mise, Homebrew, apt or a cask                |
| Repository architecture and conventions                  | [CLAUDE.md](https://github.com/thoroc/dotfiles/blob/main/CLAUDE.md) | Before the first edit, to find every consumer of what changes |
