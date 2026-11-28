# simulation

> The simulation behind the post, to run. `make` installs its pinned packages and prints its digests on Node.js and on Bare.

A small particle simulation: 100 particles, seed 1234, and 10,000 ticks, after which its whole state is hashed with SHA-256. Every tick it draws a fresh angle for each particle from stdlib's seeded Mersenne Twister and takes the sine and cosine of it, so a run makes a million sine calls on the same million angles, in the same order, on any runtime.

## Claim

The stdlib simulation's digest is `cb8e6954ab0c7f62cf6f1a8e4abf56ec6d1d9f0c59cd1e8a906d30df68e88500` on Node.js 24.19.0 and on every Bare, engine, and C library in [`../digests/`](../digests/). This folder lets you check it on your own machine, on Node.js and on the npm build of Bare.

## Tier

a: anywhere. Node.js v24.19.0 with npm, `make`, and a network connection for the install. Linux or macOS.

## What's here

- **[`demo/src/`](./demo/src/):** the simulation. `sim-stdlib.js` is the stdlib simulation. `sim-control.js` is the `Math` simulation: the same code with stdlib's `sin`, `cos`, and `exp` swapped for `Math`'s, and the same seeded generator, so only those three calls can differ. `hash-state.js` hashes the final state. `sim-native.js` is a third version, on `Math` and an unseeded `Math.random`, which the post doesn't use and which gives a different digest on every run.
- **[`demo/EXPECTED_HASH.txt`](./demo/EXPECTED_HASH.txt):** the stdlib digest the gate checks against. **[`demo/SOURCE-SHA256SUMS.txt`](./demo/SOURCE-SHA256SUMS.txt):** checksums of `demo/src/` and the lockfile, with paths relative to this folder; `shasum -a 256 -c demo/SOURCE-SHA256SUMS.txt` checks them from here. The gate doesn't read them.
- **[`bare/run.js`](./bare/run.js):** one runner for every runtime. It runs one simulation and prints its digest with the runtime and engine that produced it. Bare has no `globalThis.crypto`, so under Bare it installs a `crypto.subtle.digest` backed by [`bare-crypto`](https://github.com/holepunchto/bare-crypto), or by [`bare/sha256.js`](./bare/sha256.js), a SHA-256 in plain JavaScript, where Bare can't load native add-ons. The output line names the hasher.
- **[`scripts/run-digests.sh`](./scripts/run-digests.sh):** runs every simulation twice on each runtime and checks each stdlib digest.

Packages are pinned by the lockfiles: `@stdlib/math-base-special-sin` 0.3.1, `-cos` 0.3.1, `-exp` 0.2.5, and `@stdlib/random-base-mt19937` 0.2.3, and `bare` and `bare-runtime` 1.38.0 with `bare-crypto` 1.15.4.

## Run it

You need Node.js v24.19.0, npm, and a network connection for the install.

```sh
cd simulation
make
```

`make` refuses any other Node.js, since the `Math` simulation's digest can depend on it. To run another version on purpose, name it: `make NODE_OVERRIDE=v26.12.1`. If the gate fails, stop there: until Node.js gives the expected stdlib digest, no Bare result means anything.

The QuickJS and QuickJS-ng Bares are built from source; [`../build/`](../build/) has the scripts that built them, to read. Point `BARE_QJS` at a built binary and `scripts/run-digests.sh` runs it too.

## What a run shows

For `stdlib`, every runtime prints `sha256=cb8e6954…` and the line `-> matches EXPECTED_HASH.txt`. For `control`, the `Math` simulation, Node.js 24.19.0 gives `b8aa2ca3…` on Linux x86_64 and Bare 1.38.0 gives `fb6727b4…`; other machines can give others, which is the post's point. [`../digests/`](../digests/) has every configuration's digests as recorded.
