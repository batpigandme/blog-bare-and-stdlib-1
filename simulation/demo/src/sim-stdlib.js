/**
* @license Apache-2.0
*
* Copyright (c) 2026 The Blog-Post Authors.
*
* Fixed simulation: identical structure to sim-native.js, but every math
* call routes through stdlib and randomness comes from a seeded Mersenne
* Twister. Run this in Node and in any browser with a matching seed and
* you get byte-identical state every tick.
*/

'use strict';

// MODULES //

var mt19937Factory = require( '@stdlib/random-base-mt19937' ).factory;
var sin = require( '@stdlib/math-base-special-sin' );
var cos = require( '@stdlib/math-base-special-cos' );
var exp = require( '@stdlib/math-base-special-exp' );


// CONSTANTS //

var TWO_PI = 2.0 * Math.PI; // `Math.PI` is a spec-fixed constant; safe to use


// MAIN //

/**
* Runs the stdlib-backed particle simulation.
*
* Deterministic across Node and modern browsers when given the same `seed`
* and `ticks`. The returned `Float64Array` will hash to the same digest in
* every environment.
*
* @param {number} seed - PRNG seed (non-zero 32-bit integer)
* @param {number} ticks - number of simulation ticks to run
* @returns {Float64Array} final state vector of length `4 * N`, laid out as `[x, y, vx, vy, ...]`
*/
function runStdlibSim( seed, ticks ) {
	var N = 100;
	var state = new Float64Array( N * 4 );
	var rand = mt19937Factory({ 'seed': seed });
	var impulse;
	var angle;
	var i;
	var t;

	// Initialize from a seeded Mersenne Twister -- byte-identical across environments:
	for ( i = 0; i < N; i++ ) {
		state[ (i*4) + 0 ] = rand.normalized() * 100.0;         // x
		state[ (i*4) + 1 ] = rand.normalized() * 100.0;         // y
		state[ (i*4) + 2 ] = ( rand.normalized() * 2.0 ) - 1.0; // vx
		state[ (i*4) + 3 ] = ( rand.normalized() * 2.0 ) - 1.0; // vy
	}

	// Step the simulation:
	for ( t = 0; t < ticks; t++ ) {
		impulse = exp( -0.01 );
		for ( i = 0; i < N; i++ ) {
			angle = rand.normalized() * TWO_PI;
			state[ (i*4) + 2 ] = ( state[ (i*4) + 2 ] * impulse ) + ( sin( angle ) * 0.1 );
			state[ (i*4) + 3 ] = ( state[ (i*4) + 3 ] * impulse ) + ( cos( angle ) * 0.1 );
			state[ (i*4) + 0 ] += state[ (i*4) + 2 ];
			state[ (i*4) + 1 ] += state[ (i*4) + 3 ];
		}
	}
	return state;
}


// EXPORTS //

module.exports = runStdlibSim;
