import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { InspectorControls, BlockControls, AlignmentToolbar } from '@wordpress/block-editor';
import { Button, PanelBody, PanelRow, ToggleControl, SelectControl, RangeControl, TabPanel, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import Label from '../../../../../bpl-tools/Components/Label/Label';
import HelpPanel from '../../../../../bpl-tools/Components/HelpPanel/HelpPanel';
import { InlineDetailMediaUpload, MediaEditControl } from '../../../../../bpl-tools/Components/MediaControl/MediaControl';
import Notice from '../../../../../bpl-tools/Components/Notice';
import { ColorControl } from '../../../../../bpl-tools/Components/ColorControl/ColorControl';
import Device from '../../../../../bpl-tools/Components/Device/Device';
import { pxUnit, perUnit, emUnit } from '../../../../../bpl-tools/utils/options';

import { loadingTypes, modelMimeTypes, controlsPositions } from '../../../utils/options';
import { panelIcons } from '../../../utils/icons';

// ColorControl only offers a reset when a default color exists; these colors default to "none",
// so a Clear link takes that role.
const ColorField = ({ label, value, onChange }) => <div className='tdvbColorField'>
	<ColorControl label={label} value={value} onChange={onChange} />
	{value && <Button className='tdvbColorField__clear' variant='link' onClick={() => onChange('')}>{__('Clear', '3d-viewer-block')}</Button>}
</div>;

const PanelTitle = ({ icon, children }) => <span className='tdvbPanelTitle'>{panelIcons[icon]}{children}</span>;

const units = [pxUnit(), perUnit(), emUnit()];

// Per-device attribute names. Desktop keeps the original width/height attributes.
const sizeAttr = (device, dimension) => 'desktop' === device ? dimension : dimension + device.charAt(0).toUpperCase() + device.slice(1);

const Settings = ({ attributes, setAttributes }) => {
	const { alignment, model, poster, isTouchMove, isZoom, loadingType, autoRotate, exposure, shadowIntensity, bgColor, fullscreenBtn, zoomBtns, screenshotBtn, downloadBtn, controlsPosition, progressBar, progressBarColor, loadingPercentage } = attributes;

	// The Widgets screen and the Customizer have no core/editor store, so there is no device switcher there.
	const { device, canSwitchDevice } = useSelect(select => {
		const getDeviceType = select('core/editor')?.getDeviceType;
		return { device: getDeviceType?.()?.toLowerCase() || 'desktop', canSwitchDevice: !!getDeviceType };
	}, []);
	const widthAttr = sizeAttr(device, 'width');
	const heightAttr = sizeAttr(device, 'height');

	// The viewer reads model.url only when sourceType is 'upload'; blocks saved by 1.0.x may still carry 'link'.
	const onModelSelect = ({ id, url, title }) => setAttributes({ model: { ...model, id, url, title }, sourceType: 'upload' });

	return <>
		<InspectorControls>
			<HelpPanel slug='3d-viewer-block' docsLink='https://bblockswp.com/docs/3d-viewer-block' />

			<TabPanel className='tdvbTabPanel' activeClass='active' tabs={[
				{ name: 'settings', title: __('Settings', '3d-viewer-block') },
				{ name: 'style', title: __('Style', '3d-viewer-block') }
			]}>
				{tab => 'settings' === tab.name ? <>
					<PanelBody className='bPlPanelBody' title={<PanelTitle icon='model'>{__('3D Model', '3d-viewer-block')}</PanelTitle>}>
						<Label className=''>{__('Model Source (.glb or .gltf)', '3d-viewer-block')}</Label>
						<InlineDetailMediaUpload className='tdvbMediaUpload' types={modelMimeTypes} value={model} onChange={val => setAttributes({ model: val, sourceType: 'upload' })} placeholder={__('Enter Model URL', '3d-viewer-block')} />
						<Notice className='mt10' status='warning' isDismissible={false}>{__('File upload issue? Please refresh this page once, if you just install the plugin from Gutenberg editor.', '3d-viewer-block')}</Notice>

						<InlineDetailMediaUpload className='tdvbMediaUpload mt20' label={__('Poster Image', '3d-viewer-block')} types={['image']} value={poster} onChange={val => setAttributes({ poster: { id: val.id, url: val.url } })} placeholder={__('Enter Image URL', '3d-viewer-block')} />
						<Notice>{__('Shown while the model loads.', '3d-viewer-block')}</Notice>

						<PanelRow className='mt20'>
							<Label className=''>{__('Loading Type:', '3d-viewer-block')}</Label>
							<SelectControl value={loadingType} onChange={val => setAttributes({ loadingType: val })} options={loadingTypes} />
						</PanelRow>
					</PanelBody>

					<PanelBody className='bPlPanelBody' title={<PanelTitle icon='interaction'>{__('Interaction', '3d-viewer-block')}</PanelTitle>} initialOpen={false}>
						<ToggleControl label={__('Auto-rotate', '3d-viewer-block')} checked={autoRotate} onChange={val => setAttributes({ autoRotate: val })} />
						<ToggleControl label={__('Controls via mouse/touch', '3d-viewer-block')} checked={isTouchMove} onChange={val => setAttributes({ isTouchMove: val })} />
						{isTouchMove && <ToggleControl label={__('Zoom', '3d-viewer-block')} checked={isZoom} onChange={val => setAttributes({ isZoom: val })} />}
					</PanelBody>

					<PanelBody className='bPlPanelBody' title={<PanelTitle icon='controls'>{__('Controls', '3d-viewer-block')}</PanelTitle>} initialOpen={false}>
						<ToggleControl label={__('Fullscreen', '3d-viewer-block')} checked={fullscreenBtn} onChange={val => setAttributes({ fullscreenBtn: val })} />
						<ToggleControl label={__('Zoom in / out', '3d-viewer-block')} checked={zoomBtns} onChange={val => setAttributes({ zoomBtns: val })} />
						<ToggleControl label={__('Screenshot', '3d-viewer-block')} checked={screenshotBtn} onChange={val => setAttributes({ screenshotBtn: val })} />
						<ToggleControl label={__('Download 3D file', '3d-viewer-block')} checked={downloadBtn} onChange={val => setAttributes({ downloadBtn: val })} />
						{(fullscreenBtn || zoomBtns || screenshotBtn || downloadBtn) && <PanelRow className='mt20'>
							<Label className=''>{__('Position:', '3d-viewer-block')}</Label>
							<SelectControl value={controlsPosition} onChange={val => setAttributes({ controlsPosition: val })} options={controlsPositions} />
						</PanelRow>}
					</PanelBody>

					<PanelBody className='bPlPanelBody' title={<PanelTitle icon='loading'>{__('Loading', '3d-viewer-block')}</PanelTitle>} initialOpen={false}>
						<ToggleControl label={__('Show progress bar', '3d-viewer-block')} checked={progressBar} onChange={val => setAttributes({ progressBar: val })} />
						<ToggleControl label={__('Show loading percentage', '3d-viewer-block')} checked={loadingPercentage} onChange={val => setAttributes({ loadingPercentage: val })} />
						{loadingPercentage && <Notice>{__('Replaces the progress bar with a percentage overlay.', '3d-viewer-block')}</Notice>}
					</PanelBody>
				</> : <>
					<PanelBody className='bPlPanelBody' title={<PanelTitle icon='size'>{__('Size', '3d-viewer-block')}</PanelTitle>}>
						{canSwitchDevice && <PanelRow>
							<Label className=''>{__('Device', '3d-viewer-block')}</Label>
							<Device />
						</PanelRow>}

						<UnitControl key={widthAttr} className='mt20' label={__('Width:', '3d-viewer-block')} labelPosition='left' value={attributes[widthAttr]} onChange={val => setAttributes({ [widthAttr]: val })} units={units} />
						<UnitControl key={heightAttr} className='mt20' label={__('Height:', '3d-viewer-block')} labelPosition='left' value={attributes[heightAttr]} onChange={val => setAttributes({ [heightAttr]: val })} units={units} />
						<Notice className='mt10'>{'desktop' === device ?
							__('Width 0 means full width. Height 0 means 350px.', '3d-viewer-block') :
							__('Leave empty or 0 to inherit the larger device size.', '3d-viewer-block')}
						</Notice>
					</PanelBody>

					<PanelBody className='bPlPanelBody' title={<PanelTitle icon='appearance'>{__('Appearance', '3d-viewer-block')}</PanelTitle>} initialOpen={false}>
						<ColorField label={__('Background Color:', '3d-viewer-block')} value={bgColor} onChange={val => setAttributes({ bgColor: val })} />
						<RangeControl className='mt20' label={__('Exposure', '3d-viewer-block')} value={exposure} onChange={val => setAttributes({ exposure: val })} min={0.1} max={5} step={0.1} />
						<RangeControl label={__('Shadow Intensity', '3d-viewer-block')} value={shadowIntensity} onChange={val => setAttributes({ shadowIntensity: val })} min={0} max={3} step={0.1} />
						{progressBar && !loadingPercentage && <ColorField label={__('Progress Bar Color:', '3d-viewer-block')} value={progressBarColor} onChange={val => setAttributes({ progressBarColor: val })} />}
					</PanelBody>
				</>}
			</TabPanel>
		</InspectorControls>

		<BlockControls>
			<MediaEditControl label={__('Edit 3D Model:', '3d-viewer-block')} icon='edit' types={modelMimeTypes} value={model} onChange={onModelSelect} />

			<AlignmentToolbar value={alignment} onChange={val => setAttributes({ alignment: val })} describedBy={__('3D Model Alignment', '3d-viewer-block')} alignmentControls={[
				{ title: __('3D Model in left', '3d-viewer-block'), align: 'left', icon: 'align-left' },
				{ title: __('3D Model in center', '3d-viewer-block'), align: 'center', icon: 'align-center' },
				{ title: __('3D Model in right', '3d-viewer-block'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;
