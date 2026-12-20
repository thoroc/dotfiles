<!-- DOCTOC SKIP -->

# Triage a tool's config before migrating it

Sort every file under the tool's config folder into one of these kinds. Only "Config" is copied into the repo.

| Kind           | Examples                                                           | Action                                                                 |
| -------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Config         | settings, themes, aliases, keymaps                                 | Migrate                                                                |
| State          | caches, history, sessions, databases, lockfiles, plugin dirs       | Do not migrate; add to `.chezmoiignore` if the dir is shared           |
| Secrets        | tokens, API keys, passwords, private keys                          | Never commit; route to `fnox`                                          |
| Private values | work hosts, tenant or account ids, profile names, work emails      | Never commit; read from `init-defaults.toml` through a template        |
| Self-rewriting | files the tool rewrites at runtime (window geometry, recent files) | Flag to the user; prefer migrating a stable subset or a symlink target |

Scan before copying:

```sh
rg -i "token|secret|password|api[_-]?key|BEGIN .*PRIVATE|://[^/ ]*:[^@ ]*@|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|SAMLRequest" <files>
```

The last two patterns catch GUIDs (tenant and account ids) and captured sign-in URLs, which a secret scanner does not
flag but a public repository must not hold. Read comments too: a URL pasted into a comment can carry an organisation id.

A secret becomes an `fnox` entry (keychain on macOS, age on Linux), with the config reading it from the environment. A
private value becomes a key in `init-defaults.toml` (documented with a placeholder in `init-defaults.example.toml`),
copied into the data by `.chezmoi.toml.tmpl` and rendered by the tool's `.tmpl` file.
