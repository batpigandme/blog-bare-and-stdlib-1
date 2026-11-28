/**
* @license Apache-2.0
*
* One entry point for every runtime in this folder: Node, Bare on V8 and Bare
* on QuickJS. Runs one of the three simulations in ../demo/src and prints its
* SHA-256 digest with the runtime and engine that produced it.
*
*   node bare/run.js <stdlib|control|native> [--dump] [--js-sha256]
*   bare bare/run.js <stdlib|control|native> [--dump] [--js-sha256]
*
* The digest is computed by ../demo/src/hash-state.js, unmodified. That file calls `globalThis.crypto.subtle.digest`, which Node
* provides and Bare does not, so under Bare this file installs a minimal
* `crypto.subtle.digest` backed by `bare-crypto` before loading it. Only the
* SHA-256 primitive changes between runtimes; the byte layout being hashed is
* the same.
*
* If `bare-crypto` cannot be loaded either, as on the statically linked musl
* Bare, or with `--js-sha256`, the digest comes from ./sha256.js instead.
* The output line names the hasher that ran.
*
* `--dump` additionally prints the hashed bytes, one double per line as 16 hex
* digits (big-endian), so the digest can be checked with `sha256sum` outside
* any JavaScript runtime and two runs can be diffed value by value.
*/

'use strict';

// CONSTANTS //

var SEED = 1234;
var TICKS = 10000;
var SIMS = {
	'stdlib': '../demo/src/sim-stdlib.js',
	'control': '../demo/src/sim-control.js',
	'native': '../demo/src/sim-native.js'
};


// FUNCTIONS //

/**
* Returns the command-line arguments after the script path, on either runtime.
*
* @private
* @returns {Array<string>} arguments
*/
function args() {
	var argv = ( typeof Bare === 'undefined' ) ? process.argv : Bare.argv;
	return argv.slice( 2 );
}

/**
* Returns a one-line description of the runtime and its engine.
*
* @private
* @returns {string} description
*/
function runtime() {
	var v;
	if ( typeof Bare === 'undefined' ) {
		return 'node ' + process.version + ' v8 ' + process.versions.v8;
	}
	v = Bare.versions;
	return 'bare ' + v.bare + ' ' + Object.keys( v ).filter( isEngine ).map( function fmt( k ) {
		return k + ' ' + v[ k ];
	}).join( ' ' ) + ' ' + Bare.platform + '-' + Bare.arch;

	function isEngine( k ) {
		return k !== 'bare' && k !== 'uv';
	}
}

/**
* Converts a byte array to lower-case hex.
*
* @private
* @param {Uint8Array} bytes - bytes
* @param {number} start - start index
* @param {number} end - end index (exclusive)
* @returns {string} hex string
*/
function hex( bytes, start, end ) {
	var s = '';
	var b;
	var i;
	for ( i = start; i < end; i++ ) {
		b = bytes[ i ].toString( 16 );
		s += ( b.length < 2 ) ? '0' + b : b;
	}
	return s;
}


// MAIN //

function main() {
	var hashState;
	var captured;
	var createHash;
	var hasher;
	var sha256;
	var jsSha;
	var state;
	var which;
	var dump;
	var a;
	var i;

	a = args();
	which = a[ 0 ];
	dump = ( a.indexOf( '--dump' ) >= 0 );
	if ( !SIMS.hasOwnProperty( which ) ) {
		console.error( 'usage: run.js <stdlib|control|native> [--dump] [--js-sha256]' );
		throw new Error( 'unknown simulation: ' + which );
	}
	jsSha = ( a.indexOf( '--js-sha256' ) >= 0 );
	if ( jsSha || !globalThis.crypto || !globalThis.crypto.subtle ) {
		createHash = null;
		if ( !jsSha ) {
			// A statically linked Bare (the musl build) cannot load this addon:
			try {
				createHash = require( 'bare-crypto' ).createHash;
				hasher = 'bare-crypto';
			} catch ( err ) {
				createHash = null;
			}
		}
		if ( createHash === null ) {
			sha256 = require( './sha256.js' );
			hasher = 'js-sha256';
		}
		Object.defineProperty( globalThis, 'crypto', {
			'configurable': true,
			'writable': true,
			'value': {
				'subtle': {
					'digest': function digest( alg, buf ) {
						if ( alg !== 'SHA-256' ) {
							return Promise.reject( new Error( 'unsupported: ' + alg ) );
						}
						if ( createHash === null ) {
							return Promise.resolve( sha256( new Uint8Array( buf ) ).buffer );
						}
						return Promise.resolve( new Uint8Array( createHash( 'sha256' ).update( buf ).digest() ).buffer );
					}
				}
			}
		});
	} else {
		hasher = 'webcrypto';
	}
	// Wrap whichever digest is in place so `--dump` sees exactly the bytes hashed:
	captured = null;
	globalThis.crypto.subtle.digest = ( function wrap( fn, subtle ) {
		return function digest( alg, buf ) {
			captured = buf;
			return fn.call( subtle, alg, buf );
		};
	})( globalThis.crypto.subtle.digest, globalThis.crypto.subtle );

	hashState = require( '../demo/src/hash-state.js' );
	state = ( which === 'native' ) ? require( SIMS[ which ] )( TICKS ) : require( SIMS[ which ] )( SEED, TICKS );

	hashState( state ).then( function onHash( digest ) {
		if ( dump ) {
			for ( i = 0; i < captured.length; i += 8 ) {
				console.log( hex( captured, i, i + 8 ) );
			}
		}
		console.log( '%s %s seed=%d ticks=%d hasher=%s sha256=%s', which, runtime(), SEED, TICKS, hasher, digest );
	});
}

main();
