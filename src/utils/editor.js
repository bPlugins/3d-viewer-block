import { useEffect } from 'react';

// Local copies of the two bpl-tools editor helpers this block uses.

/** Accordion: opening one sidebar panel closes the others. */
export const tabController = () => {
	setTimeout(() => {
		const panelBodies = document.querySelectorAll('.bPlPanelBody:not(.itemPanelBody) > h2 > button');

		panelBodies.forEach((item) => {
			item.addEventListener('click', clickEveryItem);
		});

		function clickEveryItem() {
			this.removeEventListener('click', clickEveryItem);

			panelBodies.forEach((item) => {
				if (item.getAttribute('aria-expanded') === 'true' && !item.isEqualNode(this)) {
					item.click();
				}
			});

			setTimeout(() => {
				this.addEventListener('click', clickEveryItem);
			}, 500);
		}
	}, 500);
};

/** Copies the stylesheets and scripts whose id contains a prefix into the editor canvas iframe. */
export const useIframeAssetSync = (prefixes = []) => {
	useEffect(() => {
		if (!prefixes?.length) return;

		const iframe = document.querySelector('iframe[name="editor-canvas"]');
		const iframeDoc = iframe?.contentDocument || iframe?.contentWindow?.document;
		if (!iframeDoc) return;

		prefixes.forEach((prefix) => {
			const selectors = `link[id*="${prefix}"], style[id*="${prefix}"], script[id*="${prefix}"]`;

			document.querySelectorAll(selectors).forEach((el) => {
				const { id: elementId } = el;
				if (!elementId || iframeDoc.getElementById(elementId)) return;

				const clonedElement = el.cloneNode(true);

				if (el.closest('head') !== null) {
					iframeDoc.head.appendChild(clonedElement);
				} else {
					iframeDoc.body.appendChild(clonedElement);
				}
			});
		});
	}, [prefixes]);
};
