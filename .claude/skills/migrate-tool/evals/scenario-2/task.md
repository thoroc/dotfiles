# Scenario: Shell integration and validation for a new tool

A new tool, `acmeenv`, needs `eval "$(acmeenv init zsh)"` in interactive shells, an extra PATH entry under the Homebrew
prefix on macOS, and its config file `dot_config/acmeenv/config.toml.tmpl` must reject an unknown `[acmeenv] mode` value
from init-defaults.toml.

Write the template and `.zshrc` changes you would make, and say where the validation lives and what happens on Linux.
