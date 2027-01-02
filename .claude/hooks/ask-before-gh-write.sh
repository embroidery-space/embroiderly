#!/usr/bin/env bash

# Asks the user before `gh` writes to GitHub.
# Only the commands below (read-only) pass silently, so a command that isn't listed asks too.

read='(issue|pr|repo|run|workflow|release|label|project)\s+(list|view|status|checks|diff|watch)\b|search\b|(auth\s+)?status\b|--(help|version)\b'
api='api\b(?![\s\S]*(\s-i?X|--method|\s-[fF]\s*\S+=|--field|--raw-field|--input))'
graphql='api\s+graphql\b(?![\s\S]*(mutation|--input|=@|query="?\$))'

jq --arg write "(?<![\\w.-])gh\\s++(?!((-R|--repo)\\s+\\S+\\s+)?($read|$api|$graphql))" '
  select(.tool_input.command | test($write))
  | {hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "ask",
      permissionDecisionReason: "This command may write to GitHub."
    }}
'
