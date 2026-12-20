---
name: dotfiles-setup
description: "Guide a person through the private setup of this dotfiles repo, one question at a time, in the README New Mac order: init-defaults.toml, SSH keys and git servers, the fnox backend, and Finicky work, personal and tooling browsers. Use for 'set up the dotfiles', 'set up this Mac', 'fill in init-defaults', 'configure Finicky browsers' or 'add a git server' in this repository. Not for adding a tool to the repo (migrate-tool) or general chezmoi questions."
---

<!-- DOCTOC SKIP -->

# Set up the private values of this dotfiles repo

## Mindset

- **The repository is public; the answers file is not.** Everything personal or work-specific (names, emails, hosts,
  profile names, keys) lives in `~/.config/chezmoi/init-defaults.toml`, carried between Macs in a 1Password note. The
  skill helps a person make those choices and write them there, and never anywhere else.
- **The person decides and runs; the skill asks and checks.** Choices, passwords, keys and `sudo` belong to the
  person. The skill proposes, shows the exact lines or command, and verifies the result.
- **Stored answers outlive the file.** chezmoi keeps what `init` stored, so a value removed from the defaults file is
  still in effect until it is removed from `~/.config/chezmoi/chezmoi.toml` too.
- **Point, do not restate.** `README.md` ("New Mac", "Finicky") and `CLAUDE.md` (Architecture) hold the details; read
  them first and link to them.

## When to Use

- Setting up this repo on a new Mac, from README step 3 (after the clone) onwards.
- Filling in or changing the private answers on an existing machine: identity, folders, tool choices.
- Adding a git server or a signing key, choosing a fnox backend, or setting Finicky's browsers and work hosts.

## When Not to Use

- Bringing a new tool into the repo: use `migrate-tool`.
- Changing the repo's templates or scripts: that is a code change with its own review.
- Questions about chezmoi in general, outside this repo.

## Workflow

1. **Find out where the person is.** New Mac (nothing applied yet) or an existing one? Has the 1Password note with
   `init-defaults.toml` been restored (README step 4)?
2. **Work through the chapters in order,** skipping any the person does not need:
   [init-defaults](references/init-defaults.md), [SSH keys and git servers](references/keys-and-git-servers.md),
   [fnox](references/fnox.md), [Finicky](references/finicky.md) (only when `finicky` is in `tools.apps`).
3. **One question at a time.** Say what the choice is for, give the options with a recommendation, and wait.
4. **Write the answers** with the editing rules below, then run init and explain any warning it prints.
5. **Hand anything with a password, a key or `sudo` to the person** as one exact command; check the result yourself
   where you can.
6. **Finish:** show `chezmoi diff` for what changed, say which chapters are done and which are left, and hand back to
   the README step the person is at. The person applies.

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

## Anti-Patterns

### NEVER write a private value into the repository

**WHY:** the repository is public, and a removal commit still shows the line. Hosts, organisation ids, profile names and
work emails belong in `init-defaults.toml`.

```text
BAD:  add "intranet.acme-corp.example" to dot_config/finicky/handlers/work.ts
GOOD: [finicky] extra_work_hosts = ["intranet.acme-corp.example"] in ~/.config/chezmoi/init-defaults.toml
```

**Consequence:** the value is public for good, in the history and the pull request.

### NEVER read `~/.ssh`, `~/.config/fnox` or `~/.config/op`

**WHY:** they hold private keys and secrets; the skill only needs to know which files exist and which backend is used,
which the person can say.

```text
BAD:  ls ~/.ssh && cat ~/.ssh/id_ed25519.pub
GOOD: "With the fixed pair, git signs with ~/.ssh/id_ed25519.pub and ~/.ssh/id_ed25519_gitlab.pub. Do both exist?"
```

**Consequence:** a key or token ends up in the conversation and its logs.

### NEVER add a second header for a table that already exists

**WHY:** TOML rejects a duplicate `[finicky]` or `[git]` header, and a key appended at the end of the file lands in
whatever table comes last.

```text
BAD:  append "[finicky]\nwork_browser = \"chrome\"" at the end of a file that already has [finicky]
GOOD: insert work_browser = "chrome" under the existing [finicky] header, then check the file parses
```

**Consequence:** `chezmoi init` fails on a parse error, or a value silently lands in the wrong table.

### NEVER run `chezmoi apply` for the person

**WHY:** an apply replaces files across the home folder; the person approves the diff and runs it.

```text
BAD:  chezmoi apply
GOOD: chezmoi diff ~/.config/finicky, then "run chezmoi apply --force ~/.config/finicky when the diff looks right"
```

**Consequence:** unreviewed changes to shell, git and app config, and on this machine a guard hook may revert them.

### NEVER stop after editing the file

**WHY:** templates read the stored answers, which only change when `mise run init` runs.

```text
BAD:  edit init-defaults.toml, then chezmoi apply
GOOD: edit init-defaults.toml, mise run init, chezmoi diff, then the person applies
```

**Consequence:** the apply renders the old answers, and the change looks as if it did nothing.

## References

| Topic                                                | Reference                                                           | When to Use                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------- |
| The answers file, identity, folders and tool choices | [init-defaults](references/init-defaults.md)                        | First chapter, or when restoring the 1Password note |
| SSH keys, signing and git servers                    | [Keys and git servers](references/keys-and-git-servers.md)          | Before the first apply, or when adding a git server |
| fnox backends and the GitHub token                   | [fnox](references/fnox.md)                                          | Before the first apply (mise needs the token)       |
| Finicky roles, profiles and work hosts               | [Finicky](references/finicky.md)                                    | When `finicky` is in `tools.apps`                   |
| New Mac steps and the Finicky section                | [README](https://github.com/thoroc/dotfiles/blob/main/README.md)    | To find the step the person is at                   |
| Template architecture and conventions                | [CLAUDE.md](https://github.com/thoroc/dotfiles/blob/main/CLAUDE.md) | When a question is about how a value is used        |
