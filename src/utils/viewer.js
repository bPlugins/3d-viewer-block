/**
 * Shared viewer logic used by both the editor preview (Edit.js) and the front end (view.js).
 * No React or @wordpress imports here: view.js must stay a plain script.
 */

/** Width/height fallback rule. render.php applies the same rule in PHP; keep the two identical. */
const sizeOrDefault = (value, fallback) => (parseInt(value) ? value : fallback);

/**
 * CSS custom properties for the `.tdvb3DViewerBlock` element. render.php builds the same map.
 */
export const viewerVars = attributes => {
	const vars = {
		'--tdvb-w': sizeOrDefault(attributes.width, '100%'),
		'--tdvb-h': sizeOrDefault(attributes.height, '350px')
	};
	if (parseInt(attributes.widthTablet)) vars['--tdvb-w-tablet'] = attributes.widthTablet;
	if (parseInt(attributes.heightTablet)) vars['--tdvb-h-tablet'] = attributes.heightTablet;
	if (parseInt(attributes.widthMobile)) vars['--tdvb-w-mobile'] = attributes.widthMobile;
	if (parseInt(attributes.heightMobile)) vars['--tdvb-h-mobile'] = attributes.heightMobile;
	if (attributes.bgColor) vars['--tdvb-bg'] = attributes.bgColor;
	if (attributes.progressBarColor) vars['--tdvb-progress'] = attributes.progressBarColor;
	return vars;
};

/** Class names for `.tdvb3DViewerBlock`. render.php builds the same list. */
export const viewerClasses = attributes => {
	const classes = ['tdvb3DViewerBlock'];
	if (!attributes.progressBar) classes.push('tdvbNoProgress');
	if (attributes.fullscreenBtn || attributes.zoomBtns || attributes.screenshotBtn || attributes.downloadBtn) classes.push('tdvbHasControls');
	return classes.join(' ');
};

/** Class list for the `.tdvbControls` element. render.php builds the same list. */
export const controlsClasses = attributes => 'tdvbControls tdvbControls--' + (attributes.controlsPosition || 'bottom-right');

/** "https://x.com/Oak%20Chair.glb" -> "Oak Chair.glb"; empty when the URL cannot be parsed. */
const fileFromUrl = url => {
	try {
		return decodeURIComponent(new URL(url, window.location.href).pathname.split('/').pop());
	} catch {
		return '';
	}
};

/** "https://x.com/oak-chair_v2.glb" -> "oak chair v2". render.php applies the same rule in PHP; keep the two identical. */
const nameFromUrl = url => fileFromUrl(url).replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();

/**
 * Attributes set on the `<model-viewer>` element itself; null means "omit".
 * `defaultAlt` is the translated fallback name, passed in because this file cannot import @wordpress/i18n.
 */
export const modelViewerAttributes = (attributes, defaultAlt) => {
	const { sourceType, model, modelLink, poster, isTouchMove, isZoom, loadingType, autoRotate, exposure, shadowIntensity } = attributes;
	const src = 'upload' === sourceType ? model?.url : modelLink;
	return {
		src,
		// model-viewer uses alt as the element's accessible name, so it is never left empty.
		alt: ('upload' === sourceType ? model?.title : '') || nameFromUrl(src || '') || defaultAlt,
		poster: poster?.url || null,
		'camera-controls': isTouchMove ? '' : null,
		'disable-zoom': !isZoom ? '' : null,
		loading: loadingType,
		'auto-rotate': autoRotate ? '' : null,
		exposure,
		'shadow-intensity': shadowIntensity
	};
};

const triggerDownload = (href, filename) => {
	const link = document.createElement('a');
	link.href = href;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
};

const filenameFromUrl = (url, fallback) => {
	const name = fileFromUrl(url);
	return name.includes('.') ? name : fallback;
};

/** Download the model file. Fetching first forces a download for cross-origin files; a plain link is the fallback. */
const downloadModel = url => {
	let protocol = '';
	try {
		protocol = new URL(url, window.location.href).protocol;
	} catch {
		return;
	}
	if (protocol !== 'http:' && protocol !== 'https:') return;
	const filename = filenameFromUrl(url, 'model.glb');
	fetch(url)
		.then(response => {
			if (!response.ok) throw new Error(response.statusText);
			return response.blob();
		})
		.then(blob => {
			const blobUrl = URL.createObjectURL(blob);
			triggerDownload(blobUrl, filename);
			// Revoking in the same task can cancel the download before the browser reads the blob.
			setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
		})
		.catch(() => {
			const link = document.createElement('a');
			link.href = url;
			link.download = filename;
			link.target = '_blank';
			link.rel = 'noopener';
			document.body.appendChild(link);
			link.click();
			link.remove();
		});
};

/**
 * Step the camera distance. model-viewer's own zoom() only works while camera-controls is on and
 * zoom is not disabled, so the buttons move the orbit radius instead; the viewer clamps it to its
 * min/max camera orbit, the same limits the scroll wheel has.
 */
const zoomBy = (viewer, factor) => {
	const { theta, phi, radius } = viewer.getCameraOrbit();
	viewer.cameraOrbit = `${theta}rad ${phi}rad ${radius * factor}m`;
};

// Viewer methods are only safe after the model has loaded; before that the buttons do nothing
// and bindViewer marks them aria-disabled.
const loadedOnly = ['zoomIn', 'zoomOut', 'screenshot'];
/**
 * Apply fullscreen state to the block: class for the stylesheet, aria-pressed on the button, and a
 * body class so the page behind a CSS-fallback fullscreen cannot scroll.
 */
const applyFullscreenState = (block, on, fallback = false) => {
	const doc = block.ownerDocument;
	block.classList.toggle('is-fullscreen', on);
	block.classList.toggle('is-fullscreen-fallback', on && fallback);
	doc.body.classList.toggle('tdvb-fullscreen-open', on && fallback);
	const button = block.querySelector('[data-tdvb-action="fullscreen"]');
	if (button) button.setAttribute('aria-pressed', String(on));
};

const actions = {
	zoomIn: viewer => viewer.loaded && zoomBy(viewer, 0.8),
	zoomOut: viewer => viewer.loaded && zoomBy(viewer, 1.25),
	screenshot: viewer => viewer.loaded && triggerDownload(viewer.toDataURL('image/png'), 'model.png'),
	download: viewer => downloadModel(viewer.getAttribute('src') || ''),
	fullscreen: (viewer, block) => {
		// ownerDocument: in the iframed editor the block lives in a different document than this script.
		const doc = block.ownerDocument;
		if (doc.fullscreenElement === block) {
			doc.exitFullscreen();
		} else if (block.requestFullscreen) {
			// Rejected when the document may not go fullscreen (the editor canvas iframe); nothing to do then.
			const request = block.requestFullscreen();
			if (request && request.catch) request.catch(() => {});
		} else {
			// iPhone Safari has no Fullscreen API for elements: fall back to a fixed-position overlay.
			applyFullscreenState(block, !block.classList.contains('is-fullscreen'), true);
		}
	}
};

/**
 * Wire one `.tdvb3DViewerBlock`: progress percentage, load-failure message and control buttons.
 * Returns a cleanup function.
 */
export const bindViewer = block => {
	const viewer = block.querySelector('model-viewer');
	if (!viewer) return () => {};

	const doc = block.ownerDocument;
	const progress = block.querySelector('.tdvbProgress');
	const percentage = block.querySelector('.tdvbProgress__pct');
	const error = block.querySelector('.tdvbLoadError');
	const downloadButton = block.querySelector('[data-tdvb-action="download"]');
	const loadedOnlyButtons = block.querySelectorAll(loadedOnly.map(key => `[data-tdvb-action="${key}"]`).join(','));
	// The editor re-binds after recreating the element; a failure from the previous model must not linger.
	if (error) error.hidden = true;

	const setReady = ready => loadedOnlyButtons.forEach(button => (ready ? button.removeAttribute('aria-disabled') : button.setAttribute('aria-disabled', 'true')));
	setReady(viewer.loaded);

	// Auto-rotation is motion the visitor did not start; honour the system "reduce motion" setting.
	if (doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
		viewer.removeAttribute('auto-rotate');
	}

	const onProgress = event => {
		const value = Math.round((event.detail?.totalProgress || 0) * 100);
		if (percentage) percentage.textContent = value + '%';
		if (progress) progress.setAttribute('aria-valuenow', value);
	};
	const onLoad = () => {
		if (progress) progress.hidden = true;
		if (error) error.hidden = true;
		if (downloadButton) downloadButton.removeAttribute('aria-disabled');
		setReady(true);
	};
	const onError = event => {
		if (event.detail?.type !== 'loadfailure') return;
		if (progress) progress.hidden = true;
		if (error) error.hidden = false;
		// The file could not be fetched; offering it for download would only open a "not found" page.
		if (downloadButton) downloadButton.setAttribute('aria-disabled', 'true');
	};
	const onFullscreenChange = () => applyFullscreenState(block, doc.fullscreenElement === block);
	// Escape leaves the CSS-fallback fullscreen; the native one handles Escape itself.
	const onKeydown = event => {
		if (event.key === 'Escape' && block.classList.contains('is-fullscreen-fallback')) {
			applyFullscreenState(block, false, true);
		}
	};
	const onClick = event => {
		const button = event.target.closest('[data-tdvb-action]');
		const action = button && 'true' !== button.getAttribute('aria-disabled') && actions[button.dataset.tdvbAction];
		if (action) {
			event.preventDefault();
			action(viewer, block);
		}
	};

	viewer.addEventListener('progress', onProgress);
	viewer.addEventListener('load', onLoad);
	viewer.addEventListener('error', onError);
	block.addEventListener('click', onClick);
	doc.addEventListener('fullscreenchange', onFullscreenChange);
	doc.addEventListener('keydown', onKeydown);

	return () => {
		if (block.classList.contains('is-fullscreen-fallback')) applyFullscreenState(block, false, true);
		doc.removeEventListener('keydown', onKeydown);
		viewer.removeEventListener('progress', onProgress);
		viewer.removeEventListener('load', onLoad);
		viewer.removeEventListener('error', onError);
		block.removeEventListener('click', onClick);
		doc.removeEventListener('fullscreenchange', onFullscreenChange);
	};
};
