module.exports = {
	settings: {
		react: {
			version: 'detect'
		}
	},
	env: {
		browser: true,
		commonjs: true,
		es6: true,
		node: true
	},
	extends: [
		'eslint:recommended',
		'plugin:react/recommended'
	],
	globals: {
		wp: 'readonly',
		jQuery: 'readonly',
		wpApiSettings: 'readonly',
		prefixpipecheck: 'readonly'
	},
	parserOptions: {
		ecmaFeatures: {
			jsx: true
		},
		ecmaVersion: 12,
		sourceType: 'module'
	},
	plugins: [
		'react'
	],
	rules: {
		'func-names': 'off',
		// The block builds on its own; shared controls are local copies in src/Components/Backend/Controls.
		'no-restricted-imports': ['error', { patterns: [{ group: ['**/bpl-tools/**'], message: 'Use the local copies in src/Components/Backend/Controls and src/utils.' }] }],
		'no-console': 'warn',
		'no-unused-vars': ['warn', { 'argsIgnorePattern': '^_' }],
		'react/jsx-filename-extension': [
			1, { 'extensions': ['.js', '.jsx'] }
		],
		'react/prop-types': 'off',
		'react/react-in-jsx-scope': 'off',
		'react/display-name': 'off',
		'no-process-exit': 'off',
		'no-unsafe-optional-chaining': 'off',
		'object-shorthand': 'warn',
		'class-methods-use-this': 'off',
	}
}