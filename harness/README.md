# harness

> Captured results and setup files from earlier runs, not regenerated. This folder has no scripts.

stdlib's benchmark harness on the three Bares. The harness expects a process, an output stream, and a module system from its runtime, and Bare supplies them as modules you import. Measured with Bare 1.38.0 on 24 November 2026.

## Claim

The harness runs on the V8 Bare, the QuickJS Bare, and the QuickJS-ng Bare, with one override. `bare-events` 2.9.2 declares its emitter as a class, and the harness calls it the way JavaScript did before ECMAScript 2015, `EventEmitter.call( this )`, which no class allows. Mapping `events` to a package whose emitter is a function makes the harness run.

## Tier

c: results only. The script that produced these transcripts reuses a timing harness and isn't included, because the post makes no claims about speed.

## What's here

- **[`host-bare.js`](./host-bare.js):** the V8 Bare's setup, through `bare-node-runtime`'s global entry and import map, the compatibility layer, the first of the three routes from Node.js code that Holepunch's docs give.
- **[`host-bare-qjs.js`](./host-bare-qjs.js):** the QuickJS Bare's setup, which imports only `bare-process/global`, a direct module swap as the third route does, with the compatibility layer's import map.
- **The import map, not included.** Both setups load `./imports.json`, generated on each machine: `bare-node-runtime`'s own import map with four entries, `events`, `node:events`, `stream`, and `node:stream`, pointed at the userland `events` package's `events.js`. That override is what lets the harness run. The targets are absolute `file:` URLs on the machine that ran it, because a relative target resolved against the wrong directory, so the generated file isn't portable and isn't kept here.
- **[`inherit-probe.js`](./inherit-probe.js):** three ways to inherit from `bare-events`' emitter, showing the class-constructor failure on its own.

## What the committed results show

| File | Machine | What it shows |
| --- | --- | --- |
| [`harness-events-bare-v1.38.0-20261124.txt`](./harness-events-bare-v1.38.0-20261124.txt) | Linux x86_64 VM (Ubuntu 24.04.5) | On the V8 and QuickJS Bares: `inherit-probe.js`, then the harness under six setups. Only setups that override `events`, the shipped one among them, reach the harness's last line, `# ok` |
| [`harness-events-darwin-arm64-bare-v1.38.0-20261124.txt`](./harness-events-darwin-arm64-bare-v1.38.0-20261124.txt) | macOS arm64 | The same, on the Mac |
| [`harness-events-bare-qjsng-v1.38.0-20261124.txt`](./harness-events-bare-qjsng-v1.38.0-20261124.txt) | Linux x86_64 VM (Ubuntu 24.04.5) | The same, on the QuickJS-ng Bare, then, added after the script, the harness's own pass counts for three benchmark files under the two setups that reached `# ok` |

The workload is a benchmark file, but no transcript reports a benchmark result: each setup's line ends at its first error or at `# ok`. In the two Linux transcripts, the `real`, `user`, and `sys` lines are the shell's time for the whole script.
