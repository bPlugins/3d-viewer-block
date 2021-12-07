import { __ } from '@wordpress/i18n';
import { useEffect, useRef } from '@wordpress/element';

import Settings from './settings';

const Edit = props => {
    const { className, attributes: { alignment, sourceType, model, modelLink, width, height, isTouchMove, isZoom, loadingType }, setAttributes, clientId } = props;

    useEffect(() => { clientId && setAttributes({ cId: clientId }); }, [clientId]); // Set & Update clientId to cId

    const tdvb3DViewerBlock = useRef(null);

    const toggleAttr = (selector, condition, attribute, value) => {
        condition && selector?.setAttribute(attribute, value);
        !condition && selector?.removeAttribute(attribute, value);
    }

    useEffect(() => {
        tdvb3DViewerBlock.current.innerHTML = '';

        const reInitModel = document.createElement('model-viewer');
        toggleAttr(reInitModel, true, 'class', 'tdvbModel');
        toggleAttr(reInitModel, true, 'src', 'upload' === sourceType ? model?.url : modelLink);
        toggleAttr(reInitModel, true, 'alt', 'upload' === sourceType ? model?.title : '');
        toggleAttr(reInitModel, isTouchMove, 'camera-controls', '');
        toggleAttr(reInitModel, !isZoom, 'disable-zoom', '');
        toggleAttr(reInitModel, true, 'loading', loadingType);
        toggleAttr(reInitModel, true, 'auto-rotate', '');

        tdvb3DViewerBlock.current.appendChild(reInitModel);
    }, [sourceType, model, modelLink, isTouchMove, isZoom, loadingType]);

    return <>
        <Settings attributes={props.attributes} setAttributes={setAttributes} clientId={clientId} srabon='Wasek bellah' />

        <div className={className} id={`tdvb3DViewerBlock-${clientId}`}>
            <style dangerouslySetInnerHTML={{
                __html: `
                #tdvb3DViewerBlock-${clientId} .tdvb3DViewerBlock{
                    text-align: ${alignment};
                }
                #tdvb3DViewerBlock-${clientId} .tdvb3DViewerBlock .tdvbModel{
                    width: ${'0px' === width || '0%' === width || '0em' === width ? 'auto' : width};
                    height: ${'0px' === height || '0%' === height || '0em' === height ? '350px' : height};
                }
            `}} />

            {'upload' === sourceType && !model.url ? <p className='noModel'>{__('Please, upload Model or enter Model Link first!', '3d-model-block')}</p> : ''}

            <div className='tdvb3DViewerBlock' ref={tdvb3DViewerBlock}>
                <model-viewer
                    className='tdvbModel'
                    src={'upload' === sourceType ? model?.url : modelLink}
                    alt={'upload' === sourceType ? model?.title : ''}
                    camera-controls
                    loading={loadingType}
                    auto-rotate
                ></model-viewer>
            </div>
        </div >
    </>;
};
export default Edit;