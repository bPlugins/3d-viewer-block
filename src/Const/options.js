import { __ } from '@wordpress/i18n';

const options = {
    sourceTypes: [
        { label: __('Upload', '3d-viewer-block'), value: 'upload' },
        { label: __('Link', '3d-viewer-block'), value: 'link' }
    ],

    loadingTypes: [
        { label: __('Auto', '3d-viewer-block'), value: 'auto' },
        { label: __('Lazy', '3d-viewer-block'), value: 'lazy' },
        { label: __('Eager', '3d-viewer-block'), value: 'eager' }
    ],

    pxUnit: { value: 'px', label: 'px', default: 0 },
    perUnit: { value: '%', label: '%', default: 0 },
    emUnit: { value: 'em', label: 'em', default: 0 },
    remUnit: { value: 'rem', label: 'rem', default: 0 },
    vwUnit: { value: 'vw', label: 'vw', default: 0 },
    vhUnit: { value: 'vh', label: 'vh', default: 0 }
}
export default options;