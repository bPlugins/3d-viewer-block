import { __ } from '@wordpress/i18n';
import { InspectorControls, BlockControls, AlignmentToolbar } from '@wordpress/block-editor';
import { PanelBody, PanelRow, ToggleControl, SelectControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import Label from '../../../../../bpl-tools/Components/Label/Label';
import HelpPanel from '../../../../../bpl-tools/Components/HelpPanel/HelpPanel';
import { InlineDetailMediaUpload, MediaEditControl } from '../../../../../bpl-tools/Components/MediaControl/MediaControl';
import Notice from '../../../../../bpl-tools/Components/Notice';
import { pxUnit, perUnit, emUnit } from '../../../../../bpl-tools/utils/options';

import { loadingTypes } from '../../../utils/options';

const Settings = ({ attributes, setAttributes }) => {
	const { alignment, model, width, height, isTouchMove, isZoom, loadingType } = attributes;

	const onModelSelect = ({ id, url, title }) => setAttributes({ model: { ...model, id, url, title } });

	return <>
		<InspectorControls>
			<HelpPanel slug='3d-viewer-block' docsLink='https://bblockswp.com/docs/3d-viewer-block' />


			<PanelBody className='bPlPanelBody' title={__('3D Model Settings', '3d-viewer')}>
				<Label className=''>{__('Model Source (.glb or .gltf)', '3d-viewer')}</Label>
				<InlineDetailMediaUpload types={['model/gltf-binary']} value={model} onChange={val => setAttributes({ model: val })} placeholder={__('Enter Model URL', '3d-viewer')} />

				<Notice className='mt10' status='warning' isDismissible={false}>{__('File upload issue? Please refresh this page once, if you just install the plugin from Gutenberg editor.')}</Notice>

				<UnitControl className='mt20' label={__('Width:', '3d-viewer')} labelPosition='left' value={width} onChange={val => setAttributes({ width: val })} units={[pxUnit(), perUnit(), emUnit()]} />
				<Notice>{__('Keep width 0, to auto width.', '3d-viewer')}</Notice>

				<UnitControl className='mt20' label={__('Height:', '3d-viewer')} labelPosition='left' value={height} onChange={val => setAttributes({ height: val })} units={[pxUnit(), perUnit(), emUnit()]} />
				<Notice>{__('Keep height 0, to 350px height.', '3d-viewer')}</Notice>

				<ToggleControl className='mt20' label={__('Controls via mouse/touch', '3d-viewer')} checked={isTouchMove} onChange={val => setAttributes({ isTouchMove: val })} />

				{isTouchMove && <>
					<ToggleControl className='mt20' label={__('Zoom', '3d-viewer')} checked={isZoom} onChange={val => setAttributes({ isZoom: val })} />
					<small>{__(`Enable 'Controls via mouse/touch' to work Zoom!`, '3d-viewer')}</small>
				</>}

				<PanelRow className='mt20'>
					<Label className=''>{__('Loading Type:', '3d-viewer')}</Label>
					<SelectControl value={loadingType} onChange={val => setAttributes({ loadingType: val })} options={loadingTypes} />
				</PanelRow>
			</PanelBody>
		</InspectorControls>


		<BlockControls>
			<MediaEditControl label={__('Edit 3D Model:', '3d-viewer')} icon='edit' types={['model/gltf-binary']} value={model} onChange={onModelSelect} />

			<AlignmentToolbar value={alignment} onChange={val => setAttributes({ alignment: val })} describedBy={__('3D Model Alignment')} alignmentControls={[
				{ title: __('3D Model in left', '3d-viewer'), align: 'left', icon: 'align-left' },
				{ title: __('3D Model in center', '3d-viewer'), align: 'center', icon: 'align-center' },
				{ title: __('3D Model in right', '3d-viewer'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;