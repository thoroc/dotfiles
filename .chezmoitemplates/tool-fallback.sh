#!/bin/bash
# Runs the next {{ .tool }} on PATH, and mise's latest only when there is none. For apps that start without the shell's
# PATH (docs/ZSH_ON_MAC.md). A plain link would win over a project's pinned version, because .common.zsh puts
# ~/.local/bin first in every new zsh.
if [[ "$_TOOL_FALLBACK_PID" != "$$" ]]; then
  # A mise shim with no version set looks on PATH itself and can come back here, in the same process: stop at the second pass
  export _TOOL_FALLBACK_PID=$$
  IFS=: read -r -a dirs <<<"$PATH"
  for dir in "${dirs[@]}"; do
    next="$dir/{{ .tool }}"
    [[ -f "$next" && -x "$next" && ! "$next" -ef "$0" ]] && exec "$next" "$@"
  done
fi
unset _TOOL_FALLBACK_PID
exec "{{ .latest }}" "$@"
