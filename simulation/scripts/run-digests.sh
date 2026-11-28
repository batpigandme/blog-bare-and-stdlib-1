#!/usr/bin/env bash
#
# run-digests.sh — run the three simulations (stdlib, control, native) twice on
# every runtime available and compare each stdlib digest with EXPECTED_HASH.txt.
#
# Runtimes:
#   node             whatever `node` is on PATH
#   bare-v8          bare/node_modules/bare (the npm-installed Bare, V8)
#   bare-qjs         $BARE_QJS, if set: a Bare built with BARE_ENGINE=libqjs
#                    (see scripts/build-bare-qjs.sh)
#
# Exit 0 if every stdlib digest matches, 1 otherwise. Control and native digests
# are reported, not asserted: whether they agree is the question being asked.

set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$HERE"

EXPECTED="$(grep -v '^[[:space:]]*#' demo/EXPECTED_HASH.txt | tr -d '[:space:]')"
declare -a NAMES CMDS
NAMES+=("node");    CMDS+=("node")
NAMES+=("bare-v8"); CMDS+=("node bare/node_modules/bare/bin/bare")
if [ -n "${BARE_QJS:-}" ]; then
	NAMES+=("bare-qjs"); CMDS+=("$BARE_QJS")
fi

echo "expected stdlib digest: $EXPECTED"
fail=0
for sim in stdlib control native; do
	echo
	echo "--- $sim"
	for k in "${!NAMES[@]}"; do
		for run in 1 2; do
			printf '$ %s bare/run.js %s\n' "${CMDS[$k]}" "$sim"
			out="$(${CMDS[$k]} bare/run.js "$sim" 2>&1)"
			echo "$out"
			if [ "$sim" = stdlib ]; then
				case "$out" in
					*"sha256=$EXPECTED"*) echo "  -> matches EXPECTED_HASH.txt" ;;
					*) echo "  -> MISMATCH"; fail=1 ;;
				esac
			fi
		done
	done
done
exit $fail
