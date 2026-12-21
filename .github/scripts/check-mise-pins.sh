#!/usr/bin/env bash
# Checks that every global mise tool has a version in mise-tools.toml.
# Tools come from the [tools] part of dot_config/mise/config.toml.tmpl, the mise lists in
# .chezmoidata/tool-groups.yaml (an entry written name@version carries its own pin) and the
# move-to-mise allowlist ($movable) in .chezmoi.toml.tmpl.
# Fails on: a tool with no pin, a pin that is empty or "latest", a pin no tool uses, a
# tool line in the template that does not read its version from the pins, and a toolPlatforms name no group lists.
# The single-quoted $pins and $movable are literal template text to match, not shell variables.
# shellcheck disable=SC2016
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

tmpl=dot_config/mise/config.toml.tmpl
pins_file=mise-tools.toml
groups_file=.chezmoidata/tool-groups.yaml
config=.chezmoi.toml.tmpl
status=0
problem() {
  echo "check-mise-pins: $*" >&2
  status=1
}

tools_part=$(sed '/^\[settings\]/,$d' "$tmpl")

while IFS= read -r line; do
  problem "template line does not read its pin: $line"
done < <(printf '%s\n' "$tools_part" | grep -E '^"[^"]+" = ' | grep -v 'index \$pins "' || true)

template_names=$(printf '%s\n' "$tools_part" | grep -oE 'index \$pins "[^"]+"' | sed -E 's/^index \$pins "(.*)"$/\1/')
group_names=$(yq -r '.toolGroups[].mise[]?' "$groups_file" | grep -vE '^.*[^:/@]@[^@/]+$' || true)
movable_names=$(grep -oE '\$movable := list [^-}]*' "$config" | grep -oE '"[^"]+"' | tr -d '"')
wanted=$(printf '%s\n%s\n%s\n' "$template_names" "$group_names" "$movable_names" | sed '/^$/d' | sort -u)

pinned=$(yq -p toml -o tsv '.tools | to_entries | .[] | [.key, .value]' "$pins_file")
pinned_names=$(printf '%s\n' "$pinned" | cut -f1 | sort -u)

while IFS=$'\t' read -r name version; do
  case "$version" in
    "" | latest) problem "$name is pinned to '${version}' in $pins_file; give it a version" ;;
  esac
done <<<"$pinned"

while IFS= read -r name; do
  problem "$name has no pin in $pins_file"
done < <(comm -23 <(printf '%s\n' "$wanted") <(printf '%s\n' "$pinned_names") | sed '/^$/d')

while IFS= read -r name; do
  problem "$name is pinned in $pins_file but no template, tool group or move-to-mise entry uses it"
done < <(comm -13 <(printf '%s\n' "$wanted") <(printf '%s\n' "$pinned_names") | sed '/^$/d')

all_group_names=$(yq -r '.toolGroups[].mise[]?' "$groups_file" | sed -E 's/^(.*[^:/@])@[^@/]+$/\1/' | sort -u)
limited_names=$(yq -r '.toolPlatforms // {} | keys | .[]' "$groups_file" | sort -u)
while IFS= read -r name; do
  problem "$name has platforms in toolPlatforms ($groups_file) but no tool group lists it"
done < <(comm -23 <(printf '%s\n' "$limited_names") <(printf '%s\n' "$all_group_names") | sed '/^$/d')

if [ "$status" -eq 0 ]; then
  echo "check-mise-pins: $(printf '%s\n' "$wanted" | wc -l | tr -d ' ') tools, all pinned"
fi
exit "$status"
