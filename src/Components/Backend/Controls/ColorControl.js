import { ColorPicker, Dropdown, PanelRow } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

import Label from '../../../../../bpl-tools/Components/Label/Label';
import './ColorControl.scss';

const EMPTY = [];

// Local copy of bpl-tools' classic color control: a picker plus the theme's colors, saved as a plain color.
const ColorControl = ({ label, value = '', onChange }) => {
	const themeColors = useSelect((select) => select('core/block-editor').getSettings().colors || EMPTY, []);

	return <PanelRow>
		<Label className=''>{label}</Label>

		<Dropdown className='bPlDropdownContainer bPlColor' contentClassName='bPlDropdownPopover' popoverProps={{ placement: 'top-end' }}
			renderToggle={({ isOpen, onToggle }) => <div className='bPlColorButtonContainer'>
				<button type='button' className='bPlColorButton' onClick={onToggle} aria-expanded={isOpen} style={{ backgroundColor: value || 'transparent' }} />
			</div>}

			renderContent={({ isOpen, onClose }) => <>
				<ColorPicker color={value} onChangeComplete={(c) => onChange(`rgba(${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b}, ${c.rgb.a})`)} />

				{themeColors.length ? <div className='bPlThemeColors'>
					{themeColors.map(({ color }) => <div key={color} className='bPlColorButtonContainer'>
						<button type='button' className='bPlColorButton' aria-expanded={isOpen} style={{ backgroundColor: color || 'transparent' }} onClick={() => { onChange(color); onClose(); }} />
					</div>)}
				</div> : null}
			</>}
		/>
	</PanelRow>;
};
export default ColorControl;
