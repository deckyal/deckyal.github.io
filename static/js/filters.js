// Apply all selected filters together and report the visible article count.
(() => {
    const filterNames = ['category', 'tag', 'year'];
    const controls = filterNames.map(name => document.getElementById(name));
    const entries = [...document.querySelectorAll('.filter-entry')];

    function updateFilters() {
        let visibleCount = 0;
        for (const entry of entries) {
            entry.hidden = !filterNames.every((name, index) =>
                !controls[index].value ||
                entry.dataset[name].trim().split(/\s+/).includes(controls[index].value)
            );
            if (!entry.hidden) visibleCount++;
        }
        document.getElementById('filter-count').textContent = `${visibleCount} article(s)`;
    }

    controls.forEach(control => control.addEventListener('change', updateFilters));
    updateFilters();
})();
