# call-365

> Captured results from earlier runs, not regenerated. The two probe scripts are here to read, not to run from this folder.

Where the Bares first part, call by call, over the simulation's million angles, and how many `Math.sin` and `Math.cos` results differ. Measured on the Linux x86_64 VM (Ubuntu 24.04.5), with glibc 2.39, on 27 October and 24 November 2026.

## Claim

At Bare 1.38.0, the V8 Bare and the QuickJS Bare agree on the first 365 `Math.sin` calls and first differ at call 365, tick 3's particle 65. They differ on 1,360 of the million `Math.sin` results and 1,447 of the `Math.cos`, whose first difference is call 579, in tick 5. The V8 Bare at 1.36.0 and at 1.38.0 also first differ at call 365, on 1,420 `Math.sin` and 1,535 `Math.cos` results. At call 365, the older V8 Bare and the QuickJS Bare still give the same answer, and only V8 15.7 gives another: call 365 is the first place V8 15.7's `Math.sin` leaves an answer V8 14.8 and glibc's `sin` still share.

## Tier

c: results only.

## What was run

Each runtime computed `Math.sin`, `Math.cos`, and `Math.exp` on the simulation's angles, a million of each, drawn from stdlib's Mersenne Twister seeded with 1234, and wrote the results out. [`probes/compare-math.js`](./probes/compare-math.js) then counted, for each pair, the results that differ, and reported the first call at which either `sin` or `cos` differs. [`probes/first-difference.js`](./probes/first-difference.js) reports the first differing call for each function on its own. Calls are counted from zero, 100 to a tick.

## What the committed results show

| File | What it shows |
| --- | --- |
| [`compare-math-bare-v1.36.0-v1.38.0-20261124.txt`](./compare-math-bare-v1.36.0-v1.38.0-20261124.txt) | Pair `bare-v8-new vs bare-qjs-new`: 1,360 `sin` and 1,447 `cos`, first call 365. Pair `bare-v8-1.36.0 vs bare-v8-new`: 1,420 `sin` and 1,535 `cos`, first call 365. Pair `bare-v8-1.36.0 vs bare-qjs-new`: first call 1,625 |
| [`probe-trig-node-bare-v8-bare-qjs-bare-v1.38.0-20261124.txt`](./probe-trig-node-bare-v8-bare-qjs-bare-v1.38.0-20261124.txt) | Per function, at Bare 1.38.0: `sin` first differs between the V8 and QuickJS Bares at call 365, and `cos` at call 579. Standalone d8 15.7.112 gives Bare 1.38.0's V8 results. The one `Math.exp( -0.01 )` the simulation calls gives `3fefae7cfd2b9cfe`, stdlib's bits, on every runtime |
| [`probe-trig-node-bare-v8-bare-qjs-20261027.txt`](./probe-trig-node-bare-v8-bare-qjs-20261027.txt), [`probe-trig-node-bare-v8-20261027.txt`](./probe-trig-node-bare-v8-20261027.txt) | The same probe at Bare 1.36.0, including the same `Math.exp( -0.01 )` bits |

That `sin` is what parts the two V8 Bares at call 365 is derived rather than printed: `compare-math.js` reports the first call where either function differs, and the 1.38.0 V8 and QuickJS Bares first differ on `cos` only at call 579.
