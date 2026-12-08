import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button, PanelRow, TextControl, ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import Label from './Label';
import './MediaControl.scss';

// Local copies of the two bpl-tools media controls this block uses.

/** A URL field joined to an upload button; `value` and `onChange` use { id, url, alt, title, caption }. */
export const InlineDetailMediaUpload = ({ className, label = '', value = {}, types = ['image'], onChange, placeholder = __('Enter URL', '3d-viewer-block') }) => <div className={className}>
	{label && <Label className='mb5'>{label}</Label>}

	<PanelRow className='bPlInlineMediaUpload'>
		<TextControl value={value?.url} onChange={url => onChange({ id: null, url, alt: '', title: '', caption: '' })} placeholder={placeholder} />

		<MediaUploadCheck>
			<MediaUpload
				allowedTypes={types}
				onSelect={({ id, url, alt, title, caption }) => onChange({ id, url, alt, title, caption })}
				render={({ open }) => <Button className='button button-primary' onClick={open} icon={'upload'}></Button>}
			/>
		</MediaUploadCheck>
	</PanelRow>
</div>;

/** Block toolbar button that replaces the current media; shown only once one is set. */
export const MediaEditControl = ({ label = __('Edit Image:', '3d-viewer-block'), icon = 'format-image', types = ['image'], value = {}, onChange }) => value?.url && <ToolbarGroup className='bPlToolbar'>
	<MediaUploadCheck>
		<MediaUpload allowedTypes={types} value={value?.id} onSelect={media => onChange({ id: media?.id, url: media?.url, alt: media?.alt, name: media?.name, title: media?.title, sizes: media?.sizes, caption: media?.caption, description: media?.description, link: media?.link })} render={({ open }) => <ToolbarButton label={label} icon={icon} onClick={open} />} multiple={false} />
	</MediaUploadCheck>
</ToolbarGroup>;
