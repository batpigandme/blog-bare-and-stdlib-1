#!/usr/bin/env bash
#
# build-bare-musl.sh — cross-compile Bare 1.38.0 for Linux on musl from a glibc
# Linux host, for the libc experiment.
#
#   scripts/build-bare-musl.sh <qjs|v8> [WORKDIR]
#   MUSL_ARCH=arm64 scripts/build-bare-musl.sh qjs [WORKDIR]
#
# Everything but the target comes from scripts/build-bare-qjs.sh, which this
# runs: the same checkout (tag v1.38.0), the same libqjs, the same pins on
# libjs, libintrusive and npm resolution, and its check that no dependency
# came from a branch. The only change is the target, `--platform linux --arch
# <arch> --environment musl`, which selects cmake-toolchains' linux-<arch>-musl
# toolchain: bare-make's clang targeting <arch>-linux-musl against the sysroot
# from the npm package musl-sysroot, linked -static. So the binary carries
# musl's libm inside it and needs no C library on the host.
#
# MUSL_ARCH defaults to this host's architecture (x86_64 → x64, aarch64 →
# arm64). The 1.36.0 build (2026-10-27) ran on Ubuntu x86_64 for x64 only.
# On a Mac, scripts/run-musl-arms.sh runs this inside the folder's Debian
# image, so the host is a glibc Linux as it was then.
#
# Until 2026-11-24 this script carried its own copy of the 1.36.0 checkout:
# tag v1.36.0, libqjs 78436d5, bare-module held at 7.4.0, and libjs fetched
# with no ref. That configuration no longer configures (bare-v1.38.0-rerun-
# 20261124.md §5.1), so it now defers to build-bare-qjs.sh's pins instead of
# repeating them. Its environment overrides (BARE_REF, LIBQJS_REF, ...) pass
# through.
#
# musl-sysroot has to sit beside cmake-toolchains for its resolver to find it,
# so bare-make and musl-sysroot are installed into one npx environment.
#
# The v8 engine takes Bare's prebuilt V8 for the target, which CMakeLists.txt
# fetches with mirror_drive from a Hyperdrive (peer-to-peer), not a URL, and
# which needs UDP (libc-musl-20261027.md §4, §9).

set -eu
ENGINE="${1:?usage: build-bare-musl.sh <qjs|v8> [WORKDIR]}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="${2:-$HERE/.build}"
case "${MUSL_ARCH:-$(uname -m)}" in
	x86_64|amd64|x64) ARCH=x64 ;;
	aarch64|arm64)    ARCH=arm64 ;;
	*) echo "unknown architecture ${MUSL_ARCH:-$(uname -m)}; set MUSL_ARCH to x64 or arm64" >&2; exit 2 ;;
esac
export BARE_MAKE="${BARE_MAKE_MUSL:-npx -y -p bare-make@2.1.0 -p musl-sysroot@0.1.1 bare-make}"
export BUILD="build-$ENGINE-musl"
export GENERATE_ARGS="--platform linux --arch $ARCH --environment musl"
# Only the binary. Since 1.38.0 Bare's tests come from cmake-test, whose
# add_test_executable links each test against libbare.so when a shared
# library exists ("Tests link the shared library when there is one",
# cmake-test 0.1.7). The musl toolchain links everything -static, so every
# test fails with "attempted static link of dynamic object libbare.so", and
# Bare gives no option to leave its tests out when it is the top-level
# project. bin/bare itself links. MUSL_BUILD_TARGET= (empty) builds every
# target and reproduces the failure
# (runs/build-bare-qjs-musl-all-targets-log-bare-v1.38.0-arm64-20261124.txt.gz).
export BUILD_TARGET="${MUSL_BUILD_TARGET-bare_executable}"
case "$ENGINE" in
	qjs) ;;                     # build-bare-qjs.sh's default engine spec, libqjs at LIBQJS_REF
	v8)  export ENGINE_SPEC= ;; # Bare's default engine
	*)   echo "engine must be qjs or v8" >&2; exit 2 ;;
esac
"$HERE/scripts/build-bare-qjs.sh" "$WORK"
file "$WORK/bare/$BUILD/bin/bare" 2>/dev/null || true
echo "BARE_$(printf '%s' "$ENGINE" | tr '[:lower:]' '[:upper:]')_MUSL=$WORK/bare/$BUILD/bin/bare"
