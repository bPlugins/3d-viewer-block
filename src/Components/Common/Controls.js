import { __ } from '@wordpress/i18n';

import controls from '../../controls.json';
import { controlsClasses } from '../../utils/viewer';

const labels = {
	zoomIn: __('Zoom in', '3d-viewer-block'),
	zoomOut: __('Zoom out', '3d-viewer-block'),
	screenshot: __('Take screenshot', '3d-viewer-block'),
	download: __('Download 3D model', '3d-viewer-block'),
	fullscreen: __('Fullscreen', '3d-viewer-block')
};

/**
 * Control buttons preview for the editor. Same markup as render.php, same icons from controls.json.
 * Behaviour is attached by bindViewer() from utils/viewer.js, exactly as on the front end.
 * A control with an `iconActive` is a toggle, so it carries aria-pressed.
 */
const Controls = ({ attributes }) => {
	const active = controls.filter(control => attributes[control.attribute]);
	if (!active.length) return null;

	return <div className={controlsClasses(attributes)} role='group' aria-label={__('3D viewer controls', '3d-viewer-block')}>
		{active.map(({ key, icon, iconActive }) => <button key={key} type='button' className='tdvbControls__btn' data-tdvb-action={key} aria-label={labels[key]} title={labels[key]} aria-pressed={iconActive ? 'false' : undefined}>
			<span className='tdvbIcon' dangerouslySetInnerHTML={{ __html: icon }} />
			{iconActive && <span className='tdvbIconActive' dangerouslySetInnerHTML={{ __html: iconActive }} />}
		</button>)}
	</div>;
};
export default Controls;
