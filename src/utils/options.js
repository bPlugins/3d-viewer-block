import { __ } from '@wordpress/i18n';

export const sourceTypes = [
	{ label: __('Upload', '3d-viewer'), value: 'upload' },
	{ label: __('Link', '3d-viewer'), value: 'link' }
];

export const loadingTypes = [
	{ label: __('Auto', '3d-viewer'), value: 'auto' },
	{ label: __('Lazy', '3d-viewer'), value: 'lazy' },
	{ label: __('Eager', '3d-viewer'), value: 'eager' }
];