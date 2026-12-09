'use strict';

function deepCopy( obj ) {
	// Use structuredClone in the future.
	return JSON.parse( JSON.stringify( obj ) );
}

function getBasicOverrides() {
	const overrides = deepCopy( require( '../index' ).overrides );
	// The support-* rule configs do not load the @stylistic plugin.
	overrides.forEach( ( override ) => {
		Object.keys( override.rules || {} )
			.filter( ( rule ) => rule.startsWith( '@stylistic/' ) )
			.forEach( ( rule ) => delete override.rules[ rule ] );
	} );
	return overrides;
}

/**
 * Deep-extend any overrides which use postcss-less to ignore
 * 'css-nesting' in stylelint-no-unsupported-browser-features
 *
 * @param {Object} overrides
 * @param {Object} noUnsupportedBrowserFeatures
 */
function extendNoUnsupportedBrowserFeaturesLess( overrides, noUnsupportedBrowserFeatures ) {
	const noUnsupportedBrowserFeaturesLess = deepCopy( noUnsupportedBrowserFeatures );
	noUnsupportedBrowserFeaturesLess[ 1 ].ignore =
		noUnsupportedBrowserFeaturesLess[ 1 ].ignore || [];
	noUnsupportedBrowserFeaturesLess[ 1 ].ignore.push( 'css-nesting' );

	overrides.forEach( ( override ) => {
		if ( override.customSyntax === 'postcss-less' ) {
			override.plugins = override.plugins || [];
			override.plugins.push( 'stylelint-no-unsupported-browser-features' );
			override.rules = override.rules || {};
			Object.assign(
				override.rules,
				{
					'plugin/no-unsupported-browser-features': noUnsupportedBrowserFeaturesLess
				}
			);
		}
	} );
}

module.exports = {
	extendNoUnsupportedBrowserFeaturesLess,
	getBasicOverrides
};
