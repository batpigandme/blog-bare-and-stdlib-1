/**
* @license Apache-2.0
*
* SHA-256 (FIPS 180-4) in plain JavaScript, for runtimes that can load no
* native hasher: the statically linked musl Bare cannot load `bare-crypto`,
* which in any case publishes no `linux-x64-musl` prebuild. Only 32-bit integer
* operations are used, so the result does not depend on the engine's
* floating-point library.
*
* bare/run.js uses it only as a fallback and prints which hasher ran. It is
* checked by the digests themselves: the stdlib simulation must still hash to
* EXPECTED_HASH.txt, and `node bare/run.js <sim> --js-sha256` must match the
* Web Crypto digest for every simulation.
*/

'use strict';

var K = new Uint32Array([
	0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
	0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
	0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
	0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
	0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
	0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
	0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
	0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function rotr( x, n ) {
	return ( x >>> n ) | ( x << ( 32 - n ) );
}

/**
* Returns the SHA-256 digest of a byte array.
*
* @param {Uint8Array} bytes - message
* @returns {Uint8Array} 32-byte digest
*/
function sha256( bytes ) {
	var H = new Uint32Array([ 0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19 ]);
	var n = bytes.length;
	var padded = new Uint8Array( ( ( n + 9 + 63 ) >> 6 ) << 6 );
	var view = new DataView( padded.buffer );
	var W = new Uint32Array( 64 );
	var out = new Uint8Array( 32 );
	var a, b, c, d, e, f, g, h, s0, s1, t1, t2, i, j;

	padded.set( bytes );
	padded[ n ] = 0x80;
	view.setUint32( padded.length - 8, Math.floor( n / 0x20000000 ), false );
	view.setUint32( padded.length - 4, ( n << 3 ) >>> 0, false );

	for ( i = 0; i < padded.length; i += 64 ) {
		for ( j = 0; j < 16; j++ ) {
			W[ j ] = view.getUint32( i + ( j * 4 ), false );
		}
		for ( j = 16; j < 64; j++ ) {
			s0 = rotr( W[ j-15 ], 7 ) ^ rotr( W[ j-15 ], 18 ) ^ ( W[ j-15 ] >>> 3 );
			s1 = rotr( W[ j-2 ], 17 ) ^ rotr( W[ j-2 ], 19 ) ^ ( W[ j-2 ] >>> 10 );
			W[ j ] = ( W[ j-16 ] + s0 + W[ j-7 ] + s1 ) >>> 0;
		}
		a = H[ 0 ]; b = H[ 1 ]; c = H[ 2 ]; d = H[ 3 ];
		e = H[ 4 ]; f = H[ 5 ]; g = H[ 6 ]; h = H[ 7 ];
		for ( j = 0; j < 64; j++ ) {
			s1 = rotr( e, 6 ) ^ rotr( e, 11 ) ^ rotr( e, 25 );
			t1 = ( h + s1 + ( ( e & f ) ^ ( ~e & g ) ) + K[ j ] + W[ j ] ) >>> 0;
			s0 = rotr( a, 2 ) ^ rotr( a, 13 ) ^ rotr( a, 22 );
			t2 = ( s0 + ( ( a & b ) ^ ( a & c ) ^ ( b & c ) ) ) >>> 0;
			h = g; g = f; f = e;
			e = ( d + t1 ) >>> 0;
			d = c; c = b; b = a;
			a = ( t1 + t2 ) >>> 0;
		}
		H[ 0 ] += a; H[ 1 ] += b; H[ 2 ] += c; H[ 3 ] += d;
		H[ 4 ] += e; H[ 5 ] += f; H[ 6 ] += g; H[ 7 ] += h;
	}
	for ( i = 0; i < 8; i++ ) {
		out[ i*4 ] = H[ i ] >>> 24;
		out[ (i*4) + 1 ] = ( H[ i ] >>> 16 ) & 0xFF;
		out[ (i*4) + 2 ] = ( H[ i ] >>> 8 ) & 0xFF;
		out[ (i*4) + 3 ] = H[ i ] & 0xFF;
	}
	return out;
}

module.exports = sha256;
