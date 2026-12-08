import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import './Device.scss';

// `label` is the device type the editor store expects; `title` is the translated name shown to the user.
const devices = [
	{ label: 'Desktop', title: __('Desktop', '3d-viewer-block'), name: 'desktop', icon: 'dashicons-desktop' },
	{ label: 'Tablet', title: __('Tablet', '3d-viewer-block'), name: 'tablet', icon: 'dashicons-tablet' },
	{ label: 'Mobile', title: __('Mobile', '3d-viewer-block'), name: 'mobile', icon: 'dashicons-smartphone' }
];

// Local copy of bpl-tools' Device (the row layout only): switches the editor's preview device.
const Device = ({ className = '' }) => {
	const device = useSelect(select => {
		const editor = select('core/editor');
		const editPost = select('core/edit-post');
		const getDeviceType = editor?.getDeviceType || editPost?.getDeviceType || editPost?.__experimentalGetPreviewDeviceType;
		return getDeviceType ? getDeviceType()?.toLowerCase() : 'desktop';
	}, []);
	const editor = useDispatch('core/editor');
	const editPost = useDispatch('core/edit-post');

	const setDevice = label => {
		if (editor?.setDeviceType) return editor.setDeviceType(label);
		if (editPost?.setDeviceType) return editPost.setDeviceType(label);
		if (editPost?.__experimentalSetPreviewDeviceType) return editPost.__experimentalSetPreviewDeviceType(label);
	};

	const active = devices.find(({ name }) => name === (device || '').toLowerCase()) || devices[0];

	return <div className={`bPlDeviceControl  ${className}`} style={{ display: 'flex' }} onMouseDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
		{devices.map(({ label, title, name, icon }) => {
			const isActive = name === active.name;

			return <button key={name} type='button' className={`${isActive ? 'active' : ''} `} aria-label={title} title={title} onMouseDown={e => e.stopPropagation()} onClick={e => {
				e.preventDefault();
				e.stopPropagation();
				setDevice(label);
			}}>
				<span className={`dashicons ${icon} ${isActive ? 'active' : ''}`} />
			</button>;
		})}
	</div>;
};
export default Device;
