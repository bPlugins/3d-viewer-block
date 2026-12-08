import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import { helpIcons } from '../../../utils/icons';
import './HelpPanel.scss';

// Local copy of bpl-tools' HelpPanel. `slug` is the wordpress.org slug the review link opens.
const HelpPanel = ({ slug, docsLink }) => <PanelBody className='bPlPanelBody bPlHelpPanel' title={__('Help', '3d-viewer-block')} initialOpen={false}>
	<div className='helpItems'>
		{docsLink && <a href={docsLink} target='_blank' rel='noreferrer'>
			{helpIcons.book}
			<p>{__('Read Documentation', '3d-viewer-block')}</p>
		</a>}

		<a href='https://bplugins.com/support' target='_blank' rel='noreferrer'>
			{helpIcons.headset}
			<p>{__('Contact Support', '3d-viewer-block')}</p>
		</a>

		{slug && <a href={`https://wordpress.org/support/plugin/${slug}/reviews/#new-post`} target='_blank' rel='noreferrer'>
			{helpIcons.star}
			<p>{__('Rate Plugin', '3d-viewer-block')}</p>
		</a>}

		<a href='https://bplugins.com/products' target='_blank' rel='noreferrer'>
			{helpIcons.rightArrow}
			<p>{__('Other Plugins', '3d-viewer-block')}</p>
		</a>
	</div>
</PanelBody>;
export default HelpPanel;
