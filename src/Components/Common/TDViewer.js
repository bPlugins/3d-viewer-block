import { forwardRef } from 'react';
import { __ } from '@wordpress/i18n';

import { viewerVars, viewerClasses } from '../../utils/viewer';
import Controls from './Controls';

/**
 * Editor preview wrapper. Mirrors the markup of render.php. The <model-viewer> element itself is
 * created imperatively by Edit.js inside the ref'd slot, because the web component does not pick
 * up attribute changes reliably through React. bindViewer shows and hides the failure message.
 */
const TDViewer = ({ attributes }, ref) => {
	return <div className={viewerClasses(attributes)} style={viewerVars(attributes)}>
		<div className='tdvbViewerSlot' ref={ref} />

		<Controls attributes={attributes} />

		<p className='tdvbLoadError' role='alert' hidden>{__('The 3D model could not be loaded.', '3d-viewer-block')}</p>
	</div>;
};
export default forwardRef(TDViewer);
