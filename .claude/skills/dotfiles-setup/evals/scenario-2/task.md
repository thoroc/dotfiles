# Scenario: Turn a setting back off

A person set `[finicky] work_browser = "chrome"` last week. They deleted that line from `init-defaults.toml` and ran
`chezmoi apply`, but work links still open in Chrome. Explain why, and fix it with them.

They add that a mise task of theirs stores values in `~/.config/fnox/config.toml`, and they are worried the next apply
will overwrite them. Deal with that too.
