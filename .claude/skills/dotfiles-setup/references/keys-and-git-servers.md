<!-- DOCTOC SKIP -->

# Chapter: SSH keys and git servers

Commits are signed with SSH keys from the first one, so the keys must be in place before the first apply.

## Questions, in order

1. **Which git servers does the person use?** GitHub, a company GitLab, others.
2. **One server or several?** This decides the key file names, so settle it before any key is created.
   - **The fixed pair** (GitHub plus one work GitLab, no list): the base and GitHub identities sign with
     `~/.ssh/id_ed25519.pub` unless `[user.github] signing_key` names another file; the work identity signs with
     `~/.ssh/id_ed25519_gitlab.pub`. Remotes are matched with `work_remote_patterns` and `github_remote_patterns`.
   - **A list of servers** (`[[git.servers]]`, any set, keys named per server): each server signs with
     `~/.ssh/id_ed25519_<name>.pub` unless its entry sets `signing_key`. Entries carry `name`, `identity` (`github` or
     `work`) or `user_name` / `user_email`, and `remote_patterns` or `dirs`; `[git] default` names the server for
     repositories that match none.
3. **Do those key files exist?** Ask for the names the chosen mode expects; do not look in `~/.ssh`. Keys from another
   machine: the person copies them and runs `chmod 600` on each private key. Missing keys: the person creates each with
   `ssh-keygen -t ed25519 -f ~/.ssh/<file name from step 2> -C "<email for that server>"` and adds the public key to the
   server as both an authentication key and a signing key. If existing keys have other names, set `signing_key` rather
   than renaming them.
4. **How should git pick the identity?** `[git] match = "gitdir"` (by the folder a clone is in) or `"remote"` (by its
   remote URL, git 2.36 or later, so a clone works anywhere). Recommend `remote` when clones live in several places.
5. **A server without a stub?** Each listed server needs a one-line stub
   `dot_config/gitconfig/servers/<name>.gitconfig.tmpl` in the repo (`github` and `gitlab` exist). The stub's file name
   is public: only add one for a server whose name may appear in this public repository. Otherwise stop and say so.

Patterns are git globs: `**` only crosses `/` after a `/`, so write `git@host:group/**` or `git@host:*/**`, not
`git@host:**`.

## Checks

- After apply, in a scratch repository with a remote of each server and one with none:
  `git config --show-origin user.signingkey` names the expected key, and `git commit -S --allow-empty -m test` works.
- Pushing over SSH needs `~/.ssh/config` host entries; this repo does not manage that file. Signing working does not
  prove pushing works.
