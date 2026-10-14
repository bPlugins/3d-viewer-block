import { __ } from '@wordpress/i18n';

export const loadingTypes = [
	{ label: __('Auto', '3d-viewer'), value: 'auto' },
	{ label: __('Lazy', '3d-viewer'), value: 'lazy' },
	{ label: __('Eager', '3d-viewer'), value: 'eager' }
];

export const controlsPositions = [
	{ label: __('Bottom right', '3d-viewer'), value: 'bottom-right' },
	{ label: __('Bottom left', '3d-viewer'), value: 'bottom-left' },
	{ label: __('Top right', '3d-viewer'), value: 'top-right' },
	{ label: __('Top left', '3d-viewer'), value: 'top-left' }
];

export const modelMimeTypes = ['model/gltf-binary'];
