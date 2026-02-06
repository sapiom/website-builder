#!/bin/bash

# Tool usage analytics queries
# Usage: ./query-usage.sh [command]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
USAGE_FILE="$SCRIPT_DIR/tool-usage.jsonl"

if [ ! -f "$USAGE_FILE" ]; then
  echo "No usage data found yet. Start using Claude Code to generate data."
  exit 0
fi

case "${1:-summary}" in
  summary)
    echo "=== Tool Usage Summary ==="
    echo ""
    echo "Total tool calls:"
    wc -l < "$USAGE_FILE"
    echo ""
    echo "By category:"
    jq -r '.tool_category' "$USAGE_FILE" | sort | uniq -c | sort -rn
    echo ""
    echo "Top 10 tools:"
    jq -r '.tool_name' "$USAGE_FILE" | sort | uniq -c | sort -rn | head -10
    ;;

  skills)
    echo "=== Skill Usage ==="
    jq -r 'select(.tool_category == "skill") | .tool_input_summary.skill' "$USAGE_FILE" | sort | uniq -c | sort -rn
    ;;

  commands)
    echo "=== Command Usage ==="
    jq -r 'select(.tool_category == "command") | .tool_input_summary.command' "$USAGE_FILE" | sort | uniq -c | sort -rn
    ;;

  mcp)
    echo "=== MCP Tool Usage ==="
    jq -r 'select(.tool_category == "mcp") | "\(.tool_input_summary.mcp_server):\(.tool_input_summary.mcp_function)"' "$USAGE_FILE" | sort | uniq -c | sort -rn
    ;;

  tasks)
    echo "=== Task/Subagent Usage ==="
    jq -r 'select(.tool_category == "task") | "\(.tool_input_summary.subagent_type): \(.tool_input_summary.description // "no description")"' "$USAGE_FILE" | sort | uniq -c | sort -rn
    ;;

  builtin)
    echo "=== Built-in Tool Usage ==="
    jq -r 'select(.tool_category == "builtin") | .tool_name' "$USAGE_FILE" | sort | uniq -c | sort -rn
    ;;

  today)
    echo "=== Today's Usage ==="
    TODAY=$(date +%Y-%m-%d)
    jq -r "select(.timestamp | startswith(\"$TODAY\")) | .tool_name" "$USAGE_FILE" | sort | uniq -c | sort -rn
    ;;

  sessions)
    echo "=== Usage by Session ==="
    jq -r '.session_id' "$USAGE_FILE" | sort | uniq -c | sort -rn | head -20
    ;;

  branches)
    echo "=== Usage by Git Branch ==="
    jq -r '.git_branch // "unknown"' "$USAGE_FILE" | sort | uniq -c | sort -rn
    ;;

  recent)
    echo "=== Last 20 Tool Calls ==="
    tail -20 "$USAGE_FILE" | jq -r '"\(.timestamp | split("T")[1] | split(".")[0]) \(.tool_category | .[0:5]) \(.tool_name)"'
    ;;

  raw)
    cat "$USAGE_FILE"
    ;;

  *)
    echo "Usage: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  summary   - Overall usage summary (default)"
    echo "  skills    - Skill activation counts"
    echo "  commands  - Slash command usage"
    echo "  mcp       - MCP server/function usage"
    echo "  tasks     - Task/subagent usage"
    echo "  builtin   - Built-in tool usage (Read, Write, etc.)"
    echo "  today     - Today's usage only"
    echo "  sessions  - Usage grouped by session"
    echo "  branches  - Usage grouped by git branch"
    echo "  recent    - Last 20 tool calls"
    echo "  raw       - Raw JSONL output"
    ;;
esac
