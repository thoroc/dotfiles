---
name: dotfiles-setup
description:
  "Guide a person through the private setup of this dotfiles repo, one question at a time, in the README New Mac order:
  init-defaults.toml, SSH keys and git servers, the fnox backend, and Finicky work, personal and tooling browsers. Use
  for 'set up the dotfiles', 'set up this Mac', 'fill in init-defaults', 'configure Finicky browsers' or 'add a git
  server' in this repository. Not for adding a tool to the repo (migrate-tool) or general chezmoi questions."
---

<!-- DOCTOC SKIP -->

# Set up the private values of this dotfiles repo

This repository is public. Everything personal or work-specific (names, emails, hosts, profile names, keys) lives
outside it, mostly in `~/.config/chezmoi/init-defaults.toml`. This skill helps a person make those choices and write
them there. It never puts a private value into the repository.

Read `README.md` ("New Mac", "Finicky") and `CLAUDE.md` (Architecture) first. Do not restate them; point at them.

## How to work

- **One question at a time.** Say what the choice is for, give the options with a recommendation, and wait.
- **Find out where they are.** New Mac (nothing applied yet), or an existing one (an apply has run)? Has the 1Password
  note with `init-defaults.toml` been restored (README step 4)? Then start at the first chapter not yet done.
- **Chapters, in this order:** [init-defaults](references/init-defaults.md),
  [SSH keys and git servers](references/keys-and-git-servers.md), [fnox](references/fnox.md),
  [Finicky](references/finicky.md). Skip a chapter the person does not need (Finicky only when `finicky` is in
  `tools.apps`).
- **The person runs anything that needs a password, a key or a sudo prompt.** Give the exact command, then check the
  result yourself where you can.

## Never

- Never read `~/.ssh`, `~/.config/fnox` or `~/.config/op`. Ask the person for what you need to know (which key files
  exist, which backend they use).
- Never write a private value into a file in this repository, a commit message or a pull request.
- Never run `chezmoi apply` yourself on the person's machine. Show `chezmoi diff` and let them apply.

## Editing init-defaults.toml

The only file this skill writes is `~/.config/chezmoi/init-defaults.toml`, and only after the person approves the exact
lines.

1. Show the lines to add or change, and the table each goes under.
2. Back up first:
   `cp -p ~/.config/chezmoi/init-defaults.toml ~/.config/chezmoi/init-defaults.toml.bak-<DD-MM-YYYY-HHMM>`. If the file
   does not exist, create it with `mkdir -p ~/.config/chezmoi` and `install -m 600 /dev/null <file>`.
3. Place keys correctly:
   - Top-level keys (for example `gitlab_projects_dir`, `projects_dir`) go above the first `[table]` header.
   - A key of an existing table goes under that table's header. Never add a second header for the same table.
   - `[[git.servers]]` entries go after the `[git]` table's own keys.
4. Keep the mode at 600 (`chmod 600`).
5. Check it parses (chezmoi is in `~/.local/bin` from README step 6 on; before that, check after step 6):
   `chezmoi execute-template '{{ include "'"$HOME"'/.config/chezmoi/init-defaults.toml" | fromToml | len }}'`. It prints
   a number when the file is valid TOML. On an error, restore the backup and say what failed.
6. Run `mise run init` in `~/.dotfiles` (or `~/.local/bin/chezmoi init --source ~/.dotfiles` before mise exists), so
   chezmoi stores the new answers. Read any `warning:` lines it prints and explain them.
7. Remind the person to update the 1Password note, or the next Mac restores the old values.

Deleting a key from `init-defaults.toml` does not remove it: chezmoi keeps the answers it stored in
`~/.config/chezmoi/chezmoi.toml`. Remove it from that file's matching `[data.…]` table too, with the person's approval.

## Finishing

Show `chezmoi diff` (or the part for the files that changed), then hand back to the README step the person is at. Say
which chapters are done and which are left.
