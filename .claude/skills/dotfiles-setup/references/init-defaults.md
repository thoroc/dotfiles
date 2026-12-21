<!-- DOCTOC SKIP -->

# Chapter: init-defaults.toml

`~/.config/chezmoi/init-defaults.toml` holds the answers `chezmoi init` would otherwise prompt for, and every private
value. `.chezmoi.toml.tmpl` reads it (or the file named by `$CHEZMOI_INIT_DEFAULTS`), and its keys win over stored
answers. `init-defaults.example.toml` in the repo lists every key, commented, with placeholders.

## Questions, in order

1. **Is there a copy from another machine?** The usual source is a 1Password secure note holding the whole file (README
   step 4). If there is one, restore it and go to step 4 below.
2. **Identity.** `[user.work]` name and email, `[user.github]` name (the GitHub username) and email.
3. **Folders.** `projects_dir`, `gh_projects_dir`, `gitlab_projects_dir` (top-level keys, above the first table).
4. **Tool choices.** Walk through `[tools]` with the person: `prompt`, `ls`, `terminal`, `browser` (the Dock browser,
   not Finicky's), `editors`, `js_pm`, `groups`, `apps`, `trust_taps` (whether to trust the third-party tap packages of
   those groups and apps, such as the `okta` cask; say what a yes covers), `container`, `llm`, and the `[tools.ai]` and
   `[tools.notes]` toggles. For each, say what the default is and that an app already in `/Applications` is detected.
   The meaning of each is in `CLAUDE.md` (Architecture). Language-specific dev tools are left to projects, not added
   here.
5. **Languages.** Detected at init; only the Homebrew-to-mise `migrate` question needs an answer.

Write the answers with the editing rules in `SKILL.md`, then run init.

## Checks

- `chezmoi init` prints no prompt for a key the file sets. A prompt means a key is missing or misnamed: compare it with
  the example file.
- `chezmoi data | grep -c finicky` and similar quick reads confirm a value reached the stored data. Do not print the
  values back to the screen without a reason.
