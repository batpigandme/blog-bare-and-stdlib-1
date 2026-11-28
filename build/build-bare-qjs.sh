#!/usr/bin/env bash
#
# build-bare-qjs.sh — build a second `bare`, identical to the npm 1.38.0 one
# except that its engine is QuickJS instead of V8.
#
#   scripts/build-bare-qjs.sh [WORKDIR]
#
# WORKDIR defaults to ./.build (gitignored). The binary ends up at
# WORKDIR/bare/build-qjs/bin/bare; export BARE_QJS to that path for
# scripts/run-digests.sh and scripts/probe-trig.sh.
#
# Needs: git, Node and npm, and network access to github.com (git),
# registry.npmjs.org, www.unicode.org and curl.se. bare-make brings its own
# clang, CMake, Ninja and NASM; on the Ubuntu machine this was run on, CMake
# also recorded the system /usr/bin/ld.lld as CMAKE_LINKER, so whether a
# machine with no system LLVM at all builds the same way is untested.
# About 2.5 minutes of build and ~1.5 GB on a 4-core x86_64, after downloads.
#
# One deliberate departure from upstream, recorded in the README:
#   - Bare is checked out at the v1.38.0 tag, the version the npm `bare` ships.
#
# bare-module is no longer held. The 1.36.0 build held it at 7.4.0, because
# 7.5.0 (2026-10-20) loads WebAssembly support at startup and bare-wasm 0.1.0
# read `WebAssembly.Module` unguarded, so a QuickJS Bare aborted before
# running anything (js-notes/bare-workshop evaluation §4.1). bare-wasm 0.1.1
# (2026-10-27) falls back to a stub when `WebAssembly` is missing, and Bare
# 1.37.0 and later list `bare-sleep`, which arrives only through bare-module
# 7.5's WebAssembly chain, as a builtin, so the hold now stops the build at
# configure. BARE_MODULE_HOLD=7.4.0 reproduces that failure.
#
# Every ref can be overridden from the environment, which is how the
# 2026-11-24 note's failed and control builds were run:
#   BARE_REF, LIBQJS_REF   commits to check out and to use as BARE_ENGINE
#   BARE_MODULE_HOLD       a bare-module version to hold; unset or empty for none
#   BUILD                  the build directory inside the checkout
#   GENERATE_ARGS          extra arguments to `bare-make generate`, such as a
#                          target (scripts/build-bare-musl.sh passes
#                          --platform linux --arch <x64|arm64> --environment musl)
#   ENGINE_SPEC            the BARE_ENGINE fetch spec; defaults to libqjs at
#                          LIBQJS_REF. Set it to empty for Bare's default
#                          engine, V8 (scripts/build-bare-musl.sh v8)
#   BUILD_TARGET           one target for `bare-make build --target`; unset
#                          or empty builds everything, Bare's tests included
#                          (scripts/build-bare-musl.sh passes bare_executable)
# The 1.36.0 build used BARE_REF=dcf14997add64abe7d2a849c2ad97940959855f8
# (tag v1.36.0), LIBQJS_REF=78436d53c4e933dffd2f671b17ecc1ce09a0ab17 and
# BARE_MODULE_HOLD=7.4.0; on 2026-11-24 that no longer configures, because
# of the unpinned libjs below.
#
# Pins this script adds, because upstream leaves them floating
# (bare-v1.38.0-rerun-20261124.md §5.1 and §5.5):
#   LIBJS_REF, LIBINTRUSIVE_REF
#       libqjs fetches both with no ref (fetch_package("github:holepunchto/libjs"),
#       fetch_package("github:holepunchto/libintrusive")), which cmake-fetch
#       turns into GIT_TAG main. FetchContent keeps the first declaration of
#       a name, so the script declares both at a commit before Bare's own
#       CMakeLists.txt runs, through CMAKE_PROJECT_bare_INCLUDE_BEFORE. No
#       Bare or libqjs file is edited. Defaults: the commits main gave on
#       2026-11-24. Set either to empty to fetch main, as upstream does.
#   NPM_BEFORE
#       exported as npm_config_before, so every npm resolution the build makes
#       picks the newest version published before that time: bare-make's
#       toolchain under npx (llvm-runtime, cmake-toolchains), and the CMake
#       helpers (cmake-fetch, cmake-prelude, cmake-test, cmake-gn, ...) that
#       cmake-fetch npm-installs, with no lockfile, into each fetched package.
#       Bare's own `npm i` follows its lockfile either way. Default: the time
#       of the 2026-11-24 build. Set it to empty to resolve against today.
#   The git dependencies that upstream names by tag (libuv v1.53.0, c-ares
#   v1.34.9, boringssl 0.20260211.0) are left as they are; a tag can be moved
#   upstream, but none of these is a branch. The script ends by listing each
#   fetched checkout and fails if any of them is on a branch.

set -eu
WORK="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/.build}"
BARE_REF="${BARE_REF:-ea22bc436bf56ee74fc649441b5361dd5de295da}"       # tag v1.38.0
LIBQJS_REF="${LIBQJS_REF:-6afa57436a1bc73b38be6592269daafd42a64faf}"   # holepunchto/libqjs HEAD, 2026-11-24
BARE_MODULE_HOLD="${BARE_MODULE_HOLD:-}"
BUILD="${BUILD:-build-qjs}"
GENERATE_ARGS="${GENERATE_ARGS:-}"
BUILD_TARGET="${BUILD_TARGET:-}"
ENGINE_SPEC="${ENGINE_SPEC-github:holepunchto/libqjs#$LIBQJS_REF}"
BARE_MAKE="${BARE_MAKE:-npx -y bare-make@2.1.0}"
LIBJS_REF="${LIBJS_REF-4f094a7a1e88b8fdcf1e1eadd108f597a7f508d7}"         # libjs main, 2026-11-24
LIBINTRUSIVE_REF="${LIBINTRUSIVE_REF-9f003c725fdcf014a8c922939e91c10892c34bd6}"  # libintrusive main, 2026-11-24
NPM_BEFORE="${NPM_BEFORE-2026-11-24T16:44:00Z}"                          # just before the 2026-11-24 build's first npm resolution
if [ -n "$NPM_BEFORE" ]; then export npm_config_before="$NPM_BEFORE"; fi

mkdir -p "$WORK"
cd "$WORK"
[ -d bare ] || git clone https://github.com/holepunchto/bare.git bare
cd bare
git checkout -q -- package.json package-lock.json   # undo the last run's hold and npm i
git checkout -q "$BARE_REF"
if [ -n "$BARE_MODULE_HOLD" ]; then
	HOLD="$BARE_MODULE_HOLD" node -e '
const fs = require("fs");
const v = process.env.HOLD;
const p = JSON.parse(fs.readFileSync("package.json"));
p.dependencies["bare-module"] = v;
p.overrides = Object.assign({}, p.overrides, { "bare-module": v });
fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n");'
fi
npm i
npm ls bare-module bare-module-traverse

# Declare the floating git dependencies at a commit before anything else can.
PINS="$WORK/pins-$BUILD.cmake"
{
	echo "# Written by build-bare-qjs.sh; included before project(bare). See its header."
	for spec in ${LIBJS_REF:+"github:holepunchto/libjs#$LIBJS_REF"} ${LIBINTRUSIVE_REF:+"github:holepunchto/libintrusive#$LIBINTRUSIVE_REF"}; do
		cat <<CMAKE
parse_fetch_specifier("$spec" target args)
FetchContent_Declare(\${target} \${args} PATCH_COMMAND \${CMAKE_COMMAND} -DPATCHES= -P "\${fetch_module_dir}/patch.cmake" EXCLUDE_FROM_ALL ON OVERRIDE_FIND_PACKAGE)
message(STATUS "build-bare-qjs.sh: declared \${target} as $spec")
CMAKE
	done
} > "$PINS"
echo "npm_config_before=${npm_config_before:-(unset)}"; cat "$PINS"

# shellcheck disable=SC2086
$BARE_MAKE generate --build "$BUILD" $GENERATE_ARGS ${ENGINE_SPEC:+-D "BARE_ENGINE=$ENGINE_SPEC"} -D "CMAKE_PROJECT_bare_INCLUDE_BEFORE=$PINS"
$BARE_MAKE build --build "$BUILD" ${BUILD_TARGET:+--target "$BUILD_TARGET"}
# The binary must run. Only a cross-compile (GENERATE_ARGS names a target)
# may fail here, since its binary need not run on the build host. Until
# 2026-11-24 this check was fatal for every build; loosening it for all of
# them let an amd64 image whose QuickJS Bare segfaulted build "successfully"
# (bare-v1.38.0-macos-docker-musl-20261124.md §4).
if [ -n "$GENERATE_ARGS" ]; then
	"./$BUILD/bin/bare" -p 'JSON.stringify(Bare.versions)' || echo "build-bare-qjs.sh: $BUILD/bin/bare does not run on this host (a cross-compile, GENERATE_ARGS=$GENERATE_ARGS)"
else
	"./$BUILD/bin/bare" -p 'JSON.stringify(Bare.versions)'
fi

# Every fetched git dependency, and whether it was checked out at a commit or
# a tag (detached) or on a branch (floating). A branch fails the build.
floating=0
for d in "$BUILD"/_deps/*-src; do
	b="$(git -C "$d" branch --show-current)"
	printf '%s %s %s\n' "$(basename "$d" -src)" "$(git -C "$d" rev-parse HEAD)" "${b:+ON BRANCH $b}"
	[ -z "$b" ] || floating=1
done
if [ "$floating" = 1 ] && [ -n "$LIBJS_REF" ] && [ -n "$LIBINTRUSIVE_REF" ]; then
	echo "build-bare-qjs.sh: a dependency was fetched from a branch; pin it (see the header)" >&2
	exit 1
fi
echo "BARE_QJS=$PWD/$BUILD/bin/bare"
