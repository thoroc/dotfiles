#!/usr/bin/env bash
# Installs pinned global mise tools on this machine to prove the pins in mise-tools.toml install here.
# Usage: mise-install-check.sh [<base-ref>]
# With a base ref and a change to mise-tools.toml only, it checks the tools whose pin changed since that
# ref; otherwise (no base, or the template, tool groups or this script changed) it checks every tool.
# The tool list is the mise config rendered for this OS and architecture with every toggle on, so a tool
# that is never written on this platform is not installed here.
# Not checked, because Renovate never merges their updates without review: the languages (node, python,
# go, java, rust, ruby), cargo: tools (compiled from source), perl and sqlite. node and python are still
# installed first when an npm: or pipx: tool needs them.
# The single-quoted $movable and backticks are literal text, not shell expansions.
# shellcheck disable=SC2016
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

base=${1:-}
work=${RUNNER_TEMP:-$(mktemp -d)}/mise-install-check
mkdir -p "$work"
summary=${GITHUB_STEP_SUMMARY:-/dev/stdout}
repo=$PWD
pins_file=$repo/mise-tools.toml
pin() { yq -p toml -oy -r ".tools[\"$1\"] // \"\"" "$pins_file"; }

chezmoi_cmd=(mise x "chezmoi@$(pin chezmoi)" -- chezmoi)

# Data for the render: every toggle on; the move-to-mise list only on macOS, where it exists.
movable='[]'
if [ "$(uname -s)" = Darwin ]; then
  movable=$(grep -oE '\$movable := list [^-}]*' .chezmoi.toml.tmpl | grep -oE '"[^"]+"' | jq -sc .)
fi
groups=$(yq -o json -I0 '.toolGroups | keys' .chezmoidata/tool-groups.yaml)
for ls in eza lsd; do
  jq -n --argjson groups "$groups" --argjson movable "$movable" --arg ls "$ls" '{
    lang: ({} | .golang.manager = "mise" | .java.manager = "mise" | .nodejs.manager = "mise"
           | .python.manager = "mise" | .ruby.manager = "mise" | .rust.manager = "mise"),
    tools: {
      ai: {antigravity: true, codex: true, gemini: true, mistral: true, opencode: true},
      enable: {delta: true}, groups: $groups, js_pm: ["bun", "pnpm", "yarn", "deno"],
      ls: $ls, prompt: "oh-my-posh", migrate_to_mise: $movable
    }
  }' >"$work/data-$ls.json"
  # Run from outside the repo: mise there would fire the repo's enter and postinstall hooks.
  (cd "$work" && "${chezmoi_cmd[@]}" execute-template --source "$repo" --override-data-file "$work/data-$ls.json" \
    <"$repo/dot_config/mise/config.toml.tmpl" >"$work/config-$ls.toml")
done
rendered=$(for f in "$work"/config-*.toml; do yq -p toml -oy -r '.tools | keys | .[]' "$f"; done | sort -u)

changed_since_base() {
  git diff --quiet "$base" -- dot_config/mise/config.toml.tmpl .chezmoidata/tool-groups.yaml \
    .chezmoi.toml.tmpl .github/scripts/mise-install-check.sh
}
if [ -n "$base" ] && changed_since_base; then
  git show "$base:mise-tools.toml" >"$work/base-pins.toml" 2>/dev/null || : >"$work/base-pins.toml"
  wanted=$(jq -rn --slurpfile old <(yq -p toml -o json '.tools // {}' "$work/base-pins.toml") \
    --slurpfile new <(yq -p toml -o json '.tools' mise-tools.toml) \
    '$new[0] | to_entries[] | select($old[0][.key] != .value) | .key' | sort -u)
  scope="pins changed since $base"
else
  wanted=$(yq -p toml -oy -r '.tools | keys | .[]' mise-tools.toml | sort -u)
  scope="every pin"
fi

skip_re='^(node|python|go|java|rust|ruby|perl|sqlite|cargo:.*)$'
tools=$(comm -12 <(printf '%s\n' "$wanted") <(printf '%s\n' "$rendered") | grep -vE "$skip_re" || true)

{
  echo "### mise install check: $(uname -s) $(uname -m)"
  echo
  echo "Scope: $scope; $(printf '%s' "$tools" | grep -c . || true) tool(s) to install."
} >>"$summary"
if [ -z "$tools" ]; then
  echo "Nothing to install on this platform." >>"$summary"
  exit 0
fi

# The rendered config is the only global config (MISE_CONFIG_DIR keeps ~/.config/mise out of a local run),
# so npm: and pipx: tools find node, python and the installers they use (aube, uv, pipx) from it.
cd "$work"
export MISE_CONFIG_DIR="$work/config-dir"
mkdir -p "$MISE_CONFIG_DIR"
export MISE_GLOBAL_CONFIG_FILE="$work/config-eza.toml"
prereqs=()
add_prereq() { grep -qx "$1" <<<"$rendered" && prereqs+=("$1@$(pin "$1")"); }
# A tool the config aliases to cargo: (aube on an Intel Mac) is compiled, so Rust comes first.
if yq -p toml -oy -r '.tool_alias // {} | .[]' "$work/config-eza.toml" | grep -q '^cargo:'; then
  add_prereq rust || true
fi
if grep -q '^npm:' <<<"$tools"; then
  add_prereq node || true
  add_prereq aube || true
fi
if grep -q '^pipx:' <<<"$tools"; then
  add_prereq python || true
  add_prereq uv || true
  add_prereq pipx || true
fi
# A prerequisite that fails is not fatal here: it is a tool in its own right, so the loop below installs it again and
# lists it with the other failures, and the run still reports every tool on this platform.
if [ "${#prereqs[@]}" -gt 0 ] && ! mise install "${prereqs[@]}"; then
  echo "::warning::a prerequisite failed to install (${prereqs[*]}); its failure is listed below"
fi

failed=()
while IFS= read -r tool; do
  version=$(pin "$tool")
  echo "::group::$tool@$version"
  if ! mise install "$tool@$version"; then
    failed+=("$tool@$version")
  fi
  echo "::endgroup::"
done <<<"$tools"

if [ "${#failed[@]}" -gt 0 ]; then
  {
    echo
    echo "Failed to install:"
    printf -- '- `%s`\n' "${failed[@]}"
  } >>"$summary"
  exit 1
fi
echo "All installed." >>"$summary"
