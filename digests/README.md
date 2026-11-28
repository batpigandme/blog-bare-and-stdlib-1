# digests

> Captured results from earlier runs, not regenerated. This folder has no scripts.

Both simulations' digests in 14 configurations: three engines, two runtimes, Linux and macOS, x86_64 and arm64, three C libraries, and four versions of V8. Measured on 27 October 2026, with Bare 1.36.0, and on 24 November 2026, with Bare 1.38.0. Each configuration ran twice and gave the same digests both times.

## Claim

The stdlib simulation's digest is `cb8e6954ab0c7f62cf6f1a8e4abf56ec6d1d9f0c59cd1e8a906d30df68e88500` in every configuration. The `Math` simulation's digest changes with the engine, the C library, the V8 version, and the architecture: six different digests across the October configurations on Bare 1.36.0, and new ones on Bare 1.38.0's V8 and on musl for arm64.

## Tier

c: results only. [`../simulation/`](../simulation/) runs the Node.js and npm Bare configurations again.

## What was run

`run-digests.sh`, or a container script doing the same, ran the stdlib simulation and the `Math` simulation twice on each runtime in the configuration and printed each digest with the runtime, its engine, and its version. Each `$` line in a transcript is the command; each result line names the runtime, engine, architecture, seed, ticks, hasher, and digest. The QuickJS Bare on musl is linked statically and can't load native add-ons, so its lines name `hasher=js-sha256`, the plain-JavaScript SHA-256 in `../simulation/bare/sha256.js`.

## What the committed results show

| Configuration | C library | Runtimes and engines | Transcripts |
| --- | --- | --- | --- |
| Linux x86_64 VM (Ubuntu 24.04.5), 27 Oct | glibc 2.39 | Node.js 24.19.0 (V8 13.6); Bare 1.36.0 on V8 14.8; Bare 1.36.0 on QuickJS | [`digests-node-bare-v8-bare-qjs-20261027.txt`](./digests-node-bare-v8-bare-qjs-20261027.txt), [`digests-node-bare-v8-20261027.txt`](./digests-node-bare-v8-20261027.txt) |
| Linux x86_64 container (Debian 12), 27 Oct | glibc 2.36 | the same three | [`docker-build-run-20261027.txt.gz`](./docker-build-run-20261027.txt.gz) |
| Linux x86_64 container (Alpine 3.24.1), 27 Oct | musl 1.2.6 | Node.js 24.19.0; Bare 1.36.0 on QuickJS, static | [`musl-node-alpine-20261027.txt`](./musl-node-alpine-20261027.txt), [`musl-bare-qjs-alpine-20261027.txt`](./musl-bare-qjs-alpine-20261027.txt) |
| macOS arm64, 27 Oct | macOS's own | Node.js 24.19.0; Node.js 26.12.1 (V8 14.6); Bare 1.36.0 on V8 14.8; Bare 1.36.0 on QuickJS | [`clean-checkout-make-darwin-arm64-20261027.txt.gz`](./clean-checkout-make-darwin-arm64-20261027.txt.gz), `../platforms/cross-platform-darwin-arm64-20261027T*.txt` |
| macOS x86_64, translated, on macOS arm64, 27 Oct | macOS's own | Node.js 24.19.0; Bare 1.36.0 on V8 14.8 | `../platforms/cross-platform-darwin-x64-20261027T*.txt` |
| Linux x86_64 VM (Ubuntu 24.04.5), 24 Nov | glibc 2.39 | Node.js 24.19.0; Bare 1.38.0 on V8 15.7; Bare 1.38.0 on QuickJS | [`make-bare-v1.38.0-20261124.txt`](./make-bare-v1.38.0-20261124.txt) |
| macOS arm64, 24 Nov | macOS's own | Node.js 24.19.0; Bare 1.38.0 on V8 15.7; Bare 1.38.0 on QuickJS | [`clean-checkout-make-darwin-arm64-bare-v1.38.0-20261124-quickjs-excerpt.txt`](./clean-checkout-make-darwin-arm64-bare-v1.38.0-20261124-quickjs-excerpt.txt), `../platforms/cross-platform-darwin-arm64-20261124T*.txt` |
| macOS x86_64, translated, on macOS arm64, 24 Nov | macOS's own | Node.js 24.19.0; Bare 1.38.0 on V8 15.7 | `../platforms/cross-platform-darwin-x64-20261124T*.txt` |
| Linux arm64 container (Debian 12), 24 Nov | glibc 2.36 | Node.js 24.19.0; Bare 1.38.0 on V8 15.7; Bare 1.38.0 on QuickJS | [`docker-build-run-bare-v1.38.0-arm64-20261124.txt.gz`](./docker-build-run-bare-v1.38.0-arm64-20261124.txt.gz), `../platforms/cross-platform-linux-arm64-*.txt` |
| Linux x86_64 container, emulated, on arm64 (Debian 12), 24 Nov | glibc 2.36 | Node.js 24.19.0; Bare 1.38.0 on V8 15.7. The QuickJS Bare could not run under the emulation | [`docker-build-run-bare-v1.38.0-amd64-20261124.txt.gz`](./docker-build-run-bare-v1.38.0-amd64-20261124.txt.gz) |
| Linux arm64 container (Alpine 3.24.1), 24 Nov | musl 1.2.6 | Node.js 24.19.0; Bare 1.38.0 on QuickJS, static | [`musl-bare-qjs-alpine-bare-v1.38.0-arm64-20261124.txt`](./musl-bare-qjs-alpine-bare-v1.38.0-arm64-20261124.txt), [`../c-library/compare-math-musl-arms-bare-v1.38.0-arm64-20261124.txt`](../c-library/compare-math-musl-arms-bare-v1.38.0-arm64-20261124.txt) |
| Linux x86_64 container, emulated, on arm64 (Alpine 3.24.1), 24 Nov | musl 1.2.6 | Node.js 24.19.0 | [`musl-node-alpine-bare-v1.38.0-amd64-20261124.txt`](./musl-node-alpine-bare-v1.38.0-amd64-20261124.txt) |
| Linux x86_64 VM (Ubuntu 24.04.5), musl linked statically, 24 Nov | musl 1.2.6 | Bare 1.38.0 on QuickJS, static, run directly | [`musl-bare-qjs-native-x64-bare-v1.38.0-20261124.txt`](./musl-bare-qjs-native-x64-bare-v1.38.0-20261124.txt) |
| Linux x86_64 VM (Ubuntu 24.04.5), 24 Nov | glibc 2.39 | Node.js 24.19.0; Bare 1.38.0 on V8 15.7; Bare 1.38.0 on QuickJS; Bare 1.38.0 on QuickJS-ng 0.18.0 | [`digests-node-bare-v8-bare-qjsng-linux-x64-20261124.txt`](./digests-node-bare-v8-bare-qjsng-linux-x64-20261124.txt), [`digests-node-bare-v8-bare-qjs-linux-x64-qjsng-run-20261124.txt`](./digests-node-bare-v8-bare-qjs-linux-x64-qjsng-run-20261124.txt) |

The `.gz` transcripts are whole `make` or container runs, installs and builds included; `gzip -dc` reads them. Each one kept is the only transcript for part of its row: the QuickJS Bare on macOS arm64 in October, in the Linux x86_64 container (Debian 12) in October, and in the Linux arm64 container (Debian 12) in November, and the emulated Linux x86_64 container (Debian 12), where the QuickJS Bare could not run. For the QuickJS Bare on macOS arm64 in November, the excerpt keeps only the six lines with its digests, byte for byte, under the full log's name and SHA-256; the full log is kept privately.

### The `Math` simulation's digests the post cites

| `Math` digest | Configuration |
| --- | --- |
| `b8aa2ca3…` | Node.js 24.19.0 on Linux x86_64, in October and in November; also its x86_64 build on macOS, translated |
| `4e0b3580…` | Node.js 24.19.0's arm64 builds, on macOS arm64 and in the Linux arm64 container |
| `8c5e078f…` | Bare 1.36.0 on V8 14.8, on the Linux x86_64 VM, macOS arm64, and macOS x86_64, translated |
| `fb6727b4…` | Bare 1.38.0 on V8 15.7, on every platform it ran on (see [`../platforms/`](../platforms/)) |
| `78a0dcc0…` | Bare on QuickJS and on QuickJS-ng over glibc, at both releases, on the Linux x86_64 VM, in the Linux x86_64 container (Debian 12), and in the Linux arm64 container (Debian 12) |
| `cb8e6954…` | Bare on QuickJS over musl on x86_64, at both releases: musl's `sin` and `cos` give stdlib's bits there |
| `67dfd914…` | Bare 1.38.0 on QuickJS over musl on arm64 |

Every other configuration's `Math` digest is in its transcript.
