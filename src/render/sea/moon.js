/**
 * @file The moon that is painted behind a board, as GLSL. The backdrop draws it,
 * and the far bottom draws it again over itself, so that nothing far off covers
 * the thing that is tapped. `uMoon`: its middle and radius on the plane of the board.
 */

export const MOON_GLSL = /* glsl */`
	uniform vec3 uMoon;
	uniform float uMoonShows;

	float disc( vec2 p, vec2 c, float r ) { return 1.0 - smoothstep( r - 0.015, r + 0.015, length( p - c ) ); }

	// The colour of the moon at p, and how much of p it covers.
	vec4 moonAt( vec2 p ) {
		// its face, in shares of its radius
		vec2 m = ( p - uMoon.xy ) / max( uMoon.z, 0.001 );
		float craters = max( max( disc( m, vec2( 0.28, 0.25 ), 0.18 ), disc( m, vec2( -0.32, -0.05 ), 0.22 ) ), disc( m, vec2( 0.15, -0.4 ), 0.12 ) );
		return vec4( mix( vec3( 1.0, 0.98, 0.87 ), vec3( 0.86, 0.76, 0.55 ), craters ), disc( p, uMoon.xy, uMoon.z ) * uMoonShows );
	}
`;
