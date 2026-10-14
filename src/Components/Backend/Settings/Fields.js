import { __, sprintf } from '@wordpress/i18n';
import { useInstanceId } from '@wordpress/compose';
import { useDispatch } from '@wordpress/data';
import { ColorPalette, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button, ColorIndicator, Dropdown, PanelRow, TextControl } from '@wordpress/components';

/**
 * Sidebar fields built on core components, so every input and button has an accessible name.
 * They replace the bpl-tools InlineDetailMediaUpload, ColorControl and Device, whose upload button,
 * color swatch and device buttons have none.
 */

/** URL field with a labelled upload button beside it. `value` is `{ id, url, ... }`. */
export const MediaField = ({ label, help, uploadLabel, value, types, placeholder, onChange }) => <div className='tdvbMediaField'>
	<TextControl __nextHasNoMarginBottom type='url' label={label} help={help} value={value?.url || ''} placeholder={placeholder} onChange={url => onChange({ id: null, url, title: '' })} />

	<MediaUploadCheck>
		<MediaUpload
			allowedTypes={types}
			value={value?.id}
			onSelect={({ id, url, title }) => onChange({ id, url, title })}
			render={({ open }) => <Button className='tdvbMediaField__upload' variant='primary' icon='upload' label={uploadLabel} onClick={open} />}
		/>
	</MediaUploadCheck>
</div>;

/** Swatch button that opens the theme palette plus a custom color picker. Clearing stores ''. */
export const ColorField = ({ label, value, onChange }) => {
	const labelId = `tdvb-color-label-${useInstanceId(ColorField)}`;

	return <PanelRow className='tdvbColorField'>
		<span id={labelId} className='tdvbColorField__label'>{label}</span>

		<Dropdown
			popoverProps={{ placement: 'left-start', offset: 36, shift: true }}
			renderToggle={({ isOpen, onToggle }) => <Button
				className='tdvbColorField__toggle'
				onClick={onToggle}
				aria-expanded={isOpen}
				aria-haspopup='dialog'
				aria-labelledby={labelId}
				aria-describedby={`${labelId}-value`}
			>
				<ColorIndicator colorValue={value || 'transparent'} />
				<span id={`${labelId}-value`} className='screen-reader-text'>{value ? sprintf(
					// translators: %s: a CSS color value such as #ff0000.
					__('Current color: %s', '3d-viewer'), value
				) : __('No color set', '3d-viewer')}</span>
			</Button>}
			renderContent={() => <div className='tdvbColorField__popover'>
				<ColorPalette value={value} onChange={val => onChange(val || '')} enableAlpha clearable />
			</div>}
		/>
	</PanelRow>;
};

const devices = [
	{ type: 'Desktop', icon: 'desktop', label: __('Desktop', '3d-viewer') },
	{ type: 'Tablet', icon: 'tablet', label: __('Tablet', '3d-viewer') },
	{ type: 'Mobile', icon: 'smartphone', label: __('Mobile', '3d-viewer') }
];

/** Editor preview device switcher. Only rendered where the core/editor store exists. */
export const DeviceSwitcher = ({ device }) => {
	const { setDeviceType } = useDispatch('core/editor');
	const labelId = `tdvb-device-label-${useInstanceId(DeviceSwitcher)}`;

	return <PanelRow className='tdvbDeviceSwitcher'>
		<span id={labelId}>{__('Device', '3d-viewer')}</span>

		<div role='group' aria-labelledby={labelId} className='tdvbDeviceSwitcher__buttons'>
			{devices.map(({ type, icon, label }) => <Button
				key={type}
				size='small'
				icon={icon}
				label={label}
				isPressed={type.toLowerCase() === device}
				onClick={() => setDeviceType(type)}
			/>)}
		</div>
	</PanelRow>;
};
