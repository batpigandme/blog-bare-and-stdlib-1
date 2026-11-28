/**
* @license Apache-2.0
*
* How soon would two peers disagree? Reads the result files dump-trig.js wrote
* and reports, for each pair of runtimes, the first of the one million
* `Math.sin` / `Math.cos` calls whose results differ, as a simulation tick and
* particle (100 calls per tick, in particle order).
*
*   node probes/first-difference.js <dir> <label> <label> [<label> ...]
*/

'use strict';

var fs = require( 'fs' );

var dir = process.argv[ 2 ];
var labels = process.argv.slice( 3 );
var N = 100;

function load( fn, label ) {
	var b = fs.readFileSync( dir + '/' + fn + '-' + label + '.bin' );
	return new BigUint64Array( b.buffer, b.byteOffset, b.length / 8 );
}

labels.forEach( function outer( a, i ) {
	labels.slice( i + 1 ).forEach( function inner( b ) {
		[ 'sin', 'cos' ].forEach( function each( fn ) {
			var x = load( fn, a );
			var y = load( fn, b );
			var k = 0;
			while ( k < x.length && x[ k ] === y[ k ] ) {
				k += 1;
			}
			if ( k === x.length ) {
				console.log( '%s vs %s, %s: identical on all %d calls', a, b, fn, x.length );
			} else {
				console.log( '%s vs %s, %s: first difference at call %d (tick %d, particle %d)', a, b, fn, k, Math.floor( k / N ), k % N );
			}
		});
	});
});
