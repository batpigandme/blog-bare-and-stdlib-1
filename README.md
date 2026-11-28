# Holding the runtime still

> Source code for the blog post ["Holding the runtime still"][post].

The post holds one JavaScript runtime, Bare, still and changes what's underneath it: the engine and its C library, then the runtime's release, then the processor. It follows one small simulation through each change, written twice: once with the engine's own `Math.sin`, `Math.cos`, and `Math.exp`, and once with stdlib's `sin`, `cos`, and `exp`. This repository holds the results behind the post's claims, one folder per claim, and the simulation itself, to run. The results were measured on a Linux x86_64 VM, on macOS arm64, and in Linux containers on both.

Each folder's README says what was run, on what, and when, and what the committed files show, so a folder can be read without running anything. Every version a README names links to a pinned source where one exists.

## How to use this repository

- **Most folders hold captured results,** copied byte for byte from earlier runs, and have no scripts. A captured file keeps the name and the contents it was recorded with, including the paths of the machine it ran on.
- **[`simulation/`](./simulation/) is the one thing to run.** `make` there installs the pinned packages and prints both simulations' digests on Node.js and on Bare.
- **[`ENGINES.md`](./ENGINES.md)** lists every runtime, engine, and C library, with its version, the machines it ran on, and the folder whose files show it.

A digest is the SHA-256 of the simulation's final state, so equal digests mean the two runs ended on the same bits. The *`Math` simulation* calls the engine's own `Math` functions; the *stdlib simulation* calls stdlib's. Calls and ticks are counted from zero, 100 calls to a tick.

## Index

| In the post | What it backs | Folder |
| --- | --- | --- |
| The simulation | the simulation, both versions, and the runner that prints their digests on Node.js and Bare | [`simulation/`](./simulation/) |
| The digest tables, and the table of configurations | both simulations' digests in 14 configurations, the stdlib digest the same in all of them | [`digests/`](./digests/) |
| Call 365, and the counts behind it | where the Bares first part, and how many of a million `Math.sin` and `Math.cos` results differ | [`call-365/`](./call-365/) |
| Changing the C library | musl's `sin` and `cos` against glibc's and stdlib's, on x86_64 and arm64 | [`c-library/`](./c-library/) |
| The same binary, a different processor | glibc's builds with and without fused multiply-add, masked and not | [`processor/`](./processor/) |
| Five platforms | Bare 1.38.0's V8 giving the same `Math.sin`, `Math.cos`, and `Math.exp` bits on five platforms | [`platforms/`](./platforms/) |
| The harness | stdlib's benchmark harness on the three Bares, and the one override it needs | [`harness/`](./harness/) |
| One build option | the scripts that built Bare against QuickJS and QuickJS-ng | [`build/`](./build/) |

## License

See [LICENSE][license].

## Copyright

Copyright © 2026. The Stdlib [Authors][stdlib-authors].

[post]: https://blog.stdlib.io/holding-the-runtime-still/

[stdlib-authors]: https://github.com/stdlib-js/stdlib/graphs/contributors

[license]: ./LICENSE
