// host-bare.js -- what Bare 1.36.0 needs added before stdlib's harness will
// start. Bare ships no Node globals and no Node built-ins (its standard
// library is opt-in), so this uses Bare's own compatibility package:
// bare-node-runtime/global puts a Node-shaped `process` in place, and the
// import map (make-imports.js) sends every Node built-in to a bare-* module,
// except events and stream (README.md section 4).
'use strict';

require( 'bare-node-runtime/global' );
require( Bare.argv[ 2 ], { 'with': { 'imports': './imports.json' } } );
