import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button, TextControl } from '@wordpress/components';

import { tDViewerIcon } from '../../utils/icons';
import { modelMimeTypes } from '../../utils/options';

/**
 * Empty state shown until the block has a model.
 *
 * The typed URL is kept local and committed on Enter or the Add button, because the placeholder
 * unmounts as soon as a URL is stored and a per-keystroke commit would swap it out mid-typing.
 */
const Placeholder = ({ onSelect }) => {
	const [draft, setDraft] = useState('');

	const commit = () => {
		const url = draft.trim();
		if (url) {
			onSelect({ id: null, url, title: '' });
		}
	};

	return <div className='tdvbPlaceholder'>
		<div className='tdvbPlaceholder__icon'>{tDViewerIcon}</div>

		<h2 className='tdvbPlaceholder__title'>{__('Add your 3D model', '3d-viewer-block')}</h2>
		<p className='tdvbPlaceholder__hint'>{__('Upload a .glb or .gltf file, or paste a direct link to one.', '3d-viewer-block')}</p>

		<div className='tdvbPlaceholder__controls'>
			<TextControl
				__nextHasNoMarginBottom
				value={draft}
				placeholder={__('https://example.com/model.glb', '3d-viewer-block')}
				onChange={setDraft}
				onKeyDown={e => e.key === 'Enter' && commit()}
			/>
			<Button variant='primary' disabled={!draft.trim()} onClick={commit}>{__('Add', '3d-viewer-block')}</Button>

			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={modelMimeTypes}
					onSelect={({ id, url, title }) => onSelect({ id, url, title })}
					render={({ open }) => <Button variant='secondary' icon='upload' onClick={open}>{__('Upload', '3d-viewer-block')}</Button>}
				/>
			</MediaUploadCheck>
		</div>

		<small className='tdvbPlaceholder__note'>{__('Supported formats: GLB, GLTF', '3d-viewer-block')}</small>
	</div>;
};
export default Placeholder;
