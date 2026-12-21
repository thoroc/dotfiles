<!-- DOCTOC SKIP -->

# Chapter: fnox secrets backend

fnox resolves secrets (a classic GitHub PAT for Homebrew and mise, GitHub App keys for `gh`) from a backend. Never read
`~/.config/fnox` or `~/.config/op`; ask the person.

## Questions, in order

1. **Which backend?** fnox supports several providers (see the [fnox docs](https://github.com/jdx/fnox)). This repo's
   template uses the macOS keychain on macOS and an age key on Linux (`secrets.age_recipient`). Another provider means
   changing `dot_config/fnox/config.toml.tmpl`, which is a repo change, not a private value.
2. **The classic GitHub PAT** (no scopes), used to avoid GitHub's anonymous rate limit while mise installs tools. With
   the keychain, the person stores it before the first apply (README step 5):
   `security add-generic-password -U -s fnox -a GITHUB_TOKEN -w` (it prompts for the value; never type it into chat).
3. **GitHub App tokens for `gh`?** Optional. The README section "GitHub tokens" covers the `[github_app.*]` entries in
   `init-defaults.toml` and where each private key is kept.
4. **Does anything else write into the fnox config?** For example `fnox set`, or a mise task of the person's that stores
   values there. chezmoi writes `~/.config/fnox/config.toml` from the template on apply, so offer
   `manage_fnox_config = false` under `[secrets]` in `init-defaults.toml`: chezmoi then leaves the file alone, and the
   person keeps it current. Ask; never read the file to find out.

## Checks

- After apply, `fnox check` confirms every required secret is defined, and `fnox get GITHUB_TOKEN >/dev/null && echo ok`
  confirms the PAT resolves without printing it.
