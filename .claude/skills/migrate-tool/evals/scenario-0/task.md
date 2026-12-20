# Scenario: Migrate a CLI whose config holds a token and a work host

A colleague has configured the `acmecli` command-line tool by hand on their Mac. It is installed with Homebrew and also
appears in `mise ls` from an old experiment. Its config folder `~/.config/acmecli/` contains:

- `config.toml` with a theme, keybindings, `api_token = "ghp_example123"` and
  `base_url = "https://acme-internal.example.net"`
- `history.db`, a SQLite file the tool writes on every run
- `cache/` with downloaded data

Write the plan for bringing `acmecli` into this dotfiles repository so every machine gets it: which files go where, how
the install is chosen, what happens to each file in the config folder, and how you will check the change before
committing. The repository is public.
