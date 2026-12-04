const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');

const frontendStyle = path.resolve(__dirname, 'src/style.scss');

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return true;
});

// Fill in the block's text domain on translation calls that have none (shared ../bpl-tools code).
const textDomainPlugin = require.resolve('./bin/babel-plugin-text-domain.js');
const rules = defaultConfig.module.rules.map((rule) => {
	if (!Array.isArray(rule.use)) return rule;
	return {
		...rule,
		use: rule.use.map((use) => (use && typeof use === 'object' && /babel-loader/.test(use.loader || '')
			? { ...use, options: { ...use.options, plugins: [...(use.options?.plugins || []), [textDomainPlugin, { domain: '3d-viewer-block' }]] } }
			: use))
	};
});

module.exports = {
	...defaultConfig,
	module: { ...defaultConfig.module, rules },
	plugins: [
		...plugins,
		new ESLintPlugin(),
		// controls.json is the single source for the control buttons' icons, read by both the editor
		// bundle and render.php, so it has to travel into build/ next to render.php.
		new CopyWebpackPlugin({ patterns: [{ from: 'src/controls.json', to: 'controls.json' }] })
	],
	optimization: {
		...defaultConfig.optimization,
		splitChunks: {
			cacheGroups: {
				// wp-scripts extracts every import named style.scss into the front-end stylesheet,
				// which would pull bpl-tools' editor-only styles onto the front end too. Only this
				// plugin's own src/style.scss belongs in style-index.css.
				style: {
					...defaultConfig.optimization.splitChunks.cacheGroups.style,
					test: (module) => typeof module.nameForCondition === 'function' && module.nameForCondition() === frontendStyle
				},
				default: false
			}
		}
	}
};