import { registerBlockType } from '@wordpress/blocks';

// Import Files
import Edit from './edit';
import './editor.scss';

// Icons
import icons from './Const/icons';
const icon = icons.tDViewer;

// Metadata
import metadata from '../block.json';
const { name, title, description, category, keywords, supports, attributes, example } = metadata;

registerBlockType(name, {
    title,
    description,
    icon,
    category,
    keywords,
    supports,
    attributes, example,

    // Build in Functions
    edit: Edit,

    save: () => null
});