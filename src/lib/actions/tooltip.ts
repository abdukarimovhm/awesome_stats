/**
 * Svelte action for MLU-Explain's [ℹ] inline hover side-notes.
 */
export function tooltip(element: HTMLElement) {
	let div: HTMLDivElement | null = null;
	let title = '';

	function mouseOver(event: MouseEvent) {
		title = element.getAttribute('title') ?? '';
		if (!title) return;
		element.removeAttribute('title');

		div = document.createElement('div');
		div.textContent = title;
		div.className = 'tooltip-div';
		div.style.left = `${Math.min(event.pageX + 10, window.innerWidth - 360)}px`;
		div.style.top = `${event.pageY + 12}px`;
		document.body.appendChild(div);
	}

	function mouseMove(event: MouseEvent) {
		if (!div) return;
		div.style.left = `${Math.min(event.pageX + 10, window.innerWidth - 360)}px`;
		div.style.top = `${event.pageY + 12}px`;
	}

	function mouseLeave() {
		if (div && div.parentNode) {
			div.parentNode.removeChild(div);
		}
		div = null;
		if (title) element.setAttribute('title', title);
	}

	element.addEventListener('mouseover', mouseOver);
	element.addEventListener('mousemove', mouseMove);
	element.addEventListener('mouseleave', mouseLeave);

	return {
		destroy() {
			mouseLeave();
			element.removeEventListener('mouseover', mouseOver);
			element.removeEventListener('mousemove', mouseMove);
			element.removeEventListener('mouseleave', mouseLeave);
		}
	};
}
