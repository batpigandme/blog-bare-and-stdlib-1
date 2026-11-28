# c-library

> Captured results from earlier runs, not regenerated. This folder has no scripts.

The QuickJS Bare takes `Math.sin`, `Math.cos`, and `Math.exp` from the C library, so changing only the C library, from glibc to musl, changes its `Math` results. Measured on 27 October 2026, with Bare 1.36.0, and on 24 November 2026, with Bare 1.38.0.

## Claim

On x86_64, musl 1.2.6's `sin` and `cos` equal stdlib's on all of the simulation's million angles, so the QuickJS Bare on musl gives the stdlib digest even for the `Math` simulation. On arm64 they differ from stdlib's on 6,813 `sin` and 5,406 `cos` results, and the `Math` simulation gets a digest of its own, `67dfd914…`. The aarch64 `libc.a` contains fused multiply-adds in its `sin`, `cos`, and argument-reduction code, and the x86_64 one contains none; that is the likeliest cause, attributed from disassembly, not proven by a rebuild. stdlib's digest is the same on both.

## Tier

c: results only.

## What was run

The QuickJS Bare was linked statically against musl 1.2.6, from the `musl-sysroot` 0.1.1 package's `libc.a`, and run in Alpine 3.24.1 containers and directly on the Linux x86_64 VM. `compare-math.js` compared each runtime's million `sin`, `cos`, and `exp` results with stdlib's and with each other's. `count-fma-musl-sysroot` disassembled both architectures' `libc.a` and counted fused multiply-add instructions per object.

## What the committed results show

| File | Machine, date | What it shows |
| --- | --- | --- |
| [`compare-math-glibc-musl-20261027.txt`](./compare-math-glibc-musl-20261027.txt) | Linux x86_64 VM (Ubuntu 24.04.5) and Linux x86_64 container (Alpine 3.24.1), 27 Oct | `stdlib vs bare-qjs-musl: 0, 0, 97524`: musl's `sin` and `cos` equal stdlib's; its `exp` doesn't |
| [`compare-math-node-glibc-musl-20261027.txt`](./compare-math-node-glibc-musl-20261027.txt) | the same, 27 Oct | Node.js gives the same results on glibc and on musl: V8 doesn't use the C library for these |
| [`compare-math-musl-arms-20261027.txt`](./compare-math-musl-arms-20261027.txt) | Linux x86_64, 27 Oct | the October comparison across both C libraries |
| [`compare-math-musl-arms-bare-v1.38.0-arm64-20261124.txt`](./compare-math-musl-arms-bare-v1.38.0-arm64-20261124.txt) | Linux arm64 containers (Debian 12; Alpine 3.24.1), 24 Nov | musl's `sin` and `cos` against stdlib's on arm64: 6,813 and 5,406 |
| [`compare-math-musl-arms-bare-v1.38.0-amd64-20261124.txt`](./compare-math-musl-arms-bare-v1.38.0-amd64-20261124.txt) | Linux x86_64 containers, emulated, on arm64, 24 Nov | Node.js on glibc and on musl, and the V8 Bare, under the emulation; the QuickJS Bare on musl couldn't run there and is left out |
| [`musl-bare-qjs-alpine-bare-v1.38.0-amd64-20261124.txt`](./musl-bare-qjs-alpine-bare-v1.38.0-amd64-20261124.txt) | Linux x86_64 container, emulated, on arm64 (Alpine 3.24.1), 24 Nov | the QuickJS Bare failing to run under the emulation |
| [`count-fma-musl-sysroot-20261124.txt`](./count-fma-musl-sysroot-20261124.txt) | 24 Nov | fused multiply-adds per object in each architecture's `libc.a` |

The stdlib digests on musl, and the x86_64 run directly on the VM, are in [`../digests/`](../digests/).
