/**
* @license Apache-2.0
*
* Copyright (c) 2026 The Blog-Post Authors.
*
* Node entry for the broken (plain-JS) demo. Runs the sim and prints a
* hash of its final state. Because `Math.random` is non-seedable, this
* hash is non-deterministic even across repeated Node invocations.
*/

'use strict';

// MODULES //

var runNativeSim = require( './sim-native.js' );
var hashState = require( './hash-state.js' );


// MAIN //

function main() {
	var TICKS = 10000;
	var state = runNativeSim( TICKS );
	hashState( state ).then( function onHash( hex ) {
		console.log( 'native Node hash: %s', hex );
	});
}


// RUN //

main();
