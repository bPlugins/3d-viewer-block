import { useEffect, useRef } from 'react';
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';

import { tabController, useIframeAssetSync } from '../../utils/editor';

import Settings from './Settings/Settings';
import Placeholder from './Placeholder';
import TDViewer from '../Common/TDViewer';
import { modelViewerAttributes, bindViewer } from '../../utils/viewer';

const Edit = props => {
	const { attributes, setAttributes, isSelected } = props;
	const { sourceType, model, modelLink, poster, isTouchMove, isZoom, loadingType, autoRotate, exposure, shadowIntensity, loadingPercentage, alignment } = attributes;

	useIframeAssetSync(['tdvb-td-viewer-editor-style-css', 'tdvb-td-viewer-style-css']);

	useEffect(() => tabController(), [isSelected]);

	const slot = useRef(null);

	const url = 'upload' === sourceType ? model?.url : modelLink;

	const blockProps = useBlockProps({ style: { textAlign: alignment || 'center' } });

	// Recreate the element whenever a viewer attribute changes: the web component does not
	// reliably re-read attributes React updates in place.
	useEffect(() => {
		const container = slot.current;
		if (!container) return;

		container.replaceChildren();

		const viewer = document.createElement('model-viewer');
		Object.entries(modelViewerAttributes(attributes, __('3D model', '3d-viewer-block'))).forEach(([name, value]) => {
			if (value !== null && value !== undefined) viewer.setAttribute(name, value);
		});

		// Same markup as render.php.
		if (loadingPercentage) {
			const progress = document.createElement('div');
			progress.className = 'tdvbProgress';
			progress.slot = 'progress-bar';
			progress.setAttribute('role', 'progressbar');
			progress.setAttribute('aria-label', __('Loading 3D model', '3d-viewer-block'));
			progress.setAttribute('aria-valuemin', '0');
			progress.setAttribute('aria-valuemax', '100');
			progress.setAttribute('aria-valuenow', '0');
			const pct = document.createElement('span');
			pct.className = 'tdvbProgress__pct';
			pct.setAttribute('aria-hidden', 'true');
			pct.textContent = '0%';
			progress.appendChild(pct);
			viewer.appendChild(progress);
		}

		// Editor only: camera controls follow the pointer so the canvas can still scroll.
		const enter = () => isTouchMove && viewer.setAttribute('camera-controls', '');
		const leave = () => isTouchMove && viewer.removeAttribute('camera-controls');
		viewer.addEventListener('mouseenter', enter);
		viewer.addEventListener('mouseleave', leave);

		container.appendChild(viewer);
		const unbind = bindViewer(container.closest('.tdvb3DViewerBlock'));

		return () => {
			unbind();
			viewer.removeEventListener('mouseenter', enter);
			viewer.removeEventListener('mouseleave', leave);
		};
	}, [url, sourceType, model, modelLink, poster, isTouchMove, isZoom, loadingType, autoRotate, exposure, shadowIntensity, loadingPercentage]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...blockProps}>
			{url ?
				<TDViewer attributes={attributes} ref={slot} /> :
				<Placeholder onSelect={val => setAttributes({ model: { ...model, ...val }, sourceType: 'upload' })} />
			}
		</div>
	</>;
};
export default Edit;
