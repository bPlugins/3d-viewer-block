import { useEffect, useRef } from 'react';
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';

import { tabController } from '../../../../bpl-tools/utils/functions';
import useIframeAssetSync from '../../../../bpl-tools/hooks/useIframeAssetSync';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import TDViewer from '../Common/TDViewer';

const Edit = props => {
	const { attributes, setAttributes, isSelected } = props;
	const { sourceType, model, modelLink, isTouchMove, isZoom, loadingType } = attributes;

	useIframeAssetSync(['tdvb-td-viewer-editor-style-css']);

	useEffect(() => tabController(), [isSelected]);

	const tdvb3DViewerBlock = useRef(null);

	const toggleAttr = (selector, condition, attribute, value) => {
		condition && selector?.setAttribute(attribute, value);
		!condition && selector?.removeAttribute(attribute, value);
	}

	const url = 'upload' === sourceType ? model?.url : modelLink;

	const blockProps = useBlockProps(url ? {} : { style: { height: '350px' } });

	useEffect(() => {
		if (!tdvb3DViewerBlock.current) return;

		tdvb3DViewerBlock.current.innerHTML = '';

		const reInitModel = document.createElement('model-viewer');
		toggleAttr(reInitModel, true, 'class', 'tdvbModel');
		toggleAttr(reInitModel, true, 'src', 'upload' === sourceType ? model?.url : modelLink);
		toggleAttr(reInitModel, true, 'alt', 'upload' === sourceType ? model?.title : '');
		toggleAttr(reInitModel, isTouchMove, 'camera-controls', '');
		toggleAttr(reInitModel, !isZoom, 'disable-zoom', '');
		toggleAttr(reInitModel, true, 'loading', loadingType);
		toggleAttr(reInitModel, true, 'auto-rotate', '');

		const handleMouseEnter = () => {
			if (isTouchMove) {
				toggleAttr(reInitModel, true, 'camera-controls', '');
			}
		};

		const handleMouseLeave = () => {
			if (isTouchMove) {
				toggleAttr(reInitModel, false, 'camera-controls', '');
			}
		};

		reInitModel.addEventListener('mouseenter', handleMouseEnter);
		reInitModel.addEventListener('mouseleave', handleMouseLeave);

		tdvb3DViewerBlock.current.appendChild(reInitModel);

		return () => {
			reInitModel.removeEventListener('mouseenter', handleMouseEnter);
			reInitModel.removeEventListener('mouseleave', handleMouseLeave);
		};
	}, [sourceType, model, modelLink, isTouchMove, isZoom, loadingType]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...blockProps}>
			<Style attributes={attributes} id={blockProps.id} />

			{url ?
				<TDViewer attributes={attributes} ref={tdvb3DViewerBlock} /> :
				<p className='noModel'>{__('Please, upload Model or enter Model Link first!', '3d-viewer')}</p>
			}
		</div >
	</>;
};
export default Edit;