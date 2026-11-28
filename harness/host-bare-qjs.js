// host-bare-qjs.js -- what a QuickJS Bare (Bare 1.38.0 built with libqjs, by
// bare-p2p-reproducibility/scripts/build-bare-qjs.sh) needs before stdlib's
// harness will start. Bare is modular: nothing Node-shaped exists until it is
// imported. The harness needs `process` (README.md section 4), so this imports
// that one global, and gives the harness the same import map as host-bare.js,
// with events and stream overridden (make-imports.js).
//
// It differs from host-bare.js in one line. host-bare.js imports
// bare-node-runtime/global, a bundle of ten globals; on QuickJS the bundle
// stops in bare-worker, which reaches a libqjs stub
// (js_create_external_sharedarraybuffer throws "Unsupported operation";
// bare-p2p-reproducibility/bare-v1.38.0-rerun-20261124.md section 6.2). The
// harness uses none of the other nine. One consequence, recorded beside the
// numbers: process.versions.node is unset here, where the bundle sets it.
'use strict';

require( 'bare-process/global' );
require( Bare.argv[ 2 ], { 'with': { 'imports': './imports.json' } } );
