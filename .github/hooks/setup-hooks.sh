#!/bin/bash
# setup-hooks.sh - Initialize and test security hooks

set -e

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LOGS_DIR="$REPO_ROOT/logs"

echo "🔐 Security Hooks Setup & Testing"
echo "=================================="
echo ""

# 1. Create logs directory
echo "✓ Creating logs directory..."
mkdir -p "$LOGS_DIR"
chmod 755 "$LOGS_DIR"

# 2. Initialize log files
echo "✓ Initializing log files..."
touch "$LOGS_DIR/agent-sessions.log"
touch "$LOGS_DIR/tool-usage.log"
touch "$LOGS_DIR/tool-results.log"
chmod 644 "$LOGS_DIR"/*.log

# 3. Verify security.json exists
echo "✓ Verifying security.json configuration..."
SECURITY_CONFIG="$REPO_ROOT/.github/hooks/security.json"
if [ -f "$SECURITY_CONFIG" ]; then
    echo "  ✓ Found: $SECURITY_CONFIG"
else
    echo "  ✗ ERROR: $SECURITY_CONFIG not found"
    exit 1
fi

# 4. Validate JSON syntax
echo "✓ Validating JSON syntax..."
if command -v jq &> /dev/null; then
    if jq empty "$SECURITY_CONFIG" 2>/dev/null; then
        echo "  ✓ JSON is valid"
    else
        echo "  ✗ JSON syntax error in $SECURITY_CONFIG"
        exit 1
    fi
else
    echo "  ⚠ jq not found, skipping JSON validation"
fi

# 5. Create initial session log entry
echo "✓ Creating initial session log..."
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
SESSION_ID="sess_$(openssl rand -hex 8 2>/dev/null || echo 'test')"
USER="${USER:-system}"

cat >> "$LOGS_DIR/agent-sessions.log" << EOF
[SESSION INIT] $TIMESTAMP | user=$USER | session=$SESSION_ID | setup-script
EOF

# 6. Display hook configuration
echo ""
echo "📋 Security Hooks Configuration:"
echo "================================"
if command -v jq &> /dev/null; then
    echo ""
    echo "Session Start Hooks:"
    jq -r '.hooks.sessionStart[] | "  • \(.name): \(.description)"' "$SECURITY_CONFIG" 2>/dev/null || true
    echo ""
    echo "Pre-Tool Use Hooks:"
    jq -r '.hooks.preToolUse[] | "  • \(.name): \(.description)"' "$SECURITY_CONFIG" 2>/dev/null || true
    echo ""
    echo "Post-Tool Use Hooks:"
    jq -r '.hooks.postToolUse[] | "  • \(.name): \(.description)"' "$SECURITY_CONFIG" 2>/dev/null || true
    echo ""
    echo "Agent Stop Hooks:"
    jq -r '.hooks.agentStop[] | "  • \(.name): \(.description)"' "$SECURITY_CONFIG" 2>/dev/null || true
fi

# 7. Display log file status
echo ""
echo "📁 Log Files Status:"
echo "==================="
ls -lh "$LOGS_DIR"/*.log 2>/dev/null || echo "No log files yet"

# 8. Show current logs
echo ""
echo "📝 Current Logs:"
echo "==============="
echo ""
echo "[agent-sessions.log] (first entry)"
tail -1 "$LOGS_DIR/agent-sessions.log"

# 9. Display test instructions
echo ""
echo "✅ Setup Complete!"
echo ""
echo "🧪 Next Steps - Test the Hooks:"
echo "================================"
echo ""
echo "1. Start a new Copilot Chat session"
echo "2. Ask Copilot to perform various tasks:"
echo "   - Read a file → logs to logs/tool-usage.log"
echo "   - Run a command → logs to logs/tool-usage.log"
echo "   - Try to access .env → blocked"
echo "   - Try to run 'rm -rf /' → blocked"
echo ""
echo "3. Monitor logs in real-time:"
echo "   tail -f $LOGS_DIR/tool-usage.log"
echo "   tail -f $LOGS_DIR/agent-sessions.log"
echo ""
echo "4. Review test guide:"
echo "   cat .github/hooks/TEST_HOOKS.md"
echo ""
echo "📊 View all logs:"
echo "   cat $LOGS_DIR/agent-sessions.log"
echo "   cat $LOGS_DIR/tool-usage.log"
echo "   cat $LOGS_DIR/tool-results.log"
echo ""
