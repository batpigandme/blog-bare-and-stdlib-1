# Engines

Every runtime, engine, and C library a result in this repository comes from: its version or commit, the machines it ran on, and the folder whose files show it. The machines are a Linux x86_64 VM (Ubuntu 24.04.5), macOS arm64, macOS x86_64, translated, on macOS arm64, and Linux containers on both. Each version is as the run printed or recorded it. The runs were on 27 October 2026, with Bare 1.36.0, and on 24 November 2026, with Bare 1.38.0. Each Bare release was the latest when it ran.

## Runtimes and engines

| Runtime and engine | Version or commit | Machines, date | How it was obtained | Folders |
| --- | --- | --- | --- | --- |
| Node.js, V8 | [24.19.0](https://nodejs.org/en/blog/release/v24.19.0), V8 13.6.233.17 | every machine but the static musl run, 27 Oct and 24 Nov 2026 | in containers, the official `node:24.19.0` images | `digests/`, `call-365/`, `platforms/`, `c-library/` |
| Node.js, V8 | 26.12.1, V8 14.6 | macOS arm64, 27 Oct 2026 | the release's build | `digests/` |
| Bare, V8 | [1.36.0](https://www.npmjs.com/package/bare/v/1.36.0), V8 14.8.178.31 | Linux x86_64 VM (Ubuntu 24.04.5), Linux x86_64 container (Debian 12), macOS arm64, macOS x86_64, translated, on macOS arm64; 27 Oct 2026 | npm, `bare@1.36.0` | `digests/`, `call-365/` |
| Bare, V8 | [1.38.0](https://www.npmjs.com/package/bare/v/1.38.0), V8 15.7.112.12 | Linux x86_64 VM (Ubuntu 24.04.5), macOS arm64, macOS x86_64, translated, on macOS arm64, Linux arm64 container (Debian 12), Linux x86_64 container, emulated, on arm64 (Debian 12); 24 Nov 2026 | npm, `bare@1.38.0` with `bare-runtime@1.38.0` | `digests/`, `call-365/`, `platforms/`, `harness/` |
| Bare, QuickJS | Bare 1.36.0 at [`dcf14997`](https://github.com/holepunchto/bare/tree/dcf14997add64abe7d2a849c2ad97940959855f8), [`libqjs` at `78436d53`](https://github.com/holepunchto/libqjs/tree/78436d53c4e933dffd2f671b17ecc1ce09a0ab17), QuickJS 2026-06-04 at [`84e723f1`](https://github.com/bellard/quickjs/tree/84e723f1ace5e3823cef8149dd0f890fe74b77ce) | Linux x86_64 VM (Ubuntu 24.04.5), Linux x86_64 containers (Debian 12; Alpine 3.24.1), macOS arm64; 27 Oct 2026 | built from source with `BARE_ENGINE` set to `libqjs` ([`build/`](./build/)) | `digests/`, `call-365/`, `c-library/` |
| Bare, QuickJS | Bare 1.38.0 at [`ea22bc43`](https://github.com/holepunchto/bare/tree/ea22bc436bf56ee74fc649441b5361dd5de295da), [`libqjs` at `6afa5743`](https://github.com/holepunchto/libqjs/tree/6afa57436a1bc73b38be6592269daafd42a64faf) | Linux x86_64 VM (Ubuntu 24.04.5), Linux arm64 containers (Debian 12; Alpine 3.24.1), macOS arm64; 24 Nov 2026 | built from source, the same way | `digests/`, `call-365/`, `c-library/`, `processor/`, `harness/` |
| Bare, QuickJS-ng | Bare 1.38.0 at `ea22bc43`, [`libqjsng` at `5c593d14`](https://github.com/holepunchto/libqjsng/tree/5c593d14b5f54967cc39602eba7ad52c16f6696a), QuickJS-ng 0.18.0 at [`d7215b0a`](https://github.com/quickjs-ng/quickjs/tree/d7215b0ad3fc2c562e8317fd9bca058fd4863804) | Linux x86_64 VM (Ubuntu 24.04.5), 24 Nov 2026, two runs | built from source with `BARE_ENGINE` set to `libqjsng`, with no patch to Bare or `libqjsng` | `digests/`, `harness/` |
| V8's shell, d8 | 15.7.112 | Linux x86_64 VM (Ubuntu 24.04.5), 24 Nov 2026 | [jsvu](https://github.com/GoogleChromeLabs/jsvu) 3.0.6 | `call-365/` |

The QuickJS Bare could not run in the emulated Linux x86_64 containers; that failure is in [`c-library/`](./c-library/).

## C libraries

| C library | Version | Where | Folders |
| --- | --- | --- | --- |
| glibc | 2.39 | Linux x86_64 VM (Ubuntu 24.04.5) | `digests/`, `call-365/`, `processor/` |
| glibc | 2.36 | Linux x86_64 container (Debian 12); Linux arm64 container (Debian 12); Linux x86_64 container, emulated, on arm64 (Debian 12) | `digests/`, `platforms/` |
| musl | 1.2.6 | Linux x86_64 and arm64 containers (Alpine 3.24.1); and linked statically into the QuickJS Bare, from `musl-sysroot` 0.1.1, run on the Linux x86_64 VM (Ubuntu 24.04.5) | `digests/`, `c-library/` |
| macOS's own | macOS 26.6.2 (October) and 26.7.3 (November) | macOS arm64; macOS x86_64, translated, on macOS arm64 | `digests/`, `platforms/` |

V8 doesn't take `Math.sin`, `Math.cos`, or `Math.exp` from the system's C library: V8 13.6 uses its own code, V8 14.8 a copy of glibc's `sin` and `cos` built into it, and V8 15.7 LLVM's maths library, built into it. QuickJS and QuickJS-ng take them from the system's C library.
