#!/bin/sh
set -e

escape_js_str() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g' | tr -d '\n\r'
}

cat <<EOF > /usr/share/nginx/html/env-config.js
window.__ENV__ = {
  VITE_API_URL: "$(escape_js_str "${VITE_API_URL:-http://localhost:3000/api}")",
  VITE_AI_INTERVIEW_WS_URL: "$(escape_js_str "${VITE_AI_INTERVIEW_WS_URL:-ws://localhost:4000/interview}")",
  VITE_APP_NAME: "$(escape_js_str "${VITE_APP_NAME:-Coursity}")",
  VITE_APP_URL: "$(escape_js_str "${VITE_APP_URL:-http://localhost:5173}")",
  VITE_GOOGLE_CLIENT_ID: "$(escape_js_str "${VITE_GOOGLE_CLIENT_ID:-}")",
  VITE_ENABLE_DEVTOOLS: "$(escape_js_str "${VITE_ENABLE_DEVTOOLS:-false}")"
};
EOF

exec "$@"
