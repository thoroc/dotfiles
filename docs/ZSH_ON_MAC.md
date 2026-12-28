# How zsh loads this repo's shell files on macOS

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Which files zsh reads, and when](#which-files-zsh-reads-and-when)
- [The macOS twist: path_helper](#the-macos-twist-path_helper)
- [How this repo lays the files out](#how-this-repo-lays-the-files-out)
- [Apps that miss the shell's `PATH`](#apps-that-miss-the-shells-path)
- [Further reading](#further-reading)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

## Which files zsh reads, and when

zsh reads its startup files in a fixed order. For each step it reads the system file in `/etc` first, then yours in the
home directory (this repo does not set `ZDOTDIR`, so that is `$HOME`).

| Order | File        | Read by                      |
| ----- | ----------- | ---------------------------- |
| 1     | `.zshenv`   | every zsh, including scripts |
| 2     | `.zprofile` | login shells                 |
| 3     | `.zshrc`    | interactive shells           |
| 4     | `.zlogin`   | login shells, after `.zshrc` |
| 5     | `.zlogout`  | login shells, when they exit |

Which kind of shell you get decides which files run:

- **A new Terminal or iTerm2 window or tab** starts a login, interactive shell: `.zshenv`, `.zprofile`, `.zshrc`.
- **An SSH session** is also login and interactive.
- **`zsh` typed inside an existing shell** is interactive but not login: `.zshenv` and `.zshrc` only.
- **A zsh script** (`zsh script.zsh`, a launchd job running zsh) is neither: `.zshenv` only. Scripts with a `bash` or
  `sh` shebang, such as chezmoi's own scripts, read none of these files.

So anything a script needs must be in `.zshenv`, and anything every interactive shell needs (prompt, aliases, tool
activation) belongs in `.zshrc`, not `.zprofile`.

## The macOS twist: path_helper

macOS ships `/etc/zprofile`, which runs `/usr/libexec/path_helper`. It rebuilds `PATH` from `/etc/paths` and
`/etc/paths.d`, putting those system directories first. In a login shell this happens after `~/.zshenv`, so directories
that `.zshenv` put at the front of `PATH` (Homebrew, the GNU tools, `~/.local/bin`) end up behind `/usr/bin` and `/bin`.

That is why this repo sources the shared environment twice: once from `.zshenv` (so scripts get it) and again from
`.zshrc` (so interactive shells get the right order after `path_helper`). `.common.zsh` starts with
`typeset -gU path manpath`, so every zsh keeps only the first copy of each entry, including the second pass and
non-interactive shells. It puts Homebrew's `bin` and `sbin` and the GNU tools (`gnubin`) on `PATH`, but not keg-only
formulae: add one explicitly when a tool needs it.

## How this repo lays the files out

chezmoi writes the real files to `~/.config/zsh/` and puts symlinks in the home directory, where zsh looks for them
(`symlink_dot_zshenv.tmpl`, `symlink_dot_zprofile.tmpl`, `symlink_dot_zshrc.tmpl`).

| File in `~/.config/zsh/` | Linked from   | What it does                                                                        |
| ------------------------ | ------------- | ----------------------------------------------------------------------------------- |
| `.zshenv`                | `~/.zshenv`   | Sources `.common.zsh`, nothing else                                                 |
| `.zprofile`              | `~/.zprofile` | Homebrew's `shellenv`, plus Cargo, pyenv, jenv and OrbStack when those are enabled  |
| `.zshrc`                 | `~/.zshrc`    | Aliases, `.common.zsh` again, fnox then mise, zoxide, the prompt, deduplicated PATH |
| `.common.zsh`            | (sourced)     | Locale, `PATH` (local bins, Homebrew, GNU tools), AWS, containers, language tools   |
| `.aliases.zsh`           | (sourced)     | Aliases, sourced first by `.zshrc`                                                  |

`.zlogin` and `.zlogout` are not managed.

A few ordering rules inside `.zshrc` matter:

- fnox loads before mise, so `MISE_GITHUB_TOKEN` is in the environment when mise starts.
- Tools installed by mise (zoxide, oh-my-posh) are set up after mise is activated, because they are only on `PATH` from
  then on.
- The shell tool group's plugins load with syntax highlighting last, as its documentation asks.
- SDKMAN! loads near the end, as its documentation asks, and `typeset -U PATH` is the last line.

To check which files a login shell reads, and in what order, start one with source tracing:

```sh
zsh -o sourcetrace -lic exit 2>&1 | grep sourcetrace
```

Drop the `-l` to see an interactive shell that is not a login shell.

## Apps that miss the shell's `PATH`

At start, the Claude desktop app runs one login shell to read its environment and gives up after 5 seconds. A slow start
then leaves the sessions opened at that moment without mise's tools, so hooks fail with `node: command not found`.

`~/.local/bin` holds small scripts for `node`, `npx`, `aislop`, `uv` and `uvx` (`dot_local/bin/`, all from
`.chezmoitemplates/tool-fallback.sh`), because the app searches that folder even when it could not read the shell. Each
script runs the next copy of the tool on `PATH`, and mise's latest only when there is none.

They are scripts and not links because `.common.zsh` puts `~/.local/bin` first in every new zsh. A link there would win
over a project's pinned version in any zsh script.

## Further reading

- The zsh manual's [Startup/Shutdown Files](https://zsh.sourceforge.io/Doc/Release/Files.html) section.
- [What goes where](https://apple.stackexchange.com/questions/388622/zsh-zprofile-zshrc-zlogin-what-goes-where), the Ask
  Different answer an earlier version of this page was based on.
