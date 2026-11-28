#!/usr/bin/env bash
#
# build-bare-qjsng.sh — build a third `bare`: the same Bare 1.38.0 as
# build-bare-qjs.sh, compiled against QuickJS-NG through holepunchto/libqjsng
# instead of against Bellard's QuickJS through libqjs.
#
#   scripts/build-bare-qjsng.sh [WORKDIR]
#
# WORKDIR defaults to ./.build (gitignored), shared with build-bare-qjs.sh:
# both use the one Bare checkout at WORKDIR/bare, in separate build
# directories, so run them one after the other, not at once. The binary ends
# up at WORKDIR/bare/build-qjsng/bin/bare.
#
# How the engine is swapped, with nothing edited (bare-v1.38.0-qjsng-
# 20261124.md §2): Bare's engine is the cache variable BARE_ENGINE, a fetch
# spec that CMakeLists.txt hands to fetch_package() (lines 28 and 193 at
# v1.38.0); the V8 prebuild path is taken only when that spec names
# holepunchto/libjs (line 55). libqjsng is an "ABI compatible replacement for
# libjs" (its README) whose CMakeLists.txt defines the same `js` targets as
# libqjs. So this script is build-bare-qjs.sh with two settings changed:
#   ENGINE_SPEC  github:holepunchto/libqjsng#<LIBQJSNG_REF>
#   BUILD        build-qjsng
# Every other pin is build-bare-qjs.sh's own, inherited unchanged: Bare at
# v1.38.0, libjs and libintrusive pre-declared at their 2026-11-24 commits
# (libqjsng, like libqjs, fetches both with no ref, so the same
# pre-declaration pins them), and npm_config_before. Override any of them from
# the environment as that script's header describes.
#
# Pins this script adds:
#   LIBQJSNG_REF
#       holepunchto/libqjsng at a commit (its main on 2026-11-24).
#   QJSNG_COMMIT
#       libqjsng fetches the engine as "github:quickjs-ng/quickjs@0.18.0",
#       which cmake-fetch turns into GIT_TAG v0.18.0: a tag, not a branch,
#       but a tag can be moved. It is not pre-declared at a commit, because
#       FetchContent keeps the first declaration of a name and a
#       pre-declaration here would drop the 11 patches libqjsng applies to
#       it. Instead the checkout is checked after the build, and the script
#       fails unless it is this commit (what v0.18.0 named on 2026-11-24).
#       Set it to empty to skip the check.

set -eu
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="${1:-$HERE/.build}"
LIBQJSNG_REF="${LIBQJSNG_REF:-5c593d14b5f54967cc39602eba7ad52c16f6696a}"   # holepunchto/libqjsng main, 2026-11-24
QJSNG_COMMIT="${QJSNG_COMMIT-d7215b0ad3fc2c562e8317fd9bca058fd4863804}"   # quickjs-ng/quickjs tag v0.18.0, 2026-11-24
export BUILD="${BUILD:-build-qjsng}"
export ENGINE_SPEC="github:holepunchto/libqjsng#$LIBQJSNG_REF"

"$HERE/scripts/build-bare-qjs.sh" "$WORK"

B="$WORK/bare/$BUILD"
src="$B/_deps/github+quickjs-ng+quickjs-src"
[ -d "$src" ] || { echo "build-bare-qjsng.sh: no QuickJS-NG checkout at $src" >&2; exit 1; }
got="$(git -C "$src" rev-parse HEAD)"
echo "quickjs-ng $got $(git -C "$src" describe --tags --always 2>/dev/null)"
grep -E '^#define QJS_VERSION_(MAJOR|MINOR|PATCH|SUFFIX)' "$src/quickjs.h" || true
if [ -n "$QJSNG_COMMIT" ] && [ "$got" != "$QJSNG_COMMIT" ]; then
	echo "build-bare-qjsng.sh: QuickJS-NG is at $got, expected $QJSNG_COMMIT (v0.18.0 on 2026-11-24); the tag may have moved" >&2
	exit 1
fi
sha256sum "$B/bin/bare"
echo "BARE_QJSNG=$B/bin/bare"
