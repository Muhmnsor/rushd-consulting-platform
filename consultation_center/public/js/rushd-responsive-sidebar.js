document.addEventListener("DOMContentLoaded", () => {
	const sidebar = document.querySelector("[data-rushd-sidebar]");
	const toggle = document.querySelector("[data-rushd-sidebar-toggle]");
	const closeButton = document.querySelector("[data-rushd-sidebar-close]");
	const backdrop = document.querySelector("[data-rushd-sidebar-backdrop]");
	if (!sidebar || !toggle || !closeButton || !backdrop) return;
	const navigation = sidebar.querySelector(".rushd-sidebar__nav");
	const activeLink = navigation?.querySelector(".rushd-nav-link.is-active");
	const section = sidebar.querySelector(".rushd-sidebar__brand")?.getAttribute("href") || "staff";
	const scrollStorageKey = `rushd-sidebar-scroll:${section}`;

	const mobileViewport = window.matchMedia("(max-width: 1100px)");
	let lastTrigger = null;
	let scrollFrame = null;

	const saveNavigationPosition = () => {
		if (!navigation) return;
		try {
			window.sessionStorage.setItem(scrollStorageKey, String(navigation.scrollTop));
		} catch {
			// The active item will still be revealed when browser storage is unavailable.
		}
	};

	const revealActiveLink = () => {
		if (!navigation || !activeLink) return;
		const navigationRect = navigation.getBoundingClientRect();
		const activeRect = activeLink.getBoundingClientRect();
		const safeSpace = 12;
		if (
			activeRect.top < navigationRect.top + safeSpace
			|| activeRect.bottom > navigationRect.bottom - safeSpace
		) {
			navigation.scrollTo({
				top: activeLink.offsetTop - ((navigation.clientHeight - activeLink.offsetHeight) / 2),
				behavior: "auto",
			});
		}
		activeLink.setAttribute("aria-current", "page");
		saveNavigationPosition();
	};

	const restoreNavigationPosition = () => {
		if (!navigation) return;
		try {
			const savedPosition = Number(window.sessionStorage.getItem(scrollStorageKey));
			if (Number.isFinite(savedPosition) && savedPosition > 0) navigation.scrollTop = savedPosition;
		} catch {
			// Continue by revealing the active item.
		}
		window.requestAnimationFrame(() => window.requestAnimationFrame(revealActiveLink));
	};

	const setOpen = (open, restoreFocus = false) => {
		const shouldOpen = Boolean(open && mobileViewport.matches);
		document.body.classList.toggle("rushd-sidebar-open", shouldOpen);
		toggle.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
		sidebar.setAttribute("aria-hidden", mobileViewport.matches && !shouldOpen ? "true" : "false");
		if (shouldOpen) {
			lastTrigger = document.activeElement;
			window.requestAnimationFrame(() => {
				closeButton.focus();
				revealActiveLink();
			});
		} else if (restoreFocus && lastTrigger instanceof HTMLElement) {
			lastTrigger.focus();
		}
	};

	toggle.addEventListener("click", () => {
		setOpen(!document.body.classList.contains("rushd-sidebar-open"));
	});
	closeButton.addEventListener("click", () => setOpen(false, true));
	backdrop.addEventListener("click", () => setOpen(false, true));
	sidebar.querySelectorAll("a").forEach((link) => {
		link.addEventListener("click", () => {
			saveNavigationPosition();
			setOpen(false);
		});
	});
	navigation?.addEventListener("scroll", () => {
		if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
		scrollFrame = window.requestAnimationFrame(saveNavigationPosition);
	}, {passive: true});
	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && document.body.classList.contains("rushd-sidebar-open")) {
			setOpen(false, true);
		}
	});
	mobileViewport.addEventListener("change", () => setOpen(false));
	setOpen(false);
	restoreNavigationPosition();
	window.addEventListener("pageshow", revealActiveLink);
});
