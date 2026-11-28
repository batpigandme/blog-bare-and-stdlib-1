/**
* @license Apache-2.0
*
* Copyright (c) 2026 The Blog-Post Authors.
*
* Broken (plain-JS) simulation: uses `Math.sin`, `Math.cos`, `Math.exp`,
* `Math.random`. Because `Math.random` is not seedable, every engine
* initializes it independently -- so this simulation desyncs across Node
* and any browser from tick 0.
*
* This file shows what an unseeded simulation does. The stdlib-backed
* version is in sim-stdlib.js.
*/

'use strict';

// MAIN //

/**
* Runs the broken particle simulation.
*
* Uses built-in `Math.*` and `Math.random`, which the ECMAScript spec
* permits each engine to implement differently. `Math.random` in
* particular cannot be seeded, so initial state diverges on call number
* one across environments.
*
* @param {number} ticks - number of simulation ticks to run
* @returns {Float64Array} final state vector of length `4 * N`, laid out as `[x, y, vx, vy, ...]`
*/
function runNativeSim( ticks ) {
	var N = 100;
	var state = new Float64Array( N * 4 );
	var impulse;
	var angle;
	var i;
	var t;

	// Initialize from Math.random -- DIVERGES from tick 0 across engines
	// because there is no seed API:
	for ( i = 0; i < N; i++ ) {
		state[ (i*4) + 0 ] = Math.random() * 100.0;           // x
		state[ (i*4) + 1 ] = Math.random() * 100.0;           // y
		state[ (i*4) + 2 ] = ( Math.random() * 2.0 ) - 1.0;   // vx in [-1, 1)
		state[ (i*4) + 3 ] = ( Math.random() * 2.0 ) - 1.0;   // vy in [-1, 1)
	}

	// Step the simulation:
	for ( t = 0; t < ticks; t++ ) {
		impulse = Math.exp( -0.01 );
		for ( i = 0; i < N; i++ ) {
			angle = Math.random() * 2.0 * Math.PI;
			state[ (i*4) + 2 ] = ( state[ (i*4) + 2 ] * impulse ) + ( Math.sin( angle ) * 0.1 );
			state[ (i*4) + 3 ] = ( state[ (i*4) + 3 ] * impulse ) + ( Math.cos( angle ) * 0.1 );
			state[ (i*4) + 0 ] += state[ (i*4) + 2 ];
			state[ (i*4) + 1 ] += state[ (i*4) + 3 ];
		}
	}
	return state;
}


// EXPORTS //

module.exports = runNativeSim;
