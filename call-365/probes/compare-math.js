/**
* @license Apache-2.0
*
* Compares dump-math-stdout.js outputs, and stdlib's sin, cos and exp on the
* same inputs, bit for bit.
*
*   node probes/compare-math.js <label>=<file> [<label>=<file> ...]
*
* For each pair of labels (stdlib included): how many of the one million
* results differ per function, and the first differing sin/cos call as a
* simulation tick. For each pair of runtime pairs: whether their sets of
* disagreeing sin inputs are the same, and how far they overlap.
*/

'use strict';

var fs = require( 'fs' );
var mt19937Factory = require( '../demo/node_modules/@stdlib/random-base-mt19937' ).factory;
var sin = require( '../demo/node_modules/@stdlib/math-base-special-sin' );
var cos = require( '../demo/node_modules/@stdlib/math-base-special-cos' );
var exp = require( '../demo/node_modules/@stdlib/math-base-special-exp' );

var N = 100;
var TOTAL = 10000 * N;
var FN = [ 'sin', 'cos', 'exp' ];
var F64 = new Float64Array( 1 );
var U32 = new Uint32Array( F64.buffer );

function pad( w ) {
	var s = ( w >>> 0 ).toString( 16 );
	while ( s.length < 8 ) {
		s = '0' + s;
	}
	return s;
}
function bits( x ) {
	F64[ 0 ] = x;
	return pad( U32[ 1 ] ) + pad( U32[ 0 ] );
}

// stdlib's results on the same inputs:
var cols = { 'stdlib': [ [], [], [] ] };
var order = [ 'stdlib' ];
var rand = mt19937Factory({ 'seed': 1234 });
var i;
var a;
for ( i = 0; i < 4 * N; i++ ) {
	rand.normalized();
}
for ( i = 0; i < TOTAL; i++ ) {
	a = rand.normalized() * 2.0 * Math.PI;
	cols.stdlib[ 0 ].push( bits( sin( a ) ) );
	cols.stdlib[ 1 ].push( bits( cos( a ) ) );
	cols.stdlib[ 2 ].push( bits( exp( ( ( a / Math.PI ) - 1.0 ) * 20.0 ) ) );
}

process.argv.slice( 2 ).forEach( function load( arg ) {
	var label = arg.split( '=' )[ 0 ];
	var text = fs.readFileSync( arg.slice( label.length + 1 ), 'utf8' ).split( '\n' );
	var c = [ [], [], [] ];
	console.log( '%s: %s', label, text[ 0 ] );
	text.slice( 1 ).forEach( function each( l ) {
		var p;
		if ( l.length ) {
			p = l.split( ' ' );
			c[ 0 ].push( p[ 0 ] );
			c[ 1 ].push( p[ 1 ] );
			c[ 2 ].push( p[ 2 ] );
		}
	});
	if ( c[ 0 ].length !== TOTAL ) {
		throw new Error( label + ': expected ' + TOTAL + ' lines, got ' + c[ 0 ].length );
	}
	cols[ label ] = c;
	order.push( label );
});

var diffSets = {};
console.log( '\npair: differing results out of %d (sin, cos, exp); first differing sin/cos call', TOTAL );
order.forEach( function outer( x, xi ) {
	order.slice( xi + 1 ).forEach( function inner( y ) {
		var counts = [ 0, 0, 0 ];
		var first = -1;
		var set = [];
		var f;
		for ( f = 0; f < 3; f++ ) {
			for ( i = 0; i < TOTAL; i++ ) {
				if ( cols[ x ][ f ][ i ] !== cols[ y ][ f ][ i ] ) {
					counts[ f ] += 1;
					if ( f === 0 ) {
						set.push( i );
					}
					if ( f < 2 && ( first < 0 || i < first ) ) {
						first = i;
					}
				}
			}
		}
		diffSets[ x + ' vs ' + y ] = set;
		console.log( '  %s vs %s: %s; first %s', x, y, counts.join( ', ' ),
			( first < 0 ) ? 'none' : 'call ' + first + ' (tick ' + Math.floor( first / N ) + ', particle ' + ( first % N ) + ')' );
	});
});

console.log( '\nsets of inputs on which sin differs, compared between pairs:' );
var keys = Object.keys( diffSets );
keys.forEach( function outer( p, pi ) {
	keys.slice( pi + 1 ).forEach( function inner( q ) {
		var A = diffSets[ p ];
		var B = new Set( diffSets[ q ] );
		var both = A.filter( function f( k ) {
			return B.has( k );
		}).length;
		if ( A.length && B.size ) {
			console.log( '  [%s] (%d) and [%s] (%d): %d in common%s', p, A.length, q, B.size, both,
				( both === A.length && both === B.size ) ? ', identical sets' : '' );
		}
	});
});
