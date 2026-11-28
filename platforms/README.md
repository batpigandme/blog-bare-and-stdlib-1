# platforms

> Captured results from earlier runs, not regenerated. This folder has no scripts.

Bare's V8 `Math`, compared across platforms over a million inputs each for `Math.sin`, `Math.cos`, and `Math.exp`. Measured on 27 October 2026, with Bare 1.36.0, and on 24 November 2026, with Bare 1.38.0.

## Claim

Bare 1.38.0 (V8 15.7.112.12, npm's prebuilt runtimes) gives the same `Math.sin`, `Math.cos`, and `Math.exp` bits on five platforms: Linux x86_64 VM (Ubuntu 24.04.5), macOS arm64, macOS x86_64, translated, on macOS arm64, a Linux arm64 container (Debian 12), and a Linux x86_64 container, emulated, on arm64 (Debian 12). Its `Math` simulation's digest is `fb6727b4…` on all five. Across both releases, Bare's V8 bits changed once, between V8 14.8 and V8 15.7, and not from one platform to another. Three functions were measured; other `Math` functions weren't.

## Tier

c: results only.

## What was run

Each platform fingerprinted the three functions over a million inputs and compared the result with the Linux x86_64 reference, [`math-fingerprints-linux-x64-bare-v1.38.0-exp-20261124.jsonl`](./math-fingerprints-linux-x64-bare-v1.38.0-exp-20261124.jsonl). Each configuration ran twice. The `exp` half was compared against the reference once a native Linux x86_64 run had given it an `exp` hash, without rerunning the other platforms.

## What the committed results show

| Files | Machine, date |
| --- | --- |
| `cross-platform-linux-x64-20261124T*.txt` | Linux x86_64 VM (Ubuntu 24.04.5), 24 Nov, and the Linux x86_64 container, emulated, on arm64 (Debian 12), 24 Nov |
| `cross-platform-darwin-arm64-20261124T*.txt` | macOS arm64, 24 Nov |
| `cross-platform-darwin-x64-20261124T*.txt` | macOS x86_64, translated, on macOS arm64, 24 Nov |
| `cross-platform-linux-arm64-20261124T*.txt` | Linux arm64 container (Debian 12), 24 Nov |
| `cross-platform-*-20261027*.txt` | the same comparison at Bare 1.36.0, on Linux x86_64 and on macOS, 27 Oct |
| [`recompare-bare-v1.38.0-transcripts-exp-reference-20261124.txt`](./recompare-bare-v1.38.0-transcripts-exp-reference-20261124.txt) | the four other platforms' transcripts compared again against the `exp` reference |
| `test-compare-cross-platform-*.txt` | the comparison script's own check, on fixtures built from committed transcripts |

Each file's header names the machine it ran on, as the run printed it.
