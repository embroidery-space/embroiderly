#!/usr/bin/env bash

# Asks the user before `git` publishes commits or discards work that can't be easily restored.
# Only the commands below ask, and all the others pass silently.

args='([^;&|\n]*\s)?'
dangerous="push\b
|reset\s$args--hard\b
|clean\s$args(-\w*f|--force\b)
|branch\s$args(-\w*[Df]|--force\b)
|checkout\s$args(-f\b|--force\b|--\s|\.(\s|$))
|switch\s$args(-f\b|--force\b|--discard-changes\b)
|restore\b(?!$args(-S|--staged)\b)
|restore\s$args(-W|--worktree)\b
|stash\s+(drop|clear)\b"

jq --arg dangerous "(?<![\\w.-])git\\s+(-[Cc]\\s+\\S+\\s+|-\\S+\\s+)*(${dangerous//$'\n'/})" '
  select(.tool_input.command | test($dangerous))
  | {hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "ask",
      permissionDecisionReason: "This command may publish commits or discard work."
    }}
'
