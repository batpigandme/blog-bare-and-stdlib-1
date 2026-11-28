/**
* @license Apache-2.0
*
* Control simulation, added for the Bare reproducibility run. Identical to
* sim-stdlib.js line for line, including the seeded Mersenne Twister, except
* that `sin`, `cos` and `exp` are the engine's own `Math.sin`, `Math.cos` and
* `Math.exp`.
*
* sim-native.js cannot serve as a cross-engine control: its `Math.random` is
* unseeded, so its digest differs on every run of one engine and says nothing
* about whether two engines agree. Holding the randomness fixed leaves the
* transcendentals as the only thing that can differ, so a digest mismatch
* between two engines here is a disagreement in `Math.sin`, `Math.cos` or
* `Math.exp` on these inputs.
*/

'use strict';

// MODULES //

var mt19937Factory = require( '@stdlib/random-base-mt19937' ).factory;


// CONSTANTS //

var TWO_PI = 2.0 * Math.PI;


// MAIN //

/**
* Runs the control simulation: seeded randomness, engine transcendentals.
*
* @param {number} seed - PRNG seed (non-zero 32-bit integer)
* @param {number} ticks - number of simulation ticks to run
* @returns {Float64Array} final state vector of length `4 * N`, laid out as `[x, y, vx, vy, ...]`
*/
function runControlSim( seed, ticks ) {
	var N = 100;
	var state = new Float64Array( N * 4 );
	var rand = mt19937Factory({ 'seed': seed });
	var impulse;
	var angle;
	var i;
	var t;

	for ( i = 0; i < N; i++ ) {
		state[ (i*4) + 0 ] = rand.normalized() * 100.0;
		state[ (i*4) + 1 ] = rand.normalized() * 100.0;
		state[ (i*4) + 2 ] = ( rand.normalized() * 2.0 ) - 1.0;
		state[ (i*4) + 3 ] = ( rand.normalized() * 2.0 ) - 1.0;
	}
	for ( t = 0; t < ticks; t++ ) {
		impulse = Math.exp( -0.01 );
		for ( i = 0; i < N; i++ ) {
			angle = rand.normalized() * TWO_PI;
			state[ (i*4) + 2 ] = ( state[ (i*4) + 2 ] * impulse ) + ( Math.sin( angle ) * 0.1 );
			state[ (i*4) + 3 ] = ( state[ (i*4) + 3 ] * impulse ) + ( Math.cos( angle ) * 0.1 );
			state[ (i*4) + 0 ] += state[ (i*4) + 2 ];
			state[ (i*4) + 1 ] += state[ (i*4) + 3 ];
		}
	}
	return state;
}


// EXPORTS //

module.exports = runControlSim;
