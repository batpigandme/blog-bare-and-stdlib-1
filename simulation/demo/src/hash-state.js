/**
* @license Apache-2.0
*
* Copyright (c) 2026 The Blog-Post Authors.
*
* Hashes a Float64Array of simulation state into a deterministic SHA-256 hex
* digest. Byte order is fixed (big-endian over each double's (high, low)
* 32-bit words) so that host endianness can never be blamed for a hash
* mismatch -- if two environments produce different digests, the simulation
* values themselves must have differed.
*
* Uses @stdlib/number/float64/base/to-words for bit extraction. The digest
* itself is computed via the Web Crypto API's SubtleCrypto.digest, which is
* available on globalThis in Node 20+ and in all modern browsers.
*/

'use strict';

// MODULES //

var toWords = require( '@stdlib/number-float64-base-to-words' );


// MAIN //

/**
* Hashes a Float64Array of simulation state to a 64-character hex digest.
*
* @param {Float64Array} state - simulation state vector
* @returns {Promise<string>} SHA-256 hex digest (lower-case, no `0x` prefix)
*/
function hashState( state ) {
	var buf = new Uint8Array( state.length * 8 );
	var w;
	var high;
	var low;
	var i;

	for ( i = 0; i < state.length; i++ ) {
		w = toWords( state[ i ] );
		high = w[ 0 ];
		low = w[ 1 ];
		buf[ (i*8) + 0 ] = ( high >>> 24 ) & 0xFF;
		buf[ (i*8) + 1 ] = ( high >>> 16 ) & 0xFF;
		buf[ (i*8) + 2 ] = ( high >>> 8 ) & 0xFF;
		buf[ (i*8) + 3 ] = high & 0xFF;
		buf[ (i*8) + 4 ] = ( low >>> 24 ) & 0xFF;
		buf[ (i*8) + 5 ] = ( low >>> 16 ) & 0xFF;
		buf[ (i*8) + 6 ] = ( low >>> 8 ) & 0xFF;
		buf[ (i*8) + 7 ] = low & 0xFF;
	}
	return globalThis.crypto.subtle.digest( 'SHA-256', buf ).then( toHex );
}

/**
* Converts an ArrayBuffer returned by SubtleCrypto.digest into a lower-case hex string.
*
* @private
* @param {ArrayBuffer} ab - digest buffer
* @returns {string} hex digest
*/
function toHex( ab ) {
	var arr = new Uint8Array( ab );
	var s = '';
	var b;
	var i;

	for ( i = 0; i < arr.length; i++ ) {
		b = arr[ i ].toString( 16 );
		if ( b.length < 2 ) {
			b = '0' + b;
		}
		s += b;
	}
	return s;
}


// EXPORTS //

module.exports = hashState;
