import { __ } from '@wordpress/i18n';

export const loadingTypes = [
	{ label: __('Auto', '3d-viewer-block'), value: 'auto' },
	{ label: __('Lazy', '3d-viewer-block'), value: 'lazy' },
	{ label: __('Eager', '3d-viewer-block'), value: 'eager' }
];

export const controlsPositions = [
	{ label: __('Bottom right', '3d-viewer-block'), value: 'bottom-right' },
	{ label: __('Bottom left', '3d-viewer-block'), value: 'bottom-left' },
	{ label: __('Top right', '3d-viewer-block'), value: 'top-right' },
	{ label: __('Top left', '3d-viewer-block'), value: 'top-left' }
];

export const modelMimeTypes = ['model/gltf-binary'];

// Units for the size fields.
export const sizeUnits = [
	{ value: 'px', label: 'px', default: 0 },
	{ value: '%', label: '%', default: 0 },
	{ value: 'em', label: 'em', default: 0 }
];
