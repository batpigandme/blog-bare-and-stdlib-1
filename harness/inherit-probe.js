// inherit-probe.js -- can bare-events be inherited, and by which idiom?
//
// Finding 4.18: the harness fails on Bare at EventEmitter.call( this ). This
// separates the two idioms: an ES class subclass (class/extends/super) and the
// pre-ES2015 borrowed constructor (Fn.call( this ) plus Object.create, which is
// what @stdlib/bench/harness does: runner/index.js lines 51 and 124 at 48e4ff7a).
// Run under Bare and under Node; both load the same bare-events package.

var EE = require( 'bare-events' );

function tryit( label, fn ) {
	var r;
	try {
		r = fn();
		console.log( label + ': ok' + ( ( r ) ? ' (' + r + ')' : '' ) );
	} catch ( e ) {
		console.log( label + ': ' + e.constructor.name + ': ' + e.message );
	}
}

tryit( 'class Foo extends EE, super()', function () {
	class Foo extends EE {
		constructor() {
			super();
		}
	}
	var f = new Foo();
	var got = 0;
	f.on( 'x', function () { got += 1; } );
	f.emit( 'x' );
	return 'listener fired ' + got + 'x, instanceof ' + ( f instanceof EE );
});

tryit( 'function Foo() { EE.call( this ); } + Object.create', function () {
	function Foo() {
		EE.call( this );
	}
	Foo.prototype = Object.create( EE.prototype );
	Foo.prototype.constructor = Foo;
	new Foo();
});

tryit( 'function Foo() { return Reflect.construct( EE, [], Foo ); } + Object.create', function () {
	function Foo() {
		return Reflect.construct( EE, [], Foo );
	}
	Foo.prototype = Object.create( EE.prototype );
	Foo.prototype.constructor = Foo;
	var f = new Foo();
	var got = 0;
	f.on( 'x', function () { got += 1; } );
	f.emit( 'x' );
	return 'listener fired ' + got + 'x';
});
