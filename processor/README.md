# processor

> Captured results from earlier runs, not regenerated. This folder has no scripts.

glibc carries several compiled builds of `sin`, `cos`, and `exp` on x86_64 and picks one as it loads, by what the processor reports: the build with fused multiply-add (FMA) when the processor reports FMA and AVX2, and a build without them otherwise. glibc's own setting, `GLIBC_TUNABLES=glibc.cpu.hwcaps=-AVX2,-FMA`, hides those features from it. Measured on Linux x86_64 VMs (Ubuntu 24.04.5), with glibc 2.39, on 24 and 28 November 2026.

## Claim

The same QuickJS Bare binary, on the same machine and the same glibc, gives different `Math` results under the two settings. Unmasked against masked, it differs on 672 `sin`, 690 `cos`, and 697 `exp` results of a million, and the two runs first part at call 1,625, in tick 16. Masked, it gives Bare 1.36.0's V8 14.8 bits on every `sin` and `cos`: V8 14.8 carried its own copy of glibc's `sin` and `cos`, compiled without fused multiply-adds, so the 672 were one `sin` compiled two ways. Under both settings the stdlib simulation's digest is `cb8e6954…`, while the `Math` simulation's moves from `78a0dcc0…` unmasked to `8c5e078f…` masked, the 1.36.0 V8 Bare's own `Math` digest. That two x86_64 machines differing in FMA and AVX2 would differ the same way is inferred from these two settings on one machine.

## Tier

c: results only.

## What was run

The QuickJS Bare and Bare 1.36.0's V8 ran the simulation's million angles under glibc's default and under the mask, both to the build without FMA and to the SSE2 build. Each process read back which build glibc had actually resolved for it, rather than trusting the setting. On 28 November, on a machine whose processor reports FMA and AVX2, the QuickJS Bare ran both simulations twice unmasked and twice masked, and the same check ran again beside them.

## What the committed results show

| File | What it shows |
| --- | --- |
| [`check-glibc-fma-native-20261124.txt`](./check-glibc-fma-native-20261124.txt) | Line 78, `qjs-default vs qjs-nofma: 672, 690, 697; first call 1625 (tick 16, particle 25)`; the SSE2 pair gives the same. Masked, the QuickJS Bare equals Bare 1.36.0's V8 on `sin` and `cos`. The resolved build for each process is printed above the comparisons |
| [`check-glibc-fma-native-node24-build-20261124.txt`](./check-glibc-fma-native-node24-build-20261124.txt) | The same check on a rebuilt QuickJS Bare, with the same first call |
| [`processor-mask-digests-bare-v1.38.0-20261128.txt`](./processor-mask-digests-bare-v1.38.0-20261128.txt) | 28 Nov: the processor's `fma` and `avx2` flags, the binary's versions, then both simulations twice unmasked and twice with `GLIBC_TUNABLES=glibc.cpu.hwcaps=-AVX2,-FMA`. The stdlib digest is `cb8e6954…` on all four runs; the `Math` digest is `78a0dcc0…` unmasked and `8c5e078f…` masked. Commands are shown as `+` lines |
| [`check-glibc-fma-native-20261128.txt`](./check-glibc-fma-native-20261128.txt) | 28 Nov: the same check as the 24 November one, on that machine: `qjs-default vs qjs-nofma: 672, 690, 697; first call 1625`, with the FMA builds resolved unmasked and the AVX builds masked. Its `ADDON_NOT_FOUND` lines are from steps that need a native add-on, which wasn't built for this run |
