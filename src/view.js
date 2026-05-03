import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import TDViewer from './Components/Common/TDViewer';

document.addEventListener('DOMContentLoaded', () => {
	const tDViewerEls = document.querySelectorAll('.wp-block-tdvb-td-viewer');
	tDViewerEls.forEach(tdViewerEl => {
		const attributes = JSON.parse(tdViewerEl.dataset.attributes);

		createRoot(tdViewerEl).render(<>
			<Style attributes={attributes} id={tdViewerEl.id} />

			<RenderTDViewer attributes={attributes} />
		</>);

		tdViewerEl?.removeAttribute('data-attributes');
	});
});

const RenderTDViewer = ({ attributes }) => {
	const { isTouchMove, isZoom } = attributes;

	const tdvb3DViewerBlock = useRef(null);

	const toggleAttr = (selector, condition, attribute, value) => {
		condition && selector?.setAttribute(attribute, value);
		!condition && selector?.removeAttribute(attribute, value);
	}

	useEffect(() => {
		const model = document.querySelector(`.${tdvb3DViewerBlock.current.classList[0]} model-viewer`);
		toggleAttr(model, isTouchMove, 'camera-controls', '');
		toggleAttr(model, !isZoom, 'disable-zoom', '');
	}, [tdvb3DViewerBlock.current])

	return <TDViewer attributes={attributes} ref={tdvb3DViewerBlock} />
}