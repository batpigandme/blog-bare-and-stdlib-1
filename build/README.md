# build

> Scripts from earlier runs, to read. They aren't set up to run from this repository.

How the Bares that aren't on npm were built. Bare's engine is picked when Bare itself is compiled, through a build option, `BARE_ENGINE`, with no change to Bare's source. Bare's own build tooling brings its compiler through npm.

## Claim

One Bare source tree gives a QuickJS Bare and a QuickJS-ng Bare with one build option each, and the app on top doesn't change. The QuickJS-ng Bare needed no patch to Bare or to `libqjsng`.

## Tier

b: needs particular binaries and network access. Each script clones Bare and its dependencies at pinned commits and builds with Bare's npm-installed build tooling; the machines each Bare was built on are in [`../ENGINES.md`](../ENGINES.md).

## What's here

| Script | Builds | Pins |
| --- | --- | --- |
| [`build-bare-qjs.sh`](./build-bare-qjs.sh) | Bare against QuickJS, through `libqjs` | Bare 1.38.0 at `ea22bc43` and `libqjs` at `6afa5743` by default; the 1.36.0 build used Bare at `dcf14997` and `libqjs` at `78436d53` |
| [`build-bare-qjsng.sh`](./build-bare-qjsng.sh) | Bare against QuickJS-ng 0.18.0, through `libqjsng` | `libqjsng` at `5c593d14` |
| [`build-bare-musl.sh`](./build-bare-musl.sh) | the QuickJS Bare for musl, linked statically | `musl-sysroot` 0.1.1 (musl 1.2.6) |

Each pin links to its source in [`../ENGINES.md`](../ENGINES.md). The scripts' comments refer to notes that aren't part of this repository.
