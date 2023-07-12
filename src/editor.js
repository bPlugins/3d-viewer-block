import { registerBlockType } from '@wordpress/blocks';

import metadata from '../inc/block.json';
import Edit from './Edit';
import './editor.scss';
import { tDViewerIcon } from './utils/icons';

registerBlockType(metadata, {
	icon: tDViewerIcon,

	// Build in Functions
	edit: Edit,

	save: () => null
});