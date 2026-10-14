/**
 * Front-end script. Plain JavaScript, no React: the markup comes from render.php and this file
 * only attaches behaviour (control buttons, loading percentage, load-failure message).
 */
import { bindViewer } from './utils/viewer';

const init = () => {
	document.querySelectorAll('.tdvb3DViewerBlock').forEach(bindViewer);
};

// The viewer library is a deferred script module; wait for the element to exist before binding.
customElements.whenDefined('model-viewer').then(init);
