const Style = ({ attributes, id }) => {
	const { alignment, width, height } = attributes;

	const mainSl = `#${id} .tdvb3DViewerBlock`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainSl}{
			text-align: ${alignment};
		}
		${mainSl} model-viewer{
			width: ${parseInt(width) ? width : 'auto'};
			height: ${parseInt(height) ? height : '350px'};
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;