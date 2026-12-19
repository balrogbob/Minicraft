#!/usr/bin/env bash
# Run the browser tests. Starts the game's own server on port 8123 for them (or uses one that's already there),
# runs each test file (or just the ones named: ./run.sh core mp), and prints a summary. Exits non-zero on failure.
cd "$(dirname "$0")"
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
PORT="${PORT:-8123}"
export BASE="${BASE:-http://localhost:$PORT/}"
started=""
if ! curl -s -o /dev/null "$BASE"; then
  WORLD="$(mktemp -d)/world.json" PORT="$PORT" node ../server/server.js > /dev/null 2>&1 &
  started=$!
  for _ in $(seq 1 50); do curl -s -o /dev/null "$BASE" && break; sleep 0.2; done
fi
tests=("$@")
[ ${#tests[@]} -eq 0 ] && tests=(core layers mp creatures farland caves blueprints building coast guardians style i18n)
fail=0
for t in "${tests[@]}"; do
  out=$(timeout 900 node "$t.js" 2>&1); code=$?
  echo "$t: $(echo "$out" | tail -1)"
  echo "$out" | grep "^FAIL" | head -5
  [ $code -ne 0 ] && fail=1
done
[ -n "$started" ] && kill "$started"
exit $fail
