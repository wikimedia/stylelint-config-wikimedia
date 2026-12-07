import stylelint from 'stylelint';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire( import.meta.url );
const configs = require( '../package.json' ).files;

QUnit.module( 'package.json', () => {
	QUnit.test( 'All files are included', ( assert ) => {
		const excludeList = [
			'.eslintrc.json',
			'package.json',
			'package-lock.json'
		];

		fs.readdirSync( path.resolve( import.meta.dirname, '../' ) ).forEach( ( file ) => {
			const ext = path.extname( file );
			if (
				( ext === '.js' || ext === '.json' ) &&
				!excludeList.includes( file )
			) {
				assert.true( configs.includes( file ), `'${ file }' found in package.json's 'files' list` );
			}
		} );
	} );
} );

// The @stylistic/less/* rules copy the @stylistic/* settings, so they share their coverage.
function toCoreStylisticName( rule ) {
	return rule.replace( /^@stylistic\/less\//, '@stylistic/' );
}

[ 'default', 'mediawiki', 'basic', 'modern' ].forEach( ( configName ) => {
	QUnit.module( `${ configName } config`, () => {
		const fixturesDir = path.resolve( import.meta.dirname, `fixtures/${ configName }` );
		// eslint-disable-next-line security/detect-non-literal-fs-filename
		const fixturesFiles = fs.readdirSync( fixturesDir )
			.map( ( file ) => path.resolve( fixturesDir, file ) );

		const invalidFixturesFiles = fixturesFiles.filter( ( file ) => file.includes( '/invalid' ) );
		const validFixturesFiles = fixturesFiles.filter( ( file ) => file.includes( '/valid' ) );
		const tested = {};

		[ '.css', '.less', '.vue' ].forEach( ( ext ) => {
			const invalidFixturesFiltered = invalidFixturesFiles
				.filter( ( file ) => path.extname( file ) === ext );
			const validFixturesFiltered = validFixturesFiles
				.filter( ( file ) => path.extname( file ) === ext );

			if ( !invalidFixturesFiltered.length && !validFixturesFiltered.length ) {
				return;
			}

			const invalidFixtures = invalidFixturesFiltered.map(
				// eslint-disable-next-line security/detect-non-literal-fs-filename
				( file ) => fs.readFileSync( file ).toString()
			).join( '' );
			const validFixtures = validFixturesFiltered.map(
				// eslint-disable-next-line security/detect-non-literal-fs-filename
				( file ) => fs.readFileSync( file ).toString()
			).join( '' );

			QUnit.test( `Valid ${ ext } fixtures contain no disables`, ( assert ) => {
				assert.false( validFixtures.includes( 'stylelint-disable' ), `No disables found in valid ${ ext } fixtures` );
			} );

			// Only the default fixtures load the @stylistic rules.
			QUnit[ configName === 'default' ? 'test' : 'skip' ]( `Less stylistic rules match the CSS ones in ${ ext }`, async ( assert ) => {
				const cssRules = ( await stylelint.resolveConfig( fixturesDir + '/invalid.css' ) ).rules;
				const rules = ( await stylelint.resolveConfig( fixturesDir + '/invalid' + ext ) ).rules;
				Object.keys( cssRules )
					.filter( ( rule ) => rule.startsWith( '@stylistic/' ) )
					.forEach( ( rule ) => {
						const lessRule = rule.replace( '@stylistic/', '@stylistic/less/' );
						const expected = ext === '.css' ? undefined : cssRules[ rule ];
						assert.deepEqual( rules[ lessRule ], expected, `'${ lessRule }' in ${ ext }` );
					} );
			} );

			QUnit.test( `Rules are covered in ${ ext }`, ( assert ) => {
				const done = assert.async();

				stylelint.resolveConfig( fixturesDir + '/invalid' + ext ).then( ( config ) => {

					const rules = config.rules;

					function isEnabled( rule ) {
						return rules[ rule ] !== null;
					}

					Object.keys( rules ).forEach( ( rule ) => {
						const coveredName = toCoreStylisticName( rule );
						const ruleValueIndex = coveredName + JSON.stringify( rules[ rule ] );
						// Disabled rules are covered later
						if ( isEnabled( rule ) && !tested[ ruleValueIndex ] ) {
							// eslint-disable-next-line security/detect-non-literal-regexp
							const disableRulePattern = new RegExp( `(/[/*]|<!--|#) (skip-)?stylelint-disable((-next)?-line)? ([a-z-/@]+, ?)*?${ coveredName }($|[^a-z-/])` );
							assert.true( disableRulePattern.test( invalidFixtures ), `Rule '${ rule }' is covered in invalid fixture` );
							tested[ ruleValueIndex ] = true;
						}
					} );

					Object.keys( rules ).forEach( ( rule ) => {
						// eslint-disable-next-line security/detect-non-literal-regexp
						const enableRulePattern = new RegExp( `Off: ${ toCoreStylisticName( rule ) }($|[^a-z-])` );
						if ( !isEnabled( rule ) ) {
							assert.true( enableRulePattern.test( validFixtures ), `Rule '${ rule }' is covered as "off" in valid fixture` );
						} else {
							assert.true( !enableRulePattern.test( validFixtures ), `Rule '${ rule }' is not covered as "off" in valid fixture` );
						}
					} );

					done();
				} );
			} );
		} );
	} );
} );
