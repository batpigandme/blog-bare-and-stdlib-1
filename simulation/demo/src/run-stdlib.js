/**
* @license Apache-2.0
*
* Copyright (c) 2026 The Blog-Post Authors.
*
* Node entry for the stdlib-backed (fixed) demo. Runs the sim and prints
* a hash of its final state. With the same seed, this hash is identical
* on every run and every modern JS engine.
*/

'use strict';

// MODULES //

var runStdlibSim = require( './sim-stdlib.js' );
var hashState = require( './hash-state.js' );


// CONSTANTS //

var SEED = 1234;
var TICKS = 10000;


// MAIN //

function main() {
	var state = runStdlibSim( SEED, TICKS );
	hashState( state ).then( function onHash( hex ) {
		console.log( 'stdlib Node hash: %s', hex );
	});
}


// RUN //

main();
