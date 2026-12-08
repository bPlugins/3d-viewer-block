import { useDispatch, useSelect } from '@wordpress/data';

import './Device.scss';

const devices = [
	{ label: 'Desktop', name: 'desktop', icon: 'dashicons-desktop' },
	{ label: 'Tablet', name: 'tablet', icon: 'dashicons-tablet' },
	{ label: 'Mobile', name: 'mobile', icon: 'dashicons-smartphone' }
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
		{devices.map(({ label, name, icon }) => {
			const isActive = name === active.name;

			return <button key={name} type='button' className={`${isActive ? 'active' : ''} `} aria-label={label} title={label} onMouseDown={e => e.stopPropagation()} onClick={e => {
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
