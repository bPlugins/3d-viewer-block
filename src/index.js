import { registerBlockType } from '@wordpress/blocks';

import './editor.scss';
import './style.scss';
import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { tDViewerIcon } from './utils/icons';

registerBlockType(metadata, {
	icon: tDViewerIcon,

	// Build in Functions
	edit: Edit,

	save: () => null
});