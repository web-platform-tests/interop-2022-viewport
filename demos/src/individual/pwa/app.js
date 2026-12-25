const btnViewport = document.querySelector('#btnOverlayViewport');
const btnSafeArea = document.querySelector('#btnOverlaySafeArea');
const btnUseSafeAreaInsets = document.querySelector('#btnUseSafeAreaInsets');
const topBar = document.querySelector('.top-bar');
const bottomBar = document.querySelector('.bottom-bar');
const overlayViewport = document.querySelector('#overlay-viewport');
const saiTop = document.querySelector('#sai-top');
const saiRight = document.querySelector('#sai-right');
const saiBottom = document.querySelector('#sai-bottom');
const saiLeft = document.querySelector('#sai-left');
const readoutViewport = document.querySelector('#readout-viewport');
const readoutSafeArea = document.querySelector('#readout-safe-area');

const fmt = (value) => `${Math.round(value)}px`;

const syncBarHeights = () => {
	if (topBar) {
		document.documentElement.style.setProperty('--top-bar-actual', `${Math.round(topBar.getBoundingClientRect().height)}px`);
	}
	if (bottomBar) {
		document.documentElement.style.setProperty('--bottom-bar-actual', `${Math.round(bottomBar.getBoundingClientRect().height)}px`);
	}
};

const syncSafeAreaOption = () => {
	if (!btnUseSafeAreaInsets) return;
	const enabled = btnUseSafeAreaInsets.getAttribute('aria-pressed') === 'true';
	document.documentElement.classList.toggle('no-safe-area-insets', !enabled);
	syncBarHeights();
};

const updateReadouts = () => {
	syncBarHeights();

	if (readoutViewport && overlayViewport && document.body.classList.contains('show-viewport-overlay')) {
		const rect = overlayViewport.getBoundingClientRect();
		readoutViewport.textContent = `viewport: ${Math.round(rect.width)} × ${Math.round(rect.height)}`;
	}

	if (readoutSafeArea && document.body.classList.contains('show-safe-area-overlay')) {
		const top = saiTop ? saiTop.getBoundingClientRect().height : 0;
		const right = saiRight ? saiRight.getBoundingClientRect().width : 0;
		const bottom = saiBottom ? saiBottom.getBoundingClientRect().height : 0;
		const left = saiLeft ? saiLeft.getBoundingClientRect().width : 0;
		readoutSafeArea.textContent = `safe-area-inset: T ${fmt(top)}  R ${fmt(right)}  B ${fmt(bottom)}  L ${fmt(left)}`;
	}
};

const wireToggle = (button, className) => {
	if (!button) return;
	button.addEventListener('click', () => {
		const active = document.body.classList.toggle(className);
		button.setAttribute('aria-pressed', String(active));
		updateReadouts();
	});
};

wireToggle(btnViewport, 'show-viewport-overlay');
wireToggle(btnSafeArea, 'show-safe-area-overlay');

if (btnUseSafeAreaInsets) {
	btnUseSafeAreaInsets.addEventListener('click', () => {
		const nextEnabled = btnUseSafeAreaInsets.getAttribute('aria-pressed') !== 'true';
		btnUseSafeAreaInsets.setAttribute('aria-pressed', String(nextEnabled));
		syncSafeAreaOption();
		updateReadouts();
	});
	syncSafeAreaOption();
} else {
	syncBarHeights();
}

window.addEventListener('resize', updateReadouts, { passive: true });
if (window.visualViewport) {
	window.visualViewport.addEventListener('resize', updateReadouts, { passive: true });
}
if (screen.orientation) {
	screen.orientation.addEventListener('change', updateReadouts);
} else {
	window.addEventListener('orientationchange', updateReadouts);
}
if ('ResizeObserver' in window) {
	const observer = new ResizeObserver(updateReadouts);
	[topBar, bottomBar, overlayViewport, saiTop, saiRight, saiBottom, saiLeft].forEach((el) => {
		if (el) observer.observe(el);
	});
}
