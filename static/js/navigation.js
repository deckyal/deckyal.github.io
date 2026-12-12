// Native disclosure menus retain keyboard and touch support.
const dropdowns = document.querySelectorAll('.nav-dropdown');
const hoverDevice = window.matchMedia('(hover: hover) and (pointer: fine)');

function closeOtherMenus(current) {
    dropdowns.forEach((menu) => {
        if (menu !== current) menu.open = false;
    });
}

dropdowns.forEach((menu) => {
    const summary = menu.querySelector('summary');
    menu.addEventListener('pointerenter', (event) => {
        if (!hoverDevice.matches || event.pointerType !== 'mouse') return;
        closeOtherMenus(menu);
        menu.open = true;
    });
    menu.addEventListener('pointerleave', (event) => {
        if (!hoverDevice.matches || event.pointerType !== 'mouse') return;
        if (!menu.contains(document.activeElement)) menu.open = false;
    });
    summary.addEventListener('click', (event) => {
        closeOtherMenus(menu);
        // A mouse hover already opened the menu; avoid immediately closing it.
        if (hoverDevice.matches && event.detail > 0 && menu.open) {
            event.preventDefault();
        }
    });
    menu.addEventListener('focusout', (event) => {
        if (!menu.contains(event.relatedTarget) && !menu.matches(':hover')) {
            menu.open = false;
        }
    });
});

document.addEventListener('click', (event) => {
    dropdowns.forEach((menu) => {
        if (!menu.contains(event.target)) menu.open = false;
    });
});

document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    dropdowns.forEach((menu) => {
        if (!menu.open) return;
        const hadFocus = menu.contains(document.activeElement);
        menu.open = false;
        if (hadFocus) menu.querySelector('summary').focus();
    });
});
